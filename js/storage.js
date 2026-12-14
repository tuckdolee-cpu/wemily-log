/* ═══════════════════════════════════════════════════════════════════════
   위밀리 활동일지 — storage.js : 저장 관리 (로컬스토리지 · 전역 상태 · 네임스페이스)
   · 원래 index.html 한 파일의 IIFE 안에 있던 코드를 그대로 옮겼다.
     함수·변수 이름을 하나도 바꾸지 않아 기존 동작이 그대로 유지된다.
   · 기준값(SERVICES·ST·HOLIDAYS·PLAN_WEEK/PLAN_AFTER)·서비스 모드(🌞 주간 / 🎒 방과후) 접두어
   · 유틸(trimS·parseAct·esc·mins·clone 등) · 로컬/세션 스토리지 · 날짜 열쇠
   · 전역 상태(state·시트 상태) · 그룹(A·B·C…) · 제공인력 명단/배정 · 이용자별 서비스 유형
   · 공용 UI 도우미(토스트·접이식 카드) — 모든 화면이 함께 쓴다
   ═══════════════════════════════════════════════════════════════════════ */
'use strict';
/* ══════════ 기준값 ══════════ */
/* ══════════ 서비스 모드 — 🌞 주간활동 / 🎒 방과후활동 ══════════
   한 앱에서 두 서비스를 오가되 저장값은 서로 섞이지 않는다.
   · 주간활동   : 지금까지 쓰던 wemily.v1.*        (기존 저장값 100% 그대로)
   · 방과후활동 : wemily.after.v1.*                (열쇠 이름은 같고 접두어만 다름)
   · 센터 공통  : 센터명·전담관리 비밀번호·제공인력 명단·선생님 명단·차량 명단은
                  wemily.v1.* 한 곳에만 두고 두 모드가 함께 쓴다.
   · 모드 선택은 이 기기의 기억(wemily.ui.svcMode)이라 서버 동기화 대상이 아니다. */
var STORE_WEEK='wemily.v1.', STORE_AFTER='wemily.after.v1.', SHARED_ROOT='wemily.v1.';
var MODE_KEY='wemily.ui.svcMode';
var SVC_MODE='week';
var STORE=STORE_WEEK;
function modeIsAfter(){ return SVC_MODE==='after'; }
function storeOfMode(m){ return (m==='after')?STORE_AFTER:STORE_WEEK; }
function appPrefixes(){ return [STORE_WEEK,STORE_AFTER]; }
function isAppKey(k){ k=String(k==null?'':k); return k.indexOf(STORE_WEEK)===0||k.indexOf(STORE_AFTER)===0; }
function svcTitle(){ return modeIsAfter()?'방과후활동서비스':'주간활동서비스'; }
function svcTitleShort(){ return modeIsAfter()?'방과후':'주간'; }
function defaultSvcKey(){ return modeIsAfter()?'after':'basic'; }
function svcKeysToShow(){ return modeIsAfter()?['after']:['basic','ext','after']; }
/* 접두어가 바뀌면 처음에 만들어 둔 열쇠 상수도 함께 바꾼다(var라서 이 함수에서 다시 넣을 수 있다) */
function applyStore(){
  STORE=storeOfMode(SVC_MODE);
  GROUP_KEY=STORE+'groups';
  PROV_KEY=SHARED_ROOT+'providers';
  VT_KEY=STORE+'vtype.';
  USVC_KEY=SHARED_ROOT+'usvc.';   /* 이용자별 서비스 유형 — 두 모드가 함께 쓰는 센터 공통 값 */
  STAFF_KEY=SHARED_ROOT+'staff';
  PARTNER8_KEY=STORE+'partner8'; STAFFDOC8_KEY=STORE+'staffdoc8';
  ISP9_KEY=STORE+'isp9.'; CONSENT9_KEY=STORE+'consent9.'; ACC9_KEY=STORE+'accident9';
  PROFILE9_KEY=STORE+'profile9.';
  CC_KEY=SHARED_ROOT+'centercfg';
  try{ window.__WM_STORE=STORE; }catch(e){}
}

var WEEK=['일','월','화','수','목','금','토'];

var SERVICES={
  basic:{key:'basic',short:'주간 기본',label:'주간활동 기본형',target:132,tmax:22,win:['09:30','15:00'],tr:'round',plan:'week'},
  ext:{key:'ext',short:'주간 확장',label:'주간활동 확장형',target:176,tmax:22,win:['09:30','15:00'],tr:'round',plan:'week'},
  after:{key:'after',short:'방과후',label:'방과후활동',target:66,tmax:13.2,win:['13:00','16:00'],tr:'one',plan:'after'}
};

var ST={
  normal:{label:'정상 진행',mark:''},
  absent:{label:'결석',mark:'결'},
  early:{label:'조기하원·지각',mark:'조'},
  change:{label:'프로그램 변경',mark:'변'},
  sub:{label:'대체인력 투입',mark:'대'}
};
var ST_ORDER=['normal','absent','early','change','sub'];

/* 법정공휴일·대체공휴일 (2026–2027, 우주항공청 월력요항 기준) */
var HOLIDAYS={
  '2026-01-01':'신정',
  '2026-02-16':'설날 연휴','2026-02-17':'설날','2026-02-18':'설날 연휴',
  '2026-03-01':'삼일절','2026-03-02':'삼일절 대체공휴일',
  '2026-05-01':'노동절','2026-05-05':'어린이날',
  '2026-05-24':'부처님오신날','2026-05-25':'부처님오신날 대체공휴일',
  '2026-06-03':'지방선거일','2026-06-06':'현충일',
  '2026-07-17':'제헌절',
  '2026-08-15':'광복절','2026-08-17':'광복절 대체공휴일',
  '2026-09-24':'추석 연휴','2026-09-25':'추석','2026-09-26':'추석 연휴',
  '2026-10-03':'개천절','2026-10-05':'개천절 대체공휴일','2026-10-09':'한글날',
  '2026-12-25':'성탄절',
  '2027-01-01':'신정',
  '2027-02-06':'설날 연휴','2027-02-07':'설날','2027-02-08':'설날 연휴','2027-02-09':'설날 대체공휴일',
  '2027-03-01':'삼일절',
  '2027-05-01':'노동절','2027-05-03':'노동절 대체공휴일','2027-05-05':'어린이날','2027-05-13':'부처님오신날',
  '2027-06-06':'현충일',
  '2027-07-17':'제헌절','2027-07-19':'제헌절 대체공휴일',
  '2027-08-15':'광복절','2027-08-16':'광복절 대체공휴일',
  '2027-09-14':'추석 연휴','2027-09-15':'추석','2027-09-16':'추석 연휴',
  '2027-10-03':'개천절','2027-10-04':'개천절 대체공휴일','2027-10-09':'한글날','2027-10-11':'한글날 대체공휴일',
  '2027-12-25':'성탄절','2027-12-27':'성탄절 대체공휴일'
};

