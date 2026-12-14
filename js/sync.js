(function(){
'use strict';

/* ═══════════════════════════════════════════════════════════════
   위밀리 활동일지 — 독립 웹앱 동기화 계층
   · 저장은 기존 그대로 localStorage. 그 위에 구글 시트 미러를 붙인다.
   · 읽기(GET)=JSONP, 쓰기(POST)=text/plain JSON → Apps Script CORS 회피.
   · 서버 URL이 없으면 '체험 모드'(이 기기에만 저장)로 조용히 동작한다.
   ═══════════════════════════════════════════════════════════════ */

/* ▼▼ 배포 URL이 나오면 아래 두 줄만 채우면 모든 기기가 자동 연결된다 ▼▼ */
var BUILTIN_API_URL = 'https://script.google.com/macros/s/AKfycbztPb4h-A2_qLzg56XoNs9xZK9hlbbUFtyQzv7sNzV0tvv4f2s3LRg5_ldiBnXEcwwhMA/exec';
                            /* 위밀리 활동일지 시트의 Apps Script 웹 앱. 모든 기기가 PIN만 입력하면 자동 연결됩니다. */
var BUILTIN_PIN     = '';   /* PIN은 절대 기본값으로 넣지 않습니다. 사용자가 잠금 화면에서 입력합니다. */

var K_API='wmweb.api', K_PIN='wmweb.pin', K_PEND='wmweb.pending', K_TOMB='wmweb.tomb',
    K_LAST='wmweb.lastSync', K_DEV='wmweb.dev', DEF_STORE='wemily.v1.';

var cfg={api:'',pin:''};
var unlocked=false, started=false, pushBusy=false, pullBusy=false, pushTimer=null, lockBuf='';
var pending={}, tomb={}, serverCount=null, lastSync=0;

function $(id){ return document.getElementById(id); }
function rawGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function rawSet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
function rawDel(k){ try{ localStorage.removeItem(k); }catch(e){} }
function storePrefix(){ return window.__WM_STORE || DEF_STORE; }
/* 동기화 대상 = 주간(wemily.v1.*) + 방과후(wemily.after.v1.*) 두 저장소.
   화면이 어느 모드에 있든 두 저장소의 값을 모두 서버에 올리고 내려받는다. */
var APP_PREFIXES=[DEF_STORE,'wemily.after.v1.'];
function isKey(k){ k=String(k==null?'':k);
  for(var i=0;i<APP_PREFIXES.length;i++){ if(k.indexOf(APP_PREFIXES[i])===0) return true; }
  return false; }
function canSync(){ return !!(cfg.api && cfg.pin && unlocked); }
function two(n){ return (n<10?'0':'')+n; }
function fmtTime(ts){ if(!ts) return '—'; var d=new Date(ts); return (d.getMonth()+1)+'/'+d.getDate()+' '+two(d.getHours())+':'+two(d.getMinutes()); }
function devId(){ var d=rawGet(K_DEV); if(!d){ d='dev-'+Math.random().toString(36).slice(2,9); rawSet(K_DEV,d); } return d; }

/* ── 큐 저장/복원 ── */
function saveQueues(){ try{ rawSet(K_PEND,JSON.stringify(pending)); rawSet(K_TOMB,JSON.stringify(tomb)); }catch(e){} }
function loadQueues(){
  try{ var a=JSON.parse(rawGet(K_PEND)||'{}'); if(a&&typeof a==='object') pending=a; }catch(e){ pending={}; }
  try{ var b=JSON.parse(rawGet(K_TOMB)||'{}'); if(b&&typeof b==='object') tomb=b; }catch(e){ tomb={}; }
}

/* ── 토스트 ── */
var toastTimer=null;
function wmToast(msg,isErr){
  var el=$('wmToast'); if(!el) return;
  el.textContent=msg; el.className='show'+(isErr?' err':'');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){ el.className=''; },3400);
}

