// SEC-12 Cloud Beta waitlist in a real browser: who sees the block, the form's states,
// what each adapter puts on the wire from a cross-origin page, keyboard use, the language
// switch and the layout from 320px to 1440px in English and Traditional Chinese.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { findChrome, launchChrome, loadPlaywright } from "../engine/env.mjs";
import { ROOT, canRender } from "./helpers.mjs";

const RENDER = canRender() ? {} : { skip: "Chrome/Chromium or playwright-core not available" };
const PUBLIC_DIR = path.join(ROOT, "website", "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png", ".vtt": "text/vtt; charset=utf-8" };

/** The site file for a URL path, or null. `settings` stands in for the commit that wires a form backend. */
function siteFile(urlPath, settings) {
  const relative = urlPath.endsWith("/") ? urlPath + "index.html" : urlPath;
  const type = TYPES[path.extname(relative)];
  const file = path.join(PUBLIC_DIR, relative);
  if (!type || !/^\/[a-zA-Z0-9_./-]+$/.test(relative) || relative.includes("..") || !fs.existsSync(file)) return null;
  let body = fs.readFileSync(file);
  if (relative === "/cloud-waitlist.js" && settings) body = Buffer.concat([body, Buffer.from(`\nObject.assign(CLOUD_WAITLIST_CONFIG, ${JSON.stringify(settings)});\n`)]);
  return { type, body };
}

const listen = (server) => new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(`http://127.0.0.1:${server.address().port}`)));
const close = (server) => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); });

const USE_CASES = ["studio-pro-assembly", "aspect-language-revisions", "product-launch-explainer", "interactive-3d-how-it-works", "story-motion-comic", "product-social-ads"];
const FIELD_MAP = { email: "entry.1001", use_case: "entry.1002", billing_pref: "entry.1003", lang: "entry.1004", source: "entry.1005", trial_exports_offered: "entry.1006", use_case_other: "entry.1007" };