function blk(s,e,t,c,o){return {s:s,e:e,t:t,c:c||'in',o:o||''};}

/* A그룹 기본 시간표 — 양식(11월)의 내부/외부/협력 계상을 그대로 재현 */
var PLAN_WEEK={
  1:[blk('09:30','10:00','등교지도','in'),
     blk('10:00','11:30','수영','coop','스위머스'),
     blk('11:30','13:00','점심식사','out'),
     blk('13:00','14:00','인지: 가을이 연상되는 그림 맞추기','in'),
     blk('14:00','14:30','쉬는시간','out'),
     blk('14:30','15:00','하교지도','in')],
  2:[blk('09:30','10:00','등교지도','in'),
     blk('10:00','11:30','체육','out'),
     blk('11:30','13:00','점심식사','out'),
     blk('13:00','14:00','미술치료','coop','소유화실'),
     blk('14:00','14:30','쉬는시간','out'),
     blk('14:30','15:00','하교지도','in')],
  3:[blk('09:30','10:00','등교지도','in'),
     blk('10:00','11:30','수영','coop','스위머스'),
     blk('11:30','13:00','점심식사','out'),
     blk('13:00','14:00','직업재활: 제과제빵 디저트','coop','BUTT'),
     blk('14:00','14:30','쉬는시간','out'),
     blk('14:30','15:00','하교지도','in')],
  4:[blk('09:30','10:00','등교지도','in'),
     blk('10:00','11:30','체육','out'),
     blk('11:30','13:00','점심식사','out'),
     blk('13:00','14:00','조리: 또띠아 컵피자 만들기','in'),
     blk('14:00','14:30','쉬는시간','out'),
     blk('14:30','15:00','하교지도','in')],
  5:[blk('09:30','10:00','등교지도','in'),
     blk('10:00','11:00','일상생활훈련: 전기사용 안전교육','in'),
     blk('11:00','12:00','맛집탐방','out'),
     blk('12:00','14:00','무럭무럭농장','out'),
     blk('14:00','14:30','쉬는시간','in'),
     blk('14:30','15:00','하교지도','in')]
};

/* 방과후활동 기본 시간표 (66h = 운영일 × 3h) */
var PLAN_AFTER={
  1:[blk('13:00','14:00','자조모임 · 간식','in'),
     blk('14:00','15:00','체육활동','coop','독도수영장'),
     blk('15:00','16:00','공예활동','in')],
  2:[blk('13:00','14:00','자조모임 · 간식','in'),
     blk('14:00','15:00','체육활동','coop','독도수영장'),
     blk('15:00','16:00','공예활동','in')],
  3:[blk('13:00','14:00','자조모임 · 간식','in'),
     blk('14:00','15:00','체육활동','coop','독도수영장'),
     blk('15:00','16:00','공예활동','in')],
  4:[blk('13:00','14:00','자조모임 · 간식','in'),
     blk('14:00','15:00','체육활동','coop','독도수영장'),
     blk('15:00','16:00','공예활동','in')],
  5:[blk('13:00','14:00','자조모임 · 간식','in'),
     blk('14:00','15:00','체육활동','coop','독도수영장'),
     blk('15:00','16:00','공예활동','in')]
};

/* ══════════ 큰 활동 / 세부활동 ══════════
   t 저장 규칙:  큰활동만 → "체육"   /  큰활동+세부 → "조리: 컵케잌만들기"
                자유입력 → 적은 그대로 */
var BIG_ACTS=[
  {label:'등교지도',cat:'in'},
  {label:'하교지도',cat:'in'},
  {label:'점심식사',cat:'out'},
  {label:'쉬는시간',cat:'out'},
  {label:'체육',cat:'out'},
  {label:'외부활동',cat:'out'},
  {label:'조리',cat:'in'},
  {label:'인지',cat:'in'},
  {label:'일상생활훈련',cat:'in'},
  {label:'미술치료',cat:'coop'},
  {label:'수영',cat:'coop'},
  {label:'직업재활',cat:'coop'},
  {label:'연극치료',cat:'coop'},
  {label:'맛집탐방',cat:'out'},
  {label:'자유입력',cat:''}
];
var BIG_MAP={};
BIG_ACTS.forEach(function(a){ BIG_MAP[a.label]=a; });
var BIG_KEYS=BIG_ACTS.filter(function(a){ return a.label!=='자유입력'; })
  .map(function(a){ return a.label; })
  .sort(function(a,b){ return b.length-a.length; });

function trimS(v){ return String(v==null?'':v).replace(/^\s+|\s+$/g,''); }

/* 저장 문자열을 큰활동·세부활동으로 나눈다.
   "조리: 또띠아 컵피자 만들기" → {big:'조리', detail:'또띠아 컵피자 만들기'}
   "체육(심리운동)"             → {big:'체육', detail:'심리운동'}
   "수영" / "점심식사"          → {big:'수영', detail:''}
   그 밖의 문장("무럭무럭농장")   → {big:'', detail:원문}   ← 자유입력 */
function parseAct(t){
  var raw=String(t==null?'':t);
  var s=trimS(raw);
  if(!s) return {big:'',detail:''};
  if(BIG_MAP[s] && s!=='자유입력') return {big:s,detail:''};
  for(var i=0;i<BIG_KEYS.length;i++){
    var L=BIG_KEYS[i];
    if(s.indexOf(L+':')===0 || s.indexOf(L+'：')===0){
      return {big:L,detail:trimS(s.slice(L.length+1))};
    }
    if(s.indexOf(L+'(')===0 && s.charAt(s.length-1)===')'){
      return {big:L,detail:trimS(s.slice(L.length+1,-1))};
    }
  }
  /* 활동 등록에서 추가한 활동도 큰활동으로 읽는다 — "원예치료: 다육이 심기" */
  if(ACT_LABELS&&ACT_LABELS.length){
    for(var j=0;j<ACT_LABELS.length;j++){
      var AL=ACT_LABELS[j];
      if(s===AL) return {big:AL,detail:''};
      if(s.indexOf(AL+':')===0||s.indexOf(AL+'：')===0) return {big:AL,detail:trimS(s.slice(AL.length+1))};
      if(s.indexOf(AL+'(')===0&&s.charAt(s.length-1)===')') return {big:AL,detail:trimS(s.slice(AL.length+1,-1))};
    }
  }
  return {big:'',detail:raw};
}
function joinAct(big,detail){
  var d=trimS(detail);
  if(!big || big==='자유입력') return d;
  return d?(big+': '+d):big;
}