/* ── 상단 안내 띠 ── */
var barEl=null;
function barInit(){
  if(barEl&&barEl.parentNode) return barEl;
  var tr=document.querySelector('.tabrow');
  if(!tr||!tr.parentNode) return null;
  barEl=document.createElement('div'); barEl.id='wmBar';
  tr.parentNode.insertBefore(barEl, tr.nextSibling);
  return barEl;
}
function showBar(text,isErr,btnLabel,btnFn){
  var b=barInit(); if(!b) return;
  b.className='show'+(isErr?' err':'');
  b.innerHTML='';
  var s=document.createElement('span'); s.textContent=text; b.appendChild(s);
  if(btnLabel){
    var bt=document.createElement('button'); bt.type='button'; bt.textContent=btnLabel;
    bt.addEventListener('click',btnFn); b.appendChild(bt);
  }
}
function hideBar(){ var b=barInit(); if(b){ b.className=''; b.innerHTML=''; } }

/* ── 상태 표시 ── */
function setDot(st){ var d=$('wmSrvDot'); if(d) d.className='wmdot'+(st?' '+st:''); }
function refreshPanel(){
  var conn=$('wmStConn'); if(!conn) return;
  conn.textContent = !cfg.api ? '체험 모드' : (!unlocked ? '잠김' : (pullBusy||pushBusy ? '동기화 중' : '연결됨'));
  $('wmStLast').textContent = lastSync ? fmtTime(lastSync) : '—';
  $('wmStCount').textContent = (serverCount==null ? '—' : serverCount+'건');
  var n=Object.keys(pending).length+Object.keys(tomb).length;
  $('wmStPend').textContent = n ? n+'건' : '없음';
}

/* ── JSONP 읽기 (Apps Script GET은 CORS 걱정 없음) ── */
var jpSeq=0;
function jsonp(params,timeoutMs){
  return new Promise(function(resolve,reject){
    if(!cfg.api){ reject(new Error('NO_API')); return; }
    var name='__wmj'+(++jpSeq)+'_'+Math.floor(Math.random()*1e6);
    var done=false, sc=null;
    var timer=setTimeout(function(){ finish(new Error('TIMEOUT')); },timeoutMs||14000);
    function cleanup(){
      clearTimeout(timer);
      try{ delete window[name]; }catch(e){ window[name]=undefined; }
      if(sc&&sc.parentNode) sc.parentNode.removeChild(sc);
    }
    function finish(err,obj){ if(done) return; done=true; cleanup(); if(err) reject(err); else resolve(obj); }
    window[name]=function(obj){ finish(null,obj); };
    var qs=[];
    Object.keys(params||{}).forEach(function(k){ qs.push(encodeURIComponent(k)+'='+encodeURIComponent(params[k])); });
    qs.push('callback='+encodeURIComponent(name));
    qs.push('_t='+Date.now());
    sc=document.createElement('script');
    sc.src=cfg.api+(cfg.api.indexOf('?')<0?'?':'&')+qs.join('&');
    sc.onerror=function(){ finish(new Error('LOAD_ERROR')); };
    document.head.appendChild(sc);
  });
}

/* ── POST 쓰기 (text/plain = preflight 없음) ── */
function postReadable(body){
  return fetch(cfg.api,{
    method:'POST', redirect:'follow', cache:'no-store',
    headers:{'Content-Type':'text/plain;charset=utf-8'},
    body:JSON.stringify(body)
  }).then(function(r){ return r.text(); }).then(function(txt){
    var o=null; try{ o=JSON.parse(txt); }catch(e){ o=null; }
    if(!o||typeof o!=='object'){ var e1=new Error('BAD_RESPONSE'); e1.soft=true; throw e1; }
    if(o.ok===false){ var e2=new Error(o.error||'SERVER_ERROR'); e2.server=true; e2.payload=o; throw e2; }
    return o;
  });
}
function send(body){
  return postReadable(body).catch(function(err){
    if(err&&err.server) return Promise.reject(err);
    return fetch(cfg.api,{method:'POST',mode:'no-cors',
      headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)})
      .then(function(){ return {ok:true,opaque:true}; })
      .catch(function(){ return Promise.reject(err); });
  });
}

