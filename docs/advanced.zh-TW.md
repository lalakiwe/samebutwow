# 進階指南

[回到範例](../README.zh-TW.md)

## 舊版名稱對照

素材可混用。Track A 是想法、Track B 是產品、Track C 是參考影片。素材種類不限制輸出方式，舊提示詞與 CLI 指令都能繼續用。

| 舊模式 | 輸出方式 |
|---|---|
| 1A | [照片短片](../README.zh-TW.md#slideshow) |
| 1B | [動態圖文](../README.zh-TW.md#motion-graphics) |
| 1C | [創意動畫](../README.zh-TW.md#creative-animation) |
| 1D | [立體展示](../README.zh-TW.md#blender-3d) |
| 2 | [文字生影片](../README.zh-TW.md#text-to-video) |
| 3 | [指定首幀](../README.zh-TW.md#image-to-video) |
| 4 | [指定首尾幀](../README.zh-TW.md#frames-to-video) |
| 5 | [批次分鏡](../README.zh-TW.md#storyboard-batch) |

請先[安裝](../README.zh-TW.md#install)，再從專案根目錄執行指令。

<a id="focus-revision"></a>

## 用終端機重現計時器廣告改版

將[原始專案檔](../examples/focus/)複製到新資料夾，保留原版。

```bash
mkdir focus-short
cp examples/focus/video.json examples/focus/scenes.json focus-short/
```

開啟 `focus-short/scenes.json`，將最後一幕的 `ctaPill` 從 `"Pick one task"` 改成 `"Start 25 minutes"`，再渲染並檢查直式版。

```bash
node bin/samebutwow.mjs render focus-short --size 9:16 --no-tts --offline
node bin/samebutwow.mjs check focus-short/out/final.mp4 --silent-ok --contact-sheet focus-short/out/sheet.jpg
```

## 核心特色

- **三大自動偵測輸入軌（可自由組合）**：
  - **Track A — 創意想法／簡報**：將簡單靈感轉成完整分鏡腳本、角色三視圖定錨與渲染提示詞。
  - **Track B — Repo／產品規格／PRD**：直接讀取程式碼、`README.md` 或 PRD，萃取出真實 CLI/UI 流程與 **品牌設計系統定錨（Brand & Design System Anchor）**，產出 Apple WWDC 風格發表會腳本（零幻覺捏造）。
  - **Track C — 參考影片風格與節奏分析**：`scripts/analyze_ref_video.py` 自動擷取時間對齊影格（上限 100 幀 / 2 fps）與字幕，分析剪輯節奏、運鏡與開場鉤子（支援本地 `.mp4`/`.mov` 或 YouTube/TikTok/Vimeo/Loom 連結）。
- **八種生成模式（本地渲染 + 雲端生片）**：
  - **Mode 1A（本地純 FFmpeg）**：靜態關鍵影格 + 4 倍超取樣防抖 Ken Burns 運鏡（`scripts/render_ffmpeg.sh`）+ `samebutwow tts` 旁白（預設 edge-tts 神經語音，需連網；`--offline` 時改用本機 piper high voice）+ CoreGraphics 比例字幕疊加（`scripts/render_subtitles.swift`，支援 `SAMEBUTWOW_BRAND_TERMS` 品牌高亮）→ `final.mp4`。
  - **Mode 1B（SameButWow 原生動態圖像引擎）**：獨立 Node.js 引擎（`bin/samebutwow.mjs` + `engine/`），支援依旁白時間觸發的進場動畫（以語音服務回傳的逐詞時間對齊；字幕整行顯示，不是逐字變色）、HTML5/CSS/SVG WWDC 與解說版型（`hero`、`feature`、`code`、`bento`、`cta`）、網站品牌擷取（`capture`）、DOM 溢位檢查、FFmpeg 混音與背景音樂自動 Ducking、以及自動化品管（`check` + 4×3 總覽圖）。
  - **Mode 1C（單檔程序化動畫 & Hybrid WebGL 2.5D — Canvas / SVG / Three.js + React 18 播放器）**：單一可執行 `render_mode1c.sh` 內嵌完整 `index.html`（heredoc），提供 **React 18 互動式時間軸預覽播放器**（播放／暫停 `Space`、拖曳時間軸、段落快跳、安全框 `S`、音效靜音 `M` 與 `?render=1` 無頭輸出模式）、35 種 2D 手繪質感配方（`engine/styles/index.mjs`）＋ 10 種 3D 原生畫風（`engine/styles/scene3d.mjs`），並支援 **Hybrid WebGL 2.5D 圖層動畫**（高畫質故事圖版 + macOS `Vision` 像素級前景／背景分離與方向修補 + Three.js 2.5D 深度位移 + UV 校準 `headExcl` 臉部隔離關節揮爪 + `UnrealBloomPass` + `ffprobe` 零重疊語音同步，並以 `samebutwow master` 做 `-14 LUFS` 響度母帶（單一量測增益，不會忽大忽小））。一律先交付互動式 `index.html` 預覽，待確認後再輸出 `out/final.mp4`。
  - **Mode 1D（`samebutwow blender` — 無頭 Blender `bpy` 程序化 3D 電影級渲染）**：兩階段管線（`engine/blender.mjs`），適合電影級 3D 燈光、幾何與可重複使用的資產：
    - `samebutwow blender init <dir> [--from-spec <beats.json>] [--size 9:16|16:9|1:1|4:5] [--fps 30] [--title <title>] [--voice <voice>] [--pace 1.0] [--music <style>] [--no-tts]`：免安裝 Blender 即可建立專案，輸出確定性音訊先行 `timeline.json`（鎖定 `startFrame`/`endFrame`、`audio/narration_master.wav`、`audio/bgm.wav`）、可編輯 `scene_builder.py`（`bpy`）與 `preview.html`。
    - `samebutwow blender render <dir> [--draft|--final] [--stills <秒,...>] [--samples <n>] [--scale <10-100>] [--no-captions] [--export-glb]`：自動燒入旁白字幕並輸出 `out/subtitles.srt`；`--stills` 只輸出單張畫面供檢視；`--samples` 可用畫質換時間；`--scale` 會輸出比專案畫面尺寸小的影片，並以 `[warn]` 提示；實際使用的設定記錄在結果的 `renderSettings`。`--draft` 以快速 50% 解析度 12fps Eevee 預演並產出 `out/draft_qc.json`、`out/sheet.jpg` 與轉場三連圖（`out/draft_triplets.jpg`）供檢視迭代；`--final` 以 100% Cycles 搭配降噪渲染，支援 GPU/CPU 自動回退（macOS `METAL`、Linux/Windows `CUDA`/`OPTIX`，無可用 GPU 時自動退回 `CPU`）、`-14 LUFS` 混音輸出，並可選 `--export-glb` 匯出 `out/scene.glb`。
  - **Mode 2（Google Flow — 純文字生片）**：直接由文字描述生成影片片段（`v01`），統一使用整數秒數。
  - **Mode 3（Google Flow — 首幀圖生片）**：由定錨首幀圖片生成動態影片（`p01` + `v01`），統一使用整數秒數。
  - **Mode 4（Google Flow — 首尾幀轉場生片）**：鎖定首尾兩張關鍵幀控制轉場（`p01-1`/`p01-2` + `v01`），統一使用整數秒數。
  - **Mode 5（Google Flow Gemini Agent 批次工作流）**：3×3 分鏡九宮格 + **統一視覺規範（Agent Instructions）** + 5 步驟 **Gemini Agent 指令包**。

## 進階安裝與工作流程

<a id="requirements-by-mode"></a>

### 各模式的環境需求

- **1A** 需要 Bash 與 FFmpeg。燒錄字幕可用 libass，沒有時 macOS 可用 Swift/CoreGraphics，否則會保留可開關的字幕軌。
- **1B / 1C** 需要 Node.js 20 以上版本、Chrome 或 Edge 和 FFmpeg。Vision 自動去背限 macOS，其他平台可用 `layers --mask-dir` 提供遮罩。
- **1D** 另需 Blender。各本機模式的備用旁白工具 `say` 僅限 macOS。
- **2–5** 實際生成影片需要 Google Flow。Track C 分析需要 Python 3 與 FFmpeg，分析網址另需 yt-dlp。

### Windows

先安裝 Git、Node.js 20 以上版本、FFmpeg（含 ffprobe 和 libx264）及 Chrome 或 Edge。在 PowerShell 執行以下指令。如果已下載專案，直接從專案根目錄執行 `npm ci` 和後續步驟。

```powershell
git clone https://github.com/lalakiwe/samebutwow.git
cd samebutwow
npm ci
npx playwright-core install ffmpeg
node bin/samebutwow.mjs doctor
node bin/samebutwow.mjs render examples/focus --no-tts
node bin/samebutwow.mjs check examples/focus/out/final.mp4 --silent-ok
```

動態圖文、創意動畫、Blender 3D（另裝 Blender）和使用 `--mask-dir` 的視差動畫都能在 Windows 原生執行。要安裝技能，請在專案根目錄用 Git Bash 執行 [Agent 安裝指令](../README.zh-TW.md#agent)。照片短片、`setup.sh` 和 `install_agents.sh` 需要 Git Bash 或 WSL2。

### Bash 工作流程

```bash
# 1. 檢查並安裝本地相依套件（ffmpeg、piper 與 en_US-lessac-high 語音、edge-tts、yt-dlp、node、playwright-core）
chmod +x scripts/setup.sh scripts/render_ffmpeg.sh scripts/analyze_ref_video.py bin/samebutwow.mjs
./scripts/setup.sh --check
./scripts/setup.sh --mode all

# 2. 驗證原生引擎與音效/節拍工具
node bin/samebutwow.mjs doctor
node bin/samebutwow.mjs music --style lofi --duration 20 --out bgm.wav
node bin/samebutwow.mjs beats bgm.wav --count 5 --out audio_beats.json   # 音訊節拍時間（用於規劃剪輯點）
node bin/samebutwow.mjs vary --variants 3 --out variations.json

# 3. 建立、渲染並品管 Mode 1B 產品發表影片
node bin/samebutwow.mjs init ./my-launch --format product-launch --look midnight --size 16:9 --lang zh-TW
node bin/samebutwow.mjs capture https://example.com --out ./my-launch/assets
node bin/samebutwow.mjs render ./my-launch
node bin/samebutwow.mjs check ./my-launch/out/final.mp4 --contact-sheet ./my-launch/out/sheet.jpg

# 4. 通用化 2.5D 分層視差動畫（自動去背分層 + 背景補洞 + 60fps 渲染）
node bin/samebutwow.mjs layers ./plates --out ./my-parallax --size 9:16 --camera dolly-in --particles dust --fps 60
node bin/samebutwow.mjs parallax ./my-parallax

# 5. 建立、預演品管並最終渲染 Mode 1D Blender（bpy）3D 場景
node bin/samebutwow.mjs blender init ./my-3d --from-spec examples/story.json --size 9:16 --fps 30 --title "產品發表 3D 展示"
node bin/samebutwow.mjs blender render ./my-3d --draft
node bin/samebutwow.mjs blender render ./my-3d --final --export-glb
```

### 參考影片分析（Track C）

將下方路徑換成自己的檔案。第一行擷取指定片段，第二行限制取樣張數。若改用網址，需另裝 `yt-dlp`。

```bash
python3 scripts/analyze_ref_video.py ./reference.mp4 --start 0:15 --end 1:00
python3 scripts/analyze_ref_video.py ./reference.mp4 --max-frames 30
```

### 照片短片與旁白（Mode 1A）

在 `my_video_project` 放入 `p01.png`、`p02.png` 等圖片，並為每張圖準備對應的 `a01.txt`、`a02.txt` 旁白稿。

```bash
node bin/samebutwow.mjs narrate ./my_video_project
SAMEBUTWOW_BRAND_TERMS="YourBrand" ./scripts/render_ffmpeg.sh ./my_video_project 9:16 5
```

第一行會產生旁白音檔與 `subtitles.srt`。每張圖停留旁白長度加 0.5 秒，沒有旁白時使用最後一個參數指定的 5 秒。可在同一資料夾放入 `bgm.mp3` 或 `bgm.wav`。使用 macOS 字幕工具時，可用 `SAMEBUTWOW_SUB_FONT_SIZE` 和 `SAMEBUTWOW_SUB_FONT` 調整字級與字型。

### 自訂手繪動畫（Mode 1C）

先建立範本，編輯 `scene.js` 的 `drawBeat()` 後預覽兩種畫風，再輸出直式影片。預設解析度為 720×1280，加上 `--res 1080` 可輸出 1080×1920。

```bash
node bin/samebutwow.mjs style-gallery --new-scene ./my-1c/scene.js
node bin/samebutwow.mjs style-gallery --from-spec examples/story.json --scene ./my-1c/scene.js --styles riso,mid-century-gouache --out ./my-1c
node bin/samebutwow.mjs style-gallery --render --from-spec examples/story.json --scene ./my-1c/scene.js --style riso --aspect 9:16 --out ./my-1c
```

## 進階提示詞範例

**混合式 WebGL 2.5D 短片（Mode 1C）**

> 用 SameButWow 做五幕直式短片《夜市滷肉飯》。主角是戴鼠尾草綠領巾的紅柴犬 Haru。用暖色水彩和鉛筆線條，畫面不加文字，配繁中旁白。每幕準備兩張高清插畫，用 macOS Vision 分離前景與背景，再用 Three.js 做出景深與揮爪動作。先給我互動預覽和連續動作圖，確認後再輸出 MP4。

**預期產出**　先提供 `index.html` 和連續動作圖，確認後輸出 `out/final.mp4`。


**Track A｜通用 2.5D 分層視差動畫（`samebutwow layers` + `samebutwow parallax`）：**

```text
請使用 samebutwow 的通用分層管線將 ./plates 裡的靜態圖檔拆解為透明前景與補洞背景圖層，檢查回疊誤差（verify.json）後，以 60fps dolly-in 運鏡與微塵粒子輸出 parallax.mp4。
```

**預期產出**　分層驗證報告與 60 fps 的 `parallax.mp4`。

**Track B + C｜讀取 Repo 並參考現有影片節奏製作產品發表會影片（Mode 1B 原生引擎）：**

```text
請使用 samebutwow 閱讀 ./my-product 的程式碼，並參考這支影片（/path/to/ref.mp4 或 YouTube 連結，0:00–0:45）的節奏與動態字卡風格，以 Mode 1B 原生引擎製作一支 16:9 Apple WWDC 風格的繁體中文（台灣中文旁白）產品發表會影片，完成後執行自動品管。
```

**預期產出**　配合參考片節奏的 16:9 發表影片與品管報告。

**Track B｜自動擷取產品官網與程式碼製作 SaaS 發表會影片（Mode 1B `capture` + `render`）：**

```text
請使用 samebutwow (Mode 1B) 閱讀 ./my-saas 的程式碼，並從 https://myapp.example.com 擷取實際畫面截圖與品牌色票，製作一支 6 段式 16:9 Studio 潔淨風格的繁體中文產品發表會影片（含動態程式碼字卡、與旁白同步的字卡與 BGM 自動避讓），完成後執行 samebutwow check 品管。
```

**預期產出**　官網截圖、品牌色票與六段式發表影片。

**Track A｜單檔 Three.js / Canvas 程序化 3D 動畫（Mode 1C）：**

```text
請使用 samebutwow (Mode 1C) 規劃並產出一支 5 段式 9:16 工程藍圖風格的 Three.js 3D 解說動畫，包含彈簧物理動態、ffprobe 零重疊語音同步與 -14 LUFS 品管。
```

**預期產出**　五段式 3D 動畫、旁白時間軸與品管結果。

**Track A｜簡單創意想法＋純 FFmpeg 本地直出（Mode 1A）：**

```text
請使用 samebutwow 製作一支 5 段式的「台北老屋咖啡館」故事短片。
- 影片比例：9:16 直式
- 視覺風格：溫暖手繪插畫風格、柔光膠片質感
- 生成模式：1A（本地純 FFmpeg 圖片運鏡 + TTS 配音 + 字幕直出）
- 語言：繁體中文（台灣中文旁白）
```

**預期產出**　逐鏡關鍵圖、旁白與運鏡合成的 `final.mp4`。

**Track A｜純 2D Canvas 手繪風格知識短片（Mode 1C，4:5 社群貼文，可切換多畫風）：**

```text
請使用 samebutwow (Mode 1C, 2D Canvas) 製作一支 4 段式 4:5 Instagram 解說短片《為什麼 92°C 手沖咖啡更甘甜》：
- 視覺風格：日系水彩鉛筆（pencil-watercolour），右側選單可即時切換孔版印刷（riso）、淡彩鋼筆（ink-line-wash）與繪本粉彩
- 品質要求：每段至少 12 個層次元素、漸進式鉛筆打底到水彩暈染、含安全框檢查
- 語言：繁體中文（台灣中文旁白）
```

**預期產出**　可切換畫風的預覽頁面與 4:5 短片。

**Track C｜拆解參考短影音節奏並套用到全新主題（Mode 1B / 1C）：**

```text
請使用 samebutwow Track C 分析這支 30 秒短影音（https://www.youtube.com/watch?v=example，0:00–0:30）的開場鉤子與剪輯節奏，並將同樣的節奏結構套用到 ./keycraft 機械鍵盤專案，產出一支 9:16 直式 Mode 1B（midnight 深色主題、繁體中文旁白）新品短片。
```

**預期產出**　剪接時間表及套用該節奏的 9:16 新片。

**Track A｜Google Flow Gemini Agent 九宮格批次工作流（Mode 5）：**

```text
請使用 samebutwow 規劃一支 9 段式的日系療癒品牌形象動畫《慢一點，也沒關係》，主角是戴著鼠尾草綠領巾的赤柴 Haru。
- 影片比例：9:16 直式
- 視覺風格：日系手繪水彩動畫電影風格、柔和鉛筆線條、溫暖低飽和色彩
- 生成模式：5（Google Flow Gemini Agent 批次工作流）
- 語言：繁體中文（台灣中文旁白）
```

**預期產出**　九宮格分鏡提示詞、九組鏡頭提示詞與批次指令。

## Mode 1B 專案檔（`video.json` 與 `scenes.json`）

`samebutwow init` 會寫出這兩個檔案；改完之後執行 `samebutwow render`。

**`video.json`**（一個物件）：`title`（片名）、`look`（外觀：`midnight` | `studio` | `editorial` | `blueprint`）、`size`（比例：`16:9` | `9:16` | `4:5` | `1:1`）、`fps`（預設 30）、`voice`（旁白聲音，預設依語言選 edge-tts 的神經語音；沒有指定聲音就不要改）、`pace`（語速，預設 1.0，數字越小越慢）、`captions`（燒進畫面的字幕：`"subtle"` 小、`"bold"` 中、`"large"` 大；不寫就沒有字幕）、`bgm`（背景音樂檔路徑；不寫則使用 `assets/bgm.*`）、`bgmVolume`（音樂音量，預設 0.16）、`googleFonts`（線上字型名稱）。

**`scenes.json`**（場景清單，依序播放）。每個場景可用的欄位：

| 欄位 | 說明 |
|---|---|
| `id` | 場景名稱，不可重複（英數字、`_`、`-`）；不寫則為 `scene_NN`。 |
| `layout` | 版面：`hero`、`feature`、`code`、`bento` 或 `cta`（見下表）。 |
| `headline` | 場景標題（所有版面都有）。 |
| `narration` | 旁白文字。唸完需要多久，場景就多長。 |
| `durationSec` | 場景秒數，**只在沒有旁白時**（或使用 `--no-tts`）才有作用。 |
| `sfx` | 切入場景時的音效：`pop`、`chime` 或 `whoosh`。 |
| `hud` | 右上角的小讀數，沒有需要就不要加。`scene-counter` 顯示目前是第幾個場景（「2 / 5」），任何主題都適用。其餘四種顯示的是製作過程的讀數，只適合「影片是怎麼做出來的」這類主題：`frame-counter`（FRAME 0123 / 0400）、`stitch-line`（42 stitches）、`tape-measure`（1.2s / 4.0s）、`beat-pulse`（LIVE BEAT）。 |
| `transition` | 場景結尾的轉場：`diagonal`、`iris`，其他值為由左到右擦除。不寫就是直接切換。 |
| `visualGag` | `diagonal-tilt` 讓畫面傾斜；其他值保留未用。 |
| `icon` | 標題上方的 [Lucide](https://lucide.dev/icons) 圖示名稱（`hero`、`cta`）。 |
| `formula` | LaTeX 公式，以 KaTeX 畫在標題下方（`hero`、`feature`）。 |
| `sketch` | `true` 會加上 Rough.js 手繪線條。 |

各版面另外可用的欄位：

| 版面 | 欄位 |
|---|---|
| `hero` | `badge`（標題上方的小標籤）、`subheadline`（副標題）。 |
| `feature` | `bullets`：字串清單，或 `{ "text", "icon", "triggerWord" }`；`imagePath`：條列旁邊的圖片（相對於專案資料夾的路徑，從場景第一格就顯示）。 |
| `code` | `windowTitle`（視窗標題）；`codeLines`：`{ "text", "triggerWord" }` 清單（行首空白會保留）。 |
| `bento` | `cards`：`{ "title", "body", "icon", "triggerWord" }` 清單（最多放得下六張）。 |
| `cta` | `subheadline`、`ctaPill`（按鈕文字）。 |

`triggerWord` 是**旁白裡會唸到的一個詞**：旁白唸到它時，該項目才出現。沒有寫的話，項目會依序平均出現。渲染時若遇到不認得的欄位、不存在的音效或圖示、找不到的圖片，或旁白沒有唸到的 `triggerWord`，會印出 `[warn]`；交付前請先修正。

<a id="network-use"></a>

## 連網與離線使用

| 功能 | 連網時傳送或下載的內容 | 如何避免 |
|---|---|---|
| 預設旁白 `edge-tts` | 將旁白文字傳送到 Microsoft 線上語音服務 | 使用 `--offline` 搭配本機語音，或用 `--no-tts` 略過旁白 |
| `setup.sh` 與 `voices install` | 從 Hugging Face 下載 Piper 語音模型 | 事先將模型和對應設定檔放入 `~/.samebutwow-cache/piper` |
| Google Fonts | 下載專案設定的字型樣式表與字型檔 | 渲染時使用 `--offline` 或預先快取字型 |
| `capture` 和 `record` | 瀏覽器載入指定網站 | 只開啟預計擷取的網站，或使用現有截圖 |
| 參考影片網址 | `yt-dlp` 下載影片與字幕 | 提供本機影片檔 |
| 環境安裝 | 下載 npm 套件、Python 工具及 Playwright 所需的 FFmpeg | 在離線工作前先完成安裝 |

線上旁白預設依語言選擇語音，例如繁中使用 `zh-TW-HsiaoChenNeural`。離線時請先用 `node bin/samebutwow.mjs voices` 查看可用語音。隨附安裝流程提供的 Piper 模型 `en_US-lessac-high` 適用於英文，macOS 也可使用系統的 `say`。

`samebutwow render --offline` 會停用線上字型與線上配音，實際語音與離線設定會記錄在 `out/render.json`。`style-gallery --render` 和 `blender init` 也可用 `--offline` 指定離線配音。這些選項只控制 SameButWow，使用 AI Agent 時仍需考慮該服務的連線與 token 用量。

## 專案結構

執行 `node bin/samebutwow.mjs --help` 查看完整指令，包含 `record`、`music`、`beats`、`layers`、`parallax` 和 `blender`。

- [SKILL.md](../SKILL.md) 說明共用規則，Agent 依需求載入 [references/](../references/) 內的個別工作流程。[bin/samebutwow.mjs](../bin/samebutwow.mjs) 是 CLI 入口。
- [engine/](../engine/) 負責專案驗證、排版、音訊、渲染與品管，另見[視覺風格](../engine/styles/)與 [Mode 1C 場景 API](../engine/mode1c/)。
- [scripts/](../scripts/) 包含環境設定、技能安裝、Mode 1A 渲染與參考影片分析。
- [examples/](../examples/) 提供可修改的輸入檔，[demo_modes/](../demo_modes/) 收錄成片與 Flow 範例。
- [test/](../test/) 收錄 `npm test` 測試套件，[CI](../.github/workflows/ci.yml) 分開執行快速測試與端對端測試。
