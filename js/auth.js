/* ═══════════════════════════════════════════════════════════════════════
   위밀리 활동일지 — auth.js : 사용자 권한 (제공인력 / 전담관리 전환 · PIN 잠금 · 화면 배치)
   · 원래 index.html 한 파일의 IIFE 안에 있던 코드를 그대로 옮겼다.
     함수·변수 이름을 하나도 바꾸지 않아 기존 동작이 그대로 유지된다.
   · 역할(PROLE) · 탭 배치(PGROUPS·PTABS) · roleCanOpen/roleGuard · goTab 화면 이동
   · renderTabs·renderMode — 역할에 맞는 탭·화면만 보이게 한다
   · 전담관리 비밀번호 — 번호는 저장하지 않고 SHA-256 해시만 저장(wemily.v1.adminPinHash)
   · 제공인력으로 내려가는 것은 바로, 올라가는 것만 비밀번호를 받는다
   ═══════════════════════════════════════════════════════════════════════ */
'use strict';
/* ── 전담관리 PIN 게이트 스위치 ────────────────────────────────────────
   · 웹앱(index.html): 값이 없으므로 true — 전담관리로 올라갈 때 비밀번호를 받는다.
   · 피클 미니앱(build_single.py가 만드는 단일 파일): 이 파일보다 앞에서
     var ADMIN_PIN_ENABLED=false; 로 선언해 둔다 → 잠금 창 없이 예전과 똑같이 동작한다. */
var ADMIN_PIN_ENABLED;
if(ADMIN_PIN_ENABLED===undefined) ADMIN_PIN_ENABLED=true;

/* ── 화면 ── */
function isCenterTab(k){ return k==='exp6'||k==='mon7'||k==='docs8'||k==='docs9'||k==='d10'; }
function renderTabs(){
  var g=pGroupNow(), h='';
  (PTABS[g]||PTABS.daily).forEach(function(t){
    if(!roleCanOpen(t.k)) return;
    var on=(t.k==='today')?(state.cat==='today'):(state.cat!=='today'&&state.mode===t.k);
    h+='<button data-ptab="'+t.k+'"'+(isCenterTab(t.k)?(' data-emode="'+t.k+'"'):(' data-mode="'+t.k+'"'))+
       ' class="'+(on?'on':'')+'">'+t.label+'<em>'+t.no+'</em></button>';
  });
  var el=$('#mtabs');
  if(el) el.innerHTML=h;
}
function roleGuard(){
  if(PROLE==='boss') return;
  if(state.cat==='center'&&state.mode==='docs9') return;
  if(state.cat==='center'){ state.cat='today'; ssSet('cat','today'); return; }
  if(state.cat!=='today'&&STAFF_TABS.indexOf(state.mode)<0){ state.mode='log'; ssSet('mode','log'); ssSet('umode','log'); }
}
function renderMode(){
  if(ADMIN_PIN_ENABLED) roleGuard();                    /* 웹앱: 역할에 맞지 않는 화면을 되돌린다 */
  ccOnboard();
  syncPlanCfgHint();
  if(!ADMIN_PIN_ENABLED&&pGroupNow()==='boss'&&PROLE!=='boss'){ PROLE='boss'; ssSet('role','boss'); }  /* 미니앱: 예전처럼 바로 올라간다 */
  if(ADMIN_PIN_ENABLED){ var cb=$('#ccBtn'); if(cb) cb.hidden=(PROLE!=='boss'); }
  var center=(state.cat==='center');
  var today=(state.cat==='today');
  var isPlan=!center&&!today&&(state.mode==='plan'), isTr=!center&&!today&&(state.mode==='tr'), isVeh=!center&&!today&&(state.mode==='veh'), isEv=!center&&!today&&(state.mode==='eval');
  var a=$('#wrapLog'), b=$('#pwrap'), c=$('#trwrap'), d=$('#vwrap'), e=$('#evwrap'), sub=$('#brandSub');
  if(a) a.hidden=(center||today||isPlan||isTr||isVeh||isEv);
  if(b) b.hidden=!isPlan;
  if(c) c.hidden=!isTr;
  if(d) d.hidden=!isVeh;
  if(e) e.hidden=!isEv;
  var isMon=(center&&state.mode==='mon7');
  var isDocs=(center&&state.mode==='docs8');
  var isDoc9=(center&&state.mode==='docs9');
  var isD10=(center&&state.mode==='d10');
  var cw=$('#cwrap'); if(cw) cw.hidden=!(center&&!isMon&&!isDocs&&!isDoc9&&!isD10);
  var mw=$('#mwrap'); if(mw) mw.hidden=!isMon;
  var dw=$('#d8wrap'); if(dw) dw.hidden=!isDocs;
  var d9w=$('#d9wrap'); if(d9w) d9w.hidden=!isDoc9;
  var d10w=$('#d10wrap'); if(d10w) d10w.hidden=!isD10;
  var tdw=$('#tdaywrap'); if(tdw) tdw.hidden=!today;
  var mt=$('#mtabs'); if(mt&&mt.style) mt.style.display='';
  var mv=$('#mnav'); if(mv&&mv.style) mv.style.display=today?'none':'';
  var ov=$('#ovBtn'); if(ov) ov.hidden=(center||today);
  var who=$('#mWho'); if(who) who.hidden=(center||today);
  if(sub) sub.textContent='동백점 특수지원센터 · '+(modeIsAfter()?'방과후 · ':'')+(today?'오늘 할 일':(center?(isMon?'모니터링 7호':(isDocs?'비치서류 8호':(isDoc9?'이용자서류 9호':(isD10?'연간마감 10호':'지출결의')))):(isPlan?'활동계획':(isTr?'송영현황':(isVeh?'차량일지':(isEv?'월말평가':'활동일지'))))));
  var bar=$('#planBar');
  if(bar) bar.hidden=!isPlan;
  renderCatBar();
  renderTabs();
  renderMast();
  if(today){ renderTday(); return; }
  if(center){ if(isMon) renderMon7(); else if(isDocs) renderD8(); else if(isDoc9) renderDoc9(); else if(isD10) renderD10(); else renderCenter(); return; }
  if(isPlan) renderPlan();
  if(isTr) renderTr();
  if(isVeh) renderVeh();
  if(isEv) renderEval();
}
function setMode(m){
  return goTab((m==='plan'||m==='tr'||m==='veh'||m==='eval'||m==='log')?m:'log');
}

/* ── 화면: 카테고리·탭 ── */
/* ── 역할 · 우선순위 화면 배치 ──────────────────────────────────────
   👩‍🏫 제공인력 = 매일·월간만 / 👔 전담관리 = 대표관리까지.
   내부 상태(state.cat · state.mode)와 저장 키는 하나도 바꾸지 않고
   보이는 카테고리·탭의 배치만 바꾼다. 그래서 예전 화면·저장값·점프가 모두 그대로 동작한다.
   1순위 매일: 오늘 할 일(30초) · 활동일지(2호) · 차량일지(4호)
   2순위 월간: 활동계획(1호) · 송영현황(3호) · 월말평가(5호) · 지출결의(6호)
   3순위 대표관리: 모니터링(7호) · 이용자서류(9호) · 비치서류(8호) · 연간마감(10호) */
