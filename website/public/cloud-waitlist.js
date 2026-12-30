// SEC-12 Cloud Beta waitlist. Wired to Google Sheet Apps Script Web App (`apps-script` adapter).
const CLOUD_WAITLIST_CONFIG = {
  enabled: true,         // true shows the block to every visitor.
  adapter: 'apps-script', // 'json-cors' | 'apps-script' | 'google-forms'
  endpoint: 'https://script.google.com/macros/s/AKfycbxJcXozX9yCve1_bQRvnoejvLp8k4jN_NrUdoRshJQN8l9jBb1mhtDdf-Myhfwlg_rqzw/exec',
  fieldMap: {},          // 'google-forms' only, e.g. {email: 'entry.123', use_case: 'entry.456'}
  extraFields: {},       // Sent with every sign-up, e.g. {access_key: '…'} for Web3Forms.
  freeTrialExports: 3,
  minCountToShow: 10,    // Hide low cold-start counts (<10) until demand picks up.
  decisionDate: '2027-01-31', // Shown as the date the build decision is promised by. Update it or switch the block off once it passes.
  source: 'samebutwow-site#cloud-beta',
  timeoutMs: 15000,
};

// The ids are what the backend stores. Every use case but the last is a candidate for the first
// pipeline to build, so keep the ids stable. 'other' keeps a visitor who fits none of them out of those counts.
const CLOUD_WAITLIST_USE_CASES = [
  'studio-pro-assembly',
  'aspect-language-revisions',
  'product-launch-explainer',
  'interactive-3d-how-it-works',
  'story-motion-comic',
  'product-social-ads',
  'other',
];
// 'unsure' is an answer, but not a choice of paid model.
const CLOUD_WAITLIST_BILLING = ['credits', 'monthly', 'team-batch', 'unsure'];
// Longest free-text answer kept from a visitor who chose 'other'.
const CLOUD_WAITLIST_OTHER_MAX = 120;
const CLOUD_WAITLIST_LOOPBACK = ['127.0.0.1', 'localhost', '[::1]'];

