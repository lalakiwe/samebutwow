const params = new URLSearchParams(location.search);
const zh = params.get('lang') === 'zh';
const t = (en, tw) => zh ? tw : en;
const $ = selector => document.querySelector(selector);
const repo = 'https://github.com/lalakiwe/samebutwow';
const setup = repo + t('#install','/blob/main/README.zh-TW.md#install');
document.documentElement.lang = t('en','zh-Hant');
if (zh) {
  document.title = 'SameButWow — 告訴 AI 助理怎麼改，在本機輸出影片';
  $('meta[name=description]').content = '沿用專案和素材，讓 SameButWow 在本機輸出並檢查 MP4。這兩個步驟不耗用 LLM token，也不呼叫影片生成 API。';
}
const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3 21 12 6 21Z" fill="currentColor"/></svg>';
const pause = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4H10V20H5ZM14 4H19V20H14Z" fill="currentColor"/></svg>';
const brand = `<a href="#top" class="brand"><svg viewBox="0 0 42 40" aria-hidden="true"><path d="M3 7Q3 3 7 5L31 19Q34 21 31 23L7 37Q3 39 3 35Z" fill="currentColor"/><path fill="var(--accent)" stroke="var(--paper)" stroke-width="2" d="M29 -4Q29 10 44 10Q29 10 29 25Q29 10 14 10Q29 10 29 -4Z"/></svg>SameButWow</a>`;
const install = t('Get started free','免費開始使用');
const demoLink = t('Try the demo','體驗月相範例');
const watch = `<button class="watch">${play} ${t('Watch film','播放月相影片')} <small>0:41</small></button>`;
const disclaimer = t('Agent edits, new assets and local computing may still cost money.', 'AI 助理修改專案、新增素材和本機運算仍可能產生費用。');
const calculator = `<div class="calculator">
  <div class="total"><span>${t('Estimated generation fees saved','預估省下的生成費')}</span>
    <output id="estimate" for="variants rate" aria-live="polite"></output></div>
  <label for="variants">${t('Paid generations skipped','省下的付費生成次數')} <strong id="count">5</strong></label>
  <input id="variants" type="range" min="0" max="20" value="5">
  <label class="price" for="rate">${t('Price per generation','每次生成費用')} <span>US$ <input id="rate" type="number" min="0" max="100000" step="0.01" value="2" inputmode="decimal"></span></label>
  <p class="fine" id="math"></p>
</div>`;