/* 기본 진입은 제공인력. 전담관리(6·7·8·10호·센터 설정)는 비밀번호를 확인해야 올라간다. */
var PROLE='staff';
var STAFF_TABS=['today','log','veh','plan','tr','eval','docs9'];
function roleCanOpen(k){
  k=String(k||'');
  if(!ADMIN_PIN_ENABLED) return true;      /* 미니앱: 역할 제한 없음(예전 그대로) */
  if(PROLE==='boss') return true;
  return STAFF_TABS.indexOf(k)>=0;
}
var PGROUPS=[
  {k:'daily',  label:'⚡ 매일',    no:'1순위'},
  {k:'monthly',label:'📅 월간',    no:'2순위'},
  {k:'boss',   label:'🛡️ 대표관리',no:'3순위'}
];
var PTABS={
  daily:[{k:'today',label:'⚡ 오늘 할 일',no:'30초'},
         {k:'log',  label:'📋 활동일지',no:'2호'},
         {k:'veh',  label:'🚘 차량일지',no:'4호'}],
  monthly:[{k:'plan',label:'📅 활동계획',no:'1호'},
           {k:'tr',  label:'🚐 송영현황',no:'3호'},
           {k:'eval',label:'📝 월말평가',no:'5호'},
           {k:'exp6',label:'💳 지출결의',no:'6호'}],
  boss:[{k:'mon7', label:'🛡️ 모니터링',  no:'7호'},
        {k:'docs9',label:'📑 이용자서류',no:'9호'},
        {k:'docs8',label:'🤝 비치서류',  no:'8호'},
        {k:'d10',  label:'📦 연간마감',  no:'10호'}]
};
function pGroupOf(cat,mode){
  cat=cat||state.cat; mode=mode||state.mode;
  if(cat==='today') return 'daily';
  if(cat==='user') return (mode==='log'||mode==='veh')?'daily':'monthly';
  return (mode==='exp6')?'monthly':'boss';
}
function pGroupNow(){ return pGroupOf(state.cat,state.mode); }
function pTabName(k){
  var out='';
  Object.keys(PTABS).forEach(function(g){ PTABS[g].forEach(function(t){ if(t.k===k) out=t.label; }); });
  return out;
}
function pRemember(g,k){ if(g&&k) ssSet('pt_'+g,k); }
/* 🌞 / 🎒 서비스 모드 스위치 — 상단 탭 줄 바로 아래에 늘 보인다 */
function renderSvcBar(){
  var el=$('#svcBar'); if(!el) return false;
  var af=modeIsAfter();
  var h='<div class="svcsw" role="group" aria-label="서비스 모드 전환">';
  h+='<button type="button" data-smode="week" class="'+(af?'':'on')+'" aria-pressed="'+(af?'false':'true')+'">🌞 주간활동</button>';
  h+='<button type="button" data-smode="after" class="after'+(af?' on':'')+'" aria-pressed="'+(af?'true':'false')+'">🎒 방과후활동</button>';
  h+='</div>';
  h+='<span class="svccnt" aria-label="이 서비스 이용자 수">'+(af?'방과후':'주간')+' '+getCodes().length+'명</span>';
  el.innerHTML=h;
  return true;
}
/* 모드 전환 — 저장 접두어를 바꾸고, 앞 모드의 계산 캐시·편집 상태를 비운 뒤 새로 그린다 */
function setSvcMode(m,quiet){
  m=(m==='after')?'after':'week';
  if(m===SVC_MODE) return false;
  var wasBoss=(PROLE==='boss');
  /* 아직 저장 안 된 입력이 있을 때만 지금 서비스 저장소에 먼저 저장한다(초안 유실 방지).
     저장할 것이 없으면 아무것도 쓰지 않는다 — 모드를 오가는 것만으로 저장값이 바뀌지 않게. */
  try{ if(sheetDate && saveTimer) closeSheet(); }catch(e){}
  try{ if(pSaveTimer && planDirty){ clearTimeout(pSaveTimer); pSaveTimer=null; savePlan(); } }catch(e){}
  try{ planDirty=false; }catch(e){}
  SVC_MODE=m;
  try{ lsSet(MODE_KEY,m); }catch(e){}
  applyStore();
  planDoc=null; pSheet=null; pFixOpen={}; actMode={}; sheetDay=null; sheetDate=null;
  MON7PLAN={}; EXPD=null; D10DATA=null; D8FD=null;
  D9ISP=null; D9CONS=null; D9ACC=null; D9PROF=null; d13Last=null;
  try{ MON7.last=null; }catch(e){}
  try{ D10.pending=null; D10.err=''; D10.info=''; }catch(e){}
  try{ if(pSaveTimer){ clearTimeout(pSaveTimer); pSaveTimer=null; } }catch(e){}
  try{ ssSet('code',''); ssSet('lg','all'); ssSet('pgid',''); }catch(e){}
  boot();
  if(wasBoss && PROLE!=='boss'){
    try{
      if(typeof doSetRole==='function') doSetRole('boss',true);
      else { PROLE='boss'; ssSet('role','boss'); renderMode(); }
    }catch(e){}
  }
  if(!quiet) toast(m==='after'?'🎒 방과후활동 모드 — 방과후 기록만 표시합니다 (주간 기록과 분리 저장)':'🌞 주간활동 모드 — 주간 기록만 표시합니다');
  return true;
}
function renderCatBar(){
  var el=$('#catBar'); if(!el) return;
  var g=pGroupNow(), h='<div class="rolesw" role="group" aria-label="역할 전환">';
  h+='<button data-prole="staff" class="'+(PROLE==='staff'?'on':'')+'" aria-pressed="'+(PROLE==='staff'?'true':'false')+'">👩‍🏫 제공인력</button>';
  h+='<button data-prole="boss" class="'+(PROLE==='boss'?'on':'')+'" aria-pressed="'+(PROLE==='boss'?'true':'false')+'">👔 전담관리'+((ADMIN_PIN_ENABLED&&PROLE!=='boss')?' 🔒':'')+'</button>';
  h+='</div>';
  PGROUPS.forEach(function(x){
    if(x.k==='boss'&&PROLE!=='boss'){
      if(ADMIN_PIN_ENABLED){
        /* 웹앱: 제공인력에게는 9호(이용자서류)만 따로 꺼내 준다 */
        var on9=(state.cat==='center'&&state.mode==='docs9');
        h+='<button class="pgrp'+(on9?' on':'')+'" data-ptab="docs9" aria-pressed="'+(on9?'true':'false')+'">📑 이용자서류<em>9호</em></button>';
      }
      return;
    }
    h+='<button class="pgrp'+(g===x.k?' on':'')+'" data-pgrp="'+x.k+'" aria-pressed="'+(g===x.k?'true':'false')+'">'+x.label+'<em>'+x.no+'</em></button>';
  });
  el.innerHTML=h;
  renderSvcBar();
  renderProvBar();
}
function goTab(k){
  k=String(k||'');
  if(!roleCanOpen(k)){ adminGate(k); return true; }
  if(k==='today'){
    if(state.cat!=='today'){ ssSet('catprev',state.cat); state.cat='today'; ssSet('cat','today'); }
    renderMode();
    pRemember('daily',k);
    try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){}
    return true;
  }
  if(k==='log'||k==='plan'||k==='tr'||k==='veh'||k==='eval'){
    if(state.cat!=='user'){ state.cat='user'; ssSet('cat','user'); }
    state.mode=k; ssSet('mode',k); ssSet('umode',k);
    if(k==='plan'&&!planDoc) planDoc=readPlan(state.pym,planGroup);
    renderMode();
    if(k==='log') renderAll();
    pRemember(pGroupOf('user',k),k);
    try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){}
    return true;
  }
  if(isCenterTab(k)){
    if(!ADMIN_PIN_ENABLED&&k!=='exp6'&&PROLE!=='boss'){ PROLE='boss'; ssSet('role','boss'); }  /* 미니앱 */
    state.cat='center'; state.mode=k;
    ssSet('cat','center'); ssSet('mode',k); ssSet('cmode',k);
    renderMode();
    pRemember(pGroupOf('center',k),k);
    try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){}
    return true;
  }
  return false;
}
function setRole(r,quiet){
  r=(r==='staff')?'staff':'boss';
  if(PROLE===r) return false;
  /* 웹앱: 전담관리로 올라갈 때는 항상 비밀번호를 받는다. 내려오는 것은 바로. (미니앱은 그냥 올라간다) */
  if(ADMIN_PIN_ENABLED&&r==='boss'){ adminGate(null); return false; }
  return doSetRole(r,quiet);   /* 웹앱에서는 늘 'staff' — 미니앱은 올라갈 때도 이 길로 온다 */
}
function doSetRole(r,quiet){
  PROLE=r; ssSet('role',r);
  if(r==='staff'&&pGroupNow()==='boss'){
    /* 대표관리 탭에 있었다면 월간(마지막 사용 탭)으로 물러난다 */
    var back=ssGet('pt_monthly')||'plan';
    if(!quiet) toast('👩‍🏫 제공인력 모드 — 매일·월간 화면만 보입니다');
    goTab(back);
    return true;
  }
  renderMode();
  if(!quiet) toast(r==='staff'?'👩‍🏫 제공인력 모드 — 매일·월간만 표시':'👔 전담관리 모드 — 센터장 서류까지 모두 표시');
  return true;
}
/* ══════════ 🔐 전담관리 비밀번호 ══════════
   · 비밀번호 자체는 저장하지 않고 SHA-256 해시만 저장한다 (wemily.v1.adminPinHash → 원격 kv_store 동기화).
   · 해시가 아직 없으면 처음 한 번은 사용자가 직접 정한다. 소스에는 어떤 번호도 들어 있지 않다.
   · 제공인력으로 내려가는 것은 비밀번호 없이 바로, 올라가는 것만 비밀번호를 받는다. */
