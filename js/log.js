/* ═══════════════════════════════════════════════════════════════════════
   위밀리 활동일지 — log.js : 활동일지 (2호 · 오늘 할 일)
   · 원래 index.html 한 파일의 IIFE 안에 있던 코드를 그대로 옮겼다.
     함수·변수 이름을 하나도 바꾸지 않아 기존 동작이 그대로 유지된다.
   · 일지 화면 — 상단·게이지·달력·집계·특이사항·일지 시트·이벤트
   · 그룹 일괄 출석·송영 · 월간 전체 현황 · 빈 상태 안내
   · ⚡ 오늘 할 일(30초 모드)
   ═══════════════════════════════════════════════════════════════════════ */
'use strict';
/* ══════════ 화면: 상단 ══════════ */

function $(sel){return document.querySelector(sel);}

function renderMast(){
  var u=$('#mUnit');
  if(state.cat==='today'){
    var tdv=tdayOkDate(TDAY.date)?TDAY.date:tdayToday();
    var td=parseYMD(tdv);
    $('#mNum').textContent=String(td.getMonth()+1);
    $('#mYear').textContent=String(td.getFullYear());
    if(u) u.textContent='월';
    var tw=$('#mWho'); if(tw) tw.textContent=WEEK[td.getDay()]+'요일';
    return;
  }
  if(state.cat==='center'&&state.mode==='d10'){
    $('#mNum').textContent=String(d10Year());
    $('#mYear').textContent='';
    if(u) u.textContent='년';
    return;
  }
  if(u) u.textContent='월';
  var ym=(state.mode==='plan')?state.pym:state.ym;
  var p=ym.split('-');
  $('#mNum').textContent=String(parseInt(p[1],10));
  $('#mYear').textContent=p[0];
  var w=$('#mWho');
  if(w){
    if(state.mode==='plan') w.textContent=groupNameOf(planGroup)||'';
    else{
      /* 이용자 바로 옆에 바우처 유형·담당 제공인력을 붙여 누구 담당인지 한눈에 보이게 */
      var who=state.code;
      if(getVtype(state.code)) who+=' · '+vtypeShort(getVtype(state.code));
      if(provNameOf(state.code)) who+=' · '+provNameOf(state.code);
      w.textContent=who;
    }
  }
}

function renderControls(){
  var gs=getGroups();
  if(state.lg!=='all' && !groupById(state.lg)) state.lg='all';
  var gh='<button class="pill gchip'+(state.lg==='all'?' on':'')+'" data-loggroup="all">전체 <em>'+getCodes().length+'</em></button>';
  gs.forEach(function(g){
    gh+='<button class="pill gchip'+(state.lg===g.id?' on':'')+'" data-loggroup="'+esc(g.id)+'">'+esc(g.name)+' <em>'+g.members.length+'</em></button>';
  });
  var gl=$('#logGroups');
  if(gl) gl.innerHTML=gh;
  var grow=$('#logGroupRow');
  if(grow) grow.hidden=(gs.length<2);

  var vset=viewCodes();
  var codes=(state.lg==='all')?vset:membersOf(state.lg).filter(function(c){ return vset.indexOf(c)>=0; });
  var all=vset;
  if(all.indexOf(state.code)<0){
    state.code=all[0]||'U01';
    /* 필터 밖 이용자였다면 그룹도 화면에 맞춘다 */
    if(state.lg!=='all'&&codes.indexOf(state.code)<0) state.lg='all';
  }
  var multi=(gs.length>1);
  var html='';
  codes.forEach(function(c){
    var g=multi?groupOfCode(c):null;
    html+='<button class="pill'+(c===state.code?' on':'')+'" data-code="'+esc(c)+'">'+esc(c)+vtypeTag(c)+
      (g?'<i class="gmk">'+esc(g.name)+'</i>':'')+'</button>';
  });
  html+='<button class="pill add" id="addCode" aria-label="이용자 코드 추가">＋</button>';
  $('#codes').innerHTML=html;

  var sk=getSvcKey(), sv='';
  svcKeysToShow().forEach(function(k){
    var s=SERVICES[k];
    sv+='<button class="svc'+(sk===k?' on':'')+'" data-svc="'+k+'" title="'+esc(s.label)+'">'+
        '<b>'+esc(s.short)+'</b><i>'+s.target+'h</i></button>';
  });
  $('#svcs').innerHTML=sv;
  var shint=$('#svcHint');
  if(shint){
    var us=userSvcOf(state.code), stxt='';
    if(modeIsAfter()&&us&&us!=='after') stxt=esc(state.code)+' 설정은 '+esc(userSvcLabel(us))+' — 🎒 방과후활동 모드에서는 방과후(66h)로 계산합니다.';
    else if(modeIsAfter()) stxt='🎒 방과후활동 모드 — 이 화면의 기록은 방과후(66h) 기준입니다.';
    else if(us) stxt=esc(state.code)+' 설정: <b>'+esc(userSvcLabel(us))+' · 월 '+SERVICES[us].target+'시간</b> — ⚙️ 센터 초기 설정에서 이용자별로 바꿀 수 있습니다.';
    shint.innerHTML=stxt; shint.hidden=!stxt;
  }
  renderProvNames();
}

/* 입력칸 선택 목록 — 1호에서 등록한 선생님 이름 + 제공인력 명단(직접 입력도 된다) */
function renderProvNames(){
  var dl=$('#provNames');
  if(!dl) return false;
  var names=[];
  getProviders().forEach(function(p){ var n=trimS(p.name); if(n && names.indexOf(n)<0) names.push(n); });
  getStaff().forEach(function(s){ var n=trimS(s.name); if(n && names.indexOf(n)<0) names.push(n); });
  dl.innerHTML=names.map(function(n){ return '<option value="'+esc(n)+'"></option>'; }).join('');
  return names.length>0;
}

/* ══════════ 화면: 게이지 ══════════ */
function renderBoard(t){
  var svc=SERVICES[getSvcKey()];
  $('#svcName').textContent=svc.label;
  $('#targetTxt').textContent='월 '+svc.target+'시간';
  $('#gValTxt').textContent=t.ratio.toFixed(1);
  var arc=$('#gArc');
  arc.setAttribute('stroke-dasharray',Math.max(0,Math.min(100,t.ratio))+' 100');

  var gap=t.ratio-30;
  var cls=(gap>=0)?'ok':'no';
  var txt=(gap>=0)?'기준 30% 충족':'기준 30% 미달';
  $('#gBadge').innerHTML='<span class="tag '+cls+'">'+txt+'</span>'+
    '<span class="dv">'+(gap>=0?'+':'−')+Math.abs(gap).toFixed(1)+'%p</span>';

  $('#fIn').textContent=fH(t.i);
  $('#fOut').textContent=fH(t.o);
  $('#fCoop').textContent=fH(t.c);

  $('#bActV').textContent=fH(t.act)+'h';
  $('#bActT').textContent=svc.target+'h';
  $('#bAct').style.width=Math.max(0,Math.min(100,t.actRatio))+'%';

  $('#bTrV').textContent=fH(t.tr)+'h';
  $('#bTrT').textContent=fH(svc.tmax)+'h';
  $('#bTr').style.width=Math.max(0,Math.min(100,t.trRatio))+'%';
  $('#trWrap').className='bl'+(t.tr>svc.tmax?' warn':'');
}

/* ══════════ 화면: 달력 ══════════ */
function segBar(inf){
  var sum=inf.i+inf.o+inf.c;
  if(sum<=0) return '';
  return '<span class="bar">'+
    '<i style="width:'+(inf.i/sum*100)+'%;background:var(--c-in)"></i>'+
    '<i style="width:'+(inf.o/sum*100)+'%;background:var(--c-out)"></i>'+
    '<i style="width:'+(inf.c/sum*100)+'%;background:var(--c-coop)"></i>'+
    '</span>';
}

function renderCal(t){
  var p=state.ym.split('-');
  $('#calTitle').textContent=parseInt(p[1],10)+'월 활동';
  var svc=SERVICES[getSvcKey()];
  $('#calSub').textContent='운영 '+t.days+'일 · 결석 '+t.abs+'일';

  var dows='';
  WEEK.forEach(function(w,i){dows+='<span class="'+(i===0?'sun':'')+'">'+w+'</span>';});
  $('#dows').innerHTML=dows;

  var today=ymdOf(new Date());
  var ds=daysOfMonth(state.ym);
  var first=parseYMD(ds[0]).getDay();
  var html='';
  for(var i=0;i<first;i++) html+='<div class="pad"></div>';

  ds.forEach(function(date){
    var inf=dayInfo(date);
    var dow=parseYMD(date).getDay();
    var nn=parseInt(date.slice(8),10);
    var cls='day';
    if(dow===0) cls+=' sun';
    if(HOLIDAYS[date]) cls+=' hol';
    if(inf.absent) cls+=' abs';
    if(!inf.operated) cls+=' off';
    if(date===today) cls+=' today';
    var mark='';
    if(inf.absent) mark='<span class="mk">결</span>';
    else if(inf.d.st!=='normal') mark='<span class="mk m2">'+ST[inf.d.st].mark+'</span>';
    html+='<button class="'+cls+'" data-date="'+date+'" aria-label="'+nn+'일 '+WEEK[dow]+'요일 기록">'+
      '<span class="dn">'+nn+'</span>'+mark+segBar(inf)+
      '<span class="dh">'+(inf.tot>0?fH(inf.tot):'–')+'</span>'+
    '</button>';
  });
  $('#cal').innerHTML=html;
}