/* ── 앱 저장소 훅 (lsSet/lsDel에서 호출) ── */
function onWrite(k,v){
  if(!isKey(k)) return;
  if(tomb[k]) delete tomb[k];
  pending[k]=String(v);
  saveQueues();
  if(canSync()){ refreshPanel(); pushSchedule(700); }
}
function onDelete(k){
  if(!isKey(k)) return;
  delete pending[k];
  tomb[k]=1;
  saveQueues();
  if(canSync()){ refreshPanel(); pushSchedule(700); }
}
window.__WMSYNC={onWrite:onWrite,onDelete:onDelete};

/* ── 밀어 올리기 ── */
function pushSchedule(delay){
  clearTimeout(pushTimer);
  pushTimer=setTimeout(function(){ pushNow(); },delay==null?700:delay);
}
function pushNow(){
  if(!canSync()||pushBusy) return Promise.resolve();
  var keys=Object.keys(pending), tombs=Object.keys(tomb);
  if(!keys.length&&!tombs.length) return Promise.resolve();
  pushBusy=true; setDot('warn'); refreshPanel();
  var data={}, snapKeys=keys.slice();
  snapKeys.forEach(function(k){ var v=rawGet(k); data[k]=(v==null?String(pending[k]):v); });
  var snapTomb=tombs.slice();
  var p=Promise.resolve({ok:true});
  if(snapKeys.length) p=send({action:'batch_set',pin:cfg.pin,by:devId(),data:data});
  if(snapTomb.length) p=p.then(function(){ return send({action:'remove',pin:cfg.pin,keys:snapTomb}); });
  return p.then(function(o){
    snapKeys.forEach(function(k){
      if(!Object.prototype.hasOwnProperty.call(pending,k)) return;
      if(rawGet(k)===data[k]) delete pending[k];
    });
    snapTomb.forEach(function(k){ delete tomb[k]; });
    if(o&&o.errors&&o.errors.length){
      o.errors.forEach(function(e){ if(e&&e.key) delete pending[e.key]; });
      wmToast('시트 한도로 올리지 못한 항목 '+o.errors.length+'건',true);
    }
    saveQueues();
    lastSync=Date.now(); rawSet(K_LAST,String(lastSync));
    pushBusy=false; setDot('ok'); hideBar(); refreshPanel();
  }).catch(function(err){
    pushBusy=false; setDot('err'); refreshPanel();
    var msg = (err&&err.server) ? ('서버 저장 거부: '+err.message) : '서버에 저장하지 못했습니다 · 이 기기에 저장됨';
    showBar(msg,true,'다시 시도',function(){ pushNow(); });
    if(Object.keys(pending).length||Object.keys(tomb).length) pushSchedule(15000);
    return Promise.resolve();
  });
}

/* ── 끌어 내리기(서버 → 이 기기) ── */
function pull(opts){
  opts=opts||{};
  if(!canSync()) return Promise.resolve({skipped:true});
  if(pullBusy) return Promise.resolve({skipped:true});
  pullBusy=true; setDot('warn'); refreshPanel();
  return jsonp({action:'load',pin:cfg.pin},15000).then(function(o){
    if(!o||o.ok!==true){ var e=new Error((o&&o.error)||'LOAD_FAILED'); e.server=true; throw e; }
    var data=o.data||{}, applied=0;
    serverCount=(o.count!=null?o.count:Object.keys(data).length);
    Object.keys(data).forEach(function(k){
      if(!isKey(k)) return;
      if(tomb[k]) return;
      if(Object.prototype.hasOwnProperty.call(pending,k)) return;
      var v=String(data[k]==null?'':data[k]);
      if(rawGet(k)!==v){ rawSet(k,v); applied++; }
    });
    lastSync=Date.now(); rawSet(K_LAST,String(lastSync));
    pullBusy=false; setDot('ok'); hideBar(); refreshPanel();
    /* 이전에 오프라인에서 쌓인 변경이 남아 있으면 이어서 올린다 */
    if(Object.keys(pending).length||Object.keys(tomb).length) pushSchedule(400);
    if(applied&&!opts.noRender&&typeof window.__WM_BOOT==='function'){
      try{ window.__WM_BOOT(); }catch(e){}
    }
    return {applied:applied,count:serverCount};
  }).catch(function(err){
    pullBusy=false; setDot('err'); refreshPanel();
    throw err;
  });
}