var ADM_KEY='adminPinHash', ADM_SALT='wemily:director:v1:', admMode='', admTarget=null;
function admStoredHash(){ var h=String(lsGet(SHARED_ROOT+ADM_KEY)||''); return /^[0-9a-f]{64}$/.test(h)?h:''; }
function admHasPin(){ return !!admStoredHash(); }
/* 순수 JS SHA-256 (파일로 열어도·오프라인에서도 동작하도록 crypto.subtle에 기대지 않는다) */
function sha256Hex(msg){
  msg=String(msg);
  function rr(n,x){ return (n>>>x)|(n<<(32-x)); }
  var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
         0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
         0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
         0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
         0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
         0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
         0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
         0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var bytes=[], i, c;
  for(i=0;i<msg.length;i++){
    c=msg.charCodeAt(i);
    if(c<0x80) bytes.push(c);
    else if(c<0x800){ bytes.push(0xc0|(c>>6), 0x80|(c&63)); }
    else if(c<0xd800||c>=0xe000){ bytes.push(0xe0|(c>>12), 0x80|((c>>6)&63), 0x80|(c&63)); }
    else { i++; c=0x10000+(((c&0x3ff)<<10)|(msg.charCodeAt(i)&0x3ff)); bytes.push(0xf0|(c>>18),0x80|((c>>12)&63),0x80|((c>>6)&63),0x80|(c&63)); }
  }
  var l=bytes.length;
  bytes.push(0x80);
  while(bytes.length%64!==56) bytes.push(0);
  var hi=Math.floor(l/0x20000000), lo=(l<<3)>>>0;
  bytes.push((hi>>>24)&255,(hi>>>16)&255,(hi>>>8)&255,hi&255,(lo>>>24)&255,(lo>>>16)&255,(lo>>>8)&255,lo&255);
  for(var off=0;off<bytes.length;off+=64){
    var w=new Array(64);
    for(i=0;i<16;i++) w[i]=((bytes[off+i*4]<<24)|(bytes[off+i*4+1]<<16)|(bytes[off+i*4+2]<<8)|bytes[off+i*4+3]);
    for(i=16;i<64;i++){
      var s0=rr(w[i-15],7)^rr(w[i-15],18)^(w[i-15]>>>3);
      var s1=rr(w[i-2],17)^rr(w[i-2],19)^(w[i-2]>>>10);
      w[i]=(w[i-16]+s0+w[i-7]+s1)|0;
    }
    var a=H[0],b=H[1],cc2=H[2],d=H[3],e=H[4],f=H[5],g=H[6],hh=H[7];
    for(i=0;i<64;i++){
      var S1=rr(e,6)^rr(e,11)^rr(e,25), ch=(e&f)^((~e)&g);
      var t1=(hh+S1+ch+K[i]+w[i])|0;
      var S0=rr(a,2)^rr(a,13)^rr(a,22), mj=(a&b)^(a&cc2)^(b&cc2);
      var t2=(S0+mj)|0;
      hh=g; g=f; f=e; e=(d+t1)|0; d=cc2; cc2=b; b=a; a=(t1+t2)|0;
    }
    H[0]=(H[0]+a)|0; H[1]=(H[1]+b)|0; H[2]=(H[2]+cc2)|0; H[3]=(H[3]+d)|0;
    H[4]=(H[4]+e)|0; H[5]=(H[5]+f)|0; H[6]=(H[6]+g)|0; H[7]=(H[7]+hh)|0;
  }
  var out='';
  for(i=0;i<8;i++){ var v=H[i]>>>0; out+=('00000000'+v.toString(16)).slice(-8); }
  return out;
}
function admHash(pin){ return sha256Hex(ADM_SALT+String(pin)); }
function admMsgSet(t,ok){ var m=$('#admMsg'); if(!m) return; m.className='adg-msg'+(ok?' ok':''); m.textContent=t||''; }
function adminGate(target){
  admTarget=target||null;
  adminGateBind();
  var wrap=$('#admGate'); if(!wrap) return false;
  admMode=admHasPin()?'enter':'setup';
  $('#admTitle').textContent = admMode==='setup' ? '🔐 전담관리 비밀번호 설정' : '🔐 전담관리 비밀번호 입력';
  $('#admSub').textContent = (admMode==='setup')
    ? '전담관리는 지출·모니터링·비치서류·연간마감처럼 센터 전체 기록을 다룹니다. 쓸 비밀번호를 지금 정해 주세요. (해시만 저장되고 기기끼리 동기화됩니다)'
    : '전담관리 메뉴(6·7·8·10호·센터 설정)를 쓰려면 비밀번호가 필요합니다.';
  $('#admOk').textContent = admMode==='setup' ? '설정하고 전담관리로' : '확인';
  var cw=$('#admConfirmWrap'); if(cw) cw.hidden=(admMode!=='setup');
  var p1=$('#admPin'), p2=$('#admPin2');
  if(p1) p1.value=''; if(p2) p2.value='';
  admMsgSet('');
  wrap.hidden=false;
  try{ if(p1) p1.focus(); }catch(e){}
  return true;
}
function adminGateClose(){ var w=$('#admGate'); if(w) w.hidden=true; admTarget=null; admMsgSet(''); }
function adminGateSubmit(){
  var p1=$('#admPin'), p2=$('#admPin2');
  var pin=String((p1&&p1.value)||'').replace(/\D/g,'');
  var pin2=String((p2&&p2.value)||'').replace(/\D/g,'');
  if(admMode==='setup'){
    if(pin.length<4||pin.length>8){ admMsgSet('숫자 4~8자리로 정해 주세요.'); return false; }
    if(pin!==pin2){ admMsgSet('두 번 입력한 번호가 다릅니다.'); return false; }
    lsSet(SHARED_ROOT+ADM_KEY,admHash(pin));
    var t1=admTarget; admTarget=null;
    var w1=$('#admGate'); if(w1) w1.hidden=true; admMsgSet('');
    doSetRole('boss',true);
    toast('👔 전담관리 비밀번호를 저장했습니다 — 다음부터는 이 번호로 열립니다');
    if(typeof t1==='string'&&t1) navigateAfterGate(t1);
    return true;
  }
  if(!pin){ admMsgSet('비밀번호를 입력해 주세요.'); return false; }
  if(admHash(pin)!==admStoredHash()){
    admMsgSet('비밀번호가 맞지 않습니다. 다시 입력해 주세요.');
    if(p1) p1.value='';
    try{ if(p1) p1.focus(); }catch(e){}
    return false;
  }
  var t2=admTarget; admTarget=null;
  var w2=$('#admGate'); if(w2) w2.hidden=true; admMsgSet('');
  doSetRole('boss',true);
  toast('👔 전담관리 모드 — 센터장 서류까지 모두 표시');
  if(typeof t2==='string'&&t2) navigateAfterGate(t2);
  return true;
}
function navigateAfterGate(t){
  if(t==='cc'){ ccOpen(); return true; }
  return goTab(t);
}
function adminGateBind(){
  var w=$('#admGate'); if(!w||w.getAttribute('data-bound')==='1') return;
  w.setAttribute('data-bound','1');
  var x=$('#admX'); if(x) x.addEventListener('click',adminGateClose);
  var c=$('#admCancel'); if(c) c.addEventListener('click',adminGateClose);
  var ok=$('#admOk'); if(ok) ok.addEventListener('click',adminGateSubmit);
  ['admPin','admPin2'].forEach(function(id){
    var el=$('#'+id); if(!el) return;
    el.addEventListener('keydown',function(ev){ if(ev.key==='Enter'){ ev.preventDefault(); adminGateSubmit(); } });
    el.addEventListener('input',function(){ this.value=String(this.value||'').replace(/\D/g,'').slice(0,8); admMsgSet(''); });
  });
}
function goGroup(g){
  g=String(g||'');
  if(!PTABS[g]) return false;
  if(g==='boss'&&PROLE!=='boss'){
    if(ADMIN_PIN_ENABLED) return goTab('docs9');        /* 웹앱: 제공인력은 9호만 */
    PROLE='boss'; ssSet('role','boss');                  /* 미니앱: 예전처럼 바로 올라간다 */
  }
  if(pGroupNow()===g){ renderMode(); return true; }
  var last=ssGet('pt_'+g), tab='';
  (PTABS[g]||[]).forEach(function(t){ if(t.k===last) tab=t.k; });
  if(!tab) tab=(g==='daily')?'today':((g==='monthly')?'plan':'mon7');
  return goTab(tab);
}
function onNavClick(ev){
  if(!ev||!ev.target||!ev.target.closest) return false;
  var el=ev.target.closest('[data-smode]');
  if(el){ setSvcMode(el.getAttribute('data-smode')); return true; }
  el=ev.target.closest('[data-prole]');
  if(el){ setRole(el.getAttribute('data-prole')); return true; }
  el=ev.target.closest('[data-pgrp]');
  if(el){ goGroup(el.getAttribute('data-pgrp')); return true; }
  el=ev.target.closest('[data-ptab]');
  if(el){ goTab(el.getAttribute('data-ptab')); return true; }
  return false;
}
function setCat(c){
  c=(c==='today')?'today':(c==='center'?'center':'user');
  if(c===state.cat) return;
  if(c==='today'){
    ssSet('catprev',state.cat);
    state.cat='today'; ssSet('cat','today');
    renderMode();
    try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){}
    return;
  }
  if(c==='center'){
    if(state.mode!=='exp6'&&state.mode!=='mon7'&&state.mode!=='docs8'&&state.mode!=='docs9'&&state.mode!=='d10') ssSet('umode',state.mode);
    var cm=ssGet('cmode');
    state.cat='center'; state.mode=(cm==='mon7'||cm==='docs8'||cm==='docs9'||cm==='d10')?cm:'exp6';
  }else{
    state.cat='user';
    var m=ssGet('umode');
    state.mode=(m==='plan'||m==='tr'||m==='veh'||m==='eval')?m:'log';
  }
  ssSet('cat',state.cat); ssSet('mode',state.mode);
  renderMode();
  if(state.cat==='center'){ if(state.mode==='mon7') renderMon7(); else if(state.mode==='docs8') renderD8(); else if(state.mode==='docs9') renderDoc9(); else if(state.mode==='d10') renderD10(); else renderCenter(); }
  else{ renderAll(); }
  try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){}
}