const intro = {
   heading: t('Same footage.<br><em>More wow.</em>', '同一份素材，<br><em>改出驚喜。</em>'),
   text: t('<a href="#demo">“Make it vertical. Keep the timing.”</a> Tell your AI agent what to change. SameButWow reuses your project and exports the MP4 locally, saving video generation credits.', '<a href="#demo">「改成直式，保留原本的節奏。」</a>告訴 AI 助理想改哪裡，SameButWow 就能沿用專案和素材，在本機輸出 MP4，省下重新生成影片的點數。'),
   actions: `<a class="primary" href="#moon">${play} ${demoLink}</a><a href="#start">${install} →</a>`,
   art: () => `<figure class="launch">
      <div class="wipe">
        ${launchArt(false)}${launchArt(true)}
        <span class="before">Same</span><span class="after">Wow ✦</span>
        <div class="handle" aria-hidden="true"><span>‹ ›</span></div>
        <input type="range" min="0" max="100" value="43" aria-label="${t('Compare sketch and color','比較線稿與彩色版')}" id="reveal">
      </div>
      <figcaption>↔ &nbsp; ${t('Drag to compare the sketch and color illustration','拖曳比較同一幅插畫的線稿和彩色版')}</figcaption>
    </figure>`
};
// Short example requests adapted from the demo briefs.
const promptBox = (id, title, text, copyLabel) => `<div class="prompt">
  <div class="prompt-top">
    <strong>${title}</strong>
    <button class="copy-prompt" data-copy="${id}" aria-describedby="${id}"${copyLabel ? ` aria-label="${copyLabel}"` : ''}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v1"/></svg>
      <span aria-live="polite">${t('Copy','複製')}</span>
    </button>
  </div>
  <p id="${id}">${text}</p>
</div>`;
const launchLanguage = t('en','zh');
const launchFilm = `<section id="launch" class="block launch-film" aria-labelledby="launch-title">
  <div class="section-heading">
    <div>
      <p class="kicker">${t('Product film · 30 sec','產品短片 · 30 秒')}</p>
      <h2 id="launch-title">${t('How SameButWow works', 'SameButWow 怎麼改影片？')}</h2>
    </div>
  </div>
  <div class="launch-player-grid">
    <video id="launch-video" controls playsinline preload="none"
      poster="media/launch-${launchLanguage}.jpg" src="media/launch-${launchLanguage}.mp4"
      aria-label="${t('SameButWow product overview in English','SameButWow 繁中產品短片')}"></video>
    <div class="launch-next">
      <p>${t('Your AI agent edits the project. SameButWow renders and checks the MP4 locally with 0 LLM tokens and 0 video generation API calls.', 'AI 助理改專案。SameButWow 在你的電腦渲染並檢查 MP4，用 0 LLM token、0 次影片生成 API 呼叫。')}</p>
      <div class="launch-costs">
        <h3>${t('Five more versions of an existing video','已有影片，再做 5 版')}</h3>
        <p>${t('Assume one paid regeneration per version at the example rates below.', '假設每版都需要重新生成一次，以下用示例單價試算。')}</p>
        <dl>
          <div>
            <dt>${t('Regenerate via API','用影片生成 API 重做')}
              <small>${t('5 × assumed US$2 per run','5 次 × 假設每次 US$2')}</small>
            </dt><dd>US$10</dd>
          </div>
          <div>
            <dt>${t('Regenerate in an AI video app','在 AI App 裡重新生成')}
              <small>${t('5 × US$1 in video credits per run','5 次 × 影片點數折算每次 US$1')}</small>
            </dt><dd>US$5</dd>
          </div>
          <div>
            <dt>${t('Reuse the project and export locally','沿用專案，在本機輸出')}
              <small>${t('Model and video generation service fees only','輸出階段的模型與影片生成服務費')}</small>
            </dt><dd>US$0</dd>
          </div>
        </dl>
        <p>${t('If your plan already covers regeneration, you may pay nothing extra. Agent edits, new assets and local compute are separate.', '如果方案已包含所需點數或配額，重新生成可能無需加付。助理修改、新素材和本機運算另計。')}</p>
      </div>
      <div class="launch-languages" aria-label="${t('Film language','影片語言')}">
        ${zh ? '<a href="./#launch" lang="en">English</a>' : '<span lang="en" aria-current="true">English</span>'}
        ${zh ? '<span lang="zh-Hant" aria-current="true">繁體中文</span>' : '<a href="?lang=zh#launch" lang="zh-Hant">繁體中文</a>'}
      </div>
      <a class="text-link" href="#demo">${t('Compare the two Focus cuts','並排比較 Focus 的兩版影片')} ↓</a>
      <a class="text-link" href="#savings">${t('Estimate your savings','試算你能省多少')} ↓</a>
    </div>
  </div>
</section>`;
const firstMoon = t(
  'Use the Moon phases demo project from the download. Keep its four square crayon scenes, English narration, and timing. Open the preview, then export and check the MP4.',
  '用下載包的月相專案。保留四幕方形蠟筆動畫、英文旁白和時間軸。先開啟預覽，再輸出並檢查 MP4。'
);
const firstAd = t(
  'Use the SameButWow Focus timer example to make an 8-second silent, widescreen MP4. Keep all original English text, including “Pick one task”. Save the project and check the MP4.',
  '用 SameButWow 的 Focus 計時器範例做一支 8 秒橫式無聲 MP4。保留原有英文文案，包含「Pick one task」按鈕。存下專案並檢查 MP4。'
);
const reviseAd = t(
  'Keep the original. Make a vertical cut for Shorts with the same timing. Change the button to “Start 25 minutes” and leave all other English text unchanged. Export and check the MP4.',
  '保留原版，另做一支 Shorts 直式版。節奏不變，只把按鈕改成「Start 25 minutes」，其餘英文文案維持原樣。輸出並檢查 MP4。'
);
const moonFrames = [
  { image: 'half-lit', time: 6, label: t('Always half lit', '永遠有一半被照亮') },
  { image: 'new-moon', time: 14, label: t('New moon', '新月') },
  { image: 'first-quarter', time: 24, label: t('First quarter', '上弦月') },
  { image: 'full-moon', time: 33, label: t('Full moon', '滿月') },
];
const defaultMoonFrame = 1;
const moonFramePath = ({ image }, layout) => `demos/moon/${layout === 'vertical' ? 'vertical' : 'frame'}-${image}.jpg`;
const moonFrameAlt = ({ label }, layout) => layout === 'vertical'
  ? t(`Vertical cut, ${label}`, `直式版的${label}畫格`)
  : t(`Square original, ${label}`, `方形原版的${label}畫格`);
