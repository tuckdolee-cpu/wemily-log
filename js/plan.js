/* ═══════════════════════════════════════════════════════════════════════
   위밀리 활동일지 — plan.js : 활동계획 (1호)
   · 원래 index.html 한 파일의 IIFE 안에 있던 코드를 그대로 옮겼다.
     함수·변수 이름을 하나도 바꾸지 않아 기존 동작이 그대로 유지된다.
   · 다음달 계획표 · 요일별 시간표 · 휴관일 · 그룹별 계획
   · 활동 등록 · 활동별 주차별 활동 · 계획 적용/미리보기
   ═══════════════════════════════════════════════════════════════════════ */
'use strict';
/* ══════════ 1호: 다음달 계획(활동계획표) ══════════ */
var planDoc=null, pSheet=null, pSaveTimer=null, pFixOpen={}, pShowPrev={}, planDirty=false;
var planGroup='A', pGroupOpen=false;
var lastReleased=null;   /* 방금 해제한 이용자 {gid,code} — 패널에서 한 번 되돌릴 수 있다 */
var SLOT_DEFAULT={1:3,2:3,3:3,4:3,5:3};
var CATNAME={in:'내부',out:'외부',coop:'협력'};

/* ── 1호 상단 3단계 가이드 (실시간 체크) ── */
/* 1호는 ⚙️ 센터 초기 설정이 열려 있을 때도 같은 이벤트 핸들러를 쓴다
   (그룹 관리·요일별 고정 틀을 설정 안으로 옮겼기 때문). */
function planScopeOn(){ return state.mode==='plan'||(typeof CC!=='undefined'&&CC&&CC.open); }
function planFilled(){
  var out={days:0,slots:0};
  if(!planDoc) return out;
  weeksOfMonth(state.pym).forEach(function(w){
    [1,2,3,4,5].forEach(function(dow){
      var a=planDayAct(w.n,dow);
      if(!actHas(a)) return;
      out.days++;
      var b1=trimS(a.big), b2=trimS(a.big2), b0=trimS(a.d1)||trimS(a.d1big);
      if(b1) out.slots++;
      if(b2) out.slots++;
      if(!b1&&!b2&&b0) out.slots++;
    });
  });
  return out;
}
function planScrollToStep(n){
  var ids={1:'pSecPick',2:'pSecWeek',3:'pSecApply'};
  var el=document.getElementById(ids[String(n)]);
  if(!el) return false;
  var y=el.getBoundingClientRect().top+(window.pageYOffset||document.documentElement.scrollTop||0)-10;
  if(y<0) y=0;
  try{ window.scrollTo({top:y,behavior:'smooth'}); }catch(e){ window.scrollTo(0,y); }
  return true;
}
function renderPSteps(){
  var g=$('#pGuide');
  if(!g) return;
  var f=planFilled();
  var nCodes=(planDoc&&planDoc.codes)?planDoc.codes.length:0;
  var gen=(planDoc&&planDoc.gen&&planDoc.gen.codes&&planDoc.gen.codes.length)?planDoc.gen:null;
  var st=[nCodes>0, f.slots>0, !!gen];
  var s1=$('#pgS1'), s2=$('#pgS2'), s3=$('#pgS3');
  if(s1) s1.textContent=st[0]?(nCodes+'명 선택됨'):'1명 이상 골라 주세요';
  if(s2) s2.textContent=st[1]?(f.days+'일 · '+f.slots+'칸 입력'):'활동·날짜로 입력';
  if(s3) s3.textContent=st[2]?(gen.codes.length+'명 · 반영 완료'):'반영 버튼 누르세요';
  var firstOpen=0;
  for(var i=0;i<3;i++){ if(!st[i]){ firstOpen=i+1; break; } }
  [1,2,3].forEach(function(k){
    var b=g.querySelector('[data-gstep="'+k+'"]');
    if(!b) return;
    var done=!!st[k-1];
    if(b.classList){ b.classList.toggle('done',done); b.classList.toggle('cur',firstOpen===k); }
    var num=b.querySelector('i');
    if(num) num.textContent=done?'✓':String(k);
    b.setAttribute('aria-current',firstOpen===k?'step':'false');
  });
}
/* 요일별 고정 틀·그룹 편집은 전담관리만 — 제공인력 화면에는 안내도 두지 않는다 */
function syncPlanCfgHint(){
  var h=$('#pCfgHint');
  if(h) h.hidden=(PROLE!=='boss');
}

/* 그룹별로 계획을 따로 저장한다: wemily.v1.plan2.{YYYY-MM}.{그룹ID}
   그룹 기능 이전의 wemily.v1.plan2.{YYYY-MM} 은 A그룹 계획으로 읽는다(기존 계획 유실 없음). */
function planKey(ym,gid){ return STORE+'plan2.'+ym+'.'+(gid||planGroup||'A'); }
function legacyPlanKey(ym){ return STORE+'plan2.'+ym; }
function readPlanForKey(ym,gid){
  gid=gid||planGroup||'A';
  var raw=lsGet(planKey(ym,gid));
  if(!raw && gid==='A') raw=lsGet(legacyPlanKey(ym));
  return raw;
}
function curPlanGroup(){
  var g=groupById(planGroup);
  if(g) return g;
  var gs=getGroups();
  planGroup=gs[0].id;
  return gs[0];
}
function nextYm(ym){
  var p=ym.split('-'), y=parseInt(p[0],10), m=parseInt(p[1],10);
  m++; if(m>12){ m=1; y++; }
  return y+'-'+p2(m);
}
function weekOf(date){
  var d=parseYMD(date);
  var first=(new Date(d.getFullYear(),d.getMonth(),1).getDay()+6)%7;
  return Math.floor((d.getDate()-1+first)/7)+1;
}
/* 주차 목록은 달(ym)만으로 정해지므로 한 번 만들면 다시 쓴다.
   날짜→주차 찾기(weekNoOf)가 날짜마다 이 함수를 부르기 때문에,
   캐시가 없으면 한 번 그릴 때마다 수십 번씩 같은 달을 다시 계산해 렉이 생긴다. */
var WEEK_CACHE={};
function weeksOfMonth(ym){
  ym=String(ym||state.pym);
  if(WEEK_CACHE[ym]) return WEEK_CACHE[ym];
  var ds=daysOfMonth(ym), map={}, order=[], out=[];
  ds.forEach(function(x){
    var dd=parseYMD(x).getDay();
    if(dd===0||dd===6) return;
    var k=weekOf(x);
    if(!map[k]){ map[k]={n:0,raw:k,days:[]}; order.push(k); }
    map[k].days.push(x);
  });
  order.sort(function(a,b){ return a-b; });
  order.forEach(function(k){ var w=map[k]; w.n=out.length+1; out.push(w); });
  WEEK_CACHE[ym]=out;
  return out;
}
function weekNoOf(date){
  var raw=weekOf(date), ws=weeksOfMonth(state.pym);
  for(var i=0;i<ws.length;i++){ if(ws[i].raw===raw) return ws[i].n; }
  return raw;
}
/* 주어진 달(ym) 기준 주차 — 오늘 할 일처럼 보고 있는 달이 state.pym과 다를 때 쓴다 */
function weekNoInYm(date,ym){
  var raw=weekOf(date), ws=weeksOfMonth(ym);
  for(var i=0;i<ws.length;i++){ if(ws[i].raw===raw) return ws[i].n; }
  return raw;
}
function planSvc(){ if(modeIsAfter()) return SERVICES.after; return (planDoc&&SERVICES[planDoc.svc])||SERVICES.basic; }

function blankPlan(gid){
  gid=gid||planGroup;
  return {svc:getSvcKey(),codes:membersOf(gid),off:[],autooff:[],fixed:{},slot:{},wk:{},opt:'keep',gen:'',group:gid};
}
function readPlan(ym,gid){
  gid=gid||planGroup;
  if(!groupById(gid)) gid=getGroups()[0].id;
  var p=blankPlan(gid), raw=readPlanForKey(ym,gid);
  if(raw){
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object'){
        if(SERVICES[o.svc]) p.svc=o.svc;
        if(Array.isArray(o.codes)) p.codes=o.codes.filter(function(c){ return typeof c==='string'; });
        if(Array.isArray(o.off)) p.off=o.off.filter(function(c){ return typeof c==='string'; });
        if(Array.isArray(o.autooff)) p.autooff=o.autooff.filter(function(c){ return typeof c==='string'; });
        if(o.fixed&&typeof o.fixed==='object') p.fixed=o.fixed;
        if(o.slot&&typeof o.slot==='object') p.slot=o.slot;
        if(o.wk&&typeof o.wk==='object') p.wk=o.wk;
        if(o.opt==='over') p.opt='over';
        if(o.gen&&typeof o.gen==='object') p.gen=o.gen;
      }
    }catch(e){}
  }
  if(modeIsAfter()) p.svc='after';
  else{ var _pkv=planSvcPick(p.codes); if(_pkv.svc) p.svc=_pkv.svc; }   /* 선택한 이용자의 설정 유형을 따른다 */
  var codes=getCodes();
  p.codes=p.codes.filter(function(c){ return codes.indexOf(c)>=0 && gidOfCode(c)===gid; });
  return p;
}
/* A그룹은 예전 키에도 같이 적어 둔다 — 그룹 기능 전 화면으로 돌아가도 A그룹 계획이 보인다. */
function savePlanDoc(ym,gid,doc){
  if(!doc) return;
  doc.group=gid;
  var js=JSON.stringify(doc);
  lsSet(planKey(ym,gid),js);
  if(gid==='A') lsSet(legacyPlanKey(ym),js);
}
function savePlan(){
  if(!planDoc) return;
  savePlanDoc(state.pym,planGroup,planDoc);
  planDirty=false;
}
function reloadPlanDoc(){
  if(pSaveTimer){ clearTimeout(pSaveTimer); pSaveTimer=null; }
  savePlan();
  planDoc=readPlan(state.pym,planGroup);
}
function setPlanGroup(gid){
  if(!gid || gid===planGroup || !groupById(gid)) return;
  if(pSaveTimer){ clearTimeout(pSaveTimer); pSaveTimer=null; }
  savePlan();
  planGroup=gid; ssSet('pgid',gid);
  planDoc=readPlan(state.pym,gid);
  pSheet=null; pFixOpen={};
  renderPlan();
}
function savePlanSoon(){
  if(pSaveTimer) clearTimeout(pSaveTimer);
  planDirty=true;
  pSaveTimer=setTimeout(function(){ pSaveTimer=null; savePlan(); },420);
}
function planEdited(){ if(!planDoc) return; planDoc.gen=''; planDirty=true; savePlan(); renderPlan(); }

/* ── 공휴일·휴관일 ── */
function autoHoliday(date){ return !!(HOLIDAYS[date] && planDoc.autooff.indexOf(date)<0); }
function userOff(date){ return planDoc.off.indexOf(date)>=0; }
function isOff(date){ return autoHoliday(date)||userOff(date); }
function offLabel(date){ return HOLIDAYS[date]||'휴관일'; }
function toggleOff(date,light){
  if(isOff(date)){
    if(HOLIDAYS[date] && planDoc.autooff.indexOf(date)<0) planDoc.autooff.push(date);
    planDoc.off=planDoc.off.filter(function(x){ return x!==date; });
  }else if(HOLIDAYS[date] && planDoc.autooff.indexOf(date)>=0){
    planDoc.autooff=planDoc.autooff.filter(function(x){ return x!==date; });
  }else if(planDoc.off.indexOf(date)<0){
    planDoc.off.push(date);
  }
  planDoc.off.sort(); planDoc.autooff.sort();
  planDoc.gen='';
  savePlan();
  /* light=1: 시트에서 휴관일만 바꿨을 때 — 화면 전체(9개 카드)를 다시 그리지 않고 현황만 갱신 */
  if(light) refreshPLight(); else renderPlan();
  return true;
}

