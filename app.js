/* 입실론 입시연구소 시안 C 「지면」 — 공통: 머리·바닥·입력 기억·여백 주석과 지시선 */
(function () {
  "use strict";
  var EPC = (window.EPC = {});

  EPC.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var esc = EPC.esc;
  EPC.signed = function (n, d) {
    if (n == null || isNaN(n)) return "—";
    d = d == null ? 1 : d;
    var v = Math.abs(n).toFixed(d);
    if (Number(v) === 0) return (0).toFixed(d);
    return (n > 0 ? "+" : "−") + v;
  };
  EPC.f1 = function (n) { return n == null || isNaN(n) ? "—" : Number(n).toFixed(1); };
  EPC.cleanWarn = function (s) { return String(s || "").replace(/^[⚠️\s]+/, ""); };
  EPC.debounce = function (fn, ms) {
    var t;
    return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); };
  };
  EPC.mq = function (q) { return window.matchMedia(q).matches; };

  /* 판정 색(글자만) */
  EPC.V = {
    good: { l: "안정", c: "vg" }, ok: { l: "적정", c: "vo" }, "try": { l: "소신", c: "vt" },
    hard: { l: "도전", c: "vh" }, lotto: { l: "로또", c: "vl" }
  };
  EPC.bandCls = function (b) {
    return { "안정": "vg", "적정": "vo", "소신": "vt", "도전": "vh", "상향": "vh", "로또": "vl" }[b] || "";
  };

  EPC.rank = function (k) { return ({ good: 5, ok: 4, "try": 3, hard: 2, lotto: 1, "안정": 5, "적정": 4, "소신": 3, "도전": 2, "상향": 2, "로또": 1 })[k] || 0; };
  EPC.cau = function (t) { return '<span class="cau">' + EPC.esc(t) + "</span>"; };   // ※ 는 CSS가 붙인다
  EPC.df = function (n, d, vc) { return '<span class="df ' + (vc || (n > 0 ? "vg" : n < 0 ? "vh" : "")) + '">' + EPC.signed(n, d) + "</span>"; };

  /* 입력 기억 — 처음은 빈 값. entered: 도구마다 false | 'example' | true */
  var KEY = "ep_v3_inputs";
  EPC.DEF = {
    jungsi: { mode: "pct", track: "gen", gender: null, field: null, tam1: false, pct: { kor: "", math: "", t1: "", t2: "" }, std: { kor: "", math: "", t1: "", t2: "" }, src: { kor: "", math: "", t1: "", t2: "" }, eng: "",
      est: { korSubj: "", korRaw: "", mathSubj: "", mathRaw: "", t1Subj: "", t1Raw: "", t2Subj: "", t2Raw: "" } },
    susiGrade: "", susiCat: "인문교과",
    minimum: { kor: "", math: "", eng: "", t1: "", t2: "", track: "all" },
    gyogwaGrade: "",
    cuts: { exam: "27_su", subject: "", raw: "" },
    entered: { jungsi: false, lines: false, min: false, gyogwa: false, cuts: false }
  };
  /* 예시 값(예시 점수로 보기) */
  EPC.EX = {
    jungsi: { mode: "pct", track: "gen", gender: "m", field: null, tam1: false, pct: { kor: 96, math: 94, t1: 92, t2: 90 }, eng: 2 },
    susiGrade: 2.3, susiCat: "인문교과", minimum: { kor: 2, math: 2, eng: 2, t1: 2, t2: 3, track: "all" }, gyogwaGrade: 2.35,
    cuts: { exam: "27_su", subject: "미적분", raw: 77 }
  };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function merge(d, s) {
    if (s == null || typeof s !== "object" || Array.isArray(s)) return d;
    Object.keys(s).forEach(function (k) {
      if (s[k] == null && !(k === "gender" || k === "field")) return;
      if (d[k] && typeof d[k] === "object" && !Array.isArray(d[k]) && s[k] && typeof s[k] === "object") merge(d[k], s[k]);
      else d[k] = s[k];
    });
    return d;
  }
  EPC.load = function () {
    var d = clone(EPC.DEF), s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (s && typeof s === "object") {
      merge(d, s);
      if (!s.entered || typeof s.entered !== "object") d.entered = { jungsi: "example", lines: "example", min: "example", gyogwa: "example", cuts: "example" };
      if (d.entered.cuts !== true) d.cuts.exam = EPC.DEF.cuts.exam;   // 등급컷을 직접 고른 적 없으면 기본 시험(수능)으로
      ["mathSubj", "t1Subj", "t2Subj"].forEach(function (k) { if (!d.jungsi[k]) delete d.jungsi[k]; });
    }
    return d;
  };
  EPC.save = function (state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 저장이 막혀도 화면은 그대로 */ }
  };
  EPC.empty = function (v) { return v === "" || v == null || (typeof v === "number" && isNaN(v)); };
  /* 보이는 과목 이름(띄어 쓰기). 엔진·저장 값은 그대로다 */
  var VIS = { "화법과작문": "화법과 작문", "언어와매체": "언어와 매체", "확률과통계": "확률과 통계", "생활과윤리": "생활과 윤리", "윤리와사상": "윤리와 사상", "정치와법": "정치와 법", "사회문화": "사회·문화" };
  EPC.vis = function (n) { return VIS[n] || String(n).replace(/(물리학|화학|생명과학|지구과학)(I{1,2})$/, "$1 $2"); };

  /* 머리 오른쪽 메타: 한 덩어리(데스크톱 3줄, 휴대폰 한 줄) */
  EPC.meta = function (el, items) {
    el.innerHTML = '<div class="mi">' + items.map(function (x, i) { return (i ? '<br class="d"><span class="sep"> · </span>' : "") + "<b>" + esc(x[0]) + "</b> " + x[1]; }).join("") + "</div>";
  };

  /* 공지(자리 채움) */
  EPC.NOTICES = [
    { d: "2026.12.17", c: "자료", t: "등급컷에 2027 수능 확정 등급컷을 올렸어요", s: "과목별 1~8등급 표준점수·백분위 컷은 평가원 확정 자료예요. 원점수 컷은 평가원이 공개하지 않아 입시기관 추정치를 실었어요." },
    { d: "2026.12.17", c: "자료", t: "정시 계산을 2027 수능 확정 성적 기준으로 바꿨어요", s: "성적표의 표준점수나 백분위 중 하나만 넣어도 다른 칸과 등급을 평가원 확정 자료로 바로 채워요. 원점수로 넣어도 확정 백분위표로 계산해요. 원점수 등급컷은 평가원이 공개하지 않아 추정이에요." },
    { d: "2026.12.02", c: "공지", t: "2027학년도 정시 지원 조합 도구를 열었어요", s: "가·나·다군 조합을 작년 최종등록자 70%컷과 견줘 보여 줘요. 백분위나 가채점 원점수를 넣으면 바로 계산해요. 결과는 참고 자료예요." },
    { d: "2026.11.28", c: "자료", t: "6월·9월 모의평가 등급컷을 올렸어요", s: "6월은 확정 컷, 9월은 가채점 기준 추정 컷이에요. 선택과목을 나란히 놓은 한 장 표로 볼 수 있어요." },
    { d: "2026.11.24", c: "자료", t: "수시라인 3개년 자료 보는 법", s: "전형마다 학과별 3개년 합격 등급을 모았어요. 내 등급을 넣으면 안정·적정·소신·상향으로 나눠 줘요. 9등급제 기준이에요." },
    { d: "2026.11.20", c: "공지", t: "겨울 특강 교재 안내", s: "겨울 특강에 쓰는 교재를 안내해요. 교재 화면에서 샘플 쪽을 보고 주문서에 담아 둘 수 있어요." },
    { d: "2026.11.15", c: "자료", t: "길눈 정오표", s: "길눈 합본의 정오표예요. 쪽수와 고친 내용을 함께 적었어요." },
    { d: "2026.11.10", c: "공지", t: "수능 이후 상담 일정 안내", s: "성적 발표 뒤 상담은 학원으로 문의해 주세요. 상담 문의 031-706-1336." },
    { d: "2026.11.03", c: "자료", t: "교과 입결 원문 26개 대학 정리", s: "대학 입학처가 공개한 원문 수치를 모았어요. 대학마다 산출 기준이 달라서 기준 칸을 함께 봐야 해요." },
    { d: "2026.10.27", c: "공지", t: "오름 워크북 주문 안내", s: "오름 여섯 권의 주문 방법을 안내해요. 주문 접수는 준비 중이에요." }
  ];

  /* 머리·바닥 */
  /* 1차 공개(12-08): 정시 지원만 연다. soon 이 붙은 메뉴는 '준비 중'으로 보이고 누를 수 없다. 열 때는 soon 만 지운다 */
  var MENU = [["jungsi.html", "정시 지원"], ["susi.html", "수시 지원", "soon"], ["cuts.html", "등급컷"], ["report.html", "종합 리포트", "soon"], ["books.html", "교재", "soon"], ["notice.html", "자료실", "soon"]];
  EPC.MENU = MENU;
  EPC.mount = function (page) {
    var m = document.getElementById("mast");
    if (m) {
      m.className = "mast";
      m.innerHTML = '<div class="wrap"><a class="brand" href="index.html"><img src="https://www.epsilonmath.com/images/common/logo.png" alt="입실론수학전문학원"><span>입시연구소</span></a>' +
        '<nav aria-label="주 메뉴">' + MENU.map(function (x) {
          if (x[2] === "soon") return '<span class="soon-n' + (x[0] === page ? " cur" : "") + '" aria-disabled="true"' + (x[0] === page ? ' aria-current="page"' : "") + ">" + x[1] + "<small>준비 중</small></span>";
          return '<a href="' + x[0] + '"' + (x[0] === page ? ' aria-current="page"' : "") + ">" + x[1] + "</a>";
        }).join("") + "</nav>" +
        '<div class="side"><span class="lock" aria-disabled="true">고1</span><span class="lock" aria-disabled="true">고2</span><b aria-current="true">고3</b>' +
        '<a href="tel:0317061336">상담 문의 031-706-1336</a></div></div>';
    }
    var f = document.getElementById("foot");
    if (f) {
      var credit = "정시 데이터·판정 로직: 정시좌표(빡쌤수학). 사용 허락을 받아 실었어요. 원 도구: 2027 정시 지원 조합.";
      try { if (window.EP && EP.jungsi && EP.jungsi.meta && EP.jungsi.meta.credit) credit = EP.jungsi.meta.credit; } catch (e) {}
      f.className = "foot";
      f.innerHTML = '<div class="wrap"><div class="cols">' +
        '<div><b>입실론수학전문학원 서현고등대입관</b><br>경기 성남시 분당구 돌마로 481 우성프라자<br>031-706-1336 · <a href="https://www.epsilonmath.com/index.php" rel="noopener" target="_blank">공식 홈페이지</a></div>' +
        '<div><b>출처·사용 허락</b><br>' + esc(credit) + '<br>입결 원문: 각 대학 입학처 발표 자료.</div>' +
        '<div><b>고지</b><br>결과는 입결·배치참고표와 견준 참고 자료이고, 합격을 보장하지 않아요. 지원 전에 모집요강을 꼭 확인해요.</div>' +
        "</div></div>";
    }
  };

  /* 글 탭 (role=tablist, 좌우 화살표) */
  EPC.tablist = function (root, onSelect) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    function sel(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on ? "true" : "false"); x.tabIndex = on ? 0 : -1; });
      if (focus) t.focus();
      onSelect && onSelect(t.getAttribute("data-k"), t);
    }
    tabs.forEach(function (t) {
      t.addEventListener("click", function () { sel(t); });
      t.addEventListener("keydown", function (e) {
        var i = tabs.indexOf(t), n = -1;
        if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") n = 0; else if (e.key === "End") n = tabs.length - 1;
        if (n >= 0) { e.preventDefault(); sel(tabs[n], true); }
      });
    });
    return { select: function (k) { var t = tabs.filter(function (x) { return x.getAttribute("data-k") === k; })[0]; if (t) sel(t); } };
  };
  EPC.tabsHtml = function (label, items, cur, cls) {
    return '<div class="tabs ' + (cls || "") + '" role="tablist" aria-label="' + esc(label) + '">' + items.map(function (x) {
      var on = x[0] === cur;
      return '<button class="tab" role="tab" type="button" data-k="' + esc(x[0]) + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '">' + esc(x[1]) + (x[2] != null ? "<small>" + esc(x[2]) + "</small>" : "") + "</button>";
    }).join("") + "</div>";
  };

})();

