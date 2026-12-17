/* ep-chance.js — EP.chance (컷 통과 추정)
 * 뜻: "합격 확률"이 아니다. 올해(다음) 컷이 내 점수 이하로 올 가능성의 추정 범위(lo~hi)다. 출력은 항상 범위이고, 화면 글자는 이 파일이 만든다.
 * 모형·모수·검사 결과: ENGINE.md 10장, tools/chance_backtest.js (모수는 거기서 잰 값이고 `node tools/chance_backtest.js --check`가 이 파일의 상수와 맞는지 본다).
 * 불러오는 순서: ep-jungsi.js·ep-susi.js 뒤. 둘 중 하나만 있어도 된다. 전부 순수 함수, 아무것도 저장하지 않는다. 문자열은 평문.
 * 기존 엔진 출력은 읽기만 하고 바꾸지 않는다.
 * 2026-12-16: jungsi-base2027.js 를 불러오면 row.cut70 은 올해 예측선(배치참고표 2곳 평균)이다. 모형(σ)은 그대로 두고 문장의 이름만 바꾼다(row.base27).
 */
(function (root) {
"use strict";
var EP = root.EP = root.EP || {};

/* ---------- 수치 ---------- */
function erfc(x) {
  var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
  var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
}
function Phi(z) { return 0.5 * erfc(-z / Math.SQRT2); }
function phi(z) { return Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); }
/* 꼬리 보정 분포의 누적: 폭 σ 의 종 (1−w) + 폭 3σ 의 종 w */
function Fc(x, sg, w) { return (1 - w) * Phi(x / sg) + w * Phi(x / (3 * sg)); }
function dens(x, sg, w) { return (1 - w) * phi(x / sg) / sg + w * phi(x / (3 * sg)) / (3 * sg); }
function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
function rnd(v, n) { var k = Math.pow(10, n); return Math.round(v * k) / k; }

/* ---------- 모수 (tools/chance_backtest.js 가 잰 값. 소수 둘째 자리) ---------- */
/*PARAMS_BEGIN*/
var PARAMS = {
  jungsi: {
    bands: [
      { k: 'T1', min: 92, sigma: 1.95, s: 1.25, n: 196, unis: 9, confidence: 'normal', capped: false },
      { k: 'T2', min: 85, sigma: 2.9, s: 0.74, n: 115, unis: 12, confidence: 'normal', capped: false },
      { k: 'T3', min: null, sigma: 3.05, s: 3.05, n: 233, unis: 8, confidence: 'normal', capped: true }
    ],
    kQuota: 2, w: 0.04
  },
  susi: {
    bands: [
      { k: 'G1', min: 0, max: 1.5, sigma: 0.18, m: 0, s: 0.1, n: 291, confidence: 'normal' },
      { k: 'G2', min: 1.5, max: 2, sigma: 0.28, m: 0, s: 0.1, n: 661, confidence: 'normal' },
      { k: 'G3', min: 2, max: 3, sigma: 0.37, m: 0, s: 0.1, n: 2777, confidence: 'normal' },
      { k: 'G4', min: 3, max: 4, sigma: 0.41, m: 0, s: 0.1, n: 3078, confidence: 'normal' },
      { k: 'G5', min: 4, max: null, sigma: 0.6, m: -0.28, s: 0.1, n: 2185, confidence: 'normal' }
    ],
    s: 0.1, w: 0.04
  }
};
/*PARAMS_END*/
/*BT_BEGIN*/
var BACKTEST = {"measured":"2026-12-02","tool":"tools/chance_backtest.js","jungsi":{"pairs":544,"pairsA":260,"pairsB":284,"pairsAvgOnly":190,"widthCheck":{"c50":0.59,"c80":0.79,"N":544,"pass50":"45~65%","pass80":"74~88%"},"rangeCheck":[{"k":"T1","pass":8,"of":9,"need":7,"s0":1,"s":1.25,"confidence":"normal","cells":[[-7,0,0,1,3,1],[-4,1,3,9,15,0],[-3,2,7,19,22,1],[-1,13,31,55,54,1],[0,27,50,73,77,1],[0.5,35,60,81,79,1],[2,65,84,94,98,1],[3,81,93,98,98,1],[5,96,99,99,100,1]]},{"k":"T2","pass":9,"of":9,"need":7,"s0":0.74,"s":0.74,"confidence":"normal","cells":[[-7,1,2,2,5,1],[-4,6,9,14,13,1],[-3,11,16,23,15,1],[-1,28,37,47,31,1],[0,40,50,60,52,1],[0.5,47,57,66,56,1],[2,66,75,82,81,1],[3,77,84,89,91,1],[5,92,95,97,97,1]]},{"k":"T3","pass":8,"of":9,"need":7,"s0":2.84,"s":3.05,"confidence":"normal","cells":[[-7,1,2,11,1,1],[-4,2,10,38,2,1],[-3,3,17,51,2,1],[-1,10,38,74,6,1],[0,17,50,83,12,0],[0.5,21,56,87,17,1],[2,37,74,94,37,1],[3,49,83,97,52,1],[5,73,94,99,69,1]]}],"cellFormat":"[e, lo%, center%, hi%, 실제%, 통과(1/0)]"},"susi":{"pairs":{"c2324":4470,"c2425":4522},"test2425":[{"k":"G1","n":159,"cover50":0.54,"cover80":0.69,"pass":5,"of":5,"need":4},{"k":"G2","n":346,"cover50":0.73,"cover80":0.89,"pass":4,"of":5,"need":4},{"k":"G3","n":1425,"cover50":0.63,"cover80":0.83,"pass":4,"of":5,"need":4},{"k":"G4","n":1546,"cover50":0.56,"cover80":0.8,"pass":5,"of":5,"need":4},{"k":"G5","n":1046,"cover50":0.6,"cover80":0.83,"pass":5,"of":5,"need":4}],"mae":{"last":0.351,"mean2":0.354,"n":4136}}};
/*BT_END*/

/* ---------- 글 ---------- */
var NOTES = {
  cut70: "70%컷은 최종 등록자 열 명 중 일곱째 점수라, 컷 아래에서 붙은 사람도 있어요.",
  est: (typeof SCORE2027 !== "undefined" ? "원점수로 추정한 점수라 범위를 조금 넓게 잡았어요." : "가채점 추정이라 범위를 넓게 잡았어요."),
  smallQuota: "모집 인원이 적어 범위가 넓어요.",
  wide: "근거 자료가 적어 범위가 넓어요.",
  gradeOnly: "등급만으로 본 범위예요. 서류·면접은 넣지 않았어요.",
  grade5: "9등급제 3개년 컷이에요. 2027 고3은 5등급제라 그대로 견줄 수 없어요.",
  noCombined: "세 곳의 컷은 같이 움직여서, 하나라도 붙을 확률은 내지 않아요."
};
if (EP.susiLines && EP.susiLines.caveat) NOTES.grade5 = EP.susiLines.caveat + " 2027 고3은 5등급제라 그대로 견줄 수 없어요.";
var METHOD = (typeof BASE2027 !== "undefined" ? "기준선을 가운데에 두고, 컷이 해마다 움직인 폭으로 추정한 범위예요." : "작년 컷이 해마다 움직인 폭으로 추정한 범위예요.") + " 합격을 보장하지 않아요.";
var LABEL = "컷 통과 추정";
var VERDICT_ORDER = ['good', 'ok', 'try', 'hard', 'lotto'];
var VERDICT_LABEL = { good: '안정', ok: '적정', 'try': '소신', hard: '도전', lotto: '로또' };

function sgn(v, d) { // 부호 있는 숫자 글자 (−는 U+2212)
  var t = Math.abs(v).toFixed(d);
  if (Number(t) === 0) return (0).toFixed(d);
  return (v < 0 ? '−' : '+') + t;
}
function josa(text) { return /이상$/.test(text) ? '으로' : '로'; }

/* ---------- 화면 글자 규칙 ---------- */
function format(lo, hi) {
  if (typeof lo !== 'number' || typeof hi !== 'number' || isNaN(lo) || isNaN(hi)) return { text: '', loPct: 5, hiPct: 5 };
  if (lo > hi) { var tmp = lo; lo = hi; hi = tmp; }
  var lp = clamp(lo, 0, 1) * 100, hp = clamp(hi, 0, 1) * 100;
  var lo5 = Math.floor(lp / 5 + 1e-9) * 5, hi5 = Math.ceil(hp / 5 - 1e-9) * 5;
  var text;
  if (hi5 <= 5) text = '5% 아래';
  else if (lo5 >= 90) text = '90% 이상';
  else {
    if (hi5 - lo5 < 10) { lo5 -= 5; hi5 += 5; }               // 폭이 10 미만이면 바깥으로 5씩
    lo5 = Math.max(0, lo5); hi5 = Math.min(100, hi5);
    if (lo5 < 5 && hi5 > 95) text = '5% 아래에서 90% 이상까지';
    else if (lo5 < 5) text = '약 ' + hi5 + '% 아래';
    else if (hi5 > 95) text = '약 ' + lo5 + '% 이상';
    else text = '약 ' + lo5 + '~' + hi5 + '%';
  }
  return { text: text, loPct: clamp(lo5, 5, 95), hiPct: clamp(hi5, 5, 95) };
}
function centerPctOf(c) { return clamp(Math.round(c * 100), 1, 99); }

/* ---------- 정시 ---------- */
function jBand(cut) {
  var b = PARAMS.jungsi.bands;
  return cut >= 92 ? b[0] : cut >= 85 ? b[1] : b[2];
}
function halfWidth(c) {
  if (!c || !c.est || typeof c.est.lo !== 'number' || typeof c.est.hi !== 'number') return 0;
  return Math.max(0, (c.est.hi - c.est.lo) / 2);
}
function estHalf(run) { // 가채점 반폭 h
  if (!run || !run.estChips || !run.estChips.length) return 0;
  var by = {}; run.estChips.forEach(function (c) { by[c.key] = c; });
  var ht;
  if (run.tamTop != null) { // 탐구 1과목 반영 — 쓰인 한 과목
    var pick = [by.t1, by.t2].filter(function (c) { return c && c.est; }).filter(function (c) { return c.est.use === run.tamTop; })[0];
    ht = halfWidth(pick);
  } else ht = (halfWidth(by.t1) + halfWidth(by.t2)) / 2;
  return (halfWidth(by.kor) + halfWidth(by.math) + ht) / 3;
}
function jReason(row) {
  if (!row) return "자료가 없어요.";
  if (row.rural) return "농어촌 전형은 추정하지 않아요.";
  switch (row.status) {
    case 'practical': return "실기 반영이라 추정하지 않아요.";
    case 'norecruit': return "2027 정시 모집이 없어서 추정하지 않아요.";
    case 'hold': return "과목 선택이 필요해 판정이 보류돼서 추정하지 않아요.";
    case 'range': return (row.base27 ? "올해 예측선" : "작년 컷") + "과 차이가 −7점보다 커서 판정 범위 밖이라 추정하지 않아요.";
    case 'reflect': return "반영 영역이 달라 비교할 수 없어서 추정하지 않아요.";
    case 'hakjong': return "학생부위주 전형이라 추정하지 않아요.";
    case 'pending': return "점수를 모두 넣으면 추정을 낼 수 있어요.";
  }
  if (row.verdict == null) return "판정이 없어서 추정하지 않아요.";
  if (row.cut70 == null) return "작년 컷 자료가 없어서 추정하지 않아요.";
  if (row.effDiff == null) return "점수를 모두 넣으면 추정을 낼 수 있어요.";
  return null;
}
function jungsiRow(row, run) {
  var why = jReason(row);
  if (why) return { ok: false, reason: why };
  var P = jBand(row.cut70), small = row.quota != null && row.quota <= 5;
  var sg = P.sigma * (small ? PARAMS.jungsi.kQuota : 1), w = PARAMS.jungsi.w, e = row.effDiff;
  var h = estHalf(run), est = !!((run && run.estChips && run.estChips.length) || row.estimated);
  var c = Fc(e, sg, w), lo = Fc(e - P.s - h, sg, w), hi = Fc(e + P.s + h, sg, w);
  var f = format(lo, hi), my = rnd(row.cut70 + e, 2);
  var flags = [], notes = [];
  if (est) { flags.push('est'); notes.push(NOTES.est); }
  if (small) { flags.push('smallQuota'); notes.push(NOTES.smallQuota); }
  if (P.confidence === 'wide') { flags.push('wide'); notes.push(NOTES.wide); }
  return {
    ok: true, text: f.text, loPct: f.loPct, hiPct: f.hiPct, centerPct: centerPctOf(c),
    verdict: row.verdict, verdictLabel: row.verdictLabel || VERDICT_LABEL[row.verdict] || '',
    e: e, my: my, cut: row.cut70, band: P.k, sigma: rnd(sg, 3), s: P.s, h: rnd(h, 3), confidence: P.confidence, flags: flags, notes: notes,
    sentence: "올해 70%컷이 " + my.toFixed(1) + " 이하로 내려올 가능성을 " + f.text + josa(f.text) + " 추정해요. " + (row.base27 ? "올해 예측선 " : "작년 컷 ") + Number(row.cut70).toFixed(1) + ", 차이 " + sgn(e, 1) + ".",
    raw: { lo: lo, center: c, hi: hi }
  };
}

/* 축 눈금 */
function niceTicks(min, max, steps) {
  var span = max - min, step = steps[steps.length - 1], i;
  for (i = 0; i < steps.length; i++) if (span / steps[i] <= 8) { step = steps[i]; break; }
  var ticks = [], t = Math.ceil(min / step - 1e-9) * step;
  for (; t <= max + 1e-9; t += step) ticks.push(rnd(t, 4));
  return ticks;
}
function curvePoints(min, max, n, fn) {
  var out = [], yMax = 0, i, x, y;
  n = Math.max(3, n | 0);
  for (i = 0; i < n; i++) { x = min + (max - min) * i / (n - 1); y = fn(x); if (y > yMax) yMax = y; out.push({ x: rnd(x, 4), y: y }); }
  return { curve: out, yMax: yMax };
}
function jungsiCurve(row, run, opt) {
  var ch = jungsiRow(row, run); if (!ch.ok) return ch;
  var points = (opt && opt.points) || 81, w = PARAMS.jungsi.w, sg = ch.sigma, c = row.cut70, my = ch.my, h = ch.h;
  var lo = Math.max(0, Math.floor(Math.min(c - 4 * sg, my - h - 0.5, c - ch.s))), hi = Math.min(100, Math.ceil(Math.max(c + 4 * sg, my + h + 0.5, c + ch.s)));
  var cp = curvePoints(lo, hi, points, function (x) { return dens(x - c, sg, w); });
  var zs = [ // 컷이 이 자리에 오면 내 판정: e = my − 컷
    ['good', my - 0.5, null], ['ok', my - 0.5, my + 1], ['try', my + 1, my + 3], ['hard', my + 3, my + 4], ['lotto', my + 4, my + 7]
  ];
  var zones = [];
  zs.forEach(function (z) {
    var from = z[0] === 'good' ? lo : z[1], to = z[0] === 'good' ? z[1] : z[2];
    from = Math.max(lo, from); to = Math.min(hi, to);
    if (to > from + 1e-9) zones.push({ verdict: z[0], label: VERDICT_LABEL[z[0]], from: rnd(from, 3), to: rnd(to, 3) });
  });
  return {
    ok: true, axis: { min: lo, max: hi, ticks: niceTicks(lo, hi, [1, 2, 5, 10, 20]), unit: '백분위' },
    curve: cp.curve, yMax: cp.yMax, my: my, myLo: rnd(Math.max(lo, my - h), 3), myHi: rnd(Math.min(hi, my + h), 3), lastCut: c, cutLabel: row.base27 ? "올해 예측선" : "작년 컷",
    shade: { from: lo, to: my }, drift: { from: rnd(c - ch.s, 3), to: rnd(c + ch.s, 3) }, zones: zones, chance: ch
  };
}

function jungsiPortfolio(run, opt) {
  var perGun = (opt && opt.perGun) || 8, guns = ['가', '나', '다'];
  if (!run) return { ok: false, reason: "계산 결과가 없어요." };
  var topBy = {}, top = [];
  (run.topCombo || []).forEach(function (t) {
    var ch = jungsiRow(t.row, run); topBy[t.gun] = { row: t.row, chance: ch };
    top.push({ gun: t.gun, row: t.row, chance: ch });
  });
  var out = guns.map(function (g) {
    var seen = {}, items = [];
    var add = function (row, isTop) {
      if (!row || seen[row.id]) return; seen[row.id] = true;
      var ch = jungsiRow(row, run); if (!ch.ok) return;
      items.push({ row: row, top: isTop, chance: ch });
    };
    if (topBy[g]) add(topBy[g].row, true);
    ((run.comboDetail && run.comboDetail[g]) || []).forEach(function (p) { add(p.row, false); });
    items.sort(function (a, b) { return b.chance.raw.center - a.chance.raw.center; });
    if (items.length > perGun) { // 추천 행은 반드시 남긴다
      var keep = items.filter(function (x) { return x.top; }), rest = items.filter(function (x) { return !x.top; });
      items = keep.concat(rest.slice(0, Math.max(0, perGun - keep.length)));
      items.sort(function (a, b) { return b.chance.raw.center - a.chance.raw.center; });
    }
    return { gun: g, items: items };
  });
  var c = run.counts || {};
  return { ok: true, guns: out, top: top, counts: run.counts, usable: (c.good || 0) + (c.ok || 0), note: NOTES.noCombined };
}

/* ---------- 수시라인 ---------- */
function sBand(cut) {
  var b = PARAMS.susi.bands;
  return cut < 1.5 ? b[0] : cut < 2 ? b[1] : cut < 3 ? b[2] : cut < 4 ? b[3] : b[4];
}
function sVerdict(d) {
  if (d >= 0.3) return ['safe', '안정'];
  if (d > -0.3) return ['fit', '적정'];
  if (d >= -1.0) return ['reach', '소신'];
  return ['hard', '상향'];
}
function repCut(major) {
  if (major.cut != null) return major.cut;
  var g = major.g || [], i; for (i = 0; i < g.length; i++) if (g[i] != null) return g[i];
  return null;
}
function susiMajor(major, grade, cat) {
  if (!major) return { ok: false, reason: "학과 자료가 없어요." };
  if (typeof grade !== 'number' || isNaN(grade)) return { ok: false, reason: "내신 등급을 넣으면 추정을 낼 수 있어요." };
  var cut = repCut(major);
  if (cut == null || !(cut > 0)) return { ok: false, reason: "컷 자료가 없어서 추정하지 않아요." };
  var P = sBand(cut), w = PARAMS.susi.w, d = rnd(cut - grade, 3);
  var c = Fc(d + P.m, P.sigma, w), lo = Fc(d + P.m - P.s, P.sigma, w), hi = Fc(d + P.m + P.s, P.sigma, w);
  var f = format(lo, hi), vk = major.bandKey ? [major.bandKey, major.band] : sVerdict(d);
  var flags = [], notes = [];
  if (cat && String(cat).indexOf('종합') >= 0) { flags.push('gradeOnly'); notes.push(NOTES.gradeOnly); }
  if (P.confidence === 'wide') { flags.push('wide'); notes.push(NOTES.wide); }
  notes.push(NOTES.grade5);
  return {
    ok: true, text: f.text, loPct: f.loPct, hiPct: f.hiPct, centerPct: centerPctOf(c),
    verdict: vk[0], verdictLabel: vk[1], d: rnd(d, 2), my: grade, cut: cut, band: P.k, sigma: P.sigma, s: P.s, m: P.m, confidence: P.confidence, flags: flags, notes: notes,
    sentence: "다음 컷이 내 등급 " + grade.toFixed(2) + "과 같거나 더 큰 숫자(느슨한 쪽)로 나올 가능성을 " + f.text + josa(f.text) + " 추정해요. 작년 컷 " + cut.toFixed(2) + ", 차이 " + sgn(d, 2) + ".",
    raw: { lo: lo, center: c, hi: hi }
  };
}
function susiCurve(major, grade, cat, opt) {
  var ch = susiMajor(major, grade, cat); if (!ch.ok) return ch;
  var points = (opt && opt.points) || 81, w = PARAMS.susi.w, P = sBand(ch.cut), cut = ch.cut, mid = cut + P.m;
  var rl = Math.min(mid - 4 * P.sigma, grade - 0.2, cut - P.s), rh = Math.max(mid + 4 * P.sigma, grade + 0.2, cut + P.s);
  var step = (rh - rl) <= 2 ? 0.1 : (rh - rl) <= 4 ? 0.2 : 0.5;
  var lo = Math.max(1, Math.floor(rl / step + 1e-9) * step), hi = Math.min(9, Math.ceil(rh / step - 1e-9) * step);
  lo = rnd(lo, 3); hi = rnd(hi, 3);
  var cp = curvePoints(lo, hi, points, function (x) { return dens(x - mid, P.sigma, w); });
  var zs = [['safe', '안정', grade + 0.3, hi], ['fit', '적정', grade - 0.3, grade + 0.3], ['reach', '소신', grade - 1.0, grade - 0.3], ['hard', '상향', lo, grade - 1.0]], zones = [];
  zs.forEach(function (z) { var from = Math.max(lo, z[2]), to = Math.min(hi, z[3]); if (to > from + 1e-9) zones.push({ verdict: z[0], label: z[1], from: rnd(from, 3), to: rnd(to, 3) }); });
  return {
    ok: true, axis: { min: lo, max: hi, ticks: niceTicks(lo, hi, [0.1, 0.2, 0.5, 1, 2]), unit: '등급' },
    curve: cp.curve, yMax: cp.yMax, my: grade, myLo: grade, myHi: grade, lastCut: cut,
    shade: { from: grade, to: hi }, drift: { from: rnd(mid - P.s, 3), to: rnd(mid + P.s, 3) }, zones: zones, chance: ch
  };
}
function susiSchool(school, grade) {
  if (!school || !school.majors) return { ok: false, reason: "전형 자료가 없어요." };
  var best = null;
  school.majors.forEach(function (m) {
    var ch = susiMajor(m, grade, school.cat); if (!ch.ok) return;
    if (!best || ch.raw.center > best.chance.raw.center || (ch.raw.center === best.chance.raw.center && ch.cut < best.chance.cut)) best = { major: m, chance: ch };
  });
  if (!best) return { ok: false, reason: typeof grade === 'number' ? "컷 자료가 없어서 추정하지 않아요." : "내신 등급을 넣으면 추정을 낼 수 있어요." };
  return { ok: true, best: best, counts: school.counts };
}
function susiPortfolio(res, opt) {
  var top = (opt && opt.top) || 12, out = [];
  if (!res || !res.schools) return out;
  for (var i = 0; i < res.schools.length && out.length < top; i++) {
    var s = res.schools[i]; if (!s.reachable) continue;
    var b = susiSchool(s, res.grade); if (b.ok) out.push({ school: s, best: b.best });
  }
  return out;
}

/* ---------- 판정 ↔ 범위 대응표 (작년 컷 구간별) ---------- */
function mapText(P, eFrom, eTo) {
  function at(e) { var sg = P.sigma, w = PARAMS.jungsi.w; return format(Fc(e - P.s, sg, w), Fc(e + P.s, sg, w)).text; }
  var a = at(eFrom), b = at(eTo);
  return a === b ? a : a + '에서 ' + b + '까지';
}
function buildMapping() {
  var E = { good: [0.5, 5], ok: [-1, 0.5], 'try': [-3, -1], hard: [-4, -3], lotto: [-7, -4] };
  return VERDICT_ORDER.map(function (v) {
    var byBand = {}; PARAMS.jungsi.bands.forEach(function (P) { byBand[P.k] = mapText(P, E[v][0], E[v][1]); });
    return { verdict: v, label: VERDICT_LABEL[v], text: byBand.T2, byBand: byBand };
  });
}

/* ---------- 공개 ---------- */
EP.chance = {
  meta: {
    version: '1.0 (2026-12-02)', label: LABEL, method: METHOD, notes: NOTES,
    params: PARAMS, backtest: BACKTEST, mapping: buildMapping()
  },
  params: PARAMS,
  format: format,
  jungsiRow: jungsiRow, jungsiCurve: jungsiCurve, jungsiPortfolio: jungsiPortfolio,
  susiMajor: susiMajor, susiCurve: susiCurve, susiSchool: susiSchool, susiPortfolio: susiPortfolio
};
})(typeof globalThis !== "undefined" ? globalThis : window);
