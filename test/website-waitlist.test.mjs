// SEC-12 Cloud Beta waitlist (website/public/cloud-waitlist.js) without a browser:
// the shipped configuration, who sees the block, validation, markup and the three
// transport adapters against a mock form backend on loopback.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import vm from "node:vm";
import { ROOT } from "./helpers.mjs";

const SOURCE = fs.readFileSync(path.join(ROOT, "website", "public", "cloud-waitlist.js"), "utf8");
const PUBLIC_SITE = { hostname: "samebutwow-site.samebutwow.workers.dev", search: "" };

/** Runs the page script the way a browser does: as a classic script whose declarations become globals. */
function load(location = PUBLIC_SITE) {
  const site = vm.createContext({ fetch, URL, URLSearchParams, AbortController, setTimeout, clearTimeout, location });
  vm.runInContext(SOURCE, site, { filename: "cloud-waitlist.js" });
  return { site, config: vm.runInContext("CLOUD_WAITLIST_CONFIG", site) };
}

/** A form backend on loopback. `reply(request, response, count)` decides each answer. */
async function mockBackend(reply) {
  const requests = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      const request = { method: req.method, url: req.url, headers: req.headers, body };
      requests.push(request);
      reply(request, res, requests.length);
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    requests,
    url: `http://127.0.0.1:${server.address().port}/waitlist`,
    close: () => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }),
  };
}

const json = (res, status, body) => res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body));
const SIGN_UP = {
  email: "maya@northwind.studio",
  use_case: "aspect-language-revisions",
  billing_pref: "monthly",
  lang: "en",
  source: "samebutwow-site#cloud-beta",
  trial_exports_offered: 3,
  _gotcha: "",
};
const { _gotcha, ...SENT } = SIGN_UP;
/** The error code a sign-up fails with, or "sent". Errors come from another realm, so compare the code. */
const outcome = (promise) => promise.then(() => "sent", (error) => error.code ?? `unexpected: ${error}`);

test("CW-1: the shipped configuration is wired to Apps Script and offers three free exports", () => {
  const { config } = load();
  assert.equal(config.enabled, true);
  assert.equal(config.adapter, "apps-script");
  assert.match(config.endpoint, /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/);
  assert.equal(config.freeTrialExports, 3);
  assert.equal(config.minCountToShow, 10);
  assert.equal(config.decisionDate, "2027-01-31");
  assert.equal(config.source, "samebutwow-site#cloud-beta");
});

test("CW-2: public visitors see the block only once a backend is wired", () => {
  const { site, config } = load();
  const visible = (settings, location) => site.isCloudWaitlistVisible({ ...config, ...settings }, location);
  assert.equal(visible({}, PUBLIC_SITE), true, "wired shipped config is visible on the public site");
  assert.equal(visible({ enabled: false, endpoint: "" }, PUBLIC_SITE), false, "switched off on the public site when unwired");
  assert.equal(visible({ enabled: true, endpoint: "" }, PUBLIC_SITE), false, "enabled without an endpoint would be an unwired button");
  assert.equal(visible({ enabled: true, endpoint: "http://forms.example/f/1" }, PUBLIC_SITE), false, "a plain HTTP backend is refused");
  assert.equal(visible({ enabled: true, endpoint: "https://forms.example/f/1" }, PUBLIC_SITE), true);
  assert.equal(visible({ enabled: true, endpoint: "https://forms.example/f/1", adapter: "carrier-pigeon" }, PUBLIC_SITE), false, "an unknown adapter cannot deliver");
  assert.equal(visible({ enabled: true, endpoint: "https://forms.example/f/1", adapter: "google-forms" }, PUBLIC_SITE), false, "google-forms without an email entry cannot deliver");
  assert.equal(visible({ enabled: true, endpoint: "https://forms.example/f/1", adapter: "google-forms", fieldMap: { email: "entry.1" } }, PUBLIC_SITE), true);
  assert.equal(visible({ enabled: false, endpoint: "" }, { hostname: "127.0.0.1", search: "" }), true, "local preview");
  assert.equal(visible({ enabled: false, endpoint: "" }, { hostname: "localhost", search: "?lang=zh" }), true, "local preview");
  assert.equal(visible({ enabled: false, endpoint: "" }, { ...PUBLIC_SITE, search: "?lang=zh&cloudPreview=1" }), true, "live preview link");
  assert.equal(visible({ enabled: false, endpoint: "" }, { ...PUBLIC_SITE, search: "?cloudPreview=0" }), false);
});