function cloudWaitlistCopy(lang, config = CLOUD_WAITLIST_CONFIG) {
  const n = Math.max(1, Math.round(Number(config.freeTrialExports)) || 3);
  const [year, month, day] = String(config.decisionDate).split('-').map(Number);
  const by = lang === 'zh-Hant'
    ? `${year} 年 ${month} 月 ${day} 日`
    : new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'});
  const revisions = n - 1;
  if (lang === 'zh-Hant') return {
    kicker: ['Cloud Beta 候補', '尚未開發'],
    title: ['該不該做雲端版？', '不裝環境、不開剪輯軟體，', '直接拿到 MP4 成片。'],
    lead: `雲端版會把你的一句話，在我們的伺服器上做成檢查過的 MP4 成片。這項服務還沒開發，我們會收集需求到 ${by}，所以每一筆登記都算一票。`,
    points: [
      ['開新片、改版都只要一句話', '「幫我做一支 8 秒橫式的專注計時器 App 宣傳影片。」接著：「再做一支節奏相同的直式版本。」'],
      [`若決定開發，邀請附 ${n} 次免費輸出`, revisions ? `1 次初版＋${revisions} 次改版` : '1 次初版'],
    ],
    fine: '雲端版不需要先買 Studio Pro。免費輸出只涵蓋雲端輸出與改版。價格還沒定，但每次雲端輸出的收費，會比大廠 AI 影片工具生成一支影片便宜。專案若用到第三方 AI 影片生成模型，費用另計。',
    now: ['馬上要用素材？', 'Studio Pro（US$11.99）現在就能買\u00a0↑'],
    jump: ['不想自己剪輯組裝？', '幫雲端版投一票', '（尚未開發）↓'],
    formName: 'Cloud Beta 候補名單',
    preview: '預覽模式 · 表單尚未連上後端',
    email: 'Email',
    emailHint: 'SameButWow 只會用這個 Email 寄 Cloud Beta 的消息，不會賣給第三方。',
    who: '我們是誰、怎麼聯絡\u00a0↓',
    useCase: '你最想先用雲端做哪一類影片？',
    choose: '請選擇…',
    other: '想做哪一類影片？',
    otherHint: '（選填）',
    otherLeft: left => left ? `還可以輸入 ${left} 個字` : `已達 ${CLOUD_WAITLIST_OTHER_MAX} 字上限。`,
    useCases: {
      'studio-pro-assembly': 'Studio Pro 素材轉 MP4',
      'aspect-language-revisions': '影片改比例、出多語言',
      'product-launch-explainer': 'SaaS／產品上市解說',
      'interactive-3d-how-it-works': '互動 3D／運作原理解說',
      'story-motion-comic': '插畫故事與 AI 動態漫畫',
      'product-social-ads': '產品廣告／社群短影音',
      other: '其他',
    },
    billing: `${n} 次免費輸出用完後，你偏好哪種付費方式？`,
    optional: '選填，擇一即可。',
    billingOptions: {credits: '按次扣點', monthly: '月費訂閱', 'team-batch': '團隊／大量方案', unsure: '要看到價格才能決定'},
    submit: '加入候補名單',
    sending: '送出中…',
    retry: '再試一次',
    count: count => `已有 ${count.toLocaleString('zh-Hant')} 人加入候補`,
    note: `現在不需付費。我們會在 ${by}前決定，不管做不做都會寄信告訴你。想退出名單，回覆任何一封信，或來信 lalakiwe@gmail.com。`,
    doneTitle: '已加入候補名單。',
    doneText: `謝謝你投下這一票。我們會在 ${by}前決定，不管做不做都會寄信告訴你。若決定開發，邀請會附 ${n} 次免費雲端輸出。`,
    doneAs: '登記的 Email：',
    again: 'Email 打錯了？重新登記',
    errors: {
      email: {required: '請輸入 Email。', invalid: 'Email 格式不正確，請再確認一次。'},
      use_case: {required: '請選一個最接近的用途。'},
    },
    failures: {
      network: '連不上候補名單，請檢查網路後再試一次。',
      rejected: '候補名單暫時無法登記，請稍後再試。',
      'not-configured': '預覽模式：目前還沒開始受理登記，剛才沒有送出任何資料。',
    },
    honeypot: '這一欄請留白',
  };
  return {
    kicker: ['Cloud Beta waitlist', 'Not built yet'],
    title: ['Should we build a cloud version?', 'Finished MP4s with no local setup and no video editor.'],
    lead: `The cloud version would turn a sentence from you into a finished, checked MP4 on our servers. It isn’t built yet. We’re measuring demand until ${by}, so every sign-up counts as a vote to build it.`,
    points: [
      ['Start and revise with a sentence', '“Make an 8-second widescreen ad for a focus timer app.” Then: “Now make a vertical cut with the same timing.”'],
      [`${n} free exports with your invite, if we build it`, revisions ? `1 first render + ${revisions} revision${revisions > 1 ? 's' : ''}` : '1 first render'],
    ],
    fine: 'You don’t need Studio Pro to use the cloud version. The free exports cover cloud rendering and revisions only. No price is set yet. Whatever we charge for a cloud export will be lower than the big-name AI video tools charge to generate one. Third-party AI video generation, if a project uses it, is billed separately.',
    now: ['Need assets today? ', 'Studio Pro (US$11.99) is available now\u00a0↑'],
    jump: ['Rather skip the editor?', 'Vote for a cloud version', '(not built yet) ↓'],
    formName: 'Cloud Beta waitlist',
    preview: 'Preview · form not connected yet',
    email: 'Email',
    emailHint: 'SameButWow uses it only for Cloud Beta news and never sells it.',
    who: 'Who we are and how to reach us\u00a0↓',
    useCase: 'What would you make first?',
    choose: 'Choose one…',
    other: 'What kind of video?',
    otherHint: ' (optional)',
    otherLeft: left => left ? `${left} character${left === 1 ? '' : 's'} left` : `That’s the limit: ${CLOUD_WAITLIST_OTHER_MAX} characters.`,
    useCases: {
      'studio-pro-assembly': 'Studio Pro assets → MP4',
      'aspect-language-revisions': 'Resize & localize videos',
      'product-launch-explainer': 'SaaS / product explainers',
      'interactive-3d-how-it-works': 'How-it-works in 3D',
      'story-motion-comic': 'Stories & motion comics',
      'product-social-ads': 'Product & social ads',
      other: 'Something else',
    },
    billing: `After the ${n} free exports, how would you prefer to pay?`,
    optional: 'Optional. Pick one.',
    billingOptions: {credits: 'Pay-per-export credits', monthly: 'Monthly plan', 'team-batch': 'Team / batch plan', unsure: 'Need a price first'},
    submit: 'Join the waitlist',
    sending: 'Joining…',
    retry: 'Try again',
    count: count => `${count.toLocaleString('en-US')} people joined so far`,
    note: `No payment now. We’ll decide by ${by} and email you either way. To leave the list, reply to any of our emails or write to lalakiwe@gmail.com.`,
    doneTitle: 'You’re on the list.',
    doneText: `Thanks for the vote. We’ll decide by ${by} and email you either way. If we build it, your invite includes ${n} free cloud exports.`,
    doneAs: 'Signed up as ',
    again: 'Wrong address? Sign up again',
    errors: {
      email: {required: 'Enter your email address.', invalid: 'That email doesn’t look right. Check it for typos.'},
      use_case: {required: 'Choose the closest match.'},
    },
    failures: {
      network: 'We couldn’t reach the waitlist. Check your connection and try again.',
      rejected: 'The waitlist couldn’t take your sign-up just now. Try again in a moment.',
      'not-configured': 'Preview only: sign-ups aren’t being collected yet, so nothing was sent.',
    },
    honeypot: 'Leave this field empty',
  };
}