const moonFrameLabel = ({ time, label }) => `0:${String(time).padStart(2,'0')} · ${label}`;
const firstMoonFrame = moonFrames[defaultMoonFrame];
const moonFeature = `<section class="feature" id="moon" aria-labelledby="moon-title">
  <div class="film-copy">
    <p class="kicker">${t('Featured film · 41 sec','精選影片 · 41 秒')}</p>
    <h2 id="moon-title">${t('Why the Moon has phases', '為什麼會有月相？')}</h2>
    <p class="moon-lead">${t('See how the same crayon scene fits a square video and a vertical cut. Move through both versions at the same time, then try changing the layout.', '同一幕蠟筆動畫，看看方形和直式的構圖有何不同。拖曳滑桿可一起切換畫格，再試試改版型。')}</p>
    <div class="actions">${watch}<a href="#moon-preview" id="vertical">${t('Try the vertical preview','試改直式版')} ↓</a></div>
    <small class="audio-note">${t('Square MP4 · English audio · EN / ZH subtitles','方形 MP4 · 英語配音 · 繁中與英文字幕')}</small>
  </div>
  <figure class="moon-frames">
    <div class="moon-frame-pair">
      <div>
        <p>${t('Square original','方形原版')} <span>1:1</span></p>
        <img id="moon-frame-preview" src="${moonFramePath(firstMoonFrame, 'square')}" width="720" height="720" loading="lazy" alt="${moonFrameAlt(firstMoonFrame, 'square')}">
      </div>
      <div>
        <p>${t('Vertical cut','直式改版')} <span>9:16</span></p>
        <img id="moon-frame-vertical" src="${moonFramePath(firstMoonFrame, 'vertical')}" width="405" height="720" loading="lazy" alt="${moonFrameAlt(firstMoonFrame, 'vertical')}">
      </div>
    </div>
    <figcaption>
      <label for="phase">${t('Same moment','同一時間點')}</label>
      <input id="phase" type="range" min="0" max="${moonFrames.length-1}" step="1" value="${defaultMoonFrame}" aria-valuetext="${moonFrameLabel(firstMoonFrame)}">
      <output id="phaseName" for="phase">${moonFrameLabel(firstMoonFrame)}</output>
    </figcaption>
  </figure>
  <div class="moon-commands">
    ${promptBox('moon-prompt', t('Start a moon project','建立月相專案'), firstMoon)}
    <p class="handoff"><a href="samebutwow-demo-projects.zip" download>${t('Download demo projects','下載範例專案')}</a> · ${t('Unzip in your SameButWow folder, then paste into Codex.','解壓到 SameButWow 資料夾，再把提示詞貼給 Codex。')}</p>
  </div>
</section>`;