/* ── 요일별 고정 틀 ── */
function svcOfDoc(p){ return (p&&SERVICES[p.svc])||SERVICES.basic; }
function presetOfSvc(svc,dow){
  var pz=(svc.plan==='after')?PLAN_AFTER:PLAN_WEEK;
  return clone(pz[dow]||[]);
}
function presetOf(dow){ return presetOfSvc(planSvc(),dow); }
function baseBlocksOf(p,dow){
  var f=(p&&p.fixed)?p.fixed[dow]:null;
  if(f&&f.length) return clone(f);
  return presetOfSvc(svcOfDoc(p),dow);
}
function baseBlocks(dow){ return baseBlocksOf(planDoc,dow); }
function touchFixed(dow){
  if(!planDoc.fixed[dow]||!planDoc.fixed[dow].length) planDoc.fixed[dow]=presetOf(dow);
  return planDoc.fixed[dow];
}
function defSlotOfSvc(svc,dow){
  if(svc.plan==='after') return 1;
  return (SLOT_DEFAULT[dow]!=null)?SLOT_DEFAULT[dow]:0;
}
function defSlot(dow){ return defSlotOfSvc(planSvc(),dow); }
function slotOfDoc(p,dow){
  var n=baseBlocksOf(p,dow).length;
  if(!n) return -1;
  var v=parseInt(p.slot?p.slot[dow]:'',10);
  if(!isNaN(v)&&v>=0&&v<n) return v;
  return Math.min(defSlotOfSvc(svcOfDoc(p),dow),n-1);
}
function slotOf(dow){ return slotOfDoc(planDoc,dow); }

/* ── 주차별 활동 ── */
function actHas(a){
  if(!a||typeof a!=='object') return false;
  return !!(trimS(a.big)||trimS(a.detail)||trimS(a.big2)||trimS(a.detail2)||trimS(a.d1)||trimS(a.d1big));
}
function planDayAct(w,dow){ return dayActOf(planDoc,w,dow); }
function dayActOf(p,w,dow){
  var wv=(p&&p.wk)?p.wk[String(w)]:null;
  if(!wv) return null;
  var a=wv[String(dow)];
  if(!actHas(a)) return null;
  return a;
}
function dayActForEdit(){
  var w=String(pSheet.w), d=String(pSheet.dow);
  if(!planDoc.wk[w]) planDoc.wk[w]={};
  var a=planDoc.wk[w][d];
  if(!a||typeof a!=='object') a=planDoc.wk[w][d]={};
  if(a.big==null) a.big=''; if(a.detail==null) a.detail='';
  if(a.cat==null) a.cat=''; if(a.org==null) a.org='';
  if(a.big2==null) a.big2=''; if(a.detail2==null) a.detail2='';
  if(a.cat2==null) a.cat2=''; if(a.org2==null) a.org2='';
  if(a.d1==null) a.d1=''; if(a.d1big==null) a.d1big='';
  return a;
}
function dateOfCell(w,dow){
  var out=null;
  daysOfMonth(state.pym).forEach(function(x){
    if(weekNoOf(x)===w && parseYMD(x).getDay()===dow) out=x;
  });
  return out;
}

/* ── 교시 구간: 1교시(오전) · 점심시간 · 2교시(기본형) · 3교시(확장형) ── */
function isMetaBlock(b){
  var t=String((b&&b.t)||'');
  return /등교|하교|쉬는\s*시간|이동/.test(t);
}
function isLunchBlock(b){ return /점심/.test(String((b&&b.t)||'')); }
/* 요일 고정 틀로부터 교시 위치를 찾는다. core = 2교시(핵심) 슬롯 */
function bandOfDoc(p,dow){
  var bl=baseBlocksOf(p,dow), core=slotOfDoc(p,dow), i, li=-1;
  for(i=0;i<bl.length;i++){ if(isLunchBlock(bl[i])){ li=i; break; } }
  var cut=(li>=0)?li:core;
  var p1=[];
  for(i=0;i<cut&&i<bl.length;i++){ if(!isMetaBlock(bl[i])&&!isLunchBlock(bl[i])) p1.push(i); }
  var p3=[];
  for(i=core+1;i<bl.length;i++){ if(!isMetaBlock(bl[i])&&!isLunchBlock(bl[i])) p3.push(i); }
  return {bl:bl,core:core,lunch:li,p1:p1,p3:p3};
}
function bandOf(dow){ return bandOfDoc(planDoc,dow); }
/* 확장형(176h)·방과후는 3교시 활동까지 하루 시간표에 반영한다 */
function applyThird(svc){ return !!(svc&&(svc.key==='ext'||svc.plan==='after')); }
function actCatOf(a,n,fb){
  var big=(n===2)?trimS(a.big2):trimS(a.big);
  var cat=(n===2)?a.cat2:a.cat;
  if(cat!=='in'&&cat!=='out'&&cat!=='coop'){
    cat=(BIG_MAP[big]&&BIG_MAP[big].cat)?BIG_MAP[big].cat:(fb||'in');
  }
  return cat;
}

/* ── 하루 시간표 만들기 (2호 저장 형식과 동일) ── */
function buildDayOn(p, svc, ym, date, meta){
  var dow=parseYMD(date).getDay();
  var d={st:'normal',ws:svc.win[0],we:svc.win[1],b:baseBlocksOf(p,dow),adj:{in:0,out:0,coop:0},tr:svc.tr,nm:'',note:''};
  var off=(HOLIDAYS[date] && !(p&&p.autooff&&p.autooff.indexOf(date)>=0)) || !!(p&&p.off&&p.off.indexOf(date)>=0);
  if(off){
    d.st='absent'; d.tr='none'; d.note=(HOLIDAYS[date]||'휴관일')+' 휴관';
    return d;
  }
  var a=dayActOf(p,weekNoInYm(date,ym),dow);
  if(!a) return d;
  var si=slotOfDoc(p,dow), bb=d.b[si];
  if(bb && (trimS(a.big)||trimS(a.detail))){
    var c1=actCatOf(a,1,bb.c);
    bb.t=joinAct(a.big,a.detail);
    bb.o=(c1==='coop')?(trimS(a.org)||bb.o||''):'';
    bb.c=c1;
  }
  /* 1교시(오전) — 선생님 담당 계획을 반영한 주만 세부활동이 바뀐다 */
  if(trimS(a.d1)||trimS(a.d1big)){
    var bd1=bandOfDoc(p,dow), t1=joinAct(a.d1big,a.d1), lbl1=trimS(a.d1big)||trimS(a.d1);
    for(var k1=0;k1<bd1.p1.length;k1++){
      var pb1=d.b[bd1.p1[k1]];
      if(!pb1) continue;
      var pa1=parseAct(pb1.t);
      if(staffIsAct(pa1.big,pa1.detail,lbl1)){ pb1.t=t1; break; }
    }
  }
  /* 3교시(확장형) — 고정 틀에 3교시 자리가 있으면 그 자리에, 없으면 2교시 뒤에 새로 넣는다 */
  if(bb && applyThird(svc) && (trimS(a.big2)||trimS(a.detail2))){
    var bd=bandOfDoc(p,dow), t3=joinAct(a.big2,a.detail2), tgt=bd.p3.length?bd.p3[0]:-1;
    if(tgt>=0 && d.b[tgt]){
      var x3=d.b[tgt], c3=actCatOf(a,2,x3.c);
      x3.t=t3; x3.c=c3; x3.o=(c3==='coop')?(trimS(a.org2)||x3.o||''):'';
    }else{
      var dur=Math.max(30,mins(bb.e)-mins(bb.s)), s0=mins(bb.e), e0=s0+dur;
      var c4=actCatOf(a,2,'in');
      d.b.forEach(function(z,i){
        if(i>si && mins(z.s)>=s0){ z.s=hmm(mins(z.s)+dur); z.e=hmm(mins(z.e)+dur); }
      });
      d.b.splice(si+1,0,{s:hmm(s0),e:hmm(e0),t:t3,c:c4,o:(c4==='coop')?(trimS(a.org2)||''):''});
      if(meta) meta.ins=si+1;
      var endE=e0;
      d.b.forEach(function(z){ if(mins(z.e)>endE) endE=mins(z.e); });
      if(mins(d.we)<endE) d.we=hmm(endE);
    }
  }
  return d;
}
function buildDay(date, meta){ return buildDayOn(planDoc, planSvc(), state.pym, date, meta); }
/* 화면·출력용 — 하루를 4교시 구조로 나눠 돌려준다 */
function planDayView(date){
  var meta={};
  var d=buildDay(date,meta);
  var dow=parseYMD(date).getDay(), bd=bandOf(dow);
  function at(i){
    if(i==null||i<0) return null;
    var j=(meta.ins!=null&&i>=meta.ins)?i+1:i;
    return d.b[j]||null;
  }
  var v={date:date,dow:dow,day:d,off:(d.st==='absent'),p1:[],lunch:null,p2:null,p3:[],a:planDayAct(weekNoOf(date),dow)};
  bd.p1.forEach(function(i){ var x=at(i); if(x) v.p1.push(x); });
  v.lunch=at(bd.lunch);
  v.p2=at(bd.core);
  if(meta.ins!=null){ v.p3=[d.b[meta.ins]]; }
  else bd.p3.forEach(function(i){ var x=at(i); if(x) v.p3.push(x); });
  return v;
}
function generatePlan(){
  var days=[];
  daysOfMonth(state.pym).forEach(function(date){
    var dow=parseYMD(date).getDay();
    if(dow===0||dow===6) return;
    days.push({date:date,dow:dow,week:weekNoOf(date),day:buildDay(date)});
  });
  return {ym:state.pym,days:days};
}

function planStats(){
  var svc=planSvc();
  var t={i:0,o:0,c:0,tr:0,days:0,abs:0};
  daysOfMonth(state.pym).forEach(function(date){
    var dow=parseYMD(date).getDay();
    if(dow===0||dow===6) return;
    if(isOff(date)){ t.abs++; return; }
    var st=statsOf(buildDay(date));
    t.days++; t.i+=st.i; t.o+=st.o; t.c+=st.c; t.tr+=st.tr;
  });
  t.i=r1(t.i); t.o=r1(t.o); t.c=r1(t.c); t.tr=r1(t.tr);
  t.act=r1(t.i+t.o+t.c);
  t.grand=r1(t.act+t.tr);
  t.ratio=svc.target?(t.o+t.c)/svc.target*100:0;
  t.actRatio=svc.target?t.act/svc.target*100:0;
  t.trRatio=svc.tmax?t.tr/svc.tmax*100:0;
  return t;
}