/* ══════════ 유틸 ══════════ */
function p2(n){return (n<10?'0':'')+n;}
function r1(n){return Math.round(n*10)/10;}
function fH(n){
  n=r1(n);
  return (Math.abs(n-Math.round(n))<0.001)?String(Math.round(n)):n.toFixed(1);
}
function esc(s){
  return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function mins(v){
  if(!v) return 0;
  var p=String(v).split(':');
  var h=parseInt(p[0],10), m=parseInt(p[1],10);
  if(isNaN(h)) return 0;
  if(isNaN(m)) m=0;
  return h*60+m;
}
function parseYMD(s){var p=s.split('-');return new Date(parseInt(p[0],10),parseInt(p[1],10)-1,parseInt(p[2],10));}
function ymdOf(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());}
function daysOfMonth(ym){
  var p=ym.split('-'), y=parseInt(p[0],10), m=parseInt(p[1],10);
  var n=new Date(y,m,0).getDate(), out=[];
  for(var i=1;i<=n;i++) out.push(ym+'-'+p2(i));
  return out;
}
function clone(o){return JSON.parse(JSON.stringify(o));}

/* ══════════ 저장소 ══════════ */
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
/* 웹앱판: 기존 localStorage 저장은 그대로 두고, 저장될 때마다 원격 동기화 큐에 알린다.
   (동기화 계층은 파일 끝 __WMSYNC. 서버 미설정이면 조용히 아무 일도 하지 않는다) */
function lsSet(k,v){var ok=false;try{localStorage.setItem(k,v);ok=true;}catch(e){ok=false;}
  try{if(ok&&window.__WMSYNC) window.__WMSYNC.onWrite(String(k),String(v));}catch(e2){} return ok;}
function lsDel(k){try{localStorage.removeItem(k);}catch(e){}
  try{if(window.__WMSYNC) window.__WMSYNC.onDelete(String(k));}catch(e2){}}
function ssGet(k){try{return sessionStorage.getItem(k);}catch(e){return null;}}
function ssSet(k,v){try{sessionStorage.setItem(k,v);}catch(e){}}

function dayKey(date){return STORE+'day.'+state.code+'.'+state.ym+'.'+date;}
function svcKey(){return STORE+'svc.'+state.code+'.'+state.ym;}

/* ══════════ 그룹 (A그룹·B그룹·C그룹…) ══════════
   wemily.v1.groups = [{id:'A', name:'A그룹', members:['U01','U02','U03']}, …]
   - 저장값이 없으면 지금까지 쓰던 코드 목록을 A그룹으로 삼는다(기존 데이터 100% 호환).
   - 화면을 열 때는 아무것도 저장하지 않고, 그룹을 만들거나 고칠 때만 저장한다. */
var GROUP_KEY=STORE+'groups';

function rosterCodes(){
  var raw=lsGet(STORE+'codes');
  /* 저장값이 있으면 그대로 쓴다 — 빈 목록([])도 '등록된 이용자 없음'으로 존중한다.
     (예전에는 빈 목록이면 U01~U03으로 되살아나, 마지막 이용자를 해제해도 사라지지 않았다) */
  if(raw!==null && raw!==undefined){
    try{
      var a=JSON.parse(raw);
      if(Array.isArray(a)){
        var out=[];
        a.forEach(function(c){ if(typeof c==='string'&&c&&out.indexOf(c)<0) out.push(c); });
        return out;
      }
    }catch(e){}
  }
  return ['U01','U02','U03'];
}
function normGroupList(a){
  var out=[], ids={}, taken=[];
  (Array.isArray(a)?a:[]).forEach(function(g){
    if(!g||typeof g!=='object') return;
    var id=trimS(g.id).toUpperCase();
    if(!id || ids[id]) return;
    var members=[];
    (Array.isArray(g.members)?g.members:[]).forEach(function(c){
      var v=trimS(c).toUpperCase();
      if(!v || taken.indexOf(v)>=0) return;
      members.push(v); taken.push(v);
    });
    ids[id]=1;
    out.push({id:id, name:trimS(g.name)||(id+'그룹'), members:members});
  });
  return out;
}
function getGroups(){
  var raw=lsGet(GROUP_KEY);
  if(raw){
    try{
      var g=normGroupList(JSON.parse(raw));
      if(g.length) return g;
    }catch(e){}
  }
  return [{id:'A', name:'A그룹', members:rosterCodes()}];
}
function saveGroups(list){
  var g=normGroupList(list);
  if(!g.length) return false;
  return lsSet(GROUP_KEY,JSON.stringify(g));
}
function groupById(id){
  var gs=getGroups();
  for(var i=0;i<gs.length;i++){ if(gs[i].id===id) return gs[i]; }
  return null;
}
function groupNameOf(id){ var g=groupById(id); return g?g.name:(id||''); }
function groupOfCode(code){
  var gs=getGroups();
  for(var i=0;i<gs.length;i++){ if(gs[i].members.indexOf(code)>=0) return gs[i]; }
  return null;
}
function gidOfCode(code){ var g=groupOfCode(code); return g?g.id:''; }
function membersOf(id){ var g=groupById(id); return g?g.members.slice():[]; }
function nextGroupId(gs){
  var has={};
  (gs||getGroups()).forEach(function(g){ has[g.id]=1; });
  for(var i=0;i<26;i++){
    var id=String.fromCharCode(65+i);
    if(!has[id]) return id;
  }
  var n=1;
  while(has['G'+n]) n++;
  return 'G'+n;
}
function addGroup(name){
  var gs=getGroups(), id=nextGroupId(gs);
  gs.push({id:id, name:trimS(name)||(id+'그룹'), members:[]});
  saveGroups(gs);
  return id;
}
function renameGroup(id,name){
  if(!groupById(id)) return false;
  var gs=getGroups();
  gs.forEach(function(g){ if(g.id===id) g.name=trimS(name)||(id+'그룹'); });
  saveGroups(gs);
  return true;
}
/* 마지막 한 그룹은 지우지 않는다. 지운 그룹의 이용자는 남은 첫 그룹으로 옮겨 데이터가 끊기지 않게 한다. */
function delGroup(id){
  var gs=getGroups();
  if(gs.length<2 || !groupById(id)) return false;
  var tgt=null, gone=null;
  gs.forEach(function(g){ if(g.id!==id && !tgt) tgt=g; });
  gs=gs.filter(function(g){ if(g.id===id){ gone=g; return false; } return true; });
  if(gone && tgt) gone.members.forEach(function(c){ if(tgt.members.indexOf(c)<0) tgt.members.push(c); });
  saveGroups(gs);
  return true;
}
function normCode(v){
  return trimS(v).toUpperCase().replace(/\s+/g,'').slice(0,10);
}
/* 한 이용자는 한 그룹에만 속한다: 다른 그룹에서 빼고 이 그룹에 넣는다 */
function addMember(gid,code){
  code=normCode(code);
  if(!code || !groupById(gid)) return '';
  var gs=getGroups(), ok=false;
  gs.forEach(function(g){
    g.members=g.members.filter(function(c){ return c!==code; });
    if(g.id===gid){ g.members.push(code); ok=true; }
  });
  if(!ok) return '';
  saveGroups(gs);
  var r=rosterCodes();
  if(r.indexOf(code)<0){ r.push(code); lsSet(STORE+'codes',JSON.stringify(r)); }
  return code;
}
/* 그룹에서 해제. 어느 그룹에도 남지 않으면 이용자 목록(wemily.v1.codes)에서도 지운다.
   목록에 코드가 남아 있으면 '전체 5명'·코드 칩·'다른 그룹에서 옮기기'에 계속 나타나
   해제가 안 된 것처럼 보였다(2026-12-14 제보). */