/* ── 이 기기 기록 전부 올리기 ── */
function allLocalKeys(){
  var out=[];
  try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k&&isKey(k)) out.push(k); } }catch(e){}
  return out;
}
function fullUpload(){
  if(!canSync()) return Promise.reject(new Error('NO_API'));
  var keys=allLocalKeys();
  if(!keys.length) return Promise.resolve(0);
  var chunks=[]; for(var i=0;i<keys.length;i+=60) chunks.push(keys.slice(i,i+60));
  var sent=0;
  var p=Promise.resolve();
  chunks.forEach(function(ch){
    p=p.then(function(){
      var data={};
      ch.forEach(function(k){ var v=rawGet(k); if(v!=null) data[k]=v; });
      return send({action:'batch_set',pin:cfg.pin,by:devId(),data:data}).then(function(o){
        sent+=ch.length;
        if(o&&o.errors&&o.errors.length) wmToast('일부 항목은 시트 한도로 올리지 못했습니다 ('+o.errors.length+'건)',true);
      });
    });
  });
  return p.then(function(){
    lastSync=Date.now(); rawSet(K_LAST,String(lastSync)); setDot('ok'); refreshPanel();
    return sent;
  });
}

/* ── 잠금 화면 ── */
function renderDots(){
  var el=$('wmDots'); if(!el) return;
  var n=Math.max(4,Math.min(8,lockBuf.length||4)), h='';
  for(var i=0;i<n;i++) h+='<i class="'+(i<lockBuf.length?'on':'')+'"></i>';
  el.innerHTML=h;
}
function lockErr(msg){ var el=$('wmErr'); if(el) el.textContent=msg||''; if(msg){ lockBuf=''; renderDots(); } }
function lockBusy(on,label){
  var k=$('wmKey'); if(k){ k.style.opacity=on?'0.45':'1'; k.style.pointerEvents=on?'none':''; }
  var s=$('wmLockSub'); if(s) s.textContent=label||'PIN을 입력해 주세요';
}
function keyPress(k){
  if(k==='del'){ lockBuf=lockBuf.slice(0,-1); lockErr(''); }
  else if(k==='go'){ tryUnlock(lockBuf); }
  else if(/^[0-9]$/.test(k)){ if(lockBuf.length<8){ lockBuf+=k; lockErr(''); } }
  renderDots();
}
function finishUnlock(pin,info){
  info=info||{};
  unlocked=true; cfg.pin=pin; rawSet(K_PIN,pin);
  var lk=$('wmLock'); if(lk) lk.hidden=true;
  lockBusy(false); renderDots();
  setDot(info.offline?'warn':'ok');
  if(info.mock){
    showBar('체험 모드 · 이 기기에만 저장 중입니다. ☁️ 버튼으로 서버를 연결하세요.',false,'설정',openCfg);
  }
  if(info.applied&&typeof window.__WM_BOOT==='function'){ try{ window.__WM_BOOT(); }catch(e){} }
  refreshPanel();
  if(Object.keys(pending).length||Object.keys(tomb).length) pushSchedule(400);
  if(cfg.api&&serverCount===0){
    fullUpload().then(function(n){
      if(n){ serverCount=n; refreshPanel(); wmToast('이 기기 기록 '+n+'건을 서버에 올렸습니다'); }
    }).catch(function(){});
  }
}
function tryUnlock(pin,opts){
  opts=opts||{};
  pin=String(pin||'').replace(/\D/g,'');
  if(pin.length<4){ lockErr('PIN 4자리 이상을 입력해 주세요.'); return; }
  if(!cfg.api){ finishUnlock(pin,{mock:true,offline:true}); return; }
  lockBusy(true,'서버 확인 중…'); lockErr('');
  jsonp({action:'load',pin:pin},15000).then(function(o){
    if(!o||o.ok!==true){ var e=new Error((o&&o.error)||'FAIL'); throw e; }
    var data=o.data||{}, applied=0;
    Object.keys(data).forEach(function(k){
      if(!isKey(k)) return;
      if(tomb[k]) return;
      if(Object.prototype.hasOwnProperty.call(pending,k)) return;
      var v=String(data[k]==null?'':data[k]);
      if(rawGet(k)!==v){ rawSet(k,v); applied++; }
    });
    serverCount=(o.count!=null?o.count:Object.keys(data).length);
    lastSync=Date.now(); rawSet(K_LAST,String(lastSync));
    finishUnlock(pin,{applied:applied});
  }).catch(function(err){
    lockBusy(false);
    if(err&&err.message==='INVALID_PIN'){ lockErr('PIN이 맞지 않습니다. 다시 입력해 주세요.'); return; }
    if(cfg.pin&&cfg.pin===pin){
      finishUnlock(pin,{offline:true});
      wmToast('서버에 연결하지 못했습니다 · 이 기기 기록으로 열었습니다',true);
      return;
    }
    lockErr('서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
  });
}

/* ── 설정 시트 ── */
function openCfg(){
  var el=$('wmCfg'); if(!el) return;
  $('wmUrl').value=cfg.api||'';
  $('wmPin2').value=cfg.pin||'';
  var m=$('wmCfgMsg'); m.className='wmmsg'; m.textContent='';
  refreshPanel();
  el.hidden=false;
  if(canSync()){ pull({}).then(function(){ refreshPanel(); }).catch(function(){}); }
}
function closeCfg(){ var el=$('wmCfg'); if(el) el.hidden=true; }
function normUrl(u){ u=String(u||'').trim(); if(u&&!/\/exec(\?|$)/.test(u)&&/^https?:\/\/script\.google\.com\//.test(u)) u=u.replace(/\/+$/,'')+'/exec'; return u; }
function testConn(){
  var url=normUrl($('wmUrl').value), pin=($('wmPin2').value||'').trim(), m=$('wmCfgMsg');
  if(!/^https?:\/\//.test(url)){ m.className='wmmsg err'; m.textContent='Apps Script 웹 앱 URL을 넣어 주세요.'; return; }
  if(pin.length<4){ m.className='wmmsg err'; m.textContent='PIN 4자리 이상을 넣어 주세요.'; return; }
  m.className='wmmsg'; m.textContent='확인 중…';
  var old=cfg.api; cfg.api=url;
  jsonp({action:'ping',pin:pin},12000).then(function(o){
    cfg.api=old;
    if(o&&o.ok){ m.className='wmmsg'; m.textContent='연결 성공 · 서버에 '+(o.count==null?'?':o.count)+'건 저장되어 있습니다.'; }
    else if(o&&o.error==='INVALID_PIN'){ m.className='wmmsg err'; m.textContent='PIN이 서버 값과 다릅니다.'; }
    else { m.className='wmmsg err'; m.textContent='응답 오류: '+((o&&o.error)||'알 수 없음'); }
  }).catch(function(err){
    cfg.api=old;
    m.className='wmmsg err';
    m.textContent=(err&&err.message==='TIMEOUT')
      ? '응답이 없습니다. 배포 설정(실행: 나 · 액세스: 모든 사용자)을 확인해 주세요.'
      : '연결하지 못했습니다. URL을 확인해 주세요.';
  });
}
function saveCfg(){
  var url=normUrl($('wmUrl').value), pin=($('wmPin2').value||'').trim(), m=$('wmCfgMsg');
  if(!/^https?:\/\//.test(url)){ m.className='wmmsg err'; m.textContent='Apps Script 웹 앱 URL을 넣어 주세요.'; return; }
  if(pin.length<4){ m.className='wmmsg err'; m.textContent='PIN 4자리 이상을 넣어 주세요.'; return; }
  m.className='wmmsg'; m.textContent='연결 확인 중…';
  var oldUrl=cfg.api, oldPin=cfg.pin;
  cfg.api=url; cfg.pin=pin;
  jsonp({action:'load',pin:pin},15000).then(function(o){
    if(!o||o.ok!==true){ var e=new Error((o&&o.error)||'FAIL'); throw e; }
    rawSet(K_API,url); rawSet(K_PIN,pin);
    var data=o.data||{}, applied=0;
    Object.keys(data).forEach(function(k){
      if(!isKey(k)) return;
      if(tomb[k]) return;
      if(Object.prototype.hasOwnProperty.call(pending,k)) return;
      var v=String(data[k]==null?'':data[k]);
      if(rawGet(k)!==v){ rawSet(k,v); applied++; }
    });
    serverCount=(o.count!=null?o.count:Object.keys(data).length);
    lastSync=Date.now(); rawSet(K_LAST,String(lastSync));
    unlocked=true;
    var lk=$('wmLock'); if(lk) lk.hidden=true;
    setDot('ok'); hideBar(); refreshPanel();
    if(Object.keys(pending).length||Object.keys(tomb).length) pushSchedule(400);
    m.className='wmmsg'; m.textContent='연결됐습니다 · 서버 '+serverCount+'건';
    if(applied&&typeof window.__WM_BOOT==='function'){ try{ window.__WM_BOOT(); }catch(e){} }
    if(serverCount===0){
      fullUpload().then(function(n){
        if(n){ serverCount=n; refreshPanel(); m.textContent='연결됐습니다 · 이 기기 기록 '+n+'건을 서버에 올렸습니다'; }
      }).catch(function(){});
    }
  }).catch(function(err){
    cfg.api=oldUrl; cfg.pin=oldPin;
    m.className='wmmsg err';
    m.textContent=(err&&err.message==='INVALID_PIN')
      ? 'PIN이 서버 값과 다릅니다.'
      : ((err&&err.message==='TIMEOUT')
        ? '응답이 없습니다. 배포 설정(실행: 나 · 액세스: 모든 사용자)을 확인해 주세요.'
        : '연결하지 못했습니다. URL을 확인해 주세요.');
  });
}
function manualPull(){
  var m=$('wmCfgMsg');
  if(!canSync()){ m.className='wmmsg err'; m.textContent='먼저 아래에서 서버를 연결해 주세요.'; return; }
  m.className='wmmsg'; m.textContent='서버에서 가져오는 중…';
  pull({}).then(function(r){
    m.className='wmmsg';
    m.textContent = r&&r.applied ? ('서버에서 '+r.applied+'건을 받아왔습니다.') : '이미 최신 상태입니다.';
    wmToast(r&&r.applied ? ('서버에서 '+r.applied+'건 반영') : '서버와 같습니다');
  }).catch(function(){ m.className='wmmsg err'; m.textContent='가져오지 못했습니다. 연결 상태를 확인해 주세요.'; });
}
function manualPush(){
  var m=$('wmCfgMsg');
  if(!canSync()){ m.className='wmmsg err'; m.textContent='먼저 아래에서 서버를 연결해 주세요.'; return; }
  var n=allLocalKeys().length;
  if(!n){ m.className='wmmsg'; m.textContent='올릴 기록이 없습니다.'; return; }
  if(!window.confirm('이 기기의 기록 '+n+'건을 서버에 그대로 덮어씁니다.\n다른 기기에서 입력한 최신 내용이 덮일 수 있습니다. 계속할까요?')) return;
  m.className='wmmsg'; m.textContent='올리는 중… ('+n+'건)';
  fullUpload().then(function(c){ m.className='wmmsg'; m.textContent='이 기기 기록 '+c+'건을 올렸습니다.'; serverCount=c; refreshPanel(); })
    .catch(function(){ m.className='wmmsg err'; m.textContent='올리지 못했습니다. 연결 상태를 확인해 주세요.'; });
}

/* ── 페이지 떠날 때 마지막 전송 ── */
function flushBeacon(){
  if(!canSync()) return;
  var keys=Object.keys(pending);
  if(!keys.length) return;
  try{
    var data={};
    keys.forEach(function(k){ var v=rawGet(k); data[k]=(v==null?String(pending[k]):v); });
    var blob=new Blob([JSON.stringify({action:'batch_set',pin:cfg.pin,by:devId(),data:data})],{type:'text/plain;charset=utf-8'});
    if(navigator.sendBeacon) navigator.sendBeacon(cfg.api,blob);
  }catch(e){}
}

/* ── 시작 ── */
function loadCfg(){
  cfg.api=(rawGet(K_API)||'').trim()||BUILTIN_API_URL;
  cfg.pin=(rawGet(K_PIN)||'').trim()||BUILTIN_PIN;
  try{
    var q=new URLSearchParams(location.search);
    var a=(q.get('api')||'').trim(), p=(q.get('pin')||'').trim();
    if(a){ cfg.api=normUrl(a); rawSet(K_API,cfg.api); }
    if(p){ cfg.pin=p; rawSet(K_PIN,p); }
  }catch(e){}
}
function bind(){
  var key=$('wmKey');
  if(key) key.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('[data-wmk]'):null;
    if(!b) return;
    keyPress(b.getAttribute('data-wmk'));
  });
  document.addEventListener('keydown',function(e){
    if(unlocked) return;
    if(e.key&&/^[0-9]$/.test(e.key)){ keyPress(e.key); e.preventDefault(); }
    else if(e.key==='Backspace'){ keyPress('del'); e.preventDefault(); }
    else if(e.key==='Enter'){ keyPress('go'); e.preventDefault(); }
  });
  var lc=$('wmLockCfg'); if(lc) lc.addEventListener('click',openCfg);
  var cx=$('wmCfgX'); if(cx) cx.addEventListener('click',closeCfg);
  var bs=$('wmBtnSave'); if(bs) bs.addEventListener('click',saveCfg);
  var bt=$('wmBtnTest'); if(bt) bt.addEventListener('click',testConn);
  var bp=$('wmBtnPull'); if(bp) bp.addEventListener('click',manualPull);
  var bu=$('wmBtnPush'); if(bu) bu.addEventListener('click',manualPush);
  var tr=document.querySelector('.tabrow');
  if(tr&&!$('wmSrvBtn')){
    var btn=document.createElement('button');
    btn.type='button'; btn.className='ovbtn'; btn.id='wmSrvBtn';
    btn.setAttribute('aria-label','서버 동기화 설정');
    btn.innerHTML='☁️<em>서버</em><i class="wmdot" id="wmSrvDot"></i>';
    btn.addEventListener('click',openCfg);
    tr.appendChild(btn);
  }
  window.addEventListener('online',function(){
    if(!canSync()) return;
    pull({}).then(function(){ hideBar(); }).catch(function(){});
    pushNow();
  });
  window.addEventListener('offline',function(){
    if(canSync()) showBar('오프라인 · 이 기기에만 저장 중입니다',true);
  });
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='hidden'){ flushBeacon(); return; }
    if(!canSync()) return;
    if(Date.now()-(lastSync||0)<20000) return;
    pull({}).catch(function(){});
  });
  window.addEventListener('pagehide',flushBeacon);
}
function start(){
  if(started) return; started=true;
  loadQueues(); loadCfg(); bind(); renderDots();
  lastSync=parseInt(rawGet(K_LAST)||'0',10)||0;
  var c=$('wmModeChip');
  if(c){
    if(cfg.api){ c.className='wmchip'; c.textContent='☁️ 구글 시트와 연결'; }
    else { c.className='wmchip warn'; c.textContent='💾 체험 모드 · 이 기기에만 저장'; }
  }
  setDot(cfg.api?'warn':'');
  var autoPin='';
  try{ var q=new URLSearchParams(location.search); autoPin=(q.get('pin')||'').trim(); }catch(e){}
  if(cfg.api&&autoPin){ tryUnlock(autoPin,{auto:true}); }
  refreshPanel();
}
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',function(){ setTimeout(start,0); });
}else{
  start();
}
})();