const demos = {
 moon: {name:t('Moon phases','月相變化'), start:14, style:'crayon', format:'9:16'},
 coffee: {name:t('Pour-over coffee','手沖咖啡'), start:10, style:'pencil-watercolour', format:'4:5'},
 spring: {name:t('Spring & damping','彈簧與阻尼'), start:5}
};
const gallery = `<section id="interactive" class="block">
  <div class="section-heading">
    <div><p class="kicker">${t('Interactive demos','互動範例')}</p>
    <h2>${t('Try a look. Copy the prompt.', '選風格，複製提示詞。')}</h2></div>
    <p><a href="samebutwow-demo-projects.zip" download>${t('Download demo projects','下載範例專案')}</a> · ${t('These previews are silent. After', '這裡是靜音預覽。')}<a href="#start">${t(' setup','完成安裝')}</a>${t(', paste the prompts into Codex or Claude Code to make your own version.', '後，把提示詞貼給 Codex 或 Claude Code，就能做出自己的版本。')}</p>
  </div>
  <p class="blender-jump"><a href="#blender">${t('See the Blender product film','觀看 Blender 商品短片')} ↓</a></p>
  <div class="tabs">${Object.entries(demos).map(([key,d])=>`<button data-demo="${key}">${d.name}</button>`).join('')}</div>
  <div id="moon-preview" class="moon-preview-nav" aria-labelledby="moon-preview-title" tabindex="-1">
    <div>
      <h3 id="moon-preview-title">${t('Moon phases · Live preview','月相變化 · 即時預覽')}</h3>
      <p id="moon-preview-format"></p>
    </div>
    <div class="moon-preview-actions">
      <button class="watch" data-watch-moment>${play} ${t('Play original at this point','從這裡播放方形原片')}</button>
      <a href="#moon">${t('Back to square and vertical frames','回到方形與直式對照')} ↑</a>
    </div>
  </div>
  <div class="studio">
    <div class="monitor">
      <iframe id="demo-frame" tabindex="-1" title="${demos.moon.name}" loading="lazy" sandbox="allow-scripts"></iframe>
      <div class="transport"><button id="play"></button><input aria-label="${t('Timeline','時間軸')}" type="range" id="seek" min="0" max="41" step=".05"><span id="clock"></span>
        <button id="expand" aria-label="${t('Enlarge preview','放大預覽')}" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg>
        </button></div>
    </div>
    <div class="tools">
      <h3 id="scene" aria-live="polite"></h3>
      <div id="choices"></div>
      <div id="moon-sequence">
        <p>${t('Unzip the demo projects and send step 1, then step 2 in the same Codex chat.', '解壓範例專案，在同一個 Codex 對話中依序送出兩段提示詞。')}</p>
        <details><summary>${t('1 · Start a moon project','1 · 建立月相專案')}</summary>
          ${promptBox('starter',t('First prompt','第一段提示詞'),firstMoon)}
        </details>
      </div>
      ${promptBox('scene-prompt',t('New project','新專案'),'')}
    </div>
  </div>
</section>`;
const blenderPrompt = t(
  'Make an eight-second product video for an orange ceramic coffee cup. Start close on the gold rim, show the latte art from above, then pull back to reveal the whole cup and saucer. Make it widescreen.',
  '幫我做一支 8 秒的橘色陶瓷咖啡杯商品影片。先特寫金色杯緣，再從上方拍拉花，最後拉遠，帶出整組杯盤。做成橫式。'
);
const blenderReproduction = t(
  'Use SameButWow’s Solstice mug example in examples/mug. Keep the 3D model, lighting, and camera moves. Preview it in Blender, then export and check the eight-second widescreen MP4 using Eevee.',
  '用 SameButWow 的 examples/mug 裡的 Solstice 範例。保留 3D 模型、打光和鏡頭運動。先在 Blender 預覽，再用 Eevee 輸出並檢查 8 秒橫式 MP4。'
);
const blenderExample = `<section class="block" id="blender" aria-labelledby="blender-title">
  <div class="section-heading">
    <div><p class="kicker">Blender 3D</p>
    <h2 id="blender-title">${t('Solstice coffee set','Solstice 咖啡杯組')}</h2></div>
    <p>${t('Two eight-second product films, both rendered locally in Blender at 1080p.', '兩支 8 秒商品短片，都用 Blender 在本機輸出 1080p。')}</p>
  </div>
  <div class="blender-demo">
    <div class="blender-version">
      <h3>${t('Original Solstice demo','Solstice 原版示範')}</h3>
      <figure>
        <video id="blender-original" controls playsinline preload="none" poster="media/solstice.jpg" src="media/solstice.mp4" aria-label="${t('Original Solstice coffee set film','Solstice 咖啡杯組原版影片')}"></video>
        <figcaption>${t('Original scene · Eevee','原始場景 · Eevee')}</figcaption>
      </figure>
      <details class="blender-reproduce">
        <summary>${t('Recreate this exact demo','重現此範例')}</summary>
        ${promptBox(
          'blender-reproduction',
          t('Use the original scene','沿用原始場景'),
          blenderReproduction,
          t('Copy original scene instructions','複製重現原版的指令')
        )}
        <a href="${repo}/tree/main/examples/mug">${t('Open the sample project','查看範例專案')} ↗</a>
      </details>
    </div>
    <div class="blender-version">
      <h3>${t('Made by Codex from the prompt','Codex 依提示詞製作')}</h3>
      <figure>
        <video id="blender-codex" controls playsinline preload="none" poster="media/solstice-codex.jpg" src="media/solstice-codex.mp4" aria-label="${t('Coffee cup film created by Codex from the prompt','Codex 依提示詞製作的咖啡杯影片')}"></video>
        <figcaption>${t('New scene · Cycles · Silent','全新場景 · Cycles · 無聲')}</figcaption>
      </figure>
      <div class="blender-instructions">
        ${promptBox(
          'blender-prompt',
          t('Codex prompt · English translation','Codex 收到的提示詞'),
          blenderPrompt,
          t('Copy Codex prompt','複製 Codex 提示詞')
        )}
        <p class="fine">${t('Codex built a fresh scene from the Traditional Chinese version of this prompt. To try it, set up SameButWow with Blender and Python 3.', 'Codex 用這段繁中提示詞建立了新場景。想試做的話，請先安裝 SameButWow、Blender 和 Python 3。')}</p>
      </div>
    </div>
  </div>
</section>`;
const example = `<section id="demo" class="block">
  <div class="section-heading">
    <div><p class="kicker">${t('Focus timer ad','專注計時器廣告')}</p>
    <h2>${t('One ad. Two formats.', '再說一句，改成直式。')}</h2></div>
    <p>${t('Both MP4s use the same eight-second timeline. Compare the layout and the button in the last scene.', '兩支 MP4 沿用同一條 8 秒時間軸。比較兩種排版和片尾按鈕的文案。')}</p>
  </div>
  <div class="cuts">
    <figure><video muted playsinline preload="none" poster="media/focus.jpg" src="media/focus.mp4" aria-label="${t('Original ad','橫式原版')}"></video><figcaption>${t('Original','原版')} · 16:9</figcaption></figure>
    <figure><video muted playsinline preload="none" poster="media/focus-short.jpg" src="media/focus-short.mp4" aria-label="${t('Revised ad','直式新版')}"></video><figcaption>${t('Revision','新版')} · 9:16</figcaption></figure>
    <div class="pair-tools">
      <button class="primary" id="pair"></button>
      <input type="range" min="0" max="8" step=".01" value="0" id="both-seek" aria-label="${t('Compare both timelines','兩支影片共用時間軸')}">
      <span id="both-clock">0:00 / 0:08</span>
    </div>
    <div class="ad-prompts">
      ${promptBox('first-ad',t('1 · Start a project','1 · 建立專案'),firstAd)}
      ${promptBox('revise-ad',t('2 · Ask for a revision','2 · 接著請助理改版'),reviseAd)}
    </div>
  </div>
</section>`;
const savings = `<section id="savings" class="block savings">
  <div><p class="kicker">${t('Savings calculator','費用試算')}</p>
    <h2>${t('How much could you save?', '你能省下多少生成費？')}</h2>
    <p>${t('Three headlines in two formats make six versions. If you already have one, you need five more. Enter how many paid generations you can skip and what each one costs.', '三種標題各做兩種版型，共六版。已經有一版，就還需要五版。輸入你能省下的付費生成次數和單價，看看能省多少。')}</p>
    <p class="fine">${disclaimer}</p>
  </div><div class="receipt">${calculator}</div>
</section>`;