function removeMember(gid,code){
  if(!groupById(gid)) return false;
  var gs=getGroups(), had=false;
  gs.forEach(function(g){
    if(g.id!==gid) return;
    var n=g.members.filter(function(c){ return c!==code; });
    if(n.length!==g.members.length) had=true;
    g.members=n;
  });
  if(!had) return false;
  saveGroups(gs);
  if(!groupOfCode(code)) dropRosterCode(code);
  return true;
}
/* 이용자 목록에서 코드 지우기. 활동일지·계획·평가 기록(day.*·plan2.*)은 건드리지 않으므로
   같은 코드를 다시 등록하면 쓰던 기록이 그대로 이어진다. */
function dropRosterCode(code){
  code=normCode(code);
  var r=rosterCodes(), i=r.indexOf(code);
  if(i<0) return false;
  r.splice(i,1);
  return lsSet(STORE+'codes',JSON.stringify(r));
}
/* 이용자 해제 한 번에: 그룹에 있으면 그룹에서 빼고, 없으면 목록에서 지운다 */
function releaseMember(code){
  code=normCode(code);
  if(!code || !groupById(planGroup)) return false;
  var g=groupOfCode(code), gid=g?g.id:'', ok=false;
  ok=gid?removeMember(gid,code):dropRosterCode(code);
  if(!ok) return false;
  lastReleased={gid:gid, code:code};
  /* 적용 이용자에 들어 있던 코드만 계획에도 빠지도록 다시 읽는다.
     계획에 손떌 일이 없으면 저장하지 않는다(이용자만 바꿨는데 계획 파일을 쓰지 않도록). */
  var pending=!!pSaveTimer;
  if(pSaveTimer){ clearTimeout(pSaveTimer); pSaveTimer=null; }
  if(planDoc){
    var had=(planDoc.codes||[]).indexOf(code)>=0;
    if(pending||had) savePlan();
    planDoc=readPlan(state.pym,planGroup);
  }
  refreshRosterUI();
  return true;
}
/* 이용자 목록이 바뀐 뒤 다른 화면의 인원수·코드 칩도 바로 맞춘다(다시 열어야 맞던 문제) */
function refreshRosterUI(){
  try{ renderControls(); }catch(e){}
  try{ renderMast(); }catch(e){}
  /* 지금 열려 있는 화면의 이용자 칩도 바로 맞춘다 — 9호 이용자서류는 스스로 '그 화면일 때만' 그린다.
     (해제한 이용자가 9호 칩에 남아 "해제가 안 된 것처럼" 보이던 문제) */
  try{ renderDoc9(); }catch(e){}
  if(state.mode==='eval'){ try{ renderEval(); }catch(e){} }
}
function getCodes(){
  var out=[];
  getGroups().forEach(function(g){
    g.members.forEach(function(c){ if(out.indexOf(c)<0) out.push(c); });
  });
  rosterCodes().forEach(function(c){ if(out.indexOf(c)<0) out.push(c); });
  return out;
}
/* ══════════ 제공인력 명단 · 담당 이용자 배정 (최대 3명) ══════════
   wemily.v1.providers = [{id:'P1', name:'김선생', memo:'수영 · 오전', users:['U01','U02']}]
   - 배정은 '본인 담당 이용자만 보기' 필터와 관리 화면 표시에만 쓴다.
   - 2호 활동일지·출력 서식의 서비스제공인력란은 그날 일지에 직접 적은 값만 쓴다(자동 반영 없음).
     전자바우처시스템 매칭 인력과 실제 활동 인력이 다를 수 있기 때문.
   - 마지막으로 고른 담당 제공인력은 기기별 기억(wemily.ui.viewProv)이라 동기화하지 않는다. */