/* ── 화면: 수입·예산·목록 ── */
function expPctTxt(p){ return (Math.round(p*10)/10).toFixed(1); }
function renderCenter(){
  if(state.cat!=='center') return;
  renderMast();
  var ym=state.ym, b=expBudget(ym), s=b.src;
  var el;
  el=$('#expMonthLbl'); if(el) el.textContent=trYmLbl(ym);
  el=$('#expIncome'); if(el) el.textContent=expMoney(b.income);
  el=$('#expIncomeSrc');
  if(el){
    var lab=(s.basis==='manual')?'직접 입력':(s.basis==='prev'?'전월 '+trYmLbl(s.ym)+' 2호 집계':'당월 2호 집계');
    el.innerHTML=lab+(s.basis==='manual'?'':(s.hours?' · <b>'+fH(s.hours)+'시간</b>':''))+
      (s.auto?' <span style="opacity:.72">(자동)</span>':'');
  }
  var bh='';
  [['cur','당월 2호'],['prev','전월 2호'],['manual','직접 입력']].forEach(function(x){
    bh+='<button data-ebasis="'+x[0]+'" class="'+(s.basis===x[0]?'on':'')+'">'+x[1]+'</button>';
  });
  el=$('#expBasis'); if(el) el.innerHTML=bh;
  el=$('#expManualWrap'); if(el) el.hidden=(s.basis!=='manual');
  el=$('#expManual'); if(el && s.basis==='manual') el.value=String(s.manual||0);

  el=$('#expProgVal'); if(el) el.innerHTML=expMoney(b.prog)+'<i>원</i>';
  el=$('#expProgPct'); if(el) el.textContent=expPctTxt(b.progPct)+'%';
  el=$('#expProgBar');
  if(el){ el.className='fill'+(b.status.key==='low'?' warm':(b.status.key==='good'?' good':'')); el.style.width=(Math.round(Math.max(0,Math.min(100,b.progPct))*10)/10)+'%'; }
  el=$('#expProgBadge'); if(el){ el.className='ebadge '+b.status.key; el.textContent=b.status.label; }

  el=$('#expOpVal'); if(el) el.innerHTML=expMoney(b.op)+'<i>원</i>';
  el=$('#expOpPct'); if(el) el.textContent=expPctTxt(b.opPct)+'%';
  el=$('#expOpBar'); if(el) el.style.width=(Math.round(Math.max(0,Math.min(100,b.opPct))*10)/10)+'%';

  var y=expYearOf(ym), r=expReadRate(y);
  el=$('#expRateYear'); if(el) el.textContent=y+'년 시간당 단가';
  el=$('#expRateOne'); if(el && document.activeElement!==el) el.value=expMoney(r.one);
  el=$('#expRateTwo'); if(el && document.activeElement!==el) el.value=expMoney(r.two);
  el=$('#expRateThree'); if(el && document.activeElement!==el) el.value=expMoney(r.three);
  el=$('#expRateFour'); if(el && document.activeElement!==el) el.value=(r.four===undefined?'':expMoney(r.four));
  el=$('#expRateFourLab'); if(el) el.hidden=!modeIsAfter();
  el=$('#expRateThreeLbl'); if(el) el.textContent=modeIsAfter()?'3인 그룹':'3인 이상 그룹';
  el=$('#expRates'); if(el){ el.hidden=!EXPUI.rateOpen; el.style.gridTemplateColumns=modeIsAfter()?'repeat(4,1fr)':''; }
  el=$('#expRateNote'); if(el) el.textContent=modeIsAfter()
    ? '2026년 방과후활동서비스 고시 단가입니다(4인 그룹까지 · 1인 150% · 3인 90% · 4인 80%). 해마다 고시 단가가 바뀌면 그 해 값으로 저장됩니다.'
    : '2026년 주간활동서비스 단가입니다. 해마다 고시 단가가 바뀌면 그 해 값으로 저장됩니다.';
  el=$('#expIncomeNote'); if(el) el.textContent='수입은 2호 활동일지의 인정시간에 이용자 바우처 유형('+(modeIsAfter()?'1인집중·2인그룹·3인그룹·4인그룹':'1인집중·2인그룹·3인그룹')+')의 시간당 단가를 곱해 계산합니다. 유형을 정하지 않은 이용자는 그룹 인원으로 단가를 정합니다.';
  el=$('#expRateArrow'); if(el) el.textContent=EXPUI.rateOpen?'▾':'▸';

  el=$('#expAgg'); if(el) el.hidden=!EXPUI.aggOpen;
  el=$('#expAggArrow'); if(el) el.textContent=EXPUI.aggOpen?'▾':'▸';
  el=$('#expAggBody');
  if(el){
    var calc=(s.basis==='manual')?s.cur:s.calc;
    var rows=(calc&&calc.rows)||[], ah='';
    if(!rows.length) ah='<div class="efine">2호 활동일지 기록이 있는 이용자가 없습니다.</div>';
    else{
      ah='<table><thead><tr><th>이용자</th><th>유형</th><th>인원</th><th>시간</th><th>단가</th><th>금액</th></tr></thead><tbody>';
      rows.forEach(function(x){
        var vtTxt=(x.vtype?getVtypeLabel(x.vtype):('그룹 '+x.size+'인'));
        ah+='<tr><td class="n">'+esc(x.code)+vtypeTag(x.code)+'</td><td>'+esc(vtTxt)+'</td><td>'+x.size+'인</td><td>'+fH(x.hours)+'</td><td>'+expMoney(x.rate)+'</td><td>'+expMoney(x.amount)+'</td></tr>';
      });
      ah+='</tbody></table><div class="efine">합계 '+fH(calc.hours)+'시간 · '+expMoney(calc.amount)+'원</div>';
    }
    el.innerHTML=ah;
  }

  el=$('#expCount'); if(el) el.textContent=b.count?b.count+'건 · '+expMoney(b.prog+b.op)+'원':'0건';

  var list=expSort(expList(ym)), lh='';
  if(!list.length){
    lh='<div class="xempty"><b>이 달 지출결의서가 없습니다</b>영수증 사진을 올리면 1장 지출결의서 · 2장 증빙 · 3장 검수서를 한 번에 만들 수 있습니다.</div>';
  }else{
    list.forEach(function(o){ lh+=expCardHTML(o); });
  }
  el=$('#expList'); if(el) el.innerHTML=lh;
}
function expCardHTML(o){
  var amt=expAmount(o), c=EXP_CAT[o.cat]||EXP_CAT.prog;
  var d=(o.payDate||o.date);
  var h='<article class="xcard">';
  h+='<div class="xh"><div>';
  h+='<span class="xno">제'+esc(o.id)+'호</span><span class="xcat '+c.key+'">'+c.label+'</span>';
  h+='<div class="xv">'+esc(o.vendor||'거래처 미입력')+'</div>';
  h+='<div class="xd">'+esc(o.title||'적요 미입력')+(d?' · '+esc(expDateK(d))+' 지출':'')+'</div>';
  h+='</div><div class="xamt">'+expMoney(amt)+'<i>원</i></div></div>';
  if(EXPDEL===o.id){
    h+='<div class="xdelask"><b>이 지출결의서를 삭제할까요?</b><br>삭제하면 되돌릴 수 없습니다.'+
       '<div class="xb"><button data-exno="1">취소</button><button class="ok" data-exok="'+esc(o.id)+'">삭제</button></div></div>';
  }else{
    h+='<div class="xacts">'+
       '<button class="pri" data-exview="'+esc(o.id)+'">3장 세트</button>'+
       '<button data-exedit="'+esc(o.id)+'">수정</button>'+
       '<button class="del" data-exdel="'+esc(o.id)+'">삭제</button></div>';
  }
  h+='</article>';
  return h;
}