// Only HTTPS backends are used. Plain HTTP is accepted for a mock on this computer.
function cloudWaitlistEndpoint(config = CLOUD_WAITLIST_CONFIG) {
  try {
    const url = new URL(config.endpoint);
    if (url.protocol === 'https:' || (url.protocol === 'http:' && CLOUD_WAITLIST_LOOPBACK.includes(url.hostname))) return url.href;
  } catch {}
  return '';
}

// The endpoint to post to, or '' when the settings cannot deliver a sign-up.
function cloudWaitlistReady(config = CLOUD_WAITLIST_CONFIG) {
  const usable = config.adapter === 'google-forms'
    ? Boolean(config.fieldMap?.email)
    : ['json-cors', 'apps-script'].includes(config.adapter);
  return usable ? cloudWaitlistEndpoint(config) : '';
}

// Public visitors see the block only once a backend is wired, so no sign-up goes to an unwired button.
// Local previews and ?cloudPreview=1 always show it.
function isCloudWaitlistVisible(config = CLOUD_WAITLIST_CONFIG, loc = location) {
  if (config.enabled && cloudWaitlistReady(config)) return true;
  return CLOUD_WAITLIST_LOOPBACK.includes(loc.hostname) || new URLSearchParams(loc.search).get('cloudPreview') === '1';
}

function validateCloudWaitlist(payload) {
  const errors = {};
  const email = String(payload.email ?? '');
  if (!email) errors.email = 'required';
  else if (email.length > 254 || !/^[^\s@]+@(?:[^\s@.]+\.)+[^\s@.]{2,}$/.test(email)) errors.email = 'invalid';
  if (!CLOUD_WAITLIST_USE_CASES.includes(payload.use_case)) errors.use_case = 'required';
  return errors;
}

function cloudWaitlistError(code) {
  return Object.assign(new Error('Cloud waitlist: ' + code), {name: 'CloudWaitlistError', code});
}