document.body.innerHTML = `
  <a href="#main" class="skip">${t('Skip to content','跳到主內容')}</a>
  <header id="top" class="shell">
    ${brand}
    <nav>
      <a href="#launch">${t('30-second overview','30 秒介紹')}</a>
      <a href="#interactive">${t('Demos','互動範例')}</a>
      <a href="#demo">${t('Before & after','前後對照')}</a>
      <a href="#savings">${t('Savings','費用試算')}</a>
      <a class="mobile-start" href="#start">${install}</a>
    </nav>
    <div class="right">
      <a id="language" hreflang="${t('zh-Hant','en')}" lang="${t('zh-Hant','en')}" href="${zh?'./':'?lang=zh'}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12H22"/></svg>${t('繁中','EN')}</a>
      <a class="nav-button" href="#start">${t('Get started','開始使用')} ↓</a>
      <button id="menu" aria-expanded="false" aria-label="${t('Navigation','導覽')}">☰</button>
    </div>
  </header>
  <main id="main" class="shell">
    <section class="hero">
      <div class="copy">
        <p class="kicker"><i></i>${t('Open-source video renderer','開源影片渲染工具')}</p>
        <h1>${intro.heading}</h1>
        <p class="lead">${intro.text}</p>
        <a href="#savings" class="saving-link">
          <span>${t('Skip 5 generations at US$2 each.', '假設每次生成 US$2，少生成 5 次，')} <b>${t('Save US$10', '省下 US$10')} ↘</b></span>
        </a>
        <div class="actions">${intro.actions}</div>
      </div>
      ${intro.art()}
    </section>
    <aside>
      <h3>${t('Local MP4 export & checks','本機輸出與檢查 MP4')}</h3>
      <div><strong>0</strong> ${t('LLM tokens','LLM token')}</div>
      <div><strong>0</strong> ${t('Video generation API calls','次影片生成 API 呼叫')}</div>
      <p>${disclaimer}</p>
    </aside>
    ${launchFilm}
    ${moonFeature}
    ${gallery}
    ${blenderExample}
    ${example}
    ${savings}
    <section class="paths block" id="start">
      <h2>${t('Get started for free.', '免費開始使用。')}</h2>
      <div>
        <article><p class="kicker">${t('Render an MP4','輸出 MP4')}</p>
          <h3>SameButWow</h3>
          <p>${t('Install the renderer and connect Codex or Claude Code. You’ll need Node.js 20+, Git, FFmpeg and Chrome. Open a chat in your project folder and paste the first prompt.', '安裝渲染工具並連接 Codex 或 Claude Code。你需要 Node.js 20 以上版本、Git、FFmpeg 和 Chrome。接著在專案資料夾開啟對話，貼上第一段提示詞。')}</p>
          <a class="primary" href="${setup}">${t('Installation guide','安裝指南')} ↗</a></article>
        <article><p class="kicker">${t('Plan a video','規劃影片')}</p>
          <h3>Director Free</h3>
          <p>${t('Use this agent skill to plan shot timing, captions and prompts before paying for new footage. It produces a storyboard only.', '先用這個 AI 助理技能規劃分鏡、時間、字幕和提示詞，再決定是否花錢生成新素材。此技能只輸出分鏡計畫。')}</p>
          <a class="secondary" href="https://agensi.io/skills/samebutwow-director">${t('Try it on Agensi','到 Agensi 免費試用')} ↗</a></article>
      </div>
    </section>
  </main>
  <footer class="shell">${brand}<a href="${repo}">GitHub ↗</a></footer>
  <dialog aria-label="${demos.moon.name}"><button id="close">${t('Close','關閉')} ×</button><video playsinline controls preload="none" poster="demos/moon/poster.jpg" src="demos/moon/final.mp4" aria-label="${demos.moon.name}">
    <track kind="subtitles" srclang="zh-Hant" label="繁體中文" src="demos/moon/zh.vtt" ${zh?'default':''}>
    <track kind="captions" srclang="en" label="English" src="demos/moon/en.vtt">
  </video></dialog>`;