/* ── 입력 폼 ── */
function blankExp(){
  var today=ymdOf(new Date());
  var dflt=(today.slice(0,7)===state.ym)?today:(state.ym+'-01');
  var st=getStaff();
  return expNorm({
    id:'',cat:'prog',date:dflt,payDate:dflt,payMethod:'법인카드',vendor:'',title:'',
    items:[{name:'',spec:'',qty:1,price:0}],note:'',org:'위밀리',
    roles:{staff:(st[0]&&st[0].name)||'',team:'',chief:''},
    inspect:{date:'',inspector:(st[0]&&st[0].name)||'',result:'적합',note:''},
    receiptImgs:[],itemImgs:[]
  });
}
function expNew(){
  EXPD=blankExp(); EXPMODE='new';
  var t=$('#expFormTitle'); if(t) t.textContent='새 지출결의서';
  renderExpForm();
  var m=$('#expFormModal'); if(m) m.hidden=false;
  try{ document.body.style.overflow='hidden'; }catch(e){}
}
function expEdit(id){
  var o=expFind(state.ym,id);
  if(!o) return false;
  EXPD=expNorm(JSON.parse(JSON.stringify(o))); EXPMODE='edit';
  var t=$('#expFormTitle'); if(t) t.textContent='지출결의서 수정 · 제'+o.id+'호';
  renderExpForm();
  var m=$('#expFormModal'); if(m) m.hidden=false;
  try{ document.body.style.overflow='hidden'; }catch(e){}
  return true;
}
function closeExpForm(){
  var m=$('#expFormModal'); if(m) m.hidden=true;
  var b=$('#expFormBody'); if(b) b.innerHTML='';
  EXPD=null; EXPMODE='';
  try{ document.body.style.overflow=''; }catch(e){}
}
function xfInput(label,id,ef,val,type,cls,extra){
  return '<label class="xf '+(cls||'')+'"><span>'+label+'</span><input id="'+id+'" type="'+(type||'text')+'" data-ef="'+ef+'" value="'+esc(val)+'" '+(extra||'')+'></label>';
}
function xfSelect(label,id,ef,val,opts,cls){
  var h='<label class="xf '+(cls||'')+'"><span>'+label+'</span><select id="'+id+'" data-ef="'+ef+'">';
  opts.forEach(function(o){ h+='<option value="'+esc(o)+'"'+(o===val?' selected':'')+'>'+esc(o)+'</option>'; });
  h+='</select></label>';
  return h;
}
function xfTextarea(label,id,ef,val,cls){
  return '<label class="xf '+(cls||'')+'"><span>'+label+'</span><textarea id="'+id+'" data-ef="'+ef+'">'+esc(val)+'</textarea></label>';
}
function expItemRowHTML(it,i){
  var amt=expItemAmount(it);
  return '<div class="xitem">'+
    '<label class="xf nm"><span>품명</span><input id="expIName'+i+'" data-ei="'+i+'" data-eif="name" value="'+esc(it.name)+'" placeholder="예: A4용지"></label>'+
    '<label class="xf"><span>규격</span><input id="expISpec'+i+'" data-ei="'+i+'" data-eif="spec" value="'+esc(it.spec)+'" placeholder="예: 80g"></label>'+
    '<label class="xf"><span>수량</span><input id="expIQty'+i+'" data-ei="'+i+'" data-eif="qty" inputmode="decimal" value="'+esc(it.qty)+'"></label>'+
    '<label class="xf"><span>단가</span><input id="expIPrice'+i+'" data-ei="'+i+'" data-eif="price" inputmode="numeric" value="'+esc(it.price)+'"></label>'+
    '<div class="amtline"><span>금액 <b id="expIAmt'+i+'">'+expMoney(amt)+'</b>원</span><button type="button" data-exidel="'+i+'" aria-label="품목 삭제">✕</button></div>'+
  '</div>';
}
function expThumbsHTML(list,kind){
  var h='<div class="xthumbs">';
  (list||[]).forEach(function(src,i){
    h+='<div class="xthumb"><img src="'+src+'" alt="첨부 사진"><button type="button" data-eximgdel="'+i+'" data-eximgkind="'+kind+'" aria-label="사진 삭제">✕</button></div>';
  });
  h+='</div>';
  return h;
}
function renderExpForm(){
  var body=$('#expFormBody'); if(!body||!EXPD) return;
  var o=EXPD, amt=expAmount(o), h='';
  h+='<div class="xfb">';
  h+='<div class="xcat2">';
  ['prog','op'].forEach(function(k){
    h+='<button type="button" data-ecat="'+k+'" class="'+(o.cat===k?'on':'')+'">'+EXP_CAT[k].label+'</button>';
  });
  h+='</div>';
  h+='<section class="xsec"><h3>기본 정보</h3><div class="xgrid">';
  h+=xfInput('발의일','expDate','date',o.date,'date');
  h+=xfInput('지출일','expPayDate','payDate',o.payDate,'date');
  h+=xfSelect('지급방법','expPayMethod','payMethod',o.payMethod,EXP_PAY);
  h+=xfInput('기관명','expOrg','org',o.org,'text');
  h+=xfInput('거래처','expVendor','vendor',o.vendor,'text','full','placeholder="예: 문구나라"');
  h+=xfInput('적요(사용 목적)','expTitle','title',o.title,'text','full','placeholder="예: 프로그램 재료비"');
  h+='</div></section>';
  h+='<section class="xsec"><h3>결재란</h3><div class="xgrid">';
  h+=xfInput('담당','expRoleStaff','roles.staff',o.roles.staff);
  h+=xfInput('팀장','expRoleTeam','roles.team',o.roles.team);
  h+=xfInput('시설장','expRoleChief','roles.chief',o.roles.chief);
  h+='</div></section>';
  h+='<section class="xsec"><h3>품목 내역</h3><div class="xitems">';
  o.items.forEach(function(it,i){ h+=expItemRowHTML(it,i); });
  h+='</div><button type="button" class="xmore" id="expItemAdd">＋ 품목 추가</button>';
  h+='<div class="xtotal">합계 <b id="expFormTotal">'+expMoney(amt)+'</b>원</div></section>';
  h+='<section class="xsec"><h3>2장 첨부 · 영수증 / 거래명세서 / 구매내역서</h3>';
  h+=expThumbsHTML(o.receiptImgs,'receipt');
  h+='<div class="xup"><label>📷 사진 추가<input type="file" id="expRcpInput" accept="image/*" multiple data-eg="receiptImgs"></label></div>';
  h+='<p class="xfine">업로드하면 최대 폭 900px · JPEG(72%)로 자동 압축해 저장합니다. 여러 장을 한 번에 고를 수 있습니다.</p></section>';
  h+='<section class="xsec"><h3>3장 첨부 · 구매물품 검수 사진</h3>';
  h+=expThumbsHTML(o.itemImgs,'item');
  h+='<div class="xup"><label>📷 검수 사진 추가<input type="file" id="expItemInput" accept="image/*" multiple data-eg="itemImgs"></label></div>';
  h+='<p class="xfine">물품을 받은 뒤 촬영한 사진을 올리면 3장 물품검수서에 그대로 들어갑니다.</p></section>';
  h+='<section class="xsec"><h3>검수</h3><div class="xgrid">';
  h+=xfInput('검수일','expInspectDate','inspect.date',o.inspect.date,'date');
  h+=xfInput('검수자','expInspector','inspect.inspector',o.inspect.inspector);
  h+=xfSelect('검수결과','expResult','inspect.result',o.inspect.result,EXP_RESULT,'full');
  h+=xfTextarea('검수의견','expInspectNote','inspect.note',o.inspect.note,'full');
  h+='</div></section>';
  h+='</div>';
  body.innerHTML=h;
}
function expSetPath(o,path,val){
  var parts=String(path||'').split('.');
  if(parts.length===1){ o[parts[0]]=val; return; }
  if(parts.length===2){
    if(!o[parts[0]]||typeof o[parts[0]]!=='object') o[parts[0]]={};
    o[parts[0]][parts[1]]=val;
  }
}
function expRefreshTotal(){
  if(!EXPD) return;
  var el=$('#expFormTotal'); if(el) el.innerHTML=expMoney(expAmount(EXPD));
  EXPD.items.forEach(function(it,i){
    var a=$('#expIAmt'+i); if(a) a.textContent=expMoney(expItemAmount(it));
  });
}
function expAddItem(){
  if(!EXPD) return;
  EXPD.items.push({name:'',spec:'',qty:1,price:0});
  renderExpForm();
}
function expDelItem(i){
  if(!EXPD) return;
  EXPD.items.splice(i,1);
  if(!EXPD.items.length) EXPD.items.push({name:'',spec:'',qty:1,price:0});
  renderExpForm();
}
function expAddFiles(files,kind){
  var arr=[];
  if(files){ for(var i=0;i<files.length;i++) arr.push(files[i]); }
  if(!arr.length||!EXPD){ return; }
  var left=arr.length;
  function doneOne(){
    if(--left>0) return;
    renderExpForm();
    toast(arr.length+'장의 사진을 첨부했습니다');
  }
  arr.forEach(function(f){
    expFileData(f,function(url){
      if(!url){ doneOne(); return; }
      expShrink(url,function(small){
        if(EXPD && small) EXPD[kind].push(small);
        doneOne();
      });
    });
  });
}
function expFileData(file,cb){
  if(typeof FileReader==='undefined'){ cb(''); return; }
  try{
    var fr=new FileReader();
    fr.onload=function(){ cb(String(fr.result||'')); };
    fr.onerror=function(){ cb(''); };
    fr.readAsDataURL(file);
  }catch(e){ cb(''); }
}
function expImgMath(w,h,maxW){
  w=Math.max(1,Math.round(Number(w)||1)); h=Math.max(1,Math.round(Number(h)||1));
  maxW=maxW||900;
  if(w<=maxW) return {w:w,h:h,scale:1};
  var s=maxW/w;
  return {w:maxW,h:Math.max(1,Math.round(h*s)),scale:s};
}
function expShrink(url,cb){
  if(typeof Image==='undefined'){ cb(url); return; }
  var img=new Image();
  img.onload=function(){
    try{
      var m=expImgMath(img.naturalWidth||img.width,img.naturalHeight||img.height,900);
      var cv=document.createElement('canvas');
      cv.width=m.w; cv.height=m.h;
      var c=cv.getContext('2d');
      if(!c){ cb(url); return; }
      c.fillStyle='#fff'; c.fillRect(0,0,m.w,m.h);
      c.drawImage(img,0,0,m.w,m.h);
      cb(cv.toDataURL('image/jpeg',0.72));
    }catch(e){ cb(url); }
  };
  img.onerror=function(){ cb(url); };
  try{ img.src=url; }catch(e){ cb(url); }
}
function expSubmit(){
  if(!EXPD) return false;
  var err='';
  if(!trimS(EXPD.vendor)) err='거래처를 입력해 주세요.';
  else if(!trimS(EXPD.title)) err='적요(사용 목적)를 입력해 주세요.';
  else if(expAmount(EXPD)<=0) err='품목의 수량·단가를 입력해 주세요.';
  if(err){ toast(err); return false; }
  if(!EXPD.inspect.date) EXPD.inspect.date=EXPD.payDate||EXPD.date||'';
  if(!trimS(EXPD.inspect.inspector)) EXPD.inspect.inspector=EXPD.roles.staff||'';
  var ym=state.ym, list=expList(ym), editing=(EXPMODE==='edit'&&EXPD.id);
  if(editing){
    var hit=false;
    list=list.map(function(o){ if(o.id===EXPD.id){ hit=true; return expNorm(EXPD); } return o; });
    if(!hit) list.push(expNorm(EXPD));
  }else{
    EXPD.id=expNextId(ym,list);
    list.push(expNorm(EXPD));
  }
  if(!expSaveAll(ym,list)){
    toast('저장 공간이 부족합니다. 사진 수를 줄여 다시 시도해 주세요.');
    return false;
  }
  var savedId=EXPD.id;
  closeExpForm();
  renderCenter();
  toast('지출결의서 제'+savedId+'호를 저장했습니다');
  return true;
}
function expAskDel(id){ EXPDEL=id; renderCenter(); }
function expDel(id){
  var list=expList(state.ym).filter(function(o){ return o.id!==id; });
  var ok=expSaveAll(state.ym,list);
  EXPDEL='';
  renderCenter();
  if(ok) toast('지출결의서를 삭제했습니다');
  return ok;
}
function expSetBasis(b){
  var ym=state.ym, cfg=expReadCfg(ym);
  cfg.basis=(b==='cur'||b==='prev'||b==='manual')?b:'';
  expWriteCfg(ym,cfg);
  renderCenter();
}
function expSetManual(v){
  var ym=state.ym, cfg=expReadCfg(ym);
  cfg.basis='manual'; cfg.manual=Math.max(0,Math.round(expNum(v,0)));
  expWriteCfg(ym,cfg);
  renderCenter();
}
function expSetRate(field,v){
  var y=expYearOf(state.ym), r=expReadRate(y);
  r[field]=Math.max(0,Math.round(expNum(v,0)));
  expWriteRate(y,r);
  renderCenter();
}