/* ══════════ 화면: 집계 ══════════ */
function renderSummary(t){
  var svc=SERVICES[getSvcKey()];
  $('#ratioV').textContent=t.ratio.toFixed(1)+'%';
  $('#ratioV').className='rv'+(t.ratio<30?' bad':'');

  var rows=[
    ['이용시간(계)',svc.target,null,''],
    ['자체 내부 프로그램',t.i,t.i/svc.target*100,''],
    ['자체 외부 프로그램',t.o,t.o/svc.target*100,''],
    ['협력기관 프로그램',t.c,t.c/svc.target*100,''],
    ['송영서비스 (최대 '+fH(svc.tmax)+'h)',t.tr,t.tr/svc.target*100,(t.tr>svc.tmax?'over':'')],
    ['총계',t.grand,t.grand/svc.target*100,'sum']
  ];
  var html='';
  rows.forEach(function(r){
    html+='<div class="srow '+r[3]+'">'+
      '<span class="sn">'+esc(r[0])+'</span>'+
      '<span class="sv">'+fH(r[1])+'h</span>'+
      '<span class="sp">'+(r[2]==null?'—':r[2].toFixed(1)+'%')+'</span>'+
    '</div>';
  });
  $('#sumRows').innerHTML=html;

  var dif=r1(svc.target-t.act);
  var cut='<b>계획시간 축소</b> · 총 계획 '+fH(t.act)+'h / 수급 '+svc.target+'h ('+
          (dif>0?'−'+fH(dif)+'h':'+'+fH(-dif)+'h')+')';
  var chips='';
  t.list.forEach(function(inf){
    if(inf.d.st==='normal') return;
    var nn=parseInt(inf.date.slice(5,7),10)+'/'+parseInt(inf.date.slice(8),10);
    chips+='<span class="cutchip">'+nn+' · '+ST[inf.d.st].label+(inf.d.st==='absent'&&inf.d.note?'('+esc(inf.d.note)+')':'')+'</span>';
  });
  if(t.tr>svc.tmax) chips+='<span class="cutchip" style="color:var(--danger)">송영 한도 초과 '+fH(t.tr-svc.tmax)+'h</span>';
  $('#cutNote').innerHTML=cut+(chips?'<div>'+chips+'</div>':'');
}

/* ══════════ 화면: 특이사항 ══════════ */
function renderNotes(t){
  var items=t.list.filter(function(inf){return inf.d.note && String(inf.d.note).trim();});
  if(!items.length){ $('#notesCard').hidden=true; return; }
  $('#notesCard').hidden=false;
  $('#notesCount').textContent=items.length+'일';
  var html='';
  items.forEach(function(inf){
    var nn=parseInt(inf.date.slice(5,7),10)+'/'+parseInt(inf.date.slice(8),10);
    html+='<div class="ni"><b>'+nn+'</b><span>'+esc(inf.d.note)+'</span></div>';
  });
  $('#notesList').innerHTML=html;
}

function renderAll(){
  var t=totals();
  renderMast();
  renderControls();
  renderBoard(t);
  renderCal(t);
  renderSummary(t);
  renderNotes(t);
  renderD13();
  renderLogEmpty();
  foldBadges();
  if(state.mode==='tr') renderTr();
  if(state.mode==='veh') renderVeh();
  if(state.mode==='eval') renderEval();
}

/* ══════════ 일지 시트 ══════════ */
function openSheet(date){
  sheetDate=date;
  lastOpened=date;
  var svc=SERVICES[getSvcKey()];
  var saved=readDay(date);
  var preset=predicate(date);
  sheetDay=saved||preset||blankDay(svc);
  syncBase();
  var sh=$('#sheet');
  if(!sh) return;
  sh.hidden=false;
  if(sh.setAttribute) sh.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  try{ renderSheet(); }catch(e){}
  try{
    if(typeof requestAnimationFrame==='function') requestAnimationFrame(function(){ try{ sh.classList.add('open'); }catch(e){} });
    else sh.classList.add('open');
  }catch(e){ try{ sh.classList.add('open'); }catch(e2){} }
  setTimeout(function(){ try{ if(sh&&!sh.hidden&&sheetDate) sh.classList.add('open'); }catch(e){} },260);
}
function closeSheet(){
  if(saveTimer){ clearTimeout(saveTimer); saveTimer=null; }
  saveNow();
  var sh=$('#sheet');
  sh.classList.remove('open');
  document.body.style.overflow='';
  var d=sheetDate; sheetDate=null; sheetDay=null;
  setTimeout(function(){ if(!sheetDate) { sh.hidden=true; sh.setAttribute('aria-hidden','true'); } },300);
  renderAll();
  if(d) flashSaved();
}
function saveNow(){
  if(!sheetDate||!sheetDay) return;
  writeDay(sheetDate,sheetDay);
}
/* 인정시간을 바꾸기 전 시간표를 기억해 두었다가, 바뀐 구간에 맞춰 다시 맞춘다 */
function syncBase(){
  if(!sheetDay) return;
  sheetBase=clone(sheetDay.b);
  sheetBaseWin={s:sheetDay.ws,e:sheetDay.we};
}
function applyWin(nWs,nWe){
  if(!sheetDay) return;
  var b=sheetBase||sheetDay.b;
  var w=sheetBaseWin||{s:sheetDay.ws,e:sheetDay.we};
  sheetDay.b=fitBlocks(b,w.s,w.e,nWs,nWe);
  sheetDay.ws=nWs; sheetDay.we=nWe;
}
function saveSoon(){
  if(saveTimer) clearTimeout(saveTimer);
  saveTimer=setTimeout(function(){ saveNow(); flashInline(); },450);
}
function flashSaved(){
  toast('✅ 저장됨');
}
function flashInline(){
  var el=document.querySelector('.saved');
  if(!el) return;
  el.classList.add('show');
  setTimeout(function(){ el.classList.remove('show'); },1100);
}

function stampClass(st){
  if(st==='absent') return 'd';
  if(st==='early'||st==='change'||st==='sub') return 'w';
  return '';
}

function renderSheet(){
  if(!sheetDate||!sheetDay) return;
  var d=sheetDay, svc=SERVICES[getSvcKey()], st=statsOf(d);
  var day=parseInt(sheetDate.slice(8),10), dow=parseYMD(sheetDate).getDay();
  $('#sheetTitle').textContent=parseInt(sheetDate.slice(5,7),10)+'월 '+day+'일';
  $('#sheetSub').textContent=WEEK[dow]+'요일'+(HOLIDAYS[sheetDate]?' · '+HOLIDAYS[sheetDate]:'');
  var stamp=$('#sheetStamp');
  stamp.textContent=ST[d.st].label;
  stamp.className='stamp '+stampClass(d.st);

  var h='';

  /* 상태 */
  h+='<section class="grp"><h3>진행 상태</h3><div class="states">';
  ST_ORDER.forEach(function(k){
    var cls='st'+(d.st===k?' on':'');
    if(k==='absent') cls+=' d';
    else if(k!=='normal') cls+=' w';
    h+='<button class="'+cls+'" data-st="'+k+'">'+ST[k].label+'</button>';
  });
  h+='</div>';
  if(d.st==='sub'){
    h+='<div class="sub-name"><span>대체인력</span><input id="subName" value="'+esc(d.nm)+'" placeholder="성명"></div>';
  }
  h+='</section>';

  /* 서비스제공인력 — 그날 실제로 활동한 사람을 직접 적는다.
     담당 제공인력 배정은 화면 필터용이라 여기에 자동으로 넣지 않는다(전자바우처 매칭 인력과 다를 수 있다).
     적지 않으면 활동일지·출력 서식에 빈칸으로 나간다. */
  var dpv=trimS(d.prov);
  h+='<section class="grp"><h3>서비스제공인력 <em>직접 입력 · 비우면 빈칸</em></h3>'+
     '<input id="dayProv" class="provIn" value="'+esc(dpv)+'" maxlength="24" list="provNames" '+
       'placeholder="그날 활동한 제공인력 이름" aria-label="이 날짜 서비스제공인력">'+
     (dpv?'<button type="button" class="provClr" id="provClear">지우기</button>':'')+
     providerChipsHTML(dpv)+
     '<p class="provH">서식에는 그날 직접 적은 이름만 들어갑니다(자동 반영 없음) · 담당 '+
       (provNameOf(state.code)?('배정 <b>'+esc(provNameOf(state.code))+'</b>'):'미배정')+'</p>'+
     '</section>';

  /* 결제 인정시간 */
  h+='<section class="grp"><h3>결제 인정시간</h3>'+
     '<div class="win">'+
       '<input type="time" id="winS" value="'+esc(d.ws)+'" aria-label="시작 시각">'+
       '<span class="tilde">–</span>'+
       '<input type="time" id="winE" value="'+esc(d.we)+'" aria-label="종료 시각">'+
       '<span class="wh" id="winH">'+fH(st.win)+'h</span>'+
     '</div><div class="quick" id="quick"></div>'+
     '<div class="stp" style="margin-top:8px;border-top:0">'+
       '<span class="stl" style="width:auto">인정시간</span>'+
       '<b class="stv" id="winStepper">'+fH(st.win)+'h</b>'+
       '<span class="stauto">'+esc(d.ws)+'–'+esc(d.we)+'</span>'+
       '<div class="stb"><button data-win="-1" aria-label="30분 줄이기">−</button>'+
       '<button data-win="1" aria-label="30분 늘리기">＋</button></div>'+
     '</div>'+
     '<p class="hint">시각을 바꾸면 아래 시간표 항목의 시작·종료도 새 구간에 맞춰 함께 바뀝니다(구간 밖으로 밀린 항목은 정리). 내부·외부·협력 시간은 바뀐 시간표로 다시 계산됩니다.</p>'+
     '</section>';

  /* 시간표 */
  h+='<section class="grp"><h3>시간표 <em>구간 안 활동만 집계</em></h3>';
  if(d.st==='absent'){
    h+='<p class="hint" style="margin:0 0 7px;color:var(--danger)">결석 — 이 날짜는 활동·송영 시간이 모두 집계에서 빠집니다.</p>';
  }
  if(!d.b.length){
    h+='<p class="hint" style="margin:0 0 7px">기본 시간표가 없는 날입니다. 활동을 추가해 기록하세요.</p>';
  }
  actMode={};
  d.b.forEach(function(b,i){
    h+=blockRow(b,i,st);
  });
  h+='<button class="addb" id="addBlock">＋ 활동 추가</button>';
  h+='<p class="hint">큰 활동을 누르면 기본 분류(내부·외부·협력)가 함께 맞춰지고, 아래 칸에 세부활동을 적으면 <b>큰활동: 세부활동</b>으로 저장됩니다. 분류·협력기관은 활동마다 직접 바꿀 수 있습니다.</p>';
  h+='</section>';

  /* 세부 조정 */
  h+='<section class="grp"><h3>세부 시간 조정</h3>';
  h+=stepRow('in','내부',st.bi,d.adj.in);
  h+=stepRow('out','외부',st.bo,d.adj.out);
  h+=stepRow('coop','협력',st.bc,d.adj.coop);
  var orgs=[];
  d.b.forEach(function(b){ if(b.c==='coop'&&b.o&&orgs.indexOf(b.o)<0) orgs.push(b.o); });
  h+='<div class="stp"><span class="stl">기관</span><input class="org" id="orgAll" style="margin:0;flex:1" value="'+esc(orgs[0]||'')+'" placeholder="협력기관명"></div>';
  h+='<div class="tr">';
  [['round','왕복','1h'],['am','등교만','0.5h'],['pm','하교만','0.5h'],['one','편도','0.5h'],['none','없음','0h']].forEach(function(x){
    h+='<button class="'+(d.tr===x[0]?'on':'')+'" data-tr="'+x[0]+'">'+x[1]+'<em>'+x[2]+'</em></button>';
  });
  h+='</div>';
  h+='<p class="hint">± 는 시간표와 별도로 더하거나 빼는 조정값입니다(자동 계산은 그대로 유지). 송영은 왕복 1h · 등교만/하교만/편도 0.5h로 잡히고, 3호 송영현황과 4호 차량일지가 이 값을 그대로 씁니다(3호는 등교만을 오전 편도, 하교만을 오후 편도로 따로 세고, 4호는 등원·하원으로 나눕니다).</p>';
  h+='</section>';

  /* 기타사항 */
  h+='<section class="grp"><h3>기타사항</h3>'+
     '<textarea id="note" placeholder="예: 복통 호소로 14:30 귀가 / 우천으로 계획 변경 / 제공인력 연가로 대체인력 투입">'+esc(d.note)+'</textarea>'+
     '</section>';

  h+='<button class="reset" id="resetDay">이 날짜를 프리셋으로 되돌리기</button>';
  h+='<span class="saved" id="savedTip">저장됨</span>';

  var body=$('#sheetBody');
  var keep=body?body.scrollTop:0;
  if(body) body.innerHTML=h;
  renderQuick();
  renderSheetTot();
  if(body) body.scrollTop=keep;
}