for (const button of document.querySelectorAll('[data-copy]')) {
  let timer;
  button.onclick = async () => {
    const node = document.getElementById(button.dataset.copy);
    const label = button.querySelector('span');
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(node.textContent);
      label.textContent = t('Copied ✓','已複製 ✓');
    } catch {
      window.getSelection().selectAllChildren(node);
      label.textContent = t('Select and copy','請手動複製');
    }
    timer = setTimeout(()=>label.textContent=t('Copy','複製'),2400);
  };
}

document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('nav').classList.contains('open')) {
    $('#menu').click();
    $('#menu').focus();
  }
});
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', String($('nav').classList.toggle('open')));
$('nav').onclick = () => { $('nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded','false'); };
function updateEstimate() {
  const count = $('#variants').valueAsNumber, rate = $('#rate');
  $('#count').textContent = count;
  const valid = rate.validity.valid && Number.isFinite(rate.valueAsNumber);
  $('#estimate').value = valid ? 'US$' + (count * rate.valueAsNumber).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) : '—';
  $('#estimate').classList.toggle('large-number', $('#estimate').value.length>9);
  $('#math').textContent = valid ? t(`Example · ${count} × US$${rate.valueAsNumber.toFixed(2)} = ${$('#estimate').value} in generation fees avoided.`, `試算範例 · ${count} 次 × US$${rate.valueAsNumber.toFixed(2)}，省下 ${$('#estimate').value} 生成費。`) : t('Enter US$0–100,000, up to two decimals.', '請輸入 0 到 100,000 美元，最多兩位小數。');
}
$('#variants').oninput = $('#rate').oninput = updateEstimate;
updateEstimate();

{
  const slider = $('#reveal');
  slider.oninput = () => {
    $('.before').hidden = slider.valueAsNumber < 24;
    $('.after').hidden = slider.valueAsNumber > 76;
    $('.wipe').style.setProperty('--cut',slider.value+'%');
    slider.setAttribute('aria-valuetext', t(slider.value+'% sketch', '線稿 '+slider.value+'%'));
  };
  slider.oninput();
}
const moonFrameInput = $('#phase');
const moonFramePreview = $('#moon-frame-preview');
const moonFrameVertical = $('#moon-frame-vertical');
function updateMoonFrame() {
  const selectedFrame = moonFrames[moonFrameInput.valueAsNumber];
  moonFramePreview.src = moonFramePath(selectedFrame, 'square');
  moonFramePreview.alt = moonFrameAlt(selectedFrame, 'square');
  moonFrameVertical.src = moonFramePath(selectedFrame, 'vertical');
  moonFrameVertical.alt = moonFrameAlt(selectedFrame, 'vertical');
  const label = moonFrameLabel(selectedFrame);
  $('#phaseName').value = label;
  moonFrameInput.setAttribute('aria-valuetext', label);
}
moonFrameInput.addEventListener('input', updateMoonFrame);