function renderPCodes(){
  var vset=viewCodes();
  var mem=membersOf(planGroup).filter(function(c){ return vset.indexOf(c)>=0; }), h='';
  mem.forEach(function(c){
    h+='<button class="pill'+(planDoc.codes.indexOf(c)>=0?' on':'')+'" data-pcode="'+esc(c)+'">'+esc(c)+'</button>';
  });
  if(!mem.length) h='<span class="gempty">이 그룹에 등록된 이용자가 없습니다 — 그룹 관리에서 등록하세요.</span>';
  var el=$('#pCodes');
  if(el) el.innerHTML=h;
  var n=$('#pCodesCnt');
  if(n) n.textContent=(groupNameOf(planGroup)||'')+' '+mem.length+'명 중 '+planDoc.codes.length+'명';
}
/* ── 그룹 선택 칩 ── */
function renderPGroupChips(){
  var gs=getGroups(), h='';
  gs.forEach(function(g){
    h+='<button class="pill gchip'+(g.id===planGroup?' on':'')+'" data-pgroup="'+esc(g.id)+'">'+esc(g.name)+' <em>'+g.members.length+'</em></button>';
  });
  var el=$('#pGroups');
  if(el) el.innerHTML=h;
  var lb=$('#pGroupLbl');
  if(lb) lb.textContent=groupNameOf(planGroup)||'';
  var tg=$('#pGroupToggle');
  if(tg) tg.setAttribute('aria-expanded',pGroupOpen?'true':'false');
  foldBadges();
}
/* ── 그룹 관리 · 이용자 등록 패널 ── */
function renderPGroupsPanel(){
  renderPGroupChips();
  var box=$('#pGroupPanel');
  if(!box) return;
  if(!pGroupOpen){ box.hidden=true; box.innerHTML=''; applyFold('gmanage'); return; }
  box.hidden=false;
  FOLD.gmanage=true;
  applyFold('gmanage');
  var gs=getGroups(), all=getCodes(), h='';
  h+='<p class="ghint">그룹마다 요일별 고정 틀·주차별 계획이 따로 저장되고, 반영하면 그 그룹 이용자들의 2호 활동일지에 들어갑니다. 이용자를 다른 그룹으로 옮기면 그 그룹의 수업을 따릅니다.</p>';
  h+='<div class="ghaddrow"><button type="button" class="provaddbtn" id="pGroupAdd" aria-label="그룹 추가">＋ 그룹 추가</button></div>';
  gs.forEach(function(g){
    var others=all.filter(function(c){ return g.members.indexOf(c)<0; });
    h+='<div class="gcard'+(g.id===planGroup?' cur':'')+'">';
    h+='<div class="gch">'+
      '<input class="gname" id="gname-'+esc(g.id)+'" data-gid="'+esc(g.id)+'" value="'+esc(g.name)+'" maxlength="12" aria-label="'+esc(g.name)+' 이름">'+
      '<span class="gcnt">'+g.members.length+'명</span>'+
      (gs.length>1?'<button class="gdel" data-gdel="'+esc(g.id)+'" aria-label="'+esc(g.name)+' 삭제">삭제</button>':'')+
    '</div>';
    h+='<div class="gmem">';
    if(g.members.length){
      g.members.forEach(function(c){
        h+='<button class="gmemc" data-grm="'+esc(g.id)+'|'+esc(c)+'" aria-label="'+esc(c)+' 이용자 해제">'+esc(c)+'<i>✕</i></button>';
      });
    }else{
      h+='<span class="gempty">등록된 이용자 없음</span>';
    }
    h+='</div>';
    /* 이용자마다 담당 제공인력(배정, 최대 3명) · 바우처 유형 — 배정은 화면 필터용이고 서식에 자동으로 들어가지 않는다 */
    if(g.members.length){
      if(!getProviders().length){
        h+='<p class="gempty gprovhint">담당 제공인력은 ⚙️ 센터 초기 설정 → 제공인력에서 등록한 뒤 여기서 배정합니다. 바우처 유형은 지금 바로 정할 수 있습니다.</p>';
      }
      h+='<div class="gprovs">';
      g.members.forEach(function(c){
        h+='<div class="gprovr"><b>'+esc(c)+vtypeTag(c)+'</b>'+
          provPickHTML(c,'g')+vtypeSelectHTML(c,'g')+
          '</div>';
      });
      h+='</div>';
    }
    h+='<div class="gadd">'+
      '<input class="gcode" id="gcode-'+esc(g.id)+'" data-gid="'+esc(g.id)+'" placeholder="이용자 코드 (예: U04)" maxlength="10" aria-label="'+esc(g.name)+'에 등록할 이용자 코드">'+
      '<select class="gcodevt" id="gcodevt-'+esc(g.id)+'" aria-label="'+esc(g.name)+'에 등록할 이용자 바우처 유형">'+vtypeOptions('')+'</select>'+
      '<button data-gaddcode="'+esc(g.id)+'">＋ 등록</button>'+
    '</div>';
    if(others.length){
      h+='<div class="gmove"><span>다른 그룹에서 옮기기</span>';
      others.forEach(function(c){
        var og=groupOfCode(c);
        h+='<button class="gmvc" data-gmove="'+esc(g.id)+'|'+esc(c)+'" aria-label="'+esc(c)+'를 '+esc(g.name)+'로 옮기기">'+esc(c)+'<i>'+esc(og?og.name:'미배정')+'</i></button>';
      });
      h+='</div>';
    }
    h+='</div>';
  });
  /* 그룹에 없는 코드도 이용자 목록(wemily.v1.codes)에 남아 전체 인원·코드 칩에 계속 보인다.
     그래서 여기서 바로 목록에서 지울 수 있게 둔다. */
  var loose=all.filter(function(c){ return !groupOfCode(c); });
  if(loose.length){
    h+='<div class="gcard loose"><div class="gch"><span class="gname2">그룹에 없는 이용자</span><span class="gcnt">'+loose.length+'명</span></div>';
    h+='<div class="gmem">';
    loose.forEach(function(c){
      h+='<button class="gmemc gdropc" data-grelease="'+esc(c)+'" aria-label="'+esc(c)+' 이용자 목록에서 해제">'+esc(c)+'<i>해제</i></button>';
    });
    h+='</div><p class="gempty">전체 인원과 코드 목록에는 아직 남아 있습니다. 해제를 누르면 목록에서 지웁니다.</p></div>';
  }
  if(lastReleased && all.indexOf(lastReleased.code)<0){
    h+='<div class="gundo"><span><b>'+esc(lastReleased.code)+'</b> 해제됨 · 지난 기록은 그대로 남아 있습니다</span>'+
       '<button data-grestore="'+esc(lastReleased.code)+'">되돌리기</button></div>';
  }
  box.innerHTML=h;
}
function renderPSvcs(){
  var h='';
  svcKeysToShow().forEach(function(k){
    var s=SERVICES[k];
    h+='<button class="svc'+(planDoc.svc===k?' on':'')+'" data-psvc="'+k+'"><b>'+esc(s.short)+'</b><i>'+s.target+'h</i></button>';
  });
  var el=$('#pSvcs');
  if(el) el.innerHTML=h;
  var hint=$('#pSvcHint');
  if(hint){ var t=planSvcHintHTML(); hint.innerHTML=t; hint.hidden=!t; }
}
/* 선택한 이용자들의 설정 유형 — 첫 이용자 기준, 섞여 있으면 mixed에 유형이 담긴다 */
function planSvcPick(codes){
  var list=codes||((planDoc&&planDoc.codes)||[]), out={svc:'',first:'',bySvc:{},mixed:[]};
  list.forEach(function(c){
    var k=userSvcOf(c);
    if(!k) return;
    if(!out.svc){ out.svc=k; out.first=c; }
    if(!out.bySvc[k]) out.bySvc[k]=[];
    out.bySvc[k].push(c);
  });
  out.mixed=Object.keys(out.bySvc);
  return out;
}
/* 이용자 선택이 바뀔 때 1호 서비스 유형을 그 이용자 설정에 맞춘다.
   요일별 고정 틀(fixed)·교시(slot)는 지우지 않는다 — 이용자를 골랐다는 이유로 손댄 시간표를 잃지 않게. */