var PROV_KEY=SHARED_ROOT+'providers', PROV_MAX=3, VIEWPROV_KEY='wemily.ui.viewProv', provDelAsk='';
function normProviderUsers(a){
  var out=[];
  (Array.isArray(a)?a:[]).forEach(function(c){
    c=normCode(c);
    if(c && out.indexOf(c)<0 && out.length<PROV_MAX) out.push(c);
  });
  return out;
}
function normProviders(a){
  var out=[], ids={};
  (Array.isArray(a)?a:[]).forEach(function(p){
    if(!p||typeof p!=='object') return;
    var id=trimS(p.id).toUpperCase();
    if(!id||ids[id]) return;
    ids[id]=1;
    out.push({id:id, name:trimS(p.name).slice(0,12), memo:trimS(p.memo).slice(0,40),
      users:normProviderUsers(p.users), usersA:normProviderUsers(p.usersA)});
  });
  return out;
}
function getProviders(){
  var raw=lsGet(PROV_KEY);
  if(!raw) return [];
  try{ return normProviders(JSON.parse(raw)); }catch(e){ return []; }
}
function saveProviders(list){ return lsSet(PROV_KEY,JSON.stringify(normProviders(list))); }
function nextProvId(list){
  var has={}, mx=0;
  (list||[]).forEach(function(p){
    has[p.id]=1;
    var m=/^P(\d+)$/.exec(p.id);
    if(m) mx=Math.max(mx,parseInt(m[1],10));
  });
  var n=mx+1;
  while(has['P'+n]) n++;
  return 'P'+n;
}
function provById(id){
  var a=getProviders();
  for(var i=0;i<a.length;i++){ if(a[i].id===id) return a[i]; }
  return null;
}
/* 담당 배정만 서비스별로 나눈다 — 같은 제공인력이 주간 3명 · 방과후 3명을 따로 맡는다.
   · 주간활동   → users      · 방과후활동 → usersA      (명단·이름·메모는 함께 쓴다) */
