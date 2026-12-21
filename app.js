/* ===== 조사 자동 처리 ===== */
function lastHangul(word) {
  const w = String(word).replace(/[\s"'”’)\].,!?]+$/, "");
  const ch = w.charAt(w.length - 1);
  const code = ch.charCodeAt(0);
  if (code >= 0xAC00 && code <= 0xD7A3) return (code - 0xAC00) % 28; // 0 = 받침 없음, 8 = ㄹ
  const digitJong = { "0": 21, "1": 8, "2": 0, "3": 4, "4": 0, "5": 0, "6": 1, "7": 8, "8": 8, "9": 0 };
  if (ch in digitJong) return digitJong[ch];
  return 0;
}
function josa(word, pair) {
  const [a, b] = pair.split("/");
  const jong = lastHangul(word);
  if (pair === "으로/로") return (jong === 0 || jong === 8) ? b : a;
  return jong === 0 ? b : a;
}

/* ===== 상태 ===== */
const state = {}; // state["w-c-key"] = { idx: 0, own: "" }
function getVal(w, c, key) {
  const sl0 = WEEKS[w].c[c].s[key];
  const st = state[w + "-" + c + "-" + key] || { idx: sl0.d || 0, own: "" };
  const opt = sl0.o;
  if (st.own && st.own.trim()) return st.own.trim();
  return opt[st.idx] !== undefined ? opt[st.idx] : opt[0];
}
function render(w, c, asHtml) {
  const card = WEEKS[w].c[c];
  const esc = s => String(s).replace(/[&<>]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[m]));
  const parts = card.p.split(/(\{[^}]+\})/);
  return parts.map(part => {
    const m = part.match(/^\{([^}|]+)(?:\|([^}]+))?\}$/);
    if (!m) return asHtml ? esc(part) : part;
    const v = getVal(w, c, m[1]);
    const j = m[2] ? josa(v, m[2]) : "";
    return asHtml ? "<b>" + esc(v) + "</b>" + esc(j) : v + j;
  }).join("");
}

/* ===== 화면 ===== */
const app = document.getElementById("app");

const LOGO = './icon-192.png';
const BRAND = '<div class="brand"><img src="' + LOGO + '" alt="뮤즈온 로고"><span>뮤즈온 (MUSEON ACADEMY)</span></div>';
const FOOT = '<footer>© 뮤즈온 · AI 기초 수업용 프롬프트 생성기</footer>';
const ICONS = ["👋","📱","💬","🧩","🚌","💌","📢","🧳","📷","📅","📰","✍️","🎵","🎉","🛡️","🎓"];

function showHome() {
  let h = '<div class="wrap"><header>' + BRAND + '<h1>생성형 AI 기초<br>실습 도구</h1><p>오늘 배우는 주차를 눌러 주세요</p></header>';
  h += '<section><div class="grid">';
  WEEKS.forEach((wk, i) => {
    h += '<a class="tile" href="#w' + (i + 1) + '"><span class="ico">' + ICONS[i] + '</span><span class="wk">' + (i + 1) + '주차</span><span class="tt">' + wk.t + '</span></a>';
  });
  h += '</div></section>' + FOOT + '</div>';
  app.innerHTML = h;
  document.title = "뮤즈온 AI 기초 실습 도구";
}