function blockRow(b,i,st){
  var hh=(st.blocks[i]&&st.blocks[i].h)||0;
  var raw=(st.blocks[i]&&st.blocks[i].raw)||0;
  var part=(hh>0&&hh<raw-0.001);
  var pa=parseAct(b.t);
  actMode[i]=pa.big;
  var sel=pa.big || (trimS(b.t)!==''?'자유입력':'');
  var chips='';
  BIG_ACTS.forEach(function(a){
    chips+='<button class="ach'+(sel===a.label?' on':'')+'" data-act="'+esc(a.label)+'" data-i="'+i+'">'+esc(a.label)+'</button>';
  });
  var row='<div class="brow'+(st.absent?' dim':'')+'">'+
    '<div class="bline">'+
      '<input type="time" class="btm" data-i="'+i+'" data-f="s" value="'+esc(b.s)+'" aria-label="시작">'+
      '<span class="tilde">–</span>'+
      '<input type="time" class="btm" data-i="'+i+'" data-f="e" value="'+esc(b.e)+'" aria-label="종료">'+
      '<span class="bh'+(part?' part':'')+'" id="bh'+i+'">'+fH(hh)+'h</span>'+
      '<button class="del" data-del="'+i+'" aria-label="삭제">✕</button>'+
    '</div>'+
    '<div class="acts" role="group" aria-label="큰 활동">'+chips+'</div>'+
    '<input class="bl actd" data-i="'+i+'" value="'+esc(pa.detail)+'" placeholder="세부활동 입력 (예: 무럭무럭농장, 컵케잌만들기)" aria-label="세부활동">'+
    '<div class="bcat">'+
      '<button data-cat="in" data-i="'+i+'" class="'+(b.c==='in'?'on':'')+'">내부</button>'+
      '<button data-cat="out" data-i="'+i+'" class="'+(b.c==='out'?'on':'')+'">외부</button>'+
      '<button data-cat="coop" data-i="'+i+'" class="'+(b.c==='coop'?'on':'')+'">협력</button>'+
      (b.c==='coop'?'<input class="org" data-i="'+i+'" value="'+esc(b.o)+'" placeholder="협력기관">':'')+
    '</div>'+
  '</div>';
  return row;
}

function stepRow(k,label,auto,delta){
  delta=Number(delta)||0;
  var val=r1(Math.max(0,auto+delta));
  var dl='';
  if(delta!==0) dl='<em class="std">'+(delta>0?'+':'−')+fH(Math.abs(delta))+'</em>';
  return '<div class="stp">'+
    '<span class="stl">'+label+'</span>'+
    '<b class="stv">'+fH(val)+'h</b>'+dl+
    '<span class="stauto">자동 '+fH(auto)+'h</span>'+
    '<div class="stb"><button data-dec="'+k+'" aria-label="'+label+' 줄이기">−</button>'+
    '<button data-inc="'+k+'" aria-label="'+label+' 늘리기">＋</button></div>'+
  '</div>';
}

function renderQuick(){
  var svc=SERVICES[getSvcKey()], list;
  if(svc.plan==='after'){
    list=[['13:00','16:00','정규'],['14:00','16:00','늦은 시작'],['13:00','15:00','짧은 날'],['13:00','18:00','연장']];
  }else{
    list=[['09:30','15:00','정규'],['09:30','14:30','조기하원'],['10:00','15:00','지각'],['09:30','16:00','연장']];
  }
  var html='';
  list.forEach(function(x){
    var hrs=(mins(x[1])-mins(x[0]))/60;
    var on=(sheetDay&&sheetDay.ws===x[0]&&sheetDay.we===x[1])?' on':'';
    html+='<button class="q'+on+'" data-ws="'+x[0]+'" data-we="'+x[1]+'">'+x[0]+'–'+x[1]+'<em>'+fH(hrs)+'h</em></button>';
  });
  $('#quick').innerHTML=html;
}

function renderSheetTot(){
  if(!sheetDay) return;
  var st=statsOf(sheetDay);
  $('#sheetTot').innerHTML=
    '<span>내부 <b>'+fH(st.i)+'</b></span>'+
    '<span>외부 <b>'+fH(st.o)+'</b></span>'+
    '<span>협력 <b>'+fH(st.c)+'</b></span>'+
    '<span>송영 <b>'+fH(st.tr)+'</b></span>'+
    '<span class="tot">계 '+fH(r1(st.tot+st.tr))+'h</span>';
}

/* ══════════ 이벤트 ══════════ */
function shiftMonth(n){
  if(state.cat==='today') return;
  var p=state.ym.split('-'), y=parseInt(p[0],10), m=parseInt(p[1],10);
  m+=n;
  if(m<1){m=12;y--;}
  if(m>12){m=1;y++;}
  state.ym=y+'-'+p2(m);
  ssSet('ym',state.ym);
  if(sheetDate){ sheetDate=null; sheetDay=null; $('#sheet').hidden=true; $('#sheet').classList.remove('open'); document.body.style.overflow=''; }
  if(state.cat==='center'){ if(state.mode==='mon7') renderMon7(); else if(state.mode==='docs8') renderD8(); else if(state.mode==='docs9') renderDoc9(); else if(state.mode==='d10') renderD10(); else renderCenter(); }
  else{ renderAll(); }
  window.scrollTo({top:0,behavior:'smooth'});
}