function syncPlanSvcFromUsers(){
  if(!planDoc) return false;
  if(modeIsAfter()){
    if(planDoc.svc!=='after'){ planDoc.svc='after'; planDoc.gen=''; return true; }
    return false;
  }
  var p=planSvcPick(planDoc.codes);
  if(!p.svc||planDoc.svc===p.svc) return false;
  planDoc.svc=p.svc; planDoc.gen='';
  return true;
}
function planSvcHintHTML(){
  if(!planDoc||!planDoc.codes||!planDoc.codes.length) return '';
  var p=planSvcPick(planDoc.codes);
  if(!p.svc) return '';
  if(p.mixed.length>1){
    return '선택한 이용자의 설정 유형이 섞여 있습니다 — <b>'+esc(p.first)+'('+esc(userSvcShort(p.svc))+' '+SERVICES[p.svc].target+'h)</b> 기준으로 계산합니다 · '+
      p.mixed.map(function(k){ return esc(userSvcShort(k))+' '+p.bySvc[k].join('·'); }).join(' / ');
  }
  return esc(p.first)+' 설정: <b>'+esc(userSvcLabel(p.svc))+' · 월 '+SERVICES[p.svc].target+'시간</b>'+
    (planDoc.svc===p.svc?' — 1호 유형이 이 값으로 맞춰집니다.':' — 지금은 '+esc((SERVICES[planDoc.svc]||SERVICES.basic).short)+'으로 계산 중입니다.');
}
function renderPBoard(t){
  var svc=planSvc();
  $('#pSvcName').textContent=svc.label+' · 활동계획';
  $('#pTargetTxt').textContent='월 '+svc.target+'시간';
  $('#pGValTxt').textContent=t.ratio.toFixed(1);
  var arc=$('#pGArc');
  if(arc) arc.setAttribute('stroke-dasharray',Math.max(0,Math.min(100,t.ratio))+' 100');
  var gap=t.ratio-30;
  $('#pGBadge').innerHTML='<span class="tag '+(gap>=0?'ok':'no')+'">'+(gap>=0?'기준 30% 충족':'기준 30% 미달')+'</span>'+
    '<span class="dv">'+(gap>=0?'+':'−')+Math.abs(gap).toFixed(1)+'%p</span>';
  $('#pFIn').textContent=fH(t.i);
  $('#pFOut').textContent=fH(t.o);
  $('#pFCoop').textContent=fH(t.c);
  $('#pBActV').textContent=fH(t.act)+'h';
  $('#pBActT').textContent=svc.target+'h';
  $('#pBAct').style.width=Math.max(0,Math.min(100,t.actRatio))+'%';
  $('#pBTrV').textContent=fH(t.tr)+'h';
  $('#pBTrT').textContent=fH(svc.tmax)+'h';
  $('#pBTr').style.width=Math.max(0,Math.min(100,t.trRatio))+'%';
  $('#pTrWrap').className='bl'+(t.tr>svc.tmax?' warn':'');
  $('#pDaysTxt').innerHTML='예상 운영 <b>'+t.days+'일</b> · 휴관 <b>'+t.abs+'일</b> · 총 <b>'+fH(t.grand)+'h</b>'+
    (t.tr>svc.tmax?' · <span style="color:#f0a48e">송영 한도 초과</span>':'');
}
function renderPCal(t){
  var p=state.pym.split('-'), y=parseInt(p[0],10), m=parseInt(p[1],10);
  $('#pMonthLbl').textContent=y+'년 '+m+'월';
  $('#pOffSub').textContent='운영 '+t.days+'일 · 휴관 '+t.abs+'일';
  var dows='';
  WEEK.forEach(function(w,i){ dows+='<span class="'+(i===0?'sun':'')+'">'+w+'</span>'; });
  $('#pDows').innerHTML=dows;
  var today=ymdOf(new Date());
  var ds=daysOfMonth(state.pym);
  var first=parseYMD(ds[0]).getDay();
  var h='';
  for(var i=0;i<first;i++) h+='<div class="pad"></div>';
  ds.forEach(function(date){
    var dow=parseYMD(date).getDay();
    var nn=parseInt(date.slice(8),10);
    if(dow===0||dow===6){
      h+='<div class="day pday'+(dow===0?' sun':'')+' off"><span class="dn">'+nn+'</span></div>';
      return;
    }
    var cls='day pday';
    if(autoHoliday(date)) cls+=' hol';
    else if(userOff(date)) cls+=' user-off';
    if(date===today) cls+=' today';
    var mark='';
    if(autoHoliday(date)) mark='<span class="mk">휴</span>';
    else if(userOff(date)) mark='<span class="mk m2">휴</span>';
    else if(HOLIDAYS[date]) mark='<span class="mk m2">운</span>';
    /* 날짜를 누르면 그날 계획 수정 시트가 열린다(2호 달력과 같은 방식).
       휴관일 지정은 시트 안의 버튼에서 한다 — 날짜 전체가 휴관 토글이면
       수정하려다 실수로 휴관일이 되거나, 눌러도 수정 화면이 안 열린다. */
    h+='<div class="'+cls+'" data-pcal="'+date+'" role="button" tabindex="0" '+
      'aria-label="'+nn+'일 '+(isOff(date)?offLabel(date)+' 휴관':'운영일')+' · 눌러서 계획 수정">'+
      '<span class="dn">'+nn+'</span>'+mark+
      '<span class="dh">'+(isOff(date)?'휴관':'운영')+'</span>'+
    '</div>';
  });
  $('#pCal').innerHTML=h;
}
function renderPFixed(){
  var h='';
  [1,2,3,4,5].forEach(function(dow){
    var bl=baseBlocks(dow), sl=slotOf(dow), tot=0;
    bl.forEach(function(b){ tot+=Math.max(0,mins(b.e)-mins(b.s))/60; });
    var key=(sl>=0&&bl[sl])?bl[sl]:null;
    var open=!!pFixOpen[dow];
    h+='<div class="frow"><button class="fhead" data-fedit="'+dow+'">'+
      '<span class="fd">'+WEEK[dow]+'</span>'+
      '<span class="fs">'+(key?'<b>'+esc(key.s)+'–'+esc(key.e)+'</b> '+esc(key.t||'(비어 있음)'):'항목 없음')+'</span>'+
      '<span class="fv">'+fH(tot)+'h</span>'+
      '<span class="fa">'+(open?'▴':'▾')+'</span></button>';
    if(open){
      h+='<div class="fbody">';
      bl.forEach(function(b,i){
        h+='<div class="fb"><div class="fbt">'+
          '<input type="time" class="pfbt" data-dow="'+dow+'" data-i="'+i+'" data-f="s" value="'+esc(b.s)+'" aria-label="시작">'+
          '<span class="tilde">–</span>'+
          '<input type="time" class="pfbt" data-dow="'+dow+'" data-i="'+i+'" data-f="e" value="'+esc(b.e)+'" aria-label="종료">'+
          '<button class="slotbtn'+(i===sl?' on':'')+'" data-pslot="'+dow+'" data-i="'+i+'">핵심</button>'+
          '<button class="del" data-pdelb="'+dow+'" data-i="'+i+'" aria-label="삭제">✕</button>'+
        '</div>'+
        '<input class="fbn pbname" data-dow="'+dow+'" data-i="'+i+'" value="'+esc(b.t)+'" placeholder="활동명" aria-label="활동명">'+
        '<div class="fbcat">';
        h+=catBtns(b.c,'data-pfcat');
        h+='</div></div>';
      });
      h+='<button class="fadd" data-paddb="'+dow+'">＋ 항목 추가</button>';
      h+='<button class="freset" data-preset="'+dow+'">기본 틀(A그룹 프리셋)로 되돌리기</button>';
      h+='</div>';
    }
    h+='</div>';
  });
  $('#pFixed').innerHTML=h;
}
function catBtns(sel,attr){
  var h='';
  [['in','내부'],['out','외부'],['coop','협력']].forEach(function(c){
    h+='<button '+attr+'="'+c[0]+'" class="'+(sel===c[0]?'on':'')+'">'+c[1]+'</button>';
  });
  return h;
}
function renderPGrid(t){
  var weeks=weeksOfMonth(state.pym);
  var h='<div class="wh"></div>';
  [1,2,3,4,5].forEach(function(d){ h+='<div class="wh">'+WEEK[d]+'</div>'; });
  weeks.forEach(function(w){
    h+='<div class="wgl">'+w.n+'주</div>';
    [1,2,3,4,5].forEach(function(dow){
      var date=null;
      w.days.forEach(function(x){ if(parseYMD(x).getDay()===dow) date=x; });
      if(!date){ h+='<div class="sp"></div>'; return; }
      var nn=parseInt(date.slice(5,7),10)+'/'+parseInt(date.slice(8),10);
      var offd=isOff(date);
      var a=planDayAct(w.n,dow);
      var b=buildDay(date);
      var st=statsOf(b);
      var cls='wc', txt='', third='', first='';
      if(offd){ txt='휴관'; cls+=' off'; }
      else{
        var j1=a?joinAct(a.big,a.detail):'';
        var j2=a?joinAct(a.big2,a.detail2):'';
        var j0=a?joinAct(a.d1big,a.d1):'';
        if(j1){ txt=j1; cls+=' set'; }
        else if(j2){ txt=j2; cls+=' set'; }
        else{ var si=slotOf(dow), bb=b.b[si]; txt=bb?(bb.t||'–'):'–'; }
        if(j1&&j2) third=j2;
        if(j0){ cls+=' set'; first=j0; }
      }
      h+='<button class="'+cls+'" data-pw="'+w.n+'" data-pd="'+dow+'" aria-label="'+esc(nn+' '+(offd?'휴관':(first?'1교시 '+first+' / ':'')+txt+(third?' / 3교시 '+third:'')))+'">'+
        '<span class="wcd">'+nn+'</span>'+
        '<span class="wcp'+((offd||a)?'':' mut')+'">'+esc(txt)+'</span>'+
        (first?'<span class="wc1">1교시 '+esc(first)+'</span>':'')+
        (third?'<span class="wc3">3교시 '+esc(third)+'</span>':'')+
        '<span class="wch">'+(offd?'휴관':fH(st.tot)+'h')+'</span>'+
      '</button>';
    });
  });
  $('#pGrid').innerHTML=h;
  $('#pWeekSub').textContent=weeks.length+'주차 · '+t.days+'일 운영';
}
function renderPOpts(){
  var md=planDoc.opt||'keep', h='';
  [['keep','기존 수정 기록 유지','이미 손대거나 저장된 날짜는 그대로 두고, 비어 있는 날짜만 채웁니다. (기본)'],
   ['over','전체 덮어쓰기','이 달의 기존 기록을 모두 계획표 내용으로 바꿉니다. 현장에서 고친 내용이 사라집니다.']].forEach(function(o){
    h+='<button class="opt'+(md===o[0]?' on':'')+'" data-popt="'+o[0]+'"><span class="rd"></span><span class="ot"><b>'+o[1]+'</b><i>'+o[2]+'</i></span></button>';
  });
  $('#pOpts').innerHTML=h;
}
function renderPApplySub(){
  var txt=state.pym+' · '+groupNameOf(planGroup)+' · '+(planDoc.codes.length?planDoc.codes.join(', '):'이용자 미선택');
  $('#pApplySub').textContent=txt;
  var b=$('#planBarSub');
  if(b) b.textContent=txt;
}
function refreshPLight(){
  if(!planDoc) return;
  var t=planStats();
  renderPBoard(t);
  renderPGrid(t);
  renderPCal(t);
  renderPApplySub();
  renderPSteps();
  if(pShowPrev[state.pym]) renderPPrev();
}
function renderPDone(){
  var box=$('#pDone');
  if(!box) return;
  var g=planDoc&&planDoc.gen;
  if(!g||!g.codes||!g.codes.length){ box.hidden=true; box.innerHTML=''; return; }
  var n=g.codes.length;
  function cnt(v){
    if(!v) return '';
    return (v%n===0)?(v/n+'일 × '+n+'명'):(v+'일');
  }
  box.hidden=false;
  box.innerHTML='<b>✅ '+esc(state.pym)+(g.group?' '+esc(groupNameOf(g.group)):'')+' 활동일지에 반영했습니다</b>'+
    esc(g.codes.join(', '))+(g.over?' · 전체 덮어쓰기':'')+
    ' · 새로 저장 <b>'+cnt(g.wrote)+'</b>'+(g.kept?' · 기존 기록 유지 <b>'+cnt(g.kept)+'</b>':'')+
    '<button id="gotoLog">2호 활동일지에서 확인하기 →</button>';
}
function renderPlan(){
  if(!planDoc) return;
  curPlanGroup();
  var t=planStats();
  var p=state.pym.split('-');
  $('#pMonthLbl').textContent=parseInt(p[0],10)+'년 '+parseInt(p[1],10)+'월';
  renderPGroupsPanel();
  renderPCodes();
  renderPSvcs();
  renderPBoard(t);
  renderPCal(t);
  renderPFixed();
  renderPGrid(t);
  renderPOpts();
  renderPDone();
  renderPSteps();
  syncPlanCfgHint();
  renderPAct();
  renderPApplySub();
  var hasGen=!!(planDoc.gen&&planDoc.gen.codes&&planDoc.gen.codes.length);
  var showPrev=(pShowPrev[state.pym]!==undefined)?pShowPrev[state.pym]:hasGen;
  if(showPrev) renderPPrev();
  else $('#pPrevCard').hidden=true;
  var tg=$('#pPrevToggle');
  if(tg) tg.textContent=showPrev?'👁 미리보기 접기':'👁 계획표 미리보기';
  foldBadges();
  applyFold('fixed');
  applyFold('gmanage');
}
function pvMD(date){ return parseInt(date.slice(5,7),10)+'/'+parseInt(date.slice(8),10); }
function bandLine(cls,label,time,text,opt){
  opt=opt||{};
  return '<div class="pvl'+(opt.mut?' mut':'')+'">'+
    '<i class="pb '+cls+'">'+label+'</i>'+
    '<em>'+esc(time||'')+'</em>'+
    '<b>'+esc(text||'–')+(opt.tag?'<span class="tagx">'+esc(opt.tag)+'</span>':'')+'</b>'+
  '</div>';
}
function pvDayHTML(v){
  var st=statsOf(v.day);
  var h='<div class="pvday'+(v.off?' off':'')+'">'+
    '<div class="pvdh"><b>'+pvMD(v.date)+'</b><span>'+WEEK[v.dow]+'</span>'+
    (v.off?'':(v.p2&&v.p2.s?'<span>'+esc(v.p2.s)+'–'+esc(v.p2.e)+'</span>':''))+
    '<em>'+(v.off?'휴관':fH(st.tot)+'h')+'</em></div>';
  if(v.off){
    var lb=offLabel(v.date);
    h+='<div class="pvoff"><b>'+esc(lb==='휴관일'?'휴관':lb+' 휴관')+'</b></div></div>';
    return h;
  }
  var p1=v.p1||[], lunch=v.lunch, p2=v.p2, p3=v.p3||[], a=v.a;
  var t3=joinAct(a?a.big2:'',a?a.detail2:'');
  h+='<div class="pvls">';
  h+=bandLine('b1','1교시', p1.length?(p1[0].s+'–'+p1[p1.length-1].e):'', p1.map(function(b){return b.t;}).join(' · ')||'–', {mut:!p1.length});
  h+=bandLine('bl','점심', lunch?(lunch.s+'–'+lunch.e):'', lunch?lunch.t:'점심시간 없음', {mut:!lunch});
  h+=bandLine('b2','2교시', p2?(p2.s+'–'+p2.e):'', p2?p2.t:'–', {mut:!p2});
  if(p3.length){
    h+=bandLine('b3','3교시', p3[0].s+'–'+p3[p3.length-1].e, p3.map(function(b){return b.t;}).join(' · '), {});
  }else if(t3){
    h+=bandLine('b3','3교시','', t3, {mut:true, tag:'확장형 전용'});
  }else{
    h+=bandLine('b3','3교시','', (planSvc().key==='ext'?'미입력':'확장형 전용'), {mut:true});
  }
  h+='</div></div>';
  return h;
}
function renderPPrev(){
  var t=planStats();
  $('#pPrevSub').textContent=state.pym+' · '+groupNameOf(planGroup)+' · 운영 '+t.days+'일 · 활동 '+fH(t.act)+'h';
  var weeks=weeksOfMonth(state.pym);
  var h='';
  weeks.forEach(function(w){
    var first=null, last=null;
    w.days.forEach(function(x){ if(!first) first=x; last=x; });
    h+='<div class="pvwk"><div class="pvwh"><b>'+w.n+'주차</b><span>'+
       (first?pvMD(first)+' – '+pvMD(last):'')+'</span></div>';
    [1,2,3,4,5].forEach(function(dow){
      var date=null;
      w.days.forEach(function(x){ if(parseYMD(x).getDay()===dow) date=x; });
      if(!date) return;
      h+=pvDayHTML(planDayView(date));
    });
    h+='</div>';
  });
  h+='<div class="pvtot"><span>운영 <b>'+t.days+'일</b></span><span>활동 <b>'+fH(t.act)+'h</b></span>'+
     '<span>외부비율 <b class="'+(t.ratio>=30?'hi':'bad')+'">'+t.ratio.toFixed(1)+'%</b></span>'+
     '<span>송영 <b class="'+(t.tr>planSvc().tmax?'bad':'')+'">'+fH(t.tr)+'h</b> / '+fH(planSvc().tmax)+'h</span></div>';
  $('#pPrev').innerHTML=h;
  $('#pPrevCard').hidden=false;
}

/* ── 주차·요일 입력 시트 ──
   기기에서 "날짜를 눌러도 수정화면이 안 열리고 렉"이 보고되어 세 가지를 고쳤다.
   ① 시트를 먼저 띄우고(hidden=false) 그 다음에 내용을 그린다 — 그리는 중 오류가 나도 시트는 보인다.
   ② requestAnimationFrame이 늦게 오는 기기에서도 열리도록 시간차 보증(setTimeout)을 둔다.
   ③ 달력의 날짜(data-pcal)도 같은 시트를 연다. */