/* ---------- EPFX: 바뀐 값 표시 (A2) ----------
   쓰는 법: 다시 그리기 전에 prev = EPFX.snap(root), 그린 뒤에 EPFX.diff(root, prev).
   data-fx="열쇠" 요소끼리 앞뒤를 견준다. 앞에 없던 열쇠는 표시하지 않는다. */
(function () {
  "use strict";
  var FX = (window.EPFX = {}), HOLD = 2400, NOTE = 4000;
  var tm = typeof WeakMap === "function" ? new WeakMap() : null;
  var CLS = ["fx", "fx-up", "fx-down", "fx-pos", "fx-neg"], RCLS = ["fxrow", "fx-pos", "fx-neg"];
  function num(el) { var v = el.getAttribute("data-fxv"); return v == null || v === "" || isNaN(v) ? null : Number(v); }
  function txt(el) { var t = el.getAttribute("data-fxt"); return t != null ? t : el.textContent.replace(/\s+/g, " ").trim(); }
  function seen(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
  function later(el, fn, ms) { if (tm) { clearTimeout(tm.get(el)); tm.set(el, setTimeout(fn, ms)); } else setTimeout(fn, ms); }
  function strip(el, list) { list.forEach(function (c) { el.classList.remove(c); }); }
  FX.snap = function (root) {
    var m = {};
    Array.prototype.forEach.call((root || document).querySelectorAll("[data-fx]"), function (el) { m[el.getAttribute("data-fx")] = { t: txt(el), v: num(el) }; });
    return m;
  };
  FX.mark = function (el, o) {
    o = o || {};
    var dir = o.dir || "", good = o.good || el.getAttribute("data-fxgood") || "", tone = dir && good ? (dir === good ? "pos" : "neg") : "";
    strip(el, CLS); void el.offsetWidth;
    el.classList.add("fx"); if (dir) el.classList.add("fx-" + dir); if (tone) el.classList.add("fx-" + tone);
    later(el, function () { strip(el, CLS); }, HOLD);
    if (o.row) {
      strip(o.row, RCLS); void o.row.offsetWidth;
      o.row.classList.add("fxrow"); if (tone) o.row.classList.add("fx-" + tone);
      later(o.row, function () { strip(o.row, RCLS); }, HOLD);
    }
    var nid = el.getAttribute("data-fxnote"), note = nid && document.getElementById(nid);
    if (note && o.from) {
      var s = el.getAttribute("data-fxlabel") ? el.getAttribute("data-fxlabel") + " " : "";
      if (dir && o.from.v != null && o.to && o.to.v != null) s += (dir === "up" ? "▲ " : "▼ ") + Math.abs(o.to.v - o.from.v).toFixed(Number(el.getAttribute("data-fxd") || 0)) + " · ";
      note.textContent = s + "조금 전 " + o.from.t;
      note.className = "fxnote" + (tone ? " fx-" + tone : "");
      later(note, function () { note.classList.add("off"); }, NOTE);
    }
  };
  FX.diff = function (root, prev, opt) {
    if (!prev) return 0;
    var n = 0, rows = 0, cap = (opt && opt.maxRows) || 12;
    Array.prototype.forEach.call((root || document).querySelectorAll("[data-fx]"), function (el) {
      var p = prev[el.getAttribute("data-fx")] || (el.hasAttribute("data-fx0") ? { t: "0", v: 0 } : null); if (!p || !seen(el)) return;
      var v = num(el), t = txt(el); if (p.t === t && p.v === v) return;
      var dir = v != null && p.v != null && v !== p.v ? (v > p.v ? "up" : "down") : "";
      var row = el.hasAttribute("data-fxrow") ? el.closest(".lr,.pk,tr") : null;
      if (row && ++rows > cap) return;
      FX.mark(el, { dir: dir, from: p, to: { t: t, v: v }, row: row }); n++;
    });
    return n;
  };
  /* 통째로 다시 그리지 않는 요소 하나용 */
  FX.update = function (el, text, o) {
    if (!el) return false; o = o || {};
    var first = !el.hasAttribute("data-fxinit"), pt = el.textContent, pv = num(el); text = String(text);
    el.textContent = text; el.setAttribute("data-fxinit", "1"); if (o.value != null) el.setAttribute("data-fxv", o.value);
    if (first || pt === text) return false;
    var dir = o.dir || (o.value != null && pv != null && Number(o.value) !== pv ? (Number(o.value) > pv ? "up" : "down") : "");
    FX.mark(el, { dir: dir, good: o.good, from: { t: pt, v: pv }, to: { t: text, v: o.value == null ? null : Number(o.value) } });
    return true;
  };
})();

/* ---------- 컷 통과 추정: 글자·작은 막대·종 곡선·줄자 (C2) ----------
   계산은 EP.chance 가 한다. 여기서는 엔진 값을 글자와 좌표(픽셀)로 옮길 뿐이다. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", EPC = window.EPC, esc = EPC.esc, uid = 0;
  var CH = (EPC.ch = {}), CT = (EPC.chart = {});
  function S(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  function reduced() { return EPC.mq("(prefers-reduced-motion: reduce)"); }
  var VC = { good: "vg", ok: "vo", "try": "vt", hard: "vh", lotto: "vl", safe: "vg", fit: "vo", reach: "vt" };
  var VN = { good: "good", ok: "ok", "try": "try", hard: "hard", lotto: "lotto", safe: "good", fit: "ok", reach: "try" };
  var SLOTS = ["good", "ok", "try", "hard", "lotto"];
  var WIDE_MSG = "범위 넓음 — 컷이 해마다 크게 움직인 구간이에요";

  /* ---------- 글자 ---------- */
  CH.vcls = function (ch) { return ch && ch.ok ? (VC[ch.verdict] || "") : ""; };
  CH.wide = function (ch) { return !!(ch && ch.ok && (ch.band === "T3" || (ch.flags || []).indexOf("wide") >= 0)); };
  CH.text = function (ch) { return !ch || !ch.ok ? "" : CH.wide(ch) ? "범위 넓음" : ch.text; };
  CH.wideMsg = WIDE_MSG;
  CH.fx = function (key, ch) {
    return ' data-fx="' + esc(key) + '" data-fxt="' + esc(CH.text(ch)) + '" data-fxv="' + (CH.wide(ch) ? 0 : ch.loPct * 1000 + ch.hiPct) + '" data-fxgood="up"';
  };
  /* 범위 글자 하나: <b class="chv">약 20~65%</b> (key 가 있으면 바뀐 값 표시용 속성이 붙는다) */
  CH.val = function (ch, key) {
    if (!ch || !ch.ok) return '<span class="t3">추정 없음</span>';
    return '<b class="chv"' + (key ? CH.fx(key, ch) : "") + ">" + esc(CH.text(ch)) + "</b>";
  };
  /* 표 칸용: "컷 통과 추정 약 20~65%" + 작은 막대 + ※ */
  CH.line = function (ch, key, o) {
    o = o || {};
    if (!ch) return "";
    if (!ch.ok) return '<span class="chl t3">컷 통과 추정 없음 · ' + esc(ch.reason) + "</span>";
    return '<span class="chl ' + CH.vcls(ch) + '"><span class="ctl">컷 통과 추정</span> ' + CH.val(ch, key) + (o.nobar ? "" : " " + CT.bar(ch)) + "</span>";
  };
  /* 표 열용: 글자 + 작은 막대 한 줄 */
  CH.cell = function (ch, key) {
    if (!ch) return "";
    if (!ch.ok) return '<span class="t3">—</span>';
    return '<span class="chl ' + CH.vcls(ch) + '">' + CH.val(ch, key) + " " + CT.bar(ch) + "</span>";
  };
  CH.notes = function (list) {
    var seen = {}, out = [];
    (list || []).forEach(function (c) { if (c && c.ok) (c.notes || []).forEach(function (n) { if (!seen[n]) { seen[n] = 1; out.push(n); } }); });
    return out;
  };

  /* ---------- 작은 막대 60×10 ---------- */
  CH.span = function (ch) {
    var t = ch.text, a = ch.loPct, b = ch.hiPct, oL = false, oR = false;
    if (t.indexOf("아래에서") >= 0) { a = 0; b = 100; oL = oR = true; }
    else if (/아래$/.test(t)) { a = 0; oL = true; }
    else if (/이상$/.test(t)) { b = 100; oR = true; }
    return { a: a, b: b, oL: oL, oR: oR };
  };
  CT.bar = function (ch, w) {
    w = w || 60;
    var h = '<svg class="mbar ' + CH.vcls(ch) + '" width="' + w + '" height="10" viewBox="0 0 ' + w + ' 10" aria-hidden="true" focusable="false"><line class="ax" x1="0" x2="' + w + '" y1="5" y2="5"/>';
    if (ch && ch.ok && !CH.wide(ch)) {
      var s = CH.span(ch), x1 = Math.max(0.5, s.a / 100 * w), x2 = Math.min(w - 0.5, Math.max(x1 + 3, s.b / 100 * w));
      h += '<line class="rg" x1="' + x1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y1="5" y2="5"/>';
      if (!s.oL) h += '<line class="cp" x1="' + x1.toFixed(1) + '" x2="' + x1.toFixed(1) + '" y1="2" y2="8"/>';
      if (!s.oR) h += '<line class="cp" x1="' + x2.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y1="2" y2="8"/>';
    }
    return h + "</svg>";
  };

  /* ---------- 보간 ---------- */
  function lerp(a, b, t) {
    if (typeof a === "number") return a + (b - a) * t;
    var o = [], i; for (i = 0; i < a.length; i++) o.push(lerp(a[i], b[i], t)); return o;
  }
  function lerpG(a, b, t) { var o = {}; Object.keys(b).forEach(function (k) { o[k] = lerp(a[k], b[k], t); }); return o; }
  function shaped(a, b) {
    if (typeof a === "number") return typeof b === "number";
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (!shaped(a[i], b[i])) return false;
    return true;
  }
  function tween(owner, fn, done, ms) {
    if (owner.raf) cancelAnimationFrame(owner.raf);
    var t0 = null;
    function step(ts) {
      if (t0 == null) t0 = ts;
      var p = Math.min(1, (ts - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      fn(e);
      if (p < 1) owner.raf = requestAnimationFrame(step); else { owner.raf = 0; done && done(); }
    }
    owner.raf = requestAnimationFrame(step);
  }

  /* ---------- 종 곡선 ---------- */
  var CFG = {
    col:   { W: 300, H: 190, ml: 20, mr: 16, row1: 14, driftY: 0,  topY: 40, below: 34, ticks: 3, words: false },
    sheet: { W: 620, H: 230, ml: 30, mr: 24, row1: 14, driftY: 40, topY: 64, below: 62, ticks: 9, words: true },
    mob:   { W: 340, H: 200, ml: 24, mr: 16, row1: 14, driftY: 0,  topY: 46, below: 54, ticks: 5, words: true }
  };
  function cfgOf(size, H) {
    var c = Object.assign({}, CFG[size] || CFG.col);
    if (H) c.H = H;
    c.axisY = c.H - c.below; c.x0 = c.ml; c.x1 = c.W - c.mr; c.size = size;
    return c;
  }
  function geo(cv, c) {
    var ax = cv.axis, sw = c.x1 - c.x0;
    function X(v) { return c.x0 + (v - ax.min) / (ax.max - ax.min) * sw; }
    var ym = cv.yMax || 1, ph = c.axisY - c.topY;
    var pts = cv.curve.map(function (p) { return [X(p.x), c.axisY - p.y / ym * ph]; });
    var zs = {}; SLOTS.forEach(function (k) { zs[k] = [c.x1, c.x1]; });
    (cv.zones || []).forEach(function (z) { var k = VN[z.verdict]; if (k) zs[k] = [X(Math.max(ax.min, z.from)), X(Math.min(ax.max, z.to))]; });
    return {
      pts: pts, my: X(cv.my), myLo: X(cv.myLo), myHi: X(cv.myHi), cut: X(cv.lastCut),
      drift: [X(cv.drift.from), X(cv.drift.to)], shade: [X(cv.shade.from), X(cv.shade.to)],
      zones: SLOTS.map(function (k) { return zs[k]; })
    };
  }
  function pathOf(pts) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L"); }

  function mkBell(host, c, id) {
    var svg = S("svg", { "class": "bell", viewBox: "0 0 " + c.W + " " + c.H, role: "img", focusable: "false", "aria-labelledby": id + "t " + id + "d", preserveAspectRatio: "xMidYMid meet" });
    var B = { svg: svg, c: c, id: id, raf: 0 };
    B.title = S("title", { id: id + "t" }, svg); B.desc = S("desc", { id: id + "d" }, svg);
    var defs = S("defs", null, svg);
    var pat = S("pattern", { id: id + "p", patternUnits: "userSpaceOnUse", width: 5, height: 8 }, defs);
    S("line", { x1: 0.5, x2: 0.5, y1: 0, y2: 8, "class": "pl" }, pat);
    var cp = S("clipPath", { id: id + "c" }, defs); B.clip = S("rect", { y: 0, height: c.H }, cp);
    B.area = S("path", { "class": "ar", fill: "url(#" + id + "p)", "clip-path": "url(#" + id + "c)" }, svg);
    B.axis = S("line", { "class": "ax", x1: c.x0, x2: c.x1, y1: c.axisY, y2: c.axisY }, svg);
    B.ticks = S("g", { "class": "tk" }, svg);
    B.zl = SLOTS.map(function (k) { return S("line", { "class": "zl z-" + k, y1: c.axisY + 24, y2: c.axisY + 24, "stroke-width": k === "lotto" ? 1 : 3 }, svg); });
    B.zw = S("g", { "class": "zwd" }, svg);
    B.curve = S("path", { "class": "cv" }, svg);
    B.drift = S("g", { "class": "dr" }, svg);
    B.dl = S("line", null, B.drift); B.dc1 = S("line", null, B.drift); B.dc2 = S("line", null, B.drift);
    B.cut = S("line", { "class": "cut", y1: c.row1, y2: c.axisY }, svg);
    B.gb = S("line", { "class": "gbd" }, svg);
    B.mlo = S("line", { "class": "mgl", y1: c.row1, y2: c.axisY }, svg);
    B.mhi = S("line", { "class": "mgl", y1: c.row1, y2: c.axisY }, svg);
    B.my = S("line", { "class": "my", y1: c.row1, y2: c.axisY }, svg);
    B.lab = S("g", { "class": "lb" }, svg);
    host.appendChild(svg);
    return B;
  }
  function applyG(B, G, cv) {
    var c = B.c, pts = G.pts;
    B.curve.setAttribute("d", pathOf(pts));
    B.area.setAttribute("d", pathOf(pts) + "L" + c.x1 + " " + c.axisY + "L" + c.x0 + " " + c.axisY + "Z");
    var a = Math.min(G.shade[0], G.shade[1]), b = Math.max(G.shade[0], G.shade[1]);
    B.clip.setAttribute("x", a.toFixed(2)); B.clip.setAttribute("width", Math.max(0, b - a).toFixed(2));
    B.cut.setAttribute("x1", G.cut.toFixed(2)); B.cut.setAttribute("x2", G.cut.toFixed(2));
    B.my.setAttribute("x1", G.my.toFixed(2)); B.my.setAttribute("x2", G.my.toFixed(2));
    B.mlo.setAttribute("x1", G.myLo.toFixed(2)); B.mlo.setAttribute("x2", G.myLo.toFixed(2));
    B.mhi.setAttribute("x1", G.myHi.toFixed(2)); B.mhi.setAttribute("x2", G.myHi.toFixed(2));
    B.gb.setAttribute("x1", G.myLo.toFixed(2)); B.gb.setAttribute("x2", G.myHi.toFixed(2)); B.gb.setAttribute("y1", c.row1 + 12); B.gb.setAttribute("y2", c.row1 + 12);
    B.zl.forEach(function (l, i) { l.setAttribute("x1", G.zones[i][0].toFixed(2)); l.setAttribute("x2", G.zones[i][1].toFixed(2)); });
    var dy = c.driftY || c.topY - 12;
    B.dl.setAttribute("x1", G.drift[0].toFixed(2)); B.dl.setAttribute("x2", G.drift[1].toFixed(2)); B.dl.setAttribute("y1", dy); B.dl.setAttribute("y2", dy);
    B.dc1.setAttribute("x1", G.drift[0].toFixed(2)); B.dc1.setAttribute("x2", G.drift[0].toFixed(2)); B.dc1.setAttribute("y1", dy - 3); B.dc1.setAttribute("y2", dy + 3);
    B.dc2.setAttribute("x1", G.drift[1].toFixed(2)); B.dc2.setAttribute("x2", G.drift[1].toFixed(2)); B.dc2.setAttribute("y1", dy - 3); B.dc2.setAttribute("y2", dy + 3);
  }
  function fmt(v, d) { return Number(v).toFixed(d); }
  function approxW(t, fs) {
    var w = 0, i, ch;
    for (i = 0; i < t.length; i++) { ch = t.charCodeAt(i); w += ch > 0x2E80 ? fs : (ch === 32 ? fs * 0.3 : (ch >= 48 && ch <= 57) || ch === 46 ? fs * 0.56 : fs * 0.6); }
    return w;
  }
  function textW(B, node, t, fs) {
    try { var w = node.getBBox().width; if (w > 0) return w; } catch (e) { /* 그려지지 않은 상태 */ }
    return approxW(t, fs);
  }
  function drawLabels(B, cv, G, opt) {
    var c = B.c, lab = B.lab, d = cv.axis.unit === "등급" ? 2 : 1, ch = cv.chance, wide = CH.wide(ch);
    while (lab.firstChild) lab.removeChild(lab.firstChild);
    lab.style.display = "";
    var placed = [], vx = [G.myLo, G.myHi, G.cut, G.my];
    function put(cls, t, ownerX, y, side, lineBox) {
      var tx = S("text", { "class": cls, y: y + 4.5 }, lab); tx.textContent = t;
      var fs = cls === "bl" ? 13 : 12, w = textW(B, tx, t, fs), x, anchor;
      function pos(s) {
        if (s === "l") { var e = Math.min.apply(null, vx) - 9; return [e - w, e]; }
        var st = Math.max.apply(null, vx) + 9; return [st, st + w];
      }
      var p = pos(side);
      if (p[0] < 2) { side = "r"; p = pos("r"); } else if (p[1] > c.W - 2) { side = "l"; p = pos("l"); }
      var yy = y, k = 0;
      function hit(rx) { return placed.some(function (q) { return !(rx[1] + 4 < q.x1 || rx[0] - 4 > q.x2 || yy + 8 < q.y1 || yy - 8 > q.y2); }); }
      while (hit(p) && k < 2) { yy += 16; k++; }
      tx.setAttribute("y", yy + 4.5);
      if (side === "l") { tx.setAttribute("text-anchor", "end"); tx.setAttribute("x", p[1].toFixed(1)); } else { tx.setAttribute("text-anchor", "start"); tx.setAttribute("x", p[0].toFixed(1)); }
      var from = side === "l" ? p[1] : p[0], to = ownerX;
      S("line", { "class": "ld", x1: Math.min(from + (side === "l" ? 3 : -3), to).toFixed(1), x2: Math.max(from + (side === "l" ? 3 : -3), to).toFixed(1), y1: yy, y2: yy }, lab);
      S("circle", { "class": "ld-dot", cx: to.toFixed(1), cy: yy, r: 1.6 }, lab);
      placed.push({ x1: p[0], x2: p[1], y1: yy - 8, y2: yy + 8 });
      return { x: p, y: yy, side: side };
    }
    var gach = (ch.flags || []).indexOf("est") >= 0 && cv.myHi - cv.myLo > 1e-6;
    var myT = gach ? "원점수 추정 " + fmt(cv.myLo, d) + "~" + fmt(cv.myHi, d) : "내 점수 " + fmt(cv.my, d);
    var cutT = (cv.cutLabel || "작년 컷") + " " + fmt(cv.lastCut, d);
    var myFirst = G.my <= G.cut;
    if (myFirst) { put("bl", myT, gach ? G.myLo : G.my, c.row1, "l"); put("bl bcl", cutT, G.cut, c.row1, "r"); }
    else { put("bl", myT, gach ? G.myHi : G.my, c.row1, "r"); put("bl bcl", cutT, G.cut, c.row1, "l"); }
    /* 공통 이동 · 범위 넓음 */
    if (c.driftY && c.size === "sheet") {
      if (wide) {
        var tw = S("text", { "class": "bd halo", x: c.x0 + 2, y: c.driftY + 4.5, "text-anchor": "start" }, lab); tw.textContent = WIDE_MSG;
      } else {
        var half = (cv.drift.to - cv.drift.from) / 2, dt = "컷 전체가 ±" + Number(half.toFixed(2)) + (cv.axis.unit === "등급" ? "등급" : "점") + " 움직일 수 있어요";
        var tx = S("text", { "class": "bd halo", y: c.driftY + 4.5 }, lab); tx.textContent = dt;
        var w = textW(B, tx, dt, 12), rightX = G.drift[1] + 10, leftX = G.drift[0] - 10 - w;
        function clash(a, b) { return vx.some(function (x) { return x > a - 4 && x < b + 4; }); }
        var useR = rightX + w <= c.W - 2 && !clash(rightX, rightX + w);
        if (!useR && leftX >= 2 && !clash(leftX, leftX + w)) { tx.setAttribute("text-anchor", "end"); tx.setAttribute("x", (G.drift[0] - 10).toFixed(1)); S("line", { "class": "ld", x1: G.drift[0] - 7, x2: G.drift[0], y1: c.driftY, y2: c.driftY }, lab); }
        else if (rightX + w <= c.W - 2) { tx.setAttribute("text-anchor", "start"); tx.setAttribute("x", rightX.toFixed(1)); S("line", { "class": "ld", x1: G.drift[1], x2: G.drift[1] + 7, y1: c.driftY, y2: c.driftY }, lab); }
        else { tx.setAttribute("text-anchor", "end"); tx.setAttribute("x", (G.drift[0] - 10).toFixed(1)); S("line", { "class": "ld", x1: G.drift[0] - 7, x2: G.drift[0], y1: c.driftY, y2: c.driftY }, lab); }
      }
    }
  }
  function drawStatic(B, cv, G) {
    var c = B.c, ax = cv.axis, tk = B.ticks, zw = B.zw, i;
    while (tk.firstChild) tk.removeChild(tk.firstChild);
    while (zw.firstChild) zw.removeChild(zw.firstChild);
    var ts = ax.ticks || [], pick = ts;
    if (ts.length > c.ticks) { pick = []; for (i = 0; i < c.ticks; i++) pick.push(ts[Math.round(i * (ts.length - 1) / (c.ticks - 1))]); }
    pick.forEach(function (v) {
      var x = c.x0 + (v - ax.min) / (ax.max - ax.min) * (c.x1 - c.x0);
      S("line", { x1: x.toFixed(1), x2: x.toFixed(1), y1: c.axisY, y2: c.axisY + 5 }, tk);
      var t = S("text", { x: x.toFixed(1), y: c.axisY + 17, "text-anchor": "middle" }, tk); t.textContent = String(v);
    });
    if (c.words) {
      var names = { good: "안정", ok: "적정", "try": "소신", hard: "도전", lotto: "로또" };
      var susi = ax.unit === "등급"; if (susi) names = { good: "안정", ok: "적정", "try": "소신", hard: "상향", lotto: "" };
      SLOTS.forEach(function (k, j) {
        var z = G.zones[j], w = z[1] - z[0]; if (!names[k] || w < 26) return;
        var t = S("text", { "class": "zt vz-" + k, x: ((z[0] + z[1]) / 2).toFixed(1), y: c.axisY + 44, "text-anchor": "middle" }, zw); t.textContent = names[k];
      });
    }
  }
  /* host 에 종 곡선을 그린다. 같은 host 는 SVG 를 다시 만들지 않고 값만 고친다.
     opt: {size:'col'|'sheet'|'mob', H, animate, title} */
  CT.bell = function (host, cv, opt) {
    opt = opt || {};
    var size = opt.size || "col", c = cfgOf(size, opt.H), B = host.__bell;
    if (!B || B.c.size !== size || B.c.H !== c.H) {
      host.innerHTML = ""; B = host.__bell = mkBell(host, c, "bl" + (++uid));
    }
    var G = geo(cv, c), ch = cv.chance, wide = CH.wide(ch), old = B.G, oldCv = B.cv, same = old && oldCv && Object.keys(G).every(function (k) { return shaped(old[k], G[k]); });
    /* 축 눈금이 바뀌면 움직이는 곡선과 눈금이 어긋나므로 그때는 한 번에 바꾼다 */
    if (same && !(oldCv.axis && oldCv.axis.min === cv.axis.min && oldCv.axis.max === cv.axis.max) ) same = false;
    B.svg.setAttribute("class", "bell " + CH.vcls(ch) + (wide ? " wide" : "") + (size === "sheet" ? " sh" : ""));
    B.area.style.display = wide ? "none" : "";
    B.drift.style.display = wide || !c.driftY ? "none" : "";
    var gach = (ch.flags || []).indexOf("est") >= 0 && cv.myHi - cv.myLo > 1e-6;
    B.mlo.style.display = B.mhi.style.display = B.gb.style.display = gach ? "" : "none";
    B.title.textContent = (opt.title || "컷 통과 추정") + " — 올해 컷 추정 분포";
    B.desc.textContent = wide ? WIDE_MSG : ch.sentence;
    B.svg.setAttribute("data-x0", c.x0); B.svg.setAttribute("data-x1", c.x1);
    B.svg.setAttribute("data-amin", cv.axis.min); B.svg.setAttribute("data-amax", cv.axis.max);
    B.cv = cv;
    function settle() {
      B.G = G;
      drawStatic(B, cv, G); drawLabels(B, cv, G);
      B.svg.setAttribute("data-my", cv.my); B.svg.setAttribute("data-settled", "1");
    }
    if (same && opt.animate && !reduced()) {
      B.svg.setAttribute("data-settled", "0");
      var from = old;
      B.G = from;
      /* 글자·이름표도 매 프레임 곡선과 같이 옮긴다(숨겼다 다시 그리면 한두 프레임 비어 보인다) */
      tween(B, function (e) { var g = lerpG(from, G, e); applyG(B, g, cv); drawStatic(B, cv, g); drawLabels(B, cv, g); }, function () { applyG(B, G, cv); settle(); }, 200);
    } else {
      if (B.raf) { cancelAnimationFrame(B.raf); B.raf = 0; }
      applyG(B, G, cv); settle();
    }
    return B;
  };

  /* 그림 한 장: 번호·제목 + 곡선 + 아래 글. o: {n, title, row(이름), cv, size, H, animate, key(바뀐 값 표시 열쇠), unitWord} */
  CT.bellFig = function (host, o) {
    var F = host.__bf;
    if (!F) {
      host.innerHTML = '<figure class="bf"><figcaption class="figno"><b></b><span class="x"></span></figcaption><div class="bsvg"></div><div class="bcap"></div></figure>';
      F = host.__bf = { cap: host.querySelector(".figno"), svg: host.querySelector(".bsvg"), txt: host.querySelector(".bcap") };
    }
    F.cap.querySelector("b").textContent = o.n; F.cap.querySelector(".x").textContent = o.title;
    var cv = o.cv;
    if (!cv.ok) {
      F.svg.hidden = true;
      F.txt.innerHTML = '<p class="bs">' + esc(cv.reason) + "</p>";
      return;
    }
    F.svg.hidden = false;
    CT.bell(F.svg, cv, { size: o.size, H: o.H, animate: o.animate, title: o.row });
    var ch = cv.chance, wide = CH.wide(ch), h = "", inline = !(o.size === "sheet");
    h += '<p class="bv"><span class="vw ' + CH.vcls(ch) + '">' + esc(ch.verdictLabel) + '</span> · <span class="ctl">컷 통과 추정</span> ' + CH.val(ch, o.key) + "</p>";
    h += '<p class="bs">' + (wide ? esc(WIDE_MSG) : esc(ch.sentence)) + "</p>";
    if (inline && !wide) {
      var half = (cv.drift.to - cv.drift.from) / 2;
      h += '<p class="bs">컷 전체가 ±' + Number(half.toFixed(2)) + (cv.axis.unit === "등급" ? "등급" : "점") + " 움직일 수 있어요.</p>";
    }
    (ch.notes || []).forEach(function (n) { h += '<p class="note">' + esc(n) + "</p>"; });
    h += '<p class="bm">' + esc(EP.chance.meta.method) + "</p>";
    F.txt.innerHTML = h;
  };

  /* ---------- 줄자 ---------- */
  CT.modelJ = function (port) {
    return {
      rows: port.guns.map(function (g) {
        var items = g.items.map(function (it) { return { id: it.row.id, top: !!it.top, ch: it.chance, u: it.row.u, d: it.row.d }; });
        var top = items.filter(function (t) { return t.top; })[0] || items[0] || null;
        return { key: g.gun, label: g.gun + "군", items: items, top: top, uni: top && top.u, unit: top && top.d };
      }),
      note: port.note
    };
  };
  CT.modelS = function (list) {
    return {
      rows: list.map(function (p) {
        var it = { id: p.school.key, top: true, ch: p.best.chance, u: p.school.u, d: p.best.major.m, adm: p.school.adm };
        return { key: p.school.key, label: "", items: [it], top: it, uni: p.school.u, unit: p.school.adm + " · " + p.best.major.m };
      }),
      note: ""
    };
  };
  function namesHtml(r) {
    var t = r.top;
    if (!t) return '<div class="rk-name"><span class="gunl">' + esc(r.label) + '</span><span class="unit t3">추천할 곳이 없어요</span></div>';
    return '<div class="rk-name">' + (r.label ? '<span class="gunl">' + esc(r.label) + "</span>" : "") + '<span class="uni">' + esc(r.uni) + '</span><span class="unit">' + esc(r.unit) + '</span> <span class="vw ' + CH.vcls(t.ch) + '">' + esc(t.ch.verdictLabel) + "</span></div>";
  }
  function listHtml(model, o) {
    var h = '<div class="rk-list">';
    model.rows.forEach(function (r) {
      var t = r.top;
      h += '<div class="rkm">' + (r.label ? '<span class="gunl">' + esc(r.label) + "</span> " : "");
      if (!t) { h += '<span class="t3">추천할 곳이 없어요</span></div>'; return; }
      h += '<b class="uni">' + esc(r.uni) + " " + esc(r.unit) + '</b><div class="rkm2"><span class="vw ' + CH.vcls(t.ch) + '">' + esc(t.ch.verdictLabel) + "</span> · " + CT.bar(t.ch, 96) + " " + CH.val(t.ch, "ch:" + (o.fxp || "rk") + ":" + t.id) + "</div>";
      var rest = r.items.filter(function (x) { return x !== t; });
      if (rest.length && !o.nomore) {
        h += '<details class="rkmore"><summary>외 ' + rest.length + "곳</summary><ul>" + rest.map(function (x) {
          return "<li>" + esc(x.u) + " " + esc(x.d) + ' · <span class="vw ' + CH.vcls(x.ch) + '">' + esc(x.ch.verdictLabel) + "</span> · " + CT.bar(x.ch, 60) + " " + CH.val(x.ch) + "</li>";
        }).join("") + "</ul></details>";
      }
      h += "</div>";
    });
    return h + "</div>";
  }
  function pxOf(p, W, pad) { return pad + p / 100 * (W - 2 * pad); }
  /* host 에 줄자. model: modelJ/modelS. o: {static, animate, fxp, onDot(btn,item), nomore, nameAll} */
  CT.ruler = function (host, model, o) {
    o = o || {};
    host.__rkLast = { model: model, o: o };
    if (!host.__rkWatch && window.ResizeObserver) {
      host.__rkWatch = new ResizeObserver(function () {
        var pl = host.querySelector(".rk-plot"), last = host.__rkLast;
        if (!last || !host.clientWidth) return;
        var nar = EPC.mq("(max-width:700px)"), has = !!host.querySelector(".rk-list"), mism = (nar !== has) || (!nar && (!pl || !host.__rk || Math.abs(pl.clientWidth - host.__rk.W) > 2));
        if (mism) CT.ruler(host, last.model, Object.assign({}, last.o, { animate: false }));
      });
      host.__rkWatch.observe(host);
    }
    if (!host.clientWidth) { return false; }
    if (EPC.mq("(max-width:700px)")) {
      host.__rk = null; host.innerHTML = listHtml(model, o); return true;
    }
    var sig = model.rows.map(function (r) { return r.key + ":" + r.items.map(function (x) { return x.id; }).join(","); }).join("|");
    var R = host.__rk;
    if (R && R.sig === sig && host.querySelector(".rk-plot") && Math.abs(host.querySelector(".rk-plot").clientWidth - R.W) <= 2) {
      return update(host, R, model, o);
    }
    host.innerHTML = '<div class="rk"><div class="rk-ax"><div></div><div class="rk-plot"></div><div></div></div>' + model.rows.map(function (r) {
      return '<div class="rk-row" data-k="' + esc(r.key) + '">' + namesHtml(r) + '<div class="rk-plot"></div><div class="rk-txt"></div></div>';
    }).join("") + "</div>";
    var W = host.querySelector(".rk-plot").clientWidth;
    if (!W) return false;
    R = host.__rk = { sig: sig, W: W, rows: {} };
    var pad = 16, svgH = 40;
    var ax = host.querySelector(".rk-ax .rk-plot");
    var as = S("svg", { viewBox: "0 0 " + W + " 18", width: W, height: 18, "class": "rk-svg", "aria-hidden": "true", focusable: "false" }, ax);
    [0, 25, 50, 75, 100].forEach(function (p, i) {
      var x = pxOf(p, W, pad), t = S("text", { x: x, y: 13, "text-anchor": i === 0 ? "middle" : "middle" }, as); t.textContent = p + (p === 100 ? "%" : "");
    });
    model.rows.forEach(function (r) {
      var rowEl = host.querySelector('.rk-row[data-k="' + (window.CSS && CSS.escape ? CSS.escape(r.key) : r.key) + '"]'), plot = rowEl.querySelector(".rk-plot");
      var svg = S("svg", { viewBox: "0 0 " + W + " " + svgH, width: W, height: svgH, "class": "rk-svg", "aria-hidden": "true", focusable: "false" }, plot);
      [0, 25, 50, 75, 100].forEach(function (p) { var x = pxOf(p, W, pad); S("line", { "class": "gd", x1: x, x2: x, y1: 0, y2: svgH }, svg); });
      var RR = R.rows[r.key] = { items: {}, top: r.top && r.top.id };
      r.items.forEach(function (it) {
        var E = RR.items[it.id] = {};
        var wide = CH.wide(it.ch);
        if (wide) { if (it.top) { var t = S("text", { "class": "wd", x: W / 2, y: 24, "text-anchor": "middle" }, svg); t.textContent = "범위 넓음"; } return; }
        var cls = CH.vcls(it.ch);
        if (it.top) {
          var g = S("g", { "class": "rg " + cls }, svg);
          E.line = S("line", { y1: 20, y2: 20 }, g); E.cl = S("line", { y1: 15, y2: 25 }, g); E.cr = S("line", { y1: 15, y2: 25 }, g);
        }
        E.circle = S("circle", { cy: 20, r: 3.5, "class": "dt " + cls + (it.top ? " on" : "") }, svg);
        if (!o.static) {
          var b = document.createElement("button"); b.type = "button"; b.className = "dot"; b.setAttribute("data-id", it.id);
          plot.appendChild(b); E.btn = b;
          if (o.onDot) o.onDot(b, it);
        }
      });
      if (o.static) return;
    });
    return update(host, R, model, o, true);
  };
  function update(host, R, model, o, fresh) {
    var W = R.W, pad = 16, goal = {}, cur = {};
    model.rows.forEach(function (r) {
      var RR = R.rows[r.key], rowEl = host.querySelector('.rk-row[data-k="' + (window.CSS && CSS.escape ? CSS.escape(r.key) : r.key) + '"]');
      if (!RR || !rowEl) return;
      rowEl.querySelector(".rk-name").outerHTML = namesHtml(r);
      var tx = rowEl.querySelector(".rk-txt");
      tx.innerHTML = r.top ? CH.val(r.top.ch, "ch:" + (o.fxp || "rk") + ":" + r.top.id) : "";
      r.items.forEach(function (it) {
        var E = RR.items[it.id]; if (!E || !E.circle) return;
        var s = CH.span(it.ch), cx = pxOf(it.ch.centerPct, W, pad);
        var g = { cx: cx, a: pxOf(s.a, W, pad), b: pxOf(s.b, W, pad) };
        goal[r.key + "|" + it.id] = g;
        E.item = it;
        var cls = CH.vcls(it.ch);
        E.circle.setAttribute("class", "dt " + cls + (it.top ? " on" : ""));
        if (E.line) E.line.parentNode.setAttribute("class", "rg " + cls);
        if (E.btn) {
          E.btn.__item = it;
          E.btn.setAttribute("aria-label", it.u + " " + it.d + ", " + it.ch.verdictLabel + ", 컷 통과 추정 " + CH.text(it.ch));
        }
        cur[r.key + "|" + it.id] = R.last && R.last[r.key + "|" + it.id] ? R.last[r.key + "|" + it.id] : g;
        E.s = s;
      });
    });
    function paint(vals) {
      model.rows.forEach(function (r) {
        var RR = R.rows[r.key]; if (!RR) return;
        r.items.forEach(function (it) {
          var E = RR.items[it.id], v = vals[r.key + "|" + it.id]; if (!E || !E.circle || !v) return;
          E.circle.setAttribute("cx", v.cx.toFixed(2));
          if (E.btn) E.btn.style.left = (v.cx - 11).toFixed(2) + "px";
          if (E.line) {
            var s = E.s, a = Math.max(2, Math.min(v.a, W - 2)), b = Math.max(a + 4, Math.min(v.b, W - 2));
            E.line.setAttribute("x1", a.toFixed(2)); E.line.setAttribute("x2", b.toFixed(2));
            E.cl.setAttribute("x1", a.toFixed(2)); E.cl.setAttribute("x2", a.toFixed(2)); E.cl.style.display = s.oL ? "none" : "";
            E.cr.setAttribute("x1", b.toFixed(2)); E.cr.setAttribute("x2", b.toFixed(2)); E.cr.style.display = s.oR ? "none" : "";
          }
        });
      });
    }
    if (R.raf) { cancelAnimationFrame(R.raf); R.raf = 0; }
    if (!fresh && o.animate && !reduced() && R.last) {
      var from = {}; Object.keys(goal).forEach(function (k) { from[k] = cur[k]; });
      tween(R, function (e) {
        var v = {}; Object.keys(goal).forEach(function (k) { v[k] = lerpG(from[k], goal[k], e); }); paint(v);
      }, function () { paint(goal); }, 200);
    } else paint(goal);
    R.last = goal;
    return true;
  }
})();
