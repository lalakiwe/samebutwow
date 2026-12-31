// Complete 20-video social showcase catalog (EN + zh-TW) for /gallery/ and the homepage 2×3 Batch 1 strip.
// Batch 1 MP4/poster media live in GitHub Releases (not committed to Git history).
window.SHOWCASE_RELEASE_BASE = "https://github.com/lalakiwe/samebutwow/releases/download/showcase-batch1-media";
window.SHOWCASE_REPO_BASE = "https://github.com/lalakiwe/samebutwow/tree/main";

window.SHOWCASE_ITEMS = [
  {
    id: "01",
    slug: "01-anc-headphones",
    batch1: true,
    hasVideo: true,
    interactive: true,
    aspect: "9:16",
    duration: "15s",
    platform: { en: "TikTok / Reels", zh: "TikTok / Reels" },
    title: { en: "ANC Headphones — Subway Silence", zh: "降噪無線耳機・地鐵靜音對比" },
    engine: { en: "Mode 1C · scratchboard", zh: "Mode 1C · scratchboard" },
    hook: { en: "85 dB red wave snaps to calm blue line at 1.2s", zh: "紅色 85 dB 噪音波 1.2s 收成冷藍靜音線" },
    starter: {
      en: "Make a 15s vertical ad for ANC headphones. Snap a red 85 dB subway wave into a calm blue line in 1.2s, then show 40h battery and 15% off.",
      zh: "做一支 15 秒直式耳機廣告：開頭紅色 85 dB 噪音波 1.2 秒收成冷藍靜音線「1 秒關掉整節車廂」，再秀 40 小時續航與 85 折。"
    },
    revision: {
      en: "Keep the original, change 15% off to free shipping, and export a 4:5 IG post.",
      zh: "保留原版，把結尾折扣從 85 折改成早鳥免運，做成 4:5 IG 貼文版。"
    }
  },
  {
    id: "02",
    slug: "02-desk-lamp",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "9:16",
    duration: "18s",
    platform: { en: "Reels / Shorts", zh: "Reels / Shorts" },
    title: { en: "Magnetic Aluminum Desk Lamp", zh: "磁吸鋁合金極簡桌燈" },
    engine: { en: "Mode 1C · low-poly-3d", zh: "Mode 1C · low-poly-3d" },
    hook: { en: "Rotating arm snaps on, light warms 2700K→5000K", zh: "轉軸磁吸亮燈，色溫 2700K→5000K 滑動" },
    starter: {
      en: "Create an 18s vertical 3D showcase of a magnetic aluminum desk lamp snapping into place with warm-to-cool light.",
      zh: "做一支 18 秒直式磁吸鋁合金桌燈 3D 展示片：微距滑過轉軸與磁吸亮燈瞬間，再拉遠呈現光影。"
    },
    revision: {
      en: "Keep the camera timing, swap the desk background to dark studio gray, and export 16:9.",
      zh: "鏡頭節奏不變，桌面背景換成深灰棚拍，輸出 16:9 給官網。"
    }
  },
  {
    id: "03",
    slug: "03-sourdough-bakery",
    batch1: true,
    hasVideo: true,
    interactive: true,
    aspect: "4:5",
    duration: "20s",
    platform: { en: "IG Feed", zh: "IG Feed" },
    title: { en: "Artisan Sourdough Drop", zh: "手工酸種麵包坊・週末出爐" },
    engine: { en: "Mode 1C · pencil-watercolour", zh: "Mode 1C · pencil-watercolour" },
    hook: { en: "Golden boule cracks open with rising steam", zh: "金黃脆殼裂開、熱氣直冒「只烤 40 顆」" },
    starter: {
      en: "Draw a 20s 4:5 watercolor teaser opening on a steaming sourdough crust cracking open (\"Sat 08:00, 40 loaves only\"), then crumb texture.",
      zh: "畫一支 20 秒 4:5 水彩短片：第 0 秒從酸種麵包裂開冒熱氣切入「週六 08:00，只烤 40 顆」，接氣孔切片與店址。"
    },
    revision: {
      en: "Keep the artwork, change Saturday 08:00 to Sunday 09:00, and switch to storybook style.",
      zh: "保留插畫與配樂，出爐時間改週日 09:00，風格換成 storybook。"
    }
  },
  {
    id: "04",
    slug: "04-hand-cream",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "9:16",
    duration: "25s",
    platform: { en: "Xiaohongshu / Pinterest", zh: "小紅書 / Pinterest" },
    title: { en: "Vegan Hand Cream Ingredients", zh: "純素護手霜・成分透明拆解" },
    engine: { en: "Mode 1C · paper-craft", zh: "Mode 1C · paper-craft" },
    hook: { en: "12 chemical names crossed out, 3 botanicals left", zh: "劃掉 12 個化學名詞，只留 3 顆植物成分" },
    starter: {
      en: "Make a 25s vertical minimalist skincare breakdown crossing out complex chemicals first, then highlighting 3 plant ingredients.",
      zh: "做一支 25 秒直式極簡保養短片：開頭劃掉複雜化學名詞問「你擦的，看得懂幾項？」，再拆解 3 個植物成分。"
    },
    revision: {
      en: "Apply a winter forest-green palette while keeping every caption and duration identical.",
      zh: "套用冬季深綠配色，其餘文案與秒數全部維持不變。"
    }
  },
  {
    id: "05",
    slug: "05-cli-backup",
    batch1: true,
    hasVideo: true,
    interactive: false,
    aspect: "16:9",
    duration: "30s",
    platform: { en: "Product Hunt / X", zh: "Product Hunt / X" },
    title: { en: "CLI Encrypted DB Backup Launch", zh: "CLI 資料庫備份工具・終端機發表" },
    engine: { en: "Mode 1B · blueprint + brandKit", zh: "Mode 1B · blueprint + brandKit" },
    hook: { en: "ERROR: backup.sql (0 bytes) → 1-line CLI fix", zh: "backup.sql (0 bytes) 痛點直切綠字指令" },
    starter: {
      en: "Read this repo and make a 30s widescreen launch video opening with \"backup.sql: 0 bytes\", then a one-line encrypted backup CLI demo.",
      zh: "讀這個 repo，做一支 30 秒橫式發表片：前 1.5 秒用 backup.sql: 0 bytes 痛點開場，接著演示一行加密備份指令。"
    },
    revision: {
      en: "Keep the terminal demo, translate captions to Traditional Chinese, and point the CTA to Discord.",
      zh: "保留指令畫面，字幕換成繁體中文，結尾 CTA 改成加入 Discord。"
    }
  },
  {
    id: "06",
    slug: "06-saas-pricing",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "1:1",
    duration: "25s",
    platform: { en: "LinkedIn", zh: "LinkedIn" },
    title: { en: "SaaS Pricing Redesign Cards", zh: "SaaS 定價頁改版・方案對比卡片" },
    engine: { en: "Mode 1C · flat-vector", zh: "Mode 1C · flat-vector" },
    hook: { en: "\"Cut 15 cells, +38% paid\" → 3 bento cards", zh: "「刪掉 15 格，付費率 +38%」→ 3 張卡片" },
    starter: {
      en: "Make a 25s square LinkedIn product update comparing Free, Pro, and Team in 3 clean cards, opening with \"+38% conversion\".",
      zh: "做一支 25 秒方形 LinkedIn 更新片：開頭「刪掉 15 格，付費率 +38%」，用 3 張卡片對比 Free、Pro、Team。"
    },
    revision: {
      en: "Highlight Pro with a 20% annual discount and keep the runtime at 25 seconds.",
      zh: "把 Pro 方案改成年度 8 折高亮顯示，總長度維持 25 秒。"
    }
  },
  {
    id: "07",
    slug: "07-v2-benchmark",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "16:9",
    duration: "35s",
    platform: { en: "X / YouTube", zh: "X / YouTube" },
    title: { en: "OSS v2.0 Benchmark Reveal", zh: "開源函式庫 v2.0 效能跑分揭曉" },
    engine: { en: "Mode 1C · riso", zh: "Mode 1C · riso" },
    hook: { en: "Giant 3.20s slashed down to 0.18s (17×)", zh: "巨型數字 3.20s 狠砍成 0.18s（快 17 倍）" },
    starter: {
      en: "Create a 35s widescreen v2.0 release video slashing cold start from 3.20s to 0.18s, followed by animated memory bar charts.",
      zh: "做一支 35 秒橫式版本發佈片：開頭冷啟動數字從 3.20s 砍成 0.18s，再用動態長條圖比較記憶體下降幅度。"
    },
    revision: {
      en: "Swap bullet 3 to Windows ARM64 support and export a 20s cut for X.",
      zh: "第三項亮點改支援 Windows ARM64，另存一支 20 秒精簡版發 X。"
    }
  },
  {
    id: "08",
    slug: "08-api-error-tracker",
    batch1: false,
    hasVideo: true,
    interactive: false,
    aspect: "16:9",
    duration: "45s",
    platform: { en: "YouTube / LinkedIn", zh: "YouTube / LinkedIn" },
    title: { en: "API Error Tracker Walkthrough", zh: "API 錯誤追蹤面板・從告警到修 PR" },
    engine: { en: "Mode 1B · midnight", zh: "Mode 1B · midnight" },
    hook: { en: "03:14 AM · 500 ERROR straight to line 84", zh: "凌晨 03:14 500 告警直指第 84 行程式碼" },
    starter: {
      en: "Make a 45s widescreen B2B walkthrough starting at a 3:14 AM 500 alert and tracing line 84 to a one-click fix PR.",
      zh: "做一支 45 秒橫式 B2B 產品片：以凌晨 03:14 線上 500 告警切入，演示自動定位程式碼行數到一鍵開 PR。"
    },
    revision: {
      en: "Switch the English voiceover and captions to Traditional Chinese with identical cut timing.",
      zh: "把英文旁白與字幕改成繁體中文，畫面與切換時間點完全對齊。"
    }
  },
  {
    id: "09",
    slug: "09-round-windows",
    batch1: true,
    hasVideo: true,
    interactive: true,
    aspect: "9:16",
    duration: "35s",
    platform: { en: "YouTube Shorts", zh: "YouTube Shorts" },
    title: { en: "Why Airplane Windows Are Round", zh: "為什麼飛機窗戶是圓角的？" },
    engine: { en: "Mode 1C · cyanotype-blueprint", zh: "Mode 1C · cyanotype-blueprint" },
    hook: { en: "Square window corners crack red (3× stress)", zh: "方形機窗四角裂出紅紋「方窗曾撕裂飛機」" },
    starter: {
      en: "Make a 35s vertical blueprint explainer starting with red cracks bursting from a square airplane window corner, then curved stress flow.",
      zh: "做一支 35 秒直式工程藍圖解說片：開頭畫方形機窗四角裂開「方窗曾撕裂飛機」，再切換圓角如何分散壓力。"
    },
    revision: {
      en: "Keep the narration and timing, switch style from cyanotype-blueprint to crayon.",
      zh: "保留講解和秒數，畫風從 cyanotype-blueprint 換成 crayon 蠟筆風。"
    }
  },
  {
    id: "10",
    slug: "10-compound-interest",
    batch1: true,
    hasVideo: true,
    interactive: true,
    aspect: "4:5",
    duration: "40s",
    platform: { en: "IG Feed / Reels", zh: "IG Feed / Reels" },
    title: { en: "Compound Interest: 25 vs 35", zh: "複利效應：25 歲 vs 35 歲投資" },
    engine: { en: "Mode 1C · newsprint-halftone", zh: "Mode 1C · newsprint-halftone" },
    hook: { en: "Dual curves race open a +$380K GAP badge", zh: "兩條曲線賽跑拉開 +$380K 紅框差距" },
    starter: {
      en: "Make a 40s 4:5 finance explainer racing two compound-interest curves (start at 25 vs 35, $300/mo) opening on a +$380K gap.",
      zh: "做一支 40 秒 4:5 理財短片：開頭兩條複利曲線直接拉開 38 萬美元差距，對比 25 歲與 35 歲每月存 300 美元。"
    },
    revision: {
      en: "Convert USD $300/mo to TWD 10,000/mo and add Traditional Chinese narration.",
      zh: "幣別改新台幣每月 1 萬元，並加上繁體中文旁白。"
    }
  },
  {
    id: "11",
    slug: "11-sleep-cycles",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "9:16",
    duration: "45s",
    platform: { en: "TikTok / Shorts", zh: "TikTok / Shorts" },
    title: { en: "90-Minute Sleep Cycles", zh: "睡眠週期 90 分鐘・為何越睡越累" },
    engine: { en: "Mode 1C · ink-line-wash", zh: "Mode 1C · ink-line-wash" },
    hook: { en: "07:30 alarm (8hr) shows red 12% battery", zh: "睡滿 8 小時卻亮紅電 12%「醒錯時間」" },
    starter: {
      en: "Draw a 45s vertical ink-wash explainer opening on an 8-hour alarm with 12% battery, then chart the 90-minute sleep cycle wave.",
      zh: "畫一支 45 秒直式淡彩鋼筆動畫：睡滿 8 小時卻剩 12% 電量「不是沒睡飽，是醒錯時間」，再用波浪圖解說 90 分鐘週期。"
    },
    revision: {
      en: "Change the ending to a 6h / 7.5h / 9h wake-up table and keep everything else.",
      zh: "結尾改成 6hr / 7.5hr / 9hr 鬧鐘對照表，其餘不變。"
    }
  },
  {
    id: "12",
    slug: "12-dns-50ms",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "16:9",
    duration: "60s",
    platform: { en: "YouTube", zh: "YouTube" },
    title: { en: "DNS Lookup in 50ms", zh: "DNS 解析：按下 Enter 後 50ms" },
    engine: { en: "Mode 1C · cyanotype-blueprint", zh: "Mode 1C · cyanotype-blueprint" },
    hook: { en: "00→50ms stopwatch across 4 servers", zh: "50ms 倒數封包飛越四節點「繞地球半圈」" },
    starter: {
      en: "Make a 60s widescreen tech explainer racing a 50ms timer across cache, recursive, root, and authoritative DNS servers.",
      zh: "做一支 60 秒橫式科技解說片：開頭啟動 50ms 計時器「50ms 繞地球半圈」，拆解 DNS 四層查詢流程。"
    },
    revision: {
      en: "Condense the 60s explainer into a 30s vertical Shorts cut keeping all 4 diagrams.",
      zh: "把 60 秒濃縮成 30 秒直式 Shorts，保留這 4 張核心圖解。"
    }
  },
  {
    id: "13",
    slug: "13-podcast-quote",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "9:16",
    duration: "30s",
    platform: { en: "Reels / Shorts", zh: "Reels / Shorts" },
    title: { en: "Podcast Highlight Card", zh: "Podcast 單集精華・金句動效卡" },
    engine: { en: "Mode 1C · flat-vector", zh: "Mode 1C · flat-vector" },
    hook: { en: "Bold quote + live waveform right on frame 0", zh: "跳過片頭，第 0 秒直爆金句與跳動聲紋" },
    starter: {
      en: "Make a 30s vertical podcast teaser jumping straight to the hottest quote with an animated waveform and synced captions.",
      zh: "做一支 30 秒直式 Podcast 預告片：不要片頭，第 0 秒直接爆金句配跳動聲紋與大字幕，結尾放 EP.42 資訊。"
    },
    revision: {
      en: "Swap in EP.43's transcript and title while reusing layout, palette, and music.",
      zh: "換成 EP.43 逐字稿與標題，版型、配色與配樂全部沿用。"
    }
  },
  {
    id: "14",
    slug: "14-hackathon-countdown",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "4:5",
    duration: "20s",
    platform: { en: "IG Feed", zh: "IG Feed" },
    title: { en: "Hackathon Seat Countdown", zh: "線下黑客松・倒數報名預告" },
    engine: { en: "Mode 1C · mid-century-gouache", zh: "Mode 1C · mid-century-gouache" },
    hook: { en: "Flip counter drops 15 → 12 seats left", zh: "翻頁計數器 15 → 12「只剩 12 席」" },
    starter: {
      en: "Make a 20s 4:5 event promo opening on a flip counter dropping from 15 to 12 seats, followed by 3 speaker highlights.",
      zh: "做一支 20 秒 4:5 活動預告：開頭翻頁數字掉到 12「AI 創作黑客松・剩 12 席」，快節奏帶過 3 位講者主題。"
    },
    revision: {
      en: "Update seats remaining to \"Last 3 spots\" and re-export in seconds.",
      zh: "把剩餘名額改成「最後 3 席」，日期不變，快速重出新版。"
    }
  },
  {
    id: "15",
    slug: "15-build-in-public",
    batch1: false,
    hasVideo: true,
    interactive: false,
    aspect: "16:9",
    duration: "30s",
    platform: { en: "X / LinkedIn", zh: "X / LinkedIn" },
    title: { en: "Build-in-Public Weekly Log", zh: "獨立開發者每週進度回顧" },
    engine: { en: "Mode 1B · midnight", zh: "Mode 1B · midnight" },
    hook: { en: "Dashboard flashes 0 → 420 stars ($0 ads)", zh: "真實儀表板 0 → 420 stars（廣告費 $0）" },
    starter: {
      en: "Make a 30s widescreen weekly progress update opening with a growth card (\"$0 ad spend, week 4 real metrics\") and 3 shipped features.",
      zh: "做一支 30 秒橫式每週進度片：開頭亮出成長看板「廣告費 $0，第 4 週真實數據」，列 3 個上線功能與下週目標。"
    },
    revision: {
      en: "Update next week's numbers and 3 bullets using the exact same project folder.",
      zh: "下週只改數字和 3 個功能標題，沿用同一份專案快速出片。"
    }
  },
  {
    id: "16",
    slug: "16-squat-form",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "9:16",
    duration: "25s",
    platform: { en: "TikTok / Reels", zh: "TikTok / Reels" },
    title: { en: "Squat Form 3-Second Fix", zh: "健身動作修正：深蹲膝蓋內扣" },
    engine: { en: "Mode 1C · flat-vector", zh: "Mode 1C · flat-vector" },
    hook: { en: "Red X vs Green Check split-screen knee angle", zh: "左右紅綠分屏對比「膝蓋痛？就這 1 角度」" },
    starter: {
      en: "Make a 25s vertical 2D vector form check splitting knee cave (red X) vs aligned knee (green check) with motion arrows.",
      zh: "做一支 25 秒直式 2D 向量動作修正片：開頭左右紅綠分屏「膝蓋痛？90% 是這 1 個角度」，用箭頭標出修正要點。"
    },
    revision: {
      en: "Switch the coaching focus to core bracing and bar path, reusing the same 2D rig.",
      zh: "把重點換成核心繃緊與重心位置，保留原 2D 骨架圖。"
    }
  },
  {
    id: "17",
    slug: "17-kyoto-parallax",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "9:16",
    duration: "20s",
    platform: { en: "IG Reels", zh: "IG Reels" },
    title: { en: "Kyoto Rainy Alley Parallax", zh: "京都雨夜巷弄・SVG 多層視差" },
    engine: { en: "Mode 1C · woodcut-ukiyo-e", zh: "Mode 1C · woodcut-ukiyo-e" },
    hook: { en: "Layered lanterns & rain drift on frame 0", zh: "燈籠與雨絲分層浮動「0 秒錄影」" },
    starter: {
      en: "Make a 20s vertical ukiyo-e layered parallax scene of a rainy Kyoto lantern alley with falling rain and a slow push-in.",
      zh: "做一支 20 秒直式浮世繪風京都雨夜視差短片：開頭燈籠與雨絲分層浮動「0 秒錄影，全靠分層插畫」。"
    },
    revision: {
      en: "Shorten each beat to 3.5s, shift to morning sunlight palette, and export 14s.",
      zh: "每幕縮短成 3.5 秒、換成清晨陽光色調，輸出 14 秒版。"
    }
  },
  {
    id: "18",
    slug: "18-tomato-egg-noodles",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "4:5",
    duration: "30s",
    platform: { en: "TikTok / IG Feed", zh: "TikTok / IG Feed" },
    title: { en: "10-Min Tomato Egg Noodles", zh: "三步驟 10 分鐘番茄蛋麵" },
    engine: { en: "Mode 1C · storybook", zh: "Mode 1C · storybook" },
    hook: { en: "Steaming finished bowl + 10:00 timer first", zh: "冒熱氣成品特寫＋10:00「比外送還快」" },
    starter: {
      en: "Draw a 30s 4:5 storybook recipe opening with the steaming finished bowl (\"10-minute one-pot meal\"), then 3 timed steps.",
      zh: "用繪本風畫一支 30 秒 4:5 食譜短片：開頭直接給熱騰騰成品特寫「比外送快：10 分鐘一鍋到底」，再分三步驟顯示火候。"
    },
    revision: {
      en: "Scale ingredients from 1 serving to 2 servings and add bilingual captions.",
      zh: "把食材份量從 1 人份改 2 人份，並加英文雙語字幕。"
    }
  },
  {
    id: "19",
    slug: "19-paper-lighthouse",
    batch1: false,
    hasVideo: true,
    interactive: true,
    aspect: "16:9",
    duration: "60s",
    platform: { en: "YouTube", zh: "YouTube" },
    title: { en: "Paper-Craft Lighthouse Story", zh: "紙雕燈塔與星座・睡前微故事" },
    engine: { en: "Mode 1C · paper-craft", zh: "Mode 1C · paper-craft" },
    hook: { en: "Golden sky dims over 0.4s to one warm beacon", zh: "滿天金星 0.4s 熄滅剩燈塔「今晚星星熄了」" },
    starter: {
      en: "Make a 60s widescreen paper-craft bedtime story opening on stars dimming to one warm lighthouse, following a fox in a paper boat.",
      zh: "做一支 60 秒橫式紙雕微故事：開頭滿天金星在 0.4 秒逐顆熄滅剩暖黃燈塔「今晚，星星全熄了」，接小狐狸尋燈 4 幕故事。"
    },
    revision: {
      en: "Keep all illustrations and music, cut a 20s vertical teaser for Shorts.",
      zh: "保留全部插畫與配樂，剪出一支 20 秒直式預告片放到 Shorts。"
    }
  },
  {
    id: "20",
    slug: "20-four-styles",
    batch1: true,
    hasVideo: true,
    interactive: true,
    aspect: "16:9",
    duration: "50s",
    platform: { en: "YouTube / X", zh: "YouTube / X" },
    title: { en: "Same Script × 4 Distinct Styles", zh: "同一個 Brief × 4 種風格實證" },
    engine: { en: "Mode 1C · 4× style-gallery + concat", zh: "Mode 1C · 4× style-gallery + concat" },
    hook: { en: "0.5s × 4 rapid flash across 4 art styles", zh: "0.5s×4 快閃孔版、藍圖、水彩與黑板四畫風" },
    starter: {
      en: "Render one minimalist mechanical keyboard script across riso, cyanotype-blueprint, pencil-watercolour, and chalkboard, stitched with a 0.5s×4 flash hook.",
      zh: "用同一份機械鍵盤腳本，以孔版、藍圖、水彩、黑板四風格本機渲染，拼成 50 秒橫式片（前 2 秒 0.5s×4 快閃開場）。"
    },
    revision: {
      en: "Keep only blueprint and watercolor segments and export a 20s vertical Reels cut.",
      zh: "只保留藍圖和水彩兩段，做成 20 秒直式對比短片發 Reels。"
    }
  }
];