/* ===== 1주차 필수 앱 설치 카드 ===== */
const INSTALL_APPS = [
  { ico: "💬", name: "챗지피티", en: "ChatGPT",
    a: "https://play.google.com/store/apps/details?id=com.openai.chatgpt",
    i: "https://apps.apple.com/kr/app/openai-chatgpt/id6448311069" },
  { ico: "🌐", name: "크롬", en: "Chrome",
    a: "https://play.google.com/store/apps/details?id=com.android.chrome",
    i: "https://apps.apple.com/kr/app/google-chrome/id535886823" },
  { ico: "🎵", name: "수노", en: "Suno",
    a: "https://play.google.com/store/apps/details?id=com.suno.android",
    i: "https://apps.apple.com/kr/app/suno-ai-songs/id6480136315" }
];
function installCardHtml() {
  let h = '<section class="install" aria-labelledby="installTitle">';
  h += '<h2 class="install-title" id="installTitle"><span aria-hidden="true">📲</span>필수 앱 설치하기</h2>';
  h += '<p class="install-sub">수업 전에 아래 3가지 앱을 미리 설치해 주세요.</p>';
  INSTALL_APPS.forEach(app => {
    h += '<div class="app-item"><div class="app-title"><span class="app-ico" aria-hidden="true">' + app.ico + '</span><span>' + app.name + ' <em>' + app.en + '</em></span></div><div class="store-btns">';
    h += '<a class="store-btn" href="' + app.a + '" target="_blank" rel="noopener noreferrer" aria-label="' + app.name + ' 안드로이드 플레이 스토어에서 설치"><span class="store-os">안드로이드</span><span class="store-name">Play 스토어</span></a>';
    h += '<a class="store-btn ios" href="' + app.i + '" target="_blank" rel="noopener noreferrer" aria-label="' + app.name + ' 아이폰 앱스토어에서 설치"><span class="store-os">아이폰</span><span class="store-name">App Store</span></a>';
    h += '</div></div>';
  });
  h += '<div class="gacct"><p>구글 계정이 없으면 수업 전에 먼저 만들어 주세요.</p><a class="gacct-btn" href="https://accounts.google.com/SignUp?hl=ko" target="_blank" rel="noopener noreferrer">구글 계정 확인·만들기</a></div>';
  h += '</section>';
  return h;
}

function showWeek(w) {
  const wk = WEEKS[w];
  let h = '<div class="wrap"><div class="backbar"><button class="back" type="button" onclick="location.hash=\'\'">← 전체 주차로 돌아가기</button></div>';
  h += '<header class="weekhead">' + BRAND + '<div class="wk">' + ICONS[w] + ' ' + (w + 1) + '주차</div><h2>' + wk.t + '</h2></header>';
  if (w === 0) h += installCardHtml();
  wk.c.forEach((card, c) => {
    if (c > 0) h += '<div class="divider"></div>';
    h += '<section><h2 class="step-title"><span class="num">' + (c + 1) + '</span>' + card.h + '</h2>';
    h += '<p class="hint">' + (card.s ? '버튼을 고르면 아래 문장이 바뀌어요' : '이 문장은 그대로 복사하면 돼요') + '</p>';
    if (card.note) h += '<div class="note">' + card.note + '</div>';
    if (card.s) {
      Object.keys(card.s).forEach(key => {
        const sl = card.s[key];
        const id = w + "-" + c + "-" + key;
        const st = state[id] || { idx: sl.d || 0, own: "" };
        h += '<div class="group slot"><h3>' + sl.l + '</h3><div class="chips">';
        sl.o.forEach((o, oi) => {
          const on = (!st.own && st.idx === oi) ? "true" : "false";
          const long = o.length > 9 ? " long" : "";
          h += '<button type="button" class="chip' + long + '" aria-pressed="' + on + '" data-id="' + id + '" data-i="' + oi + '">' + o + '</button>';
        });
        h += '</div><div class="own"><label for="in-' + id + '">✏️ 직접 입력</label><input id="in-' + id + '" data-id="' + id + '" type="text" placeholder="여기에 써도 돼요" value="' + (st.own || "").replace(/"/g, "&quot;") + '"></div></div>';
      });
    }
    h += '<div class="result"><div class="pv-label">완성된 문장</div><div class="preview" id="pv-' + w + '-' + c + '">' + render(w, c, true) + '</div>';
    h += '<a class="copy go" href="' + GPT_URL + '"' + (IS_ANDROID ? '' : ' target="_blank" rel="noopener"') + ' data-w="' + w + '" data-c="' + c + '">📋 복사하고 챗GPT 열기</a>';
    h += '<button type="button" class="copy-only" data-w="' + w + '" data-c="' + c + '">문장 복사만 하기</button></div></section>';
  });
  h += '<div class="backbar" style="position:static;border:none;margin-top:28px"><button class="back" type="button" onclick="location.hash=\'\'">← 전체 주차로 돌아가기</button></div>';
  h += FOOT + '</div>';
  app.innerHTML = h;
  document.title = (w + 1) + "주차 · " + wk.t;
}

function route() {
  const m = location.hash.match(/^#w(\d+)$/);
  const n = m ? parseInt(m[1], 10) : 0;
  if (n >= 1 && n <= WEEKS.length) showWeek(n - 1); else showHome();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* ===== 버튼·입력 처리 ===== */
function refreshPreview(id) {
  const [w, c] = id.split("-").map(Number);
  const pv = document.getElementById("pv-" + w + "-" + c);
  if (pv) pv.innerHTML = render(w, c, true);
}
app.addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (chip) {
    const id = chip.dataset.id;
    state[id] = { idx: Number(chip.dataset.i), own: "" };
    chip.parentNode.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-pressed", "false"));
    chip.setAttribute("aria-pressed", "true");
    const input = document.getElementById("in-" + id);
    if (input) input.value = "";
    refreshPreview(id);
    return;
  }
  const go = e.target.closest(".go");
  if (go) {
    const text = render(Number(go.dataset.w), Number(go.dataset.c), false);
    // 누르는 순간 바로 복사 (앱으로 넘어가기 전에 끝나도록)
    let ok = fallbackCopy(text);
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(() => {});
      ok = true;
    }
    if (!ok) { e.preventDefault(); showToast(false); return; }
    showToast(true, true);
    return; // 링크가 챗GPT를 엶
  }
  const btn = e.target.closest(".copy-only");
  if (btn) copyText(render(Number(btn.dataset.w), Number(btn.dataset.c), false), btn);
});
app.addEventListener("input", e => {
  const input = e.target;
  if (!input.dataset || !input.dataset.id) return;
  const id = input.dataset.id;
  const [pw, pc, pk] = id.split("-");
  const prev = state[id] || { idx: WEEKS[pw].c[pc].s[pk].d || 0, own: "" };
  state[id] = { idx: prev.idx, own: input.value };
  const chips = input.closest(".slot").querySelectorAll(".chip");
  chips.forEach((b, i) => b.setAttribute("aria-pressed", (!input.value.trim() && i === prev.idx) ? "true" : "false"));
  refreshPreview(id);
});

