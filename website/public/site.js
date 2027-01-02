const params = new URLSearchParams(location.search);
const zh = params.get('lang') === 'zh';
const t = (en, tw) => zh ? tw : en;
const $ = selector => document.querySelector(selector);
const repo = 'https://github.com/lalakiwe/samebutwow';
const setup = repo + t('#install','/blob/main/README.zh-TW.md#install');
const cloudLanguage = t('en','zh-Hant');
const cloudBeta = isCloudWaitlistVisible();
// Keep a Cloud Beta preview open when the visitor changes language.
const cloudPreview = params.get('cloudPreview') === '1';
const languageLink = zh ? (cloudPreview ? '?cloudPreview=1' : './') : '?lang=zh' + (cloudPreview ? '&cloudPreview=1' : '');
document.documentElement.lang = t('en','zh-Hant');
if (zh) {
  document.title = 'SameButWow — 請 AI 助理改影片，在本機輸出';
  $('meta[name=description]').content = '請 AI 助理修改現有的 SameButWow 專案。沿用素材，在本機輸出並檢查 MP4，這兩個步驟用 0 個 LLM token，也不呼叫影片生成 API。';
  // Sharing and search tags describe the language being shown.
  $('link[rel=canonical]').href = $('meta[property="og:url"]').content = $('link[hreflang=zh-Hant]').href;
  $('meta[property="og:title"]').content = document.title;
  $('meta[property="og:description"]').content = $('meta[name=description]').content;
  $('meta[property="og:locale"]').content = 'zh_TW';
  $('meta[property="og:image"]').content = $('meta[property="og:image"]').content.replace('launch-en', 'launch-zh');
}
const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3 21 12 6 21Z" fill="currentColor"/></svg>';
const pause = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4H10V20H5ZM14 4H19V20H14Z" fill="currentColor"/></svg>';
const brand = `<a href="#top" class="brand"><picture>
  <source media="(max-width: 820px), (max-height: 500px) and (orientation: landscape)" srcset="brand/wink-frame-compact.png">
  <img src="brand/wink-frame.png" width="600" height="200" alt="SameButWow">
</picture></a>`;
const install = t('Get started free','免費開始使用');
const watch = `<button class="watch secondary">${play} ${t('Play the square original','播放方形原版')} <small>0:41</small></button>`;
const disclaimer = t('AI agent use, new assets and local computing may still cost money.', 'AI 助理用量、新素材和本機運算仍可能產生費用。');
const calculator = `<div class="calculator">
  <div class="total"><span>${t('Estimated generation fees saved','預估省下的生成費')}</span>
    <output id="estimate" for="variants rate" aria-live="polite"></output></div>
  <label for="variants">${t('Paid generations avoided','少做的付費生成次數')} <strong id="count">5</strong></label>
  <input id="variants" type="range" min="0" max="20" value="5">
  <label class="price" for="rate">${t('Cost per paid generation','每次付費生成的單價')} <span>US$ <input id="rate" type="number" min="0" max="100000" step="0.01" value="2" inputmode="decimal" aria-describedby="math"></span></label>
  <p class="fine" id="math"></p>
</div>`;