test("CW-3: an email and a known use case are required", () => {
  const { site } = load();
  const errors = (fields) => ({ ...site.validateCloudWaitlist({ ...SIGN_UP, ...fields }) });
  assert.deepEqual(errors({}), {});
  assert.deepEqual(errors({ billing_pref: "" }), {}, "the payment question is optional");
  assert.deepEqual(errors({ email: "" }), { email: "required" });
  for (const email of ["maya", "maya@northwind", "maya@@northwind.studio", "maya @northwind.studio", "@northwind.studio", "maya@northwind..studio", "maya@.northwind.studio", `${"m".repeat(250)}@a.io`]) {
    assert.deepEqual(errors({ email }), { email: "invalid" }, email);
  }
  assert.deepEqual(errors({ use_case: "" }), { use_case: "required" });
  assert.deepEqual(errors({ use_case: "free-trial" }), { use_case: "required" }, "an unknown id is not a choice");
  assert.deepEqual(errors({ use_case: "other" }), {}, "a visitor who fits none of the listed uses can say so");
  assert.deepEqual(errors({ email: "", use_case: "" }), { email: "required", use_case: "required" });
});

test("CW-4: both languages render the same form schema", () => {
  const { site, config } = load({ hostname: "127.0.0.1", search: "" });
  for (const lang of ["en", "zh-Hant"]) {
    const html = site.renderCloudWaitlist(lang);
    assert.match(html, /<div class="cloud-waitlist" id="cloud-beta"/);
    assert.match(html, /<input id="cloud-email" name="email" type="email" required/);
    const options = [...html.matchAll(/<option value="([^"]*)">/g)].map((match) => match[1]);
    assert.equal(options[0], "", "the placeholder stays first");
    assert.equal(options.at(-1), "other", "Something else stays last");
    assert.deepEqual(options.slice(1, -1).sort(), ["aspect-language-revisions", "interactive-3d-how-it-works", "product-launch-explainer", "product-social-ads", "story-motion-comic", "studio-pro-assembly"]);
    // What the visitor hands over, and when they will hear.
    assert.match(html, lang === "en" ? /turn a sentence from you into a finished, checked MP4/ : /把你的一句話，在我們的伺服器上做成檢查過的 MP4 成片/);
    assert.match(html, lang === "en" ? /Start and revise with a sentence/ : /開新片、改版都只要一句話/);
    assert.equal(html.match(lang === "en" ? /January 31, 2027/g : /2027 年 1 月 31 日/g).length, 3, "the decision date is in the lead, under the button and on the confirmation");
    assert.match(html, /aria-describedby="cloud-email-hint cloud-email-error"/);
    assert.match(html, /<div class="cloud-field cloud-other" hidden>/, "the free-text line starts hidden");
    assert.match(html, /name="use_case_other" type="text" maxlength="120"/);
    const pills = [...html.matchAll(/class="cloud-pill" value="([^"]*)" aria-pressed="false"/g)].map((match) => match[1]);
    assert.deepEqual(pills, ["credits", "monthly", "team-batch", "unsure"], "the free trial is the offer, not a payment choice");
    assert.match(html, /name="billing_pref" value=""/, "no payment choice is preselected");
    assert.doesNotMatch(/<fieldset[\s\S]*?<\/fieldset>/.exec(html)[0], /big-name|大廠/, "the price promise is not part of the payment question");
    assert.match(html, /<legend>[^<]+<\/legend>/, "the question alone names the group");
    assert.doesNotMatch(html, /aria-pressed="true"/);
    assert.match(html, /name="_gotcha" tabindex="-1"/);
    assert.doesNotMatch(html, /class="cloud-preview"/, "a wired form is not labelled as a preview");
    assert.match(site.renderCloudWaitlist(lang, { ...config, enabled: false, endpoint: "" }), /class="cloud-preview"/, "an unwired form says so");
    assert.match(html, lang === "en" ? /1 first render \+ 2 revisions/ : /1 次初版＋2 次改版/);
  }
  const wired = site.renderCloudWaitlist("en", { ...config, endpoint: "https://forms.example/f/1", freeTrialExports: 5, decisionDate: "2027-03-09" });
  assert.match(wired, /We’ll decide by March 9, 2027/, "the date follows decisionDate");
  assert.doesNotMatch(wired, /January/);
  assert.doesNotMatch(wired, /class="cloud-preview"/);
  assert.match(wired, /5 free exports/);
  assert.match(wired, /1 first render \+ 4 revisions/);
  assert.doesNotMatch(wired, /3 free/, "the offer follows freeTrialExports everywhere");
  assert.match(site.renderCloudJumpNote("zh-Hant"), /class="cloud-jump-note"><a href="#cloud-beta">/);
});