// Sends one sign-up. Resolves {ok: true} or rejects with error.code:
// 'not-configured', 'network', 'timeout' or 'rejected'.
async function submitCloudWaitlist(payload, config = CLOUD_WAITLIST_CONFIG) {
  const {_gotcha, ...fields} = payload;
  // A filled honeypot is a bot. Report success without sending so it learns nothing.
  if (_gotcha) return {ok: true, dropped: true};
  const endpoint = cloudWaitlistReady(config);
  if (!endpoint) throw cloudWaitlistError('not-configured');
  const data = {...config.extraFields, ...fields};
  let request;
  if (config.adapter === 'json-cors') {
    // Formspree, Web3Forms or a custom webhook.
    request = {headers: {'Content-Type': 'application/json', Accept: 'application/json'}, body: JSON.stringify(data)};
  } else if (config.adapter === 'apps-script') {
    // text/plain keeps the request "simple", so the browser sends no CORS preflight,
    // which an Apps Script Web App cannot answer. The reply is still readable JSON.
    request = {headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(data)};
  } else if (config.adapter === 'google-forms') {
    const body = new URLSearchParams();
    for (const [name, entry] of Object.entries(config.fieldMap)) {
      if (data[name] !== undefined && data[name] !== '') body.append(entry, data[name]);
    }
    request = {mode: 'no-cors', body};
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);
  try {
    const response = await fetch(endpoint, {method: 'POST', signal: controller.signal, ...request});
    // Google Forms answers with an opaque response, so a delivered request is all that can be known.
    if (config.adapter === 'google-forms') return {ok: true};
    if (!response.ok) throw cloudWaitlistError('rejected');
    let reply = null;
    try { reply = await response.json(); } catch {}
    const refused = config.adapter === 'apps-script' ? reply?.ok !== true : reply?.ok === false || reply?.success === false;
    if (refused) throw cloudWaitlistError('rejected');
    return {ok: true, duplicate: reply?.duplicate === true};
  } catch (error) {
    // An aborted fetch also carries a numeric `code`, so recognise our own errors by name.
    if (error?.name === 'CloudWaitlistError') throw error;
    throw cloudWaitlistError(controller.signal.aborted ? 'timeout' : 'network');
  } finally {
    clearTimeout(timer);
  }
}