const intro = {
   heading: t('Same footage.<br><em>More wow.</em>', '同一份素材，<br><em>改出驚喜。</em>'),
   text: t('<a href="#demo">“Make it vertical. Keep the timing.”</a> Tell your AI agent what to change. Reuse the project and assets to export and check a new MP4 locally, with zero LLM tokens or video generation API calls.', '<a href="#demo">「改成直式，保留原本的節奏。」</a>告訴 AI 助理想改什麼。沿用專案和素材，在本機輸出並檢查新版 MP4，用 0 個 LLM token、0 次影片生成 API 呼叫。'),
   actions: `<a class="primary" href="#demo">${t('Compare an 8-second edit','看 8 秒改版對照')} ↓</a>
      <a class="intro-play" href="#launch">${play} ${t('Play 30-second intro','播放 30 秒介紹')}</a>
      <a href="#start">${install} ↓</a>`,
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
const launchFilm = `<section id="launch" class="block shell" aria-labelledby="launch-title" tabindex="-1">
  <div class="section-heading">
    <div>
      <p class="kicker">${t('Product film · 30 sec','產品短片 · 30 秒')}</p>
      <h2 id="launch-title">${t('How SameButWow works', 'SameButWow 怎麼改影片？')}</h2>
    </div>
  </div>
  <div class="launch-player-grid">
    <div class="launch-player">
      <video id="launch-video" controls playsinline preload="none"
        poster="media/launch-${launchLanguage}.jpg" src="media/launch-${launchLanguage}.mp4"
        aria-label="${t('SameButWow product overview in English','SameButWow 繁中產品短片')}"></video>
      <div class="launch-links">
        <a href="#demo">${t('Compare the two Focus cuts','並排比較 Focus 的兩版影片')} ↓</a>
        <div class="launch-languages" aria-label="${t('Film language','影片語言')}">
          ${zh ? `<a href="${languageLink}#launch" lang="en" data-language="film">English</a>` : '<span lang="en" aria-current="true">English</span>'}
          ${zh ? '<span lang="zh-Hant" aria-current="true">繁體中文</span>' : `<a href="${languageLink}#launch" lang="zh-Hant" data-language="film">繁體中文</a>`}
        </div>
      </div>
    </div>
    <div class="launch-next">
      <p>${t('Your AI agent edits the project. SameButWow reuses the assets and renders and checks the new MP4 on your computer. The automated checks flag black frames, freezes and audio that is longer or shorter than the video.', 'AI 助理負責修改專案。SameButWow 沿用素材，在本機輸出新版 MP4 並檢查成片。自動檢查會標出黑畫面、畫面凍結，以及影音長度不一致。')}</p>
      <div class="launch-costs">
        <h3>${t('Cost example · 5 more versions','費用試算：多做 5 版')}</h3>
        <p>${t('For the API and app options, assume one paid generation per version at the example rates below.', '以下用範例單價試算。假設每多做一版，使用 API 或 App 都需要付費生成一次。')}</p>
        <dl>
          <div>
            <dt>${t('Regenerate via API','用影片生成 API 重做')}
              <small>${t('5 × US$2 per generation','5 次 × 每次 US$2')}</small>
            </dt><dd>US$10</dd>
          </div>
          <div>
            <dt>${t('Regenerate in an AI video app','用 AI 影片生成 App 重做')}
              <small>${t('5 × US$1 in video credits per generation','5 次 × 影片點數折算每次 US$1')}</small>
            </dt><dd>US$5</dd>
          </div>
          <div>
            <dt>${t('Reuse the project and export locally','沿用專案，在本機輸出')}
              <small>${t('Model and video generation fees for local export and checks','本機輸出與檢查的模型及影片生成費')}</small>
            </dt><dd>US$0</dd>
          </div>
        </dl>
        <p>${t('If your plan includes enough video credits, regeneration may cost you nothing extra. ', '如果原本的方案有足夠點數，重新生成可能不必另外付費。')}${disclaimer}</p>
      </div>
      <a href="#savings">${t('Estimate your savings on generation','試算能省多少生成費')} ↓</a>
    </div>
  </div>
</section>`;
const firstMoon = t(
  'Make a square, four-scene crayon explainer about why the Moon has phases, with English narration and timing I can change later.',
  '幫我做一支方形、四幕蠟筆風格的月相解說影片，用英文旁白，保留之後可以調整的節奏與時間軸。'
);
const firstAd = t(
  'Make an 8-second silent widescreen video for a focus timer app. Keep the English button text “Pick one task”.',
  '幫我做一支 8 秒橫式無聲的專注計時器 App 宣傳影片，保留英文按鈕文案「Pick one task」。'
);
const reviseAd = t(
  'Keep the original and make a vertical cut with the same timing. Change the button to “Start 25 minutes” and leave the other English text the same.',
  '保留原版，另做一支節奏相同的直式版本。只把按鈕改成「Start 25 minutes」，其他英文文案維持不變。'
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
const moonFeature = `<section class="feature shell" id="moon" aria-labelledby="moon-title">
  <div class="film-copy">
    <p class="kicker">${t('Layout comparison','版型對照')}</p>
    <h3 id="moon-title">${t('Moon phases in two formats', '月相影片的兩種版型')}</h3>
    <p class="moon-lead">${t('Use the slider to compare the same moment in the square original and the vertical cut. Try the interactive preview to change the aspect ratio or style.', '拖曳滑桿，比較同一幕在方形原版與直式改版的構圖。想試其他比例或風格，可以到互動預覽調整。')}</p>
    <div class="actions"><a class="primary" href="#moon-preview" id="vertical">${t('Customize the vertical preview','試調直式預覽')} ↓</a>${watch}</div>
    <small class="audio-note">${t('Square original: English narration with English and Traditional Chinese subtitles.', '方形原版為英文旁白，提供英文與繁中字幕。')}</small>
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
    ${promptBox('moon-prompt', t('Starts a new project','開新專案的提示詞'), firstMoon, t('Copy the Moon phases prompt','複製月相影片提示詞'))}
    <p class="handoff">${t('Fresh projects can look different from the example. To reproduce this exact clip, ', '全新專案的畫面可能會跟範例不同。如果想重現這支原片，請')}<a href="samebutwow-demo-projects.zip" download>${t('download the demo projects','下載範例專案')}</a>${t(' and open the Moon project in your AI agent.', '並用 AI 助理開啟月相專案。')}</p>
  </div>
</section>`;

const demos = {
 moon: {name:t('Moon phases','月相變化'), start:14, style:'crayon', format:'9:16'},
 coffee: {name:t('Pour-over coffee','手沖咖啡'), start:10, style:'pencil-watercolour', format:'4:5'},
 spring: {name:t('Spring & damping','彈簧與阻尼'), start:5}
};
const gallery = `<section id="interactive" class="block shell" aria-labelledby="interactive-title">
  <div class="section-heading">
    <h3 id="interactive-title">${t('Customize a demo', '調整範例')}</h3>
    <p>${t('Try the options in the silent preview. With ', '先在無聲預覽中試調。')}<a href="#start">${t('SameButWow set up','安裝好 SameButWow')}</a>${t(', paste a prompt into your AI agent (Codex or Claude Code) to start a new video. A fresh run can look different from the preview.', ' 後，把提示詞貼給 AI 助理（Codex 或 Claude Code）就能開始新影片；全新製作的畫面可能會與預覽不同。')}</p>
  </div>
  <div class="tabs">${Object.entries(demos).map(([key,d])=>`<button data-demo="${key}">${d.name}</button>`).join('')}</div>
  <div id="moon-preview" class="moon-preview-nav" aria-labelledby="moon-preview-title" tabindex="-1">
    <div>
      <h4 id="moon-preview-title">${t('Moon phases · Interactive preview','月相變化 · 互動預覽')}</h4>
      <p id="moon-preview-format"></p>
    </div>
    <div class="moon-preview-actions">
      <button class="watch secondary" data-watch-moment>${play} ${t('Play the square original from here','從這裡播放方形原版')}</button>
      <a href="#moon">${t('Back to square and vertical frames','回到方形與直式對照')} ↑</a>
    </div>
  </div>
  <div class="studio">
    <div class="tools editor-controls">
      <h4 id="scene" aria-live="polite"></h4>
      <div id="choices"></div>
    </div>
    <div class="monitor">
      <iframe id="demo-frame" tabindex="-1" title="${demos.moon.name}" loading="lazy" sandbox="allow-scripts"></iframe>
      <div class="transport"><button id="play"></button><input aria-label="${t('Timeline','時間軸')}" type="range" id="seek" min="0" max="41" step=".05"><span id="clock"></span>
        <button id="expand" aria-label="${t('Enlarge preview','放大預覽')}" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg>
        </button></div>
    </div>
    <div class="tools editor-prompts">
      <div id="moon-sequence">
        <p>${t('Send both prompts in order in the same agent chat to start a project and revise it.', '在同一個 AI 助理對話依序貼上兩段提示詞，先建立專案，再做改版。')}</p>
        <details><summary>${t('1 · Starts a new project','1 · 開新專案')}</summary>
          ${promptBox('starter',t('1 · New project','1 · 開新專案'),firstMoon)}
        </details>
      </div>
      ${promptBox('scene-prompt',t('New project','新專案'),'')}
      <p class="handoff">${t('Fresh projects can look different from the preview. To reproduce the exact published clips, ', '全新專案的畫面可能與預覽不同。想重現這支範例原片，請')}<a href="samebutwow-demo-projects.zip" download>${t('download the demo projects','下載範例專案')}</a>${t(' and unzip them in your SameButWow folder.', '並解壓到 SameButWow 資料夾。')}</p>
    </div>
  </div>
</section>`;
const blenderPrompt = t(
  'Make an eight-second product video for an orange ceramic coffee cup. Start close on the gold rim, show the latte art from above, then pull back to reveal the whole cup and saucer. Make it widescreen.',
  '幫我做一支 8 秒的橘色陶瓷咖啡杯商品影片。先特寫金色杯緣，再從上方拍拉花，最後拉遠，帶出整組杯盤。做成橫式。'
);
const blenderExample = `<section class="block shell" id="blender" aria-labelledby="blender-title">
  <div class="section-heading">
    <div><p class="kicker">${t('Blender 3D · Made with Codex','Blender 3D · Codex 製作')}</p>
    <h3 id="blender-title">${t('Solstice coffee set','Solstice 咖啡杯組')}</h3></div>
  </div>
  <div class="blender-demo">
    <figure>
      <video id="blender-codex" controls playsinline preload="none" poster="media/solstice-codex.jpg" src="media/solstice-codex.mp4" aria-label="${t('Coffee cup film created by Codex from the prompt','Codex 依提示詞製作的咖啡杯影片')}"></video>
      <figcaption>${t('8 sec · 1080p · Silent · Rendered locally in Blender','8 秒 · 1080p · 無聲 · Blender 本機渲染')}</figcaption>
    </figure>
    <div class="blender-instructions">
      ${promptBox(
        'blender-prompt',
        t('Starts a new project · Codex prompt','開新專案 · Codex 收到的提示詞'),
        blenderPrompt,
        t('Copy Codex prompt','複製 Codex 提示詞')
      )}
      <p class="fine">${t('Codex built this video from the Traditional Chinese version of this prompt and rendered it locally in Blender. A fresh run can look different from this clip. Prerequisites: SameButWow, Blender and Python 3.', 'Codex 依這段繁中提示詞建立 3D 場景並用 Blender 在本機輸出；全新製作的畫面可能與範例不同。需先安裝：SameButWow、Blender 與 Python 3。')}</p>
      <p class="handoff"><a href="${repo}/tree/main/examples/mug">${t('Open the separate Solstice sample project (Blender Eevee)','查看獨立的 Solstice 範例專案（Blender Eevee）')} ↗</a></p>
    </div>
  </div>
</section>`;
const nightMailPrompt = t(
  'Keep the train and illustrations. Make the tunnel moment quicker and hold on the sunrise a little longer.',
  '保留火車和插畫。過隧道那一幕縮短一點，日出多停留一下。'
);
const nightMailExample = `<section class="block shell" id="night-mail" aria-labelledby="night-mail-title">
  <div class="section-heading">
    <div><p class="kicker">${t('Optional gallery · Asset reuse revision','延伸範例 · 沿用素材改節奏')}</p>
    <h3 id="night-mail-title">${t('Night Mail — 8-second pacing revision','Night Mail — 8 秒節奏改版')}</h3></div>
    <p>${t('Both cuts reuse the exact same three SVG illustrations. Only the timing in scenes.json changed: tunnel 2.0s → 1.0s, sunrise 2.5s → 3.5s.', '兩版完全沿用同一組三張 SVG 插畫，只修改 scenes.json 的秒數：隧道 2.0s → 1.0s，日出 2.5s → 3.5s。')}</p>
  </div>
  <div class="night-mail-demo">
    <div class="night-mail-cuts">
      <figure>
        <video id="night-mail-original" controls playsinline preload="none" poster="media/night-mail-original.jpg" src="media/night-mail-original.mp4" aria-label="${t('Night Mail original 8-second cut','Night Mail 8 秒原版')}">
          <track kind="captions" srclang="en" label="English" src="media/night-mail-original-en.vtt" ${zh?'':'default'}>
          <track kind="subtitles" srclang="zh-Hant" label="繁體中文" src="media/night-mail-original-zh.vtt" ${zh?'default':''}>
        </video>
        <figcaption>${t('Original · 3.5s platform · 2.0s tunnel · 2.5s sunrise','原版 · 月台 3.5s · 隧道 2.0s · 日出 2.5s')}</figcaption>
      </figure>
      <figure>
        <video id="night-mail-revised" controls playsinline preload="none" poster="media/night-mail-revised.jpg" src="media/night-mail-revised.mp4" aria-label="${t('Night Mail revised 8-second cut','Night Mail 8 秒改版')}">
          <track kind="captions" srclang="en" label="English" src="media/night-mail-revised-en.vtt" ${zh?'':'default'}>
          <track kind="subtitles" srclang="zh-Hant" label="繁體中文" src="media/night-mail-revised-zh.vtt" ${zh?'default':''}>
        </video>
        <figcaption>${t('Revision · 3.5s platform · 1.0s tunnel · 3.5s sunrise','改版 · 月台 3.5s · 隧道 1.0s · 日出 3.5s')}</figcaption>
      </figure>
    </div>
    <div class="night-mail-copy">
      ${promptBox(
        'night-mail-prompt',
        t('Revises an existing project · Everyday prompt','改版現有專案 · 日常口語提示詞'),
        nightMailPrompt,
        t('Copy Night Mail revision prompt','複製 Night Mail 改版提示詞')
      )}
      <p class="fine">${t('Reused: all 3 SVG illustrations and the 8-second total length. Changed: tunnel cut in half (1.0s) and sunrise extended (+1.0s). Local export using prepared artwork has 0 video-generation calls and 0 LLM tokens. AI agent use and creating new assets are accounted for separately.', '沿用：全部 3 張 SVG 插畫與 8 秒總長。修改：過隧道縮短一半（1.0s）、日出延長（+1.0s）。使用已備妥素材在本機輸出時，影片生成 API 呼叫為 0、LLM token 為 0；AI 助理用量與建立新素材另計。')}</p>
      <p class="handoff"><a href="${repo}/tree/main/examples/night-mail">${t('Open the reproducible Night Mail SVG project','查看可重現的 Night Mail SVG 範例專案')} ↗</a></p>
    </div>
  </div>
</section>`;
const flagshipBase = 'https://github.com/lalakiwe/samebutwow/releases/download/flagship-demos';
const flagshipItems = [
  {
    slug: '09-round-windows',
    ver: '?v=2',
    tag: t('Motion Explainer · 10s', '動態解說 · 10 秒'),
    title: t('Why Airplane Windows Are Round', '為什麼飛機窗戶是圓角的？'),
    note: t('Animated window shapes showing how stress spreads evenly', '用動態圓角圖解說明機艙應力如何分散'),
  },
  {
    slug: '01-anc-headphones',
    ver: '?v=2',
    tag: t('3D Product Reveal · 8s', '3D 產品拆解 · 8 秒'),
    title: t('ANC Headphones — 3D Driver', '降噪耳機・3D 單體爆炸圖'),
    note: t('Real 3D exploded view of copper coils and acoustic layers', '真實 3D 拆解銅音圈與聲學層結構'),
  },
  {
    slug: '02-blender-desk-lamp',
    ver: '?v=2',
    tag: t('3D Animated Short · 14s', '3D 動畫短片 · 14 秒'),
    title: t("Lumi & Pip's Desk Adventure", 'Lumi 與 Pip 的書桌大冒險'),
    note: t('Warm 3D lighting, motion blur, and playful physical comedy', '溫潤 3D 光影、動態模糊與輕快物理喜劇'),
  },
  {
    slug: '17-kyoto-rainy-alley',
    ver: '',
    tag: t('Visual Story · 15s', '視覺短片 · 15 秒'),
    title: t('Kyoto Rainy Alley to Golden Dawn', '京都雨夜巷弄到金色破曉'),
    note: t('Four cinema stills with animated rain and piano score', '四張電影感靜圖搭配動態雨絲與鋼琴配樂'),
  },
];
const styleSwapPrompt = t(
  'Take my product photo and preview three distinct campaign styles — Editorial Morning, Dark Obsidian Keynote, and Hand-Painted Watercolor — keeping the exact product silhouette before ordering video.',
  '拿我的產品照片，先用同一款產品外型預覽三種商業風格：晨光寫實、黑曜石發表會、手繪水彩，確認方向後再花額度生成影片。'
);
const styleSwapSection = `<section class="block shell style-swap-section" id="style-swap" aria-labelledby="style-swap-title">
  <div class="section-heading">
    <div><p class="kicker">${t('Same product · 3 commercial styles · 10.5s','同一產品 · 3 種商業風格 · 10.5 秒')}</p>
    <h3 id="style-swap-title">${t('Same brief. Three distinct styles.','同一份簡報，三種風格方向。')}</h3></div>
    <p>${t('Preview Editorial Morning, Dark Obsidian Keynote, and Hand-Painted Watercolor on the exact same product silhouette before spending video credits.','在花費影片生成額度之前，先用同一款產品外型比較晨光寫實、黑曜石發表會與手繪水彩三種風格。')}</p>
  </div>
  <figure class="style-swap-player">
    <div class="poster-frame">
      <video playsinline preload="none" poster="${flagshipBase}/03-pocketbrew-3styles.jpg" src="${flagshipBase}/03-pocketbrew-3styles.mp4" aria-label="${t('PocketBrew — Same product, three commercial styles','PocketBrew — 同一產品，三種商業風格')}"></video>
      <button type="button" class="poster-play" aria-label="${t('Play 3-style preview','播放三風格預覽')}">${play}</button>
    </div>
    <figcaption>${t('Built with the SameButWow workflow · Open-source renderer stays Apache-2.0; Studio Pro is sold separately on Agensi (AI fees separate).','以 SameButWow 工作流製作 · 開源渲染器維持 Apache-2.0；Studio Pro 於 Agensi 獨立販售（AI 生成費另計）。')}</figcaption>
  </figure>
  <p class="prompt-steps style-swap-hint">${t('Paste this into Studio Pro on Agensi (or your AI agent) along with your product photo.','把這段貼到 Agensi 的 Studio Pro（或你的 AI 助理）並附上你的產品照片。')}</p>
  ${promptBox('style-swap-prompt', t('Try this brief with your product','用你的產品試試這句簡報'), styleSwapPrompt, t('Copy 3-style brief prompt','複製三風格簡報提示詞'))}
  <div class="style-swap-cta">
    <a class="primary" href="#studio-pro-demo">${t('See Studio Pro — US$4.99','看 Studio Pro 方案 — US$4.99')} ↓</a>
    <a class="pro-free-link" href="#director-free">${t('Compare Director Free','比較 Director Free')} ↓</a>
  </div>
</section>`;
const flagshipSection = `<section class="block shell flagship-section" id="flagship-shorts" aria-labelledby="flagship-title">
  <div class="section-heading">
    <div><p class="kicker">${t('Curated 9:16 shorts · Quality over quantity','精選 9:16 代表作・寧缺勿濫')}</p>
    <h3 id="flagship-title">${t('Four vertical flagship demos','4 支高質感直式代表作')}</h3></div>
    <p>${t('3D product reveals, live motion explainers, and visual stories with balanced audio. Press play on any card.','涵蓋 3D 產品拆解、動態解說與視覺短片，並搭配平衡音效。點開即可播放。')}</p>
  </div>
  <p class="flagship-swipe-hint" aria-hidden="true">${t('Swipe to browse all 4 reels →','左右滑動看全部 4 支 →')}</p>
  <div class="flagship-grid">
    ${flagshipItems.map((item) => `<figure class="flagship-card">
      <div class="poster-frame">
        <video playsinline preload="none" poster="${flagshipBase}/${item.slug}.jpg${item.ver}" src="${flagshipBase}/${item.slug}.mp4${item.ver}" aria-label="${item.title}"></video>
        <button type="button" class="poster-play" aria-label="${t(`Play ${item.title}`, `播放 ${item.title}`)}">${play}</button>
      </div>
      <figcaption>
        <span class="flagship-tag">${item.tag}</span>
        <strong>${item.title}</strong>
        <small>${item.note}</small>
      </figcaption>
    </figure>`).join('')}
  </div>
  <div class="style-swap-cta">
    <a class="secondary" href="#start">${t('Compare free & US$4.99 plans','比較免費版與 US$4.99 方案')} ↓</a>
  </div>
</section>`;
const example = `<section id="demo" class="block shell" aria-labelledby="demo-title" tabindex="-1">
  <div class="section-heading">
    <div><p class="kicker">${t('A real revision · Focus timer','實際改版 · 專注計時器')}</p>
    <h2 id="demo-title">${t('Same ad. A vertical cut.', '再說一句，改成直式。')}</h2></div>
    <p>${t('Play both eight-second cuts together. Look for the new layout and button text in the last scene.', '同步播放兩支 8 秒影片，看看直式版的構圖和片尾按鈕文案怎麼改。')}</p>
  </div>
  <div class="cuts">
    <figure><video muted playsinline preload="none" poster="media/focus.jpg" src="media/focus.mp4" aria-label="${t('Original ad','橫式原版')}"></video><figcaption>${t('Original','原版')} · 16:9</figcaption></figure>
    <figure><video muted playsinline preload="none" poster="media/focus-short.jpg" src="media/focus-short.mp4" aria-label="${t('Revised ad','直式新版')}"></video><figcaption>${t('Revision','新版')} · 9:16</figcaption></figure>
    <div class="pair-tools">
      <button class="primary" id="pair"></button>
      <input type="range" min="0" max="8" step=".1" value="0" id="both-seek" aria-label="${t('Compare both timelines','兩支影片共用時間軸')}">
      <span id="both-clock">0:00 / 0:08</span>
    </div>
    <div class="ad-prompts">
      <p class="prompt-steps">${t('Paste prompt 1 to start a project, then prompt 2 in the same chat to revise it. Fresh runs can look different from these clips.', '在同一個對話中，先貼第 1 段開新專案，再貼第 2 段改版；全新製作的畫面可能與範例不同。')}</p>
      ${promptBox('first-ad',t('1 · Starts a new project','1 · 開新專案'),firstAd,t('Copy the Focus new project prompt','複製 Focus 新專案提示詞'))}
      ${promptBox('revise-ad',t('2 · Revises the existing project','2 · 改版現有專案'),reviseAd,t('Copy the Focus revision prompt','複製 Focus 改版提示詞'))}
      <p class="handoff">${t('To reproduce this exact clip: ', '想重現這支原片：')}<a href="${repo}/tree/main/examples/focus">${t('open the bundled Focus project','開啟內建的 Focus 範例專案')}&nbsp;↗</a></p>
    </div>
  </div>
</section>`;
const savings = `<section id="savings" class="block shell savings" aria-labelledby="savings-title" tabindex="-1">
  <div><p class="kicker">${t('Savings calculator','費用試算')}</p>
    <h2 id="savings-title">${t('How much could you save on generation?', '你能省下多少生成費？')}</h2>
    <p>${t('Three headlines in two formats make six versions. If you already have one, you need five more. Enter how many paid generations you can avoid and the cost of each.', '三種標題各做兩種版型，一共六版。如果手上已有一版，就再做五版。輸入能少做幾次付費生成，以及每次的單價。')}</p>
    <p class="fine">${disclaimer}</p>
  </div><div class="receipt">${calculator}</div>
</section>`;

const chapters = [
  ['top', t('Opening','開場')],
  ['launch', t('Overview','介紹')],
  ['demo', t('Compare','對照')],
  ['demos', t('Demos','範例')],
  ['savings', t('Savings','試算')],
  ['start', t('Pricing','定價')],
];

document.body.innerHTML = `
  <a href="#main" class="skip">${t('Skip to content','跳到主內容')}</a>
  <header id="top" class="shell" tabindex="-1">
    ${brand}
    <nav id="site-nav" aria-label="${t('Main navigation','主導覽')}">
      <a href="#launch">${t('Overview','介紹')}</a>
      <a href="#demo">${t('Compare','對照')}</a>
      <a href="#demos">${t('Demos','範例')}</a>
      <a href="#savings">${t('Savings','試算')}</a>
      <a href="#start">${t('Pricing','定價')}</a>
    </nav>
    <div class="right">
      <a id="language" data-language="header" hreflang="${t('zh-Hant','en')}" lang="${t('zh-Hant','en')}" href="${languageLink}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12H22"/></svg>${t('繁中','EN')}</a>
      <a class="nav-button" href="#start">${t('Get started','開始使用')} ↓</a>
      <button id="menu" aria-controls="site-nav" aria-expanded="false" aria-label="${t('Navigation','導覽')}">☰</button>
    </div>
  </header>
  <main id="main">
    <section class="hero shell">
      <div class="copy">
        <p class="kicker"><i></i>${t('Open-source video renderer','開源影片渲染工具')}</p>
        <h1>${intro.heading}</h1>
        <p class="lead">${intro.text}</p>
        <a href="#savings" class="saving-link">
          <span>${t('Example: avoid 5 paid generations at US$2 each.', '試算：少做 5 次付費生成，每次 US$2，')} <b>${t('US$10 saved', '可省 US$10')} ↘</b></span>
        </a>
        <div class="actions">${intro.actions}</div>
      </div>
      ${intro.art()}
    </section>
    <aside class="shell">
      <h3>${t('Local MP4 export & checks','本機輸出與檢查 MP4')}</h3>
      <div><strong>0</strong> ${t('LLM tokens','LLM token')}</div>
      <div><strong>0</strong> ${t('Video generation API calls','次影片生成 API 呼叫')}</div>
      <p>${disclaimer}</p>
    </aside>
    <div class="chapter overview-chapter">${launchFilm}</div>
    <div class="chapter">${example}</div>
    <section class="chapter demos-chapter" id="demos" aria-labelledby="demos-title" tabindex="-1">
      <div class="chapter-heading shell">
        <h2 id="demos-title">${t('Explore what you can make','看看還能做什麼')}</h2>
        <nav class="demo-links" aria-label="${t('Browse examples','瀏覽範例')}">
          <a href="#style-swap">${t('3-style swap','一產品三風格')}</a>
          <a href="#flagship-shorts">${t('4 vertical reels','4 支直式短片')}</a>
          <a href="#moon">${t('Moon layouts','月相版型')}</a>
          <a href="#interactive">${t('Interactive demo','互動調整')}</a>
          <a href="#blender">${t('3D product film','3D 商品影片')}</a>
          <a href="#night-mail">${t('Night Mail timing','Night Mail 節奏')}</a>
        </nav>
      </div>
      ${styleSwapSection}
      ${flagshipSection}
      ${moonFeature}
      ${gallery}
      ${blenderExample}
      ${nightMailExample}
    </section>
    <div class="chapter savings-chapter">
      ${savings}
      <section class="paths block shell" id="start" aria-labelledby="start-title" tabindex="-1">
        <h2 id="start-title">${t('Choose how to start.', '選擇適合你的開始方式。')}</h2>
        <p class="paths-bridge">${t('Have a project or assets already? Render locally for free. Starting with an idea? Plan it with <a href="#director-free">Director Free</a> or generate media with <a href="#studio-pro">Studio Pro</a>. Both run on Agensi, a marketplace of skills for AI agents.', '已有專案或素材？用開源版在本機免費輸出。只有構想？用 <a href="#director-free">Director Free</a> 規劃分鏡，或用 <a href="#studio-pro">Studio Pro</a> 生成素材；兩者都在 AI 助理技能市集 Agensi 上使用。')}</p>
        <div class="start-cards">
          <article><p class="kicker">${t('Open source · Free','開源免費 · 本機輸出')}</p>
            <h3>SameButWow</h3>
            <p class="audience">${t('For people comfortable with a terminal','適合會用終端機的人')}</p>
            <p>${t('Local MP4 renderer (0 generation API calls). Needs Node.js 20+, Git, FFmpeg and Chrome. Open your project in Codex or Claude Code and paste the <a href="#demo">first Focus prompt</a> to render your first video.', '本機 MP4 渲染工具（0 次生成 API 呼叫）。需安裝 Node.js 20+、Git、FFmpeg 和 Chrome。用 Codex 或 Claude Code 開啟專案資料夾，貼上 <a href="#demo">Focus 的第一段提示詞</a>即可開始。')}</p>
            <a class="secondary" href="${setup}">${t('Install SameButWow','安裝 SameButWow')} ↗</a></article>
          <article id="director-free"><p class="kicker">${t('Free · Plan a storyboard','免費 · 規劃分鏡')}</p>
            <h3>Director Free</h3>
            <p class="audience">${t('No install · Runs in your browser','免安裝 · 在瀏覽器使用')}</p>
            <p>${t('Turn a video brief into a timed storyboard with captions and shot prompts in your browser on Agensi (or your AI agent) before paying to generate footage.', '在 Agensi 網頁或你的 AI 助理內，先把構想整理成含秒數、字幕與鏡頭提示詞的分鏡計畫，再決定是否花錢生素材。')}</p>
            <a class="secondary" href="https://www.agensi.io/skills/samebutwow-director">${t('Plan with Director Free','用 Director Free 規劃')} ↗</a></article>
          <article class="featured-tier" id="studio-pro"><p class="kicker"><span>${t('US$4.99 · One-time','US$4.99 · 單次買斷')}</span><span>${t('AI fees separate','AI 生成費另計')}</span></p>
            <h3>Studio Pro</h3>
            <p class="audience">${t('No install · One-time purchase','免安裝 · 一次買斷')}</p>
            <p>${t('Review the cost estimate and a still image before ordering video. Generate a clip, voiceover and music on Agensi. Tool fees are extra. Export in your editor, or with the optional assemble.py script (Python 3 + local FFmpeg).', '先看估價和靜態圖，再決定是否在 Agensi 生成影片、旁白與配樂。工具費另計；可用剪輯軟體組裝成片，或使用選配 assemble.py（需 Python 3 與本機 FFmpeg）。')}</p>
            <a class="pro-demo-jump" href="#studio-pro-demo">${play} ${t('Watch the 18-second demo', '看 18 秒實測短片')} ↓</a>
            <a class="primary" href="https://www.agensi.io/skills/samebutwow-studio-pro">${t('Get Studio Pro — US$4.99','購買 Studio Pro — US$4.99')} ↗</a></article>
          ${cloudBeta ? renderCloudJumpNote(cloudLanguage) : ''}
        </div>
        <div class="pro-showcase" id="studio-pro-demo">
          <div class="pro-showcase-player">
            <video id="studio-pro-video" controls playsinline preload="none"
              poster="media/studio-pro-${launchLanguage}.jpg" src="media/studio-pro-${launchLanguage}.mp4"
              aria-label="${t('Studio Pro 18-second 3-step workflow demo','Studio Pro 18 秒三步驟實測短片')}">
              <track kind="captions" srclang="en" label="English" src="media/studio-pro-en.vtt" ${zh?'':'default'}>
              <track kind="subtitles" srclang="zh-Hant" label="繁體中文" src="media/studio-pro-zh.vtt" ${zh?'default':''}>
            </video>
            <div class="pro-showcase-bar">
              <span>${t('18 sec · Edited example with voiceover and music · ~US$0.83 in tool fees', '18 秒剪輯示範 · 含旁白與配樂 · 本次工具費約 US$0.83')}</span>
              <div class="pro-demo-languages" aria-label="${t('Demo language','短片語言')}">
                ${zh ? `<a href="${languageLink}#studio-pro-demo" lang="en" data-language="demo">English</a>` : '<span lang="en" aria-current="true">English</span>'}
                ${zh ? '<span lang="zh-Hant" aria-current="true">繁體中文</span>' : `<a href="${languageLink}#studio-pro-demo" lang="zh-Hant" data-language="demo">繁體中文</a>`}
              </div>
            </div>
          </div>
          <div class="pro-showcase-copy">
            <p class="kicker">${t('Studio Pro walkthrough', 'Studio Pro 流程示範')}</p>
            <h3>${t('See the 18-second Studio Pro demo (US$4.99).', '買之前，先看 US$4.99 解鎖的 18 秒示範。')}</h3>
            <dl class="pro-gates">
              <div><dt>${t('Review timing and estimated costs', '確認秒數與預估費用')}</dt><dd>01</dd></div>
              <div><dt>${t('Review the still before ordering video', '先審圖，再決定是否生成影片')}</dt><dd>02</dd></div>
              <div><dt>${t('Edit the clip, voiceover and music together', '組合影片、旁白和配樂')}</dt><dd>03</dd></div>
            </dl>
            <p class="fine">${t('Studio Pro is a one-time US$4.99 purchase. Agensi charges separately for tool use (this example used four files). The image and clip were generated separately, so details vary. Export in your video editor, or use the optional assemble.py script (Python 3 + local FFmpeg).', 'Studio Pro 單次買斷價 US$4.99。Agensi 工具費另計（本範例共生成四個素材）。圖片與影片分開生成，產品細節會有差異。可用剪輯軟體組裝成片，或使用選配 assemble.py（需 Python 3 與本機 FFmpeg）。')}</p>
            <div class="pro-showcase-actions">
              <a class="primary" href="https://www.agensi.io/skills/samebutwow-studio-pro">${t('Get Studio Pro — US$4.99','購買 Studio Pro — US$4.99')} ↗</a>
              <a class="pro-free-link" href="https://www.agensi.io/skills/samebutwow-director">${t('Or try Director Free first (storyboard only)','或先試 Director Free（僅規劃分鏡）')}&nbsp;↗</a>
            </div>
          </div>
        </div>
        ${cloudBeta ? renderCloudWaitlist(cloudLanguage) : ''}
      </section>
    </div>
  </main>
  <nav id="chapter-nav" class="chapter-nav" aria-label="${t('Page chapters','頁面章節')}">
    ${chapters.map(([id,label])=>`<a href="#${id}"><span class="chapter-track" aria-hidden="true"></span><span class="chapter-label">${label}</span></a>`).join('')}
  </nav>
  <footer class="shell">
    ${brand}
    <p class="colophon" id="about">${t(
      `SameButWow is made by <a href="https://github.com/lalakiwe">lalakiwe</a> and is open source under the <a href="${repo}/blob/main/LICENSE">Apache-2.0 license</a>. Contact: <a href="mailto:lalakiwe@gmail.com">lalakiwe@gmail.com</a> or <a href="https://www.linkedin.com/in/vince-lee-ab84338a">LinkedIn</a>. For bugs and requests, <a href="${repo}/issues">open an issue on GitHub</a>.`,
      `SameButWow 由 <a href="https://github.com/lalakiwe">lalakiwe</a> 開發，以 <a href="${repo}/blob/main/LICENSE">Apache-2.0 授權</a>開源。聯絡方式：<a href="mailto:lalakiwe@gmail.com">lalakiwe@gmail.com</a> 或 <a href="https://www.linkedin.com/in/vince-lee-ab84338a">LinkedIn</a>。回報問題或提出需求，請到 <a href="${repo}/issues">GitHub 開 issue</a>。`
    )}</p>
    <div class="footer-links">
      <a hreflang="${t('zh-Hant','en')}" lang="${t('zh-Hant','en')}" href="${languageLink}" data-language="footer">${t('繁體中文','English')}</a>
      <a href="${repo}">GitHub&nbsp;↗</a>
    </div>
  </footer>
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

const siteNav = $('#site-nav');
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && siteNav.classList.contains('open')) {
    $('#menu').click();
    $('#menu').focus();
  }
});
$('#menu').onclick = () => {
  const open = siteNav.classList.toggle('open');
  $('#menu').setAttribute('aria-expanded', String(open));
  // The links come before the button in the page, so Tab would leave the menu.
  if (open) siteNav.querySelector('a').focus();
};
document.addEventListener('pointerdown', event => {
  if (siteNav.classList.contains('open') && !event.target.closest('#site-nav, #menu')) $('#menu').click();
});
siteNav.onclick = () => { siteNav.classList.remove('open'); $('#menu').setAttribute('aria-expanded','false'); };
function updateEstimate() {
  const count = $('#variants').valueAsNumber, rate = $('#rate');
  $('#count').textContent = count;
  const valid = rate.validity.valid && Number.isFinite(rate.valueAsNumber);
  const money = value => value.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  rate.setAttribute('aria-invalid', String(!valid));
  $('#math').classList.toggle('invalid', !valid);
  $('#estimate').value = valid ? 'US$' + money(count * rate.valueAsNumber) : '—';
  $('#estimate').classList.toggle('large-number', $('#estimate').value.length>9);
  $('#math').textContent = valid ? t(`Example · ${count} × US$${money(rate.valueAsNumber)} = ${$('#estimate').value} in generation fees avoided.`, `試算範例 · ${count} 次 × US$${money(rate.valueAsNumber)}，省下 ${$('#estimate').value} 生成費。`) : t('Enter US$0–100,000, up to two decimals.', '請輸入 0 到 100,000 美元，最多兩位小數。');
}
$('#variants').oninput = $('#rate').oninput = updateEstimate;
updateEstimate();

{
  const wipe = $('.wipe');
  const slider = $('#reveal');
  let activePointerId = null;
  const applyCut = (value) => {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    if (slider.valueAsNumber !== clamped) slider.value = String(clamped);
    $('.before').hidden = clamped < 24;
    $('.after').hidden = clamped > 76;
    wipe.style.setProperty('--cut', clamped + '%');
    slider.setAttribute('aria-valuetext', t(clamped + '% sketch', '線稿 ' + clamped + '%'));
  };
  slider.oninput = () => {
    if (activePointerId !== null) return;
    applyCut(slider.valueAsNumber);
  };
  applyCut(slider.valueAsNumber);

  // Explicit pointer tracking makes touch dragging work reliably in iOS Safari / mobile WebKit,
  // where native <input type="range"> ignores touches outside a small thumb.
  const setFromClientX = (clientX) => {
    const rect = wipe.getBoundingClientRect();
    if (!rect.width) return;
    applyCut(((clientX - rect.left) / rect.width) * 100);
  };
  wipe.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    activePointerId = event.pointerId;
    try { wipe.setPointerCapture?.(event.pointerId); } catch {}
    setFromClientX(event.clientX);
  });
  wipe.addEventListener('pointermove', (event) => {
    if (activePointerId !== event.pointerId) return;
    setFromClientX(event.clientX);
  });
  const endDrag = (event) => {
    if (activePointerId !== event.pointerId) return;
    activePointerId = null;
  };
  wipe.addEventListener('pointerup', endDrag);
  wipe.addEventListener('pointercancel', endDrag);
  wipe.addEventListener('lostpointercapture', endDrag);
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
  const look = t(styles[d.style]?.toLowerCase(), styles[d.style]);
  if (active === 'moon') {
    $('#moon-preview-format').textContent = t(
      `${d.aspect} · Silent browser preview`,
      `${d.aspect} · 瀏覽器內的無聲預覽`
    );
  }
  $('#scene-prompt').closest('.prompt').querySelector('strong').textContent = active==='moon'
    ? t('2 · Revises the existing project','2 · 改版現有專案') : t('Starts a new project','開新專案');
  const prompt = {
    moon: t(
      `Keep the original Moon video and make a ${d.aspect} ${look} version with English captions. Keep the same narration and timing.`,
      `保留原本的月相影片，另做一支 ${d.aspect} 的${look}版本，加上繁體中文字幕，保留原本的英文旁白與節奏。`
    ),
    coffee: t(
      `Make a silent, about 1-minute ${d.aspect} ${look} explainer about why 92°C pour-over coffee tastes sweeter, with four scenes and English captions.`,
      `幫我做一支約 1 分鐘、${d.aspect} 的${look}無聲解說影片，講為什麼 92°C 手沖咖啡更甘甜，分四幕並加上繁體中文字幕。`
    ),
    spring: t(
      'Make a silent, about 1-minute vertical blueprint-style 3D explainer about spring force and damping, with five scenes and English captions.',
      '幫我做一支約 1 分鐘、直式工程藍圖風格的 3D 無聲解說影片，講彈簧力與阻尼，分五幕並加上繁體中文字幕。'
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
    // A scene can report a position a hair below zero.
    const beat = Math.max(0, [0,12.033,23.667,35.9,50.8].filter(v=> v <= d.start).length-1);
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
  $('#scene').hidden = key === 'moon';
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
const launchVideo = $('#launch-video');
const introPlay = $('.intro-play');
const chapterNav = $('#chapter-nav');
const filmChapterLink = chapterNav.querySelector('[href="#launch"]');
const filmLinks = [introPlay, $('#site-nav a[href="#launch"]'), filmChapterLink, $('.launch-languages a')]
  .map(link => [link, link.getAttribute('href').split('#')[0]]);
const shortLandscape = window.matchMedia('(max-height: 500px) and (orientation: landscape)');
function updateFilmLinks() {
  const destination = shortLandscape.matches ? '#launch-video' : '#launch';
  for (const [link, page] of filmLinks) link.setAttribute('href', page + destination);
}
shortLandscape.addEventListener('change', updateFilmLinks);
updateFilmLinks();

const studioProVideo = $('#studio-pro-video');
const standaloneVideos = [
  launchVideo,
  $('#style-swap video'),
  ...document.querySelectorAll('.flagship-grid video'),
  $('#blender-codex'),
  $('#night-mail-original'),
  $('#night-mail-revised'),
  studioProVideo,
].filter(Boolean);
const proDemoJump = $('.pro-demo-jump');
proDemoJump.addEventListener('click', event => {
  if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    // A jump link should not make the page speak. The captions carry the voiceover until the visitor unmutes.
    studioProVideo.muted = true;
    studioProVideo.play().catch(() => {});
  }
});
introPlay.addEventListener('click', event => {
  if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    launchVideo.play().catch(() => {});
  }
});
for (const link of document.querySelectorAll('#launch a[href^="#"]')) {
  link.addEventListener('click', event => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) launchVideo.pause();
  });
}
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
  // Play at the end starts over, as the paired players do.
  if (playing && demos[active].start >= Number(seek.max) - .05) {
    demos[active].start = 0;
    if (ready) send({time:0, play:true});
  } else if (ready) {
    send({play:playing});
  }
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
for (const frame of document.querySelectorAll('.poster-frame')) {
  const video = frame.querySelector('video');
  const btn = frame.querySelector('.poster-play');
  const start = () => {
    frame.classList.add('is-playing');
    video.controls = true;
    video.play().catch(() => {});
  };
  btn?.addEventListener('click', start);
  video?.addEventListener('click', () => {
    if (!video.controls) start();
  });
}
const standaloneVideoObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting && !entry.target.paused) entry.target.pause();
  }
});
for (const video of standaloneVideos) {
  standaloneVideoObserver.observe(video);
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

if (cloudBeta) initCloudWaitlist(cloudLanguage);

// Keep the scene, playhead, calculator, waitlist draft and viewport when changing languages.
let saved;
try {
  const key = 'switch:'+location.href;
  saved = JSON.parse(sessionStorage.getItem(key));
} catch {}
try {
  // The saved state can hold a waitlist email, so none is kept, even one saved for a URL that never loaded.
  for (const name of Object.keys(sessionStorage)) if (name.startsWith('switch:')) sessionStorage.removeItem(name);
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
  setCloudWaitlistDraft(saved.cloud);
  requestAnimationFrame(()=>{
    // The two languages differ in height, so return to the link that was used, at the height it had on screen.
    const used = ['header','film','demo','footer'].includes(saved.anchor?.id) && document.querySelector(`[data-language="${saved.anchor.id}"]`);
    const top = used && Number.isFinite(saved.anchor.top) ? scrollY + used.getBoundingClientRect().top - saved.anchor.top : saved.y;
    scrollTo({top,behavior:'instant'});
  });
}
const switchLanguage = e => {
  if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  // No hash: the browser would scroll to it after the reload and undo the restored position.
  const link = e.currentTarget.href.split('#')[0];
  const anchor = {id: e.currentTarget.dataset.language, top: e.currentTarget.getBoundingClientRect().top};
  const state = {anchor,demos,active,count:$('#variants').value,rate:$('#rate').value,phase:moonFrameInput.value,reveal:$('#reveal').value,cloud:getCloudWaitlistDraft(),y:scrollY};
  try {sessionStorage.setItem('switch:'+link, JSON.stringify(state));} catch {}
  location.assign(link);
};
for (const link of document.querySelectorAll('[data-language]')) link.addEventListener('click', switchLanguage);

const chapterLinks = [...chapterNav.querySelectorAll('a')];
const chapterSections = chapters.map(([id]) => document.getElementById(id));
let chapterFrame = 0;
let currentChapter = -1;

function updateChapterProgress() {
  chapterFrame = 0;
  const offset = Math.min(120, window.innerHeight * .18);
  const position = Math.max(0, window.scrollY);
  const starts = chapterSections.map(section => Math.max(0, section.getBoundingClientRect().top + window.scrollY - offset));
  const active = Math.max(0, starts.findLastIndex(start => start <= position));
  const start = starts[active];
  const end = starts[active + 1] ?? document.documentElement.scrollHeight - window.innerHeight;
  const progress = Math.min(100, 100 * (position - start) / Math.max(1, end - start));
  for (const [index, link] of chapterLinks.entries()) {
    const fill = index < active ? 100 : index === active ? Math.max(0, progress) : 0;
    link.style.setProperty('--chapter-progress', `${fill}%`);
  }
  if (active !== currentChapter) {
    chapterLinks[currentChapter]?.removeAttribute('aria-current');
    chapterLinks[active].setAttribute('aria-current', 'location');
    currentChapter = active;
  }
}

function queueChapterProgress() {
  if (!chapterFrame) chapterFrame = requestAnimationFrame(updateChapterProgress);
}

// The bar would cover the last lines on screen, and a jump lands with its content there.
// So it steps aside while the visitor moves down the page and returns when they move up.
let lastScrollY = window.scrollY, turnScrollY = lastScrollY, scrollDirection = 0;
function tuckChapterNav() {
  const y = Math.max(0, window.scrollY);
  const direction = Math.sign(y - lastScrollY);
  if (direction && direction !== scrollDirection) {
    scrollDirection = direction;
    turnScrollY = lastScrollY;
  }
  lastScrollY = y;
  const nearEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 80;
  if (y < 80 || nearEnd || (scrollDirection < 0 && turnScrollY - y >= 16)) chapterNav.classList.remove('tucked');
  else if (scrollDirection > 0 && y - turnScrollY >= 24) chapterNav.classList.add('tucked');
}
window.addEventListener('scroll', tuckChapterNav, {passive: true});

window.addEventListener('scroll', queueChapterProgress, {passive: true});
window.addEventListener('resize', queueChapterProgress);
new ResizeObserver(queueChapterProgress).observe(document.body);
chapterNav.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a');
  if (link && link !== filmChapterLink) pauseStandaloneVideos();
  // A click moves focus to the chapter in every browser, so a tucked bar is not held open by a focused link.
  if (link && event.detail) document.getElementById(link.hash.slice(1))?.focus({preventScroll: true});
});
queueChapterProgress();