// Only the sandboxed scene draws frames. The page owns the bilingual controls.
// Expand the same player in place to preserve the running sandbox on mobile.
const monitor = $('.monitor');
const expand = $('#expand');
function expandPreview(open) {
  monitor.classList.toggle('enlarged',open);
  expand.setAttribute('aria-pressed',String(open));
  expand.setAttribute('aria-label',open?t('Shrink preview','縮小預覽'):t('Enlarge preview','放大預覽'));
  for (let node=monitor; node!==document.body; node=node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling !== node) sibling.inert = open;
    }
  }
  expand.focus({preventScroll:true});
}
expand.onclick=()=>expandPreview(!monitor.classList.contains('enlarged'));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && monitor.classList.contains('enlarged')) expandPreview(false);
});
const frame = $('#demo-frame');
const send = data => frame.contentWindow.postMessage({scene:true,...data},'*');
const seek = $('#seek');
const stamp = n => Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const styles = {
  crayon:t('Crayon','蠟筆'), 'pencil-watercolour':t('Watercolor','水彩'),
  'cyanotype-blueprint':t('Blueprint','藍晒圖'), 'ink-line-wash':t('Ink wash','淡彩鋼筆'), riso:t('Risograph','孔版印刷'), storybook:t('Storybook','繪本')
};
const beats = [[5,t('Pull & release','拉開再放手')],[17,t('Spring','彈簧')],[30,t('Damper','阻尼器')],[45,t('Compare','比較')],[56,t('Suspension','懸吊')]];
let active, playing = false, ready = false;
const group = (name,key,choices) => `<fieldset><legend>${name}</legend>${choices.map(([value,label])=>`<button data-setting="${key}" value="${value}">${label}</button>`).join('')}</fieldset>`;
function syncControls() {
  const d = demos[active];
  const look = styles[d.style];
  if (active === 'moon') {
    $('#moon-preview-format').textContent = t(
      `${d.aspect} · Silent browser preview`,
      `${d.aspect} · 瀏覽器內的無聲預覽`
    );
  }
  $('#scene-prompt').closest('.prompt').querySelector('strong').textContent = active==='moon'
    ? t('2 · Revise the video','2 · 修改影片') : t('Render this demo','輸出這個範例');
  const prompt = {
    moon: t(
      `Use the same Moon phases demo project. Export a ${d.aspect} ${look} version with English captions. Reuse the English audio and timing. Keep the square original and check the new MP4.`,
      `沿用剛才的月相專案，輸出 ${d.aspect} 的${look}版，加上繁中字幕。保留英文原音、時間軸和方形原版，並檢查新 MP4。`
    ),
    coffee: t(
      `Use the Pour-over coffee demo project. Render its four scenes as a silent ${d.aspect} MP4 in the ${look} style with English captions. Keep the demo timing and check the export.`,
      `用下載包的手沖咖啡專案。沿用四幕的畫面和時間軸，輸出 ${d.aspect} 的${look}無聲 MP4，保留繁中字幕並檢查成片。`
    ),
    spring: t(
      'Use the Spring & damping demo project. Render its five blueprint-style scenes to a silent 9:16 MP4 with English captions. Keep the 3D animation and timing, and check the export.',
      '用下載包的彈簧與阻尼專案。輸出五幕工程藍圖風格的 9:16 無聲 MP4，保留 3D 動畫、原時間軸和繁中字幕，並檢查成片。'
    )
  }[active];
  if ($('#scene-prompt').textContent !== prompt) {
    $('#scene-prompt').textContent = prompt;
    $('[data-copy="scene-prompt"] span').textContent = t('Copy','複製');
  }
  markChoices();
}
function markChoices() {
  const d = demos[active];
  for(const btn of document.querySelectorAll('[data-setting]')) {
    const key = btn.dataset.setting;
    const beat = [0,12.033,23.667,35.9,50.8].filter(v=> v <= d.start).length-1;
    btn.setAttribute('aria-pressed',String(key==='time'? Number(btn.value) === beats[beat][0] : btn.value === d[key]));
  }
}
function showTime() {
  const d = demos[active];
  seek.value = d.start;
  $('#clock').textContent = stamp(d.start>=Number(seek.max)-.05?Math.ceil(Number(seek.max)):d.start)+' / '+stamp(Math.ceil(Number(seek.max)));
  const playLabel = playing?t('Pause','暫停'):t('Play','播放');
  if ($('#play').getAttribute('aria-label') !== playLabel) {
    $('#play').innerHTML = playing ? pause : play;
    $('#play').setAttribute('aria-label',playLabel);
  }
  if (active==='spring') markChoices();
}
function selectScene(key) {
  active = key;
  ready = playing = false;
  const d = demos[key];
  frame.title = d.name;
  $('#scene').textContent = d.name;
  $('#moon-sequence').hidden = $('#moon-preview').hidden = key !== 'moon';
  document.querySelectorAll('[data-demo]').forEach(button=>button.setAttribute('aria-pressed', String(key === button.dataset.demo)));
  $('#choices').innerHTML = key === 'spring'
    ? group(t('Jump to a scene','跳到指定場景'),'time',beats)
    : group(t('Aspect ratio','畫面比例'),'aspect',['1:1','4:5','9:16','16:9'].map(x=>[x,x]))+
      group(t('Illustration style','插畫風格'),'style',(key==='moon'?['crayon','cyanotype-blueprint','storybook']:['pencil-watercolour','riso','ink-line-wash','storybook']).map(x=>[x,styles[x]]));
  d.aspect ||= d.format;
  syncControls();
  seek.max = {moon:40.61,coffee:61.9,spring:65.1}[key];
  showTime();
  frame.src = `demos/${key}/?render=1&lang=${t('en','zh')}`;
}
function stopPreview() {
  playing = false;
  if (ready) send({play:false});
}
const standaloneVideos = document.querySelectorAll('#launch-video, .blender-demo video');
function pauseStandaloneVideos(except) {
  for (const video of standaloneVideos) {
    if (video !== except) video.pause();
  }
}
function stopMovies() {
  pausePair();
  $('dialog video').pause();
  pauseStandaloneVideos();
}
window.addEventListener('message',({source,data})=>{
  if (source !== frame.contentWindow || !data?.scene) return;
  if(data.ready) {
    ready = true;
    const d = demos[active];
    send({time:d.start,style:d.style,aspect:d.aspect,play:playing});
  } else if (ready && Number.isFinite(data.position)) {
    demos[active].start = data.position;
    playing = data.playing;
    showTime();
  }
});
$('#choices').onclick = e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const prop = btn.dataset.setting;
  if(prop==='time') {
    demos[active].start = Number(btn.value);
    if(ready) send({time:Number(btn.value)});
  } else {
    demos[active][prop] = btn.value;
    if(ready) send({[prop]:btn.value});
  }
  syncControls();
};
$('#play').onclick = () => {
  stopMovies();
  playing = !playing;
  if(ready) send({play:playing});
  showTime();
};
seek.oninput = () => {
  demos[active].start = seek.valueAsNumber;
  playing = false;
  if(ready) send({time:seek.valueAsNumber,play:false});
  showTime();
};
document.querySelectorAll('[data-demo]').forEach(btn=>btn.onclick=()=>{if(active!==btn.dataset.demo) selectScene(btn.dataset.demo);});
$('#vertical').onclick = () => {
  const moon = demos.moon;
  moon.aspect = '9:16';
  moon.style = 'crayon';
  moon.start = moonFrames[moonFrameInput.valueAsNumber].time;
  $('#moon-sequence details').open = false;
  if (active !== 'moon') selectScene('moon');
  else {
    playing = false;
    syncControls();
    showTime();
    if (ready) send({aspect:moon.aspect,style:moon.style,time:moon.start,play:false});
  }
};
selectScene('moon');
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting && playing) stopPreview();}).observe(frame);
const modal = $('dialog');
document.querySelectorAll('.watch').forEach(btn=>btn.onclick=()=>{
  const movie = $('dialog video');
  const start = btn.hasAttribute('data-watch-moment') ? demos.moon.start : 0;
  modal.showModal();
  movie.currentTime = start;
  movie.play().catch(()=>{});
});
$('#close').onclick=()=>modal.close();
modal.onclose=()=>$('dialog video').pause();
modal.onclick=e=>{if(e.target===modal)modal.close();};
$('dialog video').onplay = () => {
  stopPreview();
  pausePair();
  pauseStandaloneVideos();
};
for (const video of standaloneVideos) {
  video.addEventListener('play', () => {
    pauseStandaloneVideos(video);
    stopPreview();
    pausePair();
    $('dialog video').pause();
  });
}

