// The product page (website/public) in a real browser: navigation, the language switch,
// the chapter bar, the previews, the calculator, the start cards, the footer and sharing tags.
// The Cloud Beta waitlist has its own file, website-waitlist-e2e.test.mjs.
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

test("PAGE-E2E: the product page", RENDER, async (t) => {
  // Videos are not served: every player on the page waits for a press before it loads one.
  const site = http.createServer((req, res) => {
    const pathname = new URL(req.url, "http://site").pathname;
    const relative = pathname.endsWith("/") ? pathname + "index.html" : pathname;
    const type = TYPES[path.extname(relative)];
    const file = path.join(PUBLIC_DIR, relative);
    if (!type || !/^\/[a-zA-Z0-9_./-]+$/.test(relative) || relative.includes("..") || !fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" }).end(fs.readFileSync(file));
  });
  const siteUrl = await new Promise((resolve) => site.listen(0, "127.0.0.1", () => resolve(`http://127.0.0.1:${site.address().port}`)));
  const { chromium } = await loadPlaywright();
  const browser = await launchChrome(chromium, { headless: true, executablePath: findChrome() });

  // Reduced motion turns off smooth scrolling, so a jump has landed by the time the click returns.
  async function open({ query = "", width = 1440, height = 900, touch = false } = {}) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", hasTouch: touch, isMobile: touch });
    // Keep page layout tests independent of the live waitlist count; waitlist-e2e tests the count UI explicitly.
    await context.route("https://script.google.com/**", (route) => route.abort());
    await context.route("https://script.googleusercontent.com/**", (route) => route.abort());
    const page = await context.newPage();
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    await page.goto(`${siteUrl}/${query}`, { waitUntil: "load" });
    await page.waitForSelector("#start");
    return { page, failures, close: () => context.close() };
  }
  const settle = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  // Sets the calculator's rate without focusing it. A focused field makes Firefox scroll back to it a moment
  // later, which would move the page under a test that has just scrolled somewhere else.
  const setRate = (page, value) => page.locator("#rate").evaluate((field, rate) => {
    field.value = rate;
    field.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);

  try {
    await t.test("both languages load without script errors and describe themselves to link previews", async () => {
      for (const [query, lang, locale] of [["", "en", "en_US"], ["?lang=zh", "zh-Hant", "zh_TW"]]) {
        const { page, failures, close } = await open({ query });
        assert.equal(await page.getAttribute("html", "lang"), lang);
        const tags = await page.evaluate(() => ({
          canonical: document.querySelector("link[rel=canonical]").href,
          url: document.querySelector('meta[property="og:url"]').content,
          title: document.querySelector('meta[property="og:title"]').content,
          description: document.querySelector('meta[property="og:description"]').content,
          image: document.querySelector('meta[property="og:image"]').content,
          locale: document.querySelector('meta[property="og:locale"]').content,
          card: document.querySelector('meta[name="twitter:card"]').content,
          alternates: [...document.querySelectorAll("link[rel=alternate][hreflang]")].map((link) => link.hreflang).sort(),
          pageTitle: document.title,
          pageDescription: document.querySelector("meta[name=description]").content,
        }));
        assert.equal(tags.canonical, tags.url);
        assert.equal(new URL(tags.canonical).search, query);
        assert.equal(tags.title, tags.pageTitle);
        assert.equal(tags.description, tags.pageDescription);
        assert.ok(tags.description.length <= 160, `description is ${tags.description.length} characters`);
        assert.match(tags.image, lang === "en" ? /^https:\/\/.+\/media\/launch-en\.jpg$/ : /^https:\/\/.+\/media\/launch-zh\.jpg$/);
        assert.equal(tags.locale, locale);
        assert.equal(tags.card, "summary_large_image");
        assert.deepEqual(tags.alternates, ["en", "x-default", "zh-Hant"]);
        assert.deepEqual(failures, [], lang);
        await close();
      }
      for (const image of ["launch-en.jpg", "launch-zh.jpg"]) assert.ok(fs.existsSync(path.join(PUBLIC_DIR, "media", image)), `${image} exists`);
    });

    await t.test("a section reached by a jump shows no focus frame, and controls still show theirs", async () => {
      const { page, close } = await open({ query: "#start" });
      await page.keyboard.press("Tab");
      for (const selector of ["#top", "#launch", "#demo", "#demos", "#savings", "#start", "#moon-preview"]) {
        const style = await page.evaluate((target) => {
          const section = document.querySelector(target);
          section.focus();
          return { focused: document.activeElement === section, visible: section.matches(":focus-visible"), outline: getComputedStyle(section).outlineStyle };
        }, selector);
        assert.equal(style.focused, true, `${selector} takes focus, so Tab continues from it`);
        assert.equal(style.outline, "none", `${selector} draws no frame`);
      }
      await page.focus("#pair");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Shift+Tab");
      assert.notEqual(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), "none", "a focused button keeps its ring");
      await close();
    });

    await t.test("the language switch keeps the visitor where they were, even after an in-page link", async () => {
      const { page, failures, close } = await open();
      await page.click('#site-nav a[href="#savings"]');
      assert.equal(new URL(page.url()).hash, "#savings");
      await setRate(page, "3.5");
      await page.evaluate(() => scrollTo(0, 0));
      await page.click("#language");
      await page.waitForURL(/\?lang=zh$/);
      await page.waitForSelector("#start");
      await settle(page);
      assert.ok(await page.evaluate(() => scrollY) < 50, "still at the top, not back at the savings section");
      assert.equal(await page.inputValue("#rate"), "3.5");
      assert.deepEqual(failures, []);
      await close();
    });

    await t.test("every language link returns the visitor to that link, with the page state kept", async () => {
      // The two languages differ in height, so a restored pixel offset would be a different place.
      const links = [["film", "#launch-video"], ["demo", "#studio-pro-video"], ["footer", null]];
      for (const [width, height, touch] of [[1440, 900, false], [1024, 720, false], [390, 844, true]]) {
        for (const [name, player] of links) {
          const { page, close } = await open({ width, height, touch });
          const selector = `[data-language="${name}"]`;
          const label = `${name} link at ${width}px`;
          const top = (target) => page.evaluate((query) => Math.round(document.querySelector(query).getBoundingClientRect().top), target);
          await setRate(page, "7.25");
          for (const [pattern, lang] of [[/\?lang=zh$/, "zh-Hant"], [/\/$/, "en"]]) {
            await page.locator(selector).evaluate((link) => scrollTo(0, scrollY + link.getBoundingClientRect().top - innerHeight * 0.6));
            const before = await top(selector);
            await page.locator(selector).evaluate((link) => link.click());
            await page.waitForURL(pattern);
            await page.waitForSelector("#start");
            await settle(page);
            assert.equal(await page.getAttribute("html", "lang"), lang, label);
            assert.equal(new URL(page.url()).hash, "", label);
            assert.equal(await page.inputValue("#rate"), "7.25", `${label}: the calculator keeps its rate`);
            const after = await top(selector);
            assert.ok(Math.abs(after - before) <= 3, `${label}, to ${lang}: the link moved from ${before}px to ${after}px on screen`);
            if (player) {
              const box = await page.evaluate((query) => { const rect = document.querySelector(query).getBoundingClientRect(); return { top: rect.top, bottom: rect.bottom }; }, player);
              assert.ok(box.bottom > 80 && box.top < height - 80, `${label}, to ${lang}: its player is on screen`);
              assert.match(await page.getAttribute(player, "src"), lang === "en" ? /-en\.mp4$/ : /-zh\.mp4$/);
            }
          }
          await close();
        }
      }
    });

    await t.test("the chapter bar names every chapter, steps aside on the way down and returns on the way up", async () => {
      for (const [width, height, touch] of [[1440, 900, false], [390, 844, true]]) {
        const { page, close } = await open({ width, height, touch });
        const label = `${width}px${touch ? ", touch" : ""}`;
        const bar = () => page.evaluate(() => {
          const nav = document.querySelector("#chapter-nav");
          nav.getAnimations().forEach((animation) => animation.finish());
          const rect = nav.getBoundingClientRect();
          return { tucked: nav.classList.contains("tucked"), top: rect.top, screen: innerHeight, names: [...nav.querySelectorAll(".chapter-label")].filter((name) => name.getBoundingClientRect().width > 2).map((name) => name.textContent), target: Math.min(...[...nav.querySelectorAll("a")].map((link) => link.getBoundingClientRect().height)) };
        });
        let state = await bar();
        assert.equal(state.tucked, false, `${label}: shown at the top of the page`);
        assert.deepEqual(state.names, ["Opening", "Overview", "Compare", "Demos", "Savings", "Pricing"], `${label}: every chapter is named`);
        assert.ok(state.target >= 44, `${label}: targets are 44px tall`);

        await page.evaluate(() => scrollTo(0, 2400));
        await settle(page);
        state = await bar();
        assert.equal(state.tucked, true, label);
        assert.ok(state.top >= state.screen, `${label}: off the screen, so it covers nothing`);
        await page.evaluate(() => scrollTo(0, 2200));
        await settle(page);
        state = await bar();
        assert.equal(state.tucked, false, label);
        assert.ok(state.top < state.screen, label);

        // A slow scroll counts: 3px steps add up. A small reversal does not flip the bar.
        const step = async (delta, times) => {
          for (let i = 0; i < times; i++) {
            await page.evaluate((by) => scrollBy(0, by), delta);
            await settle(page);
          }
        };
        await step(3, 6);
        assert.equal((await bar()).tucked, false, `${label}: 18px down is not enough`);
        await step(3, 3);
        assert.equal((await bar()).tucked, true, `${label}: 27px down, in 3px steps, hides it`);
        await step(-3, 4);
        assert.equal((await bar()).tucked, true, `${label}: 12px back up is a wobble, not a change of mind`);
        await step(-3, 2);
        assert.equal((await bar()).tucked, false, `${label}: 18px up brings it back`);

        // A jump down the page lands with the bar out of the way, and focus on the chapter.
        await page.click('#chapter-nav a[href="#savings"]');
        await settle(page);
        assert.equal(new URL(page.url()).hash, "#savings");
        assert.equal(await page.evaluate(() => document.activeElement.id), "savings", `${label}: focus moves to the chapter`);
        assert.equal((await bar()).tucked, true, `${label}: the bar does not cover the landing it caused`);

        // The end of the page shows it again, and focus inside it always does.
        await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
        await settle(page);
        assert.equal((await bar()).tucked, false, `${label}: shown at the end of the page`);
        await page.evaluate(() => scrollTo(0, 2400));
        await settle(page);
        await step(3, 10);
        assert.equal((await bar()).tucked, true, label);
        await page.focus('#chapter-nav a[href="#demo"]');
        state = await bar();
        assert.ok(state.top < state.screen, `${label}: a focused chapter link is on screen`);
        await close();
      }
    });

    await t.test("the menu takes focus when it opens and closes on a tap outside", async () => {
      const { page, close } = await open({ width: 390, height: 844 });
      await page.click("#menu");
      assert.equal(await page.getAttribute("#menu", "aria-expanded"), "true");
      assert.equal(await page.evaluate(() => document.activeElement.closest("#site-nav") !== null), true, "focus is inside the menu");
      await page.mouse.click(195, 600);
      assert.equal(await page.getAttribute("#menu", "aria-expanded"), "false");
      await page.click("#menu");
      await page.keyboard.press("Escape");
      assert.equal(await page.getAttribute("#menu", "aria-expanded"), "false");
      assert.equal(await page.evaluate(() => document.activeElement.id), "menu");
      await close();
    });

    await t.test("the calculator says when a rate is out of range", async () => {
      const { page, close } = await open();
      assert.equal(await page.getAttribute("#rate", "aria-describedby"), "math");
      assert.equal(await page.getAttribute("#rate", "aria-invalid"), "false");
      for (const bad of ["100000.01", "-5", "1.999", ""]) {
        await page.fill("#rate", bad);
        assert.equal(await page.getAttribute("#rate", "aria-invalid"), "true", bad);
        assert.equal(await page.textContent("#estimate"), "—");
        assert.equal(await page.evaluate(() => document.querySelector("#math").classList.contains("invalid")), true);
      }
      await page.fill("#rate", "100000");
      assert.equal(await page.getAttribute("#rate", "aria-invalid"), "false");
      assert.match(await page.textContent("#math"), /5 × US\$100,000\.00 = US\$500,000\.00/);
      assert.ok(await page.evaluate(() => document.querySelector("#rate").getBoundingClientRect().width) >= 118);
      await close();
    });

    await t.test("the interactive preview restarts from the end and survives a position below zero", async () => {
      const { page, failures, close } = await open();
      await page.locator("#demo-frame").scrollIntoViewIfNeeded();
      await page.waitForFunction(() => ready);
      // Seek to the end and wait for the iframe to echo the target position, ignoring any earlier in-flight position echo.
      await page.evaluate(() => new Promise((resolve, reject) => {
        const frame = document.getElementById("demo-frame");
        const target = Number(seek.max) - 0.1;
        const timer = setTimeout(() => {
          window.removeEventListener("message", onMessage);
          reject(new Error(`Timed out waiting for seek echo >= ${target}`));
        }, 5000);
        const onMessage = ({ source, data }) => {
          if (source === frame.contentWindow && data?.scene && Number.isFinite(data.position) && data.position >= target) {
            clearTimeout(timer);
            window.removeEventListener("message", onMessage);
            resolve(data.position);
          }
        };
        window.addEventListener("message", onMessage);
        seek.value = seek.max;
        seek.dispatchEvent(new Event("input"));
      }));
      assert.match(await page.textContent("#clock"), /^0:41 \/ 0:41$/);
      await page.click("#play");
      await page.waitForFunction(() => playing && demos.moon.start < 5);
      await page.click("#play");
      // The Spring scene can report a position a hair below zero. Its 3D frame is not loaded:
      // the page's own controls are what is being checked, and a runner may have no WebGL.
      await page.route("**/demos/spring/**", (route) => route.abort());
      await page.click('[data-demo="spring"]');
      await page.evaluate(() => { demos.spring.start = -0.0055; showTime(); });
      assert.equal(await page.locator('#choices [aria-pressed="true"]').count(), 1);
      // English prompts name the chosen style in lower case.
      await page.click('[data-demo="coffee"]');
      assert.match(await page.textContent("#scene-prompt"), /4:5 watercolor explainer/);
      assert.deepEqual(failures, []);
      await close();
    });

    await t.test("the start cards read free renderer first on a phone, say who each is for, and price in US dollars", async () => {
      for (const [query, audience] of [["", "For people comfortable with a terminal"], ["?lang=zh", "適合會用終端機的人"]]) {
        const { page, close } = await open({ query, width: 390, height: 844 });
        const cards = await page.evaluate(() => [...document.querySelectorAll(".start-cards > article")].map((card) => ({ title: card.querySelector("h3").textContent, top: card.getBoundingClientRect().top, audience: card.querySelector(".audience").textContent })));
        assert.deepEqual(cards.map((card) => card.title), ["SameButWow", "Director Free", "Studio Pro"]);
        assert.ok(cards[0].top < cards[1].top && cards[1].top < cards[2].top, "the order on screen is the order in the page, so Tab follows the eye");
        assert.equal(cards[0].audience, audience);
        const start = await page.innerText("#start");
        assert.doesNotMatch(start, /(?<!US)\$\d/, "every price says which dollar");
        assert.match(start, /US\$11\.99/);
        assert.match(start, /Agensi/);
        assert.deepEqual(await page.locator(".paths-bridge a").evaluateAll((list) => list.map((link) => link.getAttribute("href"))), ["#director-free", "#studio-pro"], "the two Agensi options are one tap from the top of the section");
        assert.equal(await page.evaluate(() => document.querySelector("#studio-pro h3").textContent), "Studio Pro");
        assert.equal(await page.evaluate(() => document.querySelector(".start-cards .featured-tier").nextElementSibling.className), "cloud-jump-note", "the cloud link follows the Studio Pro card");
        await close();
      }
    });

    await t.test("the jump to the Studio Pro demo starts it muted, with captions showing", async () => {
      const { page, close } = await open();
      assert.equal(await page.evaluate(() => document.querySelector("#studio-pro-video").muted), false);
      await page.click(".pro-demo-jump");
      const video = await page.evaluate(() => {
        const player = document.querySelector("#studio-pro-video");
        return { muted: player.muted, captions: [...player.textTracks].filter((track) => track.mode === "showing").map((track) => track.language) };
      });
      assert.equal(video.muted, true, "a jump link does not make the page speak");
      assert.deepEqual(video.captions, ["en"], "the captions carry the voiceover");
      await close();
    });

    await t.test("the Studio Pro demo carries its voiceover as captions", async () => {
      for (const [query, shown] of [["", "en"], ["?lang=zh", "zh-Hant"]]) {
        const { page, close } = await open({ query });
        const tracks = await page.evaluate(() => [...document.querySelectorAll("#studio-pro-video track")].map((track) => ({ lang: track.srclang, kind: track.kind, on: track.default, src: track.getAttribute("src") })));
        assert.deepEqual(tracks.map((track) => track.lang), ["en", "zh-Hant"]);
        assert.deepEqual(tracks.filter((track) => track.on).map((track) => track.lang), [shown]);
        for (const track of tracks) {
          const text = fs.readFileSync(path.join(PUBLIC_DIR, track.src), "utf8");
          assert.match(text, /^WEBVTT\r?\n/, "a Windows checkout has CRLF line endings");
          assert.equal(text.match(/-->/g).length, 4);
        }
        await close();
      }
    });

    await t.test("the Night Mail optional gallery shows both 8-second cuts with bilingual captions and revision prompt (#46)", async () => {
      for (const [query, shown, promptPattern] of [
        ["", "en", /Keep the train and illustrations\./],
        ["?lang=zh", "zh-Hant", /保留火車和插畫。/],
      ]) {
        const { page, failures, close } = await open({ query });
        assert.match(await page.textContent("#night-mail-prompt"), promptPattern);
        for (const videoId of ["#night-mail-original", "#night-mail-revised"]) {
          const tracks = await page.evaluate((sel) => [...document.querySelectorAll(`${sel} track`)].map((track) => ({ lang: track.srclang, kind: track.kind, on: track.default, src: track.getAttribute("src") })), videoId);
          assert.deepEqual(tracks.map((track) => track.lang), ["en", "zh-Hant"]);
          assert.deepEqual(tracks.filter((track) => track.on).map((track) => track.lang), [shown]);
          for (const track of tracks) {
            const text = fs.readFileSync(path.join(PUBLIC_DIR, track.src), "utf8");
            assert.match(text, /^WEBVTT\r?\n/);
            assert.equal(text.match(/-->/g).length, 3);
          }
        }
        assert.deepEqual(failures, []);
        await close();
      }
      for (const media of ["night-mail-original.mp4", "night-mail-original.jpg", "night-mail-revised.mp4", "night-mail-revised.jpg"]) {
        assert.ok(fs.existsSync(path.join(PUBLIC_DIR, "media", media)), `${media} exists`);
      }
    });

    await t.test("the footer says who makes the page and how to reach them", async () => {
      for (const [query, width] of [["?lang=zh", 320], ["", 320]]) {
        const narrow = await open({ query, width, height: 640 });
        assert.equal(await narrow.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `no sideways scrolling at ${width}px`);
        await narrow.close();
      }
      const { page, close } = await open({ query: "#about" });
      const links = await page.evaluate(() => [...document.querySelectorAll("footer .colophon a")].map((link) => link.href));
      assert.deepEqual(links, [
        "https://github.com/lalakiwe",
        "https://github.com/lalakiwe/samebutwow/blob/main/LICENSE",
        "mailto:lalakiwe@gmail.com",
        "https://www.linkedin.com/in/vince-lee-ab84338a",
        "https://github.com/lalakiwe/samebutwow/issues",
      ]);
      assert.match(await page.textContent("footer .colophon"), /Apache-2\.0/);
      assert.equal(await page.getAttribute("#cloud-email-hint a", "href"), "#about", "the waitlist's email hint points here");
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
      await close();
    });
  } finally {
    await browser.close();
    await new Promise((resolve) => { site.closeAllConnections(); site.close(resolve); });
  }
});