function openPSheet(w,dow){
  w=parseInt(w,10); dow=parseInt(dow,10);
  var date=dateOfCell(w,dow);
  if(!date) return false;
  return openPSheetFor(date,w,dow);
}
function openPSheetFor(date,w,dow){
  pSheet={w:w,dow:dow,date:date};
  var sh=$('#psheet');
  if(!sh) return false;
  sh.hidden=false;
  if(sh.setAttribute) sh.setAttribute('aria-hidden','false');
  try{ renderPSheet(); }catch(e){}
  try{ document.body.style.overflow='hidden'; }catch(e){}
  try{
    if(typeof requestAnimationFrame==='function') requestAnimationFrame(function(){ try{ sh.classList.add('open'); }catch(e){} });
    else sh.classList.add('open');
  }catch(e){ try{ sh.classList.add('open'); }catch(e2){} }
  setTimeout(function(){ try{ if(sh&&!sh.hidden&&pSheet) sh.classList.add('open'); }catch(e){} },260);
  return true;
}
/* 달력에서 날짜를 눌렀을 때 — 주차·요일을 찾아 같은 시트를 연다 */
function planCellOfDate(date){
  var out=null;
  weeksOfMonth(state.pym).forEach(function(w){
    if(out) return;
    w.days.forEach(function(x){ if(x===date) out={w:w.n,dow:parseYMD(x).getDay()}; });
  });
  return out;
}
function openPSheetDate(date){
  date=String(date||'');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  var c=planCellOfDate(date);
  if(!c){ toast('주말은 운영일이 아니라 계획을 넣지 않습니다'); return false; }
  return openPSheetFor(date,c.w,c.dow);
}
function closePSheet(){
  pSheet=null;
  var sh=$('#psheet');
  if(sh){
    sh.classList.remove('open');
    sh.setAttribute('aria-hidden','true');
    setTimeout(function(){ if(!pSheet&&sh) sh.hidden=true; },300);
  }
  document.body.style.overflow='';
  renderPlan();
}
function pPrevText(){
  if(!pSheet) return '';
  var v=planDayView(pSheet.date);
  if(v.off){
    var lb=offLabel(pSheet.date);
    return '<b>'+esc(lb==='휴관일'?'휴관':lb+' 휴관')+'</b>'+
      '<div style="margin-top:4px;font-size:10px;color:var(--ink3)">계획을 넣어도 활동·송영 시간은 잡히지 않습니다.</div>';
  }
  var st=statsOf(v.day), a=v.a, t3=joinAct(a?a.big2:'',a?a.detail2:'');
  var h='';
  h+=bandLine('b1','1교시', v.p1.length?(v.p1[0].s+'–'+v.p1[v.p1.length-1].e):'', v.p1.map(function(b){return b.t;}).join(' · ')||'–', {mut:!v.p1.length});
  h+=bandLine('bl','점심', v.lunch?(v.lunch.s+'–'+v.lunch.e):'', v.lunch?v.lunch.t:'–', {mut:!v.lunch});
  h+=bandLine('b2','2교시', v.p2?(v.p2.s+'–'+v.p2.e):'', v.p2?v.p2.t:'–', {mut:!v.p2});
  if(v.p3.length) h+=bandLine('b3','3교시', v.p3[0].s+'–'+v.p3[0].e, v.p3.map(function(b){return b.t;}).join(' · '), {});
  else if(t3) h+=bandLine('b3','3교시','', t3, {mut:true, tag:'확장형 전용'});
  else h+=bandLine('b3','3교시','', '미입력', {mut:true});
  h+='<div style="margin-top:5px;font-size:10px;color:var(--ink3)">이 날 활동 '+fH(st.tot)+'h · 내부 '+fH(st.i)+' · 외부 '+fH(st.o)+' · 협력 '+fH(st.c)+'</div>';
  return h;
}
function sheetTotHtml(st){
  return '<span>내부 <b>'+fH(st.i)+'</b></span><span>외부 <b>'+fH(st.o)+'</b></span>'+
    '<span>협력 <b>'+fH(st.c)+'</b></span><span>송영 <b>'+fH(st.tr)+'</b></span>'+
    '<span class="tot">계 '+fH(r1(st.tot+st.tr))+'h</span>';
}
function syncPSheet(){
  if(!pSheet) return;
  var d=buildDay(pSheet.date), st=statsOf(d);
  var line=$('#pPrevLine');
  if(line) line.innerHTML=pPrevText();
  var tt=$('#pSheetTot');
  if(tt) tt.innerHTML=sheetTotHtml(st);
  var stamp=$('#pSheetStamp');
  var a=planDayAct(pSheet.w,pSheet.dow);
  if(stamp){
    if(isOff(pSheet.date)){ stamp.textContent='휴관일'; stamp.className='stamp d'; }
    else if(a){ stamp.textContent='입력됨'; stamp.className='stamp'; }
    else{ stamp.textContent='미입력'; stamp.className='stamp w'; }
  }
}
function actGridHTML(a,n,attr){
  var big=(n===2)?trimS(a.big2):trimS(a.big);
  var det=(n===2)?trimS(a.detail2):trimS(a.detail);
  var h='<div class="acts" role="group" aria-label="'+(n===2?'3교시 확장형':'2교시 기본형')+' 큰 활동">';
  BIG_ACTS.forEach(function(x){
    var on=(x.label==='자유입력')?(!big&&det!==''):(big===x.label);
    h+='<button class="ach'+(on?' on':'')+'" '+attr+'="'+esc(x.label)+'">'+esc(x.label)+'</button>';
  });
  /* 활동 등록에서 추가한 활동도 같은 줄에 보여 준다 */
  var seenA={};
  getActs().forEach(function(g){
    var nm=g.name;
    if(!nm||BIG_MAP[nm]||nm==='자유입력'||seenA[nm]) return;
    seenA[nm]=1;
    h+='<button class="ach'+(big===nm?' on':'')+'" '+attr+'="'+esc(nm)+'">'+esc(nm)+'</button>';
  });
  h+='</div>';
  h+='<input class="bl '+(n===2?'pdet2':'pdet')+'" value="'+esc(det)+'" placeholder="세부활동 입력 (예: 컵케잌만들기, 무럭무럭농장)" aria-label="'+(n===2?'3교시 ':'')+'세부활동">';
  return h;
}
function renderPSheet(){
  if(!pSheet) return;
  var a=planDayAct(pSheet.w,pSheet.dow)||{big:'',detail:'',cat:'',org:'',big2:'',detail2:'',cat2:'',org2:''};
  var v=planDayView(pSheet.date);
  var svc=planSvc(), ext=applyThird(svc);
  var nm=parseInt(pSheet.date.slice(5,7),10)+'월 '+parseInt(pSheet.date.slice(8),10)+'일';
  $('#pSheetTitle').textContent=pSheet.w+'주차 '+WEEK[pSheet.dow]+'요일';
  $('#pSheetSub').textContent=nm+(v.p2?(' · '+v.p2.s+'–'+v.p2.e):'')+(v.off?' · 휴관일':'');
  var h='';
  if(v.off) h+='<p class="hint" style="margin:0 0 8px;color:var(--danger)">'+esc(offLabel(pSheet.date))+' 휴관일입니다. 계획을 넣어도 활동·송영 시간은 잡히지 않습니다.</p>';
  /* 1교시 · 점심시간 */
  h+='<section class="grp"><h3>1교시 · 점심시간 <em>요일 고정 틀</em></h3><div class="bviews">';
  if(v.p1.length){
    v.p1.forEach(function(b){
      h+='<div class="bv"><span class="bvt">'+esc(b.s)+'–'+esc(b.e)+'</span><b>'+esc(b.t||'–')+'</b><i class="dot '+esc(b.c)+'"></i></div>';
    });
  }else{
    h+='<div class="bv mut"><span class="bvt">–</span><b>오전 활동 없음</b><i class="dot"></i></div>';
  }
  if(v.lunch) h+='<div class="bv"><span class="bvt">'+esc(v.lunch.s)+'–'+esc(v.lunch.e)+'</span><b>'+esc(v.lunch.t)+'</b><i class="dot out"></i></div>';
  else h+='<div class="bv mut"><span class="bvt">–</span><b>점심시간 없음</b><i class="dot"></i></div>';
  h+='</div><p class="hint" style="margin:0 0 3px">1교시와 점심시간은 <b>요일별 고정 틀</b>에서 고칩니다. 활동 등록의 <b>1교시</b> 반영은 고정 틀에 같은 활동이 있는 날만 그 주의 세부활동으로 바뀝니다.</p><p class="hint" style="margin:0">점심시간은 늘 고정입니다.</p></section>';
  /* 2교시 (기본형) */
  h+='<section class="grp"><h3>2교시 <em>기본형 활동</em></h3>';
  h+=actGridHTML(a,1,'data-pact');
  h+='<div class="bcat">'+catBtns(a.cat,'data-pcat')+'</div>';
  if(a.cat==='coop') h+='<input class="org porg" value="'+esc(a.org||'')+'" placeholder="협력기관명">';
  h+='<p class="hint">시간 <b>'+esc(v.p2?(v.p2.s+'–'+v.p2.e):'–')+'</b> · 큰 활동을 누르면 분류가 그 활동의 기본값으로 맞춰집니다. 비우면 고정 틀 활동이 그대로 들어갑니다.</p></section>';
  /* 3교시 (확장형) */
  h+='<section class="grp"><h3>3교시 <em>확장형 활동</em>'+(ext?'':'<span style="font-size:9px;font-weight:500;color:var(--warm)">기본형은 반영 안 됨</span>')+'</h3>';
  h+=actGridHTML(a,2,'data-pact2');
  h+='<div class="bcat">'+catBtns(a.cat2,'data-pcat2')+'</div>';
  if(a.cat2==='coop') h+='<input class="org porg2" value="'+esc(a.org2||'')+'" placeholder="협력기관명">';
  h+='<p class="hint">'+(ext
    ? '시간 <b>'+esc(v.p3.length?(v.p3[0].s+'–'+v.p3[0].e):'2교시 뒤 자동')+'</b> · 3교시를 넣은 날은 그만큼 그날 인정시간이 늘어납니다.'
    : '지금은 기본형(132h)이라 3교시는 계획표에 참고로만 보이고 2호 반영에는 들어가지 않습니다. <b>확장형(176h)</b>으로 바꾸면 3교시까지 반영됩니다.')+'</p></section>';
  h+='<section class="grp"><h3>시간표 반영</h3><div class="fbn" id="pPrevLine" style="line-height:1.5">'+pPrevText()+'</div></section>';
  h+='<button class="reset" id="pClear">이 날짜 계획 지우기</button>';
  h+='<button class="reset offsw" id="pOffToggle">'+(v.off?'운영일로 되돌리기 (휴관일 빼기)':'이 날을 휴관일로 지정')+'</button>';
  var body=$('#pSheetBody');
  if(body) body.innerHTML=h;
  syncPSheet();
}