/* ── 3장 세트 미리보기 ── */
function expDocData(o){
  o=expNorm(o);
  var amount=expAmount(o);
  var items=[], sum=0;
  o.items.forEach(function(it){
    var a=expItemAmount(it);
    sum+=a;
    items.push({name:it.name,spec:it.spec,qty:(it.qty||''),price:it.price,amount:a});
  });
  return {
    o:o, id:o.id, org:o.org, amount:amount, kor:expKorWon(amount),
    cat:o.cat, catLabel:EXP_CAT[o.cat].label,
    dateStr:expDateK(o.date), payDateStr:expDateK(o.payDate||o.date),
    dateKo:expDateKo(o.date), payDateKo:expDateKo(o.payDate||o.date),
    vendor:o.vendor, title:o.title, note:o.note, payMethod:o.payMethod,
    roles:o.roles, inspect:o.inspect, items:items
  };
}
function expPreloadImages(list,cb){
  list=(list||[]).filter(Boolean);
  if(!list.length || typeof Image==='undefined'){ cb([]); return; }
  var out=new Array(list.length), left=list.length, finished=false;
  var timer=null;
  function finish(){
    if(finished) return;
    finished=true;
    if(timer) clearTimeout(timer);
    cb(out);
  }
  function one(){
    if(--left<=0) finish();
  }
  list.forEach(function(src,i){
    try{
      var im=new Image();
      im.onload=function(){ out[i]=im; one(); };
      im.onerror=function(){ one(); };
      im.src=src;
    }catch(e){ one(); }
  });
  try{ timer=setTimeout(finish,2600); }catch(e){}
}
function exFont(ctx,size,bold,mono){
  ctx.font=(bold?'700 ':'400 ')+size+'px '+(mono?PMONO:PFONT);
}
function exText(ctx,t,x,y,size,opt){
  opt=opt||{};
  exFont(ctx,size,opt.bold,opt.mono);
  ctx.fillStyle=opt.color||'#111';
  ctx.textAlign=opt.align||'left';
  ctx.textBaseline=opt.baseline||'middle';
  ctx.fillText(String(t==null?'':t),x,y);
}
function exRect(ctx,x,y,w,h,opt){
  opt=opt||{};
  ctx.beginPath();
  ctx.moveTo(x,y); ctx.lineTo(x+w,y); ctx.lineTo(x+w,y+h); ctx.lineTo(x,y+h); ctx.closePath();
  if(opt.fill){ ctx.fillStyle=opt.fill; ctx.fill(); }
  if(opt.stroke!==false){ ctx.strokeStyle=opt.stroke||'#333'; ctx.lineWidth=opt.lw||1.5; ctx.stroke(); }
}
function exHLine(ctx,x1,x2,y,color,lw){
  ctx.beginPath(); ctx.moveTo(x1,y); ctx.lineTo(x2,y);
  ctx.strokeStyle=color||'#333'; ctx.lineWidth=lw||1.5; ctx.stroke();
}
function exVLine(ctx,x,y1,y2,color,lw){
  ctx.beginPath(); ctx.moveTo(x,y1); ctx.lineTo(x,y2);
  ctx.strokeStyle=color||'#333'; ctx.lineWidth=lw||1.5; ctx.stroke();
}
function exWrap(ctx,text,x,y,maxW,lh,size,opt){
  opt=opt||{};
  var t=String(text==null?'':text);
  exFont(ctx,size,opt.bold,opt.mono);
  var line='', cy=y, lines=0, maxLines=opt.maxLines||99;
  for(var i=0;i<t.length;i++){
    var ch=t.charAt(i);
    if(ch==='\n'){ exText(ctx,line,x,cy,size,opt); line=''; cy+=lh; lines++; if(lines>=maxLines) return cy; continue; }
    var test=line+ch;
    if(line && ctx.measureText(test).width>maxW){
      exText(ctx,line,x,cy,size,opt); line=ch; cy+=lh; lines++;
      if(lines>=maxLines) return cy;
    }else line=test;
  }
  if(line){ exText(ctx,line,x,cy,size,opt); cy+=lh; }
  return cy;
}
function exCells(ctx,x,y,w,h,cells){
  var cx=x;
  cells.forEach(function(c){
    var cw=c.w;
    exRect(ctx,cx,y,cw,h,{fill:c.fill});
    var pad=12, al=c.align||'center', tx=cx+cw/2;
    if(al==='left') tx=cx+pad;
    else if(al==='right') tx=cx+cw-pad;
    exText(ctx,pFit(ctx,c.t,cw-pad*2),tx,y+h/2,c.size||20,{align:al,bold:c.bold,mono:c.mono,color:c.color});
    cx+=cw;
  });
}
function exTable(ctx,x,y,w,rows,rh){
  rows.forEach(function(cells,i){ exCells(ctx,x,y+i*rh,w,rh,cells); });
  return y+rows.length*rh;
}
function exItems(ctx,x,y,w,items,opt){
  opt=opt||{};
  var hh=opt.headH||52, rh=opt.rowH||54, min=opt.minRows||3;
  var cols=[{k:'t',t:'품명',w:w*0.40,align:'left'},
            {k:'t',t:'규격',w:w*0.20,align:'center'},
            {k:'t',t:'수량',w:w*0.10,align:'center'},
            {k:'t',t:'단가',w:w*0.15,align:'right'},
            {k:'t',t:'금액',w:w*0.15,align:'right'}];
  var cx=x;
  cols.forEach(function(c){
    exRect(ctx,cx,y,c.w,hh,{fill:'#f1f0ea'});
    exText(ctx,pFit(ctx,c.t,c.w-16),cx+c.w/2,y+hh/2,20,{align:'center',bold:true});
    cx+=c.w;
  });
  var yy=y+hh;
  var rows=items.slice();
  while(rows.length<min) rows.push({name:'',spec:'',qty:'',price:'',amount:''});
  rows.forEach(function(it){
    var cx2=x, vals=[it.name,it.spec,(it.qty===''?'':String(it.qty)),(it.price===''?'':comma(it.price)),(it.amount===''?'':comma(it.amount))];
    cols.forEach(function(c,ci){
      exRect(ctx,cx2,yy,c.w,rh,{});
      var al=c.align, tx=cx2+c.w/2;
      if(al==='left') tx=cx2+12;
      else if(al==='right') tx=cx2+c.w-12;
      exText(ctx,pFit(ctx,vals[ci],c.w-20),tx,yy+rh/2,19,{align:al,mono:(ci>=2)});
      cx2+=c.w;
    });
    yy+=rh;
  });
  var t=[{t:'합계',w:cols[0].w+cols[1].w+cols[2].w+cols[3].w,align:'center',bold:true,fill:'#f7f6f0'},
         {t:comma(opt.total||0),w:cols[4].w,align:'right',bold:true,mono:true,fill:'#f7f6f0'}];
  exCells(ctx,x,yy,w,rh,t);
  return yy+rh;
}
function exImgCell(ctx,img,x,y,w,h,cap){
  exRect(ctx,x,y,w,h,{stroke:'#8a8a80'});
  if(img && ctx.drawImage){
    try{
      var ir=(img.width||1)/(img.height||1), br=w/h, sx=0, sy=0, sw=img.width, sh=img.height;
      if(ir>br){ sw=img.height*br; sx=(img.width-sw)/2; }
      else{ sh=img.width/br; sy=(img.height-sh)/2; }
      ctx.drawImage(img,sx,sy,sw,sh,x+6,y+6,w-12,h-30);
    }catch(e){}
  }else{
    exText(ctx,'사진',x+w/2,y+(h-20)/2,20,{align:'center',color:'#999'});
  }
  if(cap) exText(ctx,cap,x+w/2,y+h-14,15,{align:'center',color:'#666'});
}
function drawExpPage1(ctx,d){
  exRect(ctx,50,50,EXW-100,EXH-100,{lw:2.5});
  exText(ctx,d.org,EXM,132,25,{bold:true});
  exText(ctx,'결의번호  제'+d.id+'호',EXW-EXM,132,19,{align:'right',mono:true,color:'#333'});
  var sw=560, sx=EXW-EXM-sw, sy=150, sh=180, cw=(sw-92)/3;
  exRect(ctx,sx,sy,92,sh,{fill:'#f1f0ea'});
  exText(ctx,'결',sx+46,sy+sh/2-25,23,{align:'center',bold:true});
  exText(ctx,'재',sx+46,sy+sh/2+25,23,{align:'center',bold:true});
  var roles=[['담당',d.roles.staff],['팀장',d.roles.team],['시설장',d.roles.chief]];
  roles.forEach(function(r,i){
    var x=sx+92+i*cw;
    exRect(ctx,x,sy,cw,58,{fill:'#f1f0ea'});
    exText(ctx,r[0],x+cw/2,sy+29,19,{align:'center',bold:true});
    exRect(ctx,x,sy+58,cw,sh-58,{});
    exText(ctx,r[1]||'',x+cw/2,sy+58+(sh-58)/2,22,{align:'center'});
  });
  exText(ctx,'지 출 결 의 서',EXW/2,400,50,{align:'center',bold:true});
  var mx=EXM, mw=EXW-EXM*2, y=480, rh=70, lw=210, half=(mw-lw)/2;
  y=exTable(ctx,mx,y,mw,[
    [{t:'발의일',w:lw,fill:'#f1f0ea',bold:true},{t:d.dateStr,w:half},{t:'지출일',w:lw,fill:'#f1f0ea',bold:true},{t:d.payDateStr,w:mw-lw*2-half}],
    [{t:'계정과목',w:lw,fill:'#f1f0ea',bold:true},{t:d.catLabel,w:half},{t:'지급방법',w:lw,fill:'#f1f0ea',bold:true},{t:d.payMethod,w:mw-lw*2-half}],
    [{t:'거래처',w:lw,fill:'#f1f0ea',bold:true},{t:d.vendor,w:mw-lw,align:'left'}],
    [{t:'금 액',w:lw,fill:'#f1f0ea',bold:true},{t:d.kor+'  (₩'+comma(d.amount)+')',w:mw-lw,bold:true,size:23}],
    [{t:'적 요',w:lw,fill:'#f1f0ea',bold:true},{t:d.title,w:mw-lw,align:'left'}]
  ],rh);
  var nIt=d.items.length, iRH=(nIt>9)?44:60, iMin=Math.max(3,Math.min(8,nIt+3));
  y=exItems(ctx,mx,y+34,mw,d.items,{total:d.amount,minRows:iMin,rowH:iRH});
  var ny=y+34, nH=Math.max(120,EXH-560-ny);
  exRect(ctx,mx,ny,mw,nH,{});
  exText(ctx,'비고',mx+24,ny+34,20,{bold:true,color:'#333'});
  exWrap(ctx,d.note||'-',mx+100,ny+34,mw-140,32,19,{maxLines:6,color:'#333'});
  exText(ctx,'위 금액을 지출하고자 결의합니다.',EXW/2,EXH-470,24,{align:'center'});
  exText(ctx,d.dateKo,EXW/2,EXH-410,23,{align:'center'});
  exText(ctx,d.org,EXW/2,EXH-330,24,{align:'center',bold:true});
  exText(ctx,'(인)',EXW/2+150,EXH-330,22,{align:'center',color:'#555'});
  exHLine(ctx,EXW/2-160,EXW/2+160,EXH-300,'#333',1.5);
}
function drawExpPage2(ctx,d,imgs){
  exRect(ctx,50,50,EXW-100,EXH-100,{lw:2.5});
  exText(ctx,d.org,EXM,132,25,{bold:true});
  exText(ctx,'결의번호  제'+d.id+'호',EXW-EXM,132,19,{align:'right',mono:true,color:'#333'});
  exText(ctx,'증 빙 첨 부',EXW/2,240,44,{align:'center',bold:true});
  var mx=EXM, mw=EXW-EXM*2, lw=210, half=(mw-lw)/2;
  var y=exTable(ctx,mx,330,mw,[
    [{t:'결의번호',w:lw,fill:'#f1f0ea',bold:true},{t:'제'+d.id+'호',w:half,mono:true},{t:'일자',w:lw,fill:'#f1f0ea',bold:true},{t:d.payDateStr,w:mw-lw*2-half}],
    [{t:'거래처',w:lw,fill:'#f1f0ea',bold:true},{t:d.vendor,w:half},{t:'금액',w:lw,fill:'#f1f0ea',bold:true},{t:comma(d.amount)+'원',w:mw-lw*2-half,align:'right',mono:true,bold:true}]
  ],66);
  exText(ctx,'영수증 · 거래명세서 · 구매내역서',mx,y+55,24,{bold:true});
  exHLine(ctx,mx,mx+mw,y+80,'#333',2);
  var top=y+110, bottom=EXH-200, gap=30;
  var n=imgs.length;
  if(!n){
    var eh=Math.min(320,bottom-top);
    exRect(ctx,mx,top,mw,eh,{stroke:'#aaa'});
    exText(ctx,'첨부된 사진이 없습니다',EXW/2,top+eh/2,24,{align:'center',color:'#888'});
  }else{
    var rows=Math.ceil(n/2), cols=2;
    var cellW=(mw-gap)/2, cellH=Math.min(700,Math.floor((bottom-top-gap*(rows-1))/rows));
    for(var i=0;i<n;i++){
      var r=Math.floor(i/2), c=i%2;
      exImgCell(ctx,imgs[i],mx+c*(cellW+gap),top+r*(cellH+gap),cellW,cellH,'사진 '+(i+1));
    }
  }
  exText(ctx,'위 사진은 지출결의서 제'+d.id+'호의 증빙 자료입니다.',EXW/2,EXH-130,19,{align:'center',color:'#444'});
}
function drawExpPage3(ctx,d,imgs){
  exRect(ctx,50,50,EXW-100,EXH-100,{lw:2.5});
  exText(ctx,d.org,EXM,132,25,{bold:true});
  exText(ctx,'결의번호  제'+d.id+'호',EXW-EXM,132,19,{align:'right',mono:true,color:'#333'});
  exText(ctx,'물 품 검 수 서',EXW/2,240,44,{align:'center',bold:true});
  var mx=EXM, mw=EXW-EXM*2, lw=210, half=(mw-lw)/2;
  var y=exTable(ctx,mx,330,mw,[
    [{t:'결의번호',w:lw,fill:'#f1f0ea',bold:true},{t:'제'+d.id+'호',w:half,mono:true},{t:'검수일',w:lw,fill:'#f1f0ea',bold:true},{t:expDateK(d.inspect.date)||d.payDateStr,w:mw-lw*2-half}],
    [{t:'검수자',w:lw,fill:'#f1f0ea',bold:true},{t:d.inspect.inspector||'-',w:half},{t:'검수결과',w:lw,fill:'#f1f0ea',bold:true},{t:d.inspect.result||'-',w:mw-lw*2-half}],
    [{t:'거래처',w:lw,fill:'#f1f0ea',bold:true},{t:d.vendor,w:mw-lw,align:'left'}]
  ],66);
  y=exItems(ctx,mx,y+34,mw,d.items,{total:d.amount,minRows:4,rowH:58});
  var ny=y+40;
  exText(ctx,'검수의견',mx,ny,20,{bold:true,color:'#333'});
  exRect(ctx,mx,ny+24,mw,120,{stroke:'#888'});
  exWrap(ctx,d.inspect.note||'위 품목을 인수하여 수량과 상태를 확인하였습니다.',mx+16,ny+54,mw-32,36,19,{maxLines:3,color:'#333'});
  var py=ny+190;
  exText(ctx,'검수 사진',mx,py,24,{bold:true});
  exHLine(ctx,mx,mx+mw,py+28,'#333',2);
  var top=py+50, bottom=EXH-330;
  var n=imgs.length;
  if(!n){
    var eh2=Math.min(300,bottom-top);
    exRect(ctx,mx,top,mw,eh2,{stroke:'#aaa'});
    exText(ctx,'검수 사진이 없습니다',EXW/2,top+eh2/2,23,{align:'center',color:'#888'});
  }else{
    var rows=Math.ceil(n/2);
    var gap=26, cellW=(mw-gap)/2, cellH=Math.min(600,Math.floor((bottom-top-gap*(rows-1))/rows));
    for(var i=0;i<n;i++){
      var r=Math.floor(i/2), c=i%2;
      exImgCell(ctx,imgs[i],mx+c*(cellW+gap),top+r*(cellH+gap),cellW,cellH,'검수 사진 '+(i+1));
    }
  }
  exText(ctx,'위 물품을 검수하고 이상이 없음을 확인합니다.',EXW/2,EXH-250,21,{align:'center'});
  exText(ctx,'검수자',EXW-EXM-560,EXH-150,21,{align:'left'});
  exHLine(ctx,EXW-EXM-450,EXW-EXM-250,EXH-140,'#333',1.5);
  exText(ctx,'(서명)',EXW-EXM-240,EXH-150,18,{color:'#555'});
  exText(ctx,'시설장 확인',EXM,EXH-150,21,{align:'left'});
  exHLine(ctx,EXM+140,EXM+340,EXH-140,'#333',1.5);
  exText(ctx,'(서명)',EXM+350,EXH-150,18,{color:'#555'});
}
function drawExpDoc(cv,page,o,done){
  if(!cv) return;
  var d=expDocData(o);
  cv.width=EXW; cv.height=EXH;
  var imgs=(page===2)?d.o.receiptImgs:((page===3)?d.o.itemImgs:[]);
  expPreloadImages(imgs,function(list){
    try{
      var ctx=cv.getContext('2d');
      if(ctx){
        ctx.fillStyle='#fff'; ctx.fillRect(0,0,EXW,EXH);
        if(page===2) drawExpPage2(ctx,d,list);
        else if(page===3) drawExpPage3(ctx,d,list);
        else drawExpPage1(ctx,d);
      }
    }catch(e){}
    if(typeof done==='function') done();
  });
}
function expPrintHTML(o){
  var d=expDocData(o), h='';
  h+='<div class="expA" data-page="1">';
  h+='<div class="exno"><span>'+esc(d.org)+'</span><span>결의번호 제'+esc(d.id)+'호</span></div>';
  h+='<h1>지 출 결 의 서</h1>';
  h+='<table class="sign"><colgroup><col style="width:9%"><col style="width:30.3%"><col style="width:30.3%"><col style="width:30.4%"></colgroup>';
  h+='<tr><td class="role" rowspan="2">결<br>재</td><th>담당</th><th>팀장</th><th>시설장</th></tr>';
  h+='<tr><td class="nm">'+esc(d.roles.staff)+'</td><td class="nm">'+esc(d.roles.team)+'</td><td class="nm">'+esc(d.roles.chief)+'</td></tr></table>';
  h+='<table class="meta"><colgroup><col style="width:16%"><col style="width:34%"><col style="width:16%"><col style="width:34%"></colgroup>';
  h+='<tr><th>발의일</th><td class="c">'+esc(d.dateStr)+'</td><th>지출일</th><td class="c">'+esc(d.payDateStr)+'</td></tr>';
  h+='<tr><th>계정과목</th><td class="c">'+esc(d.catLabel)+'</td><th>지급방법</th><td class="c">'+esc(d.payMethod)+'</td></tr>';
  h+='<tr><th>거래처</th><td colspan="3">'+esc(d.vendor)+'</td></tr>';
  h+='<tr><th>금 액</th><td colspan="3" class="big">'+esc(d.kor)+' (₩'+comma(d.amount)+')</td></tr>';
  h+='<tr><th>적 요</th><td colspan="3">'+esc(d.title)+'</td></tr></table>';
  h+='<table class="items"><colgroup><col style="width:40%"><col style="width:20%"><col style="width:10%"><col style="width:15%"><col style="width:15%"></colgroup>';
  h+='<thead><tr><th>품명</th><th>규격</th><th>수량</th><th>단가</th><th>금액</th></tr></thead><tbody>';
  d.items.forEach(function(it){
    h+='<tr><td>'+esc(it.name)+'</td><td class="c">'+esc(it.spec)+'</td><td class="c">'+esc(it.qty)+'</td><td class="r">'+expMoney(it.price)+'</td><td class="r">'+expMoney(it.amount)+'</td></tr>';
  });
  h+='</tbody><tfoot><tr class="tot"><td colspan="4" class="c">합계</td><td class="r">'+expMoney(d.amount)+'</td></tr></tfoot></table>';
  h+='<div class="note">비고: '+esc(d.note||'-')+'</div>';
  h+='<div class="closing">위 금액을 지출하고자 결의합니다.<div class="cdate">'+esc(d.dateKo)+'</div><div class="corg">'+esc(d.org)+' 대표 <span class="seal">(인)</span></div></div>';
  h+='</div>';
  h+='<div class="expA" data-page="2">';
  h+='<div class="exno"><span>'+esc(d.org)+'</span><span>결의번호 제'+esc(d.id)+'호</span></div>';
  h+='<h1>증 빙 첨 부</h1>';
  h+='<table class="meta"><colgroup><col style="width:16%"><col style="width:34%"><col style="width:16%"><col style="width:34%"></colgroup>';
  h+='<tr><th>결의번호</th><td class="c">제'+esc(d.id)+'호</td><th>일자</th><td class="c">'+esc(d.payDateStr)+'</td></tr>';
  h+='<tr><th>거래처</th><td>'+esc(d.vendor)+'</td><th>금액</th><td class="r">'+expMoney(d.amount)+'원</td></tr></table>';
  h+='<div class="imglabel">영수증 · 거래명세서 · 구매내역서</div>';
  if(d.o.receiptImgs.length){
    h+='<div class="imgs">';
    d.o.receiptImgs.slice(0,6).forEach(function(src,i){ h+='<figure><img src="'+esc(src)+'" alt="증빙 사진 '+(i+1)+'"><figcaption>사진 '+(i+1)+'</figcaption></figure>'; });
    h+='</div>';
    if(d.o.receiptImgs.length>6) h+='<div class="note">그 밖의 사진 '+d.o.receiptImgs.length-6+'장은 앱의 2장 미리보기와 이미지 저장에 모두 담깁니다.</div>';
  }else h+='<div class="emptyimg">첨부된 사진이 없습니다</div>';
  h+='</div>';
  h+='<div class="expA" data-page="3">';
  h+='<div class="exno"><span>'+esc(d.org)+'</span><span>결의번호 제'+esc(d.id)+'호</span></div>';
  h+='<h1>물 품 검 수 서</h1>';
  h+='<table class="meta"><colgroup><col style="width:16%"><col style="width:34%"><col style="width:16%"><col style="width:34%"></colgroup>';
  h+='<tr><th>결의번호</th><td class="c">제'+esc(d.id)+'호</td><th>검수일</th><td class="c">'+esc(expDateK(d.inspect.date)||d.payDateStr)+'</td></tr>';
  h+='<tr><th>검수자</th><td class="c">'+esc(d.inspect.inspector||'-')+'</td><th>검수결과</th><td class="c">'+esc(d.inspect.result||'-')+'</td></tr>';
  h+='<tr><th>거래처</th><td colspan="3">'+esc(d.vendor)+'</td></tr></table>';
  h+='<table class="items"><colgroup><col style="width:40%"><col style="width:20%"><col style="width:10%"><col style="width:15%"><col style="width:15%"></colgroup>';
  h+='<thead><tr><th>품명</th><th>규격</th><th>수량</th><th>단가</th><th>금액</th></tr></thead><tbody>';
  d.items.forEach(function(it){
    h+='<tr><td>'+esc(it.name)+'</td><td class="c">'+esc(it.spec)+'</td><td class="c">'+esc(it.qty)+'</td><td class="r">'+expMoney(it.price)+'</td><td class="r">'+expMoney(it.amount)+'</td></tr>';
  });
  h+='</tbody><tfoot><tr class="tot"><td colspan="4" class="c">합계</td><td class="r">'+expMoney(d.amount)+'</td></tr></tfoot></table>';
  h+='<div class="note">검수의견: '+esc(d.inspect.note||'위 품목을 인수하여 수량과 상태를 확인하였습니다.')+'</div>';
  h+='<div class="imglabel">검수 사진</div>';
  if(d.o.itemImgs.length){
    h+='<div class="imgs">';
    d.o.itemImgs.slice(0,4).forEach(function(src,i){ h+='<figure><img src="'+esc(src)+'" alt="검수 사진 '+(i+1)+'"><figcaption>검수 사진 '+(i+1)+'</figcaption></figure>'; });
    h+='</div>';
    if(d.o.itemImgs.length>4) h+='<div class="note">그 밖의 사진 '+(d.o.itemImgs.length-4)+'장은 앱의 3장 미리보기와 이미지 저장에 모두 담깁니다.</div>';
  }else h+='<div class="emptyimg">검수 사진이 없습니다</div>';
  h+='<p style="margin-top:16pt">위 물품을 검수하고 이상이 없음을 확인합니다.</p>';
  h+='<div class="sig2"><div>검수자 <span></span> (서명)</div><div>시설장 확인 <span></span> (서명)</div></div>';
  h+='</div>';
  return h;
}
function expPreviewExp(){
  if(!EXPPREV) return null;
  return expFind(state.ym,EXPPREV);
}
function expRenderPreview(){
  var o=expPreviewExp();
  if(!o) return;
  var t=$('#expPrevTitle'); if(t) t.textContent='지출결의서 · '+o.vendor+' (제'+o.id+'호)';
  var th='';
  EXP_PAGES.forEach(function(p){
    th+='<button data-eppage="'+p.n+'" class="'+(EXPUI.page===p.n?'on':'')+'">'+p.label+'</button>';
  });
  var tabs=$('#expPrevTabs'); if(tabs) tabs.innerHTML=th;
  var hint=$('#expPrevHint');
  if(hint) hint.textContent=(EXPUI.page===2?'2장은 영수증·거래명세서 사진, 3장은 구매물품 검수 사진으로 채워집니다. 각 장을 따로 저장하거나 인쇄로 한 번에 출력하세요.':'이미지로 저장하면 인쇄·제출용으로 바로 쓸 수 있습니다. 3장은 탭을 눌러 각각 저장하세요.');
  drawExpDoc($('#expCv'),EXPUI.page,o);
}
function openExpPreview(id){
  var o=expFind(state.ym,id);
  if(!o) return false;
  EXPPREV=id; EXPUI.page=1;
  expRenderPreview();
  var m=$('#expPrevModal'); if(m) m.hidden=false;
  try{ document.body.style.overflow='hidden'; }catch(e){}
  return true;
}
function closeExpPreview(){
  var m=$('#expPrevModal'); if(m) m.hidden=true;
  EXPPREV='';
  try{ document.body.style.overflow=''; }catch(e){}
}
function expDownload(url,name){
  try{
    var a=document.createElement('a');
    a.href=url; a.download=name;
    if(a.rel!==undefined) a.rel='noopener';
    a.click();
    return true;
  }catch(e){ return false; }
}
function expFileName(o,page){
  var c=EXP_CAT[o.cat].short;
  return '지출결의서_'+o.id+'_'+c+'_'+page+'장';
}
function expSavePng(){
  var o=expPreviewExp();
  if(!o) return false;
  var cv=$('#expCv');
  if(!cv||typeof cv.toDataURL!=='function') return false;
  var url='';
  try{ url=cv.toDataURL('image/png'); }catch(e){}
  if(!url) return false;
  expDownload(url,expFileName(o,EXPUI.page)+'.png');
  toast(EXPUI.page+'장 이미지를 저장했습니다');
  return true;
}
function expPrintNow(){
  var o=expPreviewExp();
  if(!o) return false;
  var area=$('#expPrintArea');
  if(!area) return false;
  area.innerHTML=expPrintHTML(o);
  area.hidden=false;
  try{ document.body.classList.add('expPrinting'); }catch(e){}
  try{ if(window.print) window.print(); }catch(e){}
  try{
    window.onafterprint=function(){
      area.hidden=true; area.innerHTML='';
      try{ document.body.classList.remove('expPrinting'); }catch(e){}
      window.onafterprint=null;
    };
  }catch(e){}
  return true;
}