document.addEventListener('click',function(ev){
  var el;

  if(onNavClick(ev)) return;
  if(onCCClick(ev)) return;
  if(onPlanClick(ev)) return;
  if(onTrClick(ev)) return;
  if(onVehClick(ev)) return;
  if(onEvalClick(ev)) return;
  if(onD13Click(ev)) return;
  if(onExpClick(ev)) return;
  if(onMon7Click(ev)) return;
  if(onD8Click(ev)) return;
  if(onDoc9Click(ev)) return;
  if(onD10Click(ev)) return;
  if(onTdayClick(ev)) return;
  if(onUxClick(ev)) return;

  el=ev.target.closest('[data-loggroup]');
  if(el){
    state.lg=el.getAttribute('data-loggroup'); ssSet('lg',state.lg);
    if(state.lg!=='all'){
      var lmem=membersOf(state.lg);
      if(lmem.indexOf(state.code)<0 && lmem.length) state.code=lmem[0];
    }
    ssSet('code',state.code);
    renderAll(); return;
  }

  el=ev.target.closest('[data-code]');
  if(el){ state.code=el.getAttribute('data-code'); ssSet('code',state.code); renderAll(); return; }

  if(ev.target.closest('#addCode')){ addCode(); return; }

  el=ev.target.closest('[data-svc]');
  if(el){
    var nsk=String(el.getAttribute('data-svc')||'');
    if(SERVICES[nsk]){
      lsSet(svcKey(),nsk);
      /* 2호에서 고른 유형을 그 이용자의 설정으로도 남긴다 — 1호·3~10호가 같은 값을 본다 */
      setUserSvc(state.code,nsk);
    }
    if(sheetDate){ sheetDate=null; sheetDay=null; $('#sheet').hidden=true; $('#sheet').classList.remove('open'); document.body.style.overflow=''; }
    renderAll();
    return;
  }

  if(ev.target.closest('#prevM')){ if(state.cat==='today'){ tdayShift(-1); return; } if(state.mode==='plan') shiftPlanMonth(-1); else shiftMonth(-1); return; }
  if(ev.target.closest('#nextM')){ if(state.cat==='today'){ tdayShift(1); return; } if(state.mode==='plan') shiftPlanMonth(1); else shiftMonth(1); return; }

  el=ev.target.closest('[data-date]');
  if(el){ openSheet(el.getAttribute('data-date')); return; }

  if(ev.target.closest('#closeBtn')||ev.target.closest('#doneBtn')){ closeSheet(); return; }

  /* ─ 시트 ─ */
  if(!sheetDate||!sheetDay) return;

  el=ev.target.closest('[data-st]');
  if(el){
    var k=el.getAttribute('data-st');
    sheetDay.st=k;
    if(k==='absent'){ sheetDay.tr='none'; }
    else if(sheetDay.tr==='none'){ sheetDay.tr=SERVICES[getSvcKey()].tr; }
    saveNow(); renderSheet(); flashInline(); return;
  }

  el=ev.target.closest('[data-win]');
  if(el){
    var dir=parseInt(el.getAttribute('data-win'),10);
    var nwe=mins(sheetDay.we)+dir*30;
    var lo=mins(sheetDay.ws)+30, hi=23*60;
    if(nwe<lo) nwe=lo;
    if(nwe>hi) nwe=hi;
    var nWS=p2(Math.floor(nwe/60))+':'+p2(nwe%60);
    applyWin(sheetDay.ws,nWS);
    saveNow(); renderSheet(); flashInline(); return;
  }

  el=ev.target.closest('[data-ws]');
  if(el){
    var qws=el.getAttribute('data-ws'), qwe=el.getAttribute('data-we');
    applyWin(qws,qwe);
    saveNow(); renderSheet(); flashInline(); return;
  }

  el=ev.target.closest('[data-act]');
  if(el){
    var ai=parseInt(el.getAttribute('data-i'),10);
    var lab=el.getAttribute('data-act');
    var bb=sheetDay.b[ai];
    if(bb){
      var pa=parseAct(bb.t);
      bb.t=joinAct(lab,pa.detail);
      actMode[ai]=(lab==='자유입력')?'':lab;
      if(lab!=='자유입력' && BIG_MAP[lab].cat && lab!==pa.big){ bb.c=BIG_MAP[lab].cat; }
      syncBase();
      saveNow(); renderSheet(); flashInline();
    }
    return;
  }

  el=ev.target.closest('[data-cat]');
  if(el){
    var i=parseInt(el.getAttribute('data-i'),10);
    if(sheetDay.b[i]){ sheetDay.b[i].c=el.getAttribute('data-cat'); }
    syncBase();
    saveNow(); renderSheet(); flashInline(); return;
  }

  el=ev.target.closest('[data-del]');
  if(el){
    var di=parseInt(el.getAttribute('data-del'),10);
    sheetDay.b.splice(di,1);
    syncBase();
    saveNow(); renderSheet(); flashInline(); return;
  }

  if(ev.target.closest('#addBlock')){
    var last=sheetDay.b[sheetDay.b.length-1];
    var s=last?last.e:(sheetDay.we||'15:00');
    var e=mins(s)+60;
    var eh=Math.floor(e/60), em=e%60;
    sheetDay.b.push({s:s,e:p2(eh)+':'+p2(em),t:'',c:'in',o:''});
    syncBase();
    saveNow(); renderSheet();
    var body=$('#sheetBody');
    if(body) body.scrollTop=body.scrollHeight;
    return;
  }

  el=ev.target.closest('[data-inc]');
  if(el){
    var ik=el.getAttribute('data-inc');
    sheetDay.adj[ik]=r1((Number(sheetDay.adj[ik])||0)+0.5);
    saveNow(); renderSheet(); flashInline(); return;
  }
  el=ev.target.closest('[data-dec]');
  if(el){
    var dk=el.getAttribute('data-dec');
    sheetDay.adj[dk]=r1((Number(sheetDay.adj[dk])||0)-0.5);
    saveNow(); renderSheet(); flashInline(); return;
  }

  el=ev.target.closest('[data-tr]');
  if(el){
    sheetDay.tr=el.getAttribute('data-tr');
    saveNow(); renderSheet(); flashInline(); return;
  }

  el=ev.target.closest('[data-provpick]');
  if(el){
    sheetDay.prov=String(el.getAttribute('data-provpick')||'').slice(0,24);
    saveNow(); renderSheet(); flashInline(); return;
  }

  if(ev.target.closest('#provClear')){
    if(sheetDay){
      delete sheetDay.prov;
      saveNow(); renderSheet(); flashInline();
    }
    return;
  }

  if(ev.target.closest('#resetDay')){
    lsDel(dayKey(sheetDate));
    var sv=readDay(sheetDate)||predicate(sheetDate)||blankDay(SERVICES[getSvcKey()]);
    sheetDay=sv;
    syncBase();
    renderSheet(); flashInline(); return;
  }
});

document.addEventListener('input',function(ev){
  if(onTdayInput(ev)) return;
  if(onCCInput(ev)) return;
  if(onExpInput(ev)) return;
  if(onMon7Input(ev)) return;
  if(onD8Input(ev)) return;
  if(onDoc9Input(ev)) return;
  if(onD10Change(ev)) return;
  if(onTrInput(ev)) return;
  if(onVehInput(ev)) return;
  if(onPlanInput(ev)) return;
  if(onEvalInput(ev)) return;
  if(onD13Input(ev)) return;
  if(!sheetDate||!sheetDay) return;
  var t=ev.target;

  if(t.classList&&t.classList.contains('bl')){
    var i=parseInt(t.getAttribute('data-i'),10);
    var bb=sheetDay.b[i];
    if(bb){
      var mode=(actMode[i]!==undefined)?actMode[i]:parseAct(bb.t).big;
      actMode[i]=mode;
      bb.t=joinAct(mode,t.value);
      syncBase(); saveSoon();
    }
    return;
  }
  if(t.classList&&t.classList.contains('org')&&t.getAttribute('data-i')!=null){
    var oi=parseInt(t.getAttribute('data-i'),10);
    if(sheetDay.b[oi]){ sheetDay.b[oi].o=t.value; syncBase(); saveSoon(); }
    return;
  }
  if(t.id==='orgAll'){
    (sheetDay.b||[]).forEach(function(b){ if(b.c==='coop') b.o=t.value; });
    syncBase(); saveSoon(); return;
  }
  if(t.id==='subName'){ sheetDay.nm=t.value; saveSoon(); return; }
  if(t.id==='dayProv'){
    if(trimS(t.value)) sheetDay.prov=String(t.value).slice(0,24);
    else delete sheetDay.prov;
    saveSoon(); return;
  }
  if(t.id==='note'){ sheetDay.note=t.value; saveSoon(); return; }
});

document.addEventListener('change',function(ev){
  var vp0=ev&&ev.target;
  if(vp0&&String(vp0.id||'')==='viewProvSel'){ setViewProv(String(vp0.value||'')); return; }
  if(onTdayChange(ev)) return;
  if(onCCChange(ev)) return;
  if(onExpChange(ev)) return;
  if(onMon7Change(ev)) return;
  if(onD8Change(ev)) return;
  if(onDoc9Change(ev)) return;
  if(onD10Change(ev)) return;
  if(onPlanChange(ev)) return;
  if(onEvalChange(ev)) return;
  var bt=ev.target;
  if(bt&&bt.id==='bulkDate'){
    var bv=String(bt.value||'');
    if(/^\d{4}-\d{2}-\d{2}$/.test(bv)&&bv.slice(0,7)===state.ym){
      BULK.date=bv;
      buildBulkRows(); renderBulk();
    }else{
      var bd=$('#bulkDate'); if(bd) bd.value=BULK.date;
    }
    return;
  }
  if(!sheetDate||!sheetDay) return;
  var t=ev.target;
  if(t.classList&&t.classList.contains('btm')){
    var i=parseInt(t.getAttribute('data-i'),10);
    var f=t.getAttribute('data-f');
    if(sheetDay.b[i]){
      if(t.value){ sheetDay.b[i][f]=t.value; }
    }
    syncBase();
    saveNow(); renderSheet(); flashInline(); return;
  }
  if(t.id==='winS'||t.id==='winE'){
    if(t.value){
      var nWs=(t.id==='winS')?t.value:sheetDay.ws;
      var nWe=(t.id==='winE')?t.value:sheetDay.we;
      if(mins(nWe)<mins(nWs)) nWe=nWs;
      applyWin(nWs,nWe);
    }
    saveNow(); renderSheet(); flashInline(); return;
  }
});

/* ══════════ 2호: 그룹 일괄 출석·송영 ══════════ */
var BULK={open:false,date:'',scope:'group',rows:[]};
var BULK_ST=[['normal','출석'],['absent','결석'],['early','지각·조퇴']];
var BULK_TR=[['round','왕복'],['am','오전'],['pm','오후'],['none','미이용']];