// Reads the aggregate sign-up count (no personal data) from Apps Script doGet().
// Returns a non-negative integer, or null if unavailable / not yet deployed.
async function fetchCloudWaitlistCount(config = CLOUD_WAITLIST_CONFIG) {
  if (!config.enabled || config.adapter !== 'apps-script') return null;
  const endpoint = cloudWaitlistReady(config);
  if (!endpoint) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.min(config.timeoutMs || 15000, 8000));
  try {
    const response = await fetch(endpoint, {method: 'GET', signal: controller.signal});
    if (!response.ok) return null;
    const reply = await response.json();
    if (reply?.ok !== true || !Number.isInteger(reply.count) || reply.count < 0) return null;
    return reply.count;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function renderCloudJumpNote(lang) {
  const [question, action, disclosure] = cloudWaitlistCopy(lang).jump;
  // Each part wraps as a unit, and "(not built yet)" never splits.
  return `<p class="cloud-jump-note"><a href="#cloud-beta"><span>${question}</span> <span>${action} <span class="cloud-nowrap">${disclosure}</span></span></a></p>`;
}

// All text here comes from the copy table above. Visitor input is never written into markup.
function renderCloudWaitlist(lang, config = CLOUD_WAITLIST_CONFIG) {
  const c = cloudWaitlistCopy(lang, config);
  const check = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17.5 19 7"/></svg>';
  const required = '<span class="cloud-required" aria-hidden="true">*</span>';
  // The answers pick the first pipeline to build, so no use case gets the top spot every time.
  // The three paid models wrap together. "Need a price first" keeps its own row at every width.
  const pill = id => `<button type="button" class="cloud-pill" value="${id}" aria-pressed="false">${c.billingOptions[id]}</button>`;
  const models = CLOUD_WAITLIST_BILLING.filter(id => id !== 'unsure');
  // 'Something else' stays last, where people look for it.
  const useCases = CLOUD_WAITLIST_USE_CASES.filter(id => id !== 'other');
  for (let i = useCases.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [useCases[i], useCases[j]] = [useCases[j], useCases[i]];
  }
  useCases.push('other');
  return `<div class="cloud-waitlist" id="cloud-beta" tabindex="-1">
  <div class="cloud-copy">
    <p class="kicker"><i></i><span>${c.kicker[0]} · <span class="cloud-nowrap">${c.kicker[1]}</span></span></p>
    <h3 id="cloud-beta-title"><span class="cloud-question">${c.title[0]}</span> ${c.title.slice(1).map(phrase => `<span class="cloud-phrase">${phrase}</span>`).join('')}</h3>
    <p class="cloud-lead">${c.lead}</p>
    <ul class="cloud-points">
      ${c.points.map(([head, detail]) => `<li>${check}<span><strong>${head}</strong> ${detail}</span></li>`).join('')}
    </ul>
  </div>
  <div class="cloud-card">
    <form class="cloud-form" id="cloud-waitlist-form" novalidate aria-label="${c.formName}" data-state="idle">
      ${cloudWaitlistReady(config) ? '' : `<p class="cloud-preview">${c.preview}</p>`}
      <div class="cloud-field">
        <label for="cloud-email">${c.email} ${required}</label>
        <input id="cloud-email" name="email" type="email" required autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="254" placeholder="you@example.com" aria-describedby="cloud-email-hint cloud-email-error">
        <p class="cloud-hint" id="cloud-email-hint">${c.emailHint} <a href="#about">${c.who}</a></p>
        <p class="cloud-error" id="cloud-email-error" hidden></p>
      </div>
      <div class="cloud-field">
        <label for="cloud-use-case">${c.useCase} ${required}</label>
        <select id="cloud-use-case" name="use_case" required aria-describedby="cloud-use-case-error">
          <option value="">${c.choose}</option>
          ${useCases.map(id => `<option value="${id}">${c.useCases[id]}</option>`).join('')}
        </select>
        <p class="cloud-error" id="cloud-use-case-error" hidden></p>
      </div>
      <div class="cloud-field cloud-other" hidden>
        <label for="cloud-use-case-other">${c.other}<small>${c.otherHint}</small></label>
        <input id="cloud-use-case-other" name="use_case_other" type="text" maxlength="${CLOUD_WAITLIST_OTHER_MAX}" autocomplete="off" aria-describedby="cloud-other-left">
        <p class="cloud-hint" id="cloud-other-left" hidden></p>
      </div>
      <fieldset class="cloud-pills" aria-describedby="cloud-billing-hint">
        <legend>${c.billing}</legend>
        <p class="cloud-hint" id="cloud-billing-hint">${c.optional}</p>
        <div class="cloud-pill-row">
          ${models.map(pill).join('')}
        </div>
        <div class="cloud-pill-row">${pill('unsure')}</div>
        <input type="hidden" name="billing_pref" value="">
      </fieldset>
      <div class="cloud-honeypot" aria-hidden="true">
        <label>${c.honeypot} <input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label>
      </div>
      <p class="cloud-alert" role="alert"></p>
      <p class="cloud-count" id="cloud-waitlist-count" aria-live="polite" hidden></p>
      <button type="submit" class="primary cloud-submit">${c.submit}</button>
      <p class="cloud-note">${c.note}</p>
      <p class="cloud-status" role="status"></p>
    </form>
    <div class="cloud-done" id="cloud-waitlist-done" role="group" aria-labelledby="cloud-waitlist-done-title" hidden>
      ${check}
      <h4 id="cloud-waitlist-done-title" tabindex="-1">${c.doneTitle}</h4>
      <p>${c.doneText}</p>
      <p class="cloud-done-email" hidden>${c.doneAs}<strong></strong></p>
      <button type="button" class="cloud-again">${c.again}</button>
    </div>
  </div>
  <div class="cloud-foot">
    <p class="fine">${c.fine}</p>
    <p class="cloud-now">${c.now[0]}<a href="#studio-pro-demo">${c.now[1]}</a></p>
  </div>
</div>`;
}

// Replaces the form with the confirmation, which repeats the address so a typo can be spotted.
function showCloudWaitlistDone(form, email) {
  form.dataset.state = 'success';
  form.hidden = true;
  const done = document.getElementById('cloud-waitlist-done');
  const line = done.querySelector('.cloud-done-email');
  if (typeof email === 'string' && email.trim()) {
    line.querySelector('strong').textContent = email.trim().slice(0, 254);
    line.hidden = false;
  }
  done.hidden = false;
}

// The draft, or the fact of having joined, travels with the language switch, which reloads the page.
function getCloudWaitlistDraft() {
  const form = document.getElementById('cloud-waitlist-form');
  if (!form) return null;
  const {email, use_case, use_case_other, billing_pref} = form.elements;
  const joined = form.dataset.state === 'success';
  return {
    joined,
    // The confirmation holds the address that was sent. The field may have been edited since.
    email: joined ? document.querySelector('.cloud-done-email strong').textContent : email.value,
    use_case: use_case.value,
    use_case_other: use_case_other.value,
    billing_pref: billing_pref.value,
  };
}

// The free-text line belongs to the 'other' answer only.
function syncCloudWaitlistOther(form) {
  form.querySelector('.cloud-other').hidden = form.elements.use_case.value !== 'other';
}

// The payment question takes one answer or none, shown as the pressed pill.
function setCloudWaitlistBilling(form, value) {
  form.elements.billing_pref.value = value;
  for (const pill of form.querySelectorAll('.cloud-pill')) pill.setAttribute('aria-pressed', String(pill.value === value));
}

function setCloudWaitlistDraft(draft) {
  const form = document.getElementById('cloud-waitlist-form');
  if (!form || !draft) return;
  const {email, use_case, use_case_other} = form.elements;
  if (typeof draft.email === 'string') email.value = draft.email.slice(0, 254);
  if (CLOUD_WAITLIST_USE_CASES.includes(draft.use_case)) use_case.value = draft.use_case;
  if (typeof draft.use_case_other === 'string') {
    use_case_other.value = draft.use_case_other.slice(0, CLOUD_WAITLIST_OTHER_MAX);
    use_case_other.dispatchEvent(new Event('input'));
  }
  syncCloudWaitlistOther(form);
  if (CLOUD_WAITLIST_BILLING.includes(draft.billing_pref)) setCloudWaitlistBilling(form, draft.billing_pref);
  if (draft.joined === true) showCloudWaitlistDone(form, draft.email);
}

function initCloudWaitlist(lang, config = CLOUD_WAITLIST_CONFIG) {
  const form = document.getElementById('cloud-waitlist-form');
  if (!form) return;
  const copy = cloudWaitlistCopy(lang, config);
  const button = form.querySelector('.cloud-submit');
  const alert = form.querySelector('.cloud-alert');
  const status = form.querySelector('.cloud-status');
  const countNode = document.getElementById('cloud-waitlist-count');
  const doneTitle = document.getElementById('cloud-waitlist-done-title');
  const required = {email: form.elements.email, use_case: form.elements.use_case};
  const minCount = Math.max(0, Math.round(Number(config.minCountToShow) || 0));
  let liveCount = null;

  function renderCount(value) {
    if (!countNode) return;
    if (Number.isInteger(value) && value >= minCount) {
      countNode.textContent = copy.count(value);
      countNode.hidden = false;
    } else {
      countNode.textContent = '';
      countNode.hidden = true;
    }
  }

  // Non-blocking social proof count: silently stays hidden if doGet() isn't deployed or count < minCountToShow.
  fetchCloudWaitlistCount(config).then(value => {
    if (value !== null) {
      liveCount = value;
      renderCount(liveCount);
    }
  });

  // The address in the request, which the confirmation repeats. The fields stay editable while it is in flight.
  let sentEmail = '';

  // idle → submitting → success | error. An error returns to a form that can be sent again.
  // `tone` is 'notice' for a message that is not a failure to retry.
  function setState(state, message = '', tone = 'error') {
    form.dataset.state = state;
    const busy = state === 'submitting';
    form.setAttribute('aria-busy', String(busy));
    // aria-disabled keeps keyboard focus on the button, where disabled would drop it.
    button.setAttribute('aria-disabled', String(busy));
    button.textContent = busy ? copy.sending : state === 'error' ? copy.retry : copy.submit;
    status.textContent = busy ? copy.sending : '';
    alert.dataset.tone = tone;
    alert.textContent = message;
    if (state === 'success') {
      showCloudWaitlistDone(form, sentEmail);
      doneTitle.focus();
    }
  }

  function showErrors(errors) {
    for (const [name, field] of Object.entries(required)) {
      const note = document.getElementById(field.id + '-error');
      const code = errors[name];
      field.setAttribute('aria-invalid', String(Boolean(code)));
      note.textContent = code ? copy.errors[name][code] : '';
      note.hidden = !code;
    }
  }

  for (const field of Object.values(required)) {
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') !== 'true') return;
      field.setAttribute('aria-invalid', 'false');
      const note = document.getElementById(field.id + '-error');
      note.textContent = '';
      note.hidden = true;
    });
  }

  form.elements.use_case.addEventListener('change', () => syncCloudWaitlistOther(form));

  // The free-text line says how much room is left before it stops taking input.
  const other = form.elements.use_case_other;
  const otherLeft = document.getElementById('cloud-other-left');
  other.addEventListener('input', () => {
    const left = CLOUD_WAITLIST_OTHER_MAX - other.value.length;
    otherLeft.hidden = left > 20;
    otherLeft.textContent = left > 20 ? '' : copy.otherLeft(Math.max(0, left));
  });

  // A mistyped address cannot be fixed by reply, so the form can be brought back and sent again.
  const done = document.getElementById('cloud-waitlist-done');
  done.querySelector('.cloud-again').addEventListener('click', () => {
    const email = form.elements.email;
    // After a language switch the form is empty, so start from the address that was sent.
    if (!email.value) email.value = done.querySelector('.cloud-done-email strong').textContent;
    done.hidden = true;
    form.hidden = false;
    setState('idle');
    email.focus();
  });

  // Changing an answer after a failed attempt clears the failure message.
  const editing = () => { if (form.dataset.state !== 'submitting' && alert.textContent) setState('idle'); };
  form.addEventListener('input', editing);

  // The payment question is optional, so pressing the chosen pill again clears it.
  for (const pill of form.querySelectorAll('.cloud-pill')) {
    pill.addEventListener('click', () => {
      setCloudWaitlistBilling(form, pill.getAttribute('aria-pressed') === 'true' ? '' : pill.value);
      editing();
    });
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (form.dataset.state === 'submitting' || form.dataset.state === 'success') return;
    const billing = form.elements.billing_pref.value;
    const useCase = form.elements.use_case.value;
    const payload = {
      email: form.elements.email.value.trim(),
      use_case: useCase,
      // Text typed before changing to another answer is not sent.
      use_case_other: useCase === 'other' ? form.elements.use_case_other.value.trim().slice(0, CLOUD_WAITLIST_OTHER_MAX) : '',
      billing_pref: CLOUD_WAITLIST_BILLING.includes(billing) ? billing : '',
      lang,
      source: config.source,
      trial_exports_offered: config.freeTrialExports,
      _gotcha: form.elements._gotcha.value,
    };
    const errors = validateCloudWaitlist(payload);
    showErrors(errors);
    const invalid = Object.keys(required).find(name => errors[name]);
    if (invalid) {
      setState('idle');
      required[invalid].focus();
      return;
    }
    setState('submitting');
    sentEmail = payload.email;
    try {
      const result = await submitCloudWaitlist(payload, config);
      if (liveCount !== null && !result?.duplicate && !result?.dropped) {
        liveCount += 1;
        renderCount(liveCount);
      }
    } catch (error) {
      // An unwired preview has nothing to retry, so it gets a notice, not a failure.
      if (error.code === 'not-configured') setState('idle', copy.failures['not-configured'], 'notice');
      else setState('error', copy.failures[error.code] || copy.failures.network);
      return;
    }
    setState('success');
  });
}