test("CW-4b: the use cases are listed in a different order from one visit to the next", () => {
  const { site } = load({ hostname: "127.0.0.1", search: "" });
  // The answers choose the first pipeline to build, so no option may always come first.
  const firsts = new Set();
  for (let visit = 0; visit < 120; visit++) firsts.add(/<option value="([^"]+)">/.exec(site.renderCloudWaitlist("en"))[1]);
  assert.equal(firsts.size, 6, `first options seen: ${[...firsts]}`);
  assert.equal(firsts.has("other"), false);
});

test("CW-5: json-cors posts JSON and reads the provider's verdict", async () => {
  const backend = await mockBackend((request, res) => json(res, 200, { ok: true }));
  try {
    const { site, config } = load();
    Object.assign(config, { adapter: "json-cors", endpoint: backend.url, extraFields: { access_key: "public-key" } });
    assert.equal((await site.submitCloudWaitlist(SIGN_UP)).ok, true);
    const [request] = backend.requests;
    assert.equal(request.method, "POST");
    assert.equal(request.headers["content-type"], "application/json");
    assert.equal(request.headers.accept, "application/json");
    assert.deepEqual(JSON.parse(request.body), { access_key: "public-key", ...SENT }, "the honeypot field is not sent");
  } finally {
    await backend.close();
  }
});

test("CW-6: json-cors treats an HTTP error or a refusal in the body as a failure", async () => {
  const replies = [
    (res) => json(res, 422, { ok: false }),
    (res) => json(res, 200, { ok: false }),
    (res) => json(res, 200, { success: false }),
    (res) => res.writeHead(200).end("thanks"),
  ];
  const backend = await mockBackend((request, res, count) => replies[count - 1](res));
  try {
    const { site, config } = load();
    Object.assign(config, { adapter: "json-cors", endpoint: backend.url });
    assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "rejected", "HTTP 422");
    assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "rejected", "Formspree-style {ok: false}");
    assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "rejected", "Web3Forms-style {success: false}");
    assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "sent", "a webhook that answers 200 without JSON");
  } finally {
    await backend.close();
  }
});

test("CW-7: apps-script posts JSON as text/plain and follows the Web App redirect to {ok: true}", async () => {
  // A Google Apps Script Web App answers the POST with a redirect to the JSON result.
  const backend = await mockBackend((request, res) => {
    if (request.method === "POST") return res.writeHead(302, { Location: "/result" }).end();
    json(res, 200, request.url === "/result" ? { ok: true } : { ok: false });
  });
  try {
    const { site, config } = load();
    Object.assign(config, { adapter: "apps-script", endpoint: backend.url });
    assert.equal((await site.submitCloudWaitlist(SIGN_UP)).ok, true);
    const [post, result] = backend.requests;
    assert.equal(post.method, "POST");
    assert.equal(post.headers["content-type"], "text/plain;charset=utf-8", "a simple request, so browsers skip the CORS preflight");
    assert.deepEqual(JSON.parse(post.body), SENT);
    assert.equal(`${result.method} ${result.url}`, "GET /result");
  } finally {
    await backend.close();
  }
});

test("CW-8: apps-script needs a real {ok: true}, since a sign-in page also answers 200", async () => {
  const replies = [(res) => res.writeHead(200, { "Content-Type": "text/html" }).end("<title>Sign in</title>"), (res) => json(res, 200, { ok: false, error: "quota" })];
  const backend = await mockBackend((request, res, count) => replies[count - 1](res));
  try {
    const { site, config } = load();
    Object.assign(config, { adapter: "apps-script", endpoint: backend.url });
    assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "rejected");
    assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "rejected");
  } finally {
    await backend.close();
  }
});

test("CW-9: google-forms posts the mapped entry fields as a form", async () => {
  const backend = await mockBackend((request, res) => res.writeHead(200, { "Content-Type": "text/html" }).end("<html></html>"));
  try {
    const { site, config } = load();
    const fieldMap = { email: "entry.1001", use_case: "entry.1002", billing_pref: "entry.1003", lang: "entry.1004", source: "entry.1005", trial_exports_offered: "entry.1006" };
    Object.assign(config, { adapter: "google-forms", endpoint: backend.url, fieldMap });
    assert.equal((await site.submitCloudWaitlist({ ...SIGN_UP, billing_pref: "" })).ok, true);
    const [request] = backend.requests;
    assert.equal(request.method, "POST");
    assert.match(request.headers["content-type"], /^application\/x-www-form-urlencoded/);
    assert.deepEqual(Object.fromEntries(new URLSearchParams(request.body)), {
      "entry.1001": "maya@northwind.studio",
      "entry.1002": "aspect-language-revisions",
      "entry.1004": "en",
      "entry.1005": "samebutwow-site#cloud-beta",
      "entry.1006": "3",
    }, "an unanswered optional question is left out");

    // Free text is posted only when the form maps it and the visitor typed some.
    backend.requests.length = 0;
    const other = { ...SIGN_UP, use_case: "other", use_case_other: "Reels for a cafe" };
    await site.submitCloudWaitlist(other);
    assert.equal(new URLSearchParams(backend.requests[0].body).has("entry.1007"), false, "unmapped");
    config.fieldMap = { ...fieldMap, use_case_other: "entry.1007" };
    await site.submitCloudWaitlist(other);
    assert.equal(new URLSearchParams(backend.requests[1].body).get("entry.1007"), "Reels for a cafe");
    await site.submitCloudWaitlist({ ...other, use_case_other: "" });
    assert.equal(new URLSearchParams(backend.requests[2].body).has("entry.1007"), false, "mapped and empty");
    backend.requests.length = 1;

    config.fieldMap = { use_case: "entry.1002" };
    assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "not-configured", "a field map without the email entry");
    assert.equal(backend.requests.length, 1);
  } finally {
    await backend.close();
  }
});