function bulkDateDefault(){
  if(sheetDate) return sheetDate;
  if(lastOpened&&lastOpened.slice(0,7)===state.ym) return lastOpened;
  var ds=daysOfMonth(state.ym), i, dow;
  var d=new Date(), today=ymdOf(d);
  if(today.slice(0,7)===state.ym){
    dow=d.getDay();
    if(dow===6) d.setDate(d.getDate()-1);
    else if(dow===0) d.setDate(d.getDate()-2);
    var t2=ymdOf(d);
    if(t2.slice(0,7)===state.ym) return t2;
  }
  for(i=0;i<ds.length;i++){
    dow=parseYMD(ds[i]).getDay();
    if(dow!==0&&dow!==6) return ds[i];
  }
  return ds[0];
}
function bulkCodes(){
  if(BULK.scope!=='all'){
    var g=groupOfCode(state.code);
    if(g&&g.members.length) return g.members.slice();
  }
  return getCodes();
}
function buildBulkRows(){
  BULK.rows=[];
  bulkCodes().forEach(function(code){
    var svc=SERVICES[svcOf(code,state.ym)];
    var raw=lsGet(STORE+'day.'+code+'.'+state.ym+'.'+BULK.date);
    var saved=null;
    if(raw){
      try{ var o=JSON.parse(raw); if(o&&typeof o==='object') saved=normalizeDay(o,svc); }catch(e){}
    }
    var preset=saved?null:predicateFor(BULK.date,svc,code);
    var d=saved||preset;
    BULK.rows.push({
      code:code,
      st:d?d.st:'normal',
      tr:d?d.tr:svc.tr,
      old:!!saved,
      hol:!!(HOLIDAYS[BULK.date])
    });
  });
  return BULK.rows;
}
function openBulk(date){
  BULK.date=date||bulkDateDefault();
  BULK.scope=(groupOfCode(state.code)&&groupOfCode(state.code).members.length)?'group':'all';
  BULK.open=true;
  buildBulkRows();
  var m=$('#bulkModal');
  if(m){ m.hidden=false; m.setAttribute('aria-hidden','false'); }
  document.body.style.overflow='hidden';
  renderBulk();
  return true;
}
function closeBulk(){
  BULK.open=false;
  var m=$('#bulkModal');
  if(m){ m.hidden=true; m.setAttribute('aria-hidden','true'); }
  document.body.style.overflow='';
  return true;
}
function bulkDateLabel(){
  var d=parseYMD(BULK.date);
  return parseInt(BULK.date.slice(5,7),10)+'월 '+parseInt(BULK.date.slice(8),10)+'일 '+WEEK[d.getDay()]+'요일'+
    (HOLIDAYS[BULK.date]?' · '+HOLIDAYS[BULK.date]:'');
}
function renderBulk(){
  if(!BULK.open) return;
  var dt=$('#bulkDate');
  if(dt){
    dt.value=BULK.date;
    var ds=daysOfMonth(state.ym);
    dt.setAttribute('min',ds[0]);
    dt.setAttribute('max',ds[ds.length-1]);
  }
  var lb=$('#bulkDateLbl'); if(lb) lb.textContent=bulkDateLabel()+' · '+BULK.rows.length+'명';
  var sg=$('#bkScopeGroup'), sa=$('#bkScopeAll');
  if(sg){ if(BULK.scope==='group') sg.classList.add('on'); else sg.classList.remove('on'); }
  if(sa){ if(BULK.scope==='all') sa.classList.add('on'); else sa.classList.remove('on'); }
  var nAbs=0, nTr=0;
  var h='';
  BULK.rows.forEach(function(r,i){
    if(r.st==='absent') nAbs++; else if(r.tr!=='none') nTr++;
    var g=groupOfCode(r.code);
    h+='<div class="bkrow'+(r.st==='absent'?' abs':'')+'" data-bkrow="'+esc(r.code)+'">'+
      '<div class="bkh"><b>'+esc(r.code)+'</b><i>'+esc(g?g.name:'미배정')+'</i>'+
        '<em'+(r.old?' class="old"':'')+'>'+(r.old?'저장된 기록':'새 기록 · 기본값')+'</em></div>'+
      '<div class="bkseg"><span class="lbl2">출결</span>';
    BULK_ST.forEach(function(x){
      h+='<button data-bkst="'+x[0]+'" data-bki="'+i+'" class="'+(r.st===x[0]?'on':'')+'" aria-pressed="'+(r.st===x[0])+'">'+x[1]+'</button>';
    });
    h+='</div><div class="bkseg"><span class="lbl2">송영</span>';
    BULK_TR.forEach(function(x){
      var dis=(r.st==='absent')&&x[0]!=='none';
      h+='<button data-bktr="'+x[0]+'" data-bki="'+i+'" class="'+(r.tr===x[0]?'on':'')+'"'+(dis?' disabled':'')+
        ' aria-pressed="'+(r.tr===x[0])+'">'+x[1]+'</button>';
    });
    h+='</div></div>';
  });
  var box=$('#bulkRows');
  if(box) box.innerHTML=h;
  var tl=$('#bulkTitle');
  if(tl) tl.textContent='그룹 일괄 출석·송영 · '+BULK.rows.length+'명';
  return {rows:BULK.rows.length,absent:nAbs,transport:nTr};
}
function bulkSet(i,field,val){
  var r=BULK.rows[i];
  if(!r) return false;
  if(field==='st'){
    r.st=val;
    if(val==='absent') r.tr='none';
    else if(r.tr==='none') r.tr=SERVICES[svcOf(r.code,state.ym)].tr;
  }else if(field==='tr'){
    if(r.st==='absent') return false;
    r.tr=val;
  }
  renderBulk();
  return true;
}
function bulkAll(){
  BULK.rows.forEach(function(r){
    r.st='normal';
    r.tr=HOLIDAYS[BULK.date]?'none':SERVICES[svcOf(r.code,state.ym)].tr;
  });
  renderBulk();
  return BULK.rows.length;
}
function bulkSave(){
  if(!BULK.rows.length) return 0;
  var date=BULK.date, n=0;
  BULK.rows.forEach(function(r){
    var svc=SERVICES[svcOf(r.code,state.ym)];
    var raw=lsGet(STORE+'day.'+r.code+'.'+state.ym+'.'+date);
    var d=null;
    if(raw){
      try{ var o=JSON.parse(raw); if(o&&typeof o==='object') d=normalizeDay(o,svc); }catch(e){}
    }
    if(!d) d=predicateFor(date,svc,r.code)||blankDay(svc);
    d.st=r.st;
    d.tr=(r.st==='absent')?'none':r.tr;
    lsSet(STORE+'day.'+r.code+'.'+state.ym+'.'+date,JSON.stringify(d));
    n++;
  });
  closeBulk();
  renderAll();
  toast('✅ '+n+'명 출석·송영 저장됨 · '+date.slice(5,7)+'/'+date.slice(8));
  return n;
}

/* ══════════ 월간 전체 현황 ══════════ */
function monthSaved(code,ym){
  code=code||state.code; ym=ym||state.ym;
  var ds=daysOfMonth(ym), pre=STORE+'day.'+code+'.'+ym+'.';
  for(var i=0;i<ds.length;i++){ if(lsGet(pre+ds[i])!=null) return true; }
  return false;
}
function evDoneFor(code,ym){
  var p=evProfileFor(code,ym), on=0, done=0;
  EVDOMS.forEach(function(d){
    if(!evOn(p.ev,d.key,p.groups[d.key])) return;
    on++;
    if(trimS((p.ev.doms[d.key]||{}).text)) done++;
  });
  return {on:on,done:done,total:p.total,days:p.days,kinds:p.kinds};
}
function ovStats(ym){
  ym=ym||state.ym;
  var out=[];
  getCodes().forEach(function(code){
    var svc=SERVICES[svcOf(code,ym)];
    var rec=0, abs=0, i=0, o=0, c=0, tr=0;
    daysOfMonth(ym).forEach(function(date){
      var raw=lsGet(STORE+'day.'+code+'.'+ym+'.'+date);
      if(!raw) return;
      var d;
      try{ d=normalizeDay(JSON.parse(raw),svc); }catch(e){ return; }
      rec++;
      var st=statsOf(d);
      if(st.absent){ abs++; return; }
      i+=st.i; o+=st.o; c+=st.c; tr+=st.tr;
    });
    var ratio=svc.target?r1((o+c)/svc.target*100):0;
    var cfg=readTrCfg(code), cap=TRR[cfg.region].cap;
    var ev=evDoneFor(code,ym);
    out.push({
      code:code, group:groupNameOf(gidOfCode(code)), svc:svc,
      rec:rec, abs:abs, ratio:ratio, tr:r1(tr), cap:cap, over:r1(tr)>cap,
      evOn:ev.on, evDone:ev.done, evDays:ev.days
    });
  });
  return out;
}
function renderOv(){
  var rows=ovStats(state.ym);
  var lb=$('#ovMonthLbl');
  if(lb) lb.textContent=trYmLbl(state.ym)+' · '+rows.length+'명';
  var tl=$('#ovTitle');
  if(tl) tl.textContent='이번 달 전체 현황';
  var h='<tr><th>이용자</th><th>2호 기록</th><th>외부활동</th><th>송영</th><th>5호 평가</th></tr>';
  var n30=0, nOver=0, nEv=0;
  rows.forEach(function(r){
    if(r.ratio>=30&&r.rec) n30++;
    if(r.over) nOver++;
    if(r.evOn&&r.evDone>=r.evOn) nEv++;
    h+='<tr class="ovrow'+(r.code===state.code?' cur':'')+'" data-ovcode="'+esc(r.code)+'">'+
      '<td><span class="ovc">'+esc(r.code)+'</span><span class="ovg">'+esc(r.group||'미배정')+'</span></td>'+
      '<td class="'+(r.rec?'':'mut')+'">'+(r.rec?('<span class="ovn">'+r.rec+'</span>일'+(r.abs?'<span class="ovg">결석 '+r.abs+'</span>':'')):'없음')+'</td>'+
      '<td class="'+(r.rec?(r.ratio>=30?'ok':'bad'):'mut')+'">'+(r.rec?(r.ratio.toFixed(1)+'% '+(r.ratio>=30?'✅':'⚠️')):'—')+'</td>'+
      '<td class="'+(r.tr>0?(r.over?'bad':'ok'):'mut')+'">'+(r.tr>0?(fH(r.tr)+'h / '+r.cap+'h '+(r.over?'⚠️':'✅')):'—')+'</td>'+
      '<td class="'+((r.evOn&&r.evDone>=r.evOn)?'ok':(r.evDone?'':'mut'))+'">'+(r.evOn?(r.evDone+'/'+r.evOn):'—')+'</td></tr>';
  });
  var t=$('#ovTable');
  if(t) t.innerHTML=h;
  var ft=$('#ovFoot');
  if(ft) ft.innerHTML=
    '<span>· 2호 기록 = 이 달 저장된 활동일지 날짜 수 (결석 포함)</span>'+
    '<span>· 외부활동 = (자체 외부 + 협력) ÷ 월 수급시간, 기준 30%</span>'+
    '<span>· 송영 = 이 달 인정시간 합계 ÷ 월 상한 ('+n30+'명 기준 충족 · '+nOver+'명 상한 초과)</span>'+
    '<span>· 5호 평가 = 문구를 채운 영역 / 표에 넣은 영역 ('+nEv+'명 완료)</span>';
  return rows;
}
function openOv(){
  renderOv();
  var m=$('#ovModal');
  if(m){ m.hidden=false; m.setAttribute('aria-hidden','false'); }
  document.body.style.overflow='hidden';
  return true;
}
function closeOv(){
  var m=$('#ovModal');
  if(m){ m.hidden=true; m.setAttribute('aria-hidden','true'); }
  document.body.style.overflow='';
  return true;
}
function ovPick(code){
  if(getCodes().indexOf(code)<0) return false;
  state.code=code;
  ssSet('code',code);
  closeOv();
  if(state.mode==='plan') setMode('log');
  else renderAll();
  toast('👤 '+code+'로 이동했습니다');
  return true;
}