function provField(){ return modeIsAfter()?'usersA':'users'; }
function provUsers(p){ if(!p) return []; var a=p[provField()]; return Array.isArray(a)?a.slice():[]; }
function putProvUsers(p,a){ if(!p) return; p[provField()]=normProviderUsers(a); }
function provOfCode(code){
  code=normCode(code);
  if(!code) return null;
  var a=getProviders();
  for(var i=0;i<a.length;i++){ if(provUsers(a[i]).indexOf(code)>=0) return a[i]; }
  return null;
}
function provNameOf(code){ var p=provOfCode(code); return p?trimS(p.name):''; }
function addProvider(name){
  var list=getProviders();
  list.push({id:nextProvId(list), name:trimS(name==null?'':String(name)).slice(0,12)||('제공인력 '+(list.length+1)), memo:'', users:[], usersA:[]});
  saveProviders(list);
  return true;
}
function renameProvider(id,name){
  var list=getProviders(), hit=false;
  list.forEach(function(p){ if(p.id===id){ p.name=trimS(name==null?'':String(name)).slice(0,12); hit=true; } });
  if(!hit) return false;
  saveProviders(list);
  return true;
}
function setProviderMemo(id,memo){
  var list=getProviders(), hit=false;
  list.forEach(function(p){ if(p.id===id){ p.memo=trimS(memo==null?'':String(memo)).slice(0,40); hit=true; } });
  if(!hit) return false;
  saveProviders(list);
  return true;
}
/* 삭제는 두 번 눌러야 지운다(미니앱에서는 confirm 대화상자가 뜨지 않는다) */
function delProvider(id){
  var list=getProviders(), cut=null;
  list.forEach(function(p){ if(p.id===id) cut=p; });
  if(!cut) return false;
  if(provDelAsk!==id){ provDelAsk=id; return false; }
  provDelAsk='';
  saveProviders(list.filter(function(p){ return p.id!==id; }));
  if(viewProvId()===id) lsSet(VIEWPROV_KEY,'');
  return true;
}
/* 배정 — 이용자 한 명은 제공인력 한 명에게만. 제공인력 1명당 최대 3명. */
function assignProv(code,pid){
  code=normCode(code);
  if(!code) return false;
  pid=String(pid||'');
  var list=getProviders(), tgt=null;
  list.forEach(function(p){ if(p.id===pid) tgt=p; });
  if(pid && !tgt) return false;
  if(tgt && provUsers(tgt).filter(function(c){ return c!==code; }).length>=PROV_MAX){
    toast('제공인력 1명당 최대 '+PROV_MAX+'명까지 배정할 수 있습니다');
    return false;
  }
  list.forEach(function(p){ putProvUsers(p, provUsers(p).filter(function(c){ return c!==code; })); });
  if(tgt) putProvUsers(tgt, provUsers(tgt).concat([code]));
  saveProviders(list);
  return true;
}
function unassignProv(code){ return assignProv(code,''); }
/* 화면 필터 — 고른 제공인력의 담당 이용자만 */
function viewProvId(){ var v=lsGet(VIEWPROV_KEY); return String(v==null?'':v); }
function viewProv(){ return provById(viewProvId()); }
function viewCodes(){
  var all=getCodes(), p=viewProv();
  if(!p) return all;
  var us=provUsers(p).filter(function(c){ return all.indexOf(c)>=0; });
  return us.length?us:all;
}
function viewFiltered(){
  var p=viewProv();
  if(!p) return false;
  var all=getCodes();
  return provUsers(p).filter(function(c){ return all.indexOf(c)>=0; }).length>0;
}
function setViewProv(id){
  id=String(id||'');
  if(id && !provById(id)) id='';
  if(id===viewProvId()) return false;
  lsSet(VIEWPROV_KEY,id);
  var vc=viewCodes();
  if(vc.indexOf(state.code)<0){ state.code=vc[0]||state.code; ssSet('code',state.code); }
  renderAll(); renderMode();
  var p=provById(id);
  toast(p?('👩‍🏫 '+(p.name||p.id)+' 담당 이용자만 표시합니다'):'전체 이용자를 표시합니다');
  return true;
}
/* 상단 담당 제공인력 선택 + 안내 배너 */
function renderProvBar(){
  var el=$('#provBar'), nt=$('#provNote');
  if(!el) return false;
  var provs=getProviders(), pid=viewProvId(), p=null;
  provs.forEach(function(x){ if(x.id===pid) p=x; });
  var o='<option value="">전체 이용자</option>';
  provs.forEach(function(x){
    o+='<option value="'+esc(x.id)+'"'+(p&&p.id===x.id?' selected':'')+'>'+esc(x.name||x.id)+' · '+provUsers(x).length+'명</option>';
  });
  el.innerHTML='<span class="pl">👩‍🏫 담당 제공인력</span>'+
    '<select id="viewProvSel" aria-label="담당 제공인력 선택">'+o+'</select>'+
    ((p&&viewFiltered())?'<span class="pinfo">'+esc(viewCodes().length)+'명만 표시</span>':'');
  el.hidden=false;
  var msg='';
  if(!provs.length) msg='<b>등록된 제공인력이 없습니다.</b> 지금은 전체 이용자를 표시합니다 — ⚙️ 센터 초기 설정에서 제공인력을 등록하고 담당 이용자를 배정하면 본인 담당만 볼 수 있습니다.';
  else if(p && !provUsers(p).length) msg='<b>'+esc(p.name||p.id)+'</b>에게 배정된 이용자가 없습니다. 지금은 전체 이용자를 표시합니다.';
  if(nt){ nt.hidden=!msg; nt.innerHTML=msg; }
  return true;
}
/* 담당 제공인력 고르기 — 명단이 있으면 선택, 없으면 안내 */
function provPickHTML(code,mode){
  code=normCode(code); mode=(mode==='cc')?'cc':'g';
  var provs=getProviders(), cur=provOfCode(code);
  if(!provs.length) return '';   /* 명단이 없으면 칸을 그리지 않고 위 안내로 대신한다 */
  var cls=(mode==='cc')?'ccprovsel':'gprovsel';
  var attr=(mode==='cc')?'data-ccprovsel':'data-gprovsel';
  var o='<option value="">담당 없음</option>';
  provs.forEach(function(p){
    o+='<option value="'+esc(p.id)+'"'+(cur&&cur.id===p.id?' selected':'')+'>'+esc(p.name||p.id)+
      ' ('+provUsers(p).length+'/'+PROV_MAX+')</option>';
  });
  return '<select class="'+cls+'" '+attr+'="'+esc(code)+'" aria-label="'+esc(code)+' 담당 제공인력">'+o+'</select>';
}
/* 2호 시트 빠른 선택 — 등록된 제공인력 이름을 눌러 넣는다(자동 반영 아님) */
function providerChipsHTML(sel){
  var ps=getProviders(), h='';
  sel=trimS(sel);
  ps.forEach(function(p){
    var n=trimS(p.name);
    if(!n) return;
    h+='<button type="button" class="provchip'+(sel===n?' on':'')+'" data-provpick="'+esc(n)+'">'+esc(n)+'</button>';
  });
  return h?('<div class="provchips">'+h+'</div>'):'';
}
/* 바우처 유형 — one(1인집중) · two(2인그룹) · three(3인그룹). 6호 단가의 기본값이 된다. */
var VT_KEY=STORE+'vtype.', VT_SIZE={one:1,two:2,three:3,four:4};
/* 2026 지침: 주간활동은 1인 집중 · 2인 · 3인 / 방과후활동은 1인 집중 · 2인 · 3인 · 4인 그룹 */
var VTYPES_WEEK=[
  {k:'three',label:'3인그룹',short:'3인'},
  {k:'two',  label:'2인그룹',short:'2인'},
  {k:'one',  label:'1인집중',short:'1인'}
];
var VTYPES_AFTER=[
  {k:'four', label:'4인그룹',short:'4인'},
  {k:'three',label:'3인그룹',short:'3인'},
  {k:'two',  label:'2인그룹',short:'2인'},
  {k:'one',  label:'1인집중',short:'1인'}
];
function vtypes(){ return modeIsAfter()?VTYPES_AFTER:VTYPES_WEEK; }
function getVtype(code){
  var v=String(lsGet(VT_KEY+(code||state.code))||'');
  return getVtypeLabel(v)?v:'';
}
function getVtypeLabel(k){
  var vs=vtypes();
  for(var i=0;i<vs.length;i++){ if(vs[i].k===k) return vs[i].label; }
  return '';
}
function setVtype(code,k){
  code=normCode(code);
  k=String(k||'');
  if(!code) return false;
  if(k && !getVtypeLabel(k)) k='';
  if(k===getVtype(code)) return false;
  return lsSet(VT_KEY+code,k);
}
function vtypeShort(k){
  var vs=vtypes();
  for(var i=0;i<vs.length;i++){ if(vs[i].k===k) return vs[i].short; }
  return '';
}
function vtypeTag(code){
  var k=getVtype(code);
  if(!k) return '';
  return '<i class="vt v-'+k+'">'+getVtypeLabel(k)+'</i>';
}
function vtypeOptions(sel){
  var o='<option value="">유형 미지정</option>';
  vtypes().forEach(function(x){ o+='<option value="'+x.k+'"'+(x.k===sel?' selected':'')+'>'+x.label+'</option>'; });
  return o;
}
function vtypeSelectHTML(code,mode){
  code=normCode(code);
  mode=(mode==='cc')?'cc':'g';
  var cls=(mode==='cc')?'ccvt':'gvtype';
  var attr=(mode==='cc')?'data-ccvt':'data-gvtype';
  return '<select class="'+cls+'" '+attr+'="'+esc(code)+'" aria-label="'+esc(code)+' 바우처 유형">'+vtypeOptions(getVtype(code))+'</select>';
}
/* ══════════ 이용자별 서비스 유형 — 센터 초기 설정 ══════════
   wemily.v1.usvc.{코드} = basic(주간 기본형 132h) | ext(주간 확장형 176h) | after(방과후 66h)
   · 주간·방과후 모드가 함께 쓰는 값이라 SHARED_ROOT(센터 공통) 아래에 둔다.
   · 값이 없으면 지금까지처럼 주간 데이터면 basic, 방과후 데이터면 after로 해석한다(기존 데이터 100% 호환).
   · 1호·2호와 3~10호는 이 값을 먼저 보고, 없을 때만 그 달 저장값 → 화면 기본값 순서로 내려간다. */