test("CW-E2E: the Cloud Beta waitlist on the product page", RENDER, async (t) => {
  // The site and the form backend are different origins, as they are in production.
  let settings = null;
  const site = http.createServer((req, res) => {
    const found = siteFile(new URL(req.url, "http://site").pathname, settings);
    if (!found) return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": found.type, "Cache-Control": "no-store" }).end(found.body);
  });
  const sent = [];
  let reply = (res) => res.writeHead(200, { "Content-Type": "application/json" }).end('{"ok":true}');
  const backend = http.createServer((req, res) => {
    let body = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      sent.push({ method: req.method, type: req.headers["content-type"], accept: req.headers.accept, body });
      res.setHeader("Access-Control-Allow-Origin", "*");
      if (req.method === "OPTIONS") return res.writeHead(204, { "Access-Control-Allow-Headers": "content-type, accept" }).end();
      reply(res, sent.filter((request) => request.method === "POST").length);
    });
  });
  const siteUrl = await listen(site);
  const endpoint = (await listen(backend)) + "/waitlist";
  const { chromium } = await loadPlaywright();
  const browser = await launchChrome(chromium, { headless: true, executablePath: findChrome() });

  async function open({ query = "", width = 1440, height = 900, wire = null } = {}) {
    settings = wire;
    sent.length = 0;
    reply = (res) => res.writeHead(200, { "Content-Type": "application/json" }).end('{"ok":true}');
    const page = await browser.newPage({ viewport: { width, height } });
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    await page.goto(`${siteUrl}/${query}`, { waitUntil: "load" });
    await page.waitForSelector("#start");
    return { page, failures };
  }
  async function fill(page, { billing = "monthly" } = {}) {
    await page.fill("#cloud-email", "maya@northwind.studio");
    await page.selectOption("#cloud-use-case", "aspect-language-revisions");
    if (billing) await page.click(`.cloud-pill[value="${billing}"]`);
  }
  const chosen = (page) => page.locator('.cloud-pill[aria-pressed="true"]').evaluateAll((pills) => pills.map((pill) => pill.value));
  const state = (page) => page.getAttribute("#cloud-waitlist-form", "data-state");
  const posts = () => sent.filter((request) => request.method === "POST");

  try {
    await t.test("the block sits below the Studio Pro demo and the three start cards stay", async () => {
      const { page, failures } = await open({ wire: { enabled: false, endpoint: "" } });
      assert.equal(await page.locator("#start .start-cards > article").count(), 3);
      assert.equal(await page.evaluate(() => document.querySelector("#studio-pro-demo").nextElementSibling.id), "cloud-beta");
      assert.equal(await page.evaluate(() => document.querySelector("#cloud-beta").parentElement.id), "start");
      assert.equal(await page.evaluate(() => document.querySelector(".start-cards .featured-tier").nextElementSibling.className), "cloud-jump-note");
      assert.equal(await page.getAttribute(".cloud-jump-note a", "href"), "#cloud-beta");
      const options = await page.locator("#cloud-use-case option").evaluateAll((list) => list.map((option) => option.value));
      assert.equal(options[0], "");
      assert.equal(options.at(-1), "other");
      assert.deepEqual(options.slice(1, -1).sort(), [...USE_CASES].sort());
      assert.deepEqual(await page.locator(".cloud-pill").evaluateAll((pills) => pills.map((pill) => pill.value)), ["credits", "monthly", "team-batch", "unsure"]);
      assert.deepEqual(await chosen(page), [], "no payment choice is preselected");
      assert.equal(await page.locator(".cloud-preview").count(), 1, "an unwired form is labelled as a preview");
      assert.deepEqual(failures, []);
      await page.close();
    });

    await t.test("public visitors do not see an unwired form, and a preview link does", async () => {
      // Serve the same files under a public host name, so the page is not on loopback.
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await context.route("https://samebutwow.example/**", (route) => {
        const found = siteFile(new URL(route.request().url()).pathname, { enabled: false, endpoint: "" });
        return found ? route.fulfill({ status: 200, contentType: found.type, body: found.body }) : route.fulfill({ status: 404 });
      });
      const page = await context.newPage();
      const failures = [];
      page.on("pageerror", (error) => failures.push(error.message));
      await page.goto("https://samebutwow.example/", { waitUntil: "load" });
      await page.waitForSelector("#start");
      assert.equal(await page.locator("#cloud-beta, .cloud-jump-note").count(), 0);
      assert.equal(await page.locator("#start .start-cards > article").count(), 3);
      assert.equal(await page.getAttribute("#language", "href"), "?lang=zh");

      await page.goto("https://samebutwow.example/?cloudPreview=1", { waitUntil: "load" });
      await page.waitForSelector("#cloud-beta");
      assert.equal(await page.locator(".cloud-jump-note").count(), 1);
      // The preview survives a language switch, and nothing is sent from it.
      await page.click("#language");
      await page.waitForURL("https://samebutwow.example/?lang=zh&cloudPreview=1");
      await page.waitForSelector("#cloud-beta");
      await fill(page);
      await page.click(".cloud-submit");
      await page.waitForSelector('.cloud-alert[data-tone="notice"]:not(:empty)');
      assert.match(await page.textContent(".cloud-alert"), /預覽模式/);
      assert.equal(await state(page), "idle", "an unwired preview is not a failure to retry");
      assert.equal(await page.textContent(".cloud-submit"), "加入候補名單");
      assert.deepEqual(failures, []);
      await context.close();
    });

    await t.test("an empty form names what is missing and sends nothing", async () => {
      const { page } = await open({ wire: { adapter: "json-cors", endpoint } });
      assert.equal(await page.locator(".cloud-preview").count(), 0, "a wired form is not labelled as a preview");
      await page.click(".cloud-submit");
      assert.equal(await page.getAttribute("#cloud-email", "aria-invalid"), "true");
      assert.equal(await page.getAttribute("#cloud-use-case", "aria-invalid"), "true");
      assert.equal(await page.textContent("#cloud-email-error"), "Enter your email address.");
      assert.equal(await page.textContent("#cloud-use-case-error"), "Choose the closest match.");
      assert.equal(await page.evaluate(() => document.activeElement.id), "cloud-email", "focus moves to the first field to fix");
      assert.match(await page.getAttribute("#cloud-email", "aria-describedby"), /\bcloud-email-error$/);

      await page.fill("#cloud-email", "maya@northwind");
      assert.equal(await page.getAttribute("#cloud-email", "aria-invalid"), "false", "the error clears while typing");
      await page.click(".cloud-submit");
      assert.match(await page.textContent("#cloud-email-error"), /doesn’t look right/);
      assert.equal(await state(page), "idle");
      assert.equal(sent.length, 0);
      await page.close();
    });

    await t.test("json-cors: one cross-origin JSON POST, even when the button is pressed twice", async () => {
      const { page, failures } = await open({ wire: { adapter: "json-cors", endpoint } });
      // The backend holds its answer until the test has tried to send twice more.
      let answer;
      reply = (res) => { answer = () => res.writeHead(200, { "Content-Type": "application/json" }).end('{"ok":true}'); };
      await fill(page);
      await page.click(".cloud-submit");
      assert.equal(await state(page), "submitting");
      assert.equal(await page.getAttribute(".cloud-submit", "aria-disabled"), "true");
      assert.equal(await page.textContent(".cloud-status"), "Joining…", "progress is announced");
      // Playwright will not click a control that reports itself disabled, so press it the way a visitor still can.
      await page.click(".cloud-submit", { force: true });
      await page.keyboard.press("Enter");
      // Fail here, not at the job's time limit, if the request never arrives.
      for (const deadline = Date.now() + 10000; !answer && Date.now() < deadline;) await new Promise((resolve) => setTimeout(resolve, 10));
      assert.ok(answer, "the sign-up reached the backend");
      // The field can still be edited while the request is in flight. The confirmation must show what was sent.
      await page.fill("#cloud-email", "edited@northwind.studio");
      answer();
      await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      assert.equal(await state(page), "success");
      assert.equal(await page.isHidden("#cloud-waitlist-form"), true);
      assert.equal(await page.evaluate(() => document.activeElement.id), "cloud-waitlist-done-title", "focus moves to the confirmation");
      assert.equal(await page.textContent(".cloud-done-email strong"), "maya@northwind.studio", "the confirmation repeats the address");
      assert.equal(posts().length, 1);
      assert.match(posts()[0].type, /^application\/json/);
      assert.equal(posts()[0].accept, "application/json");
      assert.deepEqual(JSON.parse(posts()[0].body), {
        email: "maya@northwind.studio",
        use_case: "aspect-language-revisions",
        use_case_other: "",
        billing_pref: "monthly",
        lang: "en",
        source: "samebutwow-site#cloud-beta",
        trial_exports_offered: 3,
      });
      // The confirmation survives a language switch, so nobody signs up twice.
      await page.click("#language");
      await page.waitForURL(/\?lang=zh$/);
      await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      assert.equal(await page.isHidden("#cloud-waitlist-form"), true);
      assert.equal(await page.textContent("#cloud-waitlist-done-title"), "已加入候補名單。");
      assert.equal(await page.textContent(".cloud-done-email strong"), "maya@northwind.studio");
      assert.equal(await page.evaluate(() => sessionStorage.length), 0, "the address is not left in storage");
      // And a second one.
      await page.click("#language");
      await page.waitForURL((url) => !url.search);
      await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      assert.equal(await page.textContent(".cloud-done-email strong"), "maya@northwind.studio");
      assert.equal(await page.evaluate(() => sessionStorage.length), 0);
      // A wrong address is fixed by signing up again, starting from the one that was sent.
      await page.click(".cloud-again");
      assert.equal(await page.isVisible("#cloud-waitlist-form"), true);
      assert.equal(await page.isHidden("#cloud-waitlist-done"), true);
      assert.equal(await state(page), "idle");
      assert.equal(await page.inputValue("#cloud-email"), "maya@northwind.studio");
      assert.equal(await page.evaluate(() => document.activeElement.id), "cloud-email");
      assert.equal(posts().length, 1);
      assert.deepEqual(failures, []);
      await page.close();
    });

    await t.test("apps-script: JSON as text/plain, so the browser sends no CORS preflight", async () => {
      const { page } = await open({ query: "?lang=zh", wire: { adapter: "apps-script", endpoint } });
      await fill(page, { billing: null });
      await page.click(".cloud-submit");
      await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      assert.deepEqual(sent.filter((request) => request.method === "OPTIONS"), [], "no CORS preflight");
      assert.equal(posts().length, 1);
      assert.equal(posts()[0].type, "text/plain;charset=utf-8");
      const body = JSON.parse(posts()[0].body);
      assert.equal(body.lang, "zh-Hant");
      assert.equal(body.billing_pref, "", "the payment question was left unanswered");
      await page.close();
    });

    await t.test("google-forms: a no-cors form POST of the mapped entries", async () => {
      const { page } = await open({ wire: { adapter: "google-forms", endpoint, fieldMap: FIELD_MAP } });
      // Google Forms answers with a page the script cannot read.
      reply = (res) => res.writeHead(200, { "Content-Type": "text/html" }).end("<html></html>");
      await fill(page, { billing: "team-batch" });
      await page.click(".cloud-submit");
      await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      assert.deepEqual(sent.map((request) => request.method), ["POST"]);
      assert.match(sent[0].type, /^application\/x-www-form-urlencoded/);
      assert.deepEqual(Object.fromEntries(new URLSearchParams(sent[0].body)), {
        "entry.1001": "maya@northwind.studio",
        "entry.1002": "aspect-language-revisions",
        "entry.1003": "team-batch",
        "entry.1004": "en",
        "entry.1005": "samebutwow-site#cloud-beta",
        "entry.1006": "3",
      });
      await page.close();
    });

    await t.test("Something else offers an optional line, sent only with that answer", async () => {
      const { page, failures } = await open({ wire: { adapter: "json-cors", endpoint } });
      await page.fill("#cloud-email", "maya@northwind.studio");
      assert.equal(await page.isHidden("#cloud-use-case-other"), true);
      await page.selectOption("#cloud-use-case", "other");
      assert.equal(await page.isVisible("#cloud-use-case-other"), true);
      await page.focus("#cloud-use-case");
      await page.keyboard.press("Tab");
      assert.equal(await page.evaluate(() => document.activeElement.id), "cloud-use-case-other", "the line is the next stop after the question");
      assert.equal(await page.isHidden("#cloud-other-left"), true, "no counter while there is plenty of room");
      await page.keyboard.type(`  Reels for a cafe <b>${"x".repeat(85)}`);
      assert.equal(await page.textContent("#cloud-other-left"), "13 characters left", "the line says when it is nearly full");
      await page.keyboard.type("x".repeat(40));
      assert.equal((await page.inputValue("#cloud-use-case-other")).length, 120, "the answer is capped");
      assert.equal(await page.textContent("#cloud-other-left"), "That’s the limit: 120 characters.", "and says so when it stops taking input");
      assert.equal(await page.getAttribute("#cloud-use-case-other", "aria-describedby"), "cloud-other-left");
      await page.fill("#cloud-use-case-other", "  Reels for a cafe <b> ");

      // The line and the answer survive a language switch.
      await page.click("#language");
      await page.waitForURL(/\?lang=zh$/);
      await page.waitForSelector("#cloud-beta");
      assert.equal(await page.inputValue("#cloud-use-case"), "other");
      assert.equal(await page.isVisible("#cloud-use-case-other"), true);
      assert.equal(await page.inputValue("#cloud-use-case-other"), "  Reels for a cafe <b> ");

      // Changing to a listed answer hides the line, and its text is not sent.
      await page.selectOption("#cloud-use-case", "story-motion-comic");
      assert.equal(await page.isHidden("#cloud-use-case-other"), true);
      await page.selectOption("#cloud-use-case", "other");
      await page.click(".cloud-submit");
      await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      const body = JSON.parse(posts()[0].body);
      assert.equal(body.use_case, "other");
      assert.equal(body.use_case_other, "Reels for a cafe <b>", "sent as typed, trimmed");
      assert.equal(await page.locator("#cloud-beta b").count(), 0, "the answer is never written into the page as markup");
      assert.deepEqual(failures, []);
      await page.close();

      // Leaving the line empty is fine, and a listed answer never carries stale text.
      const second = await open({ wire: { adapter: "json-cors", endpoint } });
      await second.page.fill("#cloud-email", "maya@northwind.studio");
      await second.page.selectOption("#cloud-use-case", "other");
      await second.page.fill("#cloud-use-case-other", "CI rendering");
      await second.page.selectOption("#cloud-use-case", "product-launch-explainer");
      await second.page.click(".cloud-submit");
      await second.page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      assert.equal(JSON.parse(posts()[0].body).use_case_other, "");
      await second.page.close();
    });

    await t.test("a failed sign-up keeps the answers and goes through on a second try", async () => {
      for (const adapter of ["json-cors", "apps-script"]) {
        const { page } = await open({ wire: { adapter, endpoint } });
        reply = (res, count) => res.writeHead(count === 1 ? 503 : 200, { "Content-Type": "application/json" }).end(count === 1 ? "{}" : '{"ok":true}');
        await fill(page);
        await page.click(".cloud-submit");
        await page.waitForSelector('#cloud-waitlist-form[data-state="error"]');
        assert.match(await page.textContent(".cloud-alert"), /Try again in a moment/, adapter);
        assert.equal(await page.textContent(".cloud-submit"), "Try again");
        assert.equal(await page.getAttribute(".cloud-submit", "aria-disabled"), "false");
        assert.equal(await page.inputValue("#cloud-email"), "maya@northwind.studio");
        assert.equal(await page.inputValue("#cloud-use-case"), "aspect-language-revisions");
        assert.deepEqual(await chosen(page), ["monthly"]);
        if (adapter === "json-cors") {
          // Changing an answer clears the failure message.
          await page.selectOption("#cloud-use-case", "story-motion-comic");
          assert.equal(await page.textContent(".cloud-alert"), "");
          assert.equal(await page.textContent(".cloud-submit"), "Join the waitlist");
          // A corrected address is the one sent and confirmed.
          await page.fill("#cloud-email", "maya.lin@northwind.studio");
        }
        await page.click(".cloud-submit");
        await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
        assert.equal(posts().length, 2, adapter);
        if (adapter === "json-cors") {
          assert.equal(JSON.parse(posts()[1].body).email, "maya.lin@northwind.studio");
          assert.equal(await page.textContent(".cloud-done-email strong"), "maya.lin@northwind.studio");
        }
        await page.close();
      }
      // The backend is gone: google-forms cannot read replies, but it still notices a request that never arrived.
      const { page } = await open({ wire: { adapter: "google-forms", endpoint: "http://127.0.0.1:9/waitlist", fieldMap: FIELD_MAP } });
      await fill(page);
      await page.click(".cloud-submit");
      await page.waitForSelector('#cloud-waitlist-form[data-state="error"]');
      assert.match(await page.textContent(".cloud-alert"), /couldn’t reach the waitlist/);
      await page.close();
    });

    await t.test("a wrong address is fixed by signing up again", async () => {
      const { page, failures } = await open({ wire: { adapter: "json-cors", endpoint } });
      await fill(page);
      await page.fill("#cloud-email", "maya@northwind.studoi");
      await page.click(".cloud-submit");
      await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      await page.focus(".cloud-again");
      await page.keyboard.press("Enter");
      assert.equal(await page.isHidden("#cloud-waitlist-done"), true);
      assert.equal(await page.evaluate(() => document.activeElement.id), "cloud-email");
      assert.equal(await page.inputValue("#cloud-use-case"), "aspect-language-revisions", "the other answers are kept");
      assert.deepEqual(await chosen(page), ["monthly"]);
      await page.fill("#cloud-email", "maya@northwind.studio");
      await page.click(".cloud-submit");
      await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      assert.equal(await page.isHidden("#cloud-waitlist-form"), true);
      assert.equal(await state(page), "success");
      assert.equal(await page.evaluate(() => document.activeElement.id), "cloud-waitlist-done-title");
      assert.equal(await page.textContent(".cloud-done-email strong"), "maya@northwind.studio");
      assert.deepEqual(posts().map((request) => JSON.parse(request.body).email), ["maya@northwind.studoi", "maya@northwind.studio"]);
      // The newest address is the one carried across a language switch.
      await page.click("#language");
      await page.waitForURL(/\?lang=zh$/);
      await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      assert.equal(await page.textContent(".cloud-done-email strong"), "maya@northwind.studio");
      // The answers came along too, so signing up again after the switch starts from them.
      await page.click(".cloud-again");
      assert.equal(await page.inputValue("#cloud-email"), "maya@northwind.studio");
      assert.equal(await page.inputValue("#cloud-use-case"), "aspect-language-revisions");
      assert.deepEqual(await chosen(page), ["monthly"]);
      assert.equal(posts().length, 2);
      assert.deepEqual(failures, []);
      await page.close();
    });

    await t.test("a filled honeypot looks like success and sends nothing", async () => {
      const { page } = await open({ wire: { adapter: "json-cors", endpoint } });
      await fill(page);
      await page.evaluate(() => { document.querySelector('[name="_gotcha"]').value = "https://spam.example"; });
      await page.click(".cloud-submit");
      await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      assert.equal(sent.length, 0);
      await page.close();
    });

    await t.test("the form works from the keyboard, and the honeypot is out of the tab order", async () => {
      const { page } = await open({ wire: { adapter: "json-cors", endpoint } });
      await page.focus("#cloud-email");
      await page.keyboard.type("maya@northwind.studio");
      await page.keyboard.press("Tab");
      assert.equal(await page.evaluate(() => document.activeElement.getAttribute("href")), "#about", "the hint links to who is asking");
      await page.keyboard.press("Tab");
      assert.equal(await page.evaluate(() => document.activeElement.id), "cloud-use-case");
      await page.selectOption("#cloud-use-case", "story-motion-comic");
      await page.keyboard.press("Tab");
      assert.equal(await page.evaluate(() => document.activeElement.value), "credits");
      await page.keyboard.press("Space");
      assert.deepEqual(await chosen(page), ["credits"]);
      await page.keyboard.press("Tab");
      assert.notEqual(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), "none", "the focused pill shows a focus ring");
      await page.keyboard.press("Enter");
      assert.deepEqual(await chosen(page), ["monthly"], "one answer at a time, and Enter on a pill does not send the form");
      await page.keyboard.press("Space");
      assert.deepEqual(await chosen(page), [], "pressing the chosen pill again clears the optional answer");
      await page.keyboard.press("Space");
      assert.deepEqual(await chosen(page), ["monthly"]);
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      assert.equal(await page.evaluate(() => document.activeElement.className), "primary cloud-submit", "the honeypot is skipped");
      assert.equal(sent.length, 0);
      await page.keyboard.press("Enter");
      await page.waitForSelector("#cloud-waitlist-done:not([hidden])");
      assert.equal(JSON.parse(posts()[0].body).billing_pref, "monthly");
      await page.close();
    });

    await t.test("switching language keeps the draft and translates the form", async () => {
      const { page, failures } = await open();
      await fill(page, { billing: "credits" });
      await page.click("#language");
      await page.waitForURL(/\?lang=zh$/);
      await page.waitForSelector("#cloud-beta");
      assert.equal(await page.getAttribute("html", "lang"), "zh-Hant");
      assert.equal(await page.inputValue("#cloud-email"), "maya@northwind.studio");
      assert.equal(await page.inputValue("#cloud-use-case"), "aspect-language-revisions");
      assert.deepEqual(await chosen(page), ["credits"]);
      assert.equal(await page.textContent(".cloud-submit"), "加入候補名單");
      assert.equal(await page.evaluate(() => sessionStorage.length), 0, "the draft is not left in storage");
      // The restored answer can still be cleared.
      await page.click('.cloud-pill[value="credits"]');
      assert.deepEqual(await chosen(page), []);
      assert.deepEqual(failures, []);
      await page.close();
    });

    await t.test("a tampered saved draft is shown as text or ignored, and never kept", async () => {
      const { page, failures } = await open();
      const restore = async (draft) => {
        await page.evaluate((cloud) => {
          const state = { demos: { moon: {}, coffee: {}, spring: {} }, active: "moon", count: 5, rate: 2, phase: 1, reveal: 43, y: 0, cloud };
          sessionStorage.setItem("switch:" + location.href, JSON.stringify(state));
          sessionStorage.setItem("switch:https://elsewhere.example/", JSON.stringify(state));
        }, draft);
        await page.reload({ waitUntil: "load" });
        await page.waitForSelector("#cloud-beta");
        assert.equal(await page.evaluate(() => sessionStorage.length), 0, "no saved state is kept, even for a URL that never loaded");
      };
      await restore({ joined: true, email: `<img src=x onerror="window.__pwned=1">${"a".repeat(400)}` });
      assert.equal(await page.isVisible("#cloud-waitlist-done"), true);
      assert.equal((await page.textContent(".cloud-done-email strong")).length, 254);
      assert.equal(await page.locator("#cloud-beta img").count(), 0);
      await restore({ joined: "true", email: 7, use_case: "<b>", use_case_other: `<b>${"x".repeat(200)}`, billing_pref: ["monthly"] });
      assert.equal(await page.isVisible("#cloud-waitlist-form"), true, "only a real joined flag shows the confirmation");
      assert.equal(await page.inputValue("#cloud-email"), "");
      assert.equal(await page.inputValue("#cloud-use-case"), "");
      assert.deepEqual(await chosen(page), []);
      assert.equal(await page.evaluate(() => document.querySelector("#cloud-use-case-other").value.length), 120);
      assert.equal(await page.isHidden("#cloud-use-case-other"), true);
      assert.equal(await page.evaluate(() => window.__pwned), undefined);
      assert.deepEqual(failures, []);
      await page.close();
    });

    await t.test("the live count stays hidden below threshold or on bad replies, and shows above threshold", async () => {
      const origEmit = backend.listeners("request")[0];
      let getPayload = '{"ok":true,"count":4}';
      const handler = (req, res) => {
        if (req.method === "GET") {
          res.setHeader("Access-Control-Allow-Origin", "*");
          res.writeHead(200, { "Content-Type": "application/json" }).end(getPayload);
          return;
        }
        origEmit(req, res);
      };
      backend.removeListener("request", origEmit);
      backend.on("request", handler);
      try {
        const p1 = await open({ wire: { adapter: "apps-script", endpoint, minCountToShow: 10 } });
        await p1.page.waitForTimeout(300);
        assert.equal(await p1.page.isHidden("#cloud-waitlist-count"), true, "count below minCountToShow stays hidden");
        await p1.page.close();

        getPayload = '{"ok":true,"count":24}';
        const p2 = await open({ wire: { adapter: "apps-script", endpoint, minCountToShow: 10 } });
        await p2.page.waitForSelector("#cloud-waitlist-count:not([hidden])");
        assert.equal(await p2.page.textContent("#cloud-waitlist-count"), "24 people joined so far");
        await fill(p2.page);
        await p2.page.click(".cloud-submit");
        await p2.page.waitForSelector("#cloud-waitlist-done:not([hidden])");
        assert.equal(await p2.page.textContent("#cloud-waitlist-count"), "25 people joined so far", "new signup increments count");
        await p2.page.close();

        const p3 = await open({ query: "?lang=zh", wire: { adapter: "apps-script", endpoint, minCountToShow: 10 } });
        await p3.page.waitForSelector("#cloud-waitlist-count:not([hidden])");
        assert.equal(await p3.page.textContent("#cloud-waitlist-count"), "已有 24 人加入候補");
        await p3.page.close();
      } finally {
        backend.removeListener("request", handler);
        backend.on("request", origEmit);
      }
    });

    await t.test("the layout holds from 320px to 1440px in both languages", async () => {
      for (const query of ["", "?lang=zh"]) {
        for (const width of [320, 390, 560, 768, 920, 1040, 1041, 1100, 1440]) {
          const { page } = await open({ query, width });
          const label = `${query || "en"} at ${width}px`;
          const layout = await page.evaluate(() => {
            const box = (selector) => document.querySelector(selector).getBoundingClientRect();
            const block = box("#cloud-beta");
            const inside = [...document.querySelectorAll("#cloud-beta :is(h3, p, li, label, input:not([name=_gotcha]), select, button, .cloud-pill)")]
              .filter((element) => element.getClientRects().length && !element.closest(".cloud-honeypot") && getComputedStyle(element).position !== "absolute")
              .every((element) => { const rect = element.getBoundingClientRect(); return rect.left >= block.left - 0.5 && rect.right <= block.right + 0.5; });
            return {
              overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
              inside,
              sideBySide: box(".cloud-card").top < box(".cloud-copy").bottom,
              footBelowForm: box(".cloud-foot").top >= box(".cloud-card").bottom,
              emailFromTop: box("#cloud-email").top - block.top,
              emailFont: parseFloat(getComputedStyle(document.querySelector("#cloud-email")).fontSize),
              selectFont: parseFloat(getComputedStyle(document.querySelector("#cloud-use-case")).fontSize),
              // The chosen answer must be readable in the closed dropdown.
              cutLabels: (() => {
                const select = document.querySelector("#cloud-use-case");
                const style = getComputedStyle(select);
                const room = select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
                const ruler = document.createElement("canvas").getContext("2d");
                ruler.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
                return [...select.options].filter((option) => ruler.measureText(option.textContent).width > room).map((option) => option.textContent);
              })(),
              smallestTarget: Math.min(...[...document.querySelectorAll("#cloud-email, #cloud-use-case, .cloud-pill, .cloud-submit")].map((element) => element.getBoundingClientRect().height)),
              cards: [...document.querySelectorAll(".start-cards > article")].map((card) => Math.round(card.getBoundingClientRect().top)),
            };
          });
          assert.equal(layout.overflow, 0, `${label}: no sideways scrolling`);
          assert.equal(layout.inside, true, `${label}: nothing spills out of the block`);
          assert.equal(layout.sideBySide, width > 1040, `${label}: two columns above 1040px, one below`);
          assert.equal(layout.footBelowForm, width <= 1040, `${label}: on one column the small print follows the form`);
          // Label widths come from the system font, so this is checked where the page's first-choice fonts exist.
          // English only: its labels are the longest.
          if (!query && process.platform === "darwin") assert.deepEqual(layout.cutLabels, [], `${label}: every option fits in the closed dropdown`);
          if (width === 390) assert.ok(layout.emailFromTop < 700, `${label}: the email field is ${Math.round(layout.emailFromTop)}px into the block, within the first phone screen`);
          assert.ok(layout.emailFont >= 16 && layout.selectFont >= 16, `${label}: 16px fields keep iOS Safari from zooming`);
          assert.ok(layout.smallestTarget >= 44, `${label}: touch targets are at least 44px tall, got ${layout.smallestTarget}`);
          if (width > 820) assert.equal(new Set(layout.cards).size, 1, `${label}: the three cards share one row`);
          await page.close();
        }
      }
    });
  } finally {
    await browser.close();
    await close(site);
    await close(backend);
  }
});