/* >>> D13 MODULE START */
/* ══════════ 빈 상태 안내 ══════════ */
function renderLogEmpty(){
  var el=$('#logEmpty');
  if(!el) return;
  var has=monthSaved(state.code,state.ym);
  el.hidden=has;
  if(has) return;
  var m=parseInt(state.ym.slice(5,7),10);
  el.innerHTML='<b>'+m+'월 '+esc(state.code)+' 기록이 아직 없습니다</b>'+
    '<span>1호 활동계획에서 계획표를 만들면 이 달 날짜마다 시간표와 상태가 자동으로 채워집니다. 계획 없이도 달력의 날짜를 눌러 바로 기록할 수 있습니다.</span>'+
    '<button data-goplan="1">1호에서 계획표 먼저 생성하기 →</button>';
}
function renderTrEmpty(a){
  var el=$('#trEmpty');
  if(!el) return;
  var saved=monthSaved(state.code,state.ym);
  el.hidden=saved;
  if(saved) return;
  el.innerHTML='<b>이 달 2호 기록이 아직 없습니다</b><span>2호 활동일지에 날짜별 기록이 있어야 송영현황과 비용이 계산됩니다. 1호에서 계획표를 먼저 만들면 송영까지 한 번에 채워집니다.</span><button data-goplan="1">1호에서 계획표 먼저 생성하기 →</button>';
}
function renderVehEmpty(hasRows){
  var el=$('#vEmpty');
  if(!el) return;
  var list=getVehicles();
  if(!list.length){
    el.hidden=false;
    el.innerHTML='<b>등록된 차량이 없습니다</b><span>아래 <b>차량 등록 · 관리</b>에서 차종과 차량번호를 등록하면 2호 등·하교 기록과 3호 차량 배정으로 운행일지가 자동으로 만들어집니다.</span>';
    return;
  }
  el.hidden=!!hasRows;
  if(hasRows) return;
  el.innerHTML='<b>이 달 운행 기록이 없습니다</b><span>3호 송영 설정에서 이 차량을 고르고 2호 활동일지에 등·하교(송영)를 표시하면 운행일지가 채워집니다.</span><button data-gotr="1">3호 송영 설정으로 →</button>';
}
function renderEvEmpty(p){
  var el=$('#evEmpty');
  if(!el) return;
  var empty=!p||p.days===0;
  el.hidden=!empty;
  if(!empty) return;
  var saved=monthSaved(state.code,state.ym);
  el.innerHTML=saved
    ? '<b>이 달 활동이 영역으로 잡히지 않았습니다</b><span>2호 활동일지에 적은 활동명으로 영역을 묶습니다. 등·하교·점심·쉬는시간은 빠지니 활동명을 확인해 주세요.</span>'
    : '<b>이 달 2호 기록이 아직 없습니다</b><span>2호 활동일지에 활동을 남기면 영역별로 자동으로 묶여 알림장 문구를 만들 수 있습니다.</span><button data-golog="1">2호 활동일지로 이동하기 →</button>';
}

/* ══════════ ⚡ 오늘 할 일 (30초 모드) ══════════
   선생님이 하루치 출석·송영·활동 세부내용·메모를 한 화면에서 1탭씩 넣고,
   2호 저장 형식(wemily.v1.day.{코드}.{YYYY-MM}.{날짜})으로 그대로 저장한다.
   → 2호(서식 제13호)·3호 송영·4호 차량·7호 모니터링이 이 값을 그대로 읽는다.
   지킴: 화면을 열기만 해서는 localStorage에 아무 값도 쓰지 않는다(초안은 메모리에만).
         저장은 '✅ 오늘 할 일 일괄 저장'이나 카드의 '이 카드 저장'을 눌렀을 때만. */
var TDAY={date:'',gid:'',protect:true,cards:[],stamp:'',built:false,overAsk:0,drafts:{},builtDate:''};
(function(){
  var d=ssGet('tdate'); if(/^\d{4}-\d{2}-\d{2}$/.test(String(d||''))) TDAY.date=d;
  var g=ssGet('tgid'); if(g) TDAY.gid=g;
  var p=ssGet('tprot'); if(p==='0') TDAY.protect=false;
})();

function tdayToday(){ return ymdOf(new Date()); }
function tdayOkDate(v){ return /^\d{4}-\d{2}-\d{2}$/.test(String(v||'')); }
function tdayDayKey(code,date){ return STORE+'day.'+code+'.'+date.slice(0,7)+'.'+date; }
function tdayGidOf(code){ return gidOfCode(code)||((getGroups()[0]||{}).id)||'A'; }
function tdayLabel(date){
  var d=parseYMD(date);
  return (d.getMonth()+1)+'월 '+d.getDate()+'일 ('+WEEK[d.getDay()]+')';
}
/* 그 이용자의 서비스 유형 — 2호 선택값 → 같은 달 그룹 계획의 유형 → 기본형 */
function tdaySvcKeyAt(code,date){
  if(modeIsAfter()) return 'after';
  var u=userSvcOf(code);
  if(SERVICES[u]) return u;
  var ym=date.slice(0,7);
  var k=lsGet(STORE+'svc.'+code+'.'+ym);
  if(SERVICES[k]) return k;
  var p=readPlan(ym,tdayGidOf(code));
  if(p&&SERVICES[p.svc]) return p.svc;
  return 'basic';
}
function tdaySvcKeyOf(code){ return tdaySvcKeyAt(code,TDAY.date); }
/* 그 달 그룹 1호 계획. 저장된 계획이 없으면 이용자 서비스 유형의 요일 고정 틀을 쓴다. */
function tdayPlanFor(code){
  var ym=TDAY.date.slice(0,7), gid=tdayGidOf(code);
  if(readPlanForKey(ym,gid)) return readPlan(ym,gid);
  var p=blankPlan(gid);
  p.svc=tdaySvcKeyAt(code,TDAY.date);
  return p;
}
function tdayReadSaved(code,date,svc){
  var raw=lsGet(tdayDayKey(code,date));
  if(!raw) return null;
  try{
    var o=JSON.parse(raw);
    if(o&&typeof o==='object') return normalizeDay(o,svc||SERVICES.basic);
  }catch(e){}
  return null;
}
function tdayCodes(){
  var vset=viewCodes();
  if(TDAY.gid==='all') return vset;
  return membersOf(TDAY.gid).filter(function(c){ return vset.indexOf(c)>=0; });
}
function tdayCardOf(code){
  for(var i=0;i<TDAY.cards.length;i++){ if(TDAY.cards[i].code===code) return TDAY.cards[i]; }
  return null;
}
/* 저장 전 초안은 화면(메모리)에만 둔다 — 날짜·그룹을 오가도 잃지 않게 임시 보관한다 */
function tdayStash(){
  if(!TDAY.built) return;
  var base=TDAY.builtDate||TDAY.date;
  TDAY.cards.forEach(function(c){
    var k=base+'|'+c.code;
    if(c.dirty) TDAY.drafts[k]={d:clone(c.d),actual:c.actual,b0:clone(c.b0),b0ws:c.b0ws,b0we:c.b0we};
    else delete TDAY.drafts[k];
  });
}
function tdayBuild(){
  tdayStash();
  TDAY.cards=[];
  var ym=TDAY.date.slice(0,7);
  tdayCodes().forEach(function(code){
    var svcKey=tdaySvcKeyOf(code), svc=SERVICES[svcKey];
    var p=tdayPlanFor(code);
    var plan=buildDayOn(p,svc,ym,TDAY.date,null);
    var saved=tdayReadSaved(code,TDAY.date,svc);
    var dr=TDAY.drafts[TDAY.date+'|'+code];
    var d=dr?clone(dr.d):(saved?clone(saved):clone(plan));
    var b0=dr&&dr.b0?clone(dr.b0):clone(d.b);
    var b0ws=dr&&dr.b0ws?dr.b0ws:d.ws, b0we=dr&&dr.b0we?dr.b0we:d.we;
    TDAY.cards.push({code:code,svcKey:svcKey,svc:svc,p:p,plan:plan,
      d:d,actual:dr?!!dr.actual:!!saved,dirty:!!dr,
      b0:b0,b0ws:b0ws,b0we:b0we});
  });
  TDAY.built=true;
  TDAY.builtDate=TDAY.date;
  TDAY.stamp=TDAY.date+'|'+TDAY.gid+'|'+tdayCodes().join(',');
  TDAY.overAsk=0;
  return TDAY.cards;
}
function tdayEnsure(){
  if(!tdayOkDate(TDAY.date)) TDAY.date=tdayToday();
  if(!TDAY.gid) TDAY.gid=(groupOfCode(state.code)||getGroups()[0]||{}).id||'all';
  if(TDAY.gid!=='all' && !groupById(TDAY.gid)) TDAY.gid=(getGroups()[0]||{}).id||'all';
  var stamp=TDAY.date+'|'+TDAY.gid+'|'+tdayCodes().join(',');
  if(!TDAY.built || TDAY.stamp!==stamp) tdayBuild();
}

