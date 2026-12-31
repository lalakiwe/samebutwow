(() => {
  const params = new URLSearchParams(location.search);
  const zh = params.get("lang") === "zh";
  const t = (en, tw) => (zh ? tw : en);
  document.documentElement.lang = t("en", "zh-Hant");
  if (zh) document.title = "SameButWow — 20 支跨平台影片、Prompt 與互動 HTML 圖庫";

  const items = window.SHOWCASE_ITEMS || [];
  const releaseBase = window.SHOWCASE_RELEASE_BASE;
  const repoBase = window.SHOWCASE_REPO_BASE;

  const filters = [
    ["all", t("All (20)", "全部 (20)")],
    ["batch1", t("Batch 1 Videos (6)", "首發影片 (6)")],
    ["interactive", t("Interactive HTML (5)", "互動 HTML (5)")],
    ["9:16", "9:16"],
    ["4:5", "4:5"],
    ["16:9", "16:9"],
    ["1:1", "1:1"],
  ];

  let activeFilter = params.get("filter") || "all";
  if (!filters.some(([k]) => k === activeFilter)) activeFilter = "all";

  const app = document.getElementById("gallery-app");
  app.innerHTML = `
    <header class="shell gallery-header">
      <a class="brand" href="../${zh ? "?lang=zh" : ""}">
        <img src="../brand/wink-frame.png" width="600" height="200" alt="SameButWow">
      </a>
      <div class="gallery-header-actions">
        <a href="../${zh ? "?lang=zh" : ""}#demos">${t("← Back to site", "← 回官網")}</a>
        <a href="${zh ? "./" : "?lang=zh"}" lang="${t("zh-Hant", "en")}">${t("繁中", "EN")}</a>
      </div>
    </header>
    <main class="shell">
      <section class="gallery-hero">
        <p class="kicker">${t("20 topics · 15–60s · 0–2s scroll-stop hooks", "20 個獨立主題 · 15–60 秒 · 0–2 秒停滑 Hook")}</p>
        <h1>${t("Social Video & Prompt Gallery", "跨平台影片與 Prompt 圖庫")}</h1>
        <p class="lead">${t(
          "Every entry pairs an everyday starter prompt with a 1-line revision prompt. Batch 1 projects include downloadable source files, 720p MP4s (hosted on GitHub Releases to keep the OSS repo light), and interactive HTML previews you can scrub right in the browser.",
          "每筆範例都附上「開新專案口語 Prompt」與「1 句改版 Prompt」。首發 6 支（Batch 1）包含輕量純文字源碼、720p 影片（託管於 GitHub Releases，不撐爆 repo），以及可直接在瀏覽器拖曳時間軸與切換風格的互動 HTML。"
        )}</p>
        <div class="gallery-filters" role="group" aria-label="${t("Filter examples", "篩選範例")}">
          ${filters.map(([k, label]) => `<button type="button" data-filter="${k}" aria-pressed="${k === activeFilter}">${label}</button>`).join("")}
        </div>
      </section>
      <section class="gallery-grid" id="gallery-grid" aria-live="polite"></section>
      <section class="g-footer-ctas">
        <div>
          <strong>${t("Ready to make your own?", "準備做自己的影片了嗎？")}</strong>
          <p class="fine">${t("Render locally for free with OSS, plan storyboards in your browser with Director Free, or generate media with Studio Pro.", "用開源版免費本機輸出、用 Director Free 在瀏覽器規劃分鏡，或用 Studio Pro 生成素材。")}</p>
        </div>
        <div class="g-actions">
          <a class="btn" href="https://github.com/lalakiwe/samebutwow#install">${t("Install OSS (Free)", "安裝開源版 (免費)")} ↗</a>
          <a class="btn secondary" href="https://www.agensi.io/skills/samebutwow-director">${t("Director Free", "Director Free")} ↗</a>
          <a class="btn primary" href="https://www.agensi.io/skills/samebutwow-studio-pro">${t("Studio Pro", "Studio Pro")} ↗</a>
        </div>
      </section>
    </main>
    <dialog class="g-modal" id="g-modal" aria-label="${t("Showcase preview", "範例預覽")}">
      <div class="g-modal-head">
        <h3 id="g-modal-title"></h3>
        <button type="button" class="g-copy" id="g-modal-close">${t("Close ×", "關閉 ×")}</button>
      </div>
      <div id="g-modal-body"></div>
    </dialog>
  `;

  const grid = document.getElementById("gallery-grid");
  const modal = document.getElementById("g-modal");
  const modalTitle = document.getElementById("g-modal-title");
  const modalBody = document.getElementById("g-modal-body");

  document.getElementById("g-modal-close").onclick = () => modal.close();
  modal.addEventListener("close", () => { modalBody.innerHTML = ""; });
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

  function matches(item) {
    if (activeFilter === "all") return true;
    if (activeFilter === "batch1") return item.batch1;
    if (activeFilter === "interactive") return item.interactive;
    return item.aspect === activeFilter;
  }

  function esc(str) {
    return String(str).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  }

  function render() {
    const list = items.filter(matches);
    grid.innerHTML = list.map((item) => {
      const title = zh ? item.title.zh : item.title.en;
      const hook = zh ? item.hook.zh : item.hook.en;
      const starter = zh ? item.starter.zh : item.starter.en;
      const revision = zh ? item.revision.zh : item.revision.en;
      const platform = zh ? item.platform.zh : item.platform.en;
      const engine = zh ? item.engine.zh : item.engine.en;
      const posterHtml = item.batch1
        ? `<img src="${releaseBase}/${item.slug}.jpg" loading="lazy" alt="${esc(title)}">`
        : `<div class="g-poster-placeholder"><strong>#${item.id} · ${esc(item.aspect)} · ${esc(item.duration)}</strong><br>${t("Prompt-ready blueprint · Batch 2", "完整 Prompt 已就緒 · 第二批渲染")}</div>`;
      return `
        <article class="g-card" data-id="${item.id}">
          <div class="g-card-top">
            <span class="g-badge">${esc(item.aspect)} · ${esc(item.duration)}</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${item.batch1 ? `<span class="g-badge b1">${t("Batch 1 Video", "首發影片")}</span>` : ""}
              ${item.interactive ? `<span class="g-badge html">${t("Interactive HTML", "互動 HTML")}</span>` : ""}
            </div>
          </div>
          <div class="g-poster">${posterHtml}</div>
          <div>
            <h2>#${item.id} ${esc(title)}</h2>
            <p class="g-meta">${esc(platform)} · ${esc(engine)}</p>
          </div>
          <div class="g-hook"><strong>${t("0–2s Hook:", "0–2s Hook：")}</strong> ${esc(hook)}</div>
          <div class="g-prompt-block">
            <div class="g-prompt-head">
              <span>${t("Starter prompt", "開新專案 Prompt")}</span>
              <button type="button" class="g-copy" data-copy-text="${esc(starter)}">${t("Copy", "複製")}</button>
            </div>
            <p class="g-prompt-text">${esc(starter)}</p>
          </div>
          <div class="g-prompt-block">
            <div class="g-prompt-head">
              <span>${t("1-line revision", "1 句改版 Prompt")}</span>
              <button type="button" class="g-copy" data-copy-text="${esc(revision)}">${t("Copy", "複製")}</button>
            </div>
            <p class="g-prompt-text">${esc(revision)}</p>
          </div>
          <div class="g-actions">
            ${item.batch1 ? `<button type="button" class="btn primary" data-video="${releaseBase}/${item.slug}.mp4" data-title="${esc(title)}">${t("▶ Play MP4", "▶ 播放影片")}</button>` : ""}
            ${item.interactive ? `<button type="button" class="btn secondary" data-html="interactive/${item.slug}.html" data-title="${esc(title)}">${t("Interactive HTML", "互動 HTML")}</button>` : ""}
            ${item.batch1 ? `<a class="btn" href="${repoBase}/examples/showcase/${item.slug}">${t("OSS Source", "開源原始碼")} ↗</a>` : ""}
          </div>
        </article>`;
    }).join("");
  }

  app.addEventListener("click", async (e) => {
    const fBtn = e.target.closest("[data-filter]");
    if (fBtn) {
      activeFilter = fBtn.dataset.filter;
      app.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === activeFilter)));
      render();
      return;
    }
    const copyBtn = e.target.closest("[data-copy-text]");
    if (copyBtn) {
      try {
        await navigator.clipboard.writeText(copyBtn.dataset.copyText);
        const orig = copyBtn.textContent;
        copyBtn.textContent = t("Copied ✓", "已複製 ✓");
        setTimeout(() => { copyBtn.textContent = orig; }, 1800);
      } catch {}
      return;
    }
    const vidBtn = e.target.closest("[data-video]");
    if (vidBtn) {
      modalTitle.textContent = vidBtn.dataset.title;
      modalBody.innerHTML = `<video controls autoplay playsinline src="${vidBtn.dataset.video}"></video>`;
      modal.showModal();
      return;
    }
    const htmlBtn = e.target.closest("[data-html]");
    if (htmlBtn) {
      modalTitle.textContent = `${htmlBtn.dataset.title} — ${t("Interactive HTML", "互動 HTML")}`;
      modalBody.innerHTML = `<iframe src="${htmlBtn.dataset.html}" sandbox="allow-scripts" title="${esc(htmlBtn.dataset.title)}"></iframe>`;
      modal.showModal();
    }
  });

  render();
})();