/* ── 반영 ── */
function pickPlanAct(n,lab){
  if(!pSheet) return;
  var a=dayActForEdit();
  if(n===2){
    var pv2=a.big2;
    if(lab==='자유입력'){ a.big2=''; }
    else{
      a.big2=lab;
      var cg2=actCatByName(lab);
      if(cg2&&(lab!==pv2||!a.cat2)) a.cat2=cg2;
    }
  }else{
    var pv=a.big;
    if(lab==='자유입력'){ a.big=''; }
    else{
      a.big=lab;
      var cg1=actCatByName(lab);
      if(cg1&&(lab!==pv||!a.cat)) a.cat=cg1;
    }
  }
}
function applyPlanNow(){
  if(!planDoc) return;
  var mem=membersOf(planGroup), vset=viewCodes();
  var codes=planDoc.codes.filter(function(c){ return mem.indexOf(c)>=0 && vset.indexOf(c)>=0; });
  var box=$('#pDone');
  if(!codes.length){
    if(box){
      box.hidden=false;
      box.innerHTML=mem.length
        ? '<b>적용할 이용자를 먼저 선택하세요</b>이용자 코드 칩을 하나 이상 켜야 반영됩니다.'
        : '<b>'+esc(groupNameOf(planGroup))+'에 등록된 이용자가 없습니다</b>그룹 관리에서 이용자를 먼저 등록하면 그 이용자의 2호 활동일지에 이 계획이 들어갑니다.';
    }
    return;
  }
  var g=generatePlan();
  var over=(planDoc.opt==='over');
  var wrote=0, kept=0;
  codes.forEach(function(code){
    lsSet(STORE+'svc.'+code+'.'+state.pym, planDoc.svc);
    g.days.forEach(function(it){
      var k=STORE+'day.'+code+'.'+state.pym+'.'+it.date;
      if(!over && lsGet(k)!=null){ kept++; return; }
      lsSet(k,JSON.stringify(it.day)); wrote++;
    });
  });
  planDoc.gen={wrote:wrote,kept:kept,codes:codes.slice(),over:over,group:planGroup};
  savePlan();
  pShowPrev[state.pym]=true;
  renderPlan();
  toast('✅ '+state.pym+' 활동일지에 '+wrote+'건 반영됨');
}
function gotoLog(){
  state.ym=state.pym;
  ssSet('ym',state.ym);
  state.lg=planGroup; ssSet('lg',state.lg);
  if(planDoc&&planDoc.codes.length && membersOf(planGroup).indexOf(planDoc.codes[0])>=0){ state.code=planDoc.codes[0]; ssSet('code',state.code); }
  state.mode='log'; ssSet('mode','log');
  renderAll();
  renderMode();
  try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){}
}
function shiftPlanMonth(n){
  var p=state.pym.split('-'), y=parseInt(p[0],10), m=parseInt(p[1],10);
  m+=n;
  if(m<1){ m=12; y--; }
  if(m>12){ m=1; y++; }
  state.pym=y+'-'+p2(m);
  ssSet('pym',state.pym);
  planDoc=readPlan(state.pym);
  pSheet=null; pFixOpen={};
  var sh=$('#psheet');
  if(sh){ sh.hidden=true; sh.classList.remove('open'); }
  document.body.style.overflow='';
  renderPlan();
  renderMast();
}

/* ══════════ 1호: 활동 등록 · 활동별 주차별 활동 ══════════
   활동      : wemily.v1.activities        = [{id,name}]                     (센터 공통 · 🌞🎒 함께)
   주차 계획 : wemily.v1.actweek.{YYYY-MM} = {활동ID:{주차:세부활동}}         (모드별 저장소)
   반영 기록 : wemily.v1.actlast.{YYYY-MM} = {활동ID:{slots,period,dows,at}}
   활동을 등록해 주차별 세부활동을 적으면 고른 교시·요일의 1호 주차별 계획에 그대로 채운다.
   채운 계획은 [계획표 생성 & 활동일지 반영]으로 2호 활동일지까지 이어진다. */
var ACTIVITIES_KEY=SHARED_ROOT+'activities';
var ACT_PRESET=['생활체육','미술활동','원예치료','외부체험'];
var ACT_LABELS=[];                    /* parseAct가 '큰활동'으로 읽는 등록 활동 이름 */
var actSel='', actDelAsk='', actPeriod=2, actDows={1:1,2:1,3:1,4:1,5:1};

function actNameOk(n){ return trimS(n).replace(/\s+/g,' ').slice(0,12); }
/* 저장값이 있으면 그대로(빈 목록도 그대로) 쓴다. 없을 때만 기본 프리셋을 보여 주고 저장은 하지 않는다. */
function getActs(){
  var raw=lsGet(ACTIVITIES_KEY);
  if(raw!==null&&raw!==undefined){
    try{
      var a=JSON.parse(raw);
      if(Array.isArray(a)){
        return a.filter(function(x){ return x&&typeof x==='object'&&x.id&&trimS(x.name); })
          .map(function(x){ return {id:String(x.id),name:trimS(x.name)}; });
      }
    }catch(e){}
  }
  return ACT_PRESET.map(function(n,i){ return {id:'A'+(i+1),name:n}; });
}
function refreshActLabels(){
  var out=[], seen={};
  getActs().forEach(function(a){
    var n=a.name;
    if(!n||BIG_MAP[n]||n==='자유입력'||seen[n]) return;
    seen[n]=1; out.push(n);
  });
  out.sort(function(a,b){ return b.length-a.length; });
  ACT_LABELS=out;
}
function saveActs(list){ lsSet(ACTIVITIES_KEY,JSON.stringify(list)); refreshActLabels(); }
function actById(id){
  if(!id) return null;
  var a=getActs();
  for(var i=0;i<a.length;i++){ if(a[i].id===id) return a[i]; }
  return null;
}
function nextActId(a){
  var mx=0;
  a.forEach(function(x){ var m=/^A(\d+)$/.exec(x.id); if(m) mx=Math.max(mx,parseInt(m[1],10)); });
  return 'A'+(mx+1);
}
function addAct(name){
  name=actNameOk(name);
  if(!name) return '';
  var a=getActs();
  for(var i=0;i<a.length;i++){ if(a[i].name===name) return a[i].id; }
  var id=nextActId(a);
  a.push({id:id,name:name});
  saveActs(a);
  return id;
}
function renameAct(id,name){
  name=actNameOk(name);
  if(!id||!name) return false;
  var a=getActs(), ok=false;
  a.forEach(function(x){ if(x.id===id&&x.name!==name){ x.name=name; ok=true; } });
  if(ok) saveActs(a);
  return ok;
}
function delAct(id){ saveActs(getActs().filter(function(x){ return x.id!==id; })); }
/* 등록 활동의 분류(내부·외부·협력) — 이름으로 짐작하고, 기본 활동은 원래 분류를 쓴다 */
function actCatByName(name){
  if(BIG_MAP[name]&&BIG_MAP[name].cat) return BIG_MAP[name].cat;
  var s=String(name||'');
  if(/외부|체험|나들이|탐방|산책|견학|맛집|소풍/.test(s)) return 'out';
  if(/치료|재활|심리|음악|미술|원예/.test(s)) return 'coop';
  return 'in';
}
function actPeriodName(p){ return p===3?'3교시':(p===1?'1교시':'2교시'); }
function actDowList(){ var a=[]; [1,2,3,4,5].forEach(function(d){ if(actDows[d]) a.push(WEEK[d]); }); return a; }

/* ── 활동별 주차 계획 — 달마다 따로 ── */
function actWeekKey(ym){ return STORE+'actweek.'+ym; }
function readActWeek(ym){
  var out={}, raw=lsGet(actWeekKey(ym));
  if(raw){
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object'&&!Array.isArray(o)){
        Object.keys(o).forEach(function(id){
          var w=o[id];
          if(!w||typeof w!=='object') return;
          var e={};
          Object.keys(w).forEach(function(k){
            var n=parseInt(k,10);
            if(n>0&&n<13&&typeof w[k]==='string') e[String(n)]=String(w[k]);
          });
          out[id]=e;
        });
      }
    }catch(e){}
  }
  return out;
}
function saveActWeek(ym,o){ lsSet(actWeekKey(ym),JSON.stringify(o)); }
function actWeeksOf(ym,id){
  var o=readActWeek(ym), w=o[id];
  return (w&&typeof w==='object')?w:{};
}
function setActWeekText(ym,id,w,txt){
  var o=readActWeek(ym);
  if(!o[id]) o[id]={};
  txt=String(txt==null?'':txt);
  if(trimS(txt)) o[id][String(w)]=txt; else delete o[id][String(w)];
  saveActWeek(ym,o);
}
function actFilledCount(ym,id){
  var w=actWeeksOf(ym,id), n=0;
  weeksOfMonth(ym).forEach(function(x){ if(trimS(w[String(x.n)])) n++; });
  return n;
}
/* ── 반영 기록 ── */
function actLastKey(ym){ return STORE+'actlast.'+ym; }
function readActLast(ym){
  var out={}, raw=lsGet(actLastKey(ym));
  if(raw){ try{ var o=JSON.parse(raw); if(o&&typeof o==='object'&&!Array.isArray(o)) out=o; }catch(e){} }
  return out;
}
function saveActLast(ym,id,rec){
  var o=readActLast(ym);
  o[id]=rec;
  lsSet(actLastKey(ym),JSON.stringify(o));
}
/* ── 주차별 계획에 채우기 — dry면 세기만 한다 ── */
function actCellRef(p,w,dow,create){
  if(!p.wk[String(w)]){ if(!create) return null; p.wk[String(w)]={}; }
  var c=p.wk[String(w)][String(dow)];
  if(!c||typeof c!=='object'){ if(!create) return null; c=p.wk[String(w)][String(dow)]={}; }
  return c;
}
function actApplyRun(id,weeks,dry){
  var a=actById(id), out={slots:0,same:0,skip1:0,weeks:0};
  if(!a||!planDoc||!weeks||!weeks.length) return out;
  var wk=actWeeksOf(state.pym,a.id), name=a.name, cat=actCatByName(name);
  var dows=[1,2,3,4,5].filter(function(d){ return actDows[d]; });
  if(!dows.length) return out;
  var p=planDoc, changed={};
  weeks.forEach(function(w){
    var txt=trimS(wk[String(w)]);
    if(!txt) return;
    dows.forEach(function(dow){
      if(actPeriod===1){
        /* 1교시는 요일 고정 틀의 활동명이 같을 때만 그 주의 세부활동으로 바뀐다 */
        var bd=bandOfDoc(p,dow), hit=false;
        for(var k=0;k<bd.p1.length;k++){
          var pa=parseAct(bd.bl[bd.p1[k]].t);
          if(staffIsAct(pa.big,pa.detail,name)){ hit=true; break; }
        }
        if(!hit){ out.skip1++; return; }
        var c1=actCellRef(p,w,dow,!dry);
        if(c1&&trimS(c1.d1)===txt&&trimS(c1.d1big)===name){ out.same++; return; }
        if(!dry&&c1){ c1.d1=txt; c1.d1big=name; }
      }else{
        var c=actCellRef(p,w,dow,!dry)||{};
        if(actPeriod===3){
          if(trimS(c.big2)===name&&trimS(c.detail2)===txt&&trimS(c.cat2||'')===cat){ out.same++; return; }
          if(!dry){ c.big2=name; c.detail2=txt; c.cat2=cat; }
        }else{
          if(trimS(c.big)===name&&trimS(c.detail)===txt&&trimS(c.cat||'')===cat){ out.same++; return; }
          if(!dry){ c.big=name; c.detail=txt; c.cat=cat; }
        }
      }
      out.slots++; changed[String(w)]=1;
    });
  });
  out.weeks=Object.keys(changed).length;
  return out;
}
function actPreviewText(id){
  var a=actById(id);
  if(!a) return '';
  var weeks=weeksOfMonth(state.pym).map(function(w){ return w.n; });
  var filled=0;
  weeks.forEach(function(w){ if(trimS(actWeeksOf(state.pym,id)[String(w)])) filled++; });
  if(!filled) return '주차별 세부활동을 먼저 적어 주세요.';
  if(!actDowList().length) return '<span class="no">반영할 요일을 하나 이상 골라 주세요.</span>';
  var r=actApplyRun(id,weeks,true);
  var g=groupNameOf(planGroup)||planGroup;
  var s='반영 예정 — <b>'+esc(g)+'</b> · <b>'+actPeriodName(actPeriod)+'</b> · '+esc(actDowList().join('·'))+'요일 · 총 <b>'+r.slots+'칸</b>';
  if(r.slots&&r.same) s+=' <span class="no">(이미 같은 칸 '+r.same+'개)</span>';
  if(!r.slots&&r.same) return '<span class="no">이미 같은 내용이 들어가 있습니다 — 바뀔 칸이 없습니다.</span>';
  if(!r.slots) s='<span class="no">'+esc(actPeriodName(actPeriod))+'에 넣을 칸이 없습니다 — 요일을 골랐는지 확인해 주세요.</span>';
  if(r.skip1) s+='<br><span class="no">1교시는 요일 고정 틀에 같은 활동이 있는 날만 바뀝니다 — 이번엔 '+r.skip1+'일을 건너뜁니다.</span>';
  return s;
}
function actRunWeeks(weeks){
  var a=actById(actSel);
  if(!a||!planDoc||!weeks||!weeks.length) return false;
  var r=actApplyRun(a.id,weeks,false);
  if(r.slots){
    planDoc.gen='';
    savePlan();
    saveActLast(state.pym,a.id,{slots:r.slots,weeks:r.weeks,period:actPeriod,
      dows:actDowList().join(''),at:Date.now()});
    pShowPrev[state.pym]=true;
    renderPlan();
    toast('✅ '+a.name+' · '+actPeriodName(actPeriod)+' '+r.slots+'칸을 1호 계획에 반영했습니다');
  }else{
    renderPlan();
    if(r.same) toast('이미 같은 내용이 들어가 있습니다');
    else if(r.skip1) toast('1교시 고정 틀에 '+a.name+'이(가) 있는 날이 없습니다');
    else toast('반영할 칸이 없습니다 — 요일을 골라 주세요');
  }
  return true;
}
function onActWeekInput(t){
  var w=parseInt(t.getAttribute('data-w'),10);
  if(!actSel||!(w>0)||!actById(actSel)) return;
  setActWeekText(state.pym,actSel,w,t.value);
  var row=t.parentNode;
  if(row&&row.classList) row.classList.toggle('full',!!trimS(t.value));
  var pv=$('#pActPv');
  if(pv) pv.innerHTML=actPreviewText(actSel);
  var dn=$('#pActDone');
  if(dn){ dn.hidden=true; dn.innerHTML=''; }
}
/* ── 1호 활동 카드 ── */
function renderPActChips(){
  var box=$('#pActList');
  if(!box) return;
  var list=getActs();
  if(!actSel||!actById(actSel)) actSel=list.length?list[0].id:'';
  var h='';
  list.forEach(function(a){
    var n=actFilledCount(state.pym,a.id);
    h+='<button class="stf'+(a.id===actSel?' on':'')+'" data-actsel="'+esc(a.id)+'">'+
      '<b>'+esc(a.name)+'</b><i>'+(n?(n+'주 입력'):'주차 미입력')+'</i></button>';
  });
  if(!list.length) h='<span class="gempty">아직 등록된 활동이 없습니다 — 활동 이름을 적고 ＋ 활동을 누르세요.</span>';
  box.innerHTML=h;
  var sub=$('#pActSub');
  if(sub) sub.textContent=state.pym+' · 활동 '+list.length+'개';
}
function renderPActEdit(){
  var box=$('#pActEdit');
  if(!box) return;
  var a=actById(actSel);
  if(!a){
    box.innerHTML='<p class="tiny" style="margin:6px 0 0">활동을 하나 등록하면 주차별 입력칸이 열립니다.</p>';
    return;
  }
  var ws=weeksOfMonth(state.pym), wk=actWeeksOf(state.pym,a.id), svc=planSvc();
  var h='<div class="sedit">';
  h+='<div class="sh">선택한 활동 <em>이름을 고치거나 지울 수 있습니다</em></div>';
  h+='<div class="seh"><input class="snm" id="pActRename" value="'+esc(a.name)+'" maxlength="12" aria-label="활동 이름 수정">'+
    '<button class="sdel'+(actDelAsk===a.id?' ask':'')+'" data-actdel="'+esc(a.id)+'">'+(actDelAsk===a.id?'한 번 더 누르면 삭제':'삭제')+'</button></div>';
  h+='<div class="sh">반영할 교시 <em>주차별 계획의 어느 칸에 넣을지</em></div><div class="sscope">';
  [1,2,3].forEach(function(pn){
    h+='<button class="scp'+(actPeriod===pn?' on':'')+'" data-actper="'+pn+'">'+actPeriodName(pn)+'</button>';
  });
  h+='</div>';
  if(actPeriod===3&&!applyThird(svc)) h+='<p class="actnote">지금은 '+(svc.short||'기본형')+'이라 3교시는 시간표에 참고로만 보이고 <b>2호 반영에는 들어가지 않습니다</b>.</p>';
  h+='<div class="sh">반영할 요일 <em>여러 개 고를 수 있습니다</em></div><div class="sscope">';
  [1,2,3,4,5].forEach(function(d){
    h+='<button class="scp'+(actDows[d]?' on':'')+'" data-actdow="'+d+'">'+WEEK[d]+'</button>';
  });
  h+='</div>';
  h+='<div class="sh">'+esc(a.name)+' <em>주차별 세부활동 · '+state.pym+'</em></div>';
  h+='<div class="awtable"><div class="awth"><span>주차</span><span>세부활동</span><span></span></div>';
  ws.forEach(function(w){
    var v=wk[String(w.n)]||'';
    var first=w.days[0]||'', last=w.days[w.days.length-1]||'';
    var rng='';
    if(first){
      rng=parseInt(first.slice(5,7),10)+'/'+parseInt(first.slice(8),10);
      if(last&&last!==first) rng+='–'+parseInt(last.slice(8),10);
    }
    h+='<div class="awtr'+(trimS(v)?' full':'')+'">'+
      '<span class="awk"><b>'+w.n+'주차</b><i>'+esc(rng)+'</i></span>'+
      '<input class="awin" data-w="'+w.n+'" value="'+esc(v)+'" maxlength="40" placeholder="세부활동 (예: 줄넘기)" aria-label="'+esc(a.name+' '+w.n+'주차 세부활동')+'">'+
      '<button class="awgo" data-actgo="'+w.n+'" aria-label="'+w.n+'주차 계획에 넣기">넣기</button></div>';
  });
  h+='</div>';
  h+='<div class="spv" id="pActPv">'+actPreviewText(a.id)+'</div>';
  h+='<button class="cta srun" id="pActRun">🚀 입력한 주차 활동을 '+esc(groupNameOf(planGroup)||planGroup)+' 1호 계획에 반영</button>';
  h+='</div>';
  box.innerHTML=h;
}
function renderPActDone(){
  var box=$('#pActDone');
  if(!box) return;
  var a=actById(actSel);
  if(!a){ box.hidden=true; box.innerHTML=''; return; }
  var r=readActLast(state.pym)[a.id];
  if(!r){ box.hidden=true; box.innerHTML=''; return; }
  box.hidden=false;
  if(r.slots){
    box.innerHTML='<b>✅ '+esc(a.name)+' · '+esc(actPeriodName(r.period||2))+(r.dows?' '+esc(r.dows)+'요일':'')+' · 총 '+r.slots+'칸 반영됨</b>'+
      '1호 주차별 계획에 채웠습니다. 2호 활동일지는 아래 <b>계획표 생성 &amp; 활동일지 반영</b>으로 다시 채워 주세요.';
  }else{
    box.innerHTML='<b>반영된 칸이 없습니다</b>'+esc(actPeriodName(r.period||2))+'에 넣을 칸이 없었습니다.';
  }
}
function renderPAct(){
  renderPActChips();
  renderPActEdit();
  renderPActDone();
}