/* ── 1탭 기본값 ── */
function tdayQuick(svc){
  if(svc&&svc.plan==='after') return {norm:['13:00','16:00'],late:['14:00','16:00'],early:['13:00','15:00']};
  return {norm:['09:30','15:00'],late:['10:00','15:00'],early:['09:30','14:30']};
}
function tdayStSel(c){
  var d=c.d, q=tdayQuick(c.svc);
  if(d.st==='absent') return 'absent';
  if(mins(d.we)<mins(q.norm[1])) return 'early';
  if(mins(d.ws)>mins(q.norm[0])) return 'late';
  return 'normal';
}
/* 인정시간 구간을 바꿀 때는 처음 시간표(c.b0)에서 다시 맞춘다.
   — 이미 적어 둔 세부내용은 활동 이름으로 이어 붙여 잃지 않는다. */
function tdayWin(c,ws,we){
  var d=c.d;
  if(mins(we)<=mins(ws)) return;
  var cur=(d.b||[]).map(function(b){ return b.t; });
  var base=(c.b0||d.b).map(function(b){ return {s:b.s,e:b.e,t:b.t,c:b.c,o:b.o}; });
  var nb=fitBlocks(base,(c.b0ws||d.ws),(c.b0we||d.we),ws,we);
  var used={};
  nb.forEach(function(b){
    var nm=tdayParts(b.t).name;
    for(var i=0;i<cur.length;i++){
      if(used[i]) continue;
      if(tdayParts(cur[i]).name===nm){ b.t=cur[i]; used[i]=1; break; }
    }
  });
  d.b=nb; d.ws=ws; d.we=we;
}
function tdaySetSt(c,key){
  if(!c) return false;
  var d=c.d, q=tdayQuick(c.svc), cur=tdayStSel(c);
  if(key==='absent'){
    d.st='absent'; d.tr='none';
  }else if(key==='normal'){
    d.st='normal';
    if(cur==='absent'&&d.tr==='none') d.tr=c.svc.tr;
    if(mins(d.ws)===mins(q.late[0])&&mins(d.we)===mins(q.norm[1])) tdayWin(c,q.norm[0],q.norm[1]);
    else if(mins(d.ws)===mins(q.norm[0])&&mins(d.we)===mins(q.early[1])) tdayWin(c,q.norm[0],q.norm[1]);
  }else if(key==='late'){
    d.st='early';
    if(d.tr==='none') d.tr=c.svc.tr;
    tdayWin(c,q.late[0],q.norm[1]);
  }else if(key==='early'){
    d.st='early';
    if(d.tr==='none') d.tr=c.svc.tr;
    tdayWin(c,q.norm[0],q.early[1]);
  }else return false;
  c.dirty=true;
  return true;
}
function tdaySetTr(c,key){
  if(!c) return false;
  if(key!=='round'&&key!=='am'&&key!=='pm'&&key!=='none') return false;
  if(key!=='none' && c.d.st==='absent') c.d.st='normal';
  c.d.tr=key; c.dirty=true;
  return true;
}
/* 활동명·세부내용 나누기 — 큰활동이 없는 자유입력도 '이름: 세부'로 나눠 1줄씩 고칠 수 있게 */
function tdayParts(t){
  var pa=parseAct(t);
  if(pa.big) return {name:pa.big,detail:pa.detail,big:pa.big};
  var raw=String(t==null?'':t);
  var i=raw.indexOf(':');
  if(i<0) i=raw.indexOf('：');
  if(i<0) return {name:trimS(raw),detail:'',big:''};
  return {name:trimS(raw.slice(0,i)),detail:trimS(raw.slice(i+1)),big:''};
}
function tdaySetDetail(c,i,v){
  if(!c) return false;
  var b=c.d.b[i];
  if(!b) return false;
  var p=tdayParts(b.t), val=trimS(v);
  b.t=p.big?joinAct(p.big,val):((val&&p.name)?(p.name+': '+val):(p.name||val));
  c.dirty=true;
  return true;
}
function tdaySetNote(c,v){
  if(!c) return false;
  c.d.note=String(v==null?'':v);
  c.dirty=true;
  return true;
}
/* 교시 줄 — 1호 계획표와 같은 1교시 · 점심 · 2교시 · 3교시 순서로 보여 준다 */
function tdayRowsFor(c){
  var dow=parseYMD(TDAY.date).getDay(), bd=bandOfDoc(c.p,dow);
  var core=bd.core, lunch=bd.lunch, out=[], seen={};
  (c.d.b||[]).forEach(function(b,i){
    if(isMetaBlock(b)) return;
    var base=(isLunchBlock(b)||i===lunch)?'점심':(i===core?'2교시':(i<core?'1교시':'3교시'));
    var lab=(seen[base]?'':base);
    seen[base]=1;
    out.push({i:i,lab:lab,band:base,b:b});
  });
  return out;
}

/* ── 빠른 채우기 ── */
function tdayFill(okOver){
  var tgt=[], skip=0;
  TDAY.cards.forEach(function(c){
    if(c.actual && TDAY.protect){ skip++; return; }
    tgt.push(c);
  });
  var risk=0;
  tgt.forEach(function(c){ if(c.actual) risk++; });
  if(risk && !okOver){
    TDAY.overAsk=risk;
    renderTday();
    return {ask:risk,skipped:skip};
  }
  var n=0, ym=TDAY.date.slice(0,7);
  tgt.forEach(function(c){
    var plan=buildDayOn(c.p,c.svc,ym,TDAY.date,null);
    c.plan=plan; c.d=clone(plan); c.dirty=true;
    c.b0=clone(plan.b); c.b0ws=plan.ws; c.b0we=plan.we;
    n++;
  });
  TDAY.overAsk=0;
  renderTday();
  return {filled:n,skipped:skip};
}
function tdayPrevOper(code,from){
  var d=parseYMD(from);
  for(var i=0;i<45;i++){
    d.setDate(d.getDate()-1);
    var s=ymdOf(d), dow=d.getDay();
    if(dow===0||dow===6) continue;
    var rec=tdayReadSaved(code,s,SERVICES[tdaySvcKeyAt(code,s)]);
    if(rec&&rec.st!=='absent') return {date:s,d:rec};
  }
  return null;
}
function tdayCopyPrev(){
  var n=0;
  TDAY.cards.forEach(function(c){
    var pv=tdayPrevOper(c.code,TDAY.date);
    if(!pv) return;
    tdayRowsFor(c).forEach(function(r){
      var cur=tdayParts(r.b.t);
      if(!cur.name) return;
      var hit='';
      (pv.d.b||[]).forEach(function(pb){
        if(hit) return;
        var q=tdayParts(pb.t);
        if(q.name===cur.name&&q.detail) hit=q.detail;
      });
      if(hit && trimS(hit)!==cur.detail){
        r.b.t=cur.big?joinAct(cur.big,hit):(cur.name+': '+hit);
        c.dirty=true; n++;
      }
    });
  });
  renderTday();
  return n;
}

/* ── 저장 (2호 저장 형식 그대로) ── */
function tdaySaveCard(c){
  if(!c) return false;
  var d=c.d;
  if(mins(d.we)<mins(d.ws)) d.we=d.ws;
  if(d.st==='absent') d.tr='none';
  var ok=lsSet(tdayDayKey(c.code,TDAY.date),JSON.stringify(d));
  if(ok){
    c.actual=true; c.dirty=false;
    delete TDAY.drafts[TDAY.date+'|'+c.code];
  }
  return ok;
}
function tdaySaveAll(){
  var n=0, kept=0;
  TDAY.cards.forEach(function(c){
    if(!c.dirty && c.actual){ kept++; return; }
    if(tdaySaveCard(c)) n++;
  });
  TDAY.overAsk=0;
  renderTday();
  return {saved:n,kept:kept};
}