/* ===== 챗GPT 열기 주소 ===== */
// 안드로이드: 챗GPT 앱을 직접 열고, 앱이 없으면 웹으로
// 아이폰·기타: chatgpt.com 링크 (앱이 깔려 있으면 보통 앱으로 열림)
const IS_ANDROID = /Android/i.test(navigator.userAgent);
const GPT_URL = IS_ANDROID
  ? "intent://chatgpt.com/#Intent;scheme=https;package=com.openai.chatgpt;S.browser_fallback_url=https%3A%2F%2Fchatgpt.com%2F;end"
  : "https://chatgpt.com/";

/* ===== 복사 ===== */
function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed"; ta.style.top = "0"; ta.style.left = "0"; ta.style.opacity = "0";
  ta.style.fontSize = "16px";
  document.body.appendChild(ta);
  ta.focus(); ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
  document.body.removeChild(ta);
  return ok;
}
function copyText(text, btn) {
  const done = ok => {
    showToast(ok);
    if (ok && btn) {
      btn.classList.add("done"); btn.textContent = "✓ 복사 완료!";
      setTimeout(() => { btn.classList.remove("done"); btn.textContent = "문장 복사만 하기"; }, 3000);
    }
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => done(true), () => done(fallbackCopy(text)));
  } else {
    done(fallbackCopy(text));
  }
}
const toastBg = document.getElementById("toastBg");
let toastTimer = null;
function showToast(ok, going) {
  const t = document.getElementById("toast");
  t.classList.toggle("fail", !ok);
  document.getElementById("toastBig").textContent = ok ? "복사 완료!" : "복사가 안 됐어요";
  document.getElementById("toastMsg").textContent = !ok
    ? "완성된 문장을 손가락으로 꾹 눌러 복사해 주세요"
    : going
      ? "챗GPT가 열리면 입력창을 꾹 눌러 붙여넣기 하세요"
      : "이제 챗GPT에 붙여넣기 하세요";
  toastBg.classList.add("show");
  clearTimeout(toastTimer);
  if (ok) toastTimer = setTimeout(() => toastBg.classList.remove("show"), 3500);
}
document.getElementById("toastOk").addEventListener("click", () => toastBg.classList.remove("show"));
toastBg.addEventListener("click", e => { if (e.target === toastBg) toastBg.classList.remove("show"); });

route();