// Use one visible transport even when the narrow video has no room for native controls.
const cuts = [...document.querySelectorAll('.cuts video')];
const pairButton = $('#pair');
const bothSeek = $('#both-seek');
let paired = false;
function pairLabel() {
  pairButton.innerHTML = paired ? pause + t('Pause both','同步暫停') : play + t('Play both','同步播放');
}
function pausePair() {
  paired = false;
  cuts.forEach(v=>v.pause());
  pairLabel();
}
async function togglePair() {
  if (paired) return pausePair();
  stopPreview();
  $('dialog video').pause();
  pauseStandaloneVideos();
  paired = true;
  pairLabel();
  const time = bothSeek.valueAsNumber >= 7.98 ? 0 : bothSeek.valueAsNumber;
  try {
    await Promise.all(cuts.map(video => {
      video.currentTime = time;
      return video.play();
    }));
  } catch {
    if (!paired) return;
    pausePair();
    cuts.forEach(video=>video.controls=true);
  }
}
pairLabel();
pairButton.onclick = togglePair;
cuts.forEach(v => {
  v.onclick = () => { if (!v.controls) togglePair(); };
  v.onended = pausePair;
});
function pairTime(time) {
  bothSeek.value = time;
  $('#both-clock').textContent = stamp(time)+' / 0:08';
}
cuts[0].ontimeupdate = () => {
  if (!paired && !cuts[0].ended) return;
  pairTime(cuts[0].currentTime);
  if (paired && Math.abs(cuts[1].currentTime-cuts[0].currentTime) > .12) cuts[1].currentTime = cuts[0].currentTime;
};
bothSeek.oninput = () => {
  pausePair();
  const time = bothSeek.valueAsNumber;
  cuts.forEach(v=>v.currentTime=time);
  pairTime(time);
};
new IntersectionObserver(([entry])=>{if (!entry.isIntersecting && paired) pausePair();}).observe($('.cuts'));

// Keep the scene, playhead, calculator and viewport when changing languages.
let saved;
try {
  const key = 'switch:'+location.href;
  saved = JSON.parse(sessionStorage.getItem(key));
  sessionStorage.removeItem(key);
} catch {}
if(saved) {
  for (const key of Object.keys(demos)) {
    const {start,aspect,style} = saved.demos[key];
    Object.assign(demos[key],{start,aspect,style});
  }
  selectScene(saved.active);
  $('#variants').value=saved.count;
  $('#rate').value=saved.rate;
  updateEstimate();
  $('#reveal').value=saved.reveal;
  $('#reveal').oninput();
  const savedFrame = Number(saved.phase);
  moonFrameInput.value = Number.isInteger(savedFrame) && moonFrames[savedFrame] ? savedFrame : defaultMoonFrame;
  updateMoonFrame();
  requestAnimationFrame(()=>scrollTo({top:saved.y,behavior:'instant'}));
}
$('#language').onclick=e=>{
  if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const link = e.currentTarget.href + location.hash;
  const state = {demos,active,count:$('#variants').value,rate:$('#rate').value,phase:moonFrameInput.value,reveal:$('#reveal').value,y:scrollY};
  try {sessionStorage.setItem('switch:'+link, JSON.stringify(state));} catch {}
  location.assign(link);
};