/* ── 화면 ── */
function tdayCardHTML(c){
  var d=c.d, st=tdayStSel(c), rows=tdayRowsFor(c), sum=statsOf(d);
  var g=groupNameOf(tdayGidOf(c.code));
  var flag=c.dirty?(c.actual?'수정됨':'저장 전'):(c.actual?'저장됨':'미저장');
  var fcls=c.actual&&!c.dirty?' on':(c.dirty?' warm':'');
  var h='<article class="tdcard'+(c.dirty?' dirty':'')+'" data-tdcode="'+esc(c.code)+'">';
  h+='<div class="tdch"><span class="c">'+esc(c.code)+'</span>'+
     '<span class="g">'+esc(g)+'</span>'+
     '<span class="v">'+esc(c.svc.short)+'</span>'+
     '<em class="f'+fcls+'">'+flag+'</em></div>';
  h+='<div class="tdbody">';
  h+='<div class="tdseg st">';
  [['normal','출석',''],['late','지각','warm'],['early','조기하원','warm'],['absent','결석','bad']].forEach(function(x){
    h+='<button data-tdst="'+x[0]+'" data-tdcode="'+esc(c.code)+'" class="'+(st===x[0]?('on '+x[2]).replace(/\s+$/,''):'')+'" aria-pressed="'+(st===x[0])+'">'+x[1]+'</button>';
  });
  h+='</div>';
  h+='<div class="tdseg tr"><span class="lbl2">송영</span>';
  [['round','왕복'],['am','등원만'],['pm','하원만'],['none','미송영']].forEach(function(x){
    h+='<button data-tdtr="'+x[0]+'" data-tdcode="'+esc(c.code)+'" class="'+(d.tr===x[0]?'on':'')+'" aria-pressed="'+(d.tr===x[0])+'">'+x[1]+'</button>';
  });
  h+='</div>';
  if(d.tr==='one') h+='<div style="font-size:10px;color:var(--ink3);margin-top:3px">2호에 편도(0.5h)로 적혀 있습니다 — 위 버튼을 누르면 바뀝니다.</div>';
  if(d.st==='change'||d.st==='sub') h+='<div style="font-size:10px;color:var(--warm);margin-top:3px">2호에 '+(d.st==='change'?'프로그램 변경':'대체인력 투입')+'으로 적혀 있습니다.</div>';
  if(rows.length){
    h+='<div class="tdrows">';
    rows.forEach(function(r){
      var p=tdayParts(r.b.t);
      h+='<div class="tdrow"><span class="tdper">'+r.lab+'</span>'+
         '<b class="tdact">'+esc(p.name||'활동')+'</b>'+
         '<input type="text" data-tdcode="'+esc(c.code)+'" data-tddet="'+r.i+'" value="'+esc(p.detail)+'" placeholder="세부내용 입력" aria-label="'+esc((p.name||'활동')+' 세부내용')+'">'+
         '</div>';
    });
    h+='</div>';
  }else{
    var wknd=(parseYMD(TDAY.date).getDay()===0||parseYMD(TDAY.date).getDay()===6);
    h+='<div style="font-size:11px;color:var(--ink3);margin-top:8px">'+(wknd?'주말이라 이 날의 기본 시간표가 없습니다.':'이 날의 기본 시간표가 없습니다.')+' 2호 활동일지에서 활동을 추가할 수 있습니다.</div>';
  }
  h+='<div class="tdn"><textarea data-tdcode="'+esc(c.code)+'" data-tdnote="1" rows="1" placeholder="특이사항 · 한 줄 메모 (지각·조기하원·결석 사유 / 5호 월말평가에 쓸 메모)">'+esc(d.note||'')+'</textarea></div>';
  var over=(sum.tr>(c.svc.tmax||999));
  h+='<div class="tdcf"><span class="tdsum">내부 <b>'+fH(sum.i)+'</b> · 외부 <b>'+fH(sum.o)+'</b> · 협력 <b>'+fH(sum.c)+'</b> · 송영 <b'+(over?' class="over"':'')+'>'+fH(sum.tr)+'</b> · 계 <b>'+fH(r1(sum.tot+sum.tr))+'h</b></span>'+
     '<button class="tdsaveone" data-tdsave="'+esc(c.code)+'">이 카드 저장</button></div>';
  h+='</div></article>';
  return h;
}
function renderTday(){
  if(state.cat!=='today') return false;
  tdayEnsure();
  renderMast();
  var dt=parseYMD(TDAY.date);
  var de=$('#tdDay'); if(de) de.textContent=String(dt.getDate());
  var me=$('#tdMonth'); if(me) me.textContent=(dt.getMonth()+1)+'월 · '+dt.getFullYear();
  var we=$('#tdDow');
  if(we){
    var hol=HOLIDAYS[TDAY.date]||'';
    we.textContent=hol?(WEEK[dt.getDay()]+' · '+hol):WEEK[dt.getDay()];
    we.className=(hol||dt.getDay()===0||dt.getDay()===6)?'wk':'';
  }
  var di=$('#tdDate');
  if(di && document.activeElement!==di) di.value=TDAY.date;

  var gh='<button class="pill gchip'+(TDAY.gid==='all'?' on':'')+'" data-tdgid="all">전체 <em>'+getCodes().length+'</em></button>';
  getGroups().forEach(function(g){
    gh+='<button class="pill gchip'+(TDAY.gid===g.id?' on':'')+'" data-tdgid="'+esc(g.id)+'">'+esc(g.name)+' <em>'+g.members.length+'</em></button>';
  });
  var eg=$('#tdGroups'); if(eg) eg.innerHTML=gh;

  var n=TDAY.cards.length, m=0, dn=0, fresh=0;
  TDAY.cards.forEach(function(c){ if(c.actual) m++; if(c.dirty) dn++; if(!c.actual&&!c.dirty) fresh++; });
  var gname=(TDAY.gid==='all')?'전체':groupNameOf(TDAY.gid);
  var bd=$('#tdBadge');
  if(bd) bd.innerHTML='오늘 '+esc(gname)+' <b>'+n+'명</b> 중 <b>'+m+'명</b> 저장 완료';
  var bar=$('#tdBar'); if(bar) bar.style.width=(n?Math.round(m/n*100):0)+'%';
  var pc=$('#tdProtect'); if(pc) pc.checked=!!TDAY.protect;
  var ask=$('#tdAsk');
  if(ask){
    ask.hidden=!TDAY.overAsk;
    if(TDAY.overAsk) ask.innerHTML='저장된 기록 <b>'+TDAY.overAsk+'건</b>을 오늘 계획으로 덮어씁니다 — 한 번 더 누르면 실행합니다.';
  }
  var fb=$('#tdFill');
  if(fb){
    fb.textContent=TDAY.overAsk?('⚠️ '+TDAY.overAsk+'명 덮어쓰기'):'⚡ 전원 출석+계획 반영';
    if(TDAY.overAsk) fb.classList.add('ask'); else fb.classList.remove('ask');
  }
  var cnt=$('#tdSaveCnt');
  if(cnt) cnt.innerHTML='<b>'+n+'</b>명 · 저장 완료 <b>'+m+'</b>명'+(dn?' · 저장 전 <b>'+dn+'</b>명':'')+(fresh?' · 새 기록 <b>'+fresh+'</b>명':'');

  var h='';
  if(!n){
    h='<div class="tdempty">'+(TDAY.gid==='all'?'등록된 이용자가 없습니다.':'이 그룹에 등록된 이용자가 없습니다.')+
      ' 1호의 그룹 &amp; 이용자 관리에서 코드를 등록하면 여기에 바로 나타납니다.</div>';
  }
  TDAY.cards.forEach(function(c){ h+=tdayCardHTML(c); });
  var ec=$('#tdCards'); if(ec) ec.innerHTML=h;
  return true;
}
function tdayRefreshCnt(){
  var el=$('#tdSaveCnt');
  if(!el) return;
  var m=0, dn=0;
  TDAY.cards.forEach(function(c){ if(c.actual) m++; if(c.dirty) dn++; });
  el.innerHTML='<b>'+TDAY.cards.length+'</b>명 · 저장 완료 <b>'+m+'</b>명'+(dn?' · 저장 전 <b>'+dn+'</b>명':'');
}

/* ── 필터·날짜 ── */
function tdaySetDate(v){
  v=String(v||'');
  if(!tdayOkDate(v)){ var di=$('#tdDate'); if(di) di.value=TDAY.date; return false; }
  if(v===TDAY.date) return true;
  TDAY.date=v; ssSet('tdate',v); TDAY.overAsk=0; tdayBuild(); renderTday();
  return true;
}
function tdayShift(n){
  n=parseInt(n,10)||0;
  if(!n) return false;
  var d=parseYMD(TDAY.date);
  d.setDate(d.getDate()+n);
  var v=ymdOf(d);
  TDAY.date=v; ssSet('tdate',v); TDAY.overAsk=0; tdayBuild(); renderTday();
  return v;
}
function tdaySetGroup(id){
  id=String(id||'');
  if(id!=='all' && !groupById(id)) return false;
  if(id===TDAY.gid) return false;
  TDAY.gid=id; ssSet('tgid',id); TDAY.overAsk=0; tdayBuild(); renderTday();
  return true;
}

/* ── 이벤트 ── */
function onTdayClick(ev){
  if(!ev||!ev.target||!ev.target.closest) return false;
  if(state.cat!=='today') return false;
  var el=null, wasAsk=TDAY.overAsk;
  TDAY.overAsk=0;
  el=ev.target.closest('[data-tdshift]');
  if(el){ tdayShift(parseInt(el.getAttribute('data-tdshift'),10)); return true; }
  el=ev.target.closest('[data-tdgid]');
  if(el){ tdaySetGroup(el.getAttribute('data-tdgid')); return true; }
  el=ev.target.closest('[data-tdst]');
  if(el){ tdaySetSt(tdayCardOf(el.getAttribute('data-tdcode')),el.getAttribute('data-tdst')); renderTday(); return true; }
  el=ev.target.closest('[data-tdtr]');
  if(el){ tdaySetTr(tdayCardOf(el.getAttribute('data-tdcode')),el.getAttribute('data-tdtr')); renderTday(); return true; }
  el=ev.target.closest('[data-tdsave]');
  if(el){
    var c=tdayCardOf(el.getAttribute('data-tdsave'));
    if(c){ var ok=tdaySaveCard(c); renderTday(); toast(ok?('✅ '+c.code+' 저장됨'):'저장하지 못했습니다'); }
    return true;
  }
  if(ev.target.closest('#tdFill')){
    var r=tdayFill(wasAsk>0);
    if(r&&r.ask) toast('저장된 기록 '+r.ask+'건을 덮어쓰려면 한 번 더 눌러 주세요');
    else if(r) toast('⚡ '+r.filled+'명 채움'+(r.skipped?(' · '+r.skipped+'명 보호'):'')+' — ✅ 일괄 저장을 누르세요');
    return true;
  }
  if(ev.target.closest('#tdPrevCopy')){
    var cn=tdayCopyPrev();
    toast(cn?('📋 '+cn+'개 세부내용을 채웠습니다 — 아직 저장 전'):'가져올 직전 운영일 세부내용이 없습니다');
    return true;
  }
  if(ev.target.closest('#tdSaveAll')){
    var s=tdaySaveAll();
    if(!s.saved) toast('저장할 변경이 없습니다');
    else toast('✅ '+s.saved+'명 저장됨'+(s.kept?(' · '+s.kept+'명 그대로'):''));
    return true;
  }
  return false;
}
function onTdayInput(ev){
  if(state.cat!=='today') return false;
  var t=ev&&ev.target;
  if(!t||!t.getAttribute) return false;
  var code=t.getAttribute('data-tdcode');
  if(!code) return false;
  var c=tdayCardOf(code);
  if(!c) return false;
  var det=t.getAttribute('data-tddet');
  if(det!==null&&det!==undefined&&det!==''){
    tdaySetDetail(c,parseInt(det,10),t.value);
    tdayRefreshCnt();
    return true;
  }
  if(t.getAttribute('data-tdnote')){
    tdaySetNote(c,t.value);
    tdayRefreshCnt();
    return true;
  }
  return false;
}
function onTdayChange(ev){
  if(state.cat!=='today') return false;
  var t=ev&&ev.target;
  if(!t||!t.id) return false;
  if(t.id==='tdDate'){ tdaySetDate(t.value); return true; }
  if(t.id==='tdProtect'){
    TDAY.protect=(typeof t.checked==='boolean')?t.checked:!TDAY.protect;
    ssSet('tprot',TDAY.protect?'1':'0');
    TDAY.overAsk=0; renderTday();
    return true;
  }
  return false;
}