/* ── 제공인력 명단(센터 공통) — 1호 담당 활동 입력은 없어졌고,
   ⚙️ 센터 초기 설정·8호 인력·보험·2호 참고에서 그대로 쓴다. ── */
var STAFF_KEY=STORE+'staff';

function getStaff(){
  var raw=lsGet(STAFF_KEY);
  if(!raw) return [];
  try{
    var a=JSON.parse(raw);
    if(!Array.isArray(a)) return [];
    return a.filter(function(s){ return s&&typeof s==='object'&&s.id; }).map(function(s){
      return {id:String(s.id),name:String(s.name||''),
        acts:(Array.isArray(s.acts)?s.acts:[]).filter(function(x){ return typeof x==='string'&&trimS(x); })};
    });
  }catch(e){ return []; }
}
function saveStaff(a){ lsSet(STAFF_KEY,JSON.stringify(a)); }
function staffById(id){
  if(!id) return null;
  var a=getStaff();
  for(var i=0;i<a.length;i++){ if(a[i].id===id) return a[i]; }
  return null;
}
function nextStaffId(a){
  var mx=0;
  a.forEach(function(s){ var m=/^S(\d+)$/.exec(s.id); if(m) mx=Math.max(mx,parseInt(m[1],10)); });
  return 'S'+(mx+1);
}
function addStaff(name){
  name=trimS(name);
  if(!name) return '';
  var a=getStaff();
  for(var i=0;i<a.length;i++){ if(a[i].name===name) return a[i].id; }
  var id=nextStaffId(a);
  a.push({id:id,name:name,acts:[]});
  saveStaff(a);
  return id;
}
function renameStaff(id,name){
  name=trimS(name);
  if(!id||!name) return;
  var a=getStaff();
  a.forEach(function(s){ if(s.id===id) s.name=name; });
  saveStaff(a);
}
function delStaffAt(id){
  saveStaff(getStaff().filter(function(s){ return s.id!==id; }));
}
/* 지난 선생님별 담당 계획 — 1호 입력 화면은 없어졌지만 저장값과 2호 '오늘 수업' 참고는 그대로 읽는다 */
function staffPlanKey(ym,sid){ return STORE+'staffplan.'+ym+'.'+sid; }
function readStaffPlan(ym,sid){
  var d={scope:'all',acts:{}}, raw=lsGet(staffPlanKey(ym,sid));
  if(raw){
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object'){
        if(o.scope==='all'||(o.scope&&groupById(o.scope))) d.scope=o.scope;
        if(o.acts&&typeof o.acts==='object'){
          Object.keys(o.acts).forEach(function(k){
            var w=o.acts[k];
            if(!w||typeof w!=='object') return;
            var o2={};
            Object.keys(w).forEach(function(k2){
              var n=parseInt(k2,10);
              if(n>0&&n<13&&typeof w[k2]==='string') o2[String(n)]=String(w[k2]);
            });
            d.acts[k]=o2;
          });
        }
        if(o.last&&typeof o.last==='object') d.last=o.last;
      }
    }catch(e){}
  }
  return d;
}
/* 활동 이름 맞추기 — "조리활동" ↔ "조리" */
function normAct(s){ return String(s==null?'':s).replace(/\s+/g,'').replace(/：/g,':'); }
function actKeyOf(s){ return normAct(s).replace(/활동$/,''); }
function staffIsAct(big,detail,label){
  var L=actKeyOf(label);
  if(!L) return false;
  var b=actKeyOf(big);
  if(b) return b===L;
  return actKeyOf(detail)===L;
}

