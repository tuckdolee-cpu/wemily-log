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
