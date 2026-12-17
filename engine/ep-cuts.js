/* ep-cuts.js — EP.cuts. 원본: Pages작업본/src/legacy/scores.js 의 cutSet·interpCut·gradeFromCut·lookup (줄 그대로).
 * selExam 전역 대신 이 파일의 지역 변수 selExam을 쓰고, 공개 함수가 시험 id(26_6 / 26_9 / 26_7)를 selExam 값으로 바꿔 부른다.
 * 필요한 데이터: cuts-data.js */
(function(){
"use strict";
var selExam='6월 모평';
function cutSet(){
  if(selExam==='7월 학평') return Object.assign({}, CUT2606, CUT2607);
  if(selExam==='9월 모평' && CUT2609 && Object.keys(CUT2609).length) return CUT2609;
  return CUT2606;
}
function cutIsProvisional(){ return selExam==='9월 모평'; }
// 2026 6월 모평 등급컷 앵커로 표준점수·백분위 선형보간 역산
function interpCut(anchors, raw){
  // anchors: [[원점수,표준,백분위],...] 원점수 내림차순
  if(raw>=anchors[0][0]) return {std:anchors[0][1], pct:anchors[0][2]};
  const last=anchors[anchors.length-1];
  if(raw<=last[0]){
    // 8등급컷 아래: 7→8컷 구간 기울기로 외삽 (하한·범위 클램프)
    const prev=anchors[anchors.length-2]||last;
    const span=prev[0]-last[0];
    if(span>0 && raw<last[0]){
      const t=(last[0]-raw)/span;
      const std=Math.max(Math.round(last[1]-t*(prev[1]-last[1])), 20);
      const pct=Math.min(100, Math.max(0, Math.round(last[2]-t*(prev[2]-last[2]))));
      return {std:std, pct:pct};
    }
    return {std:last[1], pct:last[2]};
  }
  for(let i=0;i<anchors.length-1;i++){
    const hi=anchors[i], lo=anchors[i+1];
    if(raw<=hi[0] && raw>=lo[0]){
      if(hi[0]===lo[0]) return {std:hi[1], pct:hi[2]};
      const t=(raw-lo[0])/(hi[0]-lo[0]);
      return {std:Math.round(lo[1]+t*(hi[1]-lo[1])), pct:Math.min(100,Math.max(0,Math.round(lo[2]+t*(hi[2]-lo[2]))))};
    }
  }
  return {std:last[1], pct:last[2]};
}
// 등급컷 앵커로 등급 산정 (1~8등급컷 원점수 기준)
function gradeFromCut(anchors, raw){
  // anchors[1..8] = 1~8등급컷. anchors[0]은 최고점
  for(let g=1;g<=8;g++){
    if(anchors[g] && raw>=anchors[g][0]) return g;
  }
  return 9;
}
function lookup(name, raw) {
  if(isNaN(raw)||raw<0) return null;
  // 9월 모평: 공개된 가채점 등급컷 앵커 사이를 선형 보간한 예상 변환값.
  // 공식 성적표 입력 시 이 값은 사용하지 않고 사용자가 입력한 확정값을 보존한다.
  if(selExam==='9월 모평' && CUT2609[name]){
    const ip=interpCut(CUT2609[name],raw);
    return {std:ip.std,pct:ip.pct,gr:gradeFromCut(CUT2609[name],raw),estimated:true};
  }
  // 2026 6월 등급컷이 있으면 보간 역산 우선
  if(cutSet()[name]){
    const a=cutSet()[name];
    const ip=interpCut(a, raw);
    const gr=gradeFromCut(a, raw);
    return {std:ip.std, pct:ip.pct, gr:gr};
  }
  // 폴백: 기존 변환표
  const t=CONV[name]; if(!t) return null;
  const e=t[String(raw)]; if(!e) return null;
  return {std:e[0],pct:e[1],gr:e[2]};
}

/* ====================================================================
   EP.cuts 공개 함수 (여기부터 엔진 작업자가 쓴 글루)
   ==================================================================== */
var EXAM_SEL = { "26_6":"6월 모평", "26_9":"9월 모평", "26_7":"7월 학평" };
var EXAMS = [
  { id:"26_6", label:"2027학년도 6월 모평", kind:"확정", title:"2027학년도 6월 모평 등급컷 (확정)", source:"출처 · 평가원 확정 표점 + 입시기관 종합",
    guide:["국어·수학: 평가원 확정 표준점수 기준 · 원점수 컷은 입시기관 종합 역산치","국어·수학·탐구: 표준점수·백분위 참고값 포함","영어·한국사: 절대평가, 원점수로만 등급 결정"] },
  { id:"26_9", label:"2027학년도 9월 모평", kind:"추정", title:"2027학년도 9월 모평 등급컷 (추정)", source:"출처 · EBSi 2026.09.02 20시 가채점",
    guide:["국어·수학 원점수·표준점수·백분위는 EBSi 가채점 추정치","탐구 원점수는 실시간 추정치, 표준점수·백분위는 6월 동일 등급 앵커를 사용한 참고값","영어·한국사: 절대평가, 원점수로만 등급 결정"] }
];
var GROUPS = {
  "국어":["화법과작문","언어와매체"],
  "수학":["확률과통계","미적분","기하"],
  "영어":["영어"],
  "한국사":["한국사"],
  "사회탐구":["생활과윤리","윤리와사상","한국지리","세계지리","동아시아사","세계사","경제","정치와법","사회문화"],
  "과학탐구":["물리학Ⅰ","화학Ⅰ","생명과학Ⅰ","지구과학Ⅰ","물리학Ⅱ","화학Ⅱ","생명과학Ⅱ","지구과학Ⅱ"]
};
/* 2027 수능(2026-12-17): score2027-data.js 가 있을 때만 맨 앞에 붙는다.
   등급 구분 표준점수·백분위는 평가원 확정(도수분포), 원점수 컷은 SCORE2027.fromRaw(입시기관 추정 원점수 컷을 이은 환산)로 거꾸로 찾는다.
   그래서 표의 원점수 컷과 lookup 의 등급이 늘 맞는다. 영어·한국사는 절대평가 고정 컷 */
var SU = (typeof SCORE2027 !== "undefined" && SCORE2027 && SCORE2027.fromRaw) ? SCORE2027 : null;
var SU_ID = "27_su";
var SU_ABS = { "영어":[90,80,70,60,50,40,30,20], "한국사":[40,35,30,25,20,15,10,5] };
if (SU) EXAMS.unshift({ id:SU_ID, label:"2027학년도 수능", kind:"확정", title:"2027학년도 수능 등급컷 (확정)",
  source:"출처 · 한국교육과정평가원 2027학년도 수능 채점 결과(2026-12-10) 등급 구분 표준점수·표준점수 도수분포 · 원점수 컷은 입시기관 추정",
  guide:["표준점수·백분위 컷: 평가원 확정","원점수 컷: 평가원이 공개하지 않아 입시기관 추정치","영어·한국사: 절대평가, 원점수로만 등급 결정"] });
function suTop(subject){ var a=SU.areaOf(subject); return (a==="국어"||a==="수학")?100:50; }
function suTable(subject){
  var rows=[], g, raw;
  if(SU_ABS[subject]){ for(g=1; g<=8; g++) rows.push({ grade:g, raw:SU_ABS[subject][g-1], std:null, pct:null }); return rows; }
  var area=SU.areaOf(subject); if(!area || !SU.t[area]) return rows;
  var top=suTop(subject), cutRaw={};
  for(raw=top; raw>=0; raw--){ var f=SU.fromRaw(subject, raw); if(!f) return rows; for(g=f.grade; g<=8; g++) cutRaw[g]=raw; }
  for(g=1; g<=8; g++){ if(cutRaw[g]==null) continue; var st=SU.t[area].cut[g-1]; rows.push({ grade:g, raw:cutRaw[g], std:st, pct:SU.pctOf(subject, st) }); }
  return rows;
}
function suLookup(subject, raw){
  raw=Number(raw); if(isNaN(raw)||raw<0) return null;
  if(SU_ABS[subject]){ var c=SU_ABS[subject], g=9; for(var i=0;i<8;i++) if(raw>=c[i]){ g=i+1; break; } return { std:null, pct:null, grade:g, estimated:false }; }
  var f=SU.fromRaw(subject, raw); if(!f) return null;
  return { std:f.std, pct:f.pct, grade:f.grade, estimated:true };
}
function activeCuts(examId){
  if(examId==="26_9") return CUT2609;
  if(examId==="26_7") return Object.assign({}, CUT2606, CUT2607);
  return CUT2606;
}
/* 등급컷 화면(renderGradeCuts)의 toDisplay와 같다: anchors[g] (g=1..8) → 원점수·표준점수·백분위 */
function table(examId, subject){
  var rows=[];
  if(SU && examId===SU_ID) return suTable(subject);
  if(!(examId in EXAM_SEL)) return rows;
  if(subject==="영어" || subject==="한국사"){
    var d=ETOOS[subject]; if(!d||!d.grades) return rows;
    for(var g=1; g<=8; g++){ var v=d.grades[g]; if(v===undefined||v===null) continue; rows.push({ grade:g, raw:(typeof v==="object"? v.raw : v), std:(typeof v==="object" && v.std!==undefined? v.std : null), pct:(typeof v==="object" && v.pct!==undefined && v.pct!==null? v.pct : null) }); }
    return rows;
  }
  var a=activeCuts(examId)[subject]; if(!a) return rows;
  for(var g2=1; g2<=8; g2++) if(a[g2]) rows.push({ grade:g2, raw:a[g2][0], std:a[g2][1], pct:a[g2][2] });
  return rows;
}
/* 원점수 → 표준점수·백분위·등급 (원본 lookup 그대로. 9월은 estimated:true) */
function lookupExam(examId, subject, raw){
  if(SU && examId===SU_ID) return suLookup(subject, raw);
  if(!(examId in EXAM_SEL)) return null;
  selExam = EXAM_SEL[examId];
  var r = lookup(subject, Number(raw));
  if(!r) return null;
  return { std:r.std, pct:r.pct, grade:r.gr, estimated:!!r.estimated };
}
window.EP = window.EP || {};
window.EP.cuts = { exams:EXAMS, groups:GROUPS, table:table, lookup:lookupExam };
window.EP.cuts._raw = { lookup:function(examId,name,raw){ selExam=EXAM_SEL[examId]; return lookup(name,raw); } };
})();