var USVC_KEY=SHARED_ROOT+'usvc.';
var USVC_LIST=[
  {k:'basic',label:'주간 기본형',short:'기본형',h:132},
  {k:'ext',  label:'주간 확장형',short:'확장형',h:176},
  {k:'after',label:'방과후활동',  short:'방과후',h:66}
];
function userSvcOf(code){
  code=normCode(code);
  if(!code) return '';
  var v=String(lsGet(USVC_KEY+code)||'');
  return SERVICES[v]?v:'';
}
function userSvcLabel(k){
  for(var i=0;i<USVC_LIST.length;i++){ if(USVC_LIST[i].k===k) return USVC_LIST[i].label; }
  return '';
}
function userSvcShort(k){
  for(var i=0;i<USVC_LIST.length;i++){ if(USVC_LIST[i].k===k) return USVC_LIST[i].short; }
  return '';
}
/* 지금 값 — 아직 설정이 없으면 주간이면 기본형, 방과후 데이터면 방과후로 본다 */
function usvcShown(code){ return userSvcOf(code)||(modeIsAfter()?'after':'basic'); }
/* 그 서비스 명단(주간/방과후 저장소)의 그룹·코드 목록 — 지금 모드가 아닌 쪽도 읽는다 */
function storeRosterCodes(store){
  var raw=lsGet(store+'codes');
  if(raw!==null&&raw!==undefined){
    try{
      var a=JSON.parse(raw), out=[];
      if(Array.isArray(a)){
        a.forEach(function(c){ if(typeof c==='string'&&c&&out.indexOf(c)<0) out.push(c); });
        return out;
      }
    }catch(e){}
  }
  return ['U01','U02','U03'];
}
function storeGroups(store){
  var raw=lsGet(store+'groups');
  if(raw){
    try{ var g=normGroupList(JSON.parse(raw)); if(g.length) return g; }catch(e){}
  }
  return [{id:'A',name:'A그룹',members:storeRosterCodes(store)}];
}
/* 유형을 주간 ↔ 방과후로 바꾸면 그 서비스 명단에도 같은 이름의 그룹으로 등록한다.
   (기록 day.*·plan2.*는 코드 기준이라 그대로 이어지고, 원래 명단에서 빼지는 않는다) */
function ensureSvcRoster(code,k){
  code=normCode(code);
  if(!code||!(k==='basic'||k==='ext'||k==='after')) return false;
  var store=storeOfMode((k==='after')?'after':'week');
  if(store===STORE) return false;              /* 지금 모드 명단에 이미 있다 */
  var gs=storeGroups(store), hit=false;
  gs.forEach(function(g){ if(g.members.indexOf(code)>=0) hit=true; });
  if(!hit){
    var src=groupOfCode(code), tgt=null;
    if(src) gs.forEach(function(g){ if(!tgt&&g.name===src.name) tgt=g; });
    if(!tgt) tgt=gs[0];
    tgt.members.push(code);
    lsSet(store+'groups',JSON.stringify(gs));
  }
  var cs=storeRosterCodes(store);
  if(cs.indexOf(code)<0){ cs.push(code); lsSet(store+'codes',JSON.stringify(cs)); }
  return true;
}
function setUserSvc(code,k){
  code=normCode(code);
  k=SERVICES[k]?k:'';
  if(!code) return false;
  if(k===userSvcOf(code)) return false;
  if(!lsSet(USVC_KEY+code,k)) return false;
  if(k) ensureSvcRoster(code,k);
  return true;
}
function usvcOptions(sel){
  var o='';
  USVC_LIST.forEach(function(x){
    o+='<option value="'+x.k+'"'+(x.k===sel?' selected':'')+'>'+esc(x.label)+' ('+x.h+'h)</option>';
  });
  return o;
}
/* 센터 초기 설정 — 이용자 한 명의 서비스 유형 줄 */
function usvcRowHTML(code){
  code=normCode(code);
  return '<label class="ccsvc"><span>서비스 유형</span>'+
    '<select class="ccvt" data-ccusvc="'+esc(code)+'" aria-label="'+esc(code)+' 서비스 유형">'+usvcOptions(usvcShown(code))+'</select></label>';
}
/* [서식 제13호] 머리글 '서비스 제공자' 칸 — 사용자가 적은 값만. 자동으로 채우지 않는다. */
function provKeyOf(code){ return STORE+'d13.prov.'+(code||state.code); }
function getProv(code){
  var v=lsGet(provKeyOf(code));
  return trimS(v==null?'':String(v)).slice(0,24);
}
function setProv(code,name){
  code=normCode(code);
  if(!code) return false;
  var v=trimS(name==null?'':String(name)).slice(0,24);
  if(v===getProv(code)) return false;
  return lsSet(provKeyOf(code),v);
}
function addCode(){
  var codes=rosterCodes(), max=0;
  codes.forEach(function(c){
    var n=parseInt(String(c).replace(/[^0-9]/g,''),10);
    if(!isNaN(n) && n>max) max=n;
  });
  var next='U'+p2(max+1);
  var gid=(state.lg!=='all')?state.lg:(gidOfCode(state.code)||getGroups()[0].id);
  addMember(gid,next);
  state.code=next; ssSet('code',next);
  renderAll();
}
function getSvcKey(){
  if(modeIsAfter()) return 'after';   /* 방과후 모드는 이 저장소 전체가 방과후활동이다 */
  /* ①센터 초기 설정의 이용자별 서비스 유형 → ②그 달 2호에서 고른 값 → ③화면 기본값 */
  var u=userSvcOf(state.code);
  if(SERVICES[u]) return u;
  var v=lsGet(svcKey());
  return SERVICES[v]?v:defaultSvcKey();
}

function blankDay(svc){
  return {st:'normal',ws:svc.win[0],we:svc.win[1],b:[],adj:{in:0,out:0,coop:0},tr:'none',nm:'',note:''};
}

/* 그 이용자가 속한 그룹의 요일별 고정 틀 (그 달의 1호 계획에서 읽는다) */
function groupFixed(code,ym){
  if(!code || !ym) return null;
  var gid=gidOfCode(code);
  if(!gid) return null;
  var raw=readPlanForKey(ym,gid);
  if(!raw) return null;
  try{
    var o=JSON.parse(raw);
    if(o && typeof o==='object' && o.fixed && typeof o.fixed==='object') return o.fixed;
  }catch(e){}
  return null;
}
function predicateFor(date,svc,code){
  var dow=parseYMD(date).getDay();
  svc=svc||SERVICES[getSvcKey()];
  if(dow===0||dow===6) return null;
  var plan=(svc.plan==='after')?PLAN_AFTER:PLAN_WEEK;
  var blocks=plan[dow];
  var fx=groupFixed(code||state.code,date.slice(0,7));
  if(fx && fx[dow] && fx[dow].length) blocks=fx[dow];
  if(!blocks) return null;
  var d=blankDay(svc);
  d.b=clone(blocks);
  d.tr=svc.tr;
  if(HOLIDAYS[date]){
    d.st='absent'; d.tr='none'; d.nm='';
    d.note=HOLIDAYS[date]+' 공휴일 휴관';
  }
  return d;
}
function predicate(date){ return predicateFor(date,SERVICES[getSvcKey()],state.code); }