/* ── 1호 이벤트 ── */
function onPlanClick(ev){
  var el;
  el=ev.target.closest('[data-mode]');
  if(el){ setMode(el.getAttribute('data-mode')); return true; }
  el=ev.target.closest('[data-gstep]');
  if(el){ planScrollToStep(el.getAttribute('data-gstep')); return true; }
  if(ev.target.closest('#pCfgBtn')){ ccOpen(); return true; }
  if(!planDoc||!planScopeOn()) return false;
  el=ev.target.closest('[data-pgroup]');
  if(el){ setPlanGroup(el.getAttribute('data-pgroup')); return true; }
  if(ev.target.closest('#pGroupToggle')){ toggleFold('gmanage'); return true; }
  if(ev.target.closest('#pGroupAdd')){
    var ng=addGroup();
    pGroupOpen=true;
    setPlanGroup(ng);
    renderPlan();
    try{
      var fe=$('#gname-'+ng);
      if(fe&&fe.focus){ fe.focus(); if(fe.select) fe.select(); }
    }catch(e){}
    return true;
  }
  el=ev.target.closest('[data-gdel]');
  if(el){
    var dg=el.getAttribute('data-gdel');
    if(delGroup(dg)){
      if(!groupById(planGroup)){
        planGroup=getGroups()[0].id; ssSet('pgid',planGroup);
        planDoc=readPlan(state.pym,planGroup);
      }
      renderPlan();
      refreshRosterUI();
    }
    return true;
  }
  el=ev.target.closest('[data-gaddcode]');
  if(el){
    var ag=el.getAttribute('data-gaddcode');
    var inp=$('#gcode-'+ag), vtsel=$('#gcodevt-'+ag);
    var cd=addMember(ag,inp?inp.value:'');
    if(cd && vtsel && vtsel.value) setVtype(cd,vtsel.value);
    if(inp) inp.value='';
    if(cd){
      reloadPlanDoc();
      if(ag===planGroup && planDoc.codes.indexOf(cd)<0) planDoc.codes.push(cd);
      savePlan();
    }
    renderPlan();
    refreshRosterUI();
    return true;
  }
  el=ev.target.closest('[data-grm],[data-grelease]');
  if(el){
    var gc=el.hasAttribute('data-grelease')?el.getAttribute('data-grelease'):(String(el.getAttribute('data-grm')).split('|')[1]||'');
    var wasIn=!!groupOfCode(gc);
    if(releaseMember(gc)){
      renderPlan();
      toast(wasIn?('🗑 '+gc+' 이용자를 해제했습니다 · 지난 기록은 그대로 남아 있어요'):('🗑 '+gc+' 을(를) 목록에서 지웠습니다'));
    }else{
      renderPlan();
      toast('해제하지 못했습니다 — 화면을 새로 고쳐 다시 시도해 주세요');
    }
    return true;
  }
  el=ev.target.closest('[data-grestore]');
  if(el){
    var rc=el.getAttribute('data-grestore');
    var rg=(lastReleased&&lastReleased.code===rc&&lastReleased.gid)?lastReleased.gid:getGroups()[0].id;
    if(addMember(rg,rc)){
      lastReleased=null;
      reloadPlanDoc();
      renderPlan();
      refreshRosterUI();
      toast('↩ '+rc+' 을(를) '+groupNameOf(rg)+'에 되돌렸습니다');
    }
    return true;
  }
  el=ev.target.closest('[data-gmove]');
  if(el){
    var pm=String(el.getAttribute('data-gmove')).split('|');
    var mv=addMember(pm[0],pm[1]);
    if(mv){ reloadPlanDoc(); if(pm[0]===planGroup && planDoc.codes.indexOf(mv)<0) planDoc.codes.push(mv); savePlan(); }
    renderPlan();
    refreshRosterUI();
    return true;
  }
  if(ev.target.closest('#pAll')){ planDoc.codes=membersOf(planGroup); syncPlanSvcFromUsers(); planEdited(); return true; }
  if(ev.target.closest('#pNone')){ planDoc.codes=[]; planEdited(); return true; }
  el=ev.target.closest('[data-pcode]');
  if(el){
    var c=el.getAttribute('data-pcode'), i=planDoc.codes.indexOf(c);
    if(i>=0) planDoc.codes.splice(i,1); else planDoc.codes.push(c);
    var order=membersOf(planGroup);
    planDoc.codes.sort(function(a,b){ return order.indexOf(a)-order.indexOf(b); });
    syncPlanSvcFromUsers();   /* 고른 이용자의 설정 유형으로 1호 서비스 유형을 맞춘다 */
    planEdited(); return true;
  }
  el=ev.target.closest('[data-psvc]');
  if(el){
    var s=el.getAttribute('data-psvc');
    if(SERVICES[s]&&planDoc.svc!==s){ planDoc.svc=s; planDoc.fixed={}; planDoc.slot={}; planEdited(); }
    return true;
  }
  el=ev.target.closest('[data-poff]');
  if(el){ toggleOff(el.getAttribute('data-poff')); return true; }
  el=ev.target.closest('[data-fedit]');
  if(el){ var fdow=parseInt(el.getAttribute('data-fedit'),10); pFixOpen[fdow]=!pFixOpen[fdow]; renderPFixed(); return true; }
  el=ev.target.closest('[data-pslot]');
  if(el){ planDoc.slot[parseInt(el.getAttribute('data-pslot'),10)]=parseInt(el.getAttribute('data-i'),10); planEdited(); return true; }
  el=ev.target.closest('[data-pdelb]');
  if(el){
    var dd=parseInt(el.getAttribute('data-pdelb'),10), di=parseInt(el.getAttribute('data-i'),10);
    var arr=touchFixed(dd);
    arr.splice(di,1);
    if(parseInt(planDoc.slot[dd],10)>=arr.length) planDoc.slot[dd]=0;
    planEdited(); return true;
  }
  el=ev.target.closest('[data-paddb]');
  if(el){
    var ad=parseInt(el.getAttribute('data-paddb'),10);
    var aa=touchFixed(ad), lb=aa[aa.length-1];
    var st0=lb?mins(lb.e):mins(planSvc().win[0]);
    aa.push({s:hmm(st0),e:hmm(Math.min(st0+60,23*60+59)),t:'',c:'in',o:''});
    planEdited(); return true;
  }
  el=ev.target.closest('[data-preset]');
  if(el){
    var pd=parseInt(el.getAttribute('data-preset'),10);
    delete planDoc.fixed[pd]; delete planDoc.slot[pd];
    planEdited(); return true;
  }
  el=ev.target.closest('[data-pfcat]');
  if(el){
    var cfg=parseInt(el.getAttribute('data-dow'),10), cfi=parseInt(el.getAttribute('data-i'),10);
    var cfa=touchFixed(cfg);
    if(cfa[cfi]) cfa[cfi].c=el.getAttribute('data-pfcat');
    planEdited(); return true;
  }
  el=ev.target.closest('[data-pw]');
  if(el){ openPSheet(parseInt(el.getAttribute('data-pw'),10),parseInt(el.getAttribute('data-pd'),10)); return true; }
  el=ev.target.closest('[data-pcal]');
  if(el){ openPSheetDate(el.getAttribute('data-pcal')); return true; }
  if(ev.target.closest('#pOffToggle')){
    if(!pSheet) return true;
    toggleOff(pSheet.date,1);
    renderPSheet();
    return true;
  }
  if(ev.target.closest('#pClose')||ev.target.closest('#pSheetDone')){ closePSheet(); return true; }
  el=ev.target.closest('[data-pact]');
  if(el){
    if(!pSheet) return true;
    pickPlanAct(1,el.getAttribute('data-pact'));
    planDoc.gen=''; savePlan();
    renderPSheet(); refreshPLight();
    return true;
  }
  el=ev.target.closest('[data-pact2]');
  if(el){
    if(!pSheet) return true;
    pickPlanAct(2,el.getAttribute('data-pact2'));
    planDoc.gen=''; savePlan();
    renderPSheet(); refreshPLight();
    return true;
  }
  el=ev.target.closest('[data-pcat]');
  if(el){
    if(!pSheet) return true;
    var a2=dayActForEdit();
    a2.cat=el.getAttribute('data-pcat');
    planDoc.gen=''; savePlan();
    renderPSheet(); refreshPLight();
    return true;
  }
  el=ev.target.closest('[data-pcat2]');
  if(el){
    if(!pSheet) return true;
    var a2b=dayActForEdit();
    a2b.cat2=el.getAttribute('data-pcat2');
    planDoc.gen=''; savePlan();
    renderPSheet(); refreshPLight();
    return true;
  }
  if(ev.target.closest('#pClear')){
    if(!pSheet) return true;
    var wv=planDoc.wk[String(pSheet.w)];
    if(wv) delete wv[String(pSheet.dow)];
    planDoc.gen=''; savePlan();
    renderPSheet(); refreshPLight();
    return true;
  }
  el=ev.target.closest('[data-popt]');
  if(el){ planDoc.opt=el.getAttribute('data-popt'); savePlan(); renderPlan(); return true; }
  if(ev.target.closest('#pPrevToggle')){
    var shown=(pShowPrev[state.pym]!==undefined)?pShowPrev[state.pym]:(!!(planDoc.gen&&planDoc.gen.codes&&planDoc.gen.codes.length));
    pShowPrev[state.pym]=!shown;
    renderPlan();
    if(!shown){ try{ var pc=$('#pPrevCard'); if(pc&&pc.scrollIntoView) pc.scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){} }
    return true;
  }
  if(ev.target.closest('[data-print]')){
    /* 미리보기만 연다 — 파일은 미리보기 안의 [이미지 저장]을 눌렀을 때만 저장한다 */
    openPoster();
    return true;
  }
  if(ev.target.closest('#posterClose')){ closePoster(); return true; }
  if(ev.target.closest('#posterSave')){ savePoster(); return true; }
  if(ev.target.closest('#posterPrint')){ printPoster(); return true; }
  if(ev.target.closest('#applyPlan')){ applyPlanNow(); return true; }
  if(ev.target.closest('#gotoLog')){ gotoLog(); return true; }
  /* 활동 등록 · 활동별 주차별 활동 */
  if(ev.target.closest('#pActAdd')){
    var anEl=$('#pActName'), anid=addAct(anEl?anEl.value:'');
    if(anEl) anEl.value='';
    if(anid){ actSel=anid; actDelAsk=''; renderPAct(); toast('🧩 '+(actById(anid)||{}).name+' 활동을 등록했습니다'); }
    else renderPAct();
    return true;
  }
  el=ev.target.closest('[data-actsel]');
  if(el){ actSel=el.getAttribute('data-actsel'); actDelAsk=''; renderPAct(); return true; }
  el=ev.target.closest('[data-actdel]');
  if(el){
    var adid=el.getAttribute('data-actdel');
    if(actDelAsk===adid){
      delAct(adid); actDelAsk='';
      var arest=getActs(); actSel=arest.length?arest[0].id:'';
      renderPAct();
      toast('활동을 목록에서 지웠습니다 · 적어 둔 주차 활동은 남아 있어요');
    }else{
      actDelAsk=adid;
      renderPAct();
    }
    return true;
  }
  el=ev.target.closest('[data-actper]');
  if(el){
    var apn=parseInt(el.getAttribute('data-actper'),10);
    if(apn>=1&&apn<=3){ actPeriod=apn; renderPAct(); }
    return true;
  }
  el=ev.target.closest('[data-actdow]');
  if(el){
    var adn=parseInt(el.getAttribute('data-actdow'),10);
    if(adn>=1&&adn<=5){ actDows[adn]=actDows[adn]?0:1; renderPAct(); }
    return true;
  }
  el=ev.target.closest('[data-actgo]');
  if(el){ actRunWeeks([parseInt(el.getAttribute('data-actgo'),10)]); return true; }
  if(ev.target.closest('#pActRun')){
    actRunWeeks(weeksOfMonth(state.pym).map(function(w){ return w.n; }));
    return true;
  }
  return false;
}
function onPlanInput(ev){
  var t=ev.target;
  if(!planDoc||!planScopeOn()) return false;
  if(!t||!t.classList) return false;
  if(t.classList.contains('awin')){ onActWeekInput(t); return true; }
  if(t.id==='pActRename'){ if(actSel&&renameAct(actSel,t.value)) renderPActChips(); return true; }
  if(t.id==='pActName') return true;
  if(t.classList.contains('gname')){
    var gid=t.getAttribute('data-gid');
    if(gid){ renameGroup(gid,t.value); renderPGroupChips(); }
    return true;
  }
  if(t.classList.contains('pdet')){
    if(pSheet){ var a=dayActForEdit(); a.detail=t.value; planDoc.gen=''; savePlanSoon(); syncPSheet(); refreshPLight(); }
    return true;
  }
  if(t.classList.contains('pdet2')){
    if(pSheet){ var a2=dayActForEdit(); a2.detail2=t.value; planDoc.gen=''; savePlanSoon(); syncPSheet(); refreshPLight(); }
    return true;
  }
  if(t.classList.contains('porg')){
    if(pSheet){ var b=dayActForEdit(); b.org=t.value; planDoc.gen=''; savePlanSoon(); syncPSheet(); }
    return true;
  }
  if(t.classList.contains('porg2')){
    if(pSheet){ var b2=dayActForEdit(); b2.org2=t.value; planDoc.gen=''; savePlanSoon(); syncPSheet(); }
    return true;
  }
  if(t.classList.contains('pbname')){
    var dow=parseInt(t.getAttribute('data-dow'),10), i=parseInt(t.getAttribute('data-i'),10);
    var arr=touchFixed(dow);
    if(arr[i]) arr[i].t=t.value;
    planDoc.gen=''; savePlanSoon();
    return true;
  }
  return false;
}
function onPlanChange(ev){
  var t=ev.target;
  if(!planDoc||!planScopeOn()) return false;
  if(!t||!t.classList) return false;
  var gp=t.getAttribute?t.getAttribute('data-gprovsel'):null;
  if(gp){ assignProv(gp,String(t.value||'')); renderPGroupsPanel(); refreshRosterUI(); return true; }
  var gv=t.getAttribute?t.getAttribute('data-gvtype'):null;
  if(gv){ setVtype(gv,String(t.value||'')); renderPGroupsPanel(); return true; }
  if(t.classList.contains('pfbt')){
    var dow=parseInt(t.getAttribute('data-dow'),10), i=parseInt(t.getAttribute('data-i'),10), f=t.getAttribute('data-f');
    var arr=touchFixed(dow);
    if(arr[i]&&t.value) arr[i][f]=t.value;
    planEdited();
    return true;
  }
  return false;
}