test("CW-10: a failed sign-up can be sent again", async () => {
  const backend = await mockBackend((request, res, count) => (count === 1 ? json(res, 500, { error: "busy" }) : json(res, 200, { ok: true })));
  // `count` restarts with each adapter because the request log is emptied below.
  try {
    const { site, config } = load();
    for (const adapter of ["json-cors", "apps-script"]) {
      backend.requests.length = 0;
      Object.assign(config, { adapter, endpoint: backend.url });
      assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "rejected", `${adapter}: HTTP 500`);
      assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "sent", `${adapter}: the retry goes through`);
      assert.equal(backend.requests.length, 2, `${adapter}: one request per attempt`);
    }
  } finally {
    await backend.close();
  }
});

test("CW-11: an unreachable or silent backend fails with a code the form can explain", async () => {
  const silent = await mockBackend(() => {});
  const closed = await mockBackend(() => {});
  await closed.close();
  try {
    const { site, config } = load();
    Object.assign(config, { adapter: "json-cors", endpoint: closed.url });
    assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "network");
    Object.assign(config, { adapter: "google-forms", fieldMap: { email: "entry.1" } });
    assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "network", "google-forms still reports a request that never left");
    Object.assign(config, { adapter: "apps-script", endpoint: silent.url, timeoutMs: 150 });
    assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "timeout");
  } finally {
    await silent.close();
  }
});

test("CW-12: nothing is sent for a filled honeypot or an unusable configuration", async () => {
  const backend = await mockBackend((request, res) => json(res, 200, { ok: true }));
  try {
    const { site, config } = load();
    Object.assign(config, { adapter: "json-cors", endpoint: backend.url });
    const dropped = await site.submitCloudWaitlist({ ...SIGN_UP, _gotcha: "https://spam.example" });
    assert.equal(dropped.ok, true, "a bot is told it succeeded");
    assert.equal(dropped.dropped, true);

    for (const settings of [{ endpoint: "" }, { endpoint: "not a url" }, { endpoint: backend.url.replace("127.0.0.1", "forms.example") }, { adapter: "carrier-pigeon" }]) {
      Object.assign(config, { adapter: "json-cors", endpoint: backend.url }, settings);
      assert.equal(await outcome(site.submitCloudWaitlist(SIGN_UP)), "not-configured", JSON.stringify(settings));
    }
    assert.equal(backend.requests.length, 0);
  } finally {
    await backend.close();
  }
});

test("CW-13: fetchCloudWaitlistCount reads {ok:true, count} only from enabled apps-script and ignores bad replies", async () => {
  const replies = [
    (res) => json(res, 200, { ok: true, count: 24 }),
    (res) => json(res, 200, { ok: false, count: 24 }),
    (res) => res.writeHead(200, { "Content-Type": "text/html" }).end("<html>doGet missing</html>"),
    (res) => json(res, 200, { ok: true, count: -3 }),
    (res) => json(res, 200, { ok: true, count: "12" }),
    (res) => json(res, 500, { ok: true, count: 12 }),
  ];
  const backend = await mockBackend((request, res, count) => replies[count - 1](res));
  try {
    const { site, config } = load();
    Object.assign(config, { enabled: true, adapter: "apps-script", endpoint: backend.url });
    assert.equal(await site.fetchCloudWaitlistCount(), 24);
    assert.equal(backend.requests[0].method, "GET");
    for (let i = 0; i < 5; i++) assert.equal(await site.fetchCloudWaitlistCount(), null);
    assert.equal(await site.fetchCloudWaitlistCount({ ...config, enabled: false }), null);
    assert.equal(await site.fetchCloudWaitlistCount({ ...config, adapter: "json-cors" }), null);
  } finally {
    await backend.close();
  }
});