function normalizeDay(o,svc){
  var d=blankDay(svc);
  if(!o||typeof o!=='object') return d;
  if(ST[o.st]) d.st=o.st;
  if(o.ws) d.ws=o.ws;
  if(o.we) d.we=o.we;
  if(Array.isArray(o.b)){
    d.b=o.b.map(function(x){
      var c=(x && (x.c==='out'||x.c==='coop'))?x.c:'in';
      return {s:(x&&x.s)||'09:00',e:(x&&x.e)||'10:00',t:(x&&x.t)||'',c:c,o:(x&&x.o)||''};
    });
  }
  if(o.adj&&typeof o.adj==='object'){
    d.adj={in:Number(o.adj.in)||0,out:Number(o.adj.out)||0,coop:Number(o.adj.coop)||0};
  }
  if(o.tr==='round'||o.tr==='one'||o.tr==='none'||o.tr==='am'||o.tr==='pm') d.tr=o.tr;
  d.nm=o.nm||'';
  d.note=o.note||'';
  /* 그날만 다른 제공인력이면 여기에 남는다(없으면 이용자 담당 제공인력이 쓰인다) */
  if(trimS(o.prov)) d.prov=String(o.prov).slice(0,24);
  return d;
}

function readDay(date){
  var raw=lsGet(dayKey(date));
  if(!raw) return null;
  try{
    var o=JSON.parse(raw);
    if(o&&typeof o==='object') return normalizeDay(o,SERVICES[getSvcKey()]);
  }catch(e){}
  return null;
}
function writeDay(date,d){ lsSet(dayKey(date),JSON.stringify(d)); }

var state={mode:'plan',code:'U01',ym:'2026-12',pym:'2027-01',veh:'',lg:'all',cat:'user'};
var sheetDate=null, sheetDay=null, sheetBase=null, sheetBaseWin=null, saveTimer=null;
var lastOpened=null;   /* 마지막으로 연 날짜 — 일괄 입력의 기본 날짜 */
var actMode={};   /* 시간표 항목 index → 선택된 큰활동 라벨 ('' = 자유입력) */
/* ══════════ UX: 슬림 상단 · 접이식 카드 · 토스트 ══════════ */
var FOLD={};                       /* 키 → 펼침 여부 */
var foldTouched={};
var toastTimer=null;

function toast(msg){
  var el=$('#toast');
  if(!el) return String(msg||'');
  el.textContent=String(msg||'');
  el.classList.add('show');
  if(toastTimer){ clearTimeout(toastTimer); toastTimer=null; }
  toastTimer=setTimeout(function(){
    var t=$('#toast');
    if(t) t.classList.remove('show');
  },1800);
  return String(msg||'');
}

var FOLDS={
  gmanage:{card:'pGroupFold', body:'pGroupPanel', head:'pGroupToggle'},
  fixed:{card:'pFixedFold', body:'', head:'foldFixedHead'},
  vmanage:{card:'vManageFold', body:'', head:'foldManageHead'}
};
function applyFold(key){
  var f=FOLDS[key];
  if(!f) return false;
  var card=$('#'+f.card);
  var b=f.body?$('#'+f.body):null;
  var openNow=!!FOLD[key];
  if(card){
    if(openNow&&b&&b.hidden){
      b.hidden=false;
      if(typeof requestAnimationFrame==='function'){
        requestAnimationFrame(function(){ card.classList.add('open'); });
      }else card.classList.add('open');
    }else if(openNow){
      card.classList.add('open');
    }else{
      card.classList.remove('open');
      if(b) b.hidden=true;
    }
  }else if(b){
    b.hidden=!openNow;
  }
  if(f.head){
    var h=$('#'+f.head);
    if(h) h.setAttribute('aria-expanded',openNow?'true':'false');
  }
  return openNow;
}
function toggleFold(key){
  FOLD[key]=!FOLD[key];
  foldTouched[key]=1;
  if(key==='gmanage') pGroupOpen=FOLD[key];
  applyFold(key);
  if(key==='gmanage') renderPGroupsPanel();
  return !!FOLD[key];
}
function foldBadges(){
  var g=groupById(planGroup)||getGroups()[0];
  var gb=$('#pGroupBadge');
  if(gb){
    var mem=g?g.members:[];
    gb.textContent=g
      ? (g.name+(mem.length?'('+mem.slice(0,4).join('·')+(mem.length>4?'…':'')+')':' (이용자 없음)')+' · '+mem.length+'명')
      : '그룹을 먼저 만들어 주세요';
  }
  var fb=$('#pFixedBadge');
  if(fb){
    var core='', n=0;
    [1,2,3,4,5].forEach(function(dow){
      var bl=baseBlocks(dow), sl=slotOf(dow);
      n+=bl.length;
      if(sl>=0&&bl[sl]) core=bl[sl];
    });
    fb.textContent='월–금 '+n+'항목 · 핵심 '+(core?(core.s+'–'+core.e):'미지정');
  }
  var vb=$('#vManageBadge');
  if(vb){
    var list=getVehicles();
    vb.textContent=list.length
      ? ('등록 차량 '+list.length+'대 · '+list.map(function(v){ return v.plate||v.model||v.id; }).join(', '))
      : '등록 차량 없음 · 여기서 차량을 등록하세요';
  }
}

/* ── 이용자 ◀ ▶ 전환 ── */
function stepUser(d){
  var vset=viewCodes();
  var list=(state.lg==='all')?vset:membersOf(state.lg).filter(function(c){ return vset.indexOf(c)>=0; });
  if(list.length<2) list=vset;
  if(!list.length) return '';
  var i=list.indexOf(state.code);
  var n=(i<0)?((d>0)?0:list.length-1):((i+d+list.length)%list.length);
  state.code=list[n];
  ssSet('code',state.code);
  if(sheetDate){
    if(saveTimer){ clearTimeout(saveTimer); saveTimer=null; }
    saveNow();
    sheetDate=null; sheetDay=null;
    var sh=$('#sheet');
    if(sh){ sh.hidden=true; sh.classList.remove('open'); }
    document.body.style.overflow='';
  }
  renderAll();
  var g=groupOfCode(state.code);
  toast('👤 '+state.code+(g?' · '+g.name:'')+' · '+(n+1)+'/'+list.length);
  return state.code;
}
