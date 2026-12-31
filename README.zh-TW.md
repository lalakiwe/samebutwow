# SameButWow（繁體中文說明）

> **語言切換**：[English](README.md) | **繁體中文 (Traditional Chinese)**

[![CI](https://github.com/lalakiwe/samebutwow/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/lalakiwe/samebutwow/actions/workflows/ci.yml) [![Apache 2.0](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE) [![GitHub Release](https://img.shields.io/github/v/release/lalakiwe/samebutwow)](https://github.com/lalakiwe/samebutwow/releases/latest) · [版本紀錄](CHANGELOG.md)

**本機渲染與自動品管，不消耗 LLM token。**

想換文案、縮短片尾或改成直式？只要告訴 AI Agent 要改什麼。Agent 會使用 token 修改專案，接著由 SameButWow 在你的電腦上輸出 MP4 並檢查成片。沿用現有素材，就能多做幾個版本，無需再花影片生成點數。

[造訪官網](https://samebutwow-site.samebutwow.workers.dev/?lang=zh)，體驗互動示範並試用範例提示詞。

**需要生成新素材？** Agensi 上的 Studio Pro 讓你先確認費用估算和關鍵圖，再生成影片片段、旁白與配樂。工具費另計，最後用剪輯軟體組裝成 MP4。[看 18 秒實測示範](https://samebutwow-site.samebutwow.workers.dev/?lang=zh#studio-pro-demo) · [前往 Agensi 查看 Studio Pro](https://www.agensi.io/skills/samebutwow-studio-pro)

[![專注計時器示範，依序呈現主標、三個步驟與行動按鈕](demo_modes/focus.gif)](demo_modes/focus.mp4?raw=true)

[下載 8 秒 MP4](demo_modes/focus.mp4?raw=true) · [八種範例](#examples) · [安裝](#install) · [進階指南與舊版名稱對照](docs/advanced.zh-TW.md)

## 一句話，把 8 秒廣告改成 Shorts

> 原本的橫式廣告留著，再做一支直式 Shorts。三幕的秒數都不變，只把片尾按鈕從「Pick one task」改成「Start 25 minutes」。輸出 MP4，幫我檢查成片。

對照[橫式原版](demo_modes/focus.mp4?raw=true)和[直式改版](demo_modes/focus-short.mp4?raw=true)，可以看到版面隨畫幅調整，三幕仍是 2.5、3.5、2 秒。[查看 12 張畫面](demo_modes/focus-short-sheet.jpg) · [跟著範例請 Agent 改版](#motion-graphics)

**哪些步驟會收費？** Agent 理解需求、修改專案和操作工具會用到 LLM token。這支廣告的本機渲染與自動品管則用了 **0 個 LLM token，也沒有呼叫影片生成 API**。

### 如果要做六版廣告，能省多少？

假設要測試三種按鈕文案，每種都要橫式和直式。已有一版，還要做 **3 × 2 − 1 = 5 版**。假設原本每多做一版都要付費生成一次，每次 US$2。

| 完成其餘五版的方式 | 新增付費生成次數 | 新增影片生成費 |
|---|---:|---:|
| 每版重新生成 | 5 | US$10 |
| 沿用 SameButWow 專案，在本機渲染 | 0 | US$0 |

**這個情境可省 US$10。** US$2 是試算單價。請用自己能省下的付費生成次數乘以實際單價。若原本就能免費改版，這筆差額為零。

試算只計影片生成費。本機運算、AI 助理、付費配音或新素材仍可能有成本。若需要全新鏡頭，SameButWow 可準備逐鏡提示詞與首尾幀，交給 [Google Flow](https://flow.google.com/) 生成時仍可能消耗點數。

## 除了省錢，還能保留什麼？

| 製作時的需求 | SameButWow 提供的做法 |
|---|---|
| 產品功能要有依據 | 讓助理從程式碼、README 或規格文件核對賣點，再從參考片分析剪接節奏。 |
| 保留原檔版本化（Keep-Original Versioning） | 專案資料夾（`video.json`、`scenes.json`、`beats.json`、`scene.js`）就是可編輯的時間軸；改版另存新檔，已確認的 MP4 原封不動。[版本化與 Prompt 圖庫](docs/prompt-gallery.md) |
| 上架前知道哪裡要檢查 | `samebutwow check` 檢測黑畫面、畫面凍結和影音長度差異，並可輸出總覽圖供人工檢查排版。 |

## 零金鑰能力階梯

不用任何 API 金鑰能做到什麼？哪些功能才需要連網或付費？

| 層級 | 需要什麼 | 能做什麼 | 費用 |
|---|---|---|---|
| **0 · 完全離線** | 本機 Node.js 20+、FFmpeg、Chrome（`--offline` 或 `--no-tts`） | 照片短片、動態圖文、程式繪圖、靜音／本機輸出、QC 檢查、讀 repo、分析本機參考片 | **US$0**（免金鑰、免連網） |
| **1 · 零金鑰線上配音** | 預設 `render` / `tts`（免金鑰） | 多加 `edge-tts` 神經語音旁白（會送文字給 Microsoft）與選用 Google Fonts | **US$0**（免金鑰，會連網） |
| **2 · 選用本機擴充** | 一次性安裝模型或軟體 | 本機 `piper` 語音（約 110 MB）、Blender 3D（`Mode 1D`）、macOS Vision 去背 | **US$0**（本機執行） |
| **3 · 選用付費／雲端生成** | 自備 Flow 點數或 Agensi 帳號 | 第三方影片、生圖、旁白、配樂生成（[Studio Pro](https://www.agensi.io/skills/samebutwow-studio-pro) 串接 4 種工具） | **付費**（依平台計費） |

## 第一次用，先試這一句

> 用 SameButWow 做一支 8 秒的專注計時器廣告，先講好處，再列三個步驟，最後用按鈕邀請觀眾開始。繁中、無聲，直接輸出 MP4。

[安裝技能](#agent)後，把這句貼給 Agent。請保留專案和 MP4，之後就能接著請 Agent 改版。

1. **素材**　說出想法、提供產品專案或附上參考影片，三者可以混用。
2. **影片**　說明想看到的畫面，或指定只要 Flow 提示詞。SameButWow 會選擇做法。
3. **風格**　可指定水彩、工程藍圖或極簡風。省略時會參考影片、品牌或預設樣式。

例如「讀取這個專案，照我附的短片節奏做一支 30 秒極簡風發表影片」。SameButWow 會從專案確認產品功能，從短片分析剪接節奏，再用動態圖文呈現。

<a id="examples"></a>

## 依使用情境找範例

先依想完成的影片類型挑選，或直接瀏覽下方的八種工作流程：

| 想做的影片類型 | 範例與原始檔 | 對應流程 |
|---|---|---|
| **產品發表與品牌宣傳** | [Brand Kit 品牌套版範例](examples/brand-kit/) · [專注計時器](#motion-graphics) | 動態圖文 + `brand.json` |
| **換比例與節奏改版** | [Focus 橫式 → 直式](#motion-graphics) · [Night Mail 8 秒節奏改版](examples/night-mail/) | 保留原檔版本化 |
| **知識解說與視覺短文** | [日出手沖咖啡](#creative-animation) · [月相變化](website/public/demos/moon/) | 創意動畫 |
| **3D 商品展示** | [Solstice 橘釉咖啡杯](#blender-3d) | Blender 3D |
| **多風格反模板實證** | [同一份輸入 × 3 種截然不同風格](examples/anti-template/)（`riso`、`cyanotype-blueprint`、`pencil-watercolour`） | 創意動畫（`style-gallery`） |
| **照片短片與角色故事** | [柴犬逛夜市](#slideshow) · [Google Flow 提示詞包](#text-to-video) | 照片短片與 Flow 提示詞 |

### 八種工作流程

| 本機渲染 MP4 | 準備 Google Flow 提示詞 |
|---|---|
| [照片短片](#slideshow) · 讓照片動起來 | [文字生影片](#text-to-video) · 描述動作 |
| [動態圖文](#motion-graphics) · 排版、圖示與按鈕 | [指定首幀](#image-to-video) · 控制起始畫面 |
| [創意動畫](#creative-animation) · 逐格繪製插畫 | [指定首尾幀](#frames-to-video) · 控制起點與終點 |
| [立體展示](#blender-3d) · 移動攝影機拍模型 | [批次分鏡](#storyboard-batch) · 先試一鏡再批次製作 |

<a id="install"></a>

## 安裝 SameButWow

[Windows 安裝步驟](docs/advanced.zh-TW.md#windows) · [依模式查看系統需求](docs/advanced.zh-TW.md#requirements-by-mode)

**從舊套件 v1.1.0 移轉？** SameButWow 從 v1.0.0 重新編號。 請先更新 Git 遠端網址，執行 `npm ci` 並重新安裝 Agent 技能。舊腳本請改用 `node bin/samebutwow.mjs` 和 `SAMEBUTWOW_` 環境變數前綴。自訂動畫請把繪圖物件指定給 `SAMEBUTWOW_SCENE`。以下指令適用於新版原始碼。[完整升級說明](CHANGELOG.md#samebutwow-migration)

### 一鍵安裝（推薦）

只要有 Node.js 20 以上版本，就能自動偵測已安裝的 Agent（`claude`、`codex`、`cursor`、`windsurf`、`gemini`），先預覽安裝路徑、複製技能與 CLI，最後執行 `doctor` 檢查環境（支援 macOS、Linux、Windows；不會靜默覆蓋，更新請加 `--force`）：

```bash
npx --yes github:lalakiwe/samebutwow setup --dry-run
npx --yes github:lalakiwe/samebutwow setup
```

### 手動 clone 安裝（macOS 與 Linux）

先安裝 Git、Node.js 20 以上版本（含 npm）、FFmpeg（含 ffprobe 與 libx264）和 Google Chrome。這個範例不需要 API 金鑰、語音服務或自備素材。

```bash
git clone https://github.com/lalakiwe/samebutwow.git
cd samebutwow
npm ci
node bin/samebutwow.mjs --version
node bin/samebutwow.mjs doctor
```

<a id="agent"></a>

### 連接你的 Agent

在專案根目錄執行，可選 `claude`、`codex`、`cursor`、`windsurf`、`gemini`，多選用逗號分隔。第一行先預覽路徑，第二行會覆寫目標技能目錄內的檔案並安裝 npm 套件。

```bash
bash scripts/install_agents.sh --agents codex --dry-run
bash scripts/install_agents.sh --agents codex
node ~/.codex/skills/samebutwow/bin/samebutwow.mjs --version
```

請確認專案目錄和技能目錄的 `--version` 都顯示 `1.0.0`。若版本不同，請從更新後的專案目錄重新執行安裝程式。

安裝完成後，在 Agent 中開啟這個專案，試試[計時器廣告範例](#motion-graphics)。

<details>
<summary>選用：在終端機驗證範例</summary>

```bash
node bin/samebutwow.mjs render examples/focus --no-tts
node bin/samebutwow.mjs check examples/focus/out/final.mp4 --silent-ok
open examples/focus/out/final.mp4      # macOS
# xdg-open examples/focus/out/final.mp4  # Linux
```

應會看到 1080p、24 fps 的無聲影片，品管結果為 `PASS`。

</details>

## 本機影片

把引文貼給 Agent 就能開始。若想自行驗證，可展開指令，在專案根目錄執行。請使用新的輸出資料夾，避免覆寫舊作品。

<a id="slideshow"></a>

### 照片短片 · 柴犬逛夜市

[![柴犬逛夜市](demo_modes/walk.jpg)](demo_modes/walk.mp4?raw=true)

> 用 SameButWow 照片短片範例裡的前三張夜市插畫做一支直式無聲短片，每張兩秒，鏡頭緩慢推拉。

<details>
<summary>選用：本機渲染指令</summary>

```bash
mkdir walk
cp demo_modes/cloud_assets/plates/plate_01a_hd.jpg walk/p01.jpg
cp demo_modes/cloud_assets/plates/plate_02a_hd.jpg walk/p02.jpg
cp demo_modes/cloud_assets/plates/plate_03a_hd.jpg walk/p03.jpg
bash scripts/render_ffmpeg.sh walk 9:16 2
```

</details>

[下載 MP4](demo_modes/walk.mp4?raw=true) · 成片在 `walk/final.mp4`，全長六秒。下載版縮至 540 像素寬。替換三張 JPG 就能換故事。

<a id="motion-graphics"></a>

### 動態圖文 · 專注計時器

[![專注計時器](demo_modes/focus.jpg)](demo_modes/focus.mp4?raw=true)

**1 · 開新專案** *（全新執行的畫面可能與範例成片略有不同）*

> 幫我做一支 8 秒橫式無聲的專注計時器 App 宣傳影片，保留英文按鈕文案「Pick one task」。

**2 · 改版現有專案** *（在同一個對話中接著第 1 步送出）*

> 保留原版，另做一支節奏相同的直式版本。只把按鈕改成「Start 25 minutes」，其他英文文案維持不變。

[原版 MP4](demo_modes/focus.mp4?raw=true) · [改版 MP4](demo_modes/focus-short.mp4?raw=true) · [重現隨附原版專案](examples/focus/) · [終端機改版步驟](docs/advanced.zh-TW.md#focus-revision)

<details>
<summary>在本機重現與範例完全相同的 Focus 原片</summary>

```bash
node bin/samebutwow.mjs render examples/focus --no-tts
```

</details>

<a id="creative-animation"></a>

### 創意動畫 · 日出手沖咖啡

[![日出手沖咖啡](demo_modes/coffee.jpg)](demo_modes/coffee.mp4?raw=true)

> 用 SameButWow 畫一支直式手沖咖啡動畫。晨光裡，咖啡豆落入手搖磨豆機，細口壺繞圈注水，最後讓冒著熱氣的笑臉杯眨眨眼。用復古孔版印刷風，搭配英文字幕和配樂，不加旁白，直接渲染。

<details>
<summary>選用：本機渲染指令</summary>

```bash
node bin/samebutwow.mjs style-gallery --render --from-spec examples/coffee.json --scene examples/coffee.js --style riso --aspect 9:16 --out coffee --no-tts
```

</details>

[下載 MP4](demo_modes/coffee.mp4?raw=true) · [插畫原始碼](examples/coffee.js) · 在 `coffee/index.html` 拖曳時間軸，或播放 `coffee/out/final.mp4`。

<a id="blender-3d"></a>

### 立體展示 · Solstice 橘釉咖啡杯

[![Solstice 橘釉咖啡杯](demo_modes/mug.jpg)](demo_modes/mug.mp4?raw=true)

**開新專案** *（全新執行的畫面可能與範例成片略有不同）*

> 幫我做一支 8 秒的橘色陶瓷咖啡杯商品影片。先特寫金色杯緣，再從上方拍拉花，最後拉遠，帶出整組杯盤。做成橫式。

<details>
<summary>重現與範例完全相同的 Solstice 專案（需安裝 Blender 與 Python 3）</summary>

```bash
node bin/samebutwow.mjs blender init mug --from-spec examples/mug/beats.json --size 16:9 --fps 24 --no-tts
python3 examples/mug/customize.py mug
node bin/samebutwow.mjs blender render mug --draft --no-captions
node bin/samebutwow.mjs blender render mug --final --eevee --samples 32 --no-captions
```

</details>

[下載 MP4](demo_modes/mug.mp4?raw=true) · [獨立 Solstice 範例專案](examples/mug/) · 需安裝 Blender 與 Python 3。[模型腳本](examples/mug/solstice.py)會把預設球體換成陶杯。查看 `mug/out/final.mp4` 和 `mug/out/final_qc.json`。

## Google Flow 提示詞包

同一隻柴犬、同一座夜市，差別在於你想控制哪些畫面。下方展示的是提示詞與素材，尚未生成雲端影片。下載專案後可在瀏覽器開啟 HTML 複製提示詞，首幀與尾幀可直接使用[隨附插畫](demo_modes/cloud_assets/plates/)。到 [Flow](https://flow.google.com/) 生成影片可能消耗點數。

<a id="text-to-video"></a>

### 文字生影片 · 純文字起步

> 用 SameButWow 寫五段直式 Flow 影片提示詞。紅柴犬 Haru 戴鼠尾草綠領巾逛台灣夜市，水彩風、無字，不提供圖片。

先用 `v01` 試拍燈籠下推近 Haru 的鏡頭，再依序使用到 `v05`。

[預覽](demo_modes/mode_2_preview.jpg) · [完整 HTML 提示詞](demo_modes/mode_2_showcase.html)

<a id="image-to-video"></a>

### 指定首幀 · 固定第一張畫面

> 用 SameButWow 替五張 Haru 逛夜市的水彩圖各寫一段直式 Flow 提示詞。第一鏡從巷口圖開始，讓柴犬抬起前腳打招呼。

把[巷口圖](demo_modes/cloud_assets/plates/plate_01a_hd.jpg)設為首幀 `p01`，搭配 `v01`。其餘四組依相同方式操作。

[預覽](demo_modes/mode_3_preview.jpg) · [完整 HTML 提示詞](demo_modes/mode_3_showcase.html)

<a id="frames-to-video"></a>

### 指定首尾幀 · 指定起點和終點

> 用 SameButWow 規劃 Haru 逛夜市的五個直式 Flow 鏡頭。每鏡固定開頭和結尾兩張圖，描述中間運鏡。

將[起始圖](demo_modes/cloud_assets/plates/plate_01a_hd.jpg)和[結束圖](demo_modes/cloud_assets/plates/plate_01b_hd.jpg)設為 `p01-1`、`p01-2`，再貼上 `v01`。五鏡共十張圖。

[預覽](demo_modes/mode_4_preview.jpg) · [完整 HTML 提示詞](demo_modes/mode_4_showcase.html)

<a id="storyboard-batch"></a>

### 批次分鏡 · 九格分鏡先試一鏡

> 用 SameButWow 把 Haru 逛夜市的九宮格拆成九個直式鏡頭，準備 Gemini Agent 指令，第一鏡試做後停下來讓我確認。

附上[九宮格](demo_modes/cloud_assets/storyboard_grid.jpg)。確認 `Shot_01` 的領巾顏色與構圖，再核准 `Shot_02` 到 `Shot_09`。

[預覽](demo_modes/mode_5_preview.jpg) · [完整 HTML 提示詞](demo_modes/mode_5_showcase.html)

## 只需要前期素材？

| 需求 | 提示詞 | 預期產出 |
|---|---|---|
| 角色三視圖 | 用 SameButWow 寫出紅狐小皮的三視圖提示詞，白耳尖、綠圍巾，背景用中性色。 | 正面、側面、背面三組提示詞，都保留相同毛色與圍巾。 |
| 素材命名 | 用 SameButWow 幫指定首尾幀的兩個鏡頭命名，每鏡有首幀、尾幀與影片，只列檔名。 | 第一鏡為 `p01-1.png`、`p01-2.png`、`v01.mp4`，第二鏡改用 `02`。 |

## 哪些功能會連網？

本機渲染預設使用 `edge-tts`，會把旁白文字送到 Microsoft。專案若指定 Google Fonts，也可能下載字型。需要離線渲染時，請 Agent 使用 `samebutwow render --offline`，搭配本機語音或加上 `--no-tts` 製作無聲版。

安裝環境和語音時會下載套件與模型。`capture` 和 `record` 會開啟指定網站。提供參考影片網址時，`yt-dlp` 會下載影片與字幕，改用本機檔案即可省去這一步。[詳細連網說明](docs/advanced.zh-TW.md#network-use) · [隱私權說明](PRIVACY.md) · [安全政策](SECURITY.md)

[進階安裝、平台需求、CLI 用法與舊版名稱對照](docs/advanced.zh-TW.md) · [SKILL.md](SKILL.md)

## 專案資源

[隱私權說明](PRIVACY.md) · [安全政策](SECURITY.md) · [版本紀錄](CHANGELOG.md) · [貢獻指南](CONTRIBUTING.md) · [所有示範檔](demo_modes/) · [專案結構與 CLI](docs/advanced.zh-TW.md#專案結構)

[SKILL.md](SKILL.md) 會依需求選用[工作流程指南](references/)。例如，改計時器的按鈕文字只需讀取[動態圖文](references/motion-graphics.md)，把照片做成短片只需讀取[照片短片](references/slideshow.md)。
