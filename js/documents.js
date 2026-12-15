/* ═══════════════════════════════════════════════════════════════════════
   위밀리 활동일지 — documents.js : 서류 관리 (3·4·6·7·8·9·10호 · 센터 설정 · 출력)
   · 원래 index.html 한 파일의 IIFE 안에 있던 코드를 그대로 옮겼다.
     함수·변수 이름을 하나도 바꾸지 않아 기존 동작이 그대로 유지된다.
   · 3호 송영현황 · 4호 차량/운행일지 · 6호 지출결의서·예산
   · 7호 모니터링 · 8호 비치서류 · 9호 이용자서류 · 10호 연간마감
   · ⚙️ 센터 초기 설정 · [서식 제13호] 활동계획서/기록지 · 월간 시간표 포스터 · 브랜드 로고
   · ※ 로드 순서상 마지막 파일이라 앱 시작(boot)을 이 파일 끝에서 부른다
   ═══════════════════════════════════════════════════════════════════════ */
'use strict';
/* ══════════ 출력: 월간 활동 시간표 포스터 ══════════ */
var POSTER_W=2200, POSTER_H=1556;
var PBAND=[
  {label:'1교시', sub:'오전활동', bg:'#dcf1e8', fg:'#0d5d4b'},
  {label:'점심',  sub:'점심시간', bg:'#fbeed2', fg:'#8a5f12'},
  {label:'2교시', sub:'기본형',   bg:'#dfe8fb', fg:'#2b528f'},
  {label:'3교시', sub:'확장형',   bg:'#ece3fa', fg:'#5b459c'}
];
var PFONT='Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
var PMONO='"JetBrains Mono", ui-monospace, Menlo, monospace';

/* ══════════ 브랜드 로고 (WE:MILY) ══════════
   첨부받은 새 로고에서 배경을 투명 처리한 심벌+워드마크 PNG.
   헤더는 #brandMark(img)를 쓰고, 캔버스 출력물은 이 락업을 쓴다. */
var WM_LOCK_SRC='data:image/png;base64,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';
var WM_LOCK_IMG=null;
function wmLogoLoad(){
  try{
    if(typeof Image==='undefined') return;
    var im=new Image();
    im.onload=function(){ WM_LOCK_IMG=im; wmLogoRepaint(); };
    im.onerror=function(){ WM_LOCK_IMG=null; };
    im.src=WM_LOCK_SRC;
  }catch(e){}
}
function wmLogoRepaint(){
  try{
    var pm=$('#posterModal');
    if(pm && !pm.hidden && $('#posterCv')) drawPoster($('#posterCv'));
    var em=$('#evModal');
    if(em && !em.hidden && $('#evCv')) drawEvalDoc($('#evCv'));
  }catch(e){}
}
function wmLockW(h){
  var im=WM_LOCK_IMG;
  if(!im||!im.width||!im.height||!h) return 0;
  return h*im.width/im.height;
}
function wmLockDraw(ctx,x,y,h){
  var im=WM_LOCK_IMG, w=wmLockW(h);
  if(!im||!w) return 0;
  try{ ctx.drawImage(im,x,y,w,h); }catch(e){ return 0; }
  return w;
}

function pRr(ctx,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();
}
function pFit(ctx,text,maxW){
  text=String(text==null?'':text);
  if(ctx.measureText(text).width<=maxW) return text;
  var t=text;
  while(t.length>1 && ctx.measureText(t+'…').width>maxW) t=t.slice(0,-1);
  return t+'…';
}
function pWrap(ctx,text,maxW,maxLines){
  var parts=String(text==null?'':text).split(/\s+/).filter(function(s){ return s!==''; });
  var lines=[], cur='';
  parts.forEach(function(p){
    var t=cur?cur+' '+p:p;
    if(ctx.measureText(t).width<=maxW){ cur=t; return; }
    if(cur){ lines.push(cur); cur=p; }
    else { lines.push(pFit(ctx,p,maxW)); cur=''; }
  });
  if(cur) lines.push(cur);
  if(!lines.length) lines.push('–');
  if(lines.length>maxLines){
    lines=lines.slice(0,maxLines);
    lines[maxLines-1]=pFit(ctx,lines[maxLines-1]+' …',maxW);
  }
  return lines;
}
function drawPosterCell(ctx,date,x,y,w,h,third){
  var v=planDayView(date), st=statsOf(v.day);
  pRr(ctx,x,y,w,h,14);
  ctx.fillStyle=v.off?'#fbeae5':'#ffffff'; ctx.fill();
  ctx.strokeStyle=v.off?'#f0d3cb':'#e7e2d3'; ctx.lineWidth=1.6; ctx.stroke();
  var nn=pvMD(date);
  ctx.textAlign='left';
  ctx.fillStyle=v.off?'#a8412f':'#1b1e1a'; ctx.font='700 25px '+PFONT;
  ctx.fillText(nn,x+16,y+32);
  var nw=ctx.measureText(nn).width;
  ctx.fillStyle='#8b9185'; ctx.font='600 15px '+PFONT;
  ctx.fillText(WEEK[parseYMD(date).getDay()],x+16+nw+8,y+32);
  if(v.off){
    var lb=offLabel(date);
    ctx.textAlign='right'; ctx.fillStyle='#a8412f'; ctx.font='700 16px '+PFONT;
    ctx.fillText(lb,x+w-16,y+31);
    ctx.textAlign='center'; ctx.font='700 32px '+PFONT;
    ctx.fillText('휴관',x+w/2,y+h/2+12);
    return;
  }
  ctx.textAlign='right'; ctx.fillStyle='#8b9185'; ctx.font='600 16px '+PMONO;
  ctx.fillText(fH(st.tot)+'h',x+w-16,y+31);
  var a=v.a, t3=joinAct(a?a.big2:'',a?a.detail2:'');
  var rows=[
    {b:PBAND[0],time:v.p1.length?(v.p1[0].s+'–'+v.p1[v.p1.length-1].e):'',text:v.p1.map(function(z){return z.t;}).join(' · ')||'–',mut:!v.p1.length},
    {b:PBAND[1],time:v.lunch?(v.lunch.s+'–'+v.lunch.e):'',text:v.lunch?v.lunch.t:'점심시간 없음',mut:!v.lunch},
    {b:PBAND[2],time:v.p2?(v.p2.s+'–'+v.p2.e):'',text:v.p2?v.p2.t:'–',mut:!v.p2}
  ];
  if(third){
    if(v.p3.length) rows.push({b:PBAND[3],time:v.p3[0].s+'–'+v.p3[v.p3.length-1].e,text:v.p3.map(function(z){return z.t;}).join(' · '),mut:false});
    else rows.push({b:PBAND[3],time:'',text:t3||'—',mut:true});
  }
  var areaTop=y+46, areaH=h-54;
  var lh=Math.min(78,Math.max(28,areaH/rows.length));
  var top=areaTop+Math.max(0,(areaH-((rows.length-1)*lh))/2-4), cw=56;
  var maxLines=(lh>=40)?2:1;
  rows.forEach(function(r,i){
    var ry=top+i*lh+18;
    pRr(ctx,x+14,ry-16,cw,23,7); ctx.fillStyle=r.b.bg; ctx.fill();
    ctx.fillStyle=r.b.fg; ctx.font='700 13px '+PFONT; ctx.textAlign='center';
    ctx.fillText(r.b.label,x+14+cw/2,ry);
    ctx.textAlign='left';
    var tx=x+14+cw+10;
    if(r.time){
      ctx.fillStyle='#8b9185'; ctx.font='500 14px '+PMONO;
      ctx.fillText(r.time,tx,ry);
      tx+=86;
    }
    var maxW=Math.max(40,x+w-16-tx);
    ctx.fillStyle=r.mut?'#a4a99c':'#1f221d';
    ctx.font=(r.mut?'500 ':'600 ')+'17px '+PFONT;
    var lines=pWrap(ctx,r.text,maxW,maxLines);
    ctx.fillText(lines[0],tx,ry);
    if(lines.length>1){ ctx.fillStyle='#7d8579'; ctx.font='500 13.5px '+PFONT; ctx.fillText(lines[1],tx,ry+17); }
  });
}
function drawPoster(cv){
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=cv.getContext('2d');
  if(!ctx) return false;
  cv.width=POSTER_W; cv.height=POSTER_H;
  var W=POSTER_W, H=POSTER_H, M=46;
  var svc=planSvc(), t=planStats();
  var weeks=weeksOfMonth(state.pym);
  var ym=state.pym.split('-'), yy=parseInt(ym[0],10), mm=parseInt(ym[1],10);

  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#f6f3ea'; ctx.fillRect(0,0,W,H);

  /* header */
  var hx=M, hy=32, hw=W-2*M, hh=196;
  var g=ctx.createLinearGradient(hx,hy,hx+hw,hy+hh);
  if(g&&g.addColorStop){
    g.addColorStop(0,'#16362b'); g.addColorStop(0.62,'#1b4a3c'); g.addColorStop(1,'#246250');
    pRr(ctx,hx,hy,hw,hh,24); ctx.fillStyle=g; ctx.fill();
  }else{
    pRr(ctx,hx,hy,hw,hh,24); ctx.fillStyle='#1b4a3c'; ctx.fill();
  }
  ctx.save(); pRr(ctx,hx,hy,hw,hh,24); ctx.clip();
  ctx.fillStyle='rgba(79,209,168,.15)';
  ctx.beginPath(); ctx.arc(hx+hw-120,hy+hh+40,260,0,Math.PI*2); ctx.fill();
  ctx.restore();
  ctx.textAlign='left';
  var lkH=34, lkW=wmLockW(lkH);
  if(lkW){
    var chipH=56, chipX=hx+30, chipY=hy+14, chipW=lkW+28;
    pRr(ctx,chipX,chipY,chipW,chipH,13); ctx.fillStyle='#ffffff'; ctx.fill();
    wmLockDraw(ctx,chipX+14,chipY+(chipH-lkH)/2,lkH);
    ctx.fillStyle='#9fd6c4'; ctx.font='700 17px '+PFONT;
    ctx.fillText('동백점 특수지원센터', chipX+chipW+16, chipY+chipH/2+6);
  }else{
    ctx.fillStyle='#8fd9c1'; ctx.font='700 17px '+PFONT;
    ctx.fillText('WE:MILY   ·   동백점 특수지원센터', hx+36, hy+42);
  }
  ctx.fillStyle='#ffffff'; ctx.font='700 48px '+PFONT;
  ctx.fillText('월간 활동 시간표', hx+36, hy+136);
  ctx.fillStyle='#c2d9d0'; ctx.font='500 20px '+PFONT;
  ctx.fillText((groupNameOf(planGroup)?groupNameOf(planGroup)+' · ':'')+svc.label+' · 월 '+svc.target+'시간 · 운영 '+t.days+'일 · 활동 '+fH(t.act)+'h · 외부비율 '+t.ratio.toFixed(1)+'%', hx+36, hy+172);
  ctx.textAlign='right';
  ctx.fillStyle='#ffffff'; ctx.font='700 56px '+PMONO;
  ctx.fillText(yy+'. '+p2(mm), hx+hw-36, hy+126);
  ctx.fillStyle='#9fc4b8'; ctx.font='500 17px '+PFONT;
  ctx.fillText('송영 '+fH(t.tr)+'h / '+fH(svc.tmax)+'h', hx+hw-36, hy+162);

  /* legend */
  var lx=hx, ly=hy+hh+30;
  var third=applyThird(svc);
  ctx.textAlign='left';
  PBAND.forEach(function(b){
    if(!third && b.label==='3교시') return;
    var lab=b.label+'  '+b.sub;
    ctx.font='700 17px '+PFONT;
    var tw=ctx.measureText(lab).width+30;
    pRr(ctx,lx,ly-22,tw,34,9); ctx.fillStyle=b.bg; ctx.fill();
    ctx.fillStyle=b.fg; ctx.fillText(lab,lx+15,ly);
    lx+=tw+16;
  });

  /* grid */
  var gx=M, gy=ly+30, gw=W-2*M, gh=H-gy-52;
  var rows=Math.max(1,weeks.length), gap=12, labW=64;
  var colW=(gw-labW-gap*4)/5;
  var rowH=Math.min(300,(gh-gap*(rows-1))/rows);
  var gy2=gy+Math.max(0,(gh-(rows*rowH+gap*(rows-1)))/2);
  weeks.forEach(function(w,ri){
    var y0=gy2+ri*(rowH+gap);
    ctx.fillStyle='#9aa093'; ctx.font='700 16px '+PFONT; ctx.textAlign='center';
    ctx.fillText(w.n+'주', gx+labW/2-4, y0+rowH/2+6);
    [1,2,3,4,5].forEach(function(dow,ci){
      var date=null; w.days.forEach(function(x){ if(parseYMD(x).getDay()===dow) date=x; });
      var x0=gx+labW+ci*(colW+gap);
      if(!date){
        pRr(ctx,x0,y0,colW,rowH,14); ctx.fillStyle='rgba(27,30,26,.035)'; ctx.fill();
        return;
      }
      drawPosterCell(ctx,date,x0,y0,colW,rowH,third);
    });
  });
  ctx.textAlign='left'; ctx.fillStyle='#8b9185'; ctx.font='500 16px '+PFONT;
  ctx.fillText('위밀리(WE:MILY) 동백점 특수지원센터 · '+yy+'년 '+p2(mm)+'월 활동계획표', M, H-22);
  ctx.textAlign='right';
  ctx.fillText('출력 '+ymdOf(new Date()), W-M, H-22);
  return true;
}
function openPoster(){
  var m=$('#posterModal'), cv=$('#posterCv');
  if(!m||!cv) return false;
  var ok=false;
  try{ ok=drawPoster(cv); }catch(e){ ok=false; }
  if(!ok) return false;
  var ttl=$('#posterTitle');
  if(ttl) ttl.textContent=state.pym.replace('-','년 ')+'월 활동 시간표';
  m.hidden=false; m.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  return true;
}
function closePoster(){
  var m=$('#posterModal');
  if(m){ m.hidden=true; m.setAttribute('aria-hidden','true'); }
  document.body.style.overflow='';
}
function posterDataURL(){
  var cv=$('#posterCv');
  if(!cv||typeof cv.toDataURL!=='function') return '';
  try{ return cv.toDataURL('image/png'); }catch(e){ return ''; }
}
function savePoster(){
  var url=posterDataURL();
  if(!url) return false;
  var name='위밀리_'+state.pym+'_시간표.png';
  try{
    var a=document.createElement('a');
    a.href=url; a.download=name; a.rel='noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} },2000);
  }catch(e){ return false; }
  return true;
}
function printPoster(){
  try{ if(window.print) window.print(); }catch(e){}
  return true;
}

/* ══════════ 3호: 송영현황 / 4호: 차량일지 ══════════ */
var TRR={normal:{label:'일반',cap:22},rural:{label:'농어촌',cap:33}};
var TR_GROUPS=['two','three'], TR_REGIONS=['normal','rural'];
var TR_BUCKETS=['both','am','pm','one'];
var TR_PAY={basic:'기본형',ext:'확장형',after:'방과후'};
var TR_DEF_FROM='용인시 기흥구', TR_DEF_TO='위밀리 동백점';
var TR_DIR={am:'등원',pm:'하원'};

function trYear(){ return parseInt(String(state.ym).slice(0,4),10); }
function trYmLbl(ym){ var p=String(ym).split('-'); return p[0]+'년 '+parseInt(p[1],10)+'월'; }
function trMD(date){ return parseInt(date.slice(5,7),10)+'.'+parseInt(date.slice(8),10); }
function trYMD(date){
  var p=String(date).split('-');
  return p[0].slice(2)+'.'+parseInt(p[1],10)+'.'+parseInt(p[2],10)+'.';
}
function trCfgKey(code){ return STORE+'trcfg.'+code; }

function readTrCfg(code){
  var d={group:'two',region:'normal',from:TR_DEF_FROM,to:TR_DEF_TO,vehicleId:''};
  var raw=lsGet(trCfgKey(code));
  if(raw){
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object'){
        if(o.group==='two'||o.group==='three') d.group=o.group;
        if(o.region==='normal'||o.region==='rural') d.region=o.region;
        if(typeof o.from==='string') d.from=o.from;
        if(typeof o.to==='string') d.to=o.to;
        if(typeof o.vehicleId==='string') d.vehicleId=o.vehicleId;
      }
    }catch(e){}
  }
  return d;
}
function writeTrCfg(code,cfg){ lsSet(trCfgKey(code),JSON.stringify(cfg)); }

function svcOf(code,ym){
  if(modeIsAfter()) return 'after';
  var u=userSvcOf(code);
  if(SERVICES[u]) return u;
  var v=lsGet(STORE+'svc.'+code+'.'+ym);
  return SERVICES[v]?v:defaultSvcKey();
}
function dayInfoFor(code,date,ym){
  ym=ym||state.ym;
  var svc=SERVICES[svcOf(code,ym)];
  var saved=null;
  var raw=lsGet(STORE+'day.'+code+'.'+ym+'.'+date);
  if(raw){ try{ var o=JSON.parse(raw); if(o&&typeof o==='object') saved=normalizeDay(o,svc); }catch(e){} }
  var preset=predicateFor(date,svc,code);
  var d=saved||preset||blankDay(svc);
  return {d:d,svc:svc,saved:!!saved,operated:(!!saved||!!preset)};
}
function trKind(d){
  if(!d||d.st==='absent') return 'none';
  if(d.tr==='round') return 'both';
  if(d.tr==='am') return 'am';
  if(d.tr==='pm') return 'pm';
  if(d.tr==='one') return 'one';
  return 'none';
}
function trSpan(list){
  if(!list||!list.length){
    var ds=daysOfMonth(state.ym);
    return trMD(ds[0])+'~'+trMD(ds[ds.length-1]);
  }
  return (list[0]===list[list.length-1])?trMD(list[0]):(trMD(list[0])+'~'+trMD(list[list.length-1]));
}
function trPlace(cfg){
  var f=trimS(cfg.from)||'거주지', t=trimS(cfg.to)||'제공기관';
  return f+' ↔ '+t;
}
function trHasDetail(s){ return /(\d|동|로|길|읍|면|번지)/.test(String(s||'')); }

function trAgg(){
  var cfg=readTrCfg(state.code);
  var both=[],am=[],pm=[],one=[],all=[];
  daysOfMonth(state.ym).forEach(function(date){
    var k=trKind(dayInfoFor(state.code,date,state.ym).d);
    if(k==='both') both.push(date);
    else if(k==='am') am.push(date);
    else if(k==='pm') pm.push(date);
    else if(k==='one') one.push(date);
    if(k!=='none') all.push(date);
  });
  var oneDays=am.length+pm.length+one.length;
  var hours=r1(both.length*1+oneDays*0.5);
  var cap=TRR[cfg.region].cap;
  var pr=readTrPrice(trYear());
  var unit=pr[cfg.group];
  /* 인정시간은 왕복 → 오전 편도 → 오후 편도 → 편도(레거시) 순서로 월 상한까지 배분한다 */
  var rawH={both:r1(both.length),am:r1(am.length*0.5),pm:r1(pm.length*0.5),one:r1(one.length*0.5)};
  var billedH={},costH={},left=cap;
  TR_BUCKETS.forEach(function(k){
    var b=r1(Math.min(left,rawH[k]));
    billedH[k]=b; costH[k]=Math.round(b*unit); left=r1(left-b);
  });
  var billed=r1(billedH.both+billedH.am+billedH.pm+billedH.one);
  var cost=Math.round(costH.both+costH.am+costH.pm+costH.one);
  return {cfg:cfg,svc:svcOf(state.code,state.ym),both:both,am:am,pm:pm,one:one,all:all,
    oneDays:oneDays,hours:hours,cap:cap,billed:billed,over:r1(Math.max(0,hours-cap)),
    rawH:rawH,billedH:billedH,costH:costH,
    price:pr,unit:unit,cost:cost,span:trSpan(all)};
}
function trCostRows(a){
  var out=[];
  if(a.billedH.both>0) out.push({kind:'바우처 (왕복)',h:a.billedH.both,cost:a.costH.both});
  if(a.billedH.am>0) out.push({kind:'바우처 (오전 편도)',h:a.billedH.am,cost:a.costH.am});
  if(a.billedH.pm>0) out.push({kind:'바우처 (오후 편도)',h:a.billedH.pm,cost:a.costH.pm});
  if(a.billedH.one>0) out.push({kind:'바우처 (편도)',h:a.billedH.one,cost:a.costH.one});
  return out;
}
function trRows(a){
  var rows=[], place=trPlace(a.cfg);
  if(a.both.length){
    rows.push({kind:'거주지 ↔ 제공기관 (왕복)',when:trSpan(a.both),place:place,
      calc:'30분×2회(왕복)×'+a.both.length+'일',hours:a.both.length});
  }
  if(a.am.length){
    rows.push({kind:'거주지 → 제공기관 (오전 편도)',when:trSpan(a.am),place:place,
      calc:'30분×1회(오전 편도)×'+a.am.length+'일',hours:r1(a.am.length*0.5)});
  }
  if(a.pm.length){
    rows.push({kind:'제공기관 → 거주지 (오후 편도)',when:trSpan(a.pm),place:place,
      calc:'30분×1회(오후 편도)×'+a.pm.length+'일',hours:r1(a.pm.length*0.5)});
  }
  if(a.one.length){
    rows.push({kind:'거주지 ↔ 제공기관 (편도)',when:trSpan(a.one),place:place,
      calc:'30분×1회(편도)×'+a.one.length+'일',hours:r1(a.one.length*0.5)});
  }
  return rows;
}

/* ── 3호 화면 ── */
function renderTr(){
  var a=trAgg();
  var ml=$('#trMonthLbl'); if(ml) ml.textContent=trYmLbl(state.ym);

  var codes=viewCodes();
  if(codes.indexOf(state.code)<0) state.code=codes[0]||'U01';
  var h='';
  codes.forEach(function(c){
    h+='<button class="pill'+(c===state.code?' on':'')+'" data-code="'+esc(c)+'">'+esc(c)+vtypeTag(c)+'</button>';
  });
  h+='<button class="pill add" data-addcode="1" aria-label="이용자 코드 추가">＋</button>';
  var ce=$('#trCodes'); if(ce) ce.innerHTML=h;

  var kp=$('#trKpi');
  if(kp) kp.innerHTML=
    '<div class="k"><span>왕복</span><b>'+a.both.length+'</b><i>일</i></div>'+
    '<div class="k"><span>오전 편도</span><b>'+a.am.length+'</b><i>일</i></div>'+
    '<div class="k"><span>오후 편도</span><b>'+a.pm.length+'</b><i>일</i></div>'+
    '<div class="k'+(a.over>0?' hot':'')+'"><span>송영시간</span><b>'+fH(a.hours)+'</b><i>h</i></div>'+
    '<div class="k"><span>월 상한</span><b>'+a.cap+'</b><i>h</i></div>';

  var cn=$('#trCapNote');
  if(cn) cn.innerHTML=TRR[a.cfg.region].label+' 제공기관 · 월 <b>'+a.cap+'시간</b>까지 인정 · 인정 <b>'+
    fH(a.billed)+'시간</b> × <b>'+comma(a.unit)+'원</b> = <b>'+comma(a.cost)+'원</b>';

  var ow=$('#trOver');
  if(ow){
    ow.hidden=!(a.over>0);
    ow.innerHTML=(a.over>0)?('월 상한 '+a.cap+'시간을 '+fH(a.over)+'시간 넘었습니다. 서식 비용은 상한 '+a.cap+'시간까지만 반영됩니다.'):'';
  }

  var g='';
  TR_GROUPS.forEach(function(k){
    g+='<button data-trg="'+k+'" class="'+(a.cfg.group===k?'on':'')+'"><b>'+TRG[k].label+'</b><i>'+comma(a.price[k])+'원</i></button>';
  });
  var ge=$('#trGroup'); if(ge) ge.innerHTML=g;

  var rg='';
  TR_REGIONS.forEach(function(k){
    rg+='<button data-treg="'+k+'" class="'+(a.cfg.region===k?'on':'')+'"><b>'+TRR[k].label+'</b><i>월 '+TRR[k].cap+'h</i></button>';
  });
  var re=$('#trRegion'); if(re) re.innerHTML=rg;

  var pay='';
  svcKeysToShow().forEach(function(k){
    pay+='<span class="'+(a.svc===k?'on':'')+'">'+TR_PAY[k]+'</span>';
  });
  var pe=$('#trPay'); if(pe) pe.innerHTML=pay;

  var cs=$('#trCfgSub');
  if(cs) cs.textContent=TRG[a.cfg.group].label+' · '+TRR[a.cfg.region].label+' '+a.cap+'h';

  var fi=$('#trFrom'), ti=$('#trTo');
  if(fi) fi.value=a.cfg.from;
  if(ti) ti.value=a.cfg.to;
  var ah=$('#trAddrHint');
  if(ah) ah.innerHTML=trHasDetail(a.cfg.from)
    ? ('장소: <b>'+esc(trPlace(a.cfg))+'</b>')
    : ('상세주소(동·번지)가 비어 있습니다. 예: <b>용인시 기흥구 보정동 1234</b> — 서식 장소 칸에 그대로 들어갑니다.');

  var veh=findVehicle(a.cfg.vehicleId);
  var vh='<button data-trv="" class="'+(!veh?'on':'')+'"><b>없음</b><i>배정 안 함</i></button>';
  getVehicles().forEach(function(v){
    vh+='<button data-trv="'+esc(v.id)+'" class="'+(a.cfg.vehicleId===v.id?'on':'')+'"><b>'+esc(v.plate||v.model||v.id)+'</b><i>'+esc(v.model||'차종 미입력')+'</i></button>';
  });
  var ve=$('#trVeh');
  if(ve){
    ve.innerHTML=vh;
    if(!getVehicles().length) ve.innerHTML+='<div class="trcap" style="grid-column:1/-1">등록된 차량이 없습니다. <b>4호 차량일지</b>에서 먼저 차량을 등록하세요.</div>';
  }

  var py=$('#trPriceYear'); if(py) py.textContent=trYear()+'년 단가';
  var p2e=$('#trP2'), p3e=$('#trP3');
  if(p2e) p2e.value=String(a.price.two);
  if(p3e) p3e.value=String(a.price.three);
  var pn=$('#trPriceNote');
  if(pn) pn.innerHTML=(a.price.inherited
    ? ('이 해 단가가 없어 <b>'+a.price.year+'년</b> 단가를 그대로 씁니다.')
    : (a.price.configured ? '이 해에 저장된 단가입니다.' : '기본 단가입니다. 해마다 바뀌면 그 해 단가를 저장해 두세요.'))+
    ' 월을 넘겨 해가 바뀌면 그 해 단가를 먼저 찾습니다.';

  renderTrEmpty(a);
  trDocRefresh();
}

function trDocRefresh(){
  var a=trAgg(), rows=trRows(a), pay=TR_PAY[a.svc]||'기본형';
  var gtype=TRG[a.cfg.group].label+' / '+pay;
  var sub=$('#trDocSub'); if(sub) sub.textContent=trYmLbl(state.ym)+' · '+state.code;

  var h='<table class="tform"><colgroup><col style="width:6%"><col style="width:15%"><col style="width:15%"><col style="width:25%"><col style="width:25%"><col style="width:14%"></colgroup>'+
    '<tr><td class="ttl" colspan="3" rowspan="2">'+svcTitle()+' 송영서비스 제공현황<small>'+esc(trYmLbl(state.ym))+'</small></td>'+
    '<td class="th">담당자</td><td class="th">전담관리자</td><td class="th">시설장</td></tr>'+
    '<tr><td class="sig"></td><td class="sig"></td><td class="sig"></td></tr>'+
    '<tr><td class="th">이용자명</td><td colspan="2">'+esc(state.code)+'</td>'+
    '<td class="th">그룹유형 / 급여유형</td><td colspan="2">'+esc(gtype)+'</td></tr>'+
    '<tr><td class="sec" colspan="6">송영서비스 제공 내역</td></tr>'+
    '<tr><td class="th">연번</td><td class="th">구분</td><td class="th">일시 및 시간</td><td class="th">장소</td><td class="th">산출내역</td><td class="th">송영시간</td></tr>';
  if(rows.length){
    rows.forEach(function(r,i){
      h+='<tr><td class="num">'+(i+1)+'</td><td>'+esc(r.kind)+'</td><td class="num">'+esc(r.when)+'</td><td>'+esc(r.place)+'</td><td class="l">'+esc(r.calc)+'</td><td class="num">'+fH(r.hours)+'</td></tr>';
    });
  }else{
    h+='<tr><td class="num">1</td><td colspan="4" class="l">이 달에는 송영 기록이 없습니다</td><td class="num">0</td></tr>';
  }
  h+='<tr><td class="sec" colspan="5">총 송영서비스 이용시간</td><td class="num strong">'+fH(a.hours)+'시간</td></tr></table>';
  var mm=$('#trDocMain'); if(mm) mm.innerHTML=h;

  var crows=trCostRows(a), ch='';
  crows.forEach(function(r,i){
    ch+='<tr><td class="num">'+(i+1)+'</td><td>'+esc(r.kind)+'</td><td class="num">'+fH(r.h)+'시간</td><td>'+fH(r.h)+'시간×'+comma(a.unit)+'원</td><td class="num strong">'+comma(r.cost)+'원</td></tr>';
  });
  if(!crows.length){
    ch+='<tr><td class="num">1</td><td colspan="3" class="l">인정되는 송영시간이 없습니다</td><td class="num strong">0원</td></tr>';
  }
  ch+='<tr><td class="sec" colspan="2">합계</td><td class="num strong">'+fH(a.billed)+'시간</td><td class="strong">'+fH(a.billed)+'시간×'+comma(a.unit)+'원</td><td class="num strong">'+comma(a.cost)+'원</td></tr></table>';
  var c='<table class="tform"><colgroup><col style="width:5%"><col style="width:16%"><col style="width:14%"><col style="width:39%"><col style="width:26%"></colgroup>'+
    '<tr><td class="sec" colspan="5">송영서비스 시간 및 비용</td></tr>'+
    '<tr><td class="th"></td><td class="th">구분</td><td class="th">제공시간</td><td class="th">산출내역*</td><td class="th">비용</td></tr>'+ch;
  var cm=$('#trDocCost'); if(cm) cm.innerHTML=c;

  var f='* 산출내역 = 바우처 제공시간 × 그룹단가<br>'+
    '※ 분 단위는 절사하지 않고 <b>0.5시간 단위</b>까지 인정합니다.<br>'+
    '※ 그룹단가 : 2인그룹('+comma(a.price.two)+'원), 3인그룹('+comma(a.price.three)+'원) — '+trYear()+'년 기준<br>'+
    '※ 급여유형 관계없이 '+TRR[a.cfg.region].label+' 지역 제공기관은 최대 월 '+a.cap+'시간까지 인정'+
    (a.over>0?('<br>※ 실제 기록 '+fH(a.hours)+'시간 중 상한 초과 '+fH(a.over)+'시간은 인정되지 않습니다.'):'');
  var fm=$('#trDocFoot'); if(fm) fm.innerHTML=f;
}

/* ── 3호 이벤트 ── */
function trSavePrice(){
  var p2v=Number(String(($('#trP2')||{}).value||'').replace(/[^0-9]/g,''));
  var p3v=Number(String(($('#trP3')||{}).value||'').replace(/[^0-9]/g,''));
  if(!isFinite(p2v)||!isFinite(p3v)||p2v<=0||p3v<=0) return false;
  writeTrPrice(trYear(),{two:p2v,three:p3v});
  renderTr();
  var pn=$('#trPriceNote');
  if(pn) pn.innerHTML='<b>'+trYear()+'년 단가를 저장했습니다.</b> '+String(pn.innerHTML||'').replace(/^<b>.*?<\/b>\s*/,'');
  toast('✅ '+trYear()+'년 단가 저장됨');
  return true;
}
function onTrClick(ev){
  var el;
  el=ev.target.closest('[data-trg]');
  if(el){
    var cfg=readTrCfg(state.code);
    cfg.group=el.getAttribute('data-trg');
    writeTrCfg(state.code,cfg);
    renderTr();
    return true;
  }
  el=ev.target.closest('[data-treg]');
  if(el){
    var c2=readTrCfg(state.code);
    c2.region=el.getAttribute('data-treg');
    writeTrCfg(state.code,c2);
    renderTr();
    return true;
  }
  el=ev.target.closest('[data-trv]');
  if(el){
    var c3=readTrCfg(state.code);
    c3.vehicleId=el.getAttribute('data-trv')||'';
    writeTrCfg(state.code,c3);
    renderTr();
    return true;
  }
  if(ev.target.closest('[data-addcode]')){ addCode(); return true; }
  if(ev.target.closest('#trPSave')){ trSavePrice(); return true; }
  if(ev.target.closest('#trPrintBtn')){ openTrDoc(); return true; }
  if(ev.target.closest('#trClose')){ closeTrDoc(); return true; }
  if(ev.target.closest('#trSave')){ saveTrDoc(); return true; }
  if(ev.target.closest('#trPrint')){ printTrDoc(); return true; }
  return false;
}
function onTrInput(ev){
  var t=ev.target;
  if(!t||!t.id) return false;
  if(t.id==='trFrom'||t.id==='trTo'){
    var cfg=readTrCfg(state.code);
    if(t.id==='trFrom') cfg.from=t.value; else cfg.to=t.value;
    writeTrCfg(state.code,cfg);
    trDocRefresh();
    var ah=$('#trAddrHint');
    if(ah) ah.innerHTML=trHasDetail(cfg.from)
      ? ('장소: <b>'+esc(trPlace(cfg))+'</b>')
      : ('상세주소(동·번지)가 비어 있습니다. 예: <b>용인시 기흥구 보정동 1234</b> — 서식 장소 칸에 그대로 들어갑니다.');
    return true;
  }
  return false;
}

/* ── 3호 출력 ── */
function drawTrDoc(cv){
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=cv.getContext('2d');
  if(!ctx) return false;
  var W=1654,H=2339;
  cv.width=W; cv.height=H;
  var a=trAgg(), rows=trRows(a), pay=TR_PAY[a.svc]||'기본형';
  var gtype=TRG[a.cfg.group].label+' / '+pay;
  var M=104, CW=W-2*M, INK='#1b1e1a';
  function fr(x,y,w,h,c){ ctx.fillStyle=c||'#3a3a34'; ctx.fillRect(x,y,w,h); }
  function box(x,y,w,h,t){ var k=t||2.4; fr(x,y,w,k); fr(x,y+h-k,w,k); fr(x,y,k,h); fr(x+w-k,y,k,h); }
  function tx(t,x,y,size,weight,align,color){
    ctx.fillStyle=color||INK;
    ctx.font=(weight||'400')+' '+size+'px '+PFONT;
    ctx.textAlign=align||'left';
    ctx.fillText(String(t==null?'':t),x,y);
  }
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H);
  tx('[서식 제25호]',W-M,84,24,'700','right');

  var ty=112, th=200, rw=450, rx=M+CW-rw;
  box(M,ty,CW,th);
  fr(rx,ty,2.4,th);
  fr(rx,ty+66,rw,2.4);
  var hcw=rw/3;
  fr(rx+hcw,ty,2.4,th); fr(rx+hcw*2,ty,2.4,th);
  tx(svcTitle()+' 송영서비스 제공현황',(M+rx)/2,ty+92,40,'700','center');
  tx(trYmLbl(state.ym),(M+rx)/2,ty+156,27,'500','center');
  ['담당자','전담관리자','시설장'].forEach(function(t,i){ tx(t,rx+hcw*i+hcw/2,ty+44,20,'700','center'); });

  var ry=ty+th, rh=86;
  box(M,ry,CW,rh);
  var c1=M+160, c2=c1+300, c3=c2+310;
  fr(c1,ry,2.4,rh); fr(c2,ry,2.4,rh); fr(c3,ry,2.4,rh);
  tx('이용자명',(M+c1)/2,ry+52,23,'700','center');
  tx(state.code,(c1+c2)/2,ry+53,27,'700','center');
  tx('그룹유형 / 급여유형',(c2+c3)/2,ry+52,20,'700','center');
  tx(gtype,(c3+M+CW)/2,ry+53,24,'600','center');

  var sy=ry+rh, shh=58;
  fr(M,sy,CW,shh,'#e4e4dd'); box(M,sy,CW,shh);
  tx('송영서비스 제공 내역',M+CW/2,sy+39,27,'700','center');

  var cols=[70,215,214,355,370,222];
  var hx=M, hy=sy+shh, hh=66, x=0, i2;
  for(i2=0;i2<cols.length;i2++){ fr(hx+x,hy,2.4,hh); x+=cols[i2]; }
  fr(hx+CW-2.4,hy,2.4,hh);
  fr(hx,hy,CW,2.4); fr(hx,hy+hh,CW,2.4);
  var heads=['연번','구분','일시 및 시간','장소','산출내역','송영시간'];
  x=0;
  for(i2=0;i2<heads.length;i2++){ tx(heads[i2],hx+x+cols[i2]/2,hy+42,21,'700','center'); x+=cols[i2]; }

  var n=Math.max(rows.length,5), rowH=78, y=hy+hh;
  for(i2=0;i2<n;i2++){
    var r=rows[i2];
    fr(hx,y,CW,2.4);
    var xx=0, k;
    for(k=0;k<cols.length;k++){ fr(hx+xx,y,2.4,rowH); xx+=cols[k]; }
    fr(hx+CW-2.4,y,2.4,rowH);
    if(r){
      var vals=[
        {t:String(i2+1),a:'center',f:PMONO,s:22},
        {t:r.kind,a:'center',f:PFONT,s:19,split:true},
        {t:r.when,a:'center',f:PMONO,s:20},
        {t:r.place,a:'center',f:PFONT,s:18},
        {t:r.calc,a:'left',f:PFONT,s:18},
        {t:fH(r.hours),a:'center',f:PMONO,s:22}
      ];
      xx=0;
      for(k=0;k<vals.length;k++){
        var v0=vals[k];
        ctx.fillStyle=INK; ctx.font=v0.s+'px '+v0.f; ctx.textAlign=v0.a;
        var maxW=cols[k]-16;
        var lines=v0.split ? String(v0.t).replace(' \(','\u0001(').split('\u0001') : pWrap(ctx,v0.t,maxW,2);
        if(lines.length>1 && v0.a==='center'){
          var cx=hx+xx+cols[k]/2;
          ctx.fillText(lines[0],cx,y+rowH/2-4);
          ctx.font=(v0.s-2)+'px '+v0.f;
          ctx.fillText(lines[1],cx,y+rowH/2+19);
        }else{
          var tx0=(v0.a==='left')?hx+xx+10:hx+xx+cols[k]/2;
          ctx.fillText(lines[0],tx0,y+rowH/2+7);
        }
        xx+=cols[k];
      }
    }
    y+=rowH;
  }
  fr(hx,y,CW,2.4);
  var spanW=cols[0]+cols[1]+cols[2]+cols[3]+cols[4], totH=66;
  fr(hx+spanW,y,2.4,totH);
  fr(hx,y+totH,CW,2.4);
  fr(hx,y,2.4,totH); fr(hx+CW-2.4,y,2.4,totH);
  tx('총 송영서비스 이용시간',hx+spanW/2,y+43,23,'700','center');
  tx(fH(a.hours)+'시간',hx+spanW+cols[5]/2,y+44,26,'700','center');
  y+=totH;

  var sy2=y+40;
  fr(M,sy2,CW,58,'#e4e4dd'); box(M,sy2,CW,58);
  tx('송영서비스 시간 및 비용',M+CW/2,sy2+39,27,'700','center');

  var ccols=[64,240,214,526,402];
  var cy=sy2+58, chh=66;
  x=0;
  for(i2=0;i2<ccols.length;i2++){ fr(M+x,cy,2.4,chh); x+=ccols[i2]; }
  fr(M+CW-2.4,cy,2.4,chh); fr(M,cy,CW,2.4); fr(M,cy+chh,CW,2.4);
  var cheads=['','구분','제공시간','산출내역*','비용'];
  x=0;
  for(i2=0;i2<cheads.length;i2++){ if(cheads[i2]) tx(cheads[i2],M+x+ccols[i2]/2,cy+42,21,'700','center'); x+=ccols[i2]; }

  var ry2=cy+chh, rrh=78;
  var crowList=trCostRows(a);
  if(!crowList.length) crowList=[{kind:'인정되는 송영시간이 없습니다',h:0,cost:0,empty:true}];
  crowList.forEach(function(cr,ci){
    fr(M,ry2,CW,2.4);
    x=0;
    for(i2=0;i2<ccols.length;i2++){ fr(M+x,ry2,2.4,rrh); x+=ccols[i2]; }
    fr(M+CW-2.4,ry2,2.4,rrh);
    var cells=[
      {t:String(ci+1),f:PMONO,s:22,a:'center'},
      {t:cr.kind,f:PFONT,s:20,a:'center'},
      {t:cr.empty?'–':(fH(cr.h)+'시간'),f:PMONO,s:21,a:'center'},
      {t:cr.empty?'–':(fH(cr.h)+'시간×'+comma(a.unit)+'원'),f:PFONT,s:20,a:'left'},
      {t:comma(cr.cost)+'원',f:PMONO,s:22,a:'center'}
    ];
    x=0;
    for(i2=0;i2<cells.length;i2++){
      var cc=cells[i2];
      ctx.fillStyle=INK; ctx.font=cc.s+'px '+cc.f; ctx.textAlign=cc.a;
      var cx0=(cc.a==='left')?M+x+12:M+x+ccols[i2]/2;
      ctx.fillText(pFit(ctx,cc.t,ccols[i2]-16),cx0,ry2+rrh/2+7);
      x+=ccols[i2];
    }
    ry2+=rrh;
  });

  var ty2=ry2, tth=64;
  fr(M,ty2,CW,2.4);
  var sx1=M+ccols[0]+ccols[1], sx2=sx1+ccols[2], sx3=sx2+ccols[3];
  fr(M+ccols[0],ty2,2.4,tth); fr(sx1,ty2,2.4,tth); fr(sx2,ty2,2.4,tth); fr(sx3,ty2,2.4,tth);
  fr(M,ty2+tth,CW,2.4);
  fr(M,ty2,2.4,tth); fr(M+CW-2.4,ty2,2.4,tth);
  tx('합계',(M+sx1)/2,ty2+41,21,'700','center');
  tx(fH(a.billed)+'시간',(sx1+sx2)/2,ty2+41,22,'700','center');
  tx(fH(a.billed)+'시간×'+comma(a.unit)+'원',sx2+12,ty2+41,20,'600','left');
  tx(comma(a.cost)+'원',(sx3+M+CW)/2,ty2+42,24,'700','center');
  y=ty2+tth;

  var fy=y+48;
  tx('* 산출내역 = 바우처 제공시간 × 그룹단가',M,fy,19,'400','left');
  tx('※ 분 단위는 절사하지 않고 0.5시간 단위까지 인정합니다.',M,fy+30,19,'400','left');
  tx('※ 그룹단가 : 2인그룹('+comma(a.price.two)+'원), 3인그룹('+comma(a.price.three)+'원) — '+trYear()+'년 기준',M,fy+60,19,'400','left');
  tx('※ 급여유형 관계없이 '+TRR[a.cfg.region].label+' 지역 제공기관은 최대 월 '+a.cap+'시간까지 인정',M,fy+90,19,'400','left');
  if(a.over>0) tx('※ 실제 기록 '+fH(a.hours)+'시간 중 상한 초과 '+fH(a.over)+'시간은 인정되지 않습니다.',M,fy+120,19,'600','left','#a8412f');
  tx('위밀리(WE:MILY) 동백점 특수지원센터 · '+trYmLbl(state.ym)+' 송영서비스 제공현황',M,H-56,20,'500','left','#6b7064');
  tx('출력 '+ymdOf(new Date()),W-M,H-56,20,'500','right','#6b7064');
  return true;
}
function openTrDoc(){
  var m=$('#trModal'), cv=$('#trCv');
  if(!m||!cv) return false;
  var ok=false;
  try{ ok=drawTrDoc(cv); }catch(e){ ok=false; }
  if(!ok) return false;
  var t=$('#trModalTitle');
  if(t) t.textContent='송영서비스 제공현황 · '+state.code+' · '+trYmLbl(state.ym);
  m.hidden=false; m.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  return true;
}
function closeTrDoc(){
  var m=$('#trModal');
  if(m){ m.hidden=true; m.setAttribute('aria-hidden','true'); }
  document.body.style.overflow='';
}
function trDocURL(){
  var cv=$('#trCv');
  if(!cv||typeof cv.toDataURL!=='function') return '';
  try{ return cv.toDataURL('image/png'); }catch(e){ return ''; }
}
function saveTrDoc(){
  var url=trDocURL();
  if(!url) return false;
  var name='위밀리_송영현황_'+state.code+'_'+state.ym+'.png';
  try{
    var a=document.createElement('a');
    a.href=url; a.download=name; a.rel='noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} },2000);
  }catch(e){ return false; }
  return true;
}
function printTrDoc(){ try{ if(window.print) window.print(); }catch(e){} return true; }

/* ══════════ 4호: 센터 차량 & 운행일지 ══════════ */
function getVehicles(){
  var raw=lsGet(SHARED_ROOT+'vehicles'), out=[];
  if(raw){
    try{
      var a=JSON.parse(raw);
      if(Array.isArray(a)){
        a.forEach(function(v){
          if(v&&typeof v==='object'&&v.id) out.push({id:String(v.id),model:String(v.model||''),plate:String(v.plate||''),driver:String(v.driver||''),helper:String(v.helper||'')});
        });
      }
    }catch(e){}
  }
  return out;
}
function setVehicles(list){ lsSet(SHARED_ROOT+'vehicles',JSON.stringify(list)); }
function findVehicle(id){
  var l=getVehicles();
  for(var i=0;i<l.length;i++){ if(l[i].id===id) return l[i]; }
  return null;
}
function addVehicle(){
  var list=getVehicles(), max=0;
  list.forEach(function(v){ var n=parseInt(String(v.id).replace(/[^0-9]/g,''),10); if(!isNaN(n)&&n>max) max=n; });
  var v={id:'V'+p2(max+1),model:'',plate:'',driver:'',helper:''};
  list.push(v); setVehicles(list);
  return v;
}
function updateVehicleField(id,f,val){
  var list=getVehicles();
  for(var i=0;i<list.length;i++){
    if(list[i].id===id){ list[i][f]=val; setVehicles(list); return true; }
  }
  return false;
}
function removeVehicle(id){
  var list=getVehicles().filter(function(v){ return v.id!==id; });
  setVehicles(list);
  getCodes().forEach(function(c){
    var cfg=readTrCfg(c);
    if(cfg.vehicleId===id){ cfg.vehicleId=''; writeTrCfg(c,cfg); }
  });
  state.veh=list.length?list[0].id:'';
  return true;
}
function vlogKey(vid,date){ return STORE+'vlog.'+vid+'.'+date; }
function readVLog(vid,date){
  var d={am:{},pm:{}};
  var raw=lsGet(vlogKey(vid,date));
  if(raw){
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object'){
        ['am','pm'].forEach(function(k){ if(o[k]&&typeof o[k]==='object') d[k]=o[k]; });
      }
    }catch(e){}
  }
  return d;
}
function writeVLog(vid,date,o){ lsSet(vlogKey(vid,date),JSON.stringify(o)); }
function setVLogField(vid,date,dir,field,val){
  var o=readVLog(vid,date);
  if(!o[dir]||typeof o[dir]!=='object') o[dir]={};
  o[dir][field]=val;
  writeVLog(vid,date,o);
}
function shortFrom(s){
  var p=trimS(s).split(/\s+/).filter(function(x){ return x!==''; });
  var pats=[/(구)$/,/(읍|면)$/,/(시|군)$/];
  for(var k=0;k<pats.length;k++){
    for(var i=0;i<p.length;i++){ if(pats[k].test(p[i])) return p[i]; }
  }
  return p[p.length-1]||'';
}
function shortTo(s){ var p=trimS(s).split(/\s+/); return p[0]||''; }
function vehPlace(codes,v){
  var froms=[], to='';
  codes.forEach(function(c){
    var cf=readTrCfg(c);
    var f=shortFrom(cf.from);
    if(f&&froms.indexOf(f)<0) froms.push(f);
    if(!to) to=shortTo(cf.to);
  });
  if(!froms.length) froms.push('거주지');
  return froms.join('·')+' ↔ '+(to||'제공기관');
}
function dirTime(d,dir){
  var re=(dir==='am')?/등교/:/하교/;
  var found=null;
  ((d&&d.b)||[]).forEach(function(b){ if(!found&&re.test(String((b&&b.t)||''))) found=b; });
  if(found&&found.s&&found.e) return found.s+'~'+found.e;
  return (dir==='am')?'09:30~10:00':'14:30~15:00';
}
function vehRows(v,ym){
  ym=ym||state.ym;
  var rows=[];
  if(!v) return rows;
  var codes=getCodes().filter(function(c){ return readTrCfg(c).vehicleId===v.id; });
  if(!codes.length) return rows;
  daysOfMonth(ym).forEach(function(date){
    var amC=[], pmC=[];
    codes.forEach(function(c){
      var k=trKind(dayInfoFor(c,date,ym).d);
      if(k==='both'||k==='am') amC.push(c);
      if(k==='both'||k==='pm') pmC.push(c);
    });
    if(amC.length) rows.push(mkVehRow(v,date,'am',amC,ym));
    if(pmC.length) rows.push(mkVehRow(v,date,'pm',pmC,ym));
  });
  return rows;
}
function mkVehRow(v,date,dir,codes,ym){
  var log=readVLog(v.id,date)[dir]||{};
  var inf=dayInfoFor(codes[0],date,ym);
  var tm=dirTime(inf.d,dir);
  function pick(f,def){ return Object.prototype.hasOwnProperty.call(log,f)?log[f]:def; }
  return {
    date:date, dir:dir, day:TR_DIR[dir],
    time:tm,
    when:trYMD(date)+' '+tm,
    riders:(codes.length>1)?(codes[0]+' 외 '+(codes.length-1)+'인'):codes[0],
    codes:codes.slice(),
    place:vehPlace(codes,v),
    purpose:TR_DIR[dir],
    driver:pick('driver',v.driver||''),
    helper:pick('helper',v.helper||''),
    note:pick('note','')
  };
}

function renderVehKpi(v,rows){
  if(!rows) rows=vehRows(v);
  var am=0,pm=0,ppl=0;
  rows.forEach(function(r){ if(r.dir==='am') am++; else pm++; ppl+=r.codes.length; });
  var asg=getCodes().filter(function(c){ return readTrCfg(c).vehicleId===v.id; }).length;
  var kp=$('#vKpi');
  if(kp) kp.innerHTML=
    '<div class="k"><span>등원</span><b>'+am+'</b><i>회</i></div>'+
    '<div class="k"><span>하원</span><b>'+pm+'</b><i>회</i></div>'+
    '<div class="k"><span>연인원</span><b>'+ppl+'</b><i>명</i></div>'+
    '<div class="k"><span>배정</span><b>'+asg+'</b><i>명</i></div>';
}
function renderVeh(){
  var list=getVehicles();
  var ml=$('#vMonthLbl'); if(ml) ml.textContent=trYmLbl(state.ym);
  var pl=$('#vPills'), h='';
  list.forEach(function(v){
    h+='<button class="pill'+(state.veh===v.id?' on':'')+'" data-veh="'+esc(v.id)+'">'+esc(v.plate||v.model||v.id)+'</button>';
  });
  h+='<button class="pill add" data-vehadd="1" aria-label="차량 추가">＋</button>';
  if(pl) pl.innerHTML=h;

  if(!list.length){
    state.veh='';
    var ie=$('#vInfo');
    if(ie) ie.innerHTML='<div class="vempty">등록된 차량이 없습니다.<br>위 <b>＋</b>를 눌러 차량(차종·차량번호)을 등록하세요.</div>';
    var se=$('#vInfoSub'); if(se) se.textContent='0대';
    var ae=$('#vAsg'); if(ae) ae.innerHTML='';
    var an=$('#vAsgNote'); if(an) an.textContent='';
    var kp=$('#vKpi'); if(kp) kp.innerHTML='';
    var dm=$('#vDocMain'); if(dm) dm.innerHTML='';
    var df=$('#vDocFoot'); if(df) df.innerHTML='';
    var ds=$('#vDocSub'); if(ds) ds.textContent='';
    var lv=$('#vList'); if(lv) lv.innerHTML='<div class="vempty">등록된 차량이 없습니다.</div>';
    if(!foldTouched.vmanage) FOLD.vmanage=true;
    renderVehEmpty(false);
    foldBadges();
    applyFold('vmanage');
    return;
  }
  var v=null, vIdx=0, vi2;
  for(vi2=0;vi2<list.length;vi2++){ if(list[vi2].id===state.veh){ v=list[vi2]; vIdx=vi2; } }
  if(!v){ v=list[0]; vIdx=0; }
  state.veh=v.id;

  var ie2=$('#vInfo');
  if(ie2) ie2.innerHTML='<div class="vform">'+
    '<label>차종<input id="vModel" value="'+esc(v.model)+'" placeholder="예: 카니발"></label>'+
    '<label>차량번호<input id="vPlate" value="'+esc(v.plate)+'" placeholder="예: 12가 3456"></label>'+
    '<label>기본 운전원<input id="vDriver" value="'+esc(v.driver)+'" placeholder="이름"></label>'+
    '<label>기본 동승자<input id="vHelper" value="'+esc(v.helper)+'" placeholder="선택"></label>'+
    '</div><div class="vacts"><button class="vs" id="vInfoSave">차량 정보 저장</button>'+
    '<button class="vd2" id="vDel">차량 삭제</button></div>';
  var se2=$('#vInfoSub'); if(se2) se2.textContent=list.length+'대 중 '+(vIdx+1)+'번째';

  var vset=viewCodes();
  var asg=vset.filter(function(c){ return readTrCfg(c).vehicleId===v.id; });
  var ah='';
  if(asg.length) asg.forEach(function(c){ ah+='<span>'+esc(c)+'</span>'; });
  else ah='<span class="none">배정된 이용자가 없습니다</span>';
  var ae2=$('#vAsg'); if(ae2) ae2.innerHTML=ah;
  var as2=$('#vAsgSub'); if(as2) as2.textContent=vset.length+'명 중 '+asg.length+'명';
  var an2=$('#vAsgNote');
  if(an2) an2.textContent=asg.length?'이용자별 차량은 3호 송영 설정에서 바꿉니다.':'3호 송영 설정에서 이 차량을 고르면 운행일지가 자동으로 채워집니다.';

  var rows=vehRows(v);
  renderVehKpi(v,rows);
  renderVehList();
  vDocRefresh();
  if(!list.length) FOLD.vmanage=true;
  else if(!foldTouched.vmanage) FOLD.vmanage=false;
  foldBadges();
  applyFold('vmanage');
  renderVehEmpty(rows.length>0);
}
function vDocRefresh(){
  var v=findVehicle(state.veh);
  if(!v){ return; }
  var rows=vehRows(v);
  var sub=$('#vDocSub');
  if(sub) sub.textContent=trYmLbl(state.ym)+' · '+(v.plate||v.model||v.id);

  var h='<div style="max-height:440px;overflow:auto;border-radius:8px">'+
    '<table class="tform"><colgroup><col style="width:5%"><col style="width:17%"><col style="width:13%"><col style="width:22%"><col style="width:8%"><col style="width:9%"><col style="width:9%"><col style="width:8%"><col style="width:9%"></colgroup>'+
    '<tr><td class="ttl" colspan="5" rowspan="2">'+svcTitle()+' 차량운행 일지<small>'+esc(trYmLbl(state.ym))+'</small></td>'+
    '<td class="th">담당자</td><td class="th">전담관리자</td><td class="th" colspan="2">시설장</td></tr>'+
    '<tr><td class="sig"></td><td class="sig"></td><td class="sig" colspan="2"></td></tr>'+
    '<tr><td class="th">차량번호</td><td colspan="2">'+esc(v.plate||'—')+'</td>'+
    '<td class="th">차종</td><td colspan="5">'+esc(v.model||'—')+'</td></tr>'+
    '<tr><td class="sec" colspan="9">'+svcTitle()+' 차량운행 일지</td></tr>'+
    '<tr><td class="th">연번</td><td class="th">일시</td><td class="th">탑승인원</td><td class="th">장소</td><td class="th">운행목적</td><td class="th">운전원</td><td class="th">동승자</td><td class="th">관리자 확인</td><td class="th">비고</td></tr>';
  if(rows.length){
    rows.forEach(function(r,i){
      h+='<tr><td class="num">'+(i+1)+'</td><td class="num">'+esc(r.when)+'</td><td>'+esc(r.riders)+'</td><td class="l">'+esc(r.place)+'</td><td>'+esc(r.purpose)+'</td><td>'+esc(r.driver)+'</td><td>'+esc(r.helper)+'</td><td></td><td class="l">'+esc(r.note)+'</td></tr>';
    });
  }else{
    h+='<tr><td class="num">1</td><td colspan="8" class="l">배정된 이용자나 등·하교 기록이 없습니다</td></tr>';
  }
  h+='</table></div>';
  var dm=$('#vDocMain'); if(dm) dm.innerHTML=h;

  var f='※ 본 서식은 '+svcTitleShort()+'활동 제공 상황에 따라 변경하여 사용 가능<br>'+
    '※ 유류 영수증 등 증빙 첨부 가능<br>'+
    '※ 2호 활동일지의 등교·하교 기록과 3호 차량 배정으로 자동 작성됩니다 — 운전원·동승자·비고는 일자별로 고칠 수 있습니다.';
  var df=$('#vDocFoot'); if(df) df.innerHTML=f;
}

/* ── 일자별 편집 목록 ── */
function renderVehList(){
  var v=findVehicle(state.veh);
  var rows=v?vehRows(v):[];
  var h='';
  if(!rows.length){
    h='<div class="vempty">'+(getVehicles().length?'이 달 운행 기록이 없습니다.':'등록된 차량이 없습니다.')+'</div>';
    var le=$('#vList'); if(le) le.innerHTML=h;
    return;
  }
  rows.forEach(function(r){
    h+='<div class="vcard"><div class="vh"><b>'+esc(trMD(r.date))+'</b>'+
      '<span'+(r.dir==='pm'?' class="pm"':'')+'>'+esc(r.day)+'</span>'+
      '<i>'+esc(r.time)+'</i>'+
      '<em>'+esc(r.riders)+'</em></div>'+
      '<div class="vm">'+esc(r.place)+'</div>'+
      '<div class="vi">'+
        '<input class="vin" data-vdate="'+esc(r.date)+'" data-vdir="'+r.dir+'" data-vf="driver" value="'+esc(r.driver)+'" placeholder="운전원" aria-label="'+esc(r.date)+' '+esc(r.day)+' 운전원">'+
        '<input class="vin" data-vdate="'+esc(r.date)+'" data-vdir="'+r.dir+'" data-vf="helper" value="'+esc(r.helper)+'" placeholder="동승자" aria-label="'+esc(r.date)+' '+esc(r.day)+' 동승자">'+
        '<input class="vin" data-vdate="'+esc(r.date)+'" data-vdir="'+r.dir+'" data-vf="note" value="'+esc(r.note)+'" placeholder="비고 (예: 주유(증빙첨부))" aria-label="'+esc(r.date)+' '+esc(r.day)+' 비고">'+
      '</div></div>';
  });
  var le2=$('#vList'); if(le2) le2.innerHTML=h;
}

/* ── 4호 출력 ── */
function drawVehDoc(cv){
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=cv.getContext('2d');
  if(!ctx) return false;
  var v=findVehicle(state.veh);
  if(!v) return false;
  var W=1654,H=2339;
  cv.width=W; cv.height=H;
  var rows=vehRows(v);
  var M=104, CW=W-2*M, INK='#1b1e1a';
  function fr(x,y,w,h,c){ ctx.fillStyle=c||'#3a3a34'; ctx.fillRect(x,y,w,h); }
  function box(x,y,w,h,t){ var k=t||2.4; fr(x,y,w,k); fr(x,y+h-k,w,k); fr(x,y,k,h); fr(x+w-k,y,k,h); }
  function tx(t,x,y,size,weight,align,color){
    ctx.fillStyle=color||INK;
    ctx.font=(weight||'400')+' '+size+'px '+PFONT;
    ctx.textAlign=align||'left';
    ctx.fillText(String(t==null?'':t),x,y);
  }
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H);
  tx('[서식 제24호]',W-M,84,24,'700','right');

  var ty=112, th=200, rw=450, rx=M+CW-rw;
  box(M,ty,CW,th);
  fr(rx,ty,2.4,th);
  fr(rx,ty+66,rw,2.4);
  var hcw=rw/3;
  fr(rx+hcw,ty,2.4,th); fr(rx+hcw*2,ty,2.4,th);
  tx(svcTitle()+' 차량운행 일지',(M+rx)/2,ty+92,40,'700','center');
  tx(trYmLbl(state.ym),(M+rx)/2,ty+156,27,'500','center');
  ['담당자','전담관리자','시설장'].forEach(function(t,i){ tx(t,rx+hcw*i+hcw/2,ty+44,20,'700','center'); });

  var ry=ty+th, rh=86;
  box(M,ry,CW,rh);
  var c1=M+210, c2=c1+400, c3=c2+80;
  fr(c1,ry,2.4,rh); fr(c2,ry,2.4,rh); fr(c3,ry,2.4,rh);
  tx('차량번호',(M+c1)/2,ry+52,23,'700','center');
  tx(v.plate||'—',(c1+c2)/2,ry+53,26,'700','center');
  tx('차종',(c2+c3)/2,ry+52,23,'700','center');
  tx(v.model||'—',(c3+M+CW)/2,ry+53,25,'600','center');

  var sy=ry+rh, shh=58;
  fr(M,sy,CW,shh,'#e4e4dd'); box(M,sy,CW,shh);
  tx(svcTitle()+' 차량운행 일지',M+CW/2,sy+39,27,'700','center');

  var cols=[66,236,190,356,116,128,128,104,122];
  var hx=M, hy=sy+shh, hh=66, x=0, i2;
  for(i2=0;i2<cols.length;i2++){ fr(hx+x,hy,2.4,hh); x+=cols[i2]; }
  fr(hx+CW-2.4,hy,2.4,hh);
  fr(hx,hy,CW,2.4); fr(hx,hy+hh,CW,2.4);
  var heads=['연번','일시','탑승인원','장소','운행목적','운전원','동승자','관리자 확인','비고'];
  x=0;
  for(i2=0;i2<heads.length;i2++){ tx(heads[i2],hx+x+cols[i2]/2,hy+42,19,'700','center'); x+=cols[i2]; }

  var noteTop=H-330;
  var avail=noteTop-(hy+hh);
  var n=Math.max(rows.length,8);
  var rowH=Math.max(30,Math.min(52,Math.floor(avail/n)));
  var fs=rowH>=44?20:16;
  var y=hy+hh;
  for(i2=0;i2<n;i2++){
    var r=rows[i2];
    if(y+rowH>noteTop) break;
    fr(hx,y,CW,2.4);
    var xx=0,k;
    for(k=0;k<cols.length;k++){ fr(hx+xx,y,2.4,rowH); xx+=cols[k]; }
    fr(hx+CW-2.4,y,2.4,rowH);
    if(r){
      var vals=[
        {t:String(i2+1),f:PMONO,s:fs,a:'center'},
        {t:r.when,f:PMONO,s:fs-2,a:'center'},
        {t:r.riders,f:PFONT,s:fs,a:'center'},
        {t:r.place,f:PFONT,s:fs-2,a:'left'},
        {t:r.purpose,f:PFONT,s:fs,a:'center'},
        {t:r.driver,f:PFONT,s:fs,a:'center'},
        {t:r.helper,f:PFONT,s:fs,a:'center'},
        {t:'',f:PFONT,s:fs,a:'center'},
        {t:r.note,f:PFONT,s:fs-2,a:'left'}
      ];
      xx=0;
      for(k=0;k<vals.length;k++){
        var v0=vals[k];
        if(v0.t===''){ xx+=cols[k]; continue; }
        ctx.fillStyle=INK; ctx.font=v0.s+'px '+v0.f; ctx.textAlign=v0.a;
        var tx0=(v0.a==='left')?hx+xx+8:hx+xx+cols[k]/2;
        ctx.fillText(pFit(ctx,v0.t,cols[k]-12),tx0,y+rowH/2+6);
        xx+=cols[k];
      }
    }
    y+=rowH;
  }
  fr(hx,y,CW,2.4);

  var fy=noteTop+34;
  tx('※ 본 서식은 '+svcTitleShort()+'활동 제공 상황에 따라 변경하여 사용 가능',M,fy,19,'400','left');
  tx('※ 유류 영수증 등 증빙 첨부 가능',M,fy+30,19,'400','left');
  tx('※ 2호 활동일지의 등교·하교 기록과 3호 차량 배정으로 자동 작성 — 총 '+rows.length+'건',M,fy+60,19,'400','left');
  if(rows.length===0) tx('※ 이 달에는 배정된 이용자의 등·하교 기록이 없습니다.',M,fy+90,19,'600','left','#a8412f');
  tx('위밀리(WE:MILY) 동백점 특수지원센터 · '+trYmLbl(state.ym)+' 차량운행 일지 ('+(v.plate||v.model||v.id)+')',M,H-56,20,'500','left','#6b7064');
  tx('출력 '+ymdOf(new Date()),W-M,H-56,20,'500','right','#6b7064');
  return true;
}
function openVehDoc(){
  var m=$('#vModal'), cv=$('#vCv');
  if(!m||!cv) return false;
  var ok=false;
  try{ ok=drawVehDoc(cv); }catch(e){ ok=false; }
  if(!ok) return false;
  var v=findVehicle(state.veh);
  var t=$('#vModalTitle');
  if(t) t.textContent='차량운행 일지 · '+((v&&(v.plate||v.model))||state.veh)+' · '+trYmLbl(state.ym);
  m.hidden=false; m.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  return true;
}
function closeVehDoc(){
  var m=$('#vModal');
  if(m){ m.hidden=true; m.setAttribute('aria-hidden','true'); }
  document.body.style.overflow='';
}
function vehDocURL(){
  var cv=$('#vCv');
  if(!cv||typeof cv.toDataURL!=='function') return '';
  try{ return cv.toDataURL('image/png'); }catch(e){ return ''; }
}
function saveVehDoc(){
  var url=vehDocURL();
  if(!url) return false;
  var v=findVehicle(state.veh);
  var tag=(v&&(v.plate||v.model))?String(v.plate||v.model).replace(/\s+/g,''):'차량';
  var name='위밀리_차량운행일지_'+tag+'_'+state.ym+'.png';
  try{
    var a=document.createElement('a');
    a.href=url; a.download=name; a.rel='noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} },2000);
  }catch(e){ return false; }
  return true;
}
function printVehDoc(){ try{ if(window.print) window.print(); }catch(e){} return true; }

function onVehClick(ev){
  var el;
  el=ev.target.closest('[data-veh]');
  if(el){ state.veh=el.getAttribute('data-veh'); renderVeh(); return true; }
  if(ev.target.closest('[data-vehadd]')){ var nv=addVehicle(); state.veh=nv.id; renderVeh(); return true; }
  if(ev.target.closest('#vInfoSave')){
    renderVeh();
    var s=$('#vInfoSub'); if(s) s.textContent='저장됨';
    toast('✅ 차량 정보 저장됨');
    return true;
  }
  if(ev.target.closest('#vDel')){ removeVehicle(state.veh); renderVeh(); return true; }
  if(ev.target.closest('#vPrintBtn')){ openVehDoc(); return true; }
  if(ev.target.closest('#vClose')){ closeVehDoc(); return true; }
  if(ev.target.closest('#vSave')){ saveVehDoc(); return true; }
  if(ev.target.closest('#vPrint')){ printVehDoc(); return true; }
  return false;
}
function onVehInput(ev){
  var t=ev.target;
  if(!t) return false;
  if(t.getAttribute&&t.getAttribute('data-vdate')){
    var date=t.getAttribute('data-vdate'), dir=t.getAttribute('data-vdir'), k=t.getAttribute('data-vf');
    if(date&&dir&&k){
      setVLogField(state.veh,date,dir,k,t.value);
      vDocRefresh();
    }
    return true;
  }
  if(!t.id) return false;
  var map={vModel:'model',vPlate:'plate',vDriver:'driver',vHelper:'helper'};
  var f=map[t.id];
  if(f){
    updateVehicleField(state.veh,f,t.value);
    var n=$('#vInfoSub'); if(n) n.textContent='저장됨';
    return true;
  }
  return false;
}

/* ══════════ [서식 제13호] 활동계획서 · 활동기록지 ══════════
   보건복지부 주간활동서비스 서식 제13호.
   1호 활동계획(wemily.v1.plan2.*)과 2호 활동기록(wemily.v1.day.*)을 그대로 옮겨
   화면 미리보기 → A4 세로(1654×2339) 이미지 저장·공유 → 인쇄까지 만든다.
   서식 고유 입력칸만 따로 저장한다(성명·제공인력·기관명·작성일자·축소사유). */
var D13_COLS=[56,40,92,446,446,220,52,52,52,52];
var d13Last=null, d13CW={};

function d13YmLbl(ym){ var p=String(ym||state.ym).split('-'); return p[0]+'년 '+parseInt(p[1],10)+'월'; }
function d13NameKey(code){ return STORE+'d13.name.'+(code||state.code); }
/* 제공인력 열쇠는 이용자별 담당 제공인력과 같은 열쇠를 쓴다(한 곳에서 정하면 서식·관리 화면이 함께 바뀐다) */
function d13ProvKey(code){ return provKeyOf(code); }
function d13OrgKey(code){ return STORE+'d13.org.'+(code||state.code); }
function d13DateKey(code,ym){ return STORE+'d13.date.'+(code||state.code)+'.'+(ym||state.ym); }
function d13CutKey(code,ym){ return STORE+'d13.cut.'+(code||state.code)+'.'+(ym||state.ym); }

function d13Meta(code,ym){
  code=code||state.code; ym=ym||state.ym;
  var org=lsGet(d13OrgKey(code)), nm=lsGet(d13NameKey(code)), pv=lsGet(d13ProvKey(code)),
      dt=lsGet(d13DateKey(code,ym)), ct=lsGet(d13CutKey(code,ym));
  return {name:(nm==null?'':nm), prov:(pv==null?'':pv), org:(org==null?'위밀리':org),
    date:(dt==null?'':dt), cut:(ct==null?'':ct)};
}
function d13AutoDate(ym){
  ym=ym||state.ym;
  var ds=daysOfMonth(ym), d=parseYMD(ds[ds.length-1]);
  return d.getFullYear()+'. '+(d.getMonth()+1)+'. '+d.getDate()+'.('+WEEK[d.getDay()]+')';
}
function d13LimitOf(svc){ return (svc&&svc.key==='after')?66:((svc&&svc.target)||132); }
function d13Pct(n,limit){ return limit?(fH(r1((Number(n)||0)/limit*100))+'%'):''; }
function d13SurName(code,ym,meta){
  var n=trimS(meta&&meta.name);
  if(n) return n;
  return trimS(evDisplayName(readEvFor(code||state.code,ym||state.ym)))||(code||state.code);
}

/* 하루 시간표 한 줄 → 서식 한 칸의 문자열 ("10:00–11:30 수영(협) 스위머스") */
function d13BlockText(b,useRange){
  if(!b) return '';
  var s=String(b.s||''), e=String(b.e||'');
  var t=trimS(b.t);
  var tm=(useRange&&e&&s)?(s+'–'+e):s;
  var mk=(b.c==='coop')?('(협)'+(trimS(b.o)?(' '+trimS(b.o)):'')):'';
  return trimS([tm,t,mk].join(' '));
}
function d13BlocksText(list,useRange){
  var out=[];
  (list||[]).forEach(function(b){ var s=d13BlockText(b,useRange); if(s) out.push(s); });
  return out;
}
/* 활동 1개 = 1줄 — 미리보기·인쇄에서도 활동마다 줄을 바꿔 보여 준다 */
function d13CellHtml(list,useRange){
  var a=d13BlocksText(list,useRange!==false);
  return esc(a.join('\n')).replace(/\n/g,'<br>');
}

/* 1호 계획 → 날짜별 계획 시간표 (1호와 같은 buildDay를 그대로 쓴다) */
function d13PlanDays(ym,gid){
  var doc=readPlan(ym,gid), days={}, ok=false;
  var kd=planDoc, kg=planGroup, ky=state.pym;
  planDoc=doc; planGroup=gid; state.pym=ym;
  try{
    daysOfMonth(ym).forEach(function(date){ days[date]=buildDay(date); });
    ok=true;
  }catch(e){ ok=false; }
  finally{ planDoc=kd; planGroup=kg; state.pym=ky; }
  return {doc:doc,days:(ok?days:{})};
}

function d13Rows(code,ym,meta){
  code=code||state.code; ym=ym||state.ym;
  var gid=gidOfCode(code)||((getGroups()[0]||{}).id||'A');
  var pp=d13PlanDays(ym,gid), doc=pp.doc, plans=pp.days;
  var rows=[], sum={i:0,o:0,c:0,tr:0};
  daysOfMonth(ym).forEach(function(date){
    var day=parseInt(date.slice(8),10), dow=parseYMD(date).getDay();
    var weekend=(dow===0||dow===6);
    var hol=(!!HOLIDAYS[date] && doc.autooff.indexOf(date)<0);
    var uoff=(doc.off.indexOf(date)>=0);
    var off=(hol||uoff);
    var inf=dayInfoFor(code,date,ym);
    var dst=statsOf(inf.d);
    /* 기록·시간은 2호에 실제로 저장된 날만 센다(저장 안 된 날은 서식에 빈칸). */
    var operated=(!!inf.saved && !off);   /* 주말이라도 기록을 저장했으면 싣는다 */
    var absent=!!(inf.d&&inf.d.st==='absent');
    var planBlocks=(!off && plans[date] && plans[date].b)?plans[date].b:[];
    var recBlocks=(operated && !absent && inf.d && inf.d.b)?inf.d.b:[];
    var h={i:0,o:0,c:0,tr:0};
    if(operated && !absent) h={i:r1(dst.i),o:r1(dst.o),c:r1(dst.c),tr:r1(dst.tr)};
    sum.i=r1(sum.i+h.i); sum.o=r1(sum.o+h.o); sum.c=r1(sum.c+h.c); sum.tr=r1(sum.tr+h.tr);
    var notes=[];
    if(hol) notes.push((HOLIDAYS[date]||'공휴일')+' 휴관');
    else if(uoff) notes.push('휴관일');
    else if(operated){
      var stt=inf.d.st, nt=trimS(inf.d.note);
      if(stt==='absent') notes.push('(결)'+(nt?(' '+nt):''));
      else if(stt==='early') notes.push('(조)'+(nt?(' '+nt):''));
      else if(stt==='change') notes.push('(변)'+(nt?(' '+nt):''));
      else if(stt==='sub'){
        notes.push('(대) 대체인력'+(trimS(inf.d.nm)?(' '+trimS(inf.d.nm)):'')+' 투입');
        if(nt) notes.push(nt);
      }else if(nt) notes.push(nt);
    }
    /* 서비스제공인력 — 그날 일지에 직접 적은 값만. 적지 않았으면 빈칸으로 출력한다(자동 반영 없음). */
    var prov='';
    if(operated && inf.d) prov=trimS(inf.d.prov);
    rows.push({date:date,day:day,dow:dow,wd:WEEK[dow],weekend:weekend,holiday:hol,off:off,
      operated:operated,saved:!!inf.saved,absent:absent,dash:(operated&&absent),
      planBlocks:planBlocks,recBlocks:recBlocks,notes:notes,prov:prov,h:h});
  });
  var open=0, savedN=0;
  rows.forEach(function(r){ if(!r.weekend && !r.off) open++; if(r.operated) savedN++; });
  return {rows:rows,sum:sum,open:open,savedDays:savedN};
}

function d13Build(code,ym){
  code=code||state.code; ym=ym||state.ym;
  var svc=SERVICES[svcOf(code,ym)]||SERVICES.basic;
  var meta=d13Meta(code,ym);
  var r=d13Rows(code,ym,meta);
  var limit=d13LimitOf(svc);
  var act=r1(r.sum.i+r.sum.o+r.sum.c);
  var b={code:code,ym:ym,svc:svc,meta:meta,rows:r.rows,sum:r.sum,open:r.open,savedDays:r.savedDays,
    limit:limit,act:act,month:parseInt(ym.slice(5,7),10),
    surName:d13SurName(code,ym,meta),
    writeDate:(trimS(meta.date)||d13AutoDate(ym))};
  b.short=r1(Math.max(0,limit-act));
  b.head=(svc.key==='after')?'방과후활동서비스':'주간활동서비스';
  b.title=b.head+' ( '+b.month+' )월  ☑활동계획서  ☑활동기록지';
  b.checks=(svc.key==='after')
    ?[{t:'☑ 월 66시간'}]
    :[{t:(svc.key==='basic'?'☑':'□')+' 월 132시간'},{t:(svc.key==='ext'?'☑':'□')+' 월 176시간'}];
  return b;
}

/* ── 화면 미리보기 ── */
function d13SyncInput(sel,val){
  var el=$(sel);
  if(!el) return;
  var v=String(val==null?'':val);
  if(String(el.value==null?'':el.value)!==v) el.value=v;
}
function renderD13(){
  var main=$('#d13DocMain');
  if(!main) return null;
  var b=d13Build(state.code,state.ym);
  var sub=$('#d13Sub');
  if(sub) sub.textContent=d13YmLbl(b.ym)+' · '+b.code+(b.surName&&b.surName!==b.code?(' '+b.surName):'');
  d13SyncInput('#d13Name',b.meta.name);
  d13SyncInput('#d13Prov',b.meta.prov);
  d13SyncInput('#d13Org',b.meta.org);
  d13SyncInput('#d13Date',b.meta.date);
  d13SyncInput('#d13Cut',b.meta.cut);
  var el;
  el=$('#d13Name'); if(el) el.setAttribute('placeholder',b.code);
  el=$('#d13Date'); if(el) el.setAttribute('placeholder',d13AutoDate(b.ym));

  var h='<table class="tform d13sum"><colgroup>'+
    '<col style="width:13%"><col style="width:20%"><col style="width:18%"><col style="width:21%"><col style="width:13%"><col style="width:15%">'+
    '</colgroup>'+
    '<tr><td class="th">수급자<br>(성명)</td><td>'+esc(b.surName)+'</td>'+
      '<td class="th">작성일자</td><td class="num">'+esc(b.writeDate)+'</td>'+
      '<td class="th">서비스 제공자<br>(제공인력, 대체인력)</td><td>'+esc(b.meta.prov)+'</td></tr>'+
    '<tr><td class="th" rowspan="2">수급시간</td><td rowspan="2">'+
      b.checks.map(function(c){ return esc(c.t); }).join('<br>')+'</td>'+
      '<td class="th">자체 내부프로그램 이용시간</td><td class="num">월 '+fH(b.sum.i)+' 시간</td>'+
      '<td class="num" colspan="2">'+d13Pct(b.sum.i,b.limit)+'</td></tr>'+
    '<tr><td class="th">자체 외부프로그램 이용시간</td><td class="num">월 '+fH(b.sum.o)+' 시간</td>'+
      '<td class="num" colspan="2">'+d13Pct(b.sum.o,b.limit)+'</td></tr>'+
    '<tr><td class="th">총 계획시간</td><td class="num">월 '+fH(b.act)+' 시간</td>'+
      '<td class="th">협력기관 이용시간</td><td class="num">월 '+fH(b.sum.c)+' 시간</td>'+
      '<td class="num" colspan="2">'+d13Pct(b.sum.c,b.limit)+'</td></tr>'+
    '<tr><td class="th">계획시간 축소 사유</td><td colspan="2" class="l">'+esc(b.meta.cut)+'</td>'+
      '<td class="th">송영서비스 이용시간</td><td class="num">월 '+fH(b.sum.tr)+' 시간</td>'+
      '<td class="num">'+d13Pct(b.sum.tr,b.limit)+'</td></tr>'+
    '</table>';

  h+='<table class="tform d13day"><colgroup>'+
    '<col style="width:5%"><col style="width:4%"><col style="width:8%"><col style="width:26%"><col style="width:26%"><col style="width:14%">'+
    '<col style="width:4.25%"><col style="width:4.25%"><col style="width:4.25%"><col style="width:4.25%"></colgroup>'+
    '<tr><td class="th" rowspan="2">날짜</td><td class="th" rowspan="2">요일</td>'+
      '<td class="th" rowspan="2">서비스<br>제공자</td><td class="th" rowspan="2">활동계획</td>'+
      '<td class="th" rowspan="2">활동기록</td><td class="th" rowspan="2">특이사항</td>'+
      '<td class="th" colspan="4">활동시간</td></tr>'+
    '<tr><td class="th">내부</td><td class="th">외부</td><td class="th">협력</td><td class="th">송영</td></tr>';
  b.rows.forEach(function(r){
    var pl=r.off?'휴관':d13CellHtml(r.planBlocks,true);
    var rc=r.dash?'–':d13CellHtml(r.recBlocks,true);
    h+='<tr class="'+(r.weekend?'we':'')+(r.dash?' ab':'')+'">'+
      '<td class="num">'+r.day+'</td><td class="num">'+r.wd+'</td><td>'+esc(r.prov)+'</td>'+
      '<td class="l">'+pl+'</td><td class="l">'+rc+'</td>'+
      '<td class="l">'+esc(r.notes.join(' '))+'</td>'+
      '<td class="num">'+(r.operated?fH(r.h.i):'')+'</td>'+
      '<td class="num">'+(r.operated?fH(r.h.o):'')+'</td>'+
      '<td class="num">'+(r.operated?fH(r.h.c):'')+'</td>'+
      '<td class="num">'+(r.operated?fH(r.h.tr):'')+'</td></tr>';
  });
  h+='<tr><td class="sec" colspan="6">합계</td>'+
    '<td class="num strong">'+fH(b.sum.i)+'</td><td class="num strong">'+fH(b.sum.o)+'</td>'+
    '<td class="num strong">'+fH(b.sum.c)+'</td><td class="num strong">'+fH(b.sum.tr)+'</td></tr>'+
    '</table>';
  main.innerHTML=h;

  var foot=$('#d13DocFoot');
  if(foot){
    foot.innerHTML='※ 협력기관 이용 프로그램은 구분이 가능하도록 프로그램 옆에 (협) 표시를 해야 한다.<br>'+
      '※ 활동계획 변경 시 특이사항 란에 기재해야 한다. (이용자 부장, 제공인력 변경, 프로그램 변경 등)<br>'+
      '※ 외부활동 계산 : (자체 외부프로그램 이용시간 + 협력기관 이용시간) / 총 수급시간'+
      (b.savedDays<b.open?('<span class="d13hint">이 달 운영일 '+b.open+'일 중 <b>2호 기록이 저장된 날은 '+
        b.savedDays+'일</b>입니다 — 저장하지 않은 날은 활동기록·활동시간이 빈칸으로 나갑니다.</span>'):'')+
      (b.short>0?('<span class="d13hint">수급시간 '+fH(b.limit)+'시간보다 '+fH(b.short)+
        '시간 적습니다 — 위 입력칸의 <b>계획시간 축소 사유</b>를 적어 두세요.</span>'):'');
  }
  return b;
}

/* ── 캔버스: 글자 폭 재기 · 줄바꿈 ── */
function d13CharW(ctx,ch,fs){
  var k=fs+'|'+ch;
  if(Object.prototype.hasOwnProperty.call(d13CW,k)) return d13CW[k];
  ctx.font='400 '+fs+'px '+PFONT;
  var w=0;
  try{ w=ctx.measureText(ch).width; }catch(e){ w=0; }
  if(!w||!isFinite(w)) w=fs*0.55;
  d13CW[k]=w;
  return w;
}
function d13StrW(ctx,s,fs){
  s=String(s==null?'':s);
  var w=0;
  for(var i=0;i<s.length;i++) w+=d13CharW(ctx,s.charAt(i),fs);
  return w;
}
function d13WrapW(ctx,text,maxW,fs){
  var s=String(text==null?'':text);
  if(!s) return [];
  if(d13StrW(ctx,s,fs)<=maxW) return [s];
  var out=[], cur='', w=0, ch, cw, sp;
  for(var i=0;i<s.length;i++){
    ch=s.charAt(i);
    if(ch==='\n'){ out.push(cur); cur=''; w=0; continue; }
    cw=d13CharW(ctx,ch,fs);
    if(w+cw>maxW && cur!==''){
      sp=cur.lastIndexOf(' ');
      if(sp>0){
        out.push(cur.slice(0,sp));
        cur=cur.slice(sp+1)+ch;
        w=d13StrW(ctx,cur,fs);
      }else{ out.push(cur); cur=ch; w=cw; }
    }else{ cur+=ch; w+=cw; }
  }
  if(cur!=='') out.push(cur);
  return out.length?out:[s];
}

/* ── 캔버스: 서식 제13호 그리기 (A4 세로 1654×2339) ── */
function drawD13Doc(cv){
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=cv.getContext('2d');
  if(!ctx) return false;
  var W=1654, H=2339;
  cv.width=W; cv.height=H;
  var b=d13Build(state.code,state.ym);
  var M=72, CW=W-2*M, INK='#1b1e1a', DIM='#6e7369', LINE='#3a3a34';
  function fr(x,y,w,h,c){ ctx.fillStyle=c||LINE; ctx.fillRect(x,y,w,h); }
  function tx(t,x,y,size,weight,align,color){
    ctx.fillStyle=color||INK;
    ctx.font=(weight||'400')+' '+size+'px '+PFONT;
    ctx.textAlign=align||'left';
    ctx.fillText(String(t==null?'':t),x,y);
  }
  function fitSize(lines,fs,maxW){
    var f=fs, guard=0;
    while(guard++<12){
      var over=false;
      for(var i=0;i<lines.length;i++){ if(d13StrW(ctx,lines[i],f)>maxW){ over=true; break; } }
      if(!over||f<=8) break;
      f-=1;
    }
    return f;
  }
  function cellText(x,y,w,h,txt,fs,weight,align,color){
    var lines=String(txt==null?'':txt).split('\n');
    var f=fitSize(lines,fs,w-10);
    var lh=f*1.2;
    var base=y+h/2-(lines.length-1)*lh/2+f*0.36;
    for(var i=0;i<lines.length;i++){
      tx(lines[i],(align==='left')?(x+6):x+w/2,base+i*lh,f,weight||'400',align||'center',color);
    }
  }

  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H);

  /* 표제 */
  tx('[서식 제13호]',W-M,70,22,'700','right');
  var tfs=42;
  while(tfs>22 && d13StrW(ctx,b.title,tfs)>CW-20) tfs-=2;
  tx(b.title,M+CW/2,132,tfs,'700','center');

  /* 상단 요약표 */
  var fw=[0.13,0.20,0.18,0.21,0.13], cw=[], cy0=162, cx=[], i, cy;
  for(i=0;i<fw.length;i++) cw.push(Math.round(CW*fw[i]));
  cw.push(CW-cw[0]-cw[1]-cw[2]-cw[3]-cw[4]);
  cy=0;
  for(i=0;i<cw.length;i++){ cx.push(cy); cy+=cw[i]; }
  var RH=[54,36,36,36,36], rowY=[], acc=0;
  for(i=0;i<RH.length;i++){ rowY.push(acc); acc+=RH[i]; }

  var CELLS=[
    [0,0,1,1,'수급자\n(성명)',1],[0,1,1,1,b.surName,null],
    [0,2,1,1,'작성일자',1],[0,3,1,1,b.writeDate,null],
    [0,4,1,1,'서비스 제공자\n(제공인력, 대체인력)',1],[0,5,1,1,b.meta.prov,null],
    [1,0,1,2,'수급시간',1],
    [1,1,1,2,b.checks.map(function(c){ return c.t; }).join('\n'),null],
    [1,2,1,1,'자체 내부프로그램 이용시간',1],[1,3,1,1,'월 '+fH(b.sum.i)+' 시간',null],
    [1,4,2,1,d13Pct(b.sum.i,b.limit),null],
    [2,2,1,1,'자체 외부프로그램 이용시간',1],[2,3,1,1,'월 '+fH(b.sum.o)+' 시간',null],
    [2,4,2,1,d13Pct(b.sum.o,b.limit),null],
    [3,0,1,1,'총 계획시간',1],[3,1,1,1,'월 '+fH(b.act)+' 시간',null],
    [3,2,1,1,'협력기관 이용시간',1],[3,3,1,1,'월 '+fH(b.sum.c)+' 시간',null],
    [3,4,2,1,d13Pct(b.sum.c,b.limit),null],
    [4,0,1,1,'계획시간 축소 사유',1],[4,1,2,1,b.meta.cut,null],
    [4,3,1,1,'송영서비스 이용시간',1],[4,4,1,1,'월 '+fH(b.sum.tr)+' 시간',null],
    [4,5,1,1,d13Pct(b.sum.tr,b.limit),null]
  ];
  CELLS.forEach(function(c){
    var r=c[0], col=c[1], sp=c[2], rp=c[3], txt=c[4], isTh=c[5];
    var x=M+cx[col], w=0, h=0, k;
    for(k=0;k<sp;k++) w+=cw[col+k];
    for(k=0;k<rp;k++) h+=RH[r+k];
    var y=cy0+rowY[r];
    fr(x,y,w,2.2); fr(x,y+h-2.2,w,2.2); fr(x,y,2.2,h); fr(x+w-2.2,y,2.2,h);
    cellText(x,y,w,h,txt,isTh?15:17,isTh?'700':'500','center');
  });

  /* 일별 표 */
  var ty=cy0+acc+14;
  var cols=D13_COLS.slice(0,9), csum=0;
  for(i=0;i<cols.length;i++) csum+=cols[i];
  cols.push(CW-csum);
  var hh=66, xLeft=M+cols[0]+cols[1]+cols[2]+cols[3]+cols[4]+cols[5];
  fr(M,ty,CW,2.2);
  fr(M,ty+hh,CW,2.2);
  var xacc=0;
  for(i=0;i<cols.length;i++){
    if(i<6) fr(M+xacc,ty,2.2,hh);
    else fr(M+xacc,ty+24,2.2,hh-24);
    xacc+=cols[i];
  }
  fr(M+0,ty,2.2,hh); fr(M+CW-2.2,ty,2.2,hh);
  fr(xLeft,ty+24,CW-(xLeft-M),2.2);
  var heads=['날짜','요일','서비스\n제공자','활동계획','활동기록','특이사항'];
  var hx=M;
  heads.forEach(function(t,j){
    var lines=t.split('\n'), lh=17, base=ty+hh/2-(lines.length-1)*lh/2+6;
    for(var q=0;q<lines.length;q++) tx(lines[q],hx+cols[j]/2,base+q*lh,(j>=3?15:16),'700','center');
    hx+=cols[j];
  });
  tx('활동시간',xLeft+(CW-(xLeft-M))/2,ty+18,13,'700','center');
  var subs=['내부','외부','협력','송영'], xg=xLeft;
  subs.forEach(function(t,j){ tx(t,xg+cols[6+j]/2,ty+50,13,'700','center'); xg+=cols[6+j]; });

  var bodyTop=ty+hh, sumH=42;
  var footH=72, confH=36, signH=96, tailH=32, BOTTOM=44;
  var tailNeed=footH+confH+signH+tailH+BOTTOM;
  var bodyAvail=H-tailNeed-bodyTop-sumH;
  var wPlan= cols[3]-12, wRec=cols[4]-12, wNote=cols[5]-8;
  var PAGEPX=2339;   /* A4 세로 1장 = 1654×2339 */

  /* 활동계획·활동기록은 활동 1개 = 1줄. 시각(09:30–11:30)도 그대로 적는다. */
  function cellLines(r,kind,useRange,fs){
    var txt, mw;
    if(kind==='plan'){ txt=(r.off?['휴관']:d13BlocksText(r.planBlocks,useRange)); mw=wPlan; }
    else if(kind==='rec'){ txt=(r.dash?['–']:d13BlocksText(r.recBlocks,useRange)); mw=wRec; }
    else { txt=r.notes; mw=wNote; }
    var out=[];
    for(var i2=0;i2<txt.length;i2++){
      var ls=d13WrapW(ctx,txt[i2],mw,fs);
      for(var j2=0;j2<ls.length;j2++) out.push(ls[j2]);
    }
    return out;
  }
  function layoutAt(fs){
    var lh2=Math.round(fs*1.28), rowsL=[], tot2=0;
    for(var ri=0;ri<b.rows.length;ri++){
      var rr=b.rows[ri];
      var pl=cellLines(rr,'plan',true,fs);
      var rc=cellLines(rr,'rec',true,fs);
      var nt=cellLines(rr,'note',true,fs);
      var n=Math.max(pl.length,rc.length,nt.length,1);
      var rh2=Math.max(24,n*lh2+12);
      rowsL.push({h:rh2,pl:pl,rc:rc,nt:nt,r:rr});
      tot2+=rh2;
    }
    return {fs:fs,lh:lh2,rows:rowsL,total:tot2};
  }
  /* 읽기 좋은 크기(본문 15px)로 먼저 배치하고, A4 한 장에 안 들어가면 자르지 않고 캔버스를 세로로 늘린다.
     (4장을 넘길 만큼 빽빽할 때만 13px까지 낮춰 본다 — 그래도 넘치면 그대로 늘린다.) */
  var lay=layoutAt(15);
  var need=bodyTop+lay.total+sumH+tailNeed;
  if(need>PAGEPX*4){
    var small=layoutAt(13), need13=bodyTop+small.total+sumH+tailNeed;
    if(need13<need){ lay=small; need=need13; }
  }
  if(need>H){ H=Math.ceil(need); cv.height=H; }
  bodyAvail=H-tailNeed-bodyTop-sumH;
  if(lay.total<bodyAvail){
    var add=(bodyAvail-lay.total)/b.rows.length;
    lay.rows.forEach(function(x){ x.h+=add; });
    lay.total=bodyAvail;
  }
  d13Last={fs:lay.fs,lh:lay.lh,flow:false,range:true,total:lay.total,avail:bodyAvail,
    rows:b.rows.length,clipped:false,taller:(H>PAGEPX),h:H,page:PAGEPX,
    pages:Math.max(1,Math.ceil(H/PAGEPX)),title:b.title};
  try{ window.__d13Last=d13Last; }catch(e){}

  var y=bodyTop;
  lay.rows.forEach(function(x){
    var r=x.r, xi=0, k2;
    fr(M,y,CW,2.2);
    for(k2=0;k2<cols.length;k2++){ fr(M+xi,y,2.2,x.h); xi+=cols[k2]; }
    fr(M+CW-2.2,y,2.2,x.h);
    var colX=M;
    tx(String(r.day),colX+cols[0]/2,y+x.h/2+6,15,'500','center',r.weekend?DIM:INK); colX+=cols[0];
    tx(r.wd,colX+cols[1]/2,y+x.h/2+6,15,'500','center',r.weekend?DIM:INK); colX+=cols[1];
    var pv=r.prov||'', pfs=14;
    while(pfs>9 && d13StrW(ctx,pv,pfs)>cols[2]-8) pfs-=1;
    while(pv.length>1 && d13StrW(ctx,pv,pfs)>cols[2]-8) pv=pv.slice(0,pv.length-1);
    tx(pv,colX+cols[2]/2,y+x.h/2+6,pfs,'500','center',INK); colX+=cols[2];
    /* 활동계획 · 활동기록 · 특이사항 (여러 줄 가운데 정렬) */
    [['plan',x.pl],['rec',x.rc],['nt',x.nt]].forEach(function(pair,j3){
      var lines=pair[1], wcol=cols[3+j3], cx3=colX;
      colX+=wcol;
      if(!lines.length) return;
      var lh2=lay.lh, base=y+x.h/2-(lines.length-1)*lh2/2+lay.fs*0.36;
      for(var q=0;q<lines.length;q++){
        tx(lines[q],cx3+6,base+q*lh2,lay.fs,'400','left',INK);
      }
    });
    /* colX는 위에서 세 칸만큼 이미 넘어갔다 */
    var hv=[r.operated?fH(r.h.i):'',r.operated?fH(r.h.o):'',r.operated?fH(r.h.c):'',r.operated?fH(r.h.tr):''];
    for(var hi=0;hi<4;hi++){
      tx(hv[hi],colX+cols[6+hi]/2,y+x.h/2+6,15,'500','center',INK);
      colX+=cols[6+hi];
    }
    y+=x.h;
  });
  fr(M,y,CW,2.2);

  /* 합계 행 */
  var sx=0, sx6=M+cols[0]+cols[1]+cols[2]+cols[3]+cols[4]+cols[5];
  for(i=0;i<cols.length;i++){ fr(M+sx,y,2.2,sumH); sx+=cols[i]; }
  fr(M+CW-2.2,y,2.2,sumH);
  fr(M,y+sumH,CW,2.2);
  tx('합계',M+(sx6-M)/2,y+sumH/2+6,16,'700','center');
  var sums=[fH(b.sum.i),fH(b.sum.o),fH(b.sum.c),fH(b.sum.tr)], sx2=sx6;
  for(i=0;i<4;i++){
    tx(sums[i],sx2+cols[6+i]/2,y+sumH/2+6,16,'700','center');
    sx2+=cols[6+i];
  }
  y+=sumH;

  /* 하단 주석 · 확인 문구 · 서명 */
  var bottomTop=H-(footH+confH+signH+tailH+BOTTOM);
  var fy=bottomTop+18;
  tx('※ 협력기관 이용 프로그램은 구분이 가능하도록 프로그램 옆에 (협) 표시를 해야 한다.',M,fy,15,'400','left');
  tx('※ 활동계획 변경 시 특이사항 란에 기재해야 한다. (이용자 부장, 제공인력 변경, 프로그램 변경 등)',M,fy+22,15,'400','left');
  tx('※ 외부활동 계산 : (자체 외부프로그램 이용시간 + 협력기관 이용시간) / 총 수급시간',M,fy+44,15,'400','left');
  var confY=fy+44+34;
  tx('제공기관으로부터 월별 활동계획을 안내받았으며, 그에 따라 활동이 진행되었음을 확인합니다.',M+CW/2,confY,16,'500','center');
  var dsLast=daysOfMonth(b.ym), lastName=parseYMD(dsLast[dsLast.length-1]);
  tx(lastName.getFullYear()+' 년    '+(lastName.getMonth()+1)+' 월    '+lastName.getDate()+' 일',
    M+CW-60,confY+32,15,'400','right');
  tx('제공기관명',M+CW-360,confY+64,15,'500','left');
  tx(b.meta.org||'',M+CW-150,confY+64,16,'500','right');
  tx('(인)',M+CW,confY+64,15,'400','right');
  tx('이용자(혹은 보호자)명',M+CW-360,confY+96,15,'500','left');
  tx(b.surName||'',M+CW-150,confY+96,16,'500','right');
  tx('(인)',M+CW,confY+96,15,'400','right');
  tx('* 이용자 및 보호자용 시간표로 제공 가능',M,confY+132,15,'500','left');
  tx((b.meta.org||'위밀리')+' · '+d13YmLbl(b.ym)+' 활동계획서·활동기록지 · 출력 '+ymdOf(new Date()),
    M,H-18,13,'400','left','#8b9185');
  return true;
}

/* ── 인쇄용 표: 캔버스와 같은 내용을 HTML 표로 만든다(긴 표는 다음 쪽으로 이어짐) ── */
function d13PrintHtml(b){
  b=b||d13Build(state.code,state.ym);
  var h='';
  h+='<div class="d13p">';
  h+='<div class="no">[서식 제13호]</div>';
  h+='<h1>'+esc(b.title)+'</h1>';
  h+='<table><colgroup>'+
    '<col style="width:13%"><col style="width:20%"><col style="width:18%"><col style="width:21%"><col style="width:13%"><col style="width:15%">'+
    '</colgroup><tbody>'+
    '<tr><td class="th">수급자<br>(성명)</td><td>'+esc(b.surName)+'</td>'+
      '<td class="th">작성일자</td><td>'+esc(b.writeDate)+'</td>'+
      '<td class="th">서비스 제공자<br>(제공인력, 대체인력)</td><td>'+esc(b.meta.prov)+'</td></tr>'+
    '<tr><td class="th" rowspan="2">수급시간</td><td rowspan="2">'+
      b.checks.map(function(c){ return esc(c.t); }).join('<br>')+'</td>'+
      '<td class="th">자체 내부프로그램 이용시간</td><td>월 '+fH(b.sum.i)+' 시간</td>'+
      '<td colspan="2">'+d13Pct(b.sum.i,b.limit)+'</td></tr>'+
    '<tr><td class="th">자체 외부프로그램 이용시간</td><td>월 '+fH(b.sum.o)+' 시간</td>'+
      '<td colspan="2">'+d13Pct(b.sum.o,b.limit)+'</td></tr>'+
    '<tr><td class="th">총 계획시간</td><td>월 '+fH(b.act)+' 시간</td>'+
      '<td class="th">협력기관 이용시간</td><td>월 '+fH(b.sum.c)+' 시간</td>'+
      '<td colspan="2">'+d13Pct(b.sum.c,b.limit)+'</td></tr>'+
    '<tr><td class="th">계획시간 축소 사유</td><td colspan="2">'+esc(b.meta.cut)+'</td>'+
      '<td class="th">송영서비스 이용시간</td><td>월 '+fH(b.sum.tr)+' 시간</td>'+
      '<td>'+d13Pct(b.sum.tr,b.limit)+'</td></tr>'+
    '</tbody></table>';
  h+='<table><colgroup>'+
    '<col style="width:5%"><col style="width:4%"><col style="width:8%"><col style="width:26%"><col style="width:26%"><col style="width:14%">'+
    '<col style="width:4.25%"><col style="width:4.25%"><col style="width:4.25%"><col style="width:4.25%"></colgroup>'+
    '<thead>'+
      '<tr><th rowspan="2">날짜</th><th rowspan="2">요일</th><th rowspan="2">서비스<br>제공자</th>'+
      '<th rowspan="2">활동계획</th><th rowspan="2">활동기록</th><th rowspan="2">특이사항</th>'+
      '<th colspan="4">활동시간</th></tr>'+
      '<tr><th>내부</th><th>외부</th><th>협력</th><th>송영</th></tr>'+
    '</thead><tbody>';
  b.rows.forEach(function(r){
    h+='<tr><td class="num">'+r.day+'</td><td class="num">'+r.wd+'</td>'+
      '<td>'+esc(r.prov)+'</td>'+
      '<td class="l">'+(r.off?'휴관':d13CellHtml(r.planBlocks,true))+'</td>'+
      '<td class="l">'+(r.dash?'–':d13CellHtml(r.recBlocks,true))+'</td>'+
      '<td class="l">'+esc(r.notes.join(' '))+'</td>'+
      '<td class="num">'+(r.operated?fH(r.h.i):'')+'</td>'+
      '<td class="num">'+(r.operated?fH(r.h.o):'')+'</td>'+
      '<td class="num">'+(r.operated?fH(r.h.c):'')+'</td>'+
      '<td class="num">'+(r.operated?fH(r.h.tr):'')+'</td></tr>';
  });
  h+='<tr><td colspan="6" class="th">합계</td><td class="num strong">'+fH(b.sum.i)+'</td>'+
     '<td class="num strong">'+fH(b.sum.o)+'</td><td class="num strong">'+fH(b.sum.c)+'</td>'+
     '<td class="num strong">'+fH(b.sum.tr)+'</td></tr></tbody></table>';
  h+='<div class="note">※ 협력기관 이용 프로그램은 구분이 가능하도록 프로그램 옆에 (협) 표시를 해야 한다.<br>'+
     '※ 활동계획 변경 시 특이사항 란에 기재해야 한다. (이용자 부장, 제공인력 변경, 프로그램 변경 등)<br>'+
     '※ 외부활동 계산 : (자체 외부프로그램 이용시간 + 협력기관 이용시간) / 총 수급시간</div>';
  var ds=daysOfMonth(b.ym), last=parseYMD(ds[ds.length-1]);
  h+='<div class="sign">'+
     '<p class="conf">제공기관으로부터 월별 활동계획을 안내받았으며, 그에 따라 활동이 진행되었음을 확인합니다.</p>'+
     '<p class="date">'+last.getFullYear()+' 년    '+(last.getMonth()+1)+' 월    '+last.getDate()+' 일</p>'+
     '<table><tbody>'+
       '<tr><td>제공기관명</td><td class="r">'+esc(b.meta.org||'위밀리')+'</td><td class="r">(인)</td></tr>'+
       '<tr><td>이용자(혹은 보호자)명</td><td class="r">'+esc(b.surName)+'</td><td class="r">(인)</td></tr>'+
     '</tbody></table>'+
     '<p>* 이용자 및 보호자용 시간표로 제공 가능</p>'+
     '</div>';
  h+='<div class="foot">'+esc((b.meta.org||'위밀리')+' · '+d13YmLbl(b.ym)+' 활동계획서·활동기록지 · 출력 '+ymdOf(new Date()))+'</div>';
  h+='</div>';
  return h;
}
function endD13Print(){
  try{ if(document.body && document.body.classList) document.body.classList.remove('d13printing'); }catch(e){}
  var a=$('#d13PrintArea');
  if(a){ a.hidden=true; a.innerHTML=''; }
  try{ window.onafterprint=null; }catch(e){}
  return true;
}

function openD13Doc(){
  var m=$('#d13Modal'), cv=$('#d13Cv');
  if(!m||!cv) return false;
  var ok=false;
  try{ ok=drawD13Doc(cv); }catch(e){ ok=false; }
  if(!ok) return false;
  var t=$('#d13ModalTitle');
  if(t) t.textContent='[서식 제13호] 활동계획서·활동기록지 · '+state.code+' · '+d13YmLbl(state.ym);
  var hint=$('#d13Hint');
  if(hint) hint.textContent=(d13Last&&d13Last.taller)
    ? ('활동을 한 줄씩 담아 A4보다 세로로 길게(약 '+d13Last.pages+'장) 만들었습니다 — 인쇄하기를 누르면 표로 나누어 인쇄됩니다.')
    : '이미지로 저장하거나 인쇄하기로 바로 뽑을 수 있습니다.';
  m.hidden=false; m.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  return true;
}
function closeD13Doc(){
  var m=$('#d13Modal');
  if(m){ m.hidden=true; m.setAttribute('aria-hidden','true'); }
  document.body.style.overflow='';
}
function d13DocURL(){
  var cv=$('#d13Cv');
  if(!cv||typeof cv.toDataURL!=='function') return '';
  try{ return cv.toDataURL('image/png'); }catch(e){ return ''; }
}
function saveD13Doc(){
  var url=d13DocURL();
  if(!url) return false;
  var name='위밀리_활동기록지_'+state.code+'_'+state.ym+'.png';
  try{
    var a=document.createElement('a');
    a.href=url; a.download=name; a.rel='noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} },2000);
  }catch(e){ return false; }
  return true;
}
function printD13Doc(){
  var area=$('#d13PrintArea'), ok=false;
  try{
    if(area){ area.innerHTML=d13PrintHtml(d13Build(state.code,state.ym)); area.hidden=false; ok=true; }
  }catch(e){ ok=false; }
  try{ if(ok && document.body && document.body.classList) document.body.classList.add('d13printing'); }catch(e){}
  try{ if('onafterprint' in window) window.onafterprint=endD13Print; }catch(e){}
  try{ if(window.print) window.print(); }catch(e){}
  setTimeout(endD13Print,20000);
  return true;
}

function onD13Click(ev){
  if(!ev||!ev.target||!ev.target.closest) return false;
  if(ev.target.closest('#d13PrintBtn')){ openD13Doc(); return true; }
  if(ev.target.closest('#d13Close')){ closeD13Doc(); return true; }
  if(ev.target.closest('#d13Save')){ saveD13Doc(); return true; }
  if(ev.target.closest('#d13Print')){ printD13Doc(); return true; }
  return false;
}
function onD13Input(ev){
  var t=ev&&ev.target;
  if(!t||!t.id) return false;
  var key='';
  if(t.id==='d13Name') key=d13NameKey(state.code);
  else if(t.id==='d13Prov') key=d13ProvKey(state.code);
  else if(t.id==='d13Org') key=d13OrgKey(state.code);
  else if(t.id==='d13Date') key=d13DateKey(state.code,state.ym);
  else if(t.id==='d13Cut') key=d13CutKey(state.code,state.ym);
  else return false;
  lsSet(key,t.value);
  renderD13();
  return true;
}
/* <<< D13 MODULE END *//* <<< D13 MODULE END *//* <<< D13 MODULE END *//* <<< D13 MODULE END *//* <<< D13 MODULE END *//* <<< D13 MODULE END *//* <<< D13 MODULE END *//* <<< D13 MODULE END *//* <<< D13 MODULE END *//* <<< D13 MODULE END *//* <<< D13 MODULE END *//* <<< D13 MODULE END *//* <<< D13 MODULE END */

/* ══════════ 6호: 센터관리 — 지출결의서·예산 ══════════ */
var EXP_CAT={
  prog:{key:'prog',label:'프로그램진행비',short:'진행비'},
  op:{key:'op',label:'관리운영비',short:'운영비'}
};
var EXP_PAY=['법인카드','계좌이체','현금'];
var EXP_RESULT=['적합','보완요청','부적합'];
var EXP_TABS=[{key:'exp6',label:'💳 지출결의',no:'6호'},{key:'mon7',label:'🛡️ 모니터링',no:'7호'},{key:'docs8',label:'🤝 비치서류',no:'8호'},{key:'docs9',label:'📑 이용자서류',no:'9호'},{key:'d10',label:'📦 연간마감',no:'10호'}];
var EXP_PAGES=[{n:1,label:'1장 지출결의서'},{n:2,label:'2장 증빙 첨부'},{n:3,label:'3장 물품검수서'}];
var EXPUI={rateOpen:false,aggOpen:false,page:1};
var EXPD=null, EXPMODE='', EXPDEL='', EXPPREV='';
var EXW=1654, EXH=2339, EXM=110;

/* ── 날짜 ── */
function expDateK(s){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(s||''))) return '-';
  var p=String(s).split('-');
  return p[0]+'. '+parseInt(p[1],10)+'. '+parseInt(p[2],10)+'.';
}
function expDateKo(s){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(s||''))) return '';
  var p=String(s).split('-');
  return p[0]+'년 '+parseInt(p[1],10)+'월 '+parseInt(p[2],10)+'일';
}
function expYmShift(ym,n){
  var p=String(ym||'').split('-'), y=parseInt(p[0],10), m=parseInt(p[1],10);
  if(isNaN(y)||isNaN(m)) return ym;
  m+=n;
  while(m<1){ m+=12; y--; }
  while(m>12){ m-=12; y++; }
  return y+'-'+p2(m);
}

function expHoursOf(code,ym){
  var tot=0;
  daysOfMonth(ym).forEach(function(date){
    var raw=lsGet(STORE+'day.'+code+'.'+ym+'.'+date);
    if(!raw) return;
    try{
      var o=JSON.parse(raw);
      if(!o||typeof o!=='object') return;
      var d=normalizeDay(o,SERVICES[svcOf(code,ym)]);
      if(d.st==='absent') return;
      tot+=statsOf(d).tot;
    }catch(e){}
  });
  return r1(tot);
}
function expCalcIncome(ym){
  var y=expYearOf(ym), rows=[], amount=0, hours=0;
  getCodes().forEach(function(c){
    var h=expHoursOf(c,ym);
    if(h<=0) return;
    var rate=expRateFor(c,y), vt=getVtype(c);
    var money=Math.round(h*rate);
    rows.push({code:c,size:(vt?VT_SIZE[vt]:expGroupSize(c)),vtype:vt,src:(vt?'vtype':'group'),hours:h,rate:rate,amount:money});
    hours+=h; amount+=money;
  });
  rows.sort(function(a,b){ return a.code<b.code?-1:(a.code>b.code?1:0); });
  return {ym:ym,year:y,rows:rows,hours:r1(hours),amount:Math.round(amount)};
}
function expCfgKey(ym){ return STORE+'exp6cfg.'+ym; }
function expReadCfg(ym){
  var o={basis:'',manual:0};
  var raw=lsGet(expCfgKey(ym));
  if(raw){
    try{
      var p=JSON.parse(raw);
      if(p&&typeof p==='object'){
        if(p.basis==='cur'||p.basis==='prev'||p.basis==='manual') o.basis=p.basis;
        o.manual=Math.max(0,Math.round(Number(p.manual)||0));
      }
    }catch(e){}
  }
  return o;
}
function expWriteCfg(ym,o){
  return lsSet(expCfgKey(ym),JSON.stringify({basis:o.basis||'',manual:Math.max(0,Math.round(Number(o.manual)||0))}));
}
function expSrcOf(ym){
  var cfg=expReadCfg(ym);
  var cur=expCalcIncome(ym), prevYm=expYmShift(ym,-1), prev=expCalcIncome(prevYm);
  var basis=cfg.basis;
  if(basis!=='cur'&&basis!=='prev'&&basis!=='manual') basis=(prev.amount>0)?'prev':((cur.amount>0)?'cur':'cur');
  if(basis==='manual'){
    return {basis:'manual',auto:!cfg.basis,ym:ym,calc:null,hours:0,amount:cfg.manual,prevYm:prevYm,cur:cur,prev:prev};
  }
  var c=(basis==='prev')?prev:cur;
  return {basis:basis,auto:!cfg.basis,ym:c.ym,calc:c,hours:c.hours,amount:c.amount,prevYm:prevYm,cur:cur,prev:prev};
}
function expStatus(pct,income){
  if(!income) return {key:'none',label:'수입 없음'};
  if(pct<10) return {key:'low',label:'10% 미만 · 주의'};
  if(pct>=15) return {key:'good',label:'15% 이상 · 충족'};
  return {key:'ok',label:'10~15% 적정'};
}
function expBudget(ym){
  var src=expSrcOf(ym), list=expList(ym), prog=0, op=0, n=0;
  list.forEach(function(o){ var a=expAmount(o); if(o.cat==='op') op+=a; else prog+=a; n++; });
  var income=Math.max(0,Math.round(src.amount||0));
  var pp=income>0?prog/income*100:0, po=income>0?op/income*100:0;
  return {ym:ym,src:src,income:income,prog:prog,op:op,progPct:pp,opPct:po,count:n,status:expStatus(pp,income)};
}

/* ── 지출결의서 데이터 ── */
function expKey(ym){ return STORE+'exp6.'+ym; }
function expNormItem(x){
  x=x||{};
  return {name:trimS(x.name),spec:trimS(x.spec),qty:expNum(x.qty,1),price:expNum(x.price,0)};
}
function expNorm(o){
  o=(o&&typeof o==='object')?o:{};
  var cat=(o.cat==='op')?'op':'prog';
  var items=(Array.isArray(o.items)?o.items:[]).map(expNormItem).filter(function(it){
    return !!(it.name||it.spec||expItemAmount(it));
  });
  if(!items.length) items=[{name:'',spec:'',qty:1,price:0}];
  var roles=(o.roles&&typeof o.roles==='object')?o.roles:{};
  var ins=(o.inspect&&typeof o.inspect==='object')?o.inspect:{};
  var m=/^\d{4}-\d{2}-\d{2}$/;
  return {
    id:trimS(o.id), cat:cat,
    date:m.test(String(o.date||''))?o.date:'',
    payDate:m.test(String(o.payDate||''))?o.payDate:'',
    payMethod:EXP_PAY.indexOf(o.payMethod)>=0?o.payMethod:'법인카드',
    vendor:trimS(o.vendor), title:trimS(o.title), note:trimS(o.note),
    items:items, org:trimS(o.org)||'위밀리',
    roles:{staff:trimS(roles.staff),team:trimS(roles.team),chief:trimS(roles.chief)},
    inspect:{date:m.test(String(ins.date||''))?ins.date:'',inspector:trimS(ins.inspector),
             result:EXP_RESULT.indexOf(ins.result)>=0?ins.result:'',note:trimS(ins.note)},
    receiptImgs:(Array.isArray(o.receiptImgs)?o.receiptImgs:[]).filter(function(s){ return typeof s==='string'&&s.slice(0,5)==='data:'; }),
    itemImgs:(Array.isArray(o.itemImgs)?o.itemImgs:[]).filter(function(s){ return typeof s==='string'&&s.slice(0,5)==='data:'; })
  };
}
function expItemAmount(it){ return Math.round(expNum(it&&it.qty,0)*expNum(it&&it.price,0)); }
function expAmount(o){
  var sum=0;
  ((o&&o.items)||[]).forEach(function(it){ sum+=expItemAmount(it); });
  return Math.round(sum);
}
function expList(ym){
  var raw=lsGet(expKey(ym)), arr=[];
  if(raw){ try{ var a=JSON.parse(raw); if(Array.isArray(a)) arr=a; }catch(e){} }
  var out=arr.map(expNorm), used={};
  out.forEach(function(o){ if(o.id) used[o.id]=1; });
  out.forEach(function(o){
    if(o.id) return;
    var n=1;
    while(used[ym+'-'+(n<10?'00':(n<100?'0':''))+n]) n++;
    o.id=ym+'-'+(n<10?'00':(n<100?'0':''))+n;
    used[o.id]=1;
  });
  return out;
}
function expSort(list){
  return (list||[]).slice().sort(function(a,b){
    var da=(a.payDate||a.date||''), db=(b.payDate||b.date||'');
    if(da!==db) return da<db?1:-1;
    return (a.id||'')<(b.id||'')?1:-1;
  });
}
function expSaveAll(ym,list){
  var clean=(list||[]).map(function(o){ var n=expNorm(o); return n; });
  return lsSet(expKey(ym),JSON.stringify(clean));
}
function expSeqKey(ym){ return STORE+'exp6seq.'+ym; }
function expNextId(ym,list){
  var seq=Math.max(0,parseInt(lsGet(expSeqKey(ym)),10)||0);
  (list||[]).forEach(function(o){
    var id=String(o.id||'');
    if(id.indexOf(ym+'-')!==0) return;
    var m=/(\d{3})$/.exec(id);
    if(m) seq=Math.max(seq,parseInt(m[1],10));
  });
  var n=seq+1;
  lsSet(expSeqKey(ym),String(n));
  return ym+'-'+(n<10?'00':(n<100?'0':''))+n;
}
function expFind(ym,id){
  var l=expList(ym);
  for(var i=0;i<l.length;i++){ if(l[i].id===id) return l[i]; }
  return null;
}
function expTotalsOf(ym){
  var l=expList(ym), p=0,o=0;
  l.forEach(function(x){ var a=expAmount(x); if(x.cat==='op') o+=a; else p+=a; });
  return {prog:p,op:o,count:l.length};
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

/* ══════════ 7호: 센터관리 — 모니터링·사후심사 방어 ══════════
   · 1~6호 데이터를 그 달 기준으로 실시간 점검(6대 항목)
   · 전자바우처 결제내역(CSV/TSV) ↔ 2호 활동일지 1:1 대조
   · 대조 결과에서 14일 사후심사 소명서(A4) 생성·출력
   저장 키
     wemily.v1.mon7cfg            = {area: 전용면적(㎡)}
     wemily.v1.mon7.{YYYY-MM}     = {ym, src, rows:[{code,date,start,end,hours}], skipped, importedAt}
   화면을 열기만 해서는 아무것도 저장하지 않는다. */
var MON7_M2=3.3;
var MON7_EXT=30;
var MON7_ST={
  absent:{key:'absent',lamp:'red',label:'결석일 결제 의심',emoji:'🔴'},
  diff:{key:'diff',lamp:'red',label:'시간 불일치',emoji:'🔴'},
  miss:{key:'miss',lamp:'yellow',label:'기록지 미작성',emoji:'🟡'},
  check:{key:'check',lamp:'yellow',label:'시간 확인 필요',emoji:'🟡'},
  match:{key:'match',lamp:'green',label:'정상 일치',emoji:'🟢'}
};
var MON7_ORDER={absent:0,diff:1,miss:2,check:3,match:4};
var MON7_REASONS=[
  {key:'miss',label:'단순 기록 누락 정정',text:'위 일자는 서비스가 정상적으로 제공되었으나 담당자의 전산 입력 누락으로 2호 활동일지 기록이 지연되었습니다. 결제 내역과 1호 활동계획표를 대조한 결과 제공 시간과 활동 내용에 차이가 없음을 확인하였으며, 기록을 정정하여 제출합니다.'},
  {key:'sub',label:'대체인력 긴급 투입',text:'담당 제공인력의 긴급 부재로 대체인력이 투입되어 서비스를 정상 제공하였습니다. 대체인력 투입 사실과 성명은 2호 활동일지 특이사항에 기재되어 있으며, 제공 시간과 활동 내용은 계획과 동일합니다.'},
  {key:'car',label:'자차 등·하원 변경',text:'이용자 보호자의 사정으로 등·하원 수단이 센터 차량에서 자차로 변경되었습니다. 이에 따라 4호 차량운행일지의 탑승 기록이 없으며, 서비스 제공 시간은 계획과 동일하게 유지되었습니다.'},
  {key:'site',label:'현장 일정 변동',text:'현장 일정 변동으로 활동 순서와 장소가 일부 변경되었으나 총 서비스 제공 시간은 계획과 동일하게 유지되었습니다. 변경 내용은 2호 활동일지 특이사항에 기재되어 있습니다.'}
];
var MON7_SUBS=[{k:'scan',label:'🔎 실시간 점검'},{k:'pay',label:'🧾 결제 대조'},{k:'doc',label:'📑 소명서'}];
var MON7={sub:'scan',payFilter:'all',docCode:'',docDate:'',reasonKey:'',reason:'',docShown:false,last:null};
var MON7PLAN={};

function mon7CfgKey(){ return STORE+'mon7cfg'; }
function mon7PayKey(ym){ return STORE+'mon7.'+ym; }
function mon7Today(){ return ymdOf(new Date()); }
/* 그 날의 기록이 마감되었는가 — 오늘은 아직 쓰는 중일 수 있어 점검에서 뺀다 */
function mon7Past(date){ return String(date) < mon7Today(); }
function mon7Name(code){ var v=lsGet(d13NameKey(code)); return trimS(v||''); }
function mon7Short(k){
  return {days:'기록',ext:'외부30%',prog:'진행비',tr:'송영',note:'특이사항',area:'정원',partner:'협력기관',staffdoc:'안전·인권',docs9:'이용자서류'}[k]||'';
}
function mon7Lamp(l){ return l==='red'?'🔴':(l==='yellow'?'🟡':'🟢'); }
function mon7DateK(date){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date||''))) return '-';
  return parseInt(date.slice(5,7),10)+'. '+date.slice(8)+' ('+WEEK[parseYMD(date).getDay()]+')';
}

/* ── 설정·계획 읽기 ── */
function mon7ReadCfg(){
  var o={area:0};
  var raw=lsGet(mon7CfgKey());
  if(raw){
    try{
      var p=JSON.parse(raw);
      if(p&&typeof p==='object') o.area=Math.max(0,Math.round((Number(p.area)||0)*100)/100);
    }catch(e){}
  }
  return o;
}
function mon7WriteCfg(o){
  var area=Math.max(0,Math.round((Number(o&&o.area)||0)*100)/100);
  return lsSet(mon7CfgKey(),JSON.stringify({area:area}));
}
function mon7SaveArea(v){
  var n=Math.max(0,Math.round((parseFloat(String(v==null?'':v).replace(/[^0-9.]/g,''))||0)*100)/100);
  var ok=mon7WriteCfg({area:n});
  if(ok) toast(n?('전용면적 '+fH(n)+'㎡를 저장했습니다'):'전용면적을 지웠습니다');
  MON7PLAN={};
  renderMon7();
  return ok;
}
function mon7PlanOf(ym,gid){
  var gs=getGroups(), def=(gs[0]&&gs[0].id)||'A';
  gid=gid||def;
  var k=ym+'|'+gid;
  if(MON7PLAN[k]) return MON7PLAN[k];
  var p={svc:defaultSvcKey(),fixed:{},off:[],autooff:[],wk:{}};
  var raw=readPlanForKey(ym,gid);
  if(raw){
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object'){
        if(SERVICES[o.svc]) p.svc=o.svc;
        if(o.fixed&&typeof o.fixed==='object') p.fixed=o.fixed;
        if(o.wk&&typeof o.wk==='object') p.wk=o.wk;
        if(Array.isArray(o.off)) p.off=o.off.filter(function(x){ return typeof x==='string'; });
        if(Array.isArray(o.autooff)) p.autooff=o.autooff.filter(function(x){ return typeof x==='string'; });
      }
    }catch(e){}
  }
  if(modeIsAfter()) p.svc='after';
  MON7PLAN[k]=p;
  return p;
}
/* 1호 계획상 그 날이 운영일인가 (주말·공휴일·휴관일 제외) */
function mon7OperDay(date,code,ym){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date||''))) return false;
  var dow=parseYMD(date).getDay();
  if(dow===0||dow===6) return false;
  var p=mon7PlanOf(ym,gidOfCode(code));
  if(HOLIDAYS[date] && p.autooff.indexOf(date)<0) return false;
  if(p.off.indexOf(date)>=0) return false;
  return true;
}
function mon7DayRec(code,date,ym){
  var raw=lsGet(STORE+'day.'+code+'.'+ym+'.'+date);
  if(!raw) return null;
  try{
    var o=JSON.parse(raw);
    if(o&&typeof o==='object') return normalizeDay(o,SERVICES[svcOf(code,ym)]);
  }catch(e){}
  return null;
}
function mon7WeekNo(date,ym){
  var raw=weekOf(date), ws=weeksOfMonth(ym);
  for(var i=0;i<ws.length;i++){ if(ws[i].raw===raw) return ws[i].n; }
  return 0;
}

/* ── 6대 자가진단 ── */
function mon7ChkDays(ym,codes){
  var byDate={}, daySet={}, missing=[], op=0, saved=0;
  codes.forEach(function(c){
    daysOfMonth(ym).forEach(function(date){
      if(!mon7Past(date)) return;
      if(!mon7OperDay(date,c,ym)) return;
      op++; daySet[date]=1;
      if(lsGet(STORE+'day.'+c+'.'+ym+'.'+date)){ saved++; return; }
      missing.push({code:c,date:date});
      if(!byDate[date]) byDate[date]=[];
      byDate[date].push(c);
    });
  });
  var items=Object.keys(byDate).sort().map(function(d){
    return {code:byDate[d][0],date:d,txt:mon7DateK(d)+' · '+byDate[d].join('·')};
  });
  var opDays=Object.keys(daySet).length;
  return {no:1,key:'days',title:'2호 기록지 미저장일',
    level:(missing.length?'red':(op?'green':'yellow')),
    head:'운영일 <b>'+opDays+'</b>일 · <b>'+codes.length+'</b>명 중 <b>'+missing.length+'</b>건 미저장',
    items:items, missing:missing, op:op, opDays:opDays, saved:saved};
}
function mon7ChkExt(ym,codes){
  var users=[], out=[], near=[], none=[], today=mon7Today();
  codes.forEach(function(c){
    var i=0,o=0,co=0;
    daysOfMonth(ym).forEach(function(date){
      if(!mon7Past(date)) return;
      if(!mon7OperDay(date,c,ym)) return;
      var inf=dayInfoFor(c,date,ym);
      if(!inf||!inf.d||inf.d.st==='absent') return;
      var s=statsOf(inf.d);
      i+=s.i; o+=s.o; co+=s.c;
    });
    var tot=r1(i+o+co), ext=r1(o+co);
    var u={code:c,tot:tot,ext:ext,rate:(tot>0?r1(ext/tot*100):0)};
    users.push(u);
    if(tot<=0){ none.push(u); return; }
    if(u.rate<MON7_EXT) out.push(u); else if(u.rate<MON7_EXT+3) near.push(u);
  });
  var items=out.concat(near).map(function(u){
    return {code:u.code,date:'',txt:fH(u.rate)+'% (외부+협력 '+fH(u.ext)+'h / 총 '+fH(u.tot)+'h)'};
  });
  var allNone=(users.length>0 && none.length===users.length);
  return {no:2,key:'ext',title:'외부활동 30% 미달',
    level:(out.length?'red':((near.length||allNone)?'yellow':'green')),
    head:'이용자 <b>'+users.length+'</b>명 중 <b>'+out.length+'</b>명 30% 미만'+(allNone?' · 기록 없음':''),
    items:items, users:users, under:out};
}
function mon7ChkProg(ym){
  var b=expBudget(ym);
  var income=Math.max(0,Math.round(b.income||0));
  var prog=Math.max(0,Math.round(b.prog||0));
  var pay=mon7ReadPay(ym), set={}, basis='결제내역';
  (pay.rows||[]).forEach(function(r){ if(r&&r.code) set[r.code]=1; });
  var payers=Object.keys(set).length;
  if(!payers){
    var calc=expCalcIncome(ym);
    (calc.rows||[]).forEach(function(x){ if(x&&x.code) set[x.code]=1; });
    payers=Object.keys(set).length; basis='2호 집계';
  }
  var rate=(payers>=16)?15:10;
  var need=Math.round(income*rate/100);
  var short=Math.max(0,need-prog);
  var pct=(income>0)?r1(prog/income*100):0;
  var items=[];
  if(income<=0){
    items.push({code:'',date:'',txt:'결제·2호 집계 수입이 없어 비율을 계산할 수 없습니다'});
  }else if(short>0){
    items.push({code:'',date:'',txt:'프로그램진행비 '+comma(short)+'원 부족 (필요 '+comma(need)+'원 / 집행 '+comma(prog)+'원)'});
  }
  return {no:3,key:'prog',title:'프로그램 진행비 비율',
    level:(income<=0?'yellow':(short>0?'red':(pct<rate+1?'yellow':'green'))),
    head:'결제 <b>'+payers+'</b>명('+basis+') · 기준 <b>'+rate+'%</b> · 진행비 <b>'+expPctTxt(pct)+'%</b>'+
      (short>0?(' · 부족 <b>'+comma(short)+'원</b>'):''),
    items:items, payers:payers, rate:rate, need:need, prog:prog, income:income, short:short, pct:pct, basis:basis};
}
function mon7ChkTr(ym,codes){
  var users=[], over=[], near=[], today=mon7Today();
  codes.forEach(function(c){
    var cfg=readTrCfg(c), cap=(TRR[cfg.region]||TRR.normal).cap, h=0;
    daysOfMonth(ym).forEach(function(date){
      if(!mon7Past(date)) return;
      if(!mon7OperDay(date,c,ym)) return;
      var inf=dayInfoFor(c,date,ym);
      if(!inf||!inf.d||inf.d.st==='absent') return;
      var k=trKind(inf.d);
      if(k==='both') h+=1; else if(k!=='none') h+=0.5;
    });
    h=r1(h);
    var u={code:c,region:cfg.region,cap:cap,h:h};
    users.push(u);
    if(h>cap) over.push(u); else if(h>=cap*0.9) near.push(u);
  });
  var items=over.concat(near).map(function(u){
    return {code:u.code,date:'',txt:(TRR[u.region]||TRR.normal).label+' '+u.cap+'h 중 '+fH(u.h)+'h'+(u.h>u.cap?' · '+fH(u.h-u.cap)+'h 초과':'')};
  });
  return {no:4,key:'tr',title:'송영 한도 초과',
    level:(over.length?'red':(near.length?'yellow':'green')),
    head:'이용자 <b>'+users.length+'</b>명 중 <b>'+over.length+'</b>명 한도 초과 (일반 22h · 농어촌 33h)',
    items:items, users:users, over:over};
}
function mon7ChkNote(ym,codes){
  var items=[], today=mon7Today();
  codes.forEach(function(c){
    daysOfMonth(ym).forEach(function(date){
      if(!mon7Past(date)) return;
      if(!lsGet(STORE+'day.'+c+'.'+ym+'.'+date)) return;
      var d=mon7DayRec(c,date,ym);
      if(!d) return;
      var st=d.st, why='';
      if((st==='absent'||st==='early'||st==='change'||st==='sub') && !trimS(d.note)) why='note';
      if(st==='sub' && !trimS(d.nm)) why=why?'both':'nm';
      if(!why) return;
      items.push({code:c,date:date,st:st,why:why,
        txt:mon7DateK(date)+' · '+((ST[st]&&ST[st].label)||st)+' · '+
          (why==='note'?'특이사항 미기재':(why==='nm'?'대체인력 성명 미기재':'특이사항·대체인력 미기재'))});
    });
  });
  items.sort(function(a,b){ return a.date<b.date?-1:(a.date>b.date?1:0); });
  return {no:5,key:'note',title:'특이사항·대체인력 누락',
    level:(items.length?'red':'green'),
    head:'사유 미기재 <b>'+items.length+'</b>건',
    items:items};
}
function mon7ChkArea(ym,codes){
  var cfg=mon7ReadCfg(), area=cfg.area||0;
  var cap=(area>0)?Math.floor(area/MON7_M2+1e-6):0;
  var n=codes.length, items=[];
  if(area>0 && n>cap) items.push({code:'',date:'',txt:'정원 '+cap+'명 초과 — '+n+'명 등록 ('+(n-cap)+'명 초과)'});
  else if(area>0 && n>=cap) items.push({code:'',date:'',txt:'정원 포화 — 정원 '+cap+'명 / 등록 '+n+'명'});
  return {no:6,key:'area',title:'전용공간 정원 (1인 3.3㎡)',
    level:(area<=0?'yellow':(n>cap?'red':(n>=cap?'yellow':'green'))),
    head:(area>0?('전용면적 <b>'+fH(area)+'㎡</b> · 정원 <b>'+cap+'명</b> / 등록 <b>'+n+'명</b>'):'전용면적 미입력 — 정원을 계산할 수 없습니다'),
    items:items, area:area, cap:cap, count:n};
}
function mon7Scan(ym){
  MON7PLAN={};
  var codes=getCodes();
  var checks=[mon7ChkDays(ym,codes),mon7ChkExt(ym,codes),mon7ChkProg(ym),mon7ChkTr(ym,codes),mon7ChkNote(ym,codes),mon7ChkArea(ym,codes),mon7ChkPartner(ym),mon7ChkDoc8(ym),mon7ChkDocs9(ym)];
  var red=0, yel=0;
  checks.forEach(function(c){ if(c.level==='red') red++; else if(c.level==='yellow') yel++; });
  return {ym:ym, codes:codes, checks:checks, red:red, yellow:yel,
    overall:(red?'red':(yel?'yellow':'green'))};
}

/* ── 결제내역 파싱 (CSV · TSV) ── */
function mon7NormDate(v,ym){
  var s=trimS(v);
  if(!s) return '';
  var m=/^(\d{4})[-.\/]?(\d{1,2})[-.\/]?(\d{1,2})(?!\d)/.exec(s);
  if(m){
    var y=parseInt(m[1],10), mo=parseInt(m[2],10), d=parseInt(m[3],10);
    if(mo<1||mo>12||d<1||d>31) return '';
    return y+'-'+p2(mo)+'-'+p2(d);
  }
  m=/^(\d{1,2})[-.\/](\d{1,2})$/.exec(s);
  if(m && /^\d{4}-\d{2}$/.test(String(ym||''))) {
    var mo2=parseInt(m[1],10), d2=parseInt(m[2],10);
    if(mo2<1||mo2>12||d2<1||d2>31) return '';
    return ym.slice(0,4)+'-'+p2(mo2)+'-'+p2(d2);
  }
  return '';
}
function mon7NormTime(v){
  var s=trimS(v);
  if(!s) return '';
  var m=/^(\d{1,2})\s*[:：]\s*(\d{1,2})/.exec(s);
  if(m){
    var h=parseInt(m[1],10), mi=parseInt(m[2],10);
    if(h>23||mi>59) return '';
    return p2(h)+':'+p2(mi);
  }
  m=/^(\d{3,4})$/.exec(s.replace(/\s/g,''));
  if(m){
    var t=m[1];
    if(t.length===3) t='0'+t;
    var hh=parseInt(t.slice(0,2),10), mm=parseInt(t.slice(2),10);
    if(hh>23||mm>59) return '';
    return t.slice(0,2)+':'+t.slice(2);
  }
  return '';
}
function mon7NormHours(v){
  if(v==null) return null;
  var s=trimS(String(v).replace(/[hH]$/,''));
  if(!s) return null;
  var m=/(\d+(?:[.,]\d+)?)/.exec(s.replace(/\s/g,''));
  if(!m) return null;
  var n=parseFloat(m[1].replace(',','.'));
  if(!isFinite(n)||n<=0) return null;
  if(/분/.test(s)) n=n/60;
  return Math.round(n*10)/10;
}
function mon7Split(line,delim){
  var out=[], cur='', q=false;
  for(var i=0;i<line.length;i++){
    var ch=line.charAt(i);
    if(q){
      if(ch==='"'){
        if(line.charAt(i+1)==='"'){ cur+='"'; i++; } else q=false;
      }else cur+=ch;
    }else{
      if(ch==='"') q=true;
      else if(ch===delim){ out.push(cur); cur=''; }
      else cur+=ch;
    }
  }
  out.push(cur);
  return out.map(function(x){ return trimS(x); });
}
function mon7Delim(line){
  if(line.indexOf('\t')>=0) return '\t';
  if(line.indexOf(',')>=0) return ',';
  if(line.indexOf(';')>=0) return ';';
  return '\t';
}
function mon7HeadMap(cells){
  var h=[], used={};
  (cells||[]).forEach(function(c,i){ h.push(String(c==null?'':c).replace(/\s+/g,'').toLowerCase()); });
  function find(re){
    for(var i=0;i<h.length;i++){
      if(used[i]) continue;
      if(re.test(h[i])){ used[i]=1; return i; }
    }
    return -1;
  }
  var code=find(/이용자|수급자|대상자|성명|이름|코드/);
  var start=find(/시작/);
  var end=find(/종료/);
  var date=find(/서비스일|이용일|결제일|일자|날짜|일시|[^가-힣]date|^date/);
  var hours=find(/시간|시간수|시간계|시수/);
  var amount=find(/금액|단가|결제액/);
  if(code<0||date<0) return null;
  return {code:code,date:date,start:start,end:end,hours:hours,amount:amount};
}
function mon7ParsePayments(text,ym){
  var t=String(text==null?'':text).replace(/\r\n?/g,'\n').replace(/^\uFEFF/,'');
  var lines=t.split('\n').filter(function(l){ return trimS(l)!==''; });
  if(!lines.length) return {found:false,rows:[],skipped:0,header:false};
  var delim=mon7Delim(lines[0]);
  var all=lines.map(function(l){ return mon7Split(l,delim); });
  var map=mon7HeadMap(all[0]), startIdx=0, header=false;
  if(map){ header=true; startIdx=1; }
  else{
    var c0=all[0]||[];
    var codeLike=/^[A-Za-z]{0,3}\d{2,}$/.test(String(c0[0]||'').replace(/\s/g,''));
    if(!codeLike || !mon7NormDate(c0[1],ym)) return {found:false,rows:[],skipped:all.length,header:false};
    map={code:0,date:1,start:2,end:3,hours:-1,amount:-1};
  }
  var rows=[], skipped=0;
  for(var i=startIdx;i<all.length;i++){
    var cells=all[i];
    if(!cells||!cells.length){ skipped++; continue; }
    var code=mon7CodeOf(cells[map.code]||'');
    if(!code){ skipped++; continue; }
    var cellDate=(map.date>=0)?(cells[map.date]||''):'';
    var st=(map.start>=0)?mon7NormTime(cells[map.start]||''):'';
    var en=(map.end>=0)?mon7NormTime(cells[map.end]||''):'';
    var date=mon7NormDate(cellDate,ym);
    if(!date){ skipped++; continue; }
    var tm=/[ T](\d{1,2})\s*[:：]\s*(\d{2})/.exec(cellDate);
    if(tm && !st) st=p2(parseInt(tm[1],10))+':'+tm[2];
    var h=null;
    if(map.hours>=0) h=mon7NormHours(cells[map.hours]||'');
    if(h==null && st && en){
      var d=(mins(en)-mins(st))/60;
      if(d>0) h=Math.round(d*10)/10;
    }
    rows.push({code:code,date:date,start:st,end:en,hours:(h!=null&&h>0)?h:null});
  }
  return {found:true,rows:rows,skipped:skipped,header:header};
}
/* 결제내역의 이용자 칸이 코드가 아니라 이름이어도, 보호자 배포용 이름(d13)과 대조해 코드를 찾는다 */
function mon7CodeOf(v){
  var raw=trimS(v), c=normCode(raw), codes=getCodes();
  if(!raw) return '';
  if(codes.indexOf(c)>=0) return c;
  var flat=raw.replace(/\s/g,'');
  for(var i=0;i<codes.length;i++){
    var nm=mon7Name(codes[i]);
    if(nm && nm.replace(/\s/g,'')===flat) return codes[i];
  }
  return c;
}
function mon7NormRow(r){
  r=r||{};
  return {code:normCode(r.code),date:mon7NormDate(r.date),
    start:mon7NormTime(r.start),end:mon7NormTime(r.end),
    hours:(r.hours==null||r.hours==='')?null:mon7NormHours(r.hours)};
}
function mon7ReadPay(ym){
  var out={ym:ym,src:'',rows:[],skipped:0,importedAt:''};
  var raw=lsGet(mon7PayKey(ym));
  if(raw){
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object'){
        if(typeof o.src==='string') out.src=o.src;
        if(typeof o.importedAt==='string') out.importedAt=o.importedAt;
        out.skipped=Math.max(0,parseInt(o.skipped,10)||0);
        if(Array.isArray(o.rows)){
          out.rows=o.rows.map(mon7NormRow).filter(function(r){ return !!r.code&&!!r.date; });
        }
      }
    }catch(e){}
  }
  return out;
}
function mon7WritePay(ym,obj){
  var rows=(obj&&Array.isArray(obj.rows)?obj.rows:[]).map(mon7NormRow).filter(function(r){ return !!r.code&&!!r.date; });
  var now=new Date();
  var stamp=now.getFullYear()+'-'+p2(now.getMonth()+1)+'-'+p2(now.getDate())+' '+p2(now.getHours())+':'+p2(now.getMinutes());
  return lsSet(mon7PayKey(ym),JSON.stringify({ym:ym,src:(obj&&obj.src)||'paste',rows:rows,
    skipped:Math.max(0,parseInt(obj&&obj.skipped,10)||0),importedAt:stamp}));
}

/* ── 결제 ↔ 2호 대조 ── */
function mon7MatchRow(row,ym){
  var out={code:row.code,date:row.date,start:row.start,end:row.end,hours:row.hours,
    st:'',recH:null,recGrand:null,recSt:'',note:''};
  var d=mon7DayRec(row.code,row.date,ym);
  if(!d){ out.st='miss'; return out; }
  out.recSt=d.st;
  var s=statsOf(d);
  out.recH=r1(s.tot); out.recGrand=r1(s.tot+s.tr);
  if(d.st==='absent'){ out.st='absent'; return out; }
  if(row.hours==null){ out.st='check'; return out; }
  if(Math.abs(row.hours-out.recH)<=0.05){ out.st='match'; return out; }
  /* 결제시간이 활동 인정시간이 아니라 활동+송영과 맞으면, 송영까지 결제된 건으로 보고 불일치로 남긴다 */
  if(Math.abs(row.hours-out.recGrand)<=0.05){ out.st='diff'; out.note='송영 포함 결제로 보임'; return out; }
  out.st='diff';
  return out;
}
function mon7MatchAll(ym){
  var pay=mon7ReadPay(ym), rows=[], stat={total:0,absent:0,diff:0,miss:0,check:0,match:0,risk:0,warn:0};
  (pay.rows||[]).forEach(function(r){
    var m=mon7MatchRow(r,ym);
    rows.push(m);
    stat.total++;
    if(mon7StatHasKey(stat,m.st)) stat[m.st]++;
    if(m.st==='absent'||m.st==='diff') stat.risk++;
    if(m.st==='miss'||m.st==='check') stat.warn++;
  });
  rows.sort(function(a,b){
    var oa=MON7_ORDER[a.st], ob=MON7_ORDER[b.st];
    if(oa!==ob) return oa-ob;
    if(a.date!==b.date) return a.date<b.date?-1:1;
    return a.code<b.code?-1:(a.code>b.code?1:0);
  });
  return {ym:ym,src:pay.src,importedAt:pay.importedAt,rows:rows,stat:stat};
}
function mon7StatHasKey(o,k){ return Object.prototype.hasOwnProperty.call(o,k); }

/* ── 샘플 결제내역 (즉시 테스트용) ── */
function mon7SampleText(ym){
  var codes=getCodes().slice();
  if(!codes.length) codes=['U01'];
  var lines=['이용자\t서비스일자\t시작시간\t종료시간\t결제시간'];
  var today=mon7Today(), picked={};
  function take(pred){
    var out=null;
    for(var ci=0;ci<codes.length&&!out;ci++){
      var c=codes[ci], ds=daysOfMonth(ym);
      for(var i=0;i<ds.length&&!out;i++){
        var date=ds[i];
        if(!mon7Past(date)) continue;
        if(picked[c+'|'+date]) continue;
        if(!mon7OperDay(date,c,ym)) continue;
        var raw=lsGet(STORE+'day.'+c+'.'+ym+'.'+date);
        var d=raw?mon7DayRec(c,date,ym):null;
        if(pred(d,raw)) out={code:c,date:date,d:d};
      }
    }
    if(out) picked[out.code+'|'+out.date]=1;
    return out;
  }
  function row(o,h){
    var ws=(o.d&&o.d.ws)||'09:30';
    var en=hmm(mins(ws)+Math.round(h*60));
    return o.code+'\t'+o.date+'\t'+ws+'\t'+en+'\t'+fH(h);
  }
  var a=take(function(d){ return d&&d.st!=='absent'&&statsOf(d).tot>0; });
  if(a) lines.push(row(a,statsOf(a.d).tot));
  var b=take(function(d){ return d&&d.st!=='absent'&&statsOf(d).tot>0; });
  if(b) lines.push(row(b,Math.max(1,statsOf(b.d).tot+1)));
  var c=take(function(d){ return d&&d.st==='absent'; });
  if(c) lines.push(c.code+'\t'+c.date+'\t09:30\t12:30\t3');
  var e=take(function(d,raw){ return !raw; });
  if(e) lines.push(e.code+'\t'+e.date+'\t09:30\t12:30\t3');
  if(lines.length===1){
    var ds=daysOfMonth(ym), fallback=null;
    for(var i=0;i<ds.length&&!fallback;i++){
      if(!mon7Past(ds[i])) continue;
      if(mon7OperDay(ds[i],codes[0],ym)) fallback=ds[i];
    }
    fallback=fallback||ym+'-01';
    lines.push(codes[0]+'\t'+fallback+'\t09:30\t12:30\t3');
  }
  return lines.join('\n');
}
function mon7ImportText(text,src){
  var ym=state.ym;
  var r=mon7ParsePayments(text,ym);
  if(!r.found||!r.rows.length){
    toast('결제내역을 읽지 못했습니다 — 이용자·서비스일자 열을 확인해 주세요');
    return null;
  }
  var obj={ym:ym,src:src||'paste',rows:r.rows,skipped:r.skipped};
  mon7WritePay(ym,obj);
  MON7.sub='pay';
  MON7.payFilter='all';
  renderMon7();
  toast(r.rows.length+'건을 불러왔습니다'+(r.skipped?(' · '+r.skipped+'줄 제외'):''));
  return mon7ReadPay(ym);
}
function mon7SampleImport(){
  var ym=state.ym;
  var obj=mon7ImportText(mon7SampleText(ym),'sample');
  return obj;
}
function mon7ReadFile(f){
  if(!f) return false;
  try{
    var rd=new FileReader();
    rd.onload=function(){
      var t=String(rd.result||'');
      if(t.indexOf('\uFFFD')>=0){
        try{
          var rd2=new FileReader();
          rd2.onload=function(){ mon7ImportText(String(rd2.result||''),'file'); };
          rd2.readAsText(f,'euc-kr');
          return;
        }catch(e2){}
      }
      mon7ImportText(t,'file');
    };
    rd.readAsText(f,'utf-8');
  }catch(e){ return false; }
  return true;
}

/* ── 화면 ── */
function renderMon7(){
  if(!(state.cat==='center'&&state.mode==='mon7')) return;
  MON7PLAN={};
  var ym=state.ym;
  var sc=mon7Scan(ym);
  var codes=sc.codes;
  if(!MON7.docCode||codes.indexOf(MON7.docCode)<0) MON7.docCode=codes[0]||'U01';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(MON7.docDate||''))||MON7.docDate.slice(0,7)!==ym){
    /* 결제 대조에서 걸린 건이 있으면 그 건부터 소명서를 연다 */
    var pick=null, mRows=mon7MatchAll(ym).rows;
    for(var mi=0;mi<mRows.length&&!pick;mi++){ if(mRows[mi].st!=='match') pick=mRows[mi]; }
    if(pick){
      if(codes.indexOf(pick.code)>=0) MON7.docCode=pick.code;
      MON7.docDate=pick.date;
    }else{
      MON7.docDate=(ym===mon7Today().slice(0,7))?mon7Today():(ym+'-01');
    }
  }

  var hero=$('#m7hero');
  if(hero){
    var lbl=(sc.overall==='red')?'위험':(sc.overall==='yellow'?'주의':'적합');
    var h='<div class="hh"><span class="t">9대 모니터링 · 사후심사 방어</span><span class="m">'+esc(trYmLbl(ym))+'</span></div>';
    h+='<div class="big"><b>'+lbl+'</b><em>위험 '+sc.red+' · 주의 '+sc.yellow+' / 점검 9항목</em></div>';
    h+='<div class="m7lamps">';
    sc.checks.forEach(function(c){
      h+='<div class="lp'+(c.level==='red'?' r':(c.level==='yellow'?' y':''))+'"><i></i><b>'+c.no+'</b><span>'+esc(mon7Short(c.key))+'</span></div>';
    });
    h+='</div>';
    hero.className='m7hero '+sc.overall;
    hero.innerHTML=h;
  }
  var sub=$('#m7sub');
  if(sub){
    sub.innerHTML=MON7_SUBS.map(function(s){
      return '<button data-m7sub="'+s.k+'" class="'+(MON7.sub===s.k?'on':'')+'" role="tab" aria-selected="'+(MON7.sub===s.k?'true':'false')+'">'+s.label+'</button>';
    }).join('');
  }
  var es=$('#m7scan'), ep=$('#m7pay'), ed=$('#m7doc');
  if(es) es.hidden=MON7.sub!=='scan';
  if(ep) ep.hidden=MON7.sub!=='pay';
  if(ed) ed.hidden=MON7.sub!=='doc';

  var ss=$('#m7scanSub'); if(ss) ss.textContent=trYmLbl(ym)+' · 기록 마감 기준';
  var ch=$('#m7checks'); if(ch) ch.innerHTML=mon7ChecksHTML(sc);
  var ar=$('#m7area');
  if(ar && document.activeElement!==ar) ar.value=(mon7ReadCfg().area?String(mon7ReadCfg().area):'');
  var co=$('#m7capOut'); if(co) co.innerHTML=mon7CapHTML(ym,codes);
  var ru=$('#m7rules'); if(ru) ru.innerHTML=mon7RulesHTML();

  mon7RenderPay(ym);
  mon7RenderDoc(ym,codes);
}
function mon7ChecksHTML(sc){
  var h='';
  sc.checks.forEach(function(c){
    var lab=(c.level==='red')?'위험':(c.level==='yellow'?'주의':'적합');
    h+='<article class="m7chk '+c.level+'" data-m7chk="'+c.key+'">';
    h+='<div class="ch"><span class="no">'+c.no+'</span><b>'+esc(c.title)+'</b><em>'+lab+'</em></div>';
    h+='<div class="sum">'+c.head+'</div>';
    if(c.items&&c.items.length){
      h+='<ul>';
      c.items.slice(0,8).forEach(function(it){
        h+='<li><span class="c">'+esc(it.code||'')+'</span><span>'+esc(it.txt||'')+'</span>';
        if(it.date&&it.code) h+='<button data-m7go="'+esc(it.code)+'|'+esc(it.date)+'">기록 열기</button>';
        h+='</li>';
      });
      h+='</ul>';
      if(c.items.length>8) h+='<div class="more">외 '+(c.items.length-8)+'건</div>';
    }
    if(c.open) h+='<button class="openbtn" data-m7open="'+esc(c.open)+'">'+esc(c.openLabel||'🤝 8호 비치서류 열기')+'</button>';
    h+='</article>';
  });
  return h;
}
function mon7CapHTML(ym,codes){
  var cfg=mon7ReadCfg(), area=cfg.area||0, n=codes.length;
  if(area<=0) return '전용면적을 입력하면 정원(1인 3.3㎡)과 등록 인원을 비교합니다.';
  var cap=Math.floor(area/MON7_M2+1e-6);
  var out='전용면적 <b>'+fH(area)+'㎡</b> ÷ 3.3 = 정원 <b>'+cap+'명</b> · 등록 <b>'+n+'명</b>';
  if(n>cap) out+='<br><span class="warn">정원 초과 '+(n-cap)+'명 — 사후심사 지적 대상입니다.</span>';
  else if(n>=cap) out+='<br>정원과 같습니다. 추가 등록은 어렵습니다.';
  else out+='<br>정원 여유 '+(cap-n)+'명.';
  return out;
}
function mon7RulesHTML(){
  var rows=[
    ['1','운영일(1호 계획·공휴일 제외)마다 2호 기록이 있어야 합니다.'],
    ['2','월 활동시간 중 외부+협력 활동이 30% 이상이어야 합니다.'],
    ['3','프로그램 진행비는 결제 이용자 15인 이하 10%, 16인 이상 15% 이상입니다.'],
    ['4','송영 인정시간은 일반 22시간 · 농어촌 33시간을 넘을 수 없습니다.'],
    ['5','지각·조퇴·결석·대체인력 날은 특이사항 사유를 적어야 합니다.'],
    ['6','전용면적 ÷ 3.3㎡ 이상 인원은 등록할 수 없습니다.'],
    ['7','협력기관은 정보지([서식 22호])와 업무협약서([서식 23호])를 갖추고, 협약 기간 안에 있어야 합니다.'],
    ['8','안전교육(이용자·인력 연 2회)과 인권침해 예방교육(이용자·종사자 각 연 2회)을 실시하고, 제공인력의 결격사유 서약서([서식 29호])·보수교육·보험을 갖춥니다.'],
    ['9','이용자별 이용계약([서식 14호])·개인정보 동의(15호)·응급처치 동의(26호)·정보제공서(38호)와 개인별지원계획서([별첨 4호])·평가서(5호)를 갖춥니다. 중간평가(6개월)·최종평가(12월 말)는 기한 30일 전부터 표시합니다.']
  ];
  return rows.map(function(r){ return '<span><i>'+r[0]+'</i>'+esc(r[1])+'</span>'; }).join('');
}

/* 결제 대조 화면 */
function mon7RenderPay(ym){
  var m=mon7MatchAll(ym);
  var kp=$('#m7payKpi');
  if(kp) kp.innerHTML=
    '<div><span>전체</span><b>'+m.stat.total+'</b></div>'+
    '<div class="r"><span>위험</span><b>'+m.stat.risk+'</b></div>'+
    '<div class="y"><span>주의</span><b>'+m.stat.warn+'</b></div>'+
    '<div class="g"><span>일치</span><b>'+m.stat.match+'</b></div>';
  var fl=$('#m7payFilter');
  if(fl) fl.innerHTML=[['all','전체'],['risk','위험·주의만']].map(function(x){
    return '<button data-m7filter="'+x[0]+'" class="'+(MON7.payFilter===x[0]?'on':'')+'">'+x[1]+'</button>';
  }).join('');
  var ps=$('#m7paySub');
  if(ps){
    var src=(m.src==='sample')?'샘플':(m.src==='file'?'CSV 파일':(m.src==='paste'?'붙여넣기':''));
    ps.textContent=m.stat.total?(m.stat.total+'건'+(src?' · '+src:'')+(m.importedAt?' · '+m.importedAt:'')):'0건';
  }
  var list=$('#m7payList');
  if(!list) return;
  if(!m.stat.total){
    list.innerHTML='<div class="m7empty"><b>아직 올린 결제내역이 없습니다</b><br>전자바우처 사이트에서 받은 CSV를 올리거나, 샘플로 먼저 확인해 보세요.</div>';
    return;
  }
  var rows=(MON7.payFilter==='risk')?m.rows.filter(function(r){ return r.st==='absent'||r.st==='diff'||r.st==='miss'||r.st==='check'; }):m.rows;
  if(!rows.length){
    list.innerHTML='<div class="m7empty">위험·주의 건이 없습니다 — 전부 2호 기록과 일치합니다.</div>';
    return;
  }
  var h='';
  rows.forEach(function(r){
    var s=MON7_ST[r.st]||MON7_ST.match;
    var det='결제 <b>'+(r.hours!=null?fH(r.hours)+'h':'—')+'</b> · ';
    if(r.st==='miss') det+='2호 기록 없음';
    else if(r.st==='absent') det+='2호 결석 처리';
    else if(r.st==='check') det+='2호 <b>'+fH(r.recH)+'h</b> · 결제시간 확인 필요';
    else if(r.st==='diff') det+='2호 <b>'+fH(r.recH)+'h</b> ('+fH(Math.abs(r.hours-r.recH))+'h 차이)'+(r.note?' · '+esc(r.note):'');
    else det+='2호 <b>'+fH(r.recH)+'h</b>'+(r.note?' ('+esc(r.note)+')':'');
    h+='<article class="m7pay '+s.lamp+'">';
    h+='<div class="ph"><span>'+s.emoji+'</span><b>'+esc(r.code)+'</b><span>'+esc(mon7DateK(r.date))+'</span><em>'+esc(s.label)+'</em></div>';
    h+='<div class="pd">'+det+'</div>';
    h+='<div class="pa"><button data-m7doc="'+esc(r.code)+'|'+esc(r.date)+'">📑 소명서 작성</button></div>';
    h+='</article>';
  });
  list.innerHTML=h;
}

/* 소명서 화면 */
function mon7RenderDoc(ym,codes){
  var sel=$('#m7docCode');
  if(sel){
    sel.innerHTML=codes.map(function(c){
      var nm=mon7Name(c);
      return '<option value="'+esc(c)+'"'+(c===MON7.docCode?' selected':'')+'>'+esc(c)+(nm?(' · '+esc(nm)):'')+'</option>';
    }).join('');
    try{ sel.value=MON7.docCode; }catch(e){}
  }
  var di=$('#m7docDate');
  if(di){
    if(document.activeElement!==di) di.value=MON7.docDate;
    var ds=daysOfMonth(ym);
    di.setAttribute('min',ym+'-01');
    di.setAttribute('max',ds[ds.length-1]||(ym+'-28'));
  }
  var chips=$('#m7docChips');
  if(chips) chips.innerHTML=MON7_REASONS.map(function(r){
    return '<button data-m7reason="'+r.key+'" class="'+(MON7.reasonKey===r.key?'on':'')+'">'+esc(r.label)+'</button>';
  }).join('');
  var ta=$('#m7docNote');
  if(ta && document.activeElement!==ta) ta.value=MON7.reason||'';
  var ds=$('#m7docSub');
  if(ds) ds.textContent=MON7.docShown?(MON7.docCode+' · '+MON7.docDate):'A4 세로';
  if(MON7.sub==='doc'&&MON7.docShown){
    var cv=$('#m7cv');
    if(cv) drawMon7Doc(cv);
  }
}

/* ── 소명서 데이터 ── */
function mon7DocVeh(code,date,ym,d){
  var cfg=readTrCfg(code);
  var v=cfg.vehicleId?findVehicle(cfg.vehicleId):null;
  var k=d?trKind(d):'none';
  var dirs=[];
  if(k==='both'){ dirs=['am','pm']; }
  else if(k==='am'||k==='pm'){ dirs=[k]; }
  var log=v?readVLog(v.id,date):{am:{},pm:{}};
  var rows=[];
  dirs.forEach(function(dir){
    var lg=(log&&log[dir])||{};
    rows.push({dir:TR_DIR[dir],time:dirTime(d,dir),
      plate:v?(v.plate||v.model||v.id):'',
      driver:lg.driver||(v?v.driver:''),
      helper:lg.helper||(v?v.helper:''),
      note:lg.note||''});
  });
  return {vehicle:v,kind:k,rows:rows,assigned:!!cfg.vehicleId};
}
function mon7DocIssue(dd){
  if(!dd.match){
    return dd.rec?('2호 활동일지 기록과 전자바우처 결제내역 간에 확인이 필요한 사항이 있어 사실 관계를 소명합니다.')
      :('해당 일자의 2호 활동일지 기록이 없어 결제 내역과의 대조 결과를 소명합니다.');
  }
  var h=(dd.match.hours!=null)?fH(dd.match.hours)+'시간':'확인되지 않은 시간';
  if(dd.match.st==='absent'){
    return dd.dateK+' 전자바우처 결제내역에 '+h+'이 확인되었으나, 2호 활동일지에는 결석으로 처리되어 있습니다. 결제와 기록이 어긋난 사유를 아래와 같이 소명합니다.';
  }
  if(dd.match.st==='diff'){
    return dd.dateK+' 전자바우처 결제 인정시간 '+h+'과 2호 활동일지 기록시간 '+fH(dd.match.recH)+'시간이 일치하지 않습니다. 차이가 발생한 사유를 아래와 같이 소명합니다.';
  }
  if(dd.match.st==='miss'){
    return dd.dateK+' 전자바우처 결제내역에 '+h+'이 확인되나 2호 활동일지 기록이 저장되어 있지 않습니다. 기록 누락 사유를 아래와 같이 소명합니다.';
  }
  if(dd.match.st==='check'){
    return dd.dateK+' 전자바우처 결제내역의 이용시간이 확인되지 않아 2호 활동일지 기록('+fH(dd.match.recH)+'시간)과의 대조가 필요합니다.';
  }
  return dd.dateK+' 2호 활동일지 기록과 전자바우처 결제내역을 대조한 결과를 아래와 같이 소명합니다.';
}
function mon7DefaultReason(dd){
  if(dd.match&&dd.match.st==='absent'){
    return '해당 일자는 이용자 사정으로 결석 처리되었으나 전자바우처 결제가 사전 청구된 것으로 확인됩니다. 결제 취소·정정 절차를 진행하고, 2호 활동일지의 결석 기록과 특이사항을 함께 제출합니다.';
  }
  if(dd.match&&dd.match.st==='diff'){
    return '결제 인정시간은 전자바우처 신고 기준으로 산정되었고, 2호 활동일지는 실제 활동 구간을 기준으로 기록하여 차이가 발생하였습니다. 실제 제공 시간을 확인하여 기록을 정정하고, 초과·부족분은 다음 달 정산에 반영하겠습니다.';
  }
  return MON7_REASONS[0].text;
}
function mon7DocData(code,date,ym){
  code=normCode(code)||(getCodes()[0]||'U01');
  ym=ym||(String(date||'').slice(0,7))||state.ym;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date||''))) date=ym+'-01';
  else if(String(date).slice(0,7)!==ym) ym=String(date).slice(0,7);
  var sk=svcOf(code,ym), svc=SERVICES[sk]||SERVICES.basic;
  var d=mon7DayRec(code,date,ym);
  var pl=mon7PlanOf(ym,gidOfCode(code));
  var dow=parseYMD(date).getDay();
  var planBlocks=(pl.fixed&&pl.fixed[dow]&&pl.fixed[dow].length)?clone(pl.fixed[dow]):presetOfSvc(SERVICES[pl.svc]||svc,dow);
  var wk=mon7WeekNo(date,ym), act=null;
  if(wk&&pl.wk&&pl.wk[String(wk)]) act=pl.wk[String(wk)][String(dow)]||null;
  var s=d?statsOf(d):null;
  var pay=null, pr=mon7ReadPay(ym).rows||[];
  for(var i=0;i<pr.length;i++){ if(pr[i].code===code&&pr[i].date===date){ pay=pr[i]; break; } }
  var match=pay?mon7MatchRow(pay,ym):null;
  var veh=mon7DocVeh(code,date,ym,d);
  var staff=getStaff();
  var dd={
    code:code, name:mon7Name(code), ym:ym, date:date, dow:dow,
    dateK:expDateK(date), dateKo:expDateKo(date),
    svc:svc, st:(d?d.st:''), stLabel:(d?((ST[d.st]&&ST[d.st].label)||''):'기록 없음'),
    recH:(s?r1(s.tot):null), recGrand:(s?r1(s.tot+s.tr):null),
    planBlocks:planBlocks, act:act, rec:d,
    note:(d?trimS(d.note):''), subName:(d?trimS(d.nm):''),
    veh:veh, pay:pay, match:match,
    staffName:(staff[0]&&staff[0].name)||''
  };
  dd.issue=mon7DocIssue(dd);
  dd.reason=trimS(MON7.reason)||mon7DefaultReason(dd);
  dd.planText=mon7PlanText(dd);
  dd.recText=mon7RecText(dd);
  dd.vehText=mon7VehText(dd);
  return dd;
}
function mon7PlanText(dd){
  var out=[];
  if(dd.act){
    var a=[];
    if(trimS(dd.act.big)) a.push(trimS(dd.act.big)+(trimS(dd.act.detail)?(': '+trimS(dd.act.detail)):''));
    if(trimS(dd.act.big2)) a.push(trimS(dd.act.big2)+(trimS(dd.act.detail2)?(': '+trimS(dd.act.detail2)):''));
    if(a.length) out.push((modeIsAfter()?'방과후활동: ':'주간활동: ')+a.join(' / '));
  }
  var blocks=(dd.planBlocks||[]).map(function(b){ return b.s+'–'+b.e+' '+(b.t||'활동'); });
  if(blocks.length) out.push(blocks.join(' · '));
  if(!out.length) out.push('1호 활동계획표에 이 날의 계획이 없습니다.');
  return out.join('\n');
}
function mon7RecText(dd){
  if(!dd.rec) return '2호 활동일지 기록 없음 (정정 대상)';
  var out=['상태: '+dd.stLabel+' · 인정 '+fH(dd.recH)+'시간'+(dd.recGrand>dd.recH?(' (송영 포함 '+fH(dd.recGrand)+'h)'):'')];
  var blocks=(dd.rec.b||[]).map(function(b){ return b.s+'–'+b.e+' '+(b.t||'활동'); });
  if(blocks.length) out.push(blocks.join(' · '));
  return out.join('\n');
}
function mon7VehText(dd){
  var rows=(dd.veh&&dd.veh.rows)||[];
  if(rows.length){
    return rows.map(function(r){
      return r.dir+' '+r.time+' · '+(r.plate||'차량 미지정')+' · 운전 '+(r.driver||'-')+(r.helper?(' · 동승 '+r.helper):'')+(r.note?(' · '+r.note):'');
    }).join('\n');
  }
  if(!dd.rec) return '2호 기록이 없어 차량 운행을 확인할 수 없습니다.';
  if(dd.rec.st==='absent') return '센터 차량 운행 없음 (결석)';
  return '센터 차량 운행 없음 (자차 등·하원)';
}

/* ── 소명서 A4 캔버스 ── */
function mon7Hard(ctx,s,maxW,size,out){
  exFont(ctx,size,false);
  var line='';
  for(var i=0;i<s.length;i++){
    var ch=s.charAt(i), test=line+ch;
    if(line && ctx.measureText(test).width>maxW){ out.push(line); line=ch; }
    else line=test;
  }
  return line;
}
/* 띄어쓰기 단위로 먼저 끊고, 한 낱말이 폭을 넘으면 글자 단위로 끊는다 (시각·날짜가 쪼개지지 않게) */
function mon7WrapLines(ctx,text,maxW,size,maxLines){
  exFont(ctx,size,false);
  var out=[];
  String(text==null?'':text).split('\n').forEach(function(par){
    if(!par){ out.push(''); return; }
    var line='';
    par.split(' ').forEach(function(tok){
      if(!tok) return;
      if(tok==='·'){ line+=' ·'; return; }
      var piece=(line?(' '+tok):tok);
      if(ctx.measureText(line+piece).width<=maxW){ line+=piece; return; }
      if(line){ out.push(line); line=''; }
      if(ctx.measureText(tok).width>maxW) line=mon7Hard(ctx,tok,maxW,size,out);
      else line=tok;
    });
    if(line) out.push(line);
  });
  if(maxLines&&out.length>maxLines){
    var cut=out.slice(0,maxLines);
    exFont(ctx,size,false);
    cut[maxLines-1]=pFit(ctx,cut[maxLines-1]+' …',maxW);
    return cut;
  }
  return out;
}
function mon7DrawLines(ctx,lines,x,y,lh,size){
  (lines||[]).forEach(function(l,i){ exText(ctx,l,x,y+i*lh,size,{color:'#222'}); });
}
function mon7SecTitle(ctx,x,y,t){
  exText(ctx,t,x,y+8,24,{bold:true});
  exHLine(ctx,x,x+150,y+26,'#0f6b57',3);
  return y+50;
}
function drawMon7Doc(cv){
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=cv.getContext('2d');
  if(!ctx) return false;
  var W=1654, H=2339, M=110, CW=W-M*2;
  cv.width=W; cv.height=H;
  var dd=mon7DocData(MON7.docCode,MON7.docDate,state.ym);
  MON7.last=dd;
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H);
  exRect(ctx,56,56,W-112,H-112,{lw:2.5});

  exText(ctx,'위밀리 동백점 특수지원센터',M+10,132,22,{bold:true});
  exText(ctx,svcTitle()+' · 사후심사 소명',W-M-10,132,18,{align:'right',color:'#444'});
  exHLine(ctx,M+10,W-M-10,158,'#333',2);
  exText(ctx,'14일 사후심사 소명서',W/2,238,46,{align:'center',bold:true});
  exText(ctx,'(사후심사 지적사항에 대한 사실 확인 및 소명)',W/2,288,20,{align:'center',color:'#555'});

  var y=344, lw=250, half=(CW-lw)/2, rh=70;
  var payH=(dd.match&&dd.match.hours!=null)?(fH(dd.match.hours)+'h'):((dd.pay&&dd.pay.hours!=null)?(fH(dd.pay.hours)+'h'):'—');
  var recH=(dd.recH==null)?'기록 없음':((dd.recH===0&&dd.st==='absent')?'결석':(fH(dd.recH)+'h'));
  y=exTable(ctx,M,y,CW,[
    [{t:'제공기관',w:lw,fill:'#f1f0ea',bold:true},{t:'위밀리 동백점 특수지원센터',w:half},
     {t:'사업유형',w:lw,fill:'#f1f0ea',bold:true},{t:svcTitle(),w:CW-lw*2-half}],
    [{t:'이용자',w:lw,fill:'#f1f0ea',bold:true},{t:dd.code+(dd.name?(' ('+dd.name+')'):''),w:half},
     {t:'서비스',w:lw,fill:'#f1f0ea',bold:true},{t:dd.svc.label,w:CW-lw*2-half}],
    [{t:'대상 일자',w:lw,fill:'#f1f0ea',bold:true},{t:dd.dateK,w:half},
     {t:'결제 / 2호 기록',w:lw,fill:'#f1f0ea',bold:true},{t:payH+' / '+recH,w:CW-lw*2-half}],
    [{t:'작성일',w:lw,fill:'#f1f0ea',bold:true},{t:expDateK(mon7Today()),w:half},
     {t:'담당자',w:lw,fill:'#f1f0ea',bold:true},{t:dd.staffName||'-',w:CW-lw*2-half}]
  ],rh);

  /* 1. 지적사항 */
  y+=32;
  y=mon7SecTitle(ctx,M,y,'1. 지적사항');
  var iLines=mon7WrapLines(ctx,dd.issue,CW-44,21,5);
  var ih=Math.max(96,iLines.length*32+40);
  exRect(ctx,M,y,CW,ih,{fill:'#fbfaf5'});
  mon7DrawLines(ctx,iLines,M+22,y+30,32,21);
  y+=ih+28;

  /* 2. 소명 사유 */
  y=mon7SecTitle(ctx,M,y,'2. 소명 사유');
  var rLines=mon7WrapLines(ctx,dd.reason,CW-44,21,7);
  var rh2=Math.max(126,rLines.length*32+42);
  exRect(ctx,M,y,CW,rh2,{fill:'#ffffff'});
  mon7DrawLines(ctx,rLines,M+22,y+30,32,21);
  y+=rh2+28;

  /* 3. 일자별 기록 */
  y=mon7SecTitle(ctx,M,y,'3. 일자별 기록');
  var rows=[
    ['1호 활동계획',dd.planText,20,5],
    ['2호 활동기록',dd.recText,20,6],
    ['특이사항',dd.note||'-',20,3],
    ['대체인력',dd.subName||'-',20,2],
    ['4호 차량운행',dd.vehText,19,5]
  ];
  rows.forEach(function(r){
    var lines=mon7WrapLines(ctx,r[1],CW-lw-40,r[2],r[3]);
    var h=Math.max(70,lines.length*30+28);
    exRect(ctx,M,y,lw,h,{fill:'#f1f0ea'});
    exText(ctx,r[0],M+lw/2,y+h/2,18,{align:'center',bold:true});
    exRect(ctx,M+lw,y,CW-lw,h,{});
    mon7DrawLines(ctx,lines,M+lw+20,y+26,30,r[2]);
    y+=h;
  });

  /* 4. 확인 사항 */
  y+=30;
  y=mon7SecTitle(ctx,M,y,'4. 확인 사항');
  var cLines=mon7WrapLines(ctx,'위와 같이 서비스 제공 사실과 기록을 확인하며, 지적사항에 대하여 소명합니다. 아래 자료를 함께 제출합니다.',CW,20,3);
  mon7DrawLines(ctx,cLines,M,y+6,30,20);
  var dy=y+cLines.length*30+34;
  exText(ctx,'제출 자료',M,dy,20,{bold:true});
  var docs=['1호 활동계획표','2호 활동일지','4호 차량운행일지(해당 시)','전자바우처 결제내역'];
  docs.forEach(function(t,i){
    exText(ctx,'☐ '+t,M+18+(i%2)*(CW/2),dy+38+Math.floor(i/2)*32,18,{color:'#333'});
  });
  var sy=Math.min(dy+150,H-400);
  exText(ctx,dd.dateKo,W/2,sy,24,{align:'center'});
  exText(ctx,'위밀리 동백점 특수지원센터',W/2,sy+56,24,{align:'center',bold:true});
  var roles=[['담당자',dd.staffName],['센터장','']];
  roles.forEach(function(r,i){
    var bw=(CW-100)/2, bx=M+30+i*(bw+40), by=sy+130;
    exText(ctx,r[0],bx,by,19,{color:'#333'});
    exHLine(ctx,bx+90,bx+bw,by+26,'#333',1.2);
    if(r[1]) exText(ctx,r[1],bx+bw,by-2,19,{align:'right'});
    exText(ctx,'(서명 또는 인)',bx+90,by+48,15,{color:'#777'});
  });
  exText(ctx,'※ 본 소명서는 14일 사후심사 지적사항에 대한 사실 확인 자료로 제출합니다.',W/2,H-148,17,{align:'center',color:'#555'});
  return true;
}
function mon7DocURL(){
  var cv=$('#m7cv');
  if(!cv||typeof cv.toDataURL!=='function') return '';
  try{ return cv.toDataURL('image/png'); }catch(e){ return ''; }
}
function mon7SavePng(){
  var url=mon7DocURL();
  if(!url) return false;
  var dd=MON7.last||mon7DocData(MON7.docCode,MON7.docDate,state.ym);
  var name='사후심사_소명서_'+(dd.code||'U01')+'_'+(dd.date||'');
  try{
    var a=document.createElement('a');
    a.href=url; a.download=name+'.png'; a.rel='noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} },2000);
  }catch(e){ return false; }
  toast('소명서 이미지를 저장했습니다');
  return true;
}
function mon7Print(){
  var area=$('#m7printArea'), url=mon7DocURL();
  if(!area||!url) return false;
  area.innerHTML='<img src="'+url+'" alt="14일 사후심사 소명서">';
  area.hidden=false;
  try{ document.body.classList.add('m7printing'); }catch(e){}
  try{ if(window.print) window.print(); }catch(e){}
  try{
    window.onafterprint=function(){
      area.hidden=true; area.innerHTML='';
      try{ document.body.classList.remove('m7printing'); }catch(e){}
      window.onafterprint=null;
    };
  }catch(e){}
  return true;
}
function mon7OpenDoc(code,date){
  MON7.sub='doc';
  MON7.docCode=normCode(code)||MON7.docCode;
  if(/^\d{4}-\d{2}-\d{2}$/.test(String(date||''))) MON7.docDate=date;
  MON7.docShown=true;
  renderMon7();
  return true;
}
function mon7OpenDay(code,date){
  if(!code||!/^\d{4}-\d{2}-\d{2}$/.test(String(date||''))) return false;
  state.cat='user'; state.mode='log'; state.code=code; state.ym=date.slice(0,7);
  ssSet('cat','user'); ssSet('mode','log'); ssSet('code',code); ssSet('ym',state.ym);
  renderMode();
  renderAll();
  openSheet(date);
  return true;
}

/* ── 7호 이벤트 ── */
function onMon7Click(ev){
  if(!ev||!ev.target||!ev.target.closest) return false;
  var el;
  el=ev.target.closest('[data-m7sub]');
  if(el){
    var k=el.getAttribute('data-m7sub');
    MON7.sub=(k==='pay'||k==='doc')?k:'scan';
    if(MON7.sub==='doc') MON7.docShown=true;
    renderMon7();
    return true;
  }
  el=ev.target.closest('[data-m7filter]');
  if(el){ MON7.payFilter=(el.getAttribute('data-m7filter')==='risk')?'risk':'all'; renderMon7(); return true; }
  el=ev.target.closest('[data-m7go]');
  if(el){
    var p=String(el.getAttribute('data-m7go')||'').split('|');
    mon7OpenDay(p[0],p[1]);
    return true;
  }
  el=ev.target.closest('[data-m7doc]');
  if(el){
    var q=String(el.getAttribute('data-m7doc')||'').split('|');
    mon7OpenDoc(q[0],q[1]);
    return true;
  }
  el=ev.target.closest('[data-m7open]');
  if(el){ var og=el.getAttribute('data-m7open'); if(og==='docs9') d9Go('isp'); else d8Go(og); return true; }
  el=ev.target.closest('[data-m7reason]');
  if(el){
    var rk=el.getAttribute('data-m7reason'), found=null;
    MON7_REASONS.forEach(function(r){ if(r.key===rk) found=r; });
    if(found){ MON7.reasonKey=found.key; MON7.reason=found.text; }
    var ta=$('#m7docNote'); if(ta) ta.value=MON7.reason;
    renderMon7();
    return true;
  }
  if(ev.target.closest('#m7areaSave')){
    var ai=$('#m7area'); mon7SaveArea(ai?ai.value:'');
    return true;
  }
  if(ev.target.closest('#m7import')){
    var tx=$('#m7text'); mon7ImportText(tx?tx.value:'','paste');
    return true;
  }
  if(ev.target.closest('#m7sample')){ mon7SampleImport(); return true; }
  if(ev.target.closest('#m7fileBtn')){
    var fi=$('#m7file'); if(fi&&fi.click) fi.click();
    return true;
  }
  if(ev.target.closest('#m7docMake')){
    var note=$('#m7docNote'); if(note) MON7.reason=String(note.value||'');
    if(!trimS(MON7.reason)) MON7.reason=mon7DefaultReason(mon7DocData(MON7.docCode,MON7.docDate,state.ym));
    MON7.docShown=true; MON7.sub='doc';
    renderMon7();
    toast('소명서를 만들었습니다');
    return true;
  }
  if(ev.target.closest('#m7docPng')){ mon7SavePng(); return true; }
  if(ev.target.closest('#m7docPrint')){ mon7Print(); return true; }
  return false;
}
function onMon7Input(ev){
  var t=ev&&ev.target;
  if(!t||!t.id) return false;
  if(t.id==='m7docNote'){ MON7.reason=String(t.value==null?'':t.value); MON7.reasonKey=''; return true; }
  if(t.id==='m7area'||t.id==='m7text') return true;
  return false;
}
function onMon7Change(ev){
  var t=ev&&ev.target;
  if(!t) return false;
  if(t.id==='m7docCode'){ MON7.docCode=normCode(t.value)||MON7.docCode; MON7.docShown=true; renderMon7(); return true; }
  if(t.id==='m7docDate'){
    var v=String(t.value||'');
    if(/^\d{4}-\d{2}-\d{2}$/.test(v)) MON7.docDate=v;
    MON7.docShown=true; renderMon7(); return true;
  }
  if(t.id==='m7file'&&t.files&&t.files.length){ mon7ReadFile(t.files[0]); return true; }
  if(t.id==='m7area'){ mon7SaveArea(t.value); return true; }
  return false;
}

/* ══════════ 8호: 센터관리 — 비치서류(협력기관·안전·인권교육·인력) ══════════
   [서식 제22호] 협력기관 정보지 · [서식 제23호] 업무협약서 · [서식 제29호] 결격사유 부존재 서약서
   교육은 한 자리에 모아 두고 분류(kind)로 나눈다. 2026년 지침으로 인권침해 예방교육이 신설되어
   안전교육(이용자·인력 연 2회) · 이용자 인권교육(연 2회) · 종사자 인권교육(연 2회)을 따로 센다.
   저장 키
     wemily.v1.partner8              = [{id,name,ceo,addr,tel,program,cap,start,end,signed,date,writer,note}]
     wemily.v1.safety8.{YYYY}        = [{id,date,half,kind:'safe'|'user'|'staff',topic,instructor,attend,count,content,photos:[],writer}]
     wemily.v1.staffdoc8             = {선생님ID:{oath,oathDate,eduDate,eduDue,liabEnd,four,note}}
   kind가 없는 기존 일지는 모두 안전교육으로 읽는다(기존 데이터 100% 호환).
   화면을 열기만 해서는 아무것도 저장하지 않는다. */
var PARTNER8_KEY=STORE+'partner8', STAFFDOC8_KEY=STORE+'staffdoc8';
var D8_EDU_KINDS=[
  {k:'safe',label:'안전교육',short:'안전',badge:'🦺'},
  {k:'user',label:'이용자 인권교육',short:'인권·이용자',badge:'🤝'},
  {k:'staff',label:'종사자 인권교육',short:'인권·종사자',badge:'👥'}
];
var SAFETY8_TOPICS=['소방안전','응급처치','감염병 예방','아동학대 예방','성폭력 예방','안전사고 예방','직접 입력'];
var RIGHTS8_TOPICS=['인권침해 예방','장애인 인권','성인권 교육','아동학대 예방','직장 내 성희롱 예방','직장 내 괴롭힘 예방','직접 입력'];
var D8_SUBS=[{k:'partner',label:'🤝 협력기관'},{k:'safety',label:'🦺 안전·인권교육'},{k:'staff',label:'👩‍🏫 인력·보험'}];
var D8={sub:'partner',form:'',edit:'',del:'',prev:'',prevId:'',open:false,prefill:'',certDel:''};
var D8FD=null;

/* ── 교육 분류 ── */
function d8KindOk(k){ return (k==='user'||k==='staff')?k:'safe'; }
function d8KindDef(k){
  k=d8KindOk(k);
  for(var i=0;i<D8_EDU_KINDS.length;i++){ if(D8_EDU_KINDS[i].k===k) return D8_EDU_KINDS[i]; }
  return D8_EDU_KINDS[0];
}
function d8KindLabel(k){ return d8KindDef(k).label; }
function d8KindTopics(k){ return (d8KindOk(k)==='safe')?SAFETY8_TOPICS:RIGHTS8_TOPICS; }
/* 같은 해 일지 중 한 분류만 골라 낸다 */
function d8EduOf(list,k){
  k=d8KindOk(k);
  return (list||[]).filter(function(e){ return d8KindOk(e&&e.kind)===k; });
}
function d8EduHalf(list,k,half,month){ return d8HalfState(d8EduOf(list,k),half,month); }

/* ── 값 다루기 ── */
function d8Year(ym){
  var y=parseInt(String(ym||state.ym||'').slice(0,4),10);
  return isFinite(y)?String(y):String(new Date().getFullYear());
}
function d8SafetyKey(y){ return STORE+'safety8.'+y; }
function d8Today(){ return ymdOf(new Date()); }
function d8DateK(s){ return expDateK(s); }
function d8DateKo(s){ return expDateKo(s); }
function d8Range(a,b){
  var t=[];
  if(/^\d{4}-\d{2}-\d{2}$/.test(String(a||''))) t.push(d8DateK(a));
  if(/^\d{4}-\d{2}-\d{2}$/.test(String(b||''))) t.push(d8DateK(b));
  return t.length?t.join(' ~ '):'미정';
}
function d8Norm(s){ return trimS(s).replace(/\s+/g,' ').toLowerCase(); }
function d8Num(v,d){
  var s=String(v==null?'':v).replace(/[^0-9\-]/g,'');
  if(s===''||s==='-') return d;
  var n=parseInt(s,10);
  return isFinite(n)?n:d;
}
function d8Due(dateStr){
  var s=String(dateStr||'');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s)) return {key:'none',label:'미입력',days:null};
  var diff=Math.round((parseYMD(s).getTime()-parseYMD(d8Today()).getTime())/86400000);
  if(diff<0) return {key:'over',label:Math.abs(diff)+'일 경과',days:diff};
  if(diff===0) return {key:'soon',label:'오늘까지',days:0};
  if(diff<=30) return {key:'soon',label:'D-'+diff,days:diff};
  return {key:'ok',label:'D-'+diff,days:diff};
}
function d8ScanMonths(){
  var y=d8Year(state.ym), out=[(parseInt(y,10)-1)+'-12'];
  for(var m=1;m<=12;m++) out.push(y+'-'+p2(m));
  if(state.pym && out.indexOf(state.pym)<0) out.push(state.pym);
  return out;
}

/* ── 협력기관 저장 ── */
function getPartners(){
  var raw=lsGet(PARTNER8_KEY);
  if(!raw) return [];
  try{
    var a=JSON.parse(raw);
    if(!Array.isArray(a)) return [];
    return a.filter(function(o){ return o&&typeof o==='object'&&o.id; }).map(function(o){
      return {id:String(o.id),name:trimS(o.name),ceo:trimS(o.ceo),addr:trimS(o.addr),tel:trimS(o.tel),
        program:trimS(o.program),cap:Math.max(0,d8Num(o.cap,0)),
        start:String(o.start||''),end:String(o.end||''),
        signed:(o.signed===true||o.signed==='true'),
        date:String(o.date||''),writer:trimS(o.writer),note:trimS(o.note||'')};
    });
  }catch(e){ return []; }
}
function savePartners(a){ return lsSet(PARTNER8_KEY,JSON.stringify(a||[])); }
function partner8ById(id){
  var a=getPartners();
  for(var i=0;i<a.length;i++){ if(a[i].id===id) return a[i]; }
  return null;
}
function partner8ByName(name){
  var k=d8Norm(name);
  if(!k) return null;
  var a=getPartners();
  for(var i=0;i<a.length;i++){ if(d8Norm(a[i].name)===k) return a[i]; }
  return null;
}
function partner8NextId(a){
  var mx=0;
  (a||[]).forEach(function(p){ var m=/^P(\d+)$/.exec(String(p.id||'')); if(m) mx=Math.max(mx,parseInt(m[1],10)); });
  return 'P'+(mx+1);
}
function partner8Status(p){
  if(!p) return {key:'none',label:'미등록'};
  var end=String(p.end||'');
  if(!p.signed) return {key:'unsigned',label:'협약 미체결'};
  if(!/^\d{4}-\d{2}-\d{2}$/.test(end)) return {key:'nodate',label:'만료일 미입력'};
  var due=d8Due(end);
  if(due.key==='over') return {key:'over',label:'협약 만료 '+due.label};
  if(due.key==='soon') return {key:'soon',label:'만료 임박 '+due.label};
  return {key:'ok',label:'협약 유효 '+due.label};
}

/* ── 안전교육 저장 ── */
function getSafety(y){
  var raw=lsGet(d8SafetyKey(y));
  if(!raw) return [];
  try{
    var a=JSON.parse(raw);
    if(!Array.isArray(a)) return [];
    return a.filter(function(o){ return o&&typeof o==='object'; }).map(function(o){
      return {id:String(o.id||''),date:String(o.date||''),
        half:(o.half==='H2'?'H2':'H1'),kind:d8KindOk(o.kind),topic:trimS(o.topic),
        instructor:trimS(o.instructor),attend:trimS(o.attend),
        count:Math.max(0,d8Num(o.count,0)),content:trimS(o.content||''),
        photos:(Array.isArray(o.photos)?o.photos:[]).filter(function(x){ return typeof x==='string'&&x; }),
        writer:trimS(o.writer)};
    }).sort(function(a,b){ return a.date<b.date?1:(a.date>b.date?-1:0); });
  }catch(e){ return []; }
}
function saveSafety(y,list){ return lsSet(d8SafetyKey(y),JSON.stringify(list||[])); }
function safety8NextId(y,list){
  var mx=0;
  (list||[]).forEach(function(e){ var m=/(\d+)$/.exec(String(e.id||'')); if(m&&String(e.id).indexOf(y+'-')===0) mx=Math.max(mx,parseInt(m[1],10)); });
  return y+'-'+p2(mx+1);
}
function d8HalfOf(date){
  var m=parseInt(String(date||'').slice(5,7),10);
  return (isFinite(m)&&m>=7)?'H2':'H1';
}
function d8HalfName(h){ return h==='H2'?'하반기':'상반기'; }
function d8HalfFind(list,half){
  var hit=null;
  (list||[]).forEach(function(e){ if(e.half===half && (!hit||e.date>hit.date)) hit=e; });
  return hit;
}
function d8HalfState(list,half,month){
  var hit=d8HalfFind(list,half);
  if(hit) return {key:'ok',entry:hit};
  if(half==='H1') return {key:(month>=6?'over':'wait')};
  if(month<7) return {key:'na'};
  return {key:(month>=12?'over':'wait')};
}

/* ── 제공인력 서류 저장 ── */
function staffDocNorm(o){
  o=o||{};
  return {oath:(o.oath===true||o.oath==='true'),
    oathDate:String(o.oathDate||''),eduDate:String(o.eduDate||''),eduDue:String(o.eduDue||''),
    liabEnd:String(o.liabEnd||''),four:(o.four===true||o.four==='true'),note:trimS(o.note||'')};
}
function getStaffDocs(){
  var out={}, raw=lsGet(STAFFDOC8_KEY);
  if(raw){
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object'&&!Array.isArray(o)){
        Object.keys(o).forEach(function(k){ out[k]=staffDocNorm(o[k]); });
      }
    }catch(e){}
  }
  return out;
}
function saveStaffDocs(o){ return lsSet(STAFFDOC8_KEY,JSON.stringify(o||{})); }
function staffDocOf(docs,id){
  var d=(docs&&docs[id])||null;
  return staffDocNorm(d);
}
function staffDocState(s,d){
  var out={red:0,yellow:0,items:[]};
  d=d||staffDocNorm(null);
  if(!d.oath){ out.red++; out.items.push({key:'oath',lvl:'red',label:'[서식 29호] 결격사유 서약서 미제출'}); }
  var edu=d8Due(d.eduDue);
  if(edu.key==='over'){ out.red++; out.items.push({key:'edu',lvl:'red',label:'보수교육 만료 '+edu.label}); }
  else if(edu.key==='soon'){ out.yellow++; out.items.push({key:'edu',lvl:'yellow',label:'보수교육 만료 임박 '+edu.label}); }
  else if(edu.key==='none'){ out.yellow++; out.items.push({key:'edu',lvl:'yellow',label:'보수교육 만료일 미입력'}); }
  var ins=d8Due(d.liabEnd);
  if(ins.key==='over'){ out.red++; out.items.push({key:'ins',lvl:'red',label:'배상책임보험 만료 '+ins.label}); }
  else if(ins.key==='soon'){ out.yellow++; out.items.push({key:'ins',lvl:'yellow',label:'배상책임보험 만료 임박 '+ins.label}); }
  else if(ins.key==='none'){ out.yellow++; out.items.push({key:'ins',lvl:'yellow',label:'배상책임보험 만료일 미입력'}); }
  if(!d.four){ out.yellow++; out.items.push({key:'four',lvl:'yellow',label:'4대보험 미가입'}); }
  return out;
}

/* ── 종사자 인권교육 수료증 (연도별)
   wemily.v1.staffcert8.{YYYY} = {선생님ID:{H1:{done,date,img},H2:{done,date,img}}}
   img는 expShrink(최대 900px·JPEG 72%)로 압축한 dataURL. staffdoc8과는 따로 두어 기존 값을 건드리지 않는다.
   화면을 열기만 해서는 아무 값도 쓰지 않는다. */
var D8_GSEEK_URL='https://www.gseek.kr/course/online/job-mandatory/legal/other/disability-rights-education';
var D8_NHRC_URL='https://edu.humanrights.go.kr';
var D8CERT_OPEN={};
function d8CertYear(){ return d8Year(state.ym); }
function d8CertKey(y){ return STORE+'staffcert8.'+y; }
function cert8Norm(c){
  c=c||{};
  return {done:(c.done===true||c.done==='true'||c.done===1),
    date:(/^\d{4}-\d{2}-\d{2}$/.test(String(c.date||''))?String(c.date):''),
    img:(typeof c.img==='string'?c.img:'')};
}
function cert8StaffNorm(o){ o=o||{}; return {H1:cert8Norm(o.H1),H2:cert8Norm(o.H2)}; }
function getCerts(y){
  var out={}, raw=lsGet(d8CertKey(y));
  if(raw){
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object'&&!Array.isArray(o)){
        Object.keys(o).forEach(function(k){ out[k]=cert8StaffNorm(o[k]); });
      }
    }catch(e){}
  }
  return out;
}
function saveCerts(y,o){ return lsSet(d8CertKey(y),JSON.stringify(o||{})); }
function cert8Of(certs,id){ return cert8StaffNorm((certs||{})[id]); }
function cert8Done(c){ return !!(c&&c.done); }
/* 반기 제출 상태: ok(제출) · over(기한 지남) · wait(아직) · na(해당 전) — 일지 반기 계산과 같은 기준 */
function cert8State(c,half,month){
  if(cert8Done(c)) return {key:'ok',label:'제출'};
  if(half==='H1') return (month>=6)?{key:'over',label:'미제출'}:{key:'wait',label:'예정'};
  if(month<7) return {key:'na',label:'해당 전'};
  return (month>=12)?{key:'over',label:'미제출'}:{key:'wait',label:'예정'};
}
function cert8BadgeCls(st){ return (st.key==='ok')?'ok':((st.key==='over')?'over':((st.key==='wait')?'soon':'none')); }
function cert8BadgeTxt(st,half){
  if(st.key==='ok') return d8HalfName(half)+' ✅';
  if(st.key==='over') return d8HalfName(half)+' ⚠️ 미제출';
  if(st.key==='wait') return d8HalfName(half)+' ⏳ 예정';
  return d8HalfName(half)+' —';
}
function cert8Tally(staff,certs){
  var t={n:(staff||[]).length,h1:0,h2:0,miss1:[],miss2:[]};
  (staff||[]).forEach(function(s){
    var c=cert8Of(certs,s.id), nm=(s.name||s.id);
    if(cert8Done(c.H1)) t.h1++; else t.miss1.push(nm);
    if(cert8Done(c.H2)) t.h2++; else t.miss2.push(nm);
  });
  t.all1=(t.n>0&&t.h1===t.n);
  t.all2=(t.n>0&&t.h2===t.n);
  return t;
}
function d8CertPatch(id,half,patch){
  if(!id||!staffById(id)){ toast('제공인력을 먼저 등록해 주세요'); return false; }
  var y=d8CertYear(), all=getCerts(y), rec=cert8StaffNorm(all[id]);
  var k=(half==='H2')?'H2':'H1', nx=cert8Norm(rec[k]);
  Object.keys(patch||{}).forEach(function(f){ if(patch[f]!==undefined) nx[f]=patch[f]; });
  rec[k]=nx;
  all[id]=rec;
  if(!saveCerts(y,all)){ toast('저장 공간이 부족합니다. 수료증 사진을 줄여 다시 시도해 주세요.'); return false; }
  renderD8();
  return true;
}
function d8CertAddPhoto(id,half,file){
  if(!id||!file) return false;
  expFileData(file,function(url){
    if(!url){ toast('수료증 사진을 읽지 못했습니다'); return; }
    expShrink(url,function(small){
      if(!small){ toast('수료증 사진을 읽지 못했습니다'); return; }
      if(d8CertPatch(id,half,{img:small,done:true})) toast(d8HalfName(half)+' 수료증을 첨부했습니다');
    });
  });
  return true;
}
/* 공식 무료 링크 안내 — staff: GSEEK 종사자 인권교육 / user: 국가인권위원회 이용자 자료 */
function d8LinkBox(kind){
  var h='';
  if(kind!=='user'){
    h+='<div class="d8link"><div class="lt">👥 종사자 인권교육 — 경기도 지식(GSEEK) 「행복한 동행, 장애인인권교육」</div>';
    h+='<div class="ld">8차시(4시간) · 법정의무교육 · 무료 수강 · 수료증 발급 · 장애인복지시설 종사자·이용자 대상</div>';
    h+='<a href="'+D8_GSEEK_URL+'" target="_blank" rel="noopener">강의 열기 ↗</a></div>';
  }
  if(kind!=='staff'){
    h+='<div class="d8link"><div class="lt">🤝 이용자 인권교육 참고 — 국가인권위원회 인권교육센터 「알고, 지켜요」·「카페 다온입니다」</div>';
    h+='<div class="ld">발달장애인을 위해 만든 인권교육 영상 2편(각 10분 이내). 이용자 교육 자료로 쓰기 좋습니다.</div>';
    h+='<a href="'+D8_NHRC_URL+'" target="_blank" rel="noopener">자료 보기 ↗</a></div>';
  }
  return h;
}
/* 선생님 카드 안의 수료증 입력 — 저장하면 바로 renderD8()로 다시 그린다 */
function d8CertBlock(s,y,certs,month){
  var c=cert8Of(certs,s.id);
  var st1=cert8State(c.H1,'H1',month), st2=cert8State(c.H2,'H2',month);
  var open=!!D8CERT_OPEN[s.id];
  var h='<div class="d8cert'+(open?' open':'')+'">';
  h+='<button type="button" class="d8certhead" data-d8certopen="'+esc(s.id)+'" aria-expanded="'+(open?'true':'false')+'">';
  h+='<span>🎓 인권교육 수료증 ('+y+')</span>';
  h+='<em class="d8badge '+cert8BadgeCls(st1)+'">'+esc(cert8BadgeTxt(st1,'H1'))+'</em>';
  h+='<em class="d8badge '+cert8BadgeCls(st2)+'">'+esc(cert8BadgeTxt(st2,'H2'))+'</em>';
  h+='<i class="fa">▾</i></button>';
  if(!open){ return h+'</div>'; }
  h+='<div class="d8certbody">';
  ['H1','H2'].forEach(function(half){
    var cc=cert8Norm(half==='H2'?c.H2:c.H1), st=(half==='H2'?st2:st1);
    var cls=(st.key==='ok')?'ok':((st.key==='over')?'no':'');
    var key=esc(s.id)+'|'+half;
    h+='<div class="d8certh '+cls+'">';
    h+='<div class="ch"><b>'+d8HalfName(half)+(half==='H1'?' (1~6월)':' (7~12월)')+'</b>';
    h+='<em class="d8badge '+cert8BadgeCls(st)+'">'+(cert8Done(cc)?'✅ 제출':(st.key==='over'?'⚠️ 미제출':(st.key==='wait'?'⏳ 예정':'— 해당 전')))+'</em></div>';
    if(cc.img){
      h+='<div class="d8certimg"><img src="'+cc.img+'" alt="'+esc(d8HalfName(half))+' 수료증">';
      h+='<button type="button" data-d8certdelimg="'+key+'" aria-label="수료증 삭제">✕</button></div>';
      if(D8.certDel===key){
        h+='<div class="d8ask">'+esc(d8HalfName(half))+' 수료증 사진을 지울까요? 수료일과 제출 기록은 남습니다.<div class="xb"><button type="button" data-d8certdelno="1">취소</button><button type="button" class="ok" data-d8certdelok="'+key+'">삭제</button></div></div>';
      }
    }else{
      h+='<div class="cnone">수료증 사진 없음</div>';
    }
    h+='<div class="xup"><label>📷 '+(cc.img?'수료증 교체':'수료증 첨부')+'<input type="file" id="d8certImg_'+esc(s.id)+'_'+half+'" accept="image/*"></label></div>';
    h+='<label class="xf">수료일<input type="date" id="d8certDate_'+esc(s.id)+'_'+half+'" value="'+cc.date+'" aria-label="'+esc(d8HalfName(half))+' 수료일"></label>';
    h+='<div class="d8tog">';
    h+='<button type="button" data-d8certdone="'+key+'" class="'+(cert8Done(cc)?'on':'')+'">✅ 수료</button>';
    h+='<button type="button" data-d8certundone="'+key+'" class="'+(cert8Done(cc)?'':'on')+'">⚠️ 미제출</button>';
    h+='</div></div>';
  });
  h+='<p class="d8fine">수료증 사진은 최대 폭 900px · JPEG(72%)로 압축해 이 기기에 저장합니다. 반기마다 1장씩 보관하고, 제출할 때는 사진을 길게 눌러 내려받아 쓰세요.</p>';
  h+='</div></div>';
  return h;
}
function d8CertSummary(staff,certs,month,y){
  var t=cert8Tally(staff,certs);
  if(!t.n) return '<div class="d8empty"><b>등록된 제공인력이 없습니다</b>8호 인력·보험에서 선생님을 등록하면 수료증 제출 현황을 함께 셉니다.</div>';
  var h='<div class="d8certline">'+y+'년 전체 <b>'+t.n+'명</b> 중 상반기 <b>'+t.h1+'명</b> · 하반기 <b>'+t.h2+'명</b> 제출</div>';
  h+='<div class="d8cchips">';
  h+='<span class="'+(t.all1?'ok':(month>=6?'no':''))+'">상반기 '+t.h1+'/'+t.n+(t.all1?' ✅ 전원 제출 · 참고 완료':(month>=6?' · '+(t.n-t.h1)+'명 미제출':' · 6월까지 제출'))+'</span>';
  h+='<span class="'+(t.all2?'ok':(month>=12?'no':''))+'">하반기 '+t.h2+'/'+t.n+(t.all2?' ✅ 전원 제출 · 참고 완료':(month<7?' · 7월부터':(month>=12?' · '+(t.n-t.h2)+'명 미제출':' · 12월까지 제출')))+'</span>';
  h+='</div>';
  h+='<div class="d8who">';
  staff.forEach(function(s){
    var c=cert8Of(certs,s.id);
    h+='<span class="'+(cert8Done(c.H1)&&cert8Done(c.H2)?'ok':'')+'"><b>'+esc(s.name||s.id)+'</b> 상 '+(cert8Done(c.H1)?'✅':'⚠️')+' · 하 '+(cert8Done(c.H2)?'✅':'⚠️')+'</span>';
  });
  h+='</div>';
  var miss=[];
  if(!t.all1 && month>=6 && t.miss1.length) miss.push('상반기 '+t.miss1.length+'명('+t.miss1.slice(0,3).join('·')+(t.miss1.length>3?' 외':'')+')');
  if(!t.all2 && month>=12 && t.miss2.length) miss.push('하반기 '+t.miss2.length+'명('+t.miss2.slice(0,3).join('·')+(t.miss2.length>3?' 외':'')+')');
  if(miss.length) h+='<div class="cmiss">미제출 '+miss.join(' · ')+' — 👩‍🏫 인력·보험 탭에서 카드를 열어 수료증을 넣어 주세요.</div>';
  return h;
}

/* ── 협력기관 자동 감지 (1호 계획 · 2호 일지) ── */
function d8ActText(a){
  if(!a||typeof a!=='object') return '';
  if(trimS(a.t)) return trimS(a.t);
  var t=[], x1=trimS(a.big), d1=trimS(a.detail), x2=trimS(a.big2), d2=trimS(a.detail2);
  if(x1||d1) t.push(x1+(d1?(': '+d1):''));
  if(x2||d2) t.push(x2+(d2?(': '+d2):''));
  return t.join(' / ');
}
function d8CoopNames(text){
  var out=[], s=String(text==null?'':text), re=/\(\s*협\s*\)\s*([^\s(),·\/]{1,20})/g, m;
  while((m=re.exec(s))){ var n=trimS(m[1]); if(n) out.push(n); }
  return out;
}
function d8UseMap(months){
  var out={}, regs=getPartners();
  function add(name,src,ym){
    name=trimS(name);
    if(!name) return;
    var k=d8Norm(name);
    if(!out[k]) out[k]={name:name,plan:0,day:0,months:{},last:''};
    out[k][src]++;
    out[k].months[ym]=1;
    if(!out[k].last||ym>out[k].last) out[k].last=ym;
  }
  function block(b,src,ym){
    if(!b||typeof b!=='object') return;
    var txt=d8ActText(b), got={};
    var names=[];
    if(b.c==='coop' && trimS(b.o)) names.push(trimS(b.o));
    d8CoopNames(txt).forEach(function(n){ names.push(n); });
    regs.forEach(function(p){
      var n=trimS(p.name);
      if(n && txt.indexOf(n)>=0) names.push(n);
    });
    names.forEach(function(n){
      var k=d8Norm(n);
      if(!k||got[k]) return;
      got[k]=1;
      add(n,src,ym);
    });
  }
  (months||[]).forEach(function(ym){
    getGroups().forEach(function(g){
      var raw=readPlanForKey(ym,g.id);
      if(!raw) return;
      var o=null;
      try{ o=JSON.parse(raw); }catch(e){}
      if(!o||typeof o!=='object') return;
      if(o.fixed&&typeof o.fixed==='object'){
        Object.keys(o.fixed).forEach(function(dow){
          var arr=o.fixed[dow];
          if(!Array.isArray(arr)) return;
          arr.forEach(function(b){ block(b,'plan',ym); });
        });
      }
      if(o.wk&&typeof o.wk==='object'){
        Object.keys(o.wk).forEach(function(w){
          var wd=o.wk[w];
          if(!wd||typeof wd!=='object') return;
          Object.keys(wd).forEach(function(dow){ block(wd[dow],'plan',ym); });
        });
      }
    });
    getCodes().forEach(function(c){
      daysOfMonth(ym).forEach(function(date){
        var raw=lsGet(STORE+'day.'+c+'.'+ym+'.'+date);
        if(!raw) return;
        var d=null;
        try{ d=JSON.parse(raw); }catch(e){}
        if(!d||!Array.isArray(d.b)) return;
        d.b.forEach(function(b){ block(b,'day',ym); });
      });
    });
  });
  return out;
}
function d8UseList(map){
  var out=[];
  Object.keys(map||{}).forEach(function(k){ out.push(map[k]); });
  out.sort(function(a,b){ return d8Norm(a.name)<d8Norm(b.name)?-1:(d8Norm(a.name)>d8Norm(b.name)?1:0); });
  return out;
}

/* ── 8호 화면 ── */
function renderD8(){
  if(!(state.cat==='center'&&state.mode==='docs8')) return;
  renderMast();
  var ym=state.ym, y=d8Year(ym), month=parseInt(String(ym).slice(5,7),10)||1;
  var partners=getPartners(), staff=getStaff(), docs=getStaffDocs(), safety=getSafety(y), certs=getCerts(y);
  var use=d8UseMap(d8ScanMonths()), useList=d8UseList(use);

  var unreg=0, regBad=0, regSoon=0, usedReg=[];
  useList.forEach(function(u){
    var p=partner8ByName(u.name);
    if(!p){ unreg++; return; }
    usedReg.push(p.id);
    var st=partner8Status(p);
    if(st.key==='over'||st.key==='unsigned'||st.key==='none') regBad++;
    else if(st.key==='soon'||st.key==='nodate') regSoon++;
  });
  partners.forEach(function(p){
    if(usedReg.indexOf(p.id)>=0) return;
    var st=partner8Status(p);
    if(st.key==='over'||st.key==='unsigned'||st.key==='none') regBad++;
    else if(st.key==='soon'||st.key==='nodate') regSoon++;
  });
  var pLevel=(unreg||regBad)?'red':(regSoon?'yellow':'green');

  var h1=d8EduHalf(safety,'safe','H1',month), h2=d8EduHalf(safety,'safe','H2',month);
  function halfLevel(s){ return s.key==='over'?'red':(s.key==='ok'?'green':(s.key==='wait'?'yellow':'green')); }
  var s1=halfLevel(h1), s2=halfLevel(h2);
  var eduSt={};
  D8_EDU_KINDS.forEach(function(kd){
    eduSt[kd.k]={H1:d8EduHalf(safety,kd.k,'H1',month),H2:d8EduHalf(safety,kd.k,'H2',month)};
  });

  var stRed=0, stYel=0;
  if(!staff.length) stYel++;
  staff.forEach(function(s){ var r=staffDocState(s,staffDocOf(docs,s.id)); stRed+=r.red; stYel+=r.yellow; });
  var stLevel=stRed?'red':(stYel?'yellow':'green');

  var levels=[pLevel,s1,s2,stLevel];
  D8_EDU_KINDS.forEach(function(kd){
    if(kd.k==='safe') return;
    levels.push(halfLevel(eduSt[kd.k].H1));
    levels.push(halfLevel(eduSt[kd.k].H2));
  });
  var overall='green';
  if(levels.indexOf('red')>=0) overall='red';
  else if(levels.indexOf('yellow')>=0) overall='yellow';
  var lbl=(overall==='red')?'서류 미비':(overall==='yellow'?'확인 필요':'서류 완비');

  var hero=$('#d8hero');
  if(hero){
    var lamps=[
      {no:'7',label:'협력기관',level:pLevel},
      {no:'8',label:'안전 상반기',level:s1},{no:'8',label:'안전 하반기',level:s2}
    ];
    D8_EDU_KINDS.forEach(function(kd){
      if(kd.k==='safe') return;
      lamps.push({no:'8',label:kd.short+' 상',level:halfLevel(eduSt[kd.k].H1)});
      lamps.push({no:'8',label:kd.short+' 하',level:halfLevel(eduSt[kd.k].H2)});
    });
    lamps.push({no:'8',label:'인력 서류',level:stLevel});
    var h='<div class="hh"><span class="t">8호 비치서류 · 협력기관·안전·인권교육·인력</span><span class="m">'+esc(trYmLbl(ym))+'</span></div>';
    h+='<div class="big"><b>'+lbl+'</b><em>등록 <b>'+partners.length+'</b>곳 · 미등록 <b>'+unreg+'</b> · 만료 <b>'+regBad+'</b> / 인력 <b>'+staff.length+'</b>명</em></div>';
    h+='<div class="m7lamps">';
    lamps.forEach(function(l){
      h+='<div class="lp'+(l.level==='red'?' r':(l.level==='yellow'?' y':''))+'"><i></i><b>'+l.no+'</b><span>'+esc(l.label)+'</span></div>';
    });
    h+='</div>';
    hero.className='m7hero d8hero '+overall;
    hero.innerHTML=h;
  }

  var sub=$('#d8sub');
  if(sub){
    sub.innerHTML=D8_SUBS.map(function(s){
      return '<button data-d8sub="'+s.k+'" class="'+(D8.sub===s.k?'on':'')+'" role="tab" aria-selected="'+(D8.sub===s.k?'true':'false')+'">'+s.label+'</button>';
    }).join('');
  }
  var pn=$('#d8partner'), sf=$('#d8safety'), st=$('#d8staff');
  if(pn) pn.hidden=D8.sub!=='partner';
  if(sf) sf.hidden=D8.sub!=='safety';
  if(st) st.hidden=D8.sub!=='staff';

  /* ① 협력기관 */
  var subU=$('#d8useSub');
  if(subU) subU.textContent=y+'년 1·2호 기준 · '+useList.length+'곳';
  var dt=$('#d8detect');
  if(dt){
    if(!useList.length){
      dt.innerHTML='<div class="d8empty"><b>이 해에 쓰인 협력기관이 아직 없습니다</b>1호 활동계획이나 2호 활동일지에서 활동 분류를 <b>협력</b>으로 두고 기관명을 적으면 여기에 자동으로 모입니다.</div>';
    }else{
      var dh='';
      useList.forEach(function(u){
        var p=partner8ByName(u.name), stt=p?partner8Status(p):null;
        var cls=!p?'bad':((stt.key==='over'||stt.key==='unsigned'||stt.key==='none')?'bad':((stt.key==='soon'||stt.key==='nodate')?'soon':''));
        var badge=!p?'<em class="d8badge none">미등록</em>':('<em class="d8badge '+(stt.key==='ok'?'ok':((stt.key==='soon'||stt.key==='nodate')?'soon':'over'))+'">'+esc(stt.label)+'</em>');
        var src=[];
        if(u.plan) src.push('1호 계획 '+u.plan+'회');
        if(u.day) src.push('2호 일지 '+u.day+'건');
        dh+='<article class="d8u '+cls+'">';
        dh+='<div class="uh"><b>'+esc(u.name)+'</b>'+badge+'</div>';
        dh+='<div class="ud">'+esc(src.join(' · '))+(u.last?(' · 최근 '+esc(trYmLbl(u.last))):'')+'</div>';
        dh+='<div class="ua">';
        if(p){
          dh+='<button class="pri" data-d8doc="info22|'+esc(p.id)+'">🖨️ 정보지</button>';
          dh+='<button data-d8doc="agree23|'+esc(p.id)+'">🖨️ 협약서</button>';
          dh+='<button data-d8pedit="'+esc(p.id)+'">수정</button>';
        }else{
          dh+='<button class="pri" data-d8preg="'+esc(u.name)+'">＋ 이 기관 등록</button>';
        }
        dh+='</div></article>';
      });
      dt.innerHTML=dh;
    }
  }
  var pc=$('#d8pCount'); if(pc) pc.textContent=partners.length+'곳';
  var pl=$('#d8plist');
  if(pl){
    if(!partners.length){
      pl.innerHTML='<div class="d8empty"><b>등록된 협력기관이 없습니다</b>위에서 감지된 기관을 등록하거나 <b>＋ 협력기관 등록</b>으로 직접 추가하세요. 등록하면 [서식 22호] 정보지와 [서식 23호] 협약서를 바로 출력할 수 있습니다.</div>';
    }else{
      var ph='';
      partners.forEach(function(p){
        var stt=partner8Status(p);
        var badgeCls=(stt.key==='ok')?'ok':((stt.key==='soon'||stt.key==='nodate')?'soon':'over');
        var meta1=[];
        if(p.ceo) meta1.push('대표 '+p.ceo);
        if(p.tel) meta1.push(p.tel);
        if(p.cap) meta1.push('수용 '+p.cap+'명');
        ph+='<article class="d8p">';
        ph+='<div class="ph"><b>'+esc(p.name)+'</b><em class="d8badge '+badgeCls+'">'+esc(stt.label)+'</em></div>';
        if(meta1.length) ph+='<div class="pd">'+esc(meta1.join(' · '))+'</div>';
        if(p.program) ph+='<div class="pd">'+esc(p.program)+'</div>';
        ph+='<div class="pd">협약 <b>'+esc(d8Range(p.start,p.end))+'</b>'+(p.signed?'':' · 미체결')+'</div>';
        if(p.addr) ph+='<div class="pd">'+esc(p.addr)+'</div>';
        ph+='<div class="pd">작성 '+esc(d8DateK(p.date))+(p.writer?(' · '+esc(p.writer)):'')+(usedReg.indexOf(p.id)<0?' · <b>1·2호 기록 없음</b>':'')+'</div>';
        ph+='<div class="pa">';
        ph+='<button class="pri" data-d8doc="info22|'+esc(p.id)+'">🖨️ 정보지 22호</button>';
        ph+='<button data-d8doc="agree23|'+esc(p.id)+'">🖨️ 협약서 23호</button>';
        ph+='<button data-d8pedit="'+esc(p.id)+'">수정</button>';
        ph+='<button class="del" data-d8pdel="'+esc(p.id)+'">삭제</button>';
        ph+='</div>';
        if(D8.del===p.id){
          ph+='<div class="d8ask">이 기관을 등록부에서 지울까요? 1·2호 활동 기록은 그대로 남습니다.<div class="xb"><button data-d8delno="1">취소</button><button class="ok" data-d8pdelok="'+esc(p.id)+'">삭제</button></div></div>';
        }
        ph+='</article>';
      });
      pl.innerHTML=ph;
    }
  }

  /* ② 안전교육 */
  var yl=$('#d8sYearLbl'); if(yl) yl.textContent=y+'년';
  var lk=$('#d8links'); if(lk) lk.innerHTML=d8LinkBox('both');
  var cy=$('#d8certYear'); if(cy) cy.textContent=y+'년 · 제공인력 '+staff.length+'명';
  var cs=$('#d8certSum'); if(cs) cs.innerHTML=d8CertSummary(staff,certs,month,y);
  var hv=$('#d8halves');
  if(hv){
    var hh='';
    D8_EDU_KINDS.forEach(function(kd){
      hh+='<div class="d8hrow"><div class="rl">'+esc(kd.short)+'</div>';
      ['H1','H2'].forEach(function(half){
        var s=eduSt[kd.k][half];
        var cls=(s.key==='ok')?'ok':(s.key==='over'?'no':(s.key==='wait'?'wait':''));
        var mark=(s.key==='ok')?'✅':(s.key==='over'?'⚠️':(s.key==='wait'?'⏳':'—'));
        var det=(s.key==='ok')
          ? (d8DateK(s.entry.date)+' · '+esc(s.entry.topic||kd.label)+(s.entry.count?(' · '+s.entry.count+'명'):''))
          : (s.key==='over'?'일지 없음 — 반기가 지났습니다':(s.key==='wait'?(half==='H1'?'아직 미실시 (6월까지)':'아직 미실시 (12월까지)'):'아직 해당 없음'));
        hh+='<div class="d8h '+cls+'"><div class="ht">'+d8HalfName(half)+'<em>'+mark+'</em></div><div class="hd">'+det+'</div></div>';
      });
      hh+='</div>';
    });
    hv.innerHTML=hh;
  }
  var sc=$('#d8sCheck');
  if(sc){
    var done=0;
    [h1,h2].forEach(function(s){ if(s.key==='ok') done++; });
    var txt=y+'년 안전교육 <b>'+done+'/2</b>회 실시';
    txt+=' · 상반기 '+(h1.key==='ok'?'<b>실시</b>':'<b class="warn">'+(h1.key==='over'?'미실시':'예정')+'</b>');
    txt+=' · 하반기 '+(h2.key==='ok'?'<b>실시</b>':(h2.key==='na'?'<b>해당 전</b>':'<b class="warn">'+(h2.key==='over'?'미실시':'예정')+'</b>'));
    D8_EDU_KINDS.forEach(function(kd){
      if(kd.k==='safe') return;
      var n=0, miss=[];
      ['H1','H2'].forEach(function(half){
        var s=eduSt[kd.k][half];
        if(s.key==='ok'){ n++; return; }
        if(s.key==='over') miss.push(d8HalfName(half)+' 미실시');
        else if(s.key==='wait') miss.push(d8HalfName(half)+' 예정');
      });
      txt+='<br>'+kd.badge+' '+esc(kd.label)+' <b>'+n+'/2</b>회 실시';
      if(miss.length) txt+=' · <span class="warn">'+esc(miss.join(' · '))+'</span>';
    });
    var last=safety[0];
    if(last) txt+='<br>최근 교육 '+esc(d8DateK(last.date))+' · '+esc(d8KindLabel(last.kind))+' · '+esc(last.topic||'교육')+(last.instructor?(' · 강사 '+esc(last.instructor)):'');
    var ct=cert8Tally(staff,certs);
    txt+='<br>🎓 종사자 인권교육 수료증 '+y+' · 상반기 <b>'+ct.h1+'/'+ct.n+'</b> · 하반기 <b>'+ct.h2+'/'+ct.n+'</b> 제출';
    sc.innerHTML=txt;
  }
  var sl=$('#d8slist');
  if(sl){
    if(!safety.length){
      sl.innerHTML='<div class="d8empty"><b>'+y+'년 안전교육 일지가 없습니다</b>상·하반기 각 1회 실시 후 일지를 남기면 이 카드와 7호 8번 진단에 바로 반영됩니다. 인권침해 예방교육(이용자·종사자 각 연 2회) 일지도 여기에 함께 남깁니다.</div>';
    }else{
      var sh='';
      safety.forEach(function(e){
        var kd=d8KindDef(e.kind), kl=kd.label;
        sh+='<article class="d8p">';
        sh+='<div class="ph"><b>'+esc(e.topic||kl)+'</b><span class="d8badge '+(kd.k==='safe'?'ok':'soon')+'">'+kd.badge+' '+esc(kl)+'</span><em class="d8badge ok">'+d8HalfName(e.half)+'</em></div>';
        sh+='<div class="pd">교육일 <b>'+esc(d8DateK(e.date))+'</b>'+(e.instructor?(' · 강사 '+esc(e.instructor)):'')+'</div>';
        sh+='<div class="pd">'+(e.attend?('참석 '+esc(e.attend)):'')+(e.count?((e.attend?' · ':'')+esc(e.count+'명')):'')+(e.photos.length?(' · 사진 '+e.photos.length+'장'):' · 증빙사진 없음')+'</div>';
        if(e.content) sh+='<div class="pd">'+esc(e.content.length>90?e.content.slice(0,90)+'…':e.content)+'</div>';
        sh+='<div class="pa">';
        sh+='<button class="pri" data-d8doc="safety|'+esc(e.id)+'">🖨️ 일지 출력</button>';
        sh+='<button data-d8sedit="'+esc(e.id)+'">수정</button>';
        sh+='<button class="del" data-d8sdel="'+esc(e.id)+'">삭제</button>';
        sh+='</div>';
        if(D8.del===('safety:'+e.id)){
          sh+='<div class="d8ask">이 '+esc(kl)+' 일지를 지울까요?<div class="xb"><button data-d8delno="1">취소</button><button class="ok" data-d8sdelok="'+esc(e.id)+'">삭제</button></div></div>';
        }
        sh+='</article>';
      });
      sl.innerHTML=sh;
    }
  }

  /* ③ 제공인력·보험 */
  var ss=$('#d8stSub'); if(ss) ss.textContent='제공인력 '+staff.length+'명 연동';
  var stc=$('#d8stCheckSub'); if(stc) stc.textContent=stRed?('위험 '+stRed):(stYel?('주의 '+stYel):'적합');
  var stlist=$('#d8stlist');
  if(stlist){
    if(!staff.length){
      stlist.innerHTML='<div class="d8empty"><b>등록된 제공인력이 없습니다</b>아래 <b>＋ 인력</b>으로 이름을 넣으면 서약서·보험을 함께 셉니다.</div>';
    }else{
      var sth='';
      staff.forEach(function(s){
        var d=staffDocOf(docs,s.id), state1=staffDocState(s,d);
        var cls=state1.red?'over':(state1.yellow?'soon':'ok');
        var label=state1.red?'미비':(state1.yellow?'확인':'완비');
        var edu=d8Due(d.eduDue), ins=d8Due(d.liabEnd);
        sth+='<article class="d8s">';
        sth+='<div class="sh"><b>'+esc(s.name||s.id)+'</b><span>'+esc(s.id)+'</span><em class="d8badge '+(state1.red?'over':(state1.yellow?'soon':'ok'))+'">'+label+'</em></div>';
        sth+='<div class="sgrid">';
        sth+='<div><span>결격사유 서약 [29호]</span><b class="'+(d.oath?'ok':'over')+'">'+(d.oath?('제출 '+d8DateK(d.oathDate)):'미제출')+'</b></div>';
        sth+='<div><span>보수교육</span><b class="'+(edu.key==='over'?'over':(edu.key==='soon'?'soon':(edu.key==='ok'?'ok':'')))+'">'+(edu.key==='none'?'미입력':(esc(d8DateK(d.eduDue))+' · '+edu.label))+'</b></div>';
        sth+='<div><span>배상책임보험</span><b class="'+(ins.key==='over'?'over':(ins.key==='soon'?'soon':(ins.key==='ok'?'ok':'')))+'">'+(ins.key==='none'?'미입력':(esc(d8DateK(d.liabEnd))+' · '+ins.label))+'</b></div>';
        sth+='<div><span>4대보험</span><b class="'+(d.four?'ok':'soon')+'">'+(d.four?'가입':'미가입')+'</b></div>';
        sth+='</div>';
        if(state1.items.length) sth+='<div class="pd" style="margin-top:6px">'+state1.items.map(function(x){ return esc((x.lvl==='red'?'🔴 ':'🟡 ')+x.label); }).join(' · ')+'</div>';
        sth+='<div class="pa">';
        sth+='<button class="pri" data-d8dedit="'+esc(s.id)+'">서류 입력·수정</button>';
        sth+='<button data-d8doc="oath29|'+esc(s.id)+'">🖨️ [29호] 서약서</button>';
        sth+='</div>';
        sth+=d8CertBlock(s,y,certs,month);
        sth+='</article>';
      });
      stlist.innerHTML=sth;
    }
  }
  var stchk=$('#d8stCheck');
  if(stchk){
    var t2='제공인력 <b>'+staff.length+'</b>명';
    if(!staff.length) t2+=' · <span class="warn">등록된 인력이 없습니다</span>';
    else if(stRed) t2+=' · <span class="warn">미비 '+stRed+'건</span>';
    else if(stYel) t2+=' · 확인 '+stYel+'건';
    else t2+=' · 서류 완비';
    var lines=[];
    staff.forEach(function(s){
      var r=staffDocState(s,staffDocOf(docs,s.id));
      r.items.forEach(function(x){ lines.push((x.lvl==='red'?'🔴 ':'🟡 ')+esc(s.name||s.id)+' — '+esc(x.label)); });
    });
    if(lines.length) t2+='<br>'+lines.slice(0,8).join('<br>')+(lines.length>8?('<br>외 '+(lines.length-8)+'건'):'');
    stchk.innerHTML=t2;
  }
}
function d8Go(sub){
  if(state.cat!=='center'){ state.cat='center'; ssSet('cat','center'); }
  state.mode='docs8';
  if(sub && D8.sub!==sub) D8.sub=sub;
  ssSet('mode','docs8'); ssSet('cmode','docs8');
  renderMode();
  return true;
}

/* ── 입력 폼 ── */
function d8FormClose(){
  D8.open=false; D8.form=''; D8.edit=''; D8FD=null;
  var m=$('#d8FormModal'); if(m) m.hidden=true;
  try{ document.body.style.overflow=''; }catch(e){}
  return true;
}
function d8BlankPartner(){
  var st=getStaff();
  return {name:D8.prefill||'',ceo:'',addr:'',tel:'',program:'',cap:'',start:'',end:'',
    signed:false,date:d8Today(),writer:(st[0]&&st[0].name)||'',note:''};
}
function d8OpenPartnerForm(id){
  var p=id?partner8ById(id):null;
  if(id&&!p) return false;
  D8.form='partner'; D8.edit=id||''; D8.open=true;
  D8FD=p?{name:p.name,ceo:p.ceo,addr:p.addr,tel:p.tel,program:p.program,cap:(p.cap?String(p.cap):''),
    start:p.start,end:p.end,signed:p.signed,date:p.date||d8Today(),writer:p.writer,note:p.note}:d8BlankPartner();
  return d8FormShow();
}
function d8OpenSafetyForm(id){
  var ym=state.ym, y=d8Year(ym), list=getSafety(y), hit=null;
  if(id){ list.forEach(function(e){ if(e.id===id) hit=e; }); }
  if(id&&!hit) return false;
  D8.form='safety'; D8.edit=id||''; D8.open=true;
  D8.editYear=id?hit.date.slice(0,4):'';
  D8FD=hit?{date:hit.date,half:hit.half,kind:d8KindOk(hit.kind),topic:hit.topic,topicEtc:'',instructor:hit.instructor,
    attend:hit.attend,count:(hit.count?String(hit.count):''),content:hit.content,
    photos:hit.photos.slice(),writer:hit.writer}
    :{date:(ym.slice(0,7)===d8Today().slice(0,7)?d8Today():(ym+'-01')),half:(d8HalfOf(ym+'-01')),
      kind:'safe',topic:'',topicEtc:'',instructor:'',attend:'',count:'',content:'',photos:[],
      writer:((getStaff()[0]||{}).name)||''};
  return d8FormShow();
}
function d8OpenStaffForm(id){
  var s=staffById(id);
  if(!s) return false;
  var docs=getStaffDocs(), d=staffDocOf(docs,id);
  D8.form='staff'; D8.edit=id; D8.open=true;
  D8FD={oath:d.oath,oathDate:d.oathDate,eduDate:d.eduDate,eduDue:d.eduDue,liabEnd:d.liabEnd,four:d.four,note:d.note};
  return d8FormShow();
}
function d8FormShow(){
  var m=$('#d8FormModal'); if(m) m.hidden=false;
  try{ document.body.style.overflow='hidden'; }catch(e){}
  renderD8Form();
  return true;
}
function d8Fld(label,id,val,opt){
  opt=opt||{};
  var attrs=' id="'+id+'"';
  if(opt.type) attrs+=' type="'+opt.type+'"';
  if(opt.inputmode) attrs+=' inputmode="'+opt.inputmode+'"';
  if(opt.placeholder) attrs+=' placeholder="'+esc(opt.placeholder)+'"';
  if(opt.maxlength) attrs+=' maxlength="'+opt.maxlength+'"';
  var inner;
  if(opt.textarea){
    inner='<textarea'+attrs+' aria-label="'+esc(label)+'">'+esc(val||'')+'</textarea>';
  }else if(opt.select){
    inner='<select'+attrs+' aria-label="'+esc(label)+'">'+opt.select+'</select>';
  }else{
    inner='<input'+attrs+' value="'+esc(val||'')+'" aria-label="'+esc(label)+'">';
  }
  return '<label class="xf'+(opt.full?' full':'')+'">'+esc(label)+inner+'</label>';
}
function renderD8Form(){
  if(!D8.open||!D8FD) return;
  var t=$('#d8FormTitle'), b=$('#d8FormBody');
  var f=D8FD, h='';
  if(D8.form==='partner'){
    if(t) t.textContent=D8.edit?'협력기관 수정':'협력기관 등록';
    h+='<div class="xfb">';
    h+='<section class="xsec"><h3>기관 정보</h3><div class="xgrid">';
    h+=d8Fld('기관명','d8fName',f.name,{placeholder:'예: 스위머스',maxlength:'30'});
    h+=d8Fld('대표자','d8fCeo',f.ceo,{placeholder:'예: 김OO'});
    h+=d8Fld('연락처','d8fTel',f.tel,{inputmode:'tel',placeholder:'010-0000-0000'});
    h+=d8Fld('수용인원','d8fCap',f.cap,{inputmode:'numeric',placeholder:'예: 20'});
    h+=d8Fld('소재지','d8fAddr',f.addr,{placeholder:'예: 용인시 기흥구 …',full:true});
    h+=d8Fld('프로그램명·내용','d8fProgram',f.program,{textarea:true,placeholder:'예: 생존수영 · 주 2회 90분',full:true});
    h+='</div></section>';
    h+='<section class="xsec"><h3>협약</h3><div class="xgrid">';
    h+='<label class="xf full">협약 체결<div class="d8tog"><button type="button" data-d8ftoggle="signed" class="'+(f.signed?'on':'')+'">체결</button><button type="button" data-d8ftoggle="unsigned" class="'+(f.signed?'':'on')+'">미체결</button></div></label>';
    h+=d8Fld('협약 시작일','d8fStart',f.start,{type:'date'});
    h+=d8Fld('협약 만료일','d8fEnd',f.end,{type:'date'});
    h+=d8Fld('작성일','d8fDate',f.date,{type:'date'});
    h+=d8Fld('작성자','d8fWriter',f.writer,{placeholder:'예: 홍길동'});
    h+='</div></section>';
    h+='<p class="d8fine">저장하면 [서식 22호] 정보지와 [서식 23호] 협약서가 이 내용으로 만들어집니다.</p>';
    h+='</div>';
  }else if(D8.form==='safety'){
    var kd=d8KindOk(f.kind), kdef=d8KindDef(kd);
    if(t) t.textContent=kdef.label+' 일지 '+(D8.edit?'수정':'추가');
    var opts='';
    d8KindTopics(kd).forEach(function(x){ opts+='<option value="'+esc(x)+'"'+(f.topic===x?' selected':'')+'>'+esc(x)+'</option>'; });
    h+='<div class="xfb">';
    h+='<section class="xsec"><h3>교육 정보</h3><div class="xgrid">';
    h+='<label class="xf full">교육 분류<div class="d8tog">'+D8_EDU_KINDS.map(function(x){
      return '<button type="button" data-d8kind="'+x.k+'" class="'+(kd===x.k?'on':'')+'">'+x.badge+' '+esc(x.label)+'</button>';
    }).join('')+'</div></label>';
    h+=d8Fld('교육일','d8sDate',f.date,{type:'date'});
    h+='<label class="xf">구분<div class="d8tog"><button type="button" data-d8half="H1" class="'+(f.half!=='H2'?'on':'')+'">상반기</button><button type="button" data-d8half="H2" class="'+(f.half==='H2'?'on':'')+'">하반기</button></div></label>';
    h+='<label class="xf full">교육주제<select id="d8sTopic" aria-label="교육주제">'+opts+'</select></label>';
    if(f.topic==='직접 입력') h+=d8Fld('교육주제 직접 입력','d8sTopicEtc',f.topicEtc,{full:true,placeholder:'예: 지진 대피 훈련'});
    h+=d8Fld('강사','d8sInstructor',f.instructor,{placeholder:'예: 동백소방서 김OO'});
    h+=d8Fld('참석 인원','d8sCount',f.count,{inputmode:'numeric',placeholder:'예: 12'});
    h+=d8Fld('참석자','d8sAttend',f.attend,{full:true,placeholder:'예: 홍길동, U01, U02 …'});
    h+=d8Fld('교육 내용','d8sContent',f.content,{textarea:true,full:true,placeholder:'실시한 교육 내용과 점검 사항을 적어 주세요'});
    h+='</div><p class="d8fine">'+(kd==='safe'?'안전교육(이용자·인력 연 2회)':'인권침해 예방교육(2026년 지침 신설) · 이용자·종사자 각 연 2회')+' — 상·하반기 반기 배지로 셀니다.</p>';
    if(kd!=='safe') h+='<div class="d8links on-form">'+d8LinkBox(kd)+'</div>';
    h+='</section>';
    h+='<section class="xsec"><h3>증빙사진</h3>';
    var th='';
    (f.photos||[]).forEach(function(src,i){ th+='<div class="d8thumb"><img src="'+src+'" alt="증빙사진 '+(i+1)+'"><button type="button" data-d8photodel="'+i+'" aria-label="사진 삭제">✕</button></div>'; });
    h+='<div class="d8thumbs">'+th+'</div>';
    h+='<div class="xup"><label>📷 사진 첨부<input type="file" id="d8sPhoto" accept="image/*" multiple></label></div>';
    h+='<p class="d8fine">최대 폭 900px · JPEG(72%)로 압축해 저장합니다.</p>';
    h+='</section>';
    h+=d8Fld('작성자','d8sWriter',f.writer,{full:true,placeholder:'예: 홍길동'});
    h+='</div>';
  }else if(D8.form==='staff'){
    var s=staffById(D8.edit)||{name:D8.edit,id:D8.edit};
    if(t) t.textContent=(s.name||s.id)+' · 제공인력 서류';
    h+='<div class="xfb">';
    h+='<section class="xsec"><h3>[서식 제29호] 결격사유 부존재 서약</h3><div class="xgrid">';
    h+='<label class="xf full">서약서 제출<div class="d8tog"><button type="button" data-d8ftoggle="oath" class="'+(f.oath?'on':'')+'">제출</button><button type="button" data-d8ftoggle="unoath" class="'+(f.oath?'':'on')+'">미제출</button></div></label>';
    h+=d8Fld('서약일','d8dOathDate',f.oathDate,{type:'date',full:true});
    h+='</div></section>';
    h+='<section class="xsec"><h3>보수교육</h3><div class="xgrid">';
    h+=d8Fld('수료일','d8dEduDate',f.eduDate,{type:'date'});
    h+=d8Fld('만료 예정일','d8dEduDue',f.eduDue,{type:'date'});
    h+='</div></section>';
    h+='<section class="xsec"><h3>보험</h3><div class="xgrid">';
    h+=d8Fld('배상책임보험 만료일','d8dLiabEnd',f.liabEnd,{type:'date',full:true});
    h+='<label class="xf full">4대보험 가입<div class="d8tog"><button type="button" data-d8ftoggle="four" class="'+(f.four?'on':'')+'">가입</button><button type="button" data-d8ftoggle="unfour" class="'+(f.four?'':'on')+'">미가입</button></div></label>';
    h+='</div></section>';
    h+='<p class="d8fine">만료 30일 전부터 7호 8번 진단에 🟡로, 만료일이 지나면 🔴로 표시됩니다.</p>';
    h+='</div>';
  }
  if(b) b.innerHTML=h;
}
function d8FieldId(id){
  var map={d8fName:'name',d8fCeo:'ceo',d8fAddr:'addr',d8fTel:'tel',d8fProgram:'program',d8fCap:'cap',
    d8fStart:'start',d8fEnd:'end',d8fDate:'date',d8fWriter:'writer',
    d8sDate:'date',d8sTopic:'topic',d8sTopicEtc:'topicEtc',d8sInstructor:'instructor',d8sAttend:'attend',
    d8sCount:'count',d8sContent:'content',d8sWriter:'writer',
    d8dOathDate:'oathDate',d8dEduDate:'eduDate',d8dEduDue:'eduDue',d8dLiabEnd:'liabEnd'};
  return map[String(id||'')]||'';
}
function d8SavePartner(){
  var f=D8FD||{}, err='';
  f.name=trimS(f.name);
  if(!f.name) err='기관명을 입력해 주세요.';
  else if(f.start&&f.end&&f.end<f.start) err='협약 만료일이 시작일보다 빠릅니다.';
  if(err){ toast(err); return false; }
  var list=getPartners();
  var rec={id:D8.edit||'',name:f.name,ceo:trimS(f.ceo),addr:trimS(f.addr),tel:trimS(f.tel),
    program:trimS(f.program),cap:Math.max(0,d8Num(f.cap,0)),
    start:String(f.start||''),end:String(f.end||''),signed:!!f.signed,
    date:String(f.date||''),writer:trimS(f.writer),note:trimS(f.note||'')};
  var hit=false;
  if(D8.edit){
    list=list.map(function(p){ if(p.id===D8.edit){ hit=true; return rec; } return p; });
    if(!hit) list.push(rec);
  }else{
    rec.id=partner8NextId(list);
    list.push(rec);
  }
  if(!savePartners(list)){ toast('저장 공간이 부족합니다. 사진이나 항목 수를 줄여 주세요.'); return false; }
  var name=rec.name;
  d8FormClose();
  renderD8();
  toast(name+' 협력기관을 저장했습니다');
  return true;
}
function d8SaveSafety(){
  var f=D8FD||{}, err='';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(f.date||''))) err='교육일을 입력해 주세요.';
  if(err){ toast(err); return false; }
  var y=String(f.date).slice(0,4);
  var kind=d8KindOk(f.kind);
  var topic=trimS(f.topic);
  if(topic==='직접 입력') topic=trimS(f.topicEtc);
  if(!topic) err='교육주제를 입력해 주세요.';
  if(err){ toast(err); return false; }
  var half=(f.half==='H2')?'H2':d8HalfOf(f.date);
  var list=getSafety(y);
  if(D8.edit && D8.editYear && D8.editYear!==y){
    var old=getSafety(D8.editYear).filter(function(e){ return e.id!==D8.edit; });
    saveSafety(D8.editYear,old);
  }
  var rec={id:D8.edit||'',date:f.date,half:half,kind:kind,topic:topic,instructor:trimS(f.instructor),
    attend:trimS(f.attend),count:Math.max(0,d8Num(f.count,0)),content:trimS(f.content),
    photos:(f.photos||[]).slice(),writer:trimS(f.writer)};
  var hit=false;
  if(D8.edit){
    list=list.map(function(e){ if(e.id===D8.edit){ hit=true; return rec; } return e; });
    if(!hit) list.push(rec);
  }else{
    rec.id=safety8NextId(y,list);
    list.push(rec);
  }
  list.sort(function(a,b){ return a.date<b.date?1:(a.date>b.date?-1:0); });
  if(!saveSafety(y,list)){ toast('저장 공간이 부족합니다. 사진 수를 줄여 다시 시도해 주세요.'); return false; }
  d8FormClose();
  renderD8();
  toast(d8KindLabel(kind)+' 일지를 저장했습니다');
  return true;
}
function d8SaveStaffDoc(){
  var f=D8FD||{};
  if(!D8.edit||!staffById(D8.edit)){ toast('제공인력을 먼저 등록해 주세요'); return false; }
  var docs=getStaffDocs();
  docs[D8.edit]={oath:!!f.oath,oathDate:String(f.oathDate||''),eduDate:String(f.eduDate||''),
    eduDue:String(f.eduDue||''),liabEnd:String(f.liabEnd||''),four:!!f.four,note:trimS(f.note||'')};
  if(!saveStaffDocs(docs)){ toast('저장 공간이 부족합니다'); return false; }
  d8FormClose();
  renderD8();
  toast('제공인력 서류를 저장했습니다');
  return true;
}
function d8FormSave(){
  if(D8.form==='partner') return d8SavePartner();
  if(D8.form==='safety') return d8SaveSafety();
  if(D8.form==='staff') return d8SaveStaffDoc();
  return false;
}
function d8AddPhotos(files){
  if(!D8FD) return false;
  var arr=[], i;
  for(i=0;i<(files||[]).length;i++) arr.push(files[i]);
  if(!arr.length) return false;
  var left=arr.length;
  function done(){
    if(--left>0) return;
    renderD8Form();
    toast(arr.length+'장의 사진을 첨부했습니다');
  }
  arr.forEach(function(file){
    expFileData(file,function(url){
      if(!url){ done(); return; }
      expShrink(url,function(small){
        if(D8FD && small) D8FD.photos.push(small);
        done();
      });
    });
  });
  return true;
}

/* ── 서식 출력 (A4 세로) ── */
function d8DocBase(ctx,title,sub,no){
  var W=1654,H=2339;
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H);
  exRect(ctx,56,56,W-112,H-112,{lw:2.5});
  exText(ctx,'위밀리 동백점 특수지원센터',120,132,22,{bold:true});
  exText(ctx,svcTitle()+' · 발달장애인 활동서비스',W-120,132,18,{align:'right',color:'#444'});
  exHLine(ctx,120,W-120,158,'#333',2);
  if(no) exText(ctx,no,120,192,17,{color:'#555'});
  exText(ctx,title,W/2,272,46,{align:'center',bold:true});
  if(sub) exText(ctx,sub,W/2,322,20,{align:'center',color:'#555'});
  exHLine(ctx,W/2-110,W/2+110,350,'#333',1.2);
  return 402;
}
function d8Section(ctx,x,y,w,label,text,opt){
  opt=opt||{};
  exRect(ctx,x,y,w,38,{fill:'#f1f0ea'});
  exText(ctx,label,x+16,y+19,19,{bold:true});
  var lines=mon7WrapLines(ctx,String(text==null?'':text),w-44,opt.size||20,opt.maxLines||9);
  var lh=opt.lh||32;
  var h=Math.max(opt.minH||118,lines.length*lh+36);
  exRect(ctx,x,y+38,w,h,{});
  mon7DrawLines(ctx,lines,x+22,y+38+24,lh,opt.size||20);
  return y+38+h;
}
function d8Para(ctx,text,x,y,w,size,maxLines){
  var lines=mon7WrapLines(ctx,text,w,size||20,maxLines||20);
  mon7DrawLines(ctx,lines,x,y,32,size||20);
  return y+lines.length*32;
}
function d8SignBlock(ctx,left,right,dateStr,topY){
  var W=1654,M=110,CW=W-M*2;
  var base=Math.max(1480,Math.min(1900,topY||1900));
  exText(ctx,dateStr||d8DateKo(d8Today()),W/2,base,24,{align:'center'});
  var bw=(CW-120)/2;
  [left,right].forEach(function(r,i){
    var bx=M+i*(bw+120), by=base+80;
    exText(ctx,r.role,bx,by,19,{color:'#333'});
    exHLine(ctx,bx+100,bx+bw,by+30,'#333',1.2);
    if(r.name) exText(ctx,r.name,bx+bw,by+2,19,{align:'right'});
    exText(ctx,'(서명 또는 인)',bx+100,by+58,15,{color:'#777'});
  });
}
function drawD8Info(cv,p){
  if(!cv||typeof cv.getContext!=='function'||!p) return false;
  var ctx=cv.getContext('2d'); if(!ctx) return false;
  var W=1654,H=2339,M=110,CW=W-M*2,lw=250,hw=(CW-lw*2)/2;
  cv.width=W; cv.height=H;
  var y=d8DocBase(ctx,'협력기관 정보지','[서식 제22호] · '+svcTitle()+' 협력기관','서식 제22호');
  y=exTable(ctx,M,y,CW,[
    [{t:'기관명',w:lw,fill:'#f1f0ea',bold:true},{t:p.name||'-',w:hw,align:'left'},
     {t:'대표자',w:lw,fill:'#f1f0ea',bold:true},{t:p.ceo||'-',w:hw,align:'left'}],
    [{t:'연락처',w:lw,fill:'#f1f0ea',bold:true},{t:p.tel||'-',w:hw,align:'left'},
     {t:'수용인원',w:lw,fill:'#f1f0ea',bold:true},{t:(p.cap?p.cap+'명':'-'),w:hw,align:'left'}],
    [{t:'소재지',w:lw,fill:'#f1f0ea',bold:true},{t:p.addr||'-',w:CW-lw,align:'left'}],
    [{t:'협약 체결',w:lw,fill:'#f1f0ea',bold:true},{t:(p.signed?'체결':'미체결'),w:hw,align:'left'},
     {t:'작성일',w:lw,fill:'#f1f0ea',bold:true},{t:d8DateK(p.date),w:hw,align:'left'}],
    [{t:'협약 기간',w:lw,fill:'#f1f0ea',bold:true},{t:d8Range(p.start,p.end),w:CW-lw,align:'left'}]
  ],70);
  y+=26;
  y=d8Section(ctx,M,y,CW,'협력 프로그램',p.program||'협력 프로그램이 입력되지 않았습니다.',{minH:230,maxLines:8});
  y+=26;
  y=d8Section(ctx,M,y,CW,'비고',p.note||'-',{minH:110,maxLines:3});
  y+=26;
  y=mon7SecTitle(ctx,M,y,'확 인');
  var txt='위 기관은 위밀리 동백점 특수지원센터의 '+svcTitle()+' 협력기관으로서, 위 내용과 같이 프로그램을 운영하며 상호 협력할 것을 확인합니다.';
  y=d8Para(ctx,txt,M,y+6,CW-10,20,3);
  d8SignBlock(ctx,{role:'작성자',name:p.writer},{role:'센터장',name:''},d8DateKo(p.date||d8Today()),y+240);
  exText(ctx,'※ 본 정보지는 협력기관의 인적·물적 현황과 프로그램을 확인하기 위한 자료로 기관에 비치합니다.',W/2,H-150,17,{align:'center',color:'#555'});
  return true;
}
function drawD8Agree(cv,p){
  if(!cv||typeof cv.getContext!=='function'||!p) return false;
  var ctx=cv.getContext('2d'); if(!ctx) return false;
  var W=1654,H=2339,M=110,CW=W-M*2;
  cv.width=W; cv.height=H;
  var y=d8DocBase(ctx,'업 무 협 약 서','[서식 제23호] · '+svcTitle()+' 협력기관','서식 제23호');
  y=d8Para(ctx,'위밀리 동백점 특수지원센터(이하 "갑"이라 한다)와 '+(p.name||'-')+'(이하 "을"이라 한다)는 발달장애인 '+svcTitle()+'의 원활한 제공과 협력 프로그램 운영을 위하여 다음과 같이 업무협약을 체결한다.',M,y+16,CW,20,4);
  y+=44;
  var arts=[
    ['제1조 (목적)','이 협약은 갑과 을이 '+svcTitle()+' 이용자에게 다양한 지역사회 활동과 전문 프로그램을 제공하기 위하여 필요한 사항을 정함을 목적으로 한다.'],
    ['제2조 (협력 내용)','① 을은 다음의 프로그램을 운영하고 갑의 이용자가 참여할 수 있도록 한다.\n'+(p.program||'-')+'\n② 을이 수용할 수 있는 인원은 '+(p.cap?p.cap+'명':'협의에 따른다')+'으로 한다.'],
    ['제3조 (협력 기간)','이 협약의 유효기간은 '+d8Range(p.start,p.end)+'까지로 하며, 기간 만료 전 상호 합의로 갱신할 수 있다.'],
    ['제4조 (갑의 의무)','① 갑은 이용자의 참여 일정과 지원 필요 사항을 사전에 을에게 알린다. ② 갑은 이용자 보호를 위하여 필요한 안전교육과 인솔 인력을 배치한다. ③ 갑은 협력 프로그램 이용에 따른 비용을 관계 법령과 정산 기준에 따라 지급한다.'],
    ['제5조 (을의 의무)','① 을은 협력 프로그램을 안전하게 운영하고 이용자에게 필요한 편의를 제공한다. ② 을은 운영 일정과 참여 인원을 확인하여 갑에게 통보한다. ③ 을은 이용자의 개인정보를 목적 외로 사용하거나 제3자에게 제공하지 않는다.'],
    ['제6조 (개인정보 보호)','갑과 을은 업무 수행 과정에서 알게 된 이용자의 개인정보를 관련 법령에 따라 안전하게 관리하며, 목적 달성 후 지체 없이 파기한다.'],
    ['제7조 (기타)','이 협약에 정하지 않은 사항은 상호 협의하여 정하며, 분쟁이 발생한 경우 관할 법원의 판단에 따른다.']
  ];
  arts.forEach(function(a){
    exText(ctx,a[0],M,y,21,{bold:true});
    y+=38;
    y=d8Para(ctx,a[1],M+16,y,CW-32,19,8);
    y+=22;
  });
  y+=10;
  exText(ctx,'이 협약의 성립을 증명하기 위하여 협약서 2부를 작성하고 갑과 을이 각 1부씩 보관한다.',M,y,19,{});
  d8SignBlock(ctx,{role:'갑  위밀리 동백점 특수지원센터장',name:''},{role:'을  '+(p.name||''),name:p.ceo||''},d8DateKo(p.date||d8Today()),y+150);
  exText(ctx,'※ 협약 기간이 끝나기 30일 전에 갱신 여부를 확인하고, 협약서 사본을 기관에 함께 비치합니다.',W/2,H-150,17,{align:'center',color:'#555'});
  return true;
}
function drawD8Oath(cv,s,d){
  if(!cv||typeof cv.getContext!=='function'||!s) return false;
  var ctx=cv.getContext('2d'); if(!ctx) return false;
  var W=1654,H=2339,M=110,CW=W-M*2,lw=250,hw=(CW-lw*2)/2;
  cv.width=W; cv.height=H;
  var y=d8DocBase(ctx,'결격사유 부존재 서약서','[서식 제29호] · 제공인력','서식 제29호');
  y=exTable(ctx,M,y,CW,[
    [{t:'성 명',w:lw,fill:'#f1f0ea',bold:true},{t:s.name||'-',w:hw,align:'left'},
     {t:'소 속',w:lw,fill:'#f1f0ea',bold:true},{t:'위밀리 동백점 특수지원센터',w:hw,align:'left'}],
    [{t:'담당 업무',w:lw,fill:'#f1f0ea',bold:true},{t:svcTitle()+' 제공인력',w:hw,align:'left'},
     {t:'서약일',w:lw,fill:'#f1f0ea',bold:true},{t:d8DateK((d&&d.oathDate)||d8Today()),w:hw,align:'left'}]
  ],70);
  y+=36;
  y=d8Para(ctx,'본인은 위밀리 동백점 특수지원센터의 제공인력으로서, 다음 각 호의 결격사유에 해당하지 않음을 서약합니다.',M,y,CW,21,4);
  y+=24;
  var items=[
    '1. 「사회복지사업법」 제35조의2에 따른 종사자 결격사유에 해당하지 않습니다.',
    '2. 「아동·청소년의 성보호에 관한 법률」 제56조에 따른 성범죄 및 아동·청소년대상 성범죄 경력이 없습니다.',
    '3. 「장애인복지법」 제59조의4에 따른 장애인대상 성범죄 경력이 없습니다.',
    '4. 「성폭력범죄의 처벌 등에 관한 특례법」 제2조에 따른 성폭력범죄 경력이 없습니다.',
    '5. 「마약류 관리에 관한 법률」에 따른 마약·향정신성의약품 중독자가 아닙니다.',
    '6. 정신건강상 업무를 수행하는 데 지장이 없으며, 감염병 등으로 이용자에게 위해를 끼칠 우려가 없습니다.'
  ];
  items.forEach(function(t){
    y=d8Para(ctx,t,M+10,y+4,CW-20,20,3);
    y+=12;
  });
  y+=26;
  y=d8Para(ctx,'본인은 위 내용이 사실임을 확인하며, 허위 사실이 확인될 경우 제공인력 자격의 취소·해지 등 어떠한 조치도 감수할 것을 서약합니다.',M,y,CW,21,5);
  d8SignBlock(ctx,{role:'서약자',name:(s.name||'')},{role:'센터장',name:''},d8DateKo((d&&d.oathDate)||d8Today()),y+260);
  exText(ctx,'※ 본 서약서는 제공인력 채용 시 1회 제출하고 기관에 비치합니다.',W/2,H-150,17,{align:'center',color:'#555'});
  return true;
}
function drawD8Safety(cv,e){
  if(!cv||typeof cv.getContext!=='function'||!e) return false;
  var ctx=cv.getContext('2d'); if(!ctx) return false;
  var W=1654,H=2339,M=110,CW=W-M*2,lw=250,hw=(CW-lw*2)/2;
  cv.width=W; cv.height=H;
  var kd=d8KindOk(e.kind), kl=d8KindLabel(kd);
  var title=(kd==='safe')?'안전교육 실시 일지':(kl+' 실시 일지');
  var y=d8DocBase(ctx,title,'['+String(e.date||'').slice(0,4)+'년] · '+d8HalfName(e.half)+' '+kl, kl+' 일지');
  y=exTable(ctx,M,y,CW,[
    [{t:'교육일',w:lw,fill:'#f1f0ea',bold:true},{t:d8DateK(e.date),w:hw,align:'left'},
     {t:'구분',w:lw,fill:'#f1f0ea',bold:true},{t:d8HalfName(e.half)+' '+kl,w:hw,align:'left'}],
    [{t:'교육주제',w:lw,fill:'#f1f0ea',bold:true},{t:e.topic||'-',w:hw,align:'left'},
     {t:'강사',w:lw,fill:'#f1f0ea',bold:true},{t:e.instructor||'-',w:hw,align:'left'}],
    [{t:'참석 인원',w:lw,fill:'#f1f0ea',bold:true},{t:(e.count?e.count+'명':'-'),w:hw,align:'left'},
     {t:'작성자',w:lw,fill:'#f1f0ea',bold:true},{t:e.writer||'-',w:hw,align:'left'}]
  ],70);
  y+=26;
  y=d8Section(ctx,M,y,CW,'교육 내용',e.content||'실시 내용이 입력되지 않았습니다.',{minH:380,maxLines:14});
  y+=26;
  y=d8Section(ctx,M,y,CW,'참석자',e.attend||'-',{minH:120,maxLines:4});
  y+=26;
  exText(ctx,'증빙 사진',M,y+8,24,{bold:true});
  exHLine(ctx,M,M+150,y+26,'#0f6b57',3);
  y+=44;
  var pv=(e.photos||[]);
  if(!pv.length){
    exRect(ctx,M,y,CW,190,{stroke:'#8a8a80'});
    exText(ctx,'증빙 사진이 첨부되지 않았습니다.',M+CW/2,y+95,20,{align:'center',color:'#888'});
  }else{
    var cols=Math.min(2,pv.length), cw=(CW-20)/2, ch=210;
    for(var i=0;i<pv.length&&i<4;i++){
      var cx=M+(i%2)*(cw+20), cy=y+Math.floor(i/2)*(ch+16);
      exImgCell(ctx,null,cx,cy,cw,ch,'사진 '+(i+1));
    }
  }
  var rows8=pv.length?Math.ceil(Math.min(4,pv.length)/2):0;
  var endY=y+(rows8?(rows8*226):210);
  d8SignBlock(ctx,{role:'작성자',name:e.writer||''},{role:'확인자(센터장)',name:''},d8DateKo(e.date),endY+120);
  exText(ctx,(kd==='safe')
    ?'※ 안전교육은 상·하반기 각 1회 이상 실시하고, 일지와 증빙사진을 기관에 비치합니다.'
    :'※ 인권침해 예방교육(2026년 지침 신설)은 이용자·종사자 각 연 2회(상·하반기) 실시하고, 일지와 증빙사진을 기관에 비치합니다.'
    ,W/2,H-150,17,{align:'center',color:'#555'});
  /* 사진을 불러오면 같은 자리에 그려 넣는다 */
  if(pv.length){
    expPreloadImages(pv.slice(0,4),function(imgs){
      if(D8.prev!=='safety'||D8.prevId!==e.id) return;
      var cv2=$('#d8cv');
      if(!cv2) return;
      var c2=null;
      try{ c2=cv2.getContext('2d'); }catch(err){ return; }
      if(!c2||!imgs.length) return;
      var yy=y, cw2=(CW-20)/2, ch2=210;
      imgs.forEach(function(im,idx){
        if(!im) return;
        var cx2=M+(idx%2)*(cw2+20), cy2=yy+Math.floor(idx/2)*(ch2+16);
        exImgCell(c2,im,cx2,cy2,cw2,ch2,'사진 '+(idx+1));
      });
    });
  }
  return true;
}
function d8DocTitle(kind,id){
  if(kind==='info22'){ var p=partner8ById(id); return '협력기관 정보지 · '+((p&&p.name)||''); }
  if(kind==='agree23'){ var p2=partner8ById(id); return '업무협약서 · '+((p2&&p2.name)||''); }
  if(kind==='oath29'){ var s=staffById(id); return '결격사유 부존재 서약서 · '+((s&&s.name)||id||''); }
  if(kind==='safety'){
    var e=null, list=getSafety(d8Year((id||'').slice(0,4)||state.ym));
    list.forEach(function(x){ if(x.id===id) e=x; });
    return (e?d8KindLabel(e.kind):'안전교육')+' 일지 · '+((e&&e.topic)||d8DateK((id||'').slice(0,4)));
  }
  return '비치서류';
}
function d8DocName(kind,id){
  if(kind==='info22'){ var p=partner8ById(id); return '협력기관_정보지_'+(p?p.name:id); }
  if(kind==='agree23'){ var p2=partner8ById(id); return '협력기관_업무협약서_'+(p2?p2.name:id); }
  if(kind==='oath29'){ var s=staffById(id); return '결격사유부존재서약서_'+(s?s.name:id); }
  if(kind==='safety'){
    var e=null, list=getSafety(d8Year((id||'').slice(0,4)||state.ym));
    list.forEach(function(x){ if(x.id===id) e=x; });
    return (e?d8KindLabel(e.kind).replace(/\s+/g,''):'안전교육')+'일지_'+((e&&e.date)||id)+(e?('_'+e.topic):'');
  }
  return '비치서류';
}
function d8DrawDoc(cv,kind,id){
  if(kind==='info22'){ var p=partner8ById(id); return p?drawD8Info(cv,p):false; }
  if(kind==='agree23'){ var p2=partner8ById(id); return p2?drawD8Agree(cv,p2):false; }
  if(kind==='oath29'){ var s=staffById(id); return s?drawD8Oath(cv,s,staffDocOf(getStaffDocs(),id)):false; }
  if(kind==='safety'){
    var y=d8Year(String(id||'').slice(0,4)||state.ym), list=getSafety(y), e=null;
    list.forEach(function(x){ if(x.id===id) e=x; });
    return e?drawD8Safety(cv,e):false;
  }
  return false;
}
function d8OpenPrev(kind,id){
  D8.prev=kind; D8.prevId=id||'';
  if(!d8DrawDoc($('#d8cv'),kind,id)){ toast('출력할 서류를 찾지 못했습니다'); return false; }
  var t=$('#d8PrevTitle'); if(t) t.textContent=d8DocTitle(kind,id);
  var m=$('#d8PrevModal'); if(m) m.hidden=false;
  try{ document.body.style.overflow='hidden'; }catch(e){}
  return true;
}
function d8PrevClose(){
  var m=$('#d8PrevModal'); if(m) m.hidden=true;
  D8.prev=''; D8.prevId='';
  try{ document.body.style.overflow=''; }catch(e){}
  return true;
}
function d8SavePng(){
  var cv=$('#d8cv');
  if(!cv||typeof cv.toDataURL!=='function') return false;
  var url='';
  try{ url=cv.toDataURL('image/png'); }catch(e){ return false; }
  if(!url) return false;
  var name=d8DocName(D8.prev||'info22',D8.prevId||'');
  try{
    var a=document.createElement('a');
    a.href=url; a.download=name+'.png'; a.rel='noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} },2000);
  }catch(e){ return false; }
  toast('서류 이미지를 저장했습니다');
  return true;
}
function d8Print(){
  var area=$('#d8PrintArea'), cv=$('#d8cv'), url='';
  try{ url=cv?cv.toDataURL('image/png'):''; }catch(e){ url=''; }
  if(!area||!url) return false;
  area.innerHTML='<img src="'+url+'" alt="비치서류">';
  area.hidden=false;
  try{ document.body.classList.add('d8printing'); }catch(e){}
  try{ if(window.print) window.print(); }catch(e){}
  try{
    window.onafterprint=function(){
      area.hidden=true; area.innerHTML='';
      try{ document.body.classList.remove('d8printing'); }catch(e){}
      window.onafterprint=null;
    };
  }catch(e){}
  return true;
}

/* ── 8호 이벤트 ── */
function onD8Click(ev){
  if(!ev||!ev.target||!ev.target.closest) return false;
  var el;
  el=ev.target.closest('[data-d8sub]');
  if(el){ D8.sub=el.getAttribute('data-d8sub')||'partner'; D8.del=''; renderD8(); return true; }
  if(ev.target.closest('#d8pAdd')){ D8.prefill=''; d8OpenPartnerForm(''); return true; }
  if(ev.target.closest('#d8sAdd')){ d8OpenSafetyForm(''); return true; }
  el=ev.target.closest('[data-d8kind]');
  if(el && D8.open && D8FD){
    var nk=d8KindOk(el.getAttribute('data-d8kind'));
    if(nk!==d8KindOk(D8FD.kind)){ D8FD.kind=nk; D8FD.topic=''; D8FD.topicEtc=''; renderD8Form(); }
    return true;
  }
  if(ev.target.closest('#d8StaffAdd')){
    var inp=$('#d8StaffName'), nm=(inp&&inp.value)||'';
    nm=trimS(nm);
    if(!nm){ toast('선생님 이름을 입력해 주세요'); return true; }
    if(!addStaff(nm)){ toast('이미 등록된 이름입니다'); return true; }
    if(inp) inp.value='';
    renderD8();
    toast(nm+' 선생님을 등록했습니다');
    return true;
  }
  el=ev.target.closest('[data-d8preg]');
  if(el){ D8.prefill=el.getAttribute('data-d8preg')||''; d8OpenPartnerForm(''); return true; }
  el=ev.target.closest('[data-d8pedit]');
  if(el){ d8OpenPartnerForm(el.getAttribute('data-d8pedit')); return true; }
  el=ev.target.closest('[data-d8pdel]');
  if(el){ D8.del=el.getAttribute('data-d8pdel'); renderD8(); return true; }
  if(ev.target.closest('[data-d8delno]')){ D8.del=''; renderD8(); return true; }
  el=ev.target.closest('[data-d8pdelok]');
  if(el){
    var pid=el.getAttribute('data-d8pdelok');
    var left=getPartners().filter(function(p){ return p.id!==pid; });
    var ok=savePartners(left);
    D8.del='';
    renderD8();
    if(ok) toast('협력기관을 등록부에서 지웠습니다');
    return true;
  }
  el=ev.target.closest('[data-d8sedit]');
  if(el){ d8OpenSafetyForm(el.getAttribute('data-d8sedit')); return true; }
  el=ev.target.closest('[data-d8sdel]');
  if(el){ D8.del='safety:'+el.getAttribute('data-d8sdel'); renderD8(); return true; }
  el=ev.target.closest('[data-d8sdelok]');
  if(el){
    var sid=el.getAttribute('data-d8sdelok'), y=d8Year(state.ym);
    var ok2=saveSafety(y,getSafety(y).filter(function(e){ return e.id!==sid; }));
    D8.del='';
    renderD8();
    if(ok2) toast('안전교육 일지를 지웠습니다');
    return true;
  }
  el=ev.target.closest('[data-d8dedit]');
  if(el){ d8OpenStaffForm(el.getAttribute('data-d8dedit')); return true; }
  el=ev.target.closest('[data-d8doc]');
  if(el){
    var q=String(el.getAttribute('data-d8doc')||'').split('|');
    d8OpenPrev(q[0],q[1]);
    return true;
  }
  el=ev.target.closest('[data-d8ftoggle]');
  if(el && D8FD){
    var k=el.getAttribute('data-d8ftoggle');
    if(k==='signed') D8FD.signed=true;
    else if(k==='unsigned') D8FD.signed=false;
    else if(k==='oath') D8FD.oath=true;
    else if(k==='unoath') D8FD.oath=false;
    else if(k==='four') D8FD.four=true;
    else if(k==='unfour') D8FD.four=false;
    renderD8Form();
    return true;
  }
  el=ev.target.closest('[data-d8half]');
  if(el && D8FD){ D8FD.half=el.getAttribute('data-d8half')==='H2'?'H2':'H1'; renderD8Form(); return true; }
  el=ev.target.closest('[data-d8certopen]');
  if(el){
    var coid=String(el.getAttribute('data-d8certopen')||'');
    if(D8CERT_OPEN[coid]) delete D8CERT_OPEN[coid]; else D8CERT_OPEN[coid]=1;
    D8.certDel='';
    renderD8();
    return true;
  }
  el=ev.target.closest('[data-d8certdone]');
  if(el){
    var cq=String(el.getAttribute('data-d8certdone')||'').split('|');
    if(d8CertPatch(cq[0],cq[1],{done:true})) toast(d8HalfName(cq[1])+' 인권교육을 수료로 표시했습니다');
    return true;
  }
  el=ev.target.closest('[data-d8certundone]');
  if(el){
    var uq=String(el.getAttribute('data-d8certundone')||'').split('|');
    if(d8CertPatch(uq[0],uq[1],{done:false})) toast(d8HalfName(uq[1])+' 수료증을 미제출로 바꿨습니다');
    return true;
  }
  el=ev.target.closest('[data-d8certdelimg]');
  if(el){ D8.certDel=String(el.getAttribute('data-d8certdelimg')||''); renderD8(); return true; }
  if(ev.target.closest('[data-d8certdelno]')){ D8.certDel=''; renderD8(); return true; }
  el=ev.target.closest('[data-d8certdelok]');
  if(el){
    var dk=String(el.getAttribute('data-d8certdelok')||'').split('|');
    D8.certDel='';
    if(d8CertPatch(dk[0],dk[1],{img:''})) toast('수료증 사진을 지웠습니다');
    return true;
  }
  el=ev.target.closest('[data-d8photodel]');
  if(el && D8FD){
    var pi=parseInt(el.getAttribute('data-d8photodel'),10)||0;
    D8FD.photos.splice(pi,1);
    renderD8Form();
    return true;
  }
  if(ev.target.closest('#d8FormClose')||ev.target.closest('#d8FormCancel')){ d8FormClose(); return true; }
  if(ev.target.closest('#d8FormSave')){ d8FormSave(); return true; }
  if(ev.target.closest('#d8PrevClose')){ d8PrevClose(); return true; }
  if(ev.target.closest('#d8Png')){ d8SavePng(); return true; }
  if(ev.target.closest('#d8Print')){ d8Print(); return true; }
  return false;
}
function onD8Input(ev){
  var t=ev&&ev.target;
  if(!t||!D8.open||!D8FD) return false;
  var f=d8FieldId(t.id);
  if(!f) return false;
  D8FD[f]=String(t.value==null?'':t.value);
  if(t.id==='d8sTopic' && D8FD.topic==='직접 입력') renderD8Form();
  return true;
}
function onD8Change(ev){
  var t=ev&&ev.target;
  if(!t) return false;
  if(t.id==='d8sPhoto' && t.files && t.files.length){ d8AddPhotos(t.files); return true; }
  var cmi=/^d8certImg_(.+)_(H1|H2)$/.exec(String(t.id||''));
  if(cmi && t.files && t.files.length){ d8CertAddPhoto(cmi[1],cmi[2],t.files[0]); return true; }
  var cmd=/^d8certDate_(.+)_(H1|H2)$/.exec(String(t.id||''));
  if(cmd){
    var cdv=String(t.value||''), cp={date:cdv};
    if(/^\d{4}-\d{2}-\d{2}$/.test(cdv)) cp.done=true;
    if(d8CertPatch(cmd[1],cmd[2],cp)) toast(d8HalfName(cmd[2])+' 수료일을 저장했습니다');
    return true;
  }
  if(!D8.open||!D8FD) return false;
  if(t.id==='d8sTopic'){ D8FD.topic=String(t.value||''); renderD8Form(); return true; }
  if(t.id==='d8sDate'){
    var v=String(t.value||'');
    if(/^\d{4}-\d{2}-\d{2}$/.test(v)){ D8FD.date=v; D8FD.half=d8HalfOf(v); renderD8Form(); }
    return true;
  }
  return false;
}

/* ══════════ 9호: 센터관리 — 이용자서류(지원계획·평가·동의·사고보고) ══════════
   [별첨 제4호] 개인별서비스지원계획서 · [별첨 제5호] 서비스 평가서
   [서식 제14호] 이용계약서 · [서식 제15호] 개인정보 수집·이해 동의서
   [서식 제26호] 응급처치 동의서 · [서식 제38호] 이용자 정보제공서 · [서식 제27호] 사고보고서
   저장 키
     wemily.v1.isp9.{코드}      = {svc,date,worker,chief,goals:[{area,target,method,result}],summary,adjust,guardian,updated}
     wemily.v1.consent9.{코드}  = {c14{from,to,svc,selfPay,special,sign,signedAt},c15{…},c26{…},c38{…}}
     wemily.v1.accident9        = [{id,when,code,place,type,detail,aid,notify,prevent,worker,chief,createdAt}]
   화면을 열기만 해서는 아무것도 저장하지 않는다. */
var ISP9_KEY=STORE+'isp9.', CONSENT9_KEY=STORE+'consent9.', ACC9_KEY=STORE+'accident9';
var D9_SVCS=[{k:'basic',label:'기본형'},{k:'ext',label:'확장형'},{k:'after',label:'방과후'}];
var D9_RESULTS=[{k:'done',label:'달성'},{k:'partial',label:'부분달성'},{k:'none',label:'미달성'}];
var D9_ADJUSTS=[{k:'keep',label:'계획 유지'},{k:'revise',label:'목표 수정'},{k:'new',label:'목표 추가'}];
var D9_ACCTYPES=['낙상·미끄러짐','부딪힘·충돌','이탈·실종','삼킴·질식','응급질환','교통사고','화상·화재','기타'];
var D9_SUBS=[{k:'isp',label:'📄 지원계획·평가'},{k:'consent',label:'✍️ 신규동의 4종'},{k:'acc',label:'🚨 사고보고서'}];
var D9_CDEFS=[
  {k:'c14',no:'제14호',name:'이용 계약서'},
  {k:'c15',no:'제15호',name:'개인정보 수집·이용 동의서'},
  {k:'c26',no:'제26호',name:'응급처치 동의서'},
  {k:'c38',no:'제38호',name:'이용자 정보제공서'}
];
var D9={code:'',sub:'isp',open:'',accId:'',del:'',signing:false,prev:'',prevId:''};
var D9ISP=null, D9CONS=null, D9ACC=null, D9IMG={};

function d9Today(){ return ymdOf(new Date()); }
function isp9Key(code){ return ISP9_KEY+(code||''); }
function consent9Key(code){ return CONSENT9_KEY+(code||''); }
function d9SvcLabel(k){
  for(var i=0;i<D9_SVCS.length;i++){ if(D9_SVCS[i].k===k) return D9_SVCS[i].label; }
  return D9_SVCS[0].label;
}
function d9ResultLabel(k){
  for(var i=0;i<D9_RESULTS.length;i++){ if(D9_RESULTS[i].k===k) return D9_RESULTS[i].label; }
  return '';
}
function d9AdjustLabel(k){
  for(var i=0;i<D9_ADJUSTS.length;i++){ if(D9_ADJUSTS[i].k===k) return D9_ADJUSTS[i].label; }
  return D9_ADJUSTS[0].label;
}
function d9ConsDef(k){
  for(var i=0;i<D9_CDEFS.length;i++){ if(D9_CDEFS[i].k===k) return D9_CDEFS[i]; }
  return null;
}
function d9UserTag(code){
  var nm=mon7Name(code);
  return code+(nm?(' · '+nm):'');
}
function d9WhenKo(s){
  var m=/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(String(s||''));
  if(!m) return String(s||'-');
  return m[1]+'. '+parseInt(m[2],10)+'. '+parseInt(m[3],10)+'. '+m[4]+':'+m[5];
}
function d9ChkMark(b){ return b?('■ 동의함'):('□ 동의하지 않음'); }
function d9Trunc(s,n){
  s=trimS(s);
  if(!s) return '';
  return (s.length>n)?(s.slice(0,n-1)+'…'):s;
}

/* ── 저장 형식 ── */
function isp9Blank(){
  return {ver:1,svc:defaultSvcKey(),date:d9Today(),worker:'',chief:'',
    startDate:'',planDate:'',periodStart:'',periodEnd:'',evalStage:'',
    midDoneDate:'',finalDoneDate:'',
    goals:[],summary:'',adjust:'keep',guardian:'',updated:''};
}
function isp9Norm(o){
  var out=isp9Blank();
  if(o&&typeof o==='object'){
    var sk=String(o.svc||'');
    if(sk==='ext'||sk==='after') out.svc=sk;
    ['date','worker','chief','summary','guardian','updated'].forEach(function(k){
      if(typeof o[k]==='string') out[k]=o[k];
    });
    /* 평가 주기(수립·중간·최종) — 기존 저장값에는 없으므로 빈 값으로 채운다 */
    ['startDate','planDate','periodStart','periodEnd','midDoneDate','finalDoneDate'].forEach(function(k){
      if(typeof o[k]==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(o[k])) out[k]=o[k];
    });
    if(o.evalStage==='mid'||o.evalStage==='final') out.evalStage=o.evalStage;
    if(o.adjust==='revise'||o.adjust==='new') out.adjust=o.adjust;
    if(Array.isArray(o.goals)){
      o.goals.forEach(function(g){
        if(!g||typeof g!=='object') return;
        if(out.goals.length>=4) return;
        var rs=String(g.result||'');
        out.goals.push({
          area:trimS(g.area),target:trimS(g.target),method:trimS(g.method),
          result:(rs==='done'||rs==='partial'||rs==='none')?rs:'',
          eval:trimS(g.eval)
        });
      });
    }
  }
  if(!out.date) out.date=d9Today();
  return out;
}
function d9ReadIsp(code){
  var raw=lsGet(isp9Key(code));
  if(raw){ try{ var o=JSON.parse(raw); if(o&&typeof o==='object') return isp9Norm(o); }catch(e){} }
  return null;
}
function d9WriteIsp(code,doc){ return lsSet(isp9Key(code),JSON.stringify(isp9Norm(doc))); }

/* ── 평가 주기(계획 수립·중간평가·최종평가) 자동 계산 ──────────────
   읽기만 하는 순수 계산이다. 화면을 열거나 계산해도 저장하지 않는다.
     ① 계획 수립 : 서비스 시작일 +14일 · 시작일이 없으면 당해 1월 31일
     ② 중간평가 : 서비스 시작일 +180일(6개월) · 시작일이 없으면 당해 6월 30일
     ③ 최종평가 : 적용기간 종료일(기본 당해 12월 31일)
   기한 30일 전~당일은 🟡 도래, 지나면 🔴 경과, 30일 넘게 남으면 🟢 예정으로 조용히 표시한다.
   최종평가가 도래하면 중간평가는 최종평가로 갈음한다(중복 경고 없음). */
var D9CYC_WIN=30;
var D9CYC_STEPS=[{k:'plan',no:'1',label:'계획 수립'},{k:'mid',no:'2',label:'중간평가'},{k:'final',no:'3',label:'최종평가'}];
function d9YmdOk(s){ return /^\d{4}-\d{2}-\d{2}$/.test(String(s||'')); }
function d9AddDays(s,n){
  if(!d9YmdOk(s)) return '';
  var d=parseYMD(s);
  d.setDate(d.getDate()+(parseInt(n,10)||0));
  return ymdOf(d);
}
function d9DayDiff(a,b){
  if(!d9YmdOk(a)||!d9YmdOk(b)) return null;
  return Math.round((parseYMD(b).getTime()-parseYMD(a).getTime())/86400000);
}
function d9Dday(n){ return (n===0)?'D-day':((n>0)?('D-'+n):('D+'+(-n))); }
function d9MdTxt(s){ return d9YmdOk(s)?(parseInt(String(s).slice(5,7),10)+'/'+parseInt(String(s).slice(8,10),10)):''; }
function d9CycStep(key,due,done,ref,doneDate){
  var nm=(key==='plan')?'계획 수립':((key==='mid')?'중간평가':'최종평가');
  var o={key:key,due:due||'',done:!!done,doneDate:doneDate||'',state:'',dday:null,msg:'',short:''};
  if(key==='mid'&&!due){
    o.state='na';
    o.msg='중간평가 해당 없음 — 적용기간이 6개월 미만이면 최종평가로 갈음합니다';
    o.short='해당 없음';
    return o;
  }
  if(done){
    o.state='done';
    o.dday=d9DayDiff(ref,due);
    o.msg=nm+' 완료'+(o.doneDate?(' · '+d8DateK(o.doneDate)):'');
    o.short='완료';
    return o;
  }
  var d=d9DayDiff(ref,due);
  o.dday=d;
  if(d===null){ o.state='wait'; o.msg=nm+' 예정'; o.short='예정'; return o; }
  if(d>D9CYC_WIN){
    o.state='wait';
    o.msg='🟢 다음: '+nm+' ('+due+' 예정)';
    o.short=d9MdTxt(due)+' 예정';
  }else if(d>=0){
    o.state='soon';
    o.msg='🟡 '+nm+' 시기 ('+d9Dday(d)+') · '+due+'까지';
    o.short=d9Dday(d);
  }else{
    o.state='over';
    o.msg='🔴 '+nm+' 기한 경과 ('+d9Dday(d)+') · 기한 '+due;
    o.short=d9Dday(d);
  }
  return o;
}
function isp9CycleStatus(uid, refStr, docIn){
  var ref=d9YmdOk(refStr)?String(refStr):d9Today();
  var doc=docIn||d9ReadIsp(uid||'')||isp9Blank();
  var y=parseInt(ref.slice(0,4),10)||new Date().getFullYear();
  var pStart=d9YmdOk(doc.periodStart)?doc.periodStart:(y+'-01-01');
  var pEnd=d9YmdOk(doc.periodEnd)?doc.periodEnd:(y+'-12-31');
  var sy=parseInt(pStart.slice(0,4),10)||y;
  var start=d9YmdOk(doc.startDate)?doc.startDate:'';
  var planDate=d9YmdOk(doc.planDate)?doc.planDate:'';
  var midD=d9YmdOk(doc.midDoneDate)?doc.midDoneDate:'';
  var finD=d9YmdOk(doc.finalDoneDate)?doc.finalDoneDate:'';
  var goals=0;
  (doc.goals||[]).forEach(function(g){ if(trimS(g.area)||trimS(g.target)||trimS(g.method)) goals++; });

  /* ① 계획 수립 */
  var planDue=start?d9AddDays(start,14):(sy+'-01-31');
  var planDone=!!planDate||goals>0;
  var planDoneDate=planDate||((goals>0&&d9YmdOk(doc.date))?doc.date:'');
  var steps={};
  steps.plan=d9CycStep('plan',planDue,planDone,ref,planDoneDate);

  /* ② 중간평가 */
  var midDue=start?d9AddDays(start,180):(sy+'-06-30');
  if(midDue&&pEnd&&midDue>pEnd) midDue='';
  steps.mid=d9CycStep('mid',midDue,!!midD,ref,midD);

  /* ③ 최종평가 */
  steps.final=d9CycStep('final',pEnd,!!finD,ref,finD);

  var dueList=[];
  ['plan','mid','final'].forEach(function(k){
    if(steps[k].state==='soon'||steps[k].state==='over') dueList.push(k);
  });
  var active='';
  if(steps.plan.state==='over') active='plan';
  else if(steps.final.state==='soon'||steps.final.state==='over') active='final';
  else if(steps.mid.state==='soon'||steps.mid.state==='over') active='mid';
  else if(steps.plan.state==='soon') active='plan';
  var stage='';
  ['plan','mid','final'].forEach(function(k){
    if(!stage&&(steps[k].state==='soon'||steps[k].state==='over'||steps[k].state==='wait')) stage=k;
  });
  if(!stage) stage='final';
  var alert=active?(steps[active].state==='over'?'red':'yellow'):'green';
  var eff=(doc.evalStage==='mid'||doc.evalStage==='final')?doc.evalStage:((active==='final'||(!active&&stage==='final'))?'final':'mid');
  return {code:uid||'',ref:ref,refYm:ref.slice(0,7),doc:doc,
    periodStart:pStart,periodEnd:pEnd,startDate:start,planDate:planDate,goals:goals,
    midDoneDate:midD,finalDoneDate:finD,
    steps:steps,plan:steps.plan,mid:steps.mid,final:steps.final,
    active:active,dueList:dueList,stage:stage,alert:alert,evalStage:eff};
}
function d9CycleBadges(codes,ym){
  var ref=d9Today(), month=(/^\d{4}-\d{2}$/.test(String(ym||''))?String(ym):ref.slice(0,7));
  var out={month:0,soon:0,over:0,n:(codes||[]).length};
  (codes||[]).forEach(function(c){
    var st=isp9CycleStatus(c,ref), inM=false;
    ['plan','mid','final'].forEach(function(k){
      var s=st.steps[k];
      if(s.state==='done'||s.state==='na') return;
      if(s.due&&String(s.due).slice(0,7)===month) inM=true;
    });
    if(inM) out.month++;
    if(st.alert==='red') out.over++;
    else if(st.alert==='yellow') out.soon++;
  });
  return out;
}
function d9CycleTrackHTML(st){
  var h='<div class="d9trk">';
  D9CYC_STEPS.forEach(function(d){
    var s=st.steps[d.k];
    h+='<div class="d9st '+s.state+'" data-d9cycst="'+d.k+'"><i>'+(s.state==='done'?'✓':d.no)+'</i><b>'+d.label+'</b><em>'+esc(s.short||'')+'</em></div>';
  });
  return h+'</div>';
}
function d9CycleHTML(code,codes){
  var st=isp9CycleStatus(code,d9Today());
  var bd=d9CycleBadges(codes||[],state.ym||st.refYm);
  var h='<div class="d9cych"><b>📅 평가 주기 타임라인</b><em>'+esc(st.periodStart)+' ~ '+esc(st.periodEnd)+'</em>';
  h+='<span class="d9chd">';
  h+='<span>이번 달 대상 <b>'+bd.month+'</b>명</span>';
  h+='<span'+(bd.soon?' class="soon"':'')+'>D-30 이내 <b>'+bd.soon+'</b>명</span>';
  if(bd.over) h+='<span class="over">기한 경과 <b>'+bd.over+'</b>명</span>';
  h+='</span></div>';
  h+=d9CycleTrackHTML(st);
  h+='<p class="d9cycmsg">'+esc(st.steps[st.active||st.stage].msg)+'</p>';
  return h;
}
function d9CycleFormHTML(code,doc){
  doc=doc||D9ISP||isp9Blank();
  var st=isp9CycleStatus(code||D9.code,d9Today());
  var reco=((st.active||st.stage)==='final')?'최종평가':'중간평가';
  var sel='<option value=""'+(doc.evalStage?'':' selected')+'>— 자동 (권장: '+reco+') —</option>';
  sel+='<option value="mid"'+(doc.evalStage==='mid'?' selected':'')+'>중간평가</option>';
  sel+='<option value="final"'+(doc.evalStage==='final'?' selected':'')+'>최종평가</option>';
  var h='<div class="d9cycbox">';
  h+='<div class="d9cych"><b>📅 평가 주기</b><em>'+esc(st.periodStart)+' ~ '+esc(st.periodEnd)+'</em></div>';
  h+=d9CycleTrackHTML(st);
  h+='<p class="d9cycmsg">'+esc(st.steps[st.active||st.stage].msg)+'</p>';
  h+='<div class="xgrid">';
  h+=d8Fld('서비스 시작일','d9IspStart',doc.startDate,{type:'date'});
  h+=d8Fld('계획수립일','d9IspPlan',doc.planDate,{type:'date'});
  h+=d8Fld('적용기간 시작','d9IspPStart',doc.periodStart,{type:'date'});
  h+=d8Fld('적용기간 종료','d9IspPEnd',doc.periodEnd,{type:'date'});
  h+='</div>';
  h+='<div class="xgrid">';
  h+=d8Fld('평가 구분','d9IspStage',doc.evalStage,{select:sel});
  h+=d8Fld('중간평가 완료일','d9IspMidDone',doc.midDoneDate,{type:'date'});
  h+=d8Fld('최종평가 완료일','d9IspFinalDone',doc.finalDoneDate,{type:'date'});
  h+='</div>';
  h+='<div class="d9cycbt">';
  h+='<button type="button"'+(doc.midDoneDate?' class="on"':'')+' data-d9cyctoday="mid">오늘로 중간평가 완료 기록</button>';
  h+='<button type="button"'+(doc.finalDoneDate?' class="on"':'')+' data-d9cyctoday="final">오늘로 최종평가 완료 기록</button>';
  if(doc.midDoneDate) h+='<button type="button" class="x" data-d9cycclear="mid">중간평가 기록 취소</button>';
  if(doc.finalDoneDate) h+='<button type="button" class="x" data-d9cycclear="final">최종평가 기록 취소</button>';
  h+='</div>';
  h+='<p class="d9note">기본 적용기간은 당해 1월 1일~12월 31일입니다. 서비스 시작일을 적으면 수립(시작+14일)·중간평가(시작+180일) 기한을 그 날짜로 계산합니다.</p>';
  return h+'</div>';
}
function d9CycleDone(stage,val){
  if(stage!=='mid'&&stage!=='final') return false;
  if(!D9ISP) D9ISP=isp9Blank();
  var v=(val==='today')?d9Today():'';
  if(stage==='mid') D9ISP.midDoneDate=v; else D9ISP.finalDoneDate=v;
  D9ISP.updated=d9Today();
  var ok=d9WriteIsp(D9.code,D9ISP);
  renderDoc9();
  toast(ok?(v?((stage==='mid'?'중간':'최종')+'평가 완료일을 '+d8DateK(v)+'로 기록했습니다')
    :((stage==='mid'?'중간':'최종')+'평가 완료일 기록을 지웠습니다')):'저장하지 못했습니다');
  return ok;
}

/* ── 5호 월말기록 6개월 묶어 오기 ─────────────────────────────
   기준 연월에서 거슬러 6개월(상반기 1~6월 / 하반기 7~12월)에 저장된 5호 기록을 모아
   월별 건수·활동 영역·핵심 문구를 보여 주고, AI 종합평가에도 흐름을 반영한다. */
function d9EvalSpanMonths(endYm,n){
  var out=[], m=/^\d{4}-\d{2}$/.test(String(endYm||''))?String(endYm):d9Today().slice(0,7);
  for(var i=0;i<(n||6);i++){ out.unshift(m); m=expYmShift(m,-1); }
  return out;
}
function d9EvalSpanLabel(a,b){
  var ya=String(a).slice(0,4), yb=String(b).slice(0,4);
  var ma=parseInt(String(a).slice(5,7),10), mb=parseInt(String(b).slice(5,7),10);
  if(ya===yb&&ma===1&&mb===6) return '상반기 1~6월 ('+ya+')';
  if(ya===yb&&ma===7&&mb===12) return '하반기 7~12월 ('+ya+')';
  return '최근 6개월 ('+a+' ~ '+b+')';
}
function d9EvalSixMonth(code,refYm){
  var months=d9EvalSpanMonths(refYm,6), recs=[], total=0, doms={}, tags={}, latest=null;
  months.forEach(function(ym){
    var ev=readEvFor(code,ym), items=[], n=0;
    EVDOMS.forEach(function(d){
      var cell=(ev.doms||{})[d.key]||{}, t=trimS(cell.text);
      if(!t) return;
      n++;
      items.push({key:d.key,name:d.name,short:d.short,txt:t});
      doms[d.key]=(doms[d.key]||0)+1;
      (cell.tags||[]).forEach(function(k){ if(EV_TAG_MAP[k]) tags[k]=(tags[k]||0)+1; });
    });
    if(n){ var r={ym:ym,lbl:trYmLbl(ym),n:n,items:items}; recs.push(r); total+=n; latest=r; }
  });
  return {code:code||'',start:months[0],end:months[5],months:months,recs:recs,
    monthCount:recs.length,total:total,doms:doms,tags:tags,latest:latest,
    span:months[0]+' ~ '+months[5],label:d9EvalSpanLabel(months[0],months[5])};
}
function d9EvalSixTopDoms(six,n){
  var ds=[], dk=Object.keys(six.doms||{});
  dk.sort(function(a,b){ return six.doms[b]-six.doms[a]; });
  dk.slice(0,n||4).forEach(function(k){ var d=EVDOM_MAP[k]; ds.push((d?d.short:k)+' '+six.doms[k]); });
  return ds;
}
function d9EvalSixBannerHTML(six){
  if(!six||!six.monthCount) return '';
  var h='<div class="d9b6">';
  h+='<b>6개월 묶어 보기 · '+esc(six.label)+' · 기록 '+six.monthCount+'개월</b>';
  h+='<div class="d9b6m">';
  six.months.forEach(function(ym){
    var n=0;
    six.recs.forEach(function(r){ if(r.ym===ym) n=r.n; });
    h+='<span'+(n?'':' class="off"')+'>'+parseInt(ym.slice(5,7),10)+'월 '+(n||'–')+'</span>';
  });
  h+='</div>';
  h+='<div class="d9b6d">월별 합 <b>'+six.total+'</b>건 · '+esc(d9EvalSixTopDoms(six,4).join(' · '))+'</div>';
  var ex=[];
  for(var i=six.recs.length-1;i>=0&&ex.length<2;i--){
    var r=six.recs[i], it=r.items[0];
    if(!it) continue;
    ex.push('<div><i>'+esc(r.lbl)+' '+esc(it.short)+'</i> — '+esc(d9Trunc(it.txt,56))+'</div>');
  }
  if(ex.length) h+='<div class="d9b6x">'+ex.join('')+'</div>';
  return h+'</div>';
}
function d9EvalSixSentence(six){
  if(!six||six.monthCount<2) return '';
  var doms=d9EvalSixTopDoms(six,3);
  var tags=[], tk=Object.keys(six.tags||{});
  tk.sort(function(a,b){ return six.tags[b]-six.tags[a]; });
  tk.slice(0,2).forEach(function(k){ var t=EV_TAG_MAP[k]; if(t) tags.push(t.label); });
  var s=six.label+' 5호 기록('+six.span+', '+six.monthCount+'개월 '+six.total+'건)에서는 '+doms.join('·')+' 활동 관찰이 이어졌다.';
  if(tags.length) s+=' '+tags.join('·')+' 반응이 반복되어 기간 중 수행이 안정되는 흐름을 보였다.';
  return s;
}

/* ── 이용자 장애유형·행동특성 프로필 (AI 맞춤 설계 기준) ──
   저장: wemily.v1.profile9.{코드} = {ver,type,tags:[],note,updated}
   화면을 열기만 해서는 저장하지 않는다. '특성 저장'을 눌러야 기록된다. */
var PROFILE9_KEY=STORE+'profile9.';
var D9P_TYPES=[
  {k:'autism',label:'자폐성장애'},
  {k:'intel',label:'지적장애'},
  {k:'multi',label:'중복장애'},
  {k:'delay',label:'발달지연'},
  {k:'etc',label:'기타'}
];
var D9P_TAGS=[
  {k:'lang',label:'언어표현 제한'},
  {k:'visual',label:'시각적 단서 선호'},
  {k:'sensory',label:'감각 예민(소리/촉각)'},
  {k:'impulse',label:'충동·집단 이탈'},
  {k:'fine',label:'소근육 지원 필요'},
  {k:'selfcare',label:'자조·위생 훈련'},
  {k:'shy',label:'낯가림·수줍음'},
  {k:'routine',label:'루틴 변화 민감'}
];
var D9_ACTS=['일상생활','인지','의사소통','조리','수영','체육','외부활동','미술','음악','직업재활','사회성','자조'];
var D9PROF=null, D9AIVI={};

function profile9Key(code){ return PROFILE9_KEY+(code||''); }
function profile9Blank(){ return {ver:1,type:'',tags:[],note:'',updated:''}; }
function d9pTypeDef(k){
  for(var i=0;i<D9P_TYPES.length;i++){ if(D9P_TYPES[i].k===k) return D9P_TYPES[i]; }
  return null;
}
function d9pTypeLabel(k){ var d=d9pTypeDef(k); return d?d.label:''; }
function d9pTagDef(k){
  for(var i=0;i<D9P_TAGS.length;i++){ if(D9P_TAGS[i].k===k) return D9P_TAGS[i]; }
  return null;
}
function d9pTagLabel(k){ var d=d9pTagDef(k); return d?d.label:''; }
function profile9Norm(o){
  var out=profile9Blank();
  if(o&&typeof o==='object'){
    var t=String(o.type||'');
    if(d9pTypeDef(t)) out.type=t;
    if(Array.isArray(o.tags)) o.tags.forEach(function(k){ if(d9pTagDef(k)&&out.tags.indexOf(k)<0) out.tags.push(k); });
    if(typeof o.note==='string') out.note=o.note;
    if(typeof o.updated==='string') out.updated=o.updated;
  }
  return out;
}
function d9ReadProf(code){
  var raw=lsGet(profile9Key(code));
  if(raw){ try{ var o=JSON.parse(raw); if(o&&typeof o==='object') return profile9Norm(o); }catch(e){} }
  return null;
}
function d9WriteProf(code,p){ return lsSet(profile9Key(code),JSON.stringify(profile9Norm(p))); }
function d9pTagsText(p){
  var a=[];
  (((p&&p.tags)||[])).forEach(function(k){ var l=d9pTagLabel(k); if(l) a.push(l); });
  return a.join(' · ');
}
function d9pSummary(p){
  p=p||profile9Blank();
  var s=[];
  if(d9pTypeLabel(p.type)) s.push(d9pTypeLabel(p.type));
  if(d9pTagsText(p)) s.push(d9pTagsText(p));
  return s.join(' · ');
}
/* 행동특성 한줄평에서 특성 키워드를 읽는다 (불안·이탈·감각·언어·소근육·집중·규칙·차례·루틴·편식·수줍음 …) */
var D9P_KWS=[
  {k:'anxiety', re:/불안|긴장|초조|놀라|겁/},
  {k:'lang',    re:/언어|발화|말이|단어|표현|의사소통|질문/},
  {k:'sensory', re:/감각|소리|소음|촉각|촉감|예민|민감/},
  {k:'impulse', re:/이탈|충동|산만|자리|뛰어|집단/},
  {k:'fine',    re:/소근육|손|가위|젓가락|집기|잡기/},
  {k:'selfcare',re:/위생|손\s*씻|화장실|양치|옷|단추|지퍼/},
  {k:'shy',     re:/낯가림|수줍|낯|친해|어색/},
  {k:'routine', re:/루틴|일정|변화|예고|순서|차례/},
  {k:'focus',   re:/집중|주의/},
  {k:'food',    re:/편식|음식|식사|간식|먹/}
];
function d9pTextKeys(txt){
  var s=String(txt||''), out=[];
  D9P_KWS.forEach(function(x){ if(x.re.test(s)&&out.indexOf(x.k)<0) out.push(x.k); });
  return out;
}
function d9pFlags(p){
  var f={};
  p=p||profile9Blank();
  f.type=d9pTypeDef(p.type)?p.type:'';
  (p.tags||[]).forEach(function(k){ f[k]=1; });
  d9pTextKeys(p.note).forEach(function(k){ f[k]=1; });
  return f;
}
/* 활동명 → 목표 문장 종류 */
var D9P_ACTSENT={
  cook:'재료를 손질하고 조리 도구를 안전하게 사용하여 간단한 요리를 완성하는',
  swim:'물에 얼굴을 담그고 호흡을 조절하며 보조기구를 이용해 이동하는',
  phys:'준비운동 동작을 따라 하고 공을 주고받는',
  out:'지역사회 시설에서 정해진 동선을 따라 이동하고 공공장소 규칙을 지키는',
  cog:'그림과 도형을 같은 것끼리 분류하고 짝짓는',
  comm:'그림 카드나 짧은 문장으로 자신의 요구를 표현하는',
  art:'재료를 안전하게 사용하여 자신의 작품을 끝까지 완성하는',
  music:'노래와 율동을 따라 하며 악기를 연주하는',
  work:'직무 순서를 익혀 정해진 시간 동안 작업을 지속하는',
  social:'또래에게 인사하고 차례를 지켜 대화와 놀이에 참여하는',
  self:'손 씻기·양치·옷 입기 등 위생 순서를 스스로 수행하는',
  daily:'일과 순서에 따라 활동에 참여하고 마무리까지 자리를 지키는'
};
function d9ActKind(area){
  var a=String(area||'');
  if(/조리|요리|제과|베이킹|간식/.test(a)) return 'cook';
  if(/수영|물놀이/.test(a)) return 'swim';
  if(/체육|운동|체조|심리운동|줄넘기|공놀이/.test(a)) return 'phys';
  if(/외부|나들이|견학|산책|지역|맛집|체험|농장/.test(a)) return 'out';
  if(/음악|노래|악기|율동|합창/.test(a)) return 'music';
  if(/직업|작업|취업/.test(a)) return 'work';
  if(/사회|친구|또래|인사|차례/.test(a)) return 'social';
  if(/미술|그림|색칠|만들기|공예/.test(a)) return 'art';
  if(/인지|퍼즐|분류|숫자|색|모양/.test(a)) return 'cog';
  if(/의사소통|언어|말|카드/.test(a)) return 'comm';
  if(/자조|위생|손씻|손 씻|화장실|양치|옷/.test(a)) return 'self';
  return 'daily';
}
/* 장애유형별 목표 앞 조건, 측정 기준, 강화 전략 (누를 때마다 다음 조합으로 순환) */
var D9P_CONDS={
  autism:['시각적 일정표와 사전 안내가 주어진 상황에서','활동 순서를 미리 확인한 뒤','전환을 예고받은 뒤'],
  intel:['한 단계씩 안내를 받으며','제공인력의 시범을 본 뒤','짧은 지시를 들은 뒤'],
  multi:['감각·신체적 지원을 받으며','보조기구를 사용하여','제공인력의 부분적 도움을 받으며'],
  delay:['또래와 함께하는 놀이 상황에서','익숙한 활동 맥락에서','놀이 형태로 제시된 상황에서'],
  etc:['이용자 수준에 맞춘 과제로','충분한 시간이 주어진 상황에서','편안한 환경에서'],
  '':['이용자 수준에 맞춘 과제로','충분한 시간이 주어진 상황에서','편안한 환경에서']
};
var D9P_CRIT=['5회 중 4회','3회 연속, 신체적 도움 없이','10분 동안, 3단계 중 2단계 이상','주 2회 이상 4주간, 절반 이상의 회기에서'];
var D9P_STRAT=[
  '스스로 수행하면 바로 구체적으로 칭찬하고, 필요한 만큼만 신체적 촉진을 줄인다.',
  '단계마다 성공 경험을 만들어 주고, 활동 후 좋아하는 활동으로 강화한다.',
  '또래가 먼저 하는 모습을 보여 주고, 차례를 지켜 함께 참여하도록 촉진한다.',
  '수행 정도를 짧게 기록하고, 다음 회기에는 지원 강도를 한 단계 낮춘다.'
];
function d9pStrategy(f){
  f=f||{};
  var out=[];
  if(f.visual) out.push('활동 전 그림 일정표로 순서를 보여 주고, 단계마다 완료 표시를 함께 한다.');
  if(f.lang) out.push('짧은 문장과 손짓·그림 카드를 함께 사용해 지시를 전달한다.');
  if(f.sensory) out.push('소음이 적은 공간에서 시작하고, 필요하면 소음 차단 헤드폰을 제공한다.');
  if(f.impulse) out.push('활동 전 규칙을 1~2개로 정해 함께 확인하고, 이탈할 때는 조용히 손을 잡아 자리로 안내한다.');
  if(f.fine) out.push('손잡이가 굵은 도구와 미끄럼 방지 매트를 준비하고, 손을 잡아 단계적으로 안내한다.');
  if(f.selfcare) out.push('순서 그림을 세면대·화장실에 붙이고, 단계마다 스스로 하도록 기다려 준다.');
  if(f.shy) out.push('익숙한 제공인력이 먼저 시범을 보이고, 또래 1명과 짝을 지어 시작한다.');
  if(f.routine) out.push('활동 순서를 사전에 알려 주고, 변경이 있으면 5분 전에 예고한다.');
  if(f.focus) out.push('과제를 3단계로 나누어 단계마다 즉시 칭찬하며 집중 시간을 조금씩 늘린다.');
  if(f.anxiety) out.push('시작 전에 오늘 할 일을 함께 확인하고, 편안한 신호(손 들기)로 도움을 요청하도록 약속한다.');
  if(f.food) out.push('처음에는 한 입 크기로 제시하고, 먹어 본 음식은 표에 붙여 스스로 고르게 한다.');
  if(!out.length){
    if(f.type==='autism') out.push('활동 전 시각적 일정표로 순서를 예고하고, 전환 시 5분 전 알림을 준다.');
    else if(f.type==='intel') out.push('과제를 3단계로 나누어 한 단계씩 시범 보이고 반복 연습한다.');
    else if(f.type==='multi') out.push('시각·청각 단서를 함께 제시하고, 신체적 지원을 단계적으로 줄인다.');
    else if(f.type==='delay') out.push('또래 모델링과 놀이 중심 상황에서 짧게 반복 연습한다.');
    else out.push('활동을 작은 단계로 나누어 시범 보이고 함께 해 본 뒤 스스로 해 보게 한다.');
  }
  return out.slice(0,2);
}
function d9AiGoalText(area,p,vi){
  var f=d9pFlags(p), n=Math.abs(parseInt(vi,10)||0);
  var conds=D9P_CONDS[f.type]||D9P_CONDS[''];
  var cond=conds[n%conds.length];
  var crit=D9P_CRIT[n%D9P_CRIT.length];
  var kind=d9ActKind(area);
  var act=D9P_ACTSENT[kind]||D9P_ACTSENT.daily;
  var label=trimS(area);
  var target=cond+', '+(label?('「'+label+'」 '):'')+act+' 활동을 '+crit+' 수행한다.';
  var method='제공인력은 '+d9pStrategy(f).join(' ')+' '+D9P_STRAT[n%D9P_STRAT.length];
  return {target:target,method:method,kind:kind,vi:n};
}
function d9AiVi(code,i){ return D9AIVI[(code||'')+'|'+i]||0; }
function d9AiGoalFill(i){
  if(!D9ISP) D9ISP=isp9Blank();
  var g=D9ISP.goals[i];
  if(!g) return false;
  var vi=d9AiVi(D9.code,i);
  var r=d9AiGoalText(g.area,D9PROF,vi);
  g.target=r.target; g.method=r.method;
  D9AIVI[(D9.code||'')+'|'+i]=vi+1;
  D9ISP.updated=d9Today();
  var ok=d9WriteIsp(D9.code,D9ISP);
  renderDoc9();
  toast(ok?('목표 '+(i+1)+'에 AI 맞춤 문장을 넣었습니다 — 다시 누르면 다른 표현이 나옵니다'):'저장하지 못했습니다');
  return ok;
}
/* 달성 분포 → 계획 조정 추천 */
function d9AiAdjustPick(done,part,none,n){
  done=parseInt(done,10)||0; part=parseInt(part,10)||0; none=parseInt(none,10)||0; n=parseInt(n,10)||0;
  if(!n) return 'keep';
  if(none>0) return 'revise';
  if(part>0) return ((done>0&&part===1&&done>=2)?'keep':'revise');
  if(done===n) return (n<4?'new':'keep');
  return 'keep';
}
function d9AiSummaryText(code){
  var p=D9PROF||profile9Blank(), f=d9pFlags(p), doc=D9ISP||isp9Blank();
  var use=[];
  doc.goals.forEach(function(g,i){ if(trimS(g.area)||trimS(g.target)||trimS(g.method)) use.push({i:i,g:g}); });
  var n=use.length, done=0, part=0, none=0, dA=[], pA=[], nA=[], evQ='', all=[];  use.forEach(function(x){
    var r=x.g.result, a=trimS(x.g.area)||('목표 '+(x.i+1));
    all.push(a);
    if(r==='done'){ done++; dA.push(a); if(!evQ&&trimS(x.g.eval)) evQ=trimS(x.g.eval); }
    else if(r==='partial'){ part++; pA.push(a); }
    else if(r==='none'){ none++; nA.push(a); }
  });
  var adj=d9AiAdjustPick(done,part,none,n);
  var uneval=n-done-part-none;
  var ob=d9Observe(code), feat=d9pSummary(p), out=[];
  var p1='이용자('+code+')는 '+(feat?(feat+'의 특성을 보이며, '):'')+
    '평가 기간 동안 '+all.join('·')+' 활동에 참여하였다. 설정한 '+n+'개 목표 중 달성 '+done+'개, 부분달성 '+part+'개, 미달성 '+none+'개'+
    (uneval?('로 평가되었으며, '+uneval+'개 목표는 아직 평가 전이다.'):'로 평가되었다.');
  out.push(p1);
  if(done){
    var cause=f.visual?'시각적 일정표와 그림 카드 안내가':(f.routine?'사전 예고와 일정 안내가':(f.sensory?'감각 자극을 조절한 환경 구성이':'제공인력의 단계적 지원과 반복 연습이'));
    var p2='특히 '+dA.join('·')+' 영역에서는 '+cause+' 효과적으로 작용하여 목표한 수행이 안정적으로 나타났다.';
    if(evQ) p2+=' 제공인력은 "'+d9Trunc(evQ,52)+'"라고 관찰하였다.';
    out.push(p2);
  }
  var weak=pA.concat(nA);
  if(weak.length){
    var why=f.sensory?'활동 장소의 소음과 주변 자극으로 집중이 흔들린 경우가 있었던 것으로 보이며,':
      (f.impulse?'활동 중 이탈과 충동적 행동으로 반복 연습 시간이 충분하지 못했던 것으로 보이며,':
      (f.lang?'지시 이해에 시간이 필요해 수행 기회가 적었던 것으로 보이며,':
      (f.fine?'소근육 조작의 어려움으로 과제 완성에 도움이 더 필요했던 것으로 보이며,':
      '활동 조건과 지원 강도가 이용자 수준에 충분히 맞춰지지 못한 경우가 있었던 것으로 보이며,')));
    var next=f.visual?'시각적 단서와 사전 예고':(f.lang?'짧은 문장·그림 카드 지시':(f.sensory?'감각 조절(소음·촉각)':(f.impulse?'행동 대안 제시와 즉시 강화':'과제 분할과 즉시 강화')));
    out.push(weak.join('·')+' 목표는 '+why+' 차기에는 '+next+' 전략을 함께 적용하는 제공인력 협업 지원을 강화하여 수행 기회를 늘린다.');
  }else if(n && done===n){
    out.push('모든 목표가 달성되어, 차기에는 활동 범위를 넓힌 다음 단계 목표를 추가할 필요가 있다.');
  }else if(n && uneval===n){
    out.push('아직 목표별 달성 수준이 입력되지 않아, 제공인력의 관찰 기록을 바탕으로 차기 평가에서 달성 수준을 확정할 필요가 있다.');
  }
  if(ob) out.push('5호 월말평가('+ob.lbl+')에서는 "'+d9Trunc(ob.txt,48)+'"라고 관찰되어, 위 평가와 같은 수행 흐름을 보였다.');
  var six=d9EvalSixMonth(code), sixLine=d9EvalSixSentence(six);
  if(sixLine) out.push(sixLine);
  out.push('이에 따라 차기 계획은 '+(adj==='revise'?'목표를 수정하여 목표 수준과 지원 강도를 다시 조정한다.':
    (adj==='new'?'다음 단계 목표를 추가하여 수행을 확장한다.':'계획을 유지하되 지원 방법을 지속적으로 점검한다.')));
  return {text:out.join('\n'),adjust:adj,goals:n,done:done,part:part,none:none};
}
function d9AiSummaryFill(){
  if(!D9ISP) D9ISP=isp9Blank();
  var r=d9AiSummaryText(D9.code);
  if(!r.goals){ toast('목표를 먼저 추가하고 영역·목표를 적어 주세요'); return false; }
  D9ISP.summary=r.text;
  D9ISP.adjust=r.adjust;
  D9ISP.updated=d9Today();
  var ok=d9WriteIsp(D9.code,D9ISP);
  renderDoc9();
  toast(ok?('종합평가를 작성했습니다 · 추천 조정: '+d9AdjustLabel(r.adjust)):'저장하지 못했습니다');
  return ok;
}
function d9pCommHint(p){
  var f=d9pFlags(p), s=[];
  if(f.lang) s.push('짧은 문장과 그림 카드');
  if(f.visual) s.push('시각적 일정표');
  if(f.shy) s.push('익숙한 인력이 먼저 인사');
  return s.join(' · ');
}
function d9pCautionHint(p){
  var f=d9pFlags(p), s=[];
  if(f.sensory) s.push('큰 소리와 갑작스러운 접촉에 놀랄 수 있어 시작 전에 미리 알려 주세요.');
  if(f.impulse) s.push('활동 중 이탈 시 조용히 손을 잡아 자리로 안내해 주세요.');
  if(f.routine) s.push('일정 변경은 5분 전에 예고해 주세요.');
  if(f.shy) s.push('처음 만나는 사람과는 익숙한 인력과 함께 시작해 주세요.');
  if(f.food) s.push('싫어하는 음식은 강요하지 말고 한 입부터 시도해 주세요.');
  if(f.anxiety) s.push('긴장이 높을 때는 짧게 쉬는 시간을 먼저 주세요.');
  if(f.fine) s.push('가위·젓가락 등 소근육 도구는 손잡이가 굵은 것을 준비해 주세요.');
  if(f.selfcare) s.push('화장실·세면대에 순서 그림을 붙여 주세요.');
  return s.slice(0,2).join(' ');
}

function consent9Blank(){
  return {ver:1,
    c14:{from:'',to:'',svc:defaultSvcKey(),selfPay:'',special:'',sign:'',signedAt:''},
    c15:{collect:false,provide:false,unique:false,date:'',sign:'',signedAt:''},
    c26:{ename:'',etel:'',note:'',transfer:false,sign:'',signedAt:''},
    c38:{comm:'',prefer:'',caution:'',sign:'',signedAt:''}};
}
function consent9Norm(o){
  var out=consent9Blank();
  if(o&&typeof o==='object'){
    /* 서식 14호 */
    var a=o.c14;
    if(a&&typeof a==='object'){
      ['from','to','selfPay','special','sign','signedAt'].forEach(function(k){ if(typeof a[k]==='string') out.c14[k]=a[k]; });
      if(a.svc==='ext'||a.svc==='after') out.c14.svc=a.svc;
    }
    /* 서식 15호 */
    var b=o.c15;
    if(b&&typeof b==='object'){
      out.c15.collect=b.collect===true; out.c15.provide=b.provide===true; out.c15.unique=b.unique===true;
      ['date','sign','signedAt'].forEach(function(k){ if(typeof b[k]==='string') out.c15[k]=b[k]; });
    }
    /* 서식 26호 */
    var c=o.c26;
    if(c&&typeof c==='object'){
      out.c26.transfer=c.transfer===true;
      ['ename','etel','note','sign','signedAt'].forEach(function(k){ if(typeof c[k]==='string') out.c26[k]=c[k]; });
    }
    /* 서식 38호 */
    var e=o.c38;
    if(e&&typeof e==='object'){
      ['comm','prefer','caution','sign','signedAt'].forEach(function(k){ if(typeof e[k]==='string') out.c38[k]=e[k]; });
    }
  }
  return out;
}
function d9ReadCons(code){
  var raw=lsGet(consent9Key(code));
  if(raw){ try{ var o=JSON.parse(raw); if(o&&typeof o==='object') return consent9Norm(o); }catch(e){} }
  return null;
}
function d9WriteCons(code,c){ return lsSet(consent9Key(code),JSON.stringify(consent9Norm(c))); }

function acc9Norm(o){
  var out={id:'',when:'',code:'',place:'',type:D9_ACCTYPES[0],detail:'',aid:'',notify:'',
    prevent:'',worker:'',chief:'',createdAt:''};
  if(o&&typeof o==='object'){
    ['id','when','code','place','type','detail','aid','notify','prevent','worker','chief','createdAt'].forEach(function(k){
      if(typeof o[k]==='string') out[k]=o[k];
    });
    if(D9_ACCTYPES.indexOf(out.type)<0) out.type=D9_ACCTYPES[0];
  }
  return out;
}
function acc9List(){
  var raw=lsGet(ACC9_KEY), out=[];
  if(raw){
    try{
      var a=JSON.parse(raw);
      if(Array.isArray(a)) a.forEach(function(x){ if(x&&typeof x==='object') out.push(acc9Norm(x)); });
    }catch(e){}
  }
  return out;
}
function acc9Save(list){ return lsSet(ACC9_KEY,JSON.stringify((list||[]).map(acc9Norm))); }
function acc9Blank(code){
  return {id:'',when:(d9Today()+'T10:00'),code:code||'',place:'',type:D9_ACCTYPES[0],
    detail:'',aid:'',notify:'',prevent:'',worker:'',chief:'',createdAt:''};
}
function acc9NextId(list){
  var ym=d9Today().slice(0,7).replace('-',''), n=0;
  (list||[]).forEach(function(a){
    var m=/^A(\d{6})-(\d{3})$/.exec(String(a.id||''));
    if(m&&m[1]===ym) n=Math.max(n,parseInt(m[2],10)||0);
  });
  return 'A'+ym+'-'+('00'+(n+1)).slice(-3);
}

/* ── 완비 판정 ── */
function d9ConsDone(cfg,key){
  var f=(cfg&&cfg[key])||{};
  if(!trimS(f.sign)) return false;
  if(key==='c14') return !!(trimS(f.from)&&trimS(f.to));
  if(key==='c15') return !!(f.collect===true && trimS(f.date));
  if(key==='c26') return !!(f.transfer===true && (trimS(f.ename)||trimS(f.etel)));
  if(key==='c38') return !!trimS(f.comm);
  return false;
}
function d9ConsCount(code){
  var cfg=d9ReadCons(code), st={c14:false,c15:false,c26:false,c38:false,done:0};
  ['c14','c15','c26','c38'].forEach(function(k){
    if(d9ConsDone(cfg,k)){ st[k]=true; st.done++; }
  });
  return st;
}
function d9IspState(code){
  var doc=d9ReadIsp(code);
  if(!doc) return {exists:false,plan:false,evald:false,goals:0};
  var use=[];
  doc.goals.forEach(function(g){
    if(trimS(g.area)||trimS(g.target)||trimS(g.method)) use.push(g);
  });
  var plan=use.length>0;
  var evald=plan;
  use.forEach(function(g){
    if(g.result!=='done'&&g.result!=='partial'&&g.result!=='none') evald=false;
  });
  return {exists:true,plan:plan,evald:evald,goals:use.length};
}
function d9UserLevel(code){
  var cons=d9ConsCount(code), isp=d9IspState(code);
  if(!cons.done||!isp.plan) return 'red';
  if(cons.done<4||!isp.evald) return 'yellow';
  return 'green';
}

/* ── 5호 월말평가 관찰 문구 ── */
function d9EvalKeys(code){
  var out=[], prefix=STORE+'eval5.'+(code||'')+'.';
  try{
    if(typeof localStorage.length==='number' && typeof localStorage.key==='function'){
      for(var i=0;i<localStorage.length;i++){
        var k=localStorage.key(i);
        if(k&&k.indexOf(prefix)===0){
          var ym=k.slice(prefix.length);
          if(/^\d{4}-\d{2}$/.test(ym)) out.push(ym);
        }
      }
    }
  }catch(e){}
  if(!out.length){
    /* localStorage.key()를 못 쓰는 곳에서는 앞뒤 15·6개월을 직접 확인한다 (다음 달 평가를 미리 쓰는 경우 포함) */
    var m=expYmShift(state.ym,-15), stop=expYmShift(state.ym,6);
    for(var j=0;j<22;j++){
      if(lsGet(prefix+m)) out.push(m);
      if(m===stop) break;
      m=expYmShift(m,1);
    }
  }
  out.sort();
  return out;
}
function d9Observe(code){
  var keys=d9EvalKeys(code);
  if(!keys.length) return null;
  var pick='';
  for(var i=keys.length-1;i>=0;i--){ if(keys[i]<=state.ym){ pick=keys[i]; break; } }
  if(!pick) pick=keys[keys.length-1];
  var ev=readEvFor(code,pick), txt='';
  EVDOMS.forEach(function(d){
    if(txt) return;
    var t=trimS(((ev.doms||{})[d.key]||{}).text);
    if(t) txt=t;
  });
  if(!txt) return null;
  return {ym:pick,lbl:trYmLbl(pick),txt:txt};
}

/* ── 화면 ── */
function d9Load(code){
  D9.code=code||D9.code;
  var doc=d9ReadIsp(D9.code);
  if(!doc){
    doc=isp9Blank();
    var st=getStaff();
    doc.worker=provNameOf(D9.code)||(st[0]&&st[0].name)||'';
  }
  D9ISP=doc;
  D9PROF=d9ReadProf(D9.code)||profile9Blank();
  D9CONS=d9ReadCons(D9.code)||consent9Blank();
  D9ACC=acc9Blank(D9.code);
  D9.open=''; D9.accId='';
}
function d9Go(sub){
  if(state.cat!=='center'){ state.cat='center'; ssSet('cat','center'); }
  state.mode='docs9';
  if(sub) D9.sub=sub;
  ssSet('mode','docs9'); ssSet('cmode','docs9');
  renderMode();
  return true;
}
function d9ChipsHTML(codes){
  var h='';
  codes.forEach(function(c){
    var cons=d9ConsCount(c), isp=d9IspState(c);
    h+='<button type="button" class="d9u'+(c===D9.code?' on':'')+'" data-d9code="'+esc(c)+'" role="tab" aria-selected="'+(c===D9.code?'true':'false')+'">';
    h+='<b>'+esc(c)+vtypeTag(c)+'</b>';
    h+='<em'+(cons.done===4?' class="ok"':'')+'>동의 '+cons.done+'/4</em>';
    h+='<em'+(isp.plan?' class="ok"':' class="no"')+'>계획 '+(isp.plan?'✓':'–')+'</em>';
    h+='<em'+(isp.evald?' class="ok"':' class="no"')+'>평가 '+(isp.evald?'✓':'–')+'</em>';
    h+='</button>';
  });
  return h;
}
function d9GoalsHTML(doc){
  var h='<div class="d9goals">';
  if(!doc.goals.length){
    h+='<div class="d9empty"><b>목표가 없습니다</b>아래 목표 추가로 영역·목표·지원방법을 적어 주세요.</div>';
  }
  doc.goals.forEach(function(g,i){
    var rSel='<option value="">—</option>';
    D9_RESULTS.forEach(function(r){ rSel+='<option value="'+r.k+'"'+(g.result===r.k?' selected':'')+'>'+r.label+'</option>'; });
    var aSel='<option value="">— 직접 입력 —</option>';
    D9_ACTS.forEach(function(a){ aSel+='<option value="'+esc(a)+'"'+(trimS(g.area)===a?' selected':'')+'>'+esc(a)+'</option>'; });
    var vi=d9AiVi(D9.code,i);
    h+='<div class="d9goal">';
    h+='<div class="d9gh"><b>목표 '+(i+1)+'</b><button type="button" class="d9x" data-d9goaldel="'+i+'" aria-label="목표 '+(i+1)+' 삭제">✕</button></div>';
    h+='<div class="xgrid">';
    h+=d8Fld('활동·영역 선택','d9g'+i+'Pick',trimS(g.area),{select:aSel});
    h+=d8Fld('영역','d9g'+i+'Area',g.area,{placeholder:'예: 일상생활',maxlength:'30'});
    h+=d8Fld('평가결과','d9g'+i+'Result',g.result,{select:rSel});
    h+=d8Fld('제공인력 한줄 평가','d9g'+i+'Eval',g.eval,{textarea:true,full:true,placeholder:'예: 5회 중 3회 스스로 시도함. 소음이 있을 때 안내가 더 필요했음.'});
    h+=d8Fld('목표','d9g'+i+'Target',g.target,{textarea:true,full:true,placeholder:'예: 식사 전 손 씻기를 스스로 한다.'});
    h+=d8Fld('지원방법','d9g'+i+'Method',g.method,{textarea:true,full:true,placeholder:'예: 그림 카드로 순서를 알려 주고 스스로 하면 바로 칭찬한다.'});
    h+='</div>';
    h+='<button type="button" class="m7btn d9aibtn" data-d9aigoal="'+i+'">✨ AI 목표·지원방법 생성'+(vi?(' · 다른 표현 '+(vi+1)):'')+'</button>';
    h+='</div>';
  });
  if(doc.goals.length<4) h+='<button type="button" class="m7btn" data-d9goaladd="1">＋ 목표 추가 ('+doc.goals.length+'/4)</button>';
  h+='</div>';
  return h;
}
function d9IspFormHTML(doc){
  var svcSel='';
  D9_SVCS.forEach(function(s){ svcSel+='<option value="'+s.k+'"'+(doc.svc===s.k?' selected':'')+'>'+s.label+'</option>'; });
  var adjSel='';
  D9_ADJUSTS.forEach(function(a){ adjSel+='<option value="'+a.k+'"'+(doc.adjust===a.k?' selected':'')+'>'+a.label+'</option>'; });
  var h='<div class="xgrid">';
  h+=d8Fld('작성일','d9IspDate',doc.date,{type:'date'});
  h+=d8Fld('서비스 유형','d9IspSvc',doc.svc,{select:svcSel});
  h+=d8Fld('담당자','d9IspWorker',doc.worker,{placeholder:'비우면 담당 제공인력으로 출력'});
  h+=d8Fld('기관장','d9IspChief',doc.chief,{placeholder:'예: 홍길동'});
  h+='</div>';
  h+=d9CycleFormHTML(D9.code,doc);
  h+='<div class="sect-head" style="margin:12px 0 6px"><h2>목표</h2><span>1~4개</span></div>';
  h+=d9GoalsHTML(doc);
  h+='<div class="sect-head" style="margin:12px 0 6px"><h2>평가·의견</h2><span>별첨 5호</span></div>';
  h+='<button type="button" class="m7btn d9aibtn" data-d9aisum="1">✨ AI 종합평가·조정안 자동 작성</button>';
  h+='<div class="xgrid">';
  h+=d8Fld('종합평가','d9IspSummary',doc.summary,{textarea:true,full:true,placeholder:'한 기간의 수행 변화와 지원의 효과를 적습니다.'});
  h+=d8Fld('계획 조정 여부','d9IspAdjust',doc.adjust,{select:adjSel});
  h+=d8Fld('보호자 의견','d9IspGuardian',doc.guardian,{textarea:true,full:true,placeholder:'보호자가 확인한 의견이나 요청'});
  h+='</div>';
  return h;
}
function d9ProfHTML(p){
  p=p||profile9Blank();
  var h='<div class="d9prof">';
  h+='<div class="d9ph"><b>🧠 이용자 장애유형·행동특성</b><em>AI 맞춤 설계 기준</em></div>';
  h+='<p class="d9note">장애유형과 특성을 적으면 활동목표·지원방법·종합평가를 이용자에 맞게 만듭니다. 특성 저장을 눌러야 이 기기에 기록됩니다.</p>';
  h+='<div class="d9prow"><span class="d9plbl">장애유형</span><div class="d9pchips">';
  D9P_TYPES.forEach(function(t){
    h+='<button type="button" class="d9pc'+(p.type===t.k?' on':'')+'" data-d9ptype="'+t.k+'" aria-pressed="'+(p.type===t.k?'true':'false')+'">'+esc(t.label)+'</button>';
  });
  h+='</div></div>';
  h+='<div class="d9prow"><span class="d9plbl">핵심 특성 태그</span><div class="d9pchips">';
  D9P_TAGS.forEach(function(t){
    var on=(p.tags||[]).indexOf(t.k)>=0;
    h+='<button type="button" class="d9pc'+(on?' on':'')+'" data-d9ptag="'+t.k+'" aria-pressed="'+(on?'true':'false')+'">'+esc(t.label)+'</button>';
  });
  h+='</div></div>';
  h+=d8Fld('행동특성 한줄평','d9pNote',p.note,{textarea:true,full:true,placeholder:'예: 새로운 공간에서 긴장하나 시각 일정표와 사전 안내 시 안정적으로 활동에 참여함'});
  h+='<div class="d9pfb"><button type="button" class="m7btn" id="d9pSave">특성 저장</button><span>'+(trimS(p.updated)?('최근 저장 '+d8DateK(p.updated)):'아직 저장 전')+'</span></div>';
  var c=(D9CONS&&D9CONS.c38)||{};
  h+='<div class="d9px"><b>서식 38호 연동</b>';
  if(trimS(c.comm)||trimS(c.caution)){
    h+='<span>의사소통 '+esc(d9Trunc(c.comm,26)||'-')+' · 주의사항 '+esc(d9Trunc(c.caution,32)||'-')+'</span>';
  }else{
    h+='<span>38호 정보제공서에 입력된 의사소통·주의사항이 없습니다.</span>';
  }
  h+='<button type="button" data-d9pfrom38="1">38호 문구로 특성 채우기</button></div>';
  h+='</div>';
  return h;
}
function d9SaveProf(){
  if(!D9PROF) D9PROF=profile9Blank();
  D9PROF.updated=d9Today();
  var ok=d9WriteProf(D9.code,D9PROF);
  renderDoc9();
  toast(ok?'이용자 특성을 저장했습니다':'저장하지 못했습니다');
  return ok;
}
function d9pFromC38(){
  var c=(D9CONS&&D9CONS.c38)||{};
  var txt=[trimS(c.comm)?('의사소통: '+trimS(c.comm)):'',trimS(c.caution)?('주의: '+trimS(c.caution)):''].filter(Boolean).join(' / ');
  if(!txt){ toast('38호에 입력된 문구가 없습니다'); return false; }
  if(!D9PROF) D9PROF=profile9Blank();
  if(!trimS(D9PROF.note)) D9PROF.note=txt;
  else if(String(D9PROF.note).indexOf(txt)<0) D9PROF.note=trimS(D9PROF.note)+' / '+txt;
  d9pTextKeys(txt).forEach(function(k){ if(d9pTagDef(k)&&D9PROF.tags.indexOf(k)<0) D9PROF.tags.push(k); });
  D9PROF.updated=d9Today();
  var ok=d9WriteProf(D9.code,D9PROF);
  renderDoc9();
  toast(ok?'38호 문구로 특성을 채웠습니다':'저장하지 못했습니다');
  return ok;
}
/* 38호 서식을 저장할 때: 비어 있는 특성만 조용히 채우고 태그를 보강한다(기존 문구는 지우지 않는다). */
function d9pMergeFrom38(){
  var c=(D9CONS&&D9CONS.c38)||{};
  var txt=[trimS(c.comm)?('의사소통: '+trimS(c.comm)):'',trimS(c.caution)?('주의: '+trimS(c.caution)):''].filter(Boolean).join(' / ');
  if(!txt) return false;
  if(!D9PROF) D9PROF=profile9Blank();
  var changed=false;
  if(!trimS(D9PROF.note)){ D9PROF.note=txt; changed=true; }
  d9pTextKeys(txt).forEach(function(k){ if(d9pTagDef(k)&&D9PROF.tags.indexOf(k)<0){ D9PROF.tags.push(k); changed=true; } });
  if(!changed) return false;
  D9PROF.updated=d9Today();
  return d9WriteProf(D9.code,D9PROF);
}
function d9pToC38(){
  if(!D9CONS) D9CONS=consent9Blank();
  var p=D9PROF||profile9Blank(), c=D9CONS.c38;
  var comm=d9pCommHint(p), cau=d9pCautionHint(p);
  if(!comm&&!cau){ toast('특성을 먼저 입력해 주세요'); return false; }
  if(comm&&!trimS(c.comm)) c.comm=comm;
  if(cau){
    if(!trimS(c.caution)) c.caution=cau;
    else if(String(c.caution).indexOf(cau)<0) c.caution=trimS(c.caution)+' '+cau;
  }
  var ok=d9WriteCons(D9.code,D9CONS);
  renderDoc9();
  toast(ok?'38호 의사소통·주의사항에 반영했습니다':'저장하지 못했습니다');
  return ok;
}
function d9IspBannerHTML(code){
  var ob=d9Observe(code), six=d9EvalSixMonth(code);
  if(!ob&&(!six||!six.monthCount)) return '<div class="d9banner off"><b>5호 월말평가 참고</b><span>아직 저장된 관찰 문구가 없습니다. 5호에서 문구를 만들면 여기에 참고로 보입니다.</span></div>';
  var h='<div class="d9banner">';
  if(ob) h+='<b>5호 월말평가 참고 · '+esc(ob.lbl)+'</b><span>'+esc(ob.txt)+'</span>';
  else h+='<b>5호 월말평가 참고</b><span>최근 6개월('+esc(six.span)+')에 저장된 5호 기록 '+six.monthCount+'개월을 모았습니다.</span>';
  h+=d9EvalSixBannerHTML(six);
  return h+'</div>';
}
function d9IspCheckHTML(code){
  var isp=d9IspState(code), cons=d9ConsCount(code), st=isp9CycleStatus(code,d9Today());
  var h='';
  h+='개인별지원계획서 '+(isp.plan?'<b>작성됨</b> (목표 '+isp.goals+'개)':'<b>미작성</b>')+'<br>';
  h+='평가서 '+(isp.evald?'<b>완료</b>':'<b>미완료</b>'+(isp.plan?' — 목표별 평가결과를 넣어 주세요':''))+'<br>';
  h+='신규동의 4종 <b>'+cons.done+'/4</b>'+(cons.done===4?'':' — 미비한 서식이 있습니다')+'<br>';
  h+='<span class="d9cycck">평가 주기 — '+esc(st.steps[st.active||st.stage].msg)+'</span>';
  return h;
}
function d9ConsSummary(key,f){
  if(key==='c14'){
    var s=[];
    if(f.from||f.to) s.push('기간 '+(f.from?d8DateK(f.from):'-')+' ~ '+(f.to?d8DateK(f.to):'-'));
    s.push(d9SvcLabel(f.svc));
    if(trimS(f.selfPay)) s.push('자부담 '+esc(f.selfPay)+'원');
    return s.join(' · ')+(trimS(f.sign)?' · 서명됨':' · 서명 전');
  }
  if(key==='c15'){
    var b=[];
    b.push('수집·이용 '+(f.collect?'동의':'미동의'));
    b.push('제3자 제공 '+(f.provide?'동의':'미동의'));
    if(trimS(f.date)) b.push('동의일 '+d8DateK(f.date));
    return b.join(' · ')+(trimS(f.sign)?' · 서명됨':' · 서명 전');
  }
  if(key==='c26'){
    var c=[];
    if(trimS(f.ename)||trimS(f.etel)) c.push('비상연락 '+esc(d9Trunc(f.ename,12)||'-')+' '+esc(trimS(f.etel)));
    c.push('응급이송 '+(f.transfer?'동의':'미동의'));
    return c.join(' · ')+(trimS(f.sign)?' · 서명됨':' · 서명 전');
  }
  var d=[];
  if(trimS(f.comm)) d.push('의사소통 '+esc(d9Trunc(f.comm,22)));
  return (d.length?d.join(' · '):'내용 미입력')+(trimS(f.sign)?' · 서명됨':' · 서명 전');
}
function d9ConsFormHTML(key,f){
  f=f||{};
  var h='<div class="d9cform"><div class="xgrid">';
  if(key==='c14'){
    var svcSel='';
    (modeIsAfter()?[D9_SVCS[2]]:D9_SVCS).forEach(function(s){ svcSel+='<option value="'+s.k+'"'+(f.svc===s.k?' selected':'')+'>'+s.label+'</option>'; });
    h+=d8Fld('계약 시작일','d9c14From',f.from,{type:'date'});
    h+=d8Fld('계약 종료일','d9c14To',f.to,{type:'date'});
    h+=d8Fld('서비스 유형','d9c14Svc',f.svc,{select:svcSel});
    h+=d8Fld('월 자부담금(원)','d9c14SelfPay',f.selfPay,{inputmode:'numeric',placeholder:'예: 0'});
    h+=d8Fld('특약사항','d9c14Special',f.special,{textarea:true,full:true,placeholder:'예: 보호자 요청으로 하원 시간을 15:30으로 한다.'});
  }else if(key==='c15'){
    h+='<div class="xf full"><label>동의 항목</label><div class="d9checks">';
    h+='<button type="button" class="d9chk'+(f.collect?' on':'')+'" data-d9ctog="c15|collect"><i>✓</i>개인정보 수집·이용 동의 (필수)</button>';
    h+='<button type="button" class="d9chk'+(f.provide?' on':'')+'" data-d9ctog="c15|provide"><i>✓</i>제3자 제공 동의 (선택)</button>';
    h+='<button type="button" class="d9chk'+(f.unique?' on':'')+'" data-d9ctog="c15|unique"><i>✓</i>고유식별정보 처리 동의 (선택)</button>';
    h+='</div></div>';
    h+=d8Fld('동의일','d9c15Date',f.date,{type:'date'});
  }else if(key==='c26'){
    h+=d8Fld('비상연락처 성명','d9c26Ename',f.ename,{placeholder:'예: 김OO (모)'});
    h+=d8Fld('비상연락처 전화','d9c26Etel',f.etel,{inputmode:'tel',placeholder:'010-0000-0000'});
    h+=d8Fld('특이사항·주의','d9c26Note',f.note,{textarea:true,full:true,placeholder:'예: 견과류 알레르기, 항경련제 복용 중'});
    h+='<div class="xf full"><label>응급이송</label><div class="d9checks">';
    h+='<button type="button" class="d9chk'+(f.transfer?' on':'')+'" data-d9ctog="c26|transfer"><i>✓</i>응급상황 시 119 이송·응급처치에 동의합니다</button>';
    h+='</div></div>';
  }else if(key==='c38'){
    h+=d8Fld('의사소통 방식','d9c38Comm',f.comm,{placeholder:'예: 짧은 문장, 그림 카드'});
    h+=d8Fld('선호활동','d9c38Prefer',f.prefer,{textarea:true,full:true,placeholder:'예: 물놀이, 음악 듣기, 산책'});
    h+=d8Fld('지원 시 주의사항','d9c38Caution',f.caution,{textarea:true,full:true,placeholder:'예: 큰 소리에 놀라므로 미리 알려 주세요.'});
  }
  h+='</div>';
  if(key==='c38'){
    var pf=D9PROF||profile9Blank();
    h+='<div class="d9px"><b>🧠 이용자 특성 연동</b>';
    h+='<span>'+esc(d9pSummary(pf)||'장애유형·특성 미입력')+(trimS(pf.note)?(' · '+esc(d9Trunc(pf.note,44))):'')+'</span>';
    h+='<button type="button" data-d9p2c38="1">특성 → 의사소통·주의에 반영</button></div>';
  }
  h+='<div class="d9signwrap"><label>전자서명<i>손가락으로 서명해 주세요</i></label>';
  h+='<canvas id="doc9sign" class="d9sign" width="640" height="240" aria-label="전자서명 패드"></canvas>';
  h+='<div class="d9signbt"><button type="button" data-d9signclear="1">지우기</button><span>'+(trimS(f.signedAt)?('서명일 '+d8DateK(f.signedAt)):'아직 서명 전')+'</span></div>';
  h+='</div>';
  h+='<button class="cta" id="d9ConsSave" style="min-height:38px;font-size:12px;margin-top:8px">서식 저장</button>';
  h+='<p class="d9note">서명은 손을 떼는 순간 이 기기에 바로 저장됩니다. 저장하면 7호 9번 진단에 반영됩니다.</p>';
  h+='</div>';
  return h;
}
function d9ConsCardHTML(def){
  var f=(D9CONS&&D9CONS[def.k])||{}, done=d9ConsDone(D9CONS,def.k), open=(D9.open===def.k);
  var h='<article class="d8p d9c'+(open?' open':'')+'">';
  h+='<div class="ph"><b>['+def.no+'] '+esc(def.name)+'</b><em class="d8badge '+(done?'ok':'none')+'">'+(done?'완료':'미완료')+'</em></div>';
  h+='<div class="pd">'+d9ConsSummary(def.k,f)+'</div>';
  h+='<div class="pa">';
  h+='<button type="button" class="pri" data-d9copen="'+def.k+'">'+(open?'접기':'✍️ 작성')+'</button>';
  h+='<button type="button" data-d9doc="'+def.k+'">🖨️ 서식 출력</button>';
  h+='</div>';
  if(open) h+=d9ConsFormHTML(def.k,f);
  h+='</article>';
  return h;
}
function d9ConsCheckHTML(code){
  var cons=d9ConsCount(code), miss=[];
  D9_CDEFS.forEach(function(d){ if(!cons[d.k]) miss.push(d.no); });
  var h='<b>'+code+'</b> 동의 <b>'+cons.done+'/4</b>';
  if(!miss.length) return h+' — 4종 모두 완비했습니다.';
  return h+'<br><span class="warn">미비 '+miss.join(' · ')+' — 작성 후 서명해 주세요.</span>';
}
function d9AccFormHTML(acc){
  var codeSel='<option value="">— 선택 —</option>';
  getCodes().forEach(function(c){ codeSel+='<option value="'+esc(c)+'"'+(acc.code===c?' selected':'')+'>'+esc(d9UserTag(c))+'</option>'; });
  var typeSel='';
  D9_ACCTYPES.forEach(function(t){ typeSel+='<option value="'+esc(t)+'"'+(acc.type===t?' selected':'')+'>'+esc(t)+'</option>'; });
  var h='<div class="xgrid">';
  h+=d8Fld('발생 일시','d9aWhen',acc.when,{type:'datetime-local'});
  h+=d8Fld('대상 이용자','d9aCode',acc.code,{select:codeSel});
  h+=d8Fld('발생 장소','d9aPlace',acc.place,{placeholder:'예: 2층 프로그램실'});
  h+=d8Fld('사고 유형','d9aType',acc.type,{select:typeSel});
  h+=d8Fld('사고 경위','d9aDetail',acc.detail,{textarea:true,full:true,placeholder:'언제·어디서·무엇을 하다가 발생했는지 순서대로 적습니다.'});
  h+=d8Fld('응급조치 내역','d9aAid',acc.aid,{textarea:true,full:true,placeholder:'현장 처치, 119 신고·이송 여부, 관찰 경과'});
  h+=d8Fld('보호자 통보 결과','d9aNotify',acc.notify,{textarea:true,full:true,placeholder:'통보 시각·방법·보호자 확인 내용'});
  h+=d8Fld('재발방지 대책','d9aPrevent',acc.prevent,{textarea:true,full:true,placeholder:'시설·인력·프로그램 보완 사항'});
  h+=d8Fld('작성자','d9aWorker',acc.worker,{placeholder:'예: 홍길동'});
  h+=d8Fld('기관장','d9aChief',acc.chief,{placeholder:'예: 홍길동'});
  h+='</div>';
  return h;
}
function d9AccListHTML(){
  var list=acc9List().slice().sort(function(a,b){ return (a.when||'')<(b.when||'')?1:((a.when||'')>(b.when||'')?-1:0); });
  if(!list.length) return '<div class="d9empty"><b>기록된 사고보고서가 없습니다</b>사고가 발생하면 즉시 작성하고 보호자 통보 결과까지 남겨 주세요.</div>';
  var h='';
  list.forEach(function(a){
    h+='<article class="d8p">';
    h+='<div class="ph"><b>'+esc(a.id)+'</b><em class="d8badge '+(a.notify?'ok':'soon')+'">'+(a.notify?'통보 완료':'통보 미기재')+'</em></div>';
    h+='<div class="pd">'+esc(d9WhenKo(a.when))+' · '+esc(d9UserTag(a.code||'-'))+' · '+esc(a.type)+'</div>';
    h+='<div class="pd">'+esc(a.place||'장소 미기재')+'</div>';
    if(D9.del===a.id){
      h+='<div class="d8ask">이 사고보고서를 지울까요?<div class="xb"><button type="button" data-d9acno="1">취소</button><button type="button" class="ok" data-d9acdelok="'+esc(a.id)+'">지우기</button></div></div>';
    }
    h+='<div class="d9accw">';
    h+='<button type="button" class="pri" data-d9doc="acc27|'+esc(a.id)+'">🖨️ 보고서</button>';
    h+='<button type="button" data-d9acedit="'+esc(a.id)+'">수정</button>';
    h+='<button type="button" class="del" data-d9acdel="'+esc(a.id)+'">삭제</button>';
    h+='</div></article>';
  });
  return h;
}
function renderDoc9(){
  if(!(state.cat==='center'&&state.mode==='docs9')) return;
  renderMast();
  var codes=viewCodes();
  if(!D9.code||codes.indexOf(D9.code)<0){
    D9.code=(codes.indexOf(state.code)>=0)?state.code:(codes[0]||'U01');
    d9Load(D9.code);
  }
  if(!D9ISP||!D9CONS||!D9PROF) d9Load(D9.code);

  var consOk=0, ispOk=0, evOk=0, red=0, yel=0;
  codes.forEach(function(c){
    var cons=d9ConsCount(c), isp=d9IspState(c), lv=d9UserLevel(c);
    if(cons.done===4) consOk++;
    if(isp.plan) ispOk++;
    if(isp.evald) evOk++;
    if(lv==='red') red++; else if(lv==='yellow') yel++;
  });
  var overall=red?'red':(yel?'yellow':(codes.length?'green':'yellow'));
  var lbl=(overall==='red')?'서류 미비':(overall==='yellow'?'확인 필요':'서류 완비');

  var hero=$('#d9hero');
  if(hero){
    var h='<div class="hh"><span class="t">9호 이용자서류 · 계약·동의·지원계획</span><span class="m">'+esc(trYmLbl(state.ym))+'</span></div>';
    h+='<div class="big"><b>'+lbl+'</b><em>등록 <b>'+codes.length+'</b>명 · 동의 완비 <b>'+consOk+'</b> · 계획 <b>'+ispOk+'</b> · 평가 <b>'+evOk+'</b></em></div>';
    h+='<div class="m7lamps">';
    codes.forEach(function(c){
      var lv=d9UserLevel(c);
      h+='<div class="lp'+(lv==='red'?' r':(lv==='yellow'?' y':''))+'"><i></i><b>'+esc(c)+'</b><span>'+(lv==='red'?'미비':(lv==='yellow'?'확인':'완비'))+'</span></div>';
    });
    h+='</div>';
    hero.className='m7hero d9hero '+overall;
    hero.innerHTML=h;
  }
  var us=$('#d9users'); if(us) us.innerHTML=d9ChipsHTML(codes);
  var cy=$('#d9cycle'); if(cy) cy.innerHTML=d9CycleHTML(D9.code,codes);

  var sub=$('#d9sub');
  if(sub){
    sub.innerHTML=D9_SUBS.map(function(s){
      return '<button type="button" data-d9sub="'+s.k+'" class="'+(D9.sub===s.k?'on':'')+'" role="tab" aria-selected="'+(D9.sub===s.k?'true':'false')+'">'+s.label+'</button>';
    }).join('');
  }
  var pi=$('#d9isp'), pc=$('#d9consent'), pa=$('#d9acc');
  if(pi) pi.hidden=D9.sub!=='isp';
  if(pc) pc.hidden=D9.sub!=='consent';
  if(pa) pa.hidden=D9.sub!=='acc';

  var is=$('#d9ispSub'); if(is) is.textContent=d9UserTag(D9.code);
  var ib=$('#d9ispBanner'); if(ib) ib.innerHTML=d9IspBannerHTML(D9.code);
  var pf=$('#d9prof'); if(pf) pf.innerHTML=d9ProfHTML(D9PROF||profile9Blank());
  var iff=$('#d9ispForm'); if(iff) iff.innerHTML=d9IspFormHTML(D9ISP||isp9Blank());
  var ics=$('#d9ispCheckSub'); if(ics) ics.textContent=d9UserTag(D9.code);
  var ic=$('#d9ispCheck'); if(ic) ic.innerHTML=d9IspCheckHTML(D9.code);

  var cs=$('#d9cSub'); if(cs) cs.textContent=d9UserTag(D9.code);
  var cl=$('#d9cList');
  if(cl){
    var ch='';
    D9_CDEFS.forEach(function(d){ ch+=d9ConsCardHTML(d); });
    cl.innerHTML=ch;
  }
  var ccs=$('#d9cCheckSub'); if(ccs) ccs.textContent=d9UserTag(D9.code);
  var cc=$('#d9cCheck'); if(cc) cc.innerHTML=d9ConsCheckHTML(D9.code);

  var at=$('#d9accTitle'); if(at) at.textContent=(D9.accId?'[서식 27호] 사고보고서 수정':'[서식 27호] 사고보고서 작성');
  var as=$('#d9accSub'); if(as) as.textContent=(D9.accId||'새 보고서');
  var af=$('#d9accForm'); if(af) af.innerHTML=d9AccFormHTML(D9ACC||acc9Blank(D9.code));
  var ac=$('#d9accCount'); if(ac) ac.textContent=acc9List().length+'건';
  var al=$('#d9accList'); if(al) al.innerHTML=d9AccListHTML();
  var acb=$('#d9AccClose'); if(acb) acb.hidden=!D9.accId;
  if(D9.accId) D9.del='';

  d9MountSign();
}
/* 전자서명 패드 */
function d9MountSign(){
  var cv=$('#doc9sign');
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=null;
  try{
    cv.width=640; cv.height=240;
    ctx=cv.getContext('2d');
    if(ctx){
      ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,640,240);
      ctx.strokeStyle='#12233a'; ctx.lineWidth=3.2; ctx.lineCap='round'; ctx.lineJoin='round';
    }
  }catch(e){ ctx=null; }
  var form=D9.open;
  var url=((D9CONS&&D9CONS[form]&&D9CONS[form].sign)||'');
  if(ctx&&url){
    d9SignImage(url,function(im){ try{ ctx.drawImage(im,0,0,640,240); }catch(e){} });
  }
  if(!ctx||typeof cv.addEventListener!=='function') return false;
  var pos=function(ev){
    var r=null;
    try{ r=cv.getBoundingClientRect(); }catch(e){ r=null; }
    var w=(r&&r.width)||640, h=(r&&r.height)||240;
    var t=(ev.touches&&ev.touches[0])?ev.touches[0]:ev;
    return {x:(t.clientX-r.left)*(cv.width/w), y:(t.clientY-r.top)*(cv.height/h)};
  };
  var down=function(ev){
    D9.signing=true;
    try{ if(cv.setPointerCapture&&ev.pointerId!=null) cv.setPointerCapture(ev.pointerId); }catch(e){}
    try{
      var p=pos(ev);
      ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x+0.1,p.y+0.1); ctx.stroke();
    }catch(e){}
    if(ev.preventDefault) ev.preventDefault();
  };
  var move=function(ev){
    if(!D9.signing) return;
    try{ var p=pos(ev); ctx.lineTo(p.x,p.y); ctx.stroke(); }catch(e){}
    if(ev.preventDefault) ev.preventDefault();
  };
  var up=function(ev){
    if(!D9.signing) return;
    D9.signing=false;
    d9SignDone();
  };
  try{
    cv.addEventListener('pointerdown',down);
    cv.addEventListener('pointermove',move);
    cv.addEventListener('pointerup',up);
    cv.addEventListener('pointercancel',up);
    cv.addEventListener('pointerleave',up);
  }catch(e){ return false; }
  return true;
}
function d9SignImage(url,cb){
  if(!url) return false;
  var hit=D9IMG[url];
  if(hit&&hit.complete&&hit.width){ try{ cb(hit); }catch(e){} return true; }
  if(typeof Image==='undefined') return false;
  try{
    var im=new Image();
    D9IMG[url]=im;
    im.onload=function(){ try{ cb(im); }catch(e){} };
    im.src=url;
  }catch(e){ return false; }
  return true;
}
function d9SignDone(){
  var cv=$('#doc9sign'), form=D9.open;
  if(!cv||!form||!D9CONS) return false;
  var url='';
  try{
    var sm=document.createElement('canvas');
    if(sm&&typeof sm.getContext==='function'){
      sm.width=360; sm.height=135;
      var sctx=sm.getContext('2d');
      if(sctx){
        sctx.fillStyle='#ffffff'; sctx.fillRect(0,0,360,135);
        try{ sctx.drawImage(cv,0,0,360,135); }catch(e){}
        url=sm.toDataURL('image/png');
      }
    }
  }catch(e){ url=''; }
  if(!url){ try{ url=cv.toDataURL('image/png'); }catch(e2){ url=''; } }
  if(!url) return false;
  D9CONS[form].sign=url;
  D9CONS[form].signedAt=d9Today();
  d9WriteCons(D9.code,D9CONS);
  renderDoc9();
  toast('서명을 저장했습니다');
  return true;
}
function d9SignClear(){
  var form=D9.open;
  if(!form||!D9CONS) return false;
  D9CONS[form].sign='';
  D9CONS[form].signedAt='';
  d9WriteCons(D9.code,D9CONS);
  renderDoc9();
  toast('서명을 지웠습니다');
  return true;
}
/* 저장 */
function d9SaveIsp(){
  if(!D9ISP) return false;
  D9ISP.updated=d9Today();
  var ok=d9WriteIsp(D9.code,D9ISP);
  renderDoc9();
  toast(ok?('['+D9.code+'] 개인별지원계획서를 저장했습니다'):'저장하지 못했습니다');
  return ok;
}
function d9SaveCons(){
  var key=D9.open;
  if(!key||!D9CONS) return false;
  var ok=d9WriteCons(D9.code,D9CONS);
  if(key==='c38') d9pMergeFrom38();
  renderDoc9();
  toast(ok?'서식을 저장했습니다':'저장하지 못했습니다');
  return ok;
}
function d9SaveAcc(){
  if(!D9ACC) return false;
  var acc=D9ACC, err='';
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(acc.when||''))) err='발생 일시를 입력해 주세요.';
  else if(!trimS(acc.detail)) err='사고 경위를 적어 주세요.';
  if(err){ toast(err); return false; }
  var list=acc9List();
  if(D9.accId){
    var hit=false;
    list=list.map(function(a){
      if(a.id!==D9.accId) return a;
      hit=true;
      var n=acc9Norm(acc); n.id=D9.accId; n.createdAt=a.createdAt||d9Today();
      return n;
    });
    if(!hit){
      var nn=acc9Norm(acc); nn.id=D9.accId; list.push(nn);
    }
  }else{
    var row=acc9Norm(acc);
    row.id=acc9NextId(list);
    row.createdAt=d9Today();
    list.push(row);
    D9.accId=row.id;
  }
  var ok=acc9Save(list);
  D9.accId=''; D9ACC=acc9Blank(D9.code);
  renderDoc9();
  toast(ok?'사고보고서를 저장했습니다':'저장하지 못했습니다');
  return ok;
}
function d9AccEdit(id){
  var hit=null;
  acc9List().forEach(function(a){ if(a.id===id) hit=a; });
  if(!hit) return false;
  D9.del='';
  D9.accId=id;
  D9ACC=acc9Norm(hit);
  renderDoc9();
  return true;
}
function d9AccDel(id){
  var list=acc9List().filter(function(a){ return a.id!==id; });
  var ok=acc9Save(list);
  D9.del='';
  if(D9.accId===id){ D9.accId=''; D9ACC=acc9Blank(D9.code); }
  renderDoc9();
  toast(ok?'사고보고서를 지웠습니다':'지우지 못했습니다');
  return ok;
}

/* ── A4 캔버스 서류 ── */
function d9Person(code){
  var nm=mon7Name(code);
  return (code||'-')+(nm?(' · '+nm):'');
}
function d9NameOnly(code){ var nm=mon7Name(code); return nm||code||'-'; }
function d9GoalTable(ctx,x,y,w,goals,showResult){
  var noW=76, areaW=176, resW=showResult?150:0;
  var rest=w-noW-areaW-resW, tgtW=Math.round(rest*0.52), mtdW=rest-tgtW;
  var hh=56, cx=x;
  var heads=[{t:'번호',w:noW},{t:'영역',w:areaW},{t:'목표',w:tgtW},{t:'지원방법',w:mtdW}];
  if(showResult) heads.push({t:'평가결과',w:resW});
  heads.forEach(function(c){
    exRect(ctx,cx,y,c.w,hh,{fill:'#f1f0ea'});
    exText(ctx,c.t,cx+c.w/2,y+hh/2,20,{align:'center',bold:true});
    cx+=c.w;
  });
  var yy=y+hh, list=(goals||[]).slice(0,4);
  if(!list.length) list=[{},{}];
  list.forEach(function(g,i){
    var tl=mon7WrapLines(ctx,g.target||'',tgtW-28,19,6);
    var ml=mon7WrapLines(ctx,g.method||'',mtdW-28,19,6);
    var al=mon7WrapLines(ctx,g.area||'',areaW-24,19,3);
    var rows=Math.max(tl.length,ml.length,al.length,1);
    var rh=Math.max(112,rows*30+30);
    var x0=x;
    exRect(ctx,x0,yy,noW,rh,{});
    exText(ctx,String(i+1),x0+noW/2,yy+rh/2,20,{align:'center',mono:true});
    x0+=noW;
    exRect(ctx,x0,yy,areaW,rh,{});
    mon7DrawLines(ctx,al,x0+12,yy+26,28,19);
    x0+=areaW;
    exRect(ctx,x0,yy,tgtW,rh,{});
    mon7DrawLines(ctx,tl,x0+14,yy+26,30,19);
    x0+=tgtW;
    exRect(ctx,x0,yy,mtdW,rh,{});
    mon7DrawLines(ctx,ml,x0+14,yy+26,30,19);
    x0+=mtdW;
    if(showResult){
      exRect(ctx,x0,yy,resW,rh,{});
      exText(ctx,d9ResultLabel(g.result)||'-',x0+resW/2,yy+rh/2,20,{align:'center'});
    }
    yy+=rh;
  });
  return yy;
}
function d9SignLines(ctx,left,right,dateStr,topY){
  var W=1654,M=110,CW=W-M*2;
  var base=Math.max(1620,Math.min(2020,topY||2020));
  exText(ctx,dateStr||d8DateKo(d9Today()),W/2,base,24,{align:'center'});
  var bw=(CW-150)/2;
  [left,right].forEach(function(r,i){
    var bx=M+i*(bw+150), by=base+80;
    exText(ctx,r.role,bx,by,19,{color:'#333'});
    if(r.name) exText(ctx,r.name,bx+140,by,19,{});
    exHLine(ctx,bx+140,bx+bw,by+30,'#333',1.2);
    exText(ctx,'(서명 또는 인)',bx+140,by+58,15,{color:'#777'});
  });
}
function d9DrawSignBox(ctx,x,y,w,h,url,cap){
  exRect(ctx,x,y,w,h,{stroke:'#c9c6bb'});
  if(url){
    d9SignImage(url,function(im){
      try{
        var ir=(im.width||1)/(im.height||1), br=(w-20)/(h-20), sx=0, sy=0, sw=im.width, sh=im.height;
        if(ir>br){ sw=im.height*br; sx=(im.width-sw)/2; }
        else{ sh=im.width/br; sy=(im.height-sh)/2; }
        ctx.drawImage(im,sx,sy,sw,sh,x+10,y+10,w-20,h-20);
      }catch(e){}
    });
  }
  if(!url) exText(ctx,'(서명 없음)',x+w/2,y+(h-20)/2,18,{align:'center',color:'#999'});
  if(cap) exText(ctx,cap,x+w/2,y+h-14,15,{align:'center',color:'#666'});
  return true;
}
function d9ProfOf(code){ return d9ReadProf(code||D9.code)||profile9Blank(); }
function d9pDocRow(lw,CW,p){
  return [{t:'장애유형',w:lw,fill:'#f1f0ea',bold:true},{t:d9pTypeLabel(p.type)||'-',w:300,align:'left'},
          {t:'핵심 특성',w:lw,fill:'#f1f0ea',bold:true},{t:d9pTagsText(p)||'-',w:CW-lw*2-300,align:'left'}];
}
function d9pDocNote(ctx,M,y,CW,p){
  if(!p||!trimS(p.note)) return y;
  return d8Section(ctx,M,y+20,CW,'행동특성 및 지원 시 유의점',p.note,{minH:84,maxLines:3,size:18,lh:28});
}
function drawDoc9Plan(cv){
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=cv.getContext('2d'); if(!ctx) return false;
  var doc=D9ISP||isp9Blank();
  var prof=d9ProfOf(D9.code);
  var W=1654,H=2339,M=110,CW=W-M*2,lw=228;
  cv.width=W; cv.height=H;
  var y=d8DocBase(ctx,'개인별서비스지원계획서','[별첨 제4호] · 발달장애인 '+svcTitle(),'별첨 제4호');
  var rows=[
    [{t:'이용자',w:lw,fill:'#f1f0ea',bold:true},{t:d9Person(D9.code),w:300,align:'left'},
     {t:'서비스 유형',w:lw,fill:'#f1f0ea',bold:true},{t:d9SvcLabel(doc.svc),w:CW-lw*2-300,align:'left'}],
    [{t:'작성일',w:lw,fill:'#f1f0ea',bold:true},{t:d8DateK(doc.date),w:300,align:'left'},
     {t:'담당자',w:lw,fill:'#f1f0ea',bold:true},{t:(trimS(doc.worker)||provNameOf(D9.code)||'-'),w:CW-lw*2-300,align:'left'}],
    [{t:'기관',w:lw,fill:'#f1f0ea',bold:true},{t:'위밀리 동백점 특수지원센터',w:CW-lw,align:'left'}]
  ];
  if(d9YmdOk(doc.startDate)||d9YmdOk(doc.planDate)){
    rows.push([
      {t:'서비스 시작일',w:lw,fill:'#f1f0ea',bold:true},{t:d9YmdOk(doc.startDate)?d8DateK(doc.startDate):'-',w:300,align:'left'},
      {t:'계획수립일',w:lw,fill:'#f1f0ea',bold:true},{t:d8DateK(doc.planDate||doc.date),w:CW-lw*2-300,align:'left'}]
    );
  }
  if(d9YmdOk(doc.periodStart)||d9YmdOk(doc.periodEnd)){
    rows.push([{t:'적용기간',w:lw,fill:'#f1f0ea',bold:true},
      {t:(d9YmdOk(doc.periodStart)?d8DateK(doc.periodStart):'-')+' ~ '+(d9YmdOk(doc.periodEnd)?d8DateK(doc.periodEnd):'-'),w:CW-lw,align:'left'}]);
  }
  if(d9pSummary(prof)) rows.push(d9pDocRow(lw,CW,prof));
  y=exTable(ctx,M,y,CW,rows,66);
  y=d9pDocNote(ctx,M,y,CW,prof);
  y+=26;
  y=mon7SecTitle(ctx,M,y,'지원 목표와 방법');
  y=d9GoalTable(ctx,M,y+4,CW,doc.goals.filter(function(g){ return trimS(g.area)||trimS(g.target)||trimS(g.method); }),false);
  y+=30;
  y=d8Section(ctx,M,y,CW,'보호자 의견',doc.guardian||'-',{minH:150,maxLines:5});
  y+=26;
  y=d8Para(ctx,'위와 같이 개인별서비스지원계획을 수립하고, 지원 과정에서의 수행 변화를 관찰하여 평가서에 기록한다.',M,y+6,CW,19,3);
  d9SignLines(ctx,{role:'담당자',name:(trimS(doc.worker)||provNameOf(D9.code))},{role:'기관장',name:doc.chief},d8DateKo(doc.date||d9Today()),y+230);
  exText(ctx,'※ 본 계획서는 [별첨 제4호] 서식으로, 이용자·보호자와 함께 수립하고 기관에 비치합니다.',W/2,H-150,17,{align:'center',color:'#555'});
  return true;
}
function drawDoc9Eval(cv){
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=cv.getContext('2d'); if(!ctx) return false;
  var doc=D9ISP||isp9Blank();
  var prof=d9ProfOf(D9.code);
  var W=1654,H=2339,M=110,CW=W-M*2,lw=228;
  cv.width=W; cv.height=H;
  var y=d8DocBase(ctx,'서 비 스 평 가 서','[별첨 제5호] · 발달장애인 '+svcTitle(),'별첨 제5호');
  var rows=[
    [{t:'이용자',w:lw,fill:'#f1f0ea',bold:true},{t:d9Person(D9.code),w:300,align:'left'},
     {t:'서비스 유형',w:lw,fill:'#f1f0ea',bold:true},{t:d9SvcLabel(doc.svc),w:CW-lw*2-300,align:'left'}],
    [{t:'평가일',w:lw,fill:'#f1f0ea',bold:true},{t:d8DateK(doc.date),w:300,align:'left'},
     {t:'담당자',w:lw,fill:'#f1f0ea',bold:true},{t:(trimS(doc.worker)||provNameOf(D9.code)||'-'),w:CW-lw*2-300,align:'left'}],
    [{t:'기관',w:lw,fill:'#f1f0ea',bold:true},{t:'위밀리 동백점 특수지원센터',w:CW-lw,align:'left'}]
  ];
  var st5=isp9CycleStatus(D9.code,d9Today(),doc);
  var periodTxt=(d9YmdOk(st5.periodStart)?d8DateK(st5.periodStart):'-')+' ~ '+(d9YmdOk(st5.periodEnd)?d8DateK(st5.periodEnd):'-');
  var stageDone=(st5.evalStage==='final')?doc.finalDoneDate:doc.midDoneDate;
  if(d9YmdOk(doc.startDate)||d9YmdOk(doc.planDate)||d9YmdOk(doc.periodStart)||d9YmdOk(doc.periodEnd)){
    rows.push([
      {t:'서비스 시작일',w:lw,fill:'#f1f0ea',bold:true},{t:d9YmdOk(doc.startDate)?d8DateK(doc.startDate):'-',w:300,align:'left'},
      {t:'계획수립일',w:lw,fill:'#f1f0ea',bold:true},{t:d8DateK(doc.planDate||doc.date),w:CW-lw*2-300,align:'left'}]
    );
  }
  if(doc.evalStage||d9YmdOk(doc.startDate)||d9YmdOk(doc.periodStart)||d9YmdOk(doc.periodEnd)||d9YmdOk(doc.midDoneDate)||d9YmdOk(doc.finalDoneDate)){
    rows.push([
      {t:'평가 구분',w:lw,fill:'#f1f0ea',bold:true},
      {t:(st5.evalStage==='final'?'최종평가':'중간평가')+(d9YmdOk(stageDone)?(' · '+d8DateK(stageDone)+' 완료'):''),w:300,align:'left'},
      {t:'적용기간',w:lw,fill:'#f1f0ea',bold:true},{t:periodTxt,w:CW-lw*2-300,align:'left'}]
    );
  }
  if(d9pSummary(prof)) rows.push(d9pDocRow(lw,CW,prof));
  y=exTable(ctx,M,y,CW,rows,66);
  y=d9pDocNote(ctx,M,y,CW,prof);
  y+=26;
  y=mon7SecTitle(ctx,M,y,'목표별 평가');
  y=d9GoalTable(ctx,M,y+4,CW,doc.goals.filter(function(g){ return trimS(g.area)||trimS(g.target)||trimS(g.method); }),true);
  var evs=[];
  doc.goals.forEach(function(g,i){ if(trimS(g.eval)) evs.push((i+1)+'. '+(trimS(g.area)||'목표')+' — '+trimS(g.eval)); });
  if(evs.length){ y+=22; y=d8Section(ctx,M,y,CW,'목표별 관찰 근거(제공인력 한줄 평가)',evs.join('\n'),{minH:96,maxLines:4,size:17,lh:26}); }
  y+=28;
  y=d8Section(ctx,M,y,CW,'종합평가',doc.summary||'-',{minH:190,maxLines:7});
  y+=24;
  y=exTable(ctx,M,y,CW,[
    [{t:'계획 조정 여부',w:lw,fill:'#f1f0ea',bold:true},{t:d9AdjustLabel(doc.adjust),w:CW-lw,align:'left'}]
  ],58);
  y+=24;
  y=d8Section(ctx,M,y,CW,'보호자 의견',doc.guardian||'-',{minH:130,maxLines:4});
  d9SignLines(ctx,{role:'담당자',name:(trimS(doc.worker)||provNameOf(D9.code))},{role:'기관장',name:doc.chief},d8DateKo(doc.date||d9Today()),y+220);
  exText(ctx,'※ 본 평가서는 [별첨 제5호] 서식으로, 목표별 수행 결과와 계획 조정 사항을 함께 기록합니다.',W/2,H-150,17,{align:'center',color:'#555'});
  return true;
}
function drawDoc9Cons(cv,key){
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=cv.getContext('2d'); if(!ctx) return false;
  var cfg=D9CONS||consent9Blank(), f=cfg[key]||{}, def=d9ConsDef(key);
  if(!def) return false;
  var W=1654,H=2339,M=110,CW=W-M*2,lw=250,hw=(CW-lw*2)/2;
  cv.width=W; cv.height=H;
  var title=(key==='c14')?'이 용 계 약 서':((key==='c15')?'개인정보 수집·이용 동의서':((key==='c26')?'응 급 처 치 동 의 서':'이용자 정보제공서'));
  var y=d8DocBase(ctx,title,'[서식 '+def.no+'] · 발달장애인 '+svcTitle(),'서식 '+def.no);
  var dateStr=(trimS(f.signedAt)?d8DateKo(f.signedAt):d8DateKo(d9Today()));

  if(key==='c14'){
    y=exTable(ctx,M,y,CW,[
      [{t:'이용자',w:lw,fill:'#f1f0ea',bold:true},{t:d9Person(D9.code),w:hw,align:'left'},
       {t:'서비스 유형',w:lw,fill:'#f1f0ea',bold:true},{t:d9SvcLabel(f.svc),w:hw,align:'left'}],
      [{t:'계약 기간',w:lw,fill:'#f1f0ea',bold:true},{t:(f.from?d8DateK(f.from):'-')+' ~ '+(f.to?d8DateK(f.to):'-'),w:CW-lw,align:'left'}],
      [{t:'월 자부담금',w:lw,fill:'#f1f0ea',bold:true},{t:(trimS(f.selfPay)?(comma(Number(String(f.selfPay).replace(/[^0-9]/g,''))||0)+'원'):'-'),w:hw,align:'left'},
       {t:'작성일',w:lw,fill:'#f1f0ea',bold:true},{t:d8DateK(f.signedAt||d9Today()),w:hw,align:'left'}]
    ],66);
    y+=24;
    y=d8Para(ctx,'위밀리 동백점 특수지원센터(이하 "기관")와 이용자 '+d9NameOnly(D9.code)+'의 보호자는 발달장애인 '+svcTitle()+' 이용에 관하여 다음과 같이 계약한다.',M,y+6,CW,20,4);
    y+=26;
    y=d8Para(ctx,'제1조(서비스 내용) 기관은 이용자에게 '+svcTitle()+' '+d9SvcLabel(f.svc)+'을 제공하고, 활동계획에 따라 지역사회 활동과 프로그램을 지원한다.',M,y,CW,19,4);
    y+=20;
    y=d8Para(ctx,'제2조(이용 기간) 계약 기간은 '+(f.from?d8DateK(f.from):'-')+'부터 '+(f.to?d8DateK(f.to):'-')+'까지로 하며, 기간 만료 전 상호 합의로 갱신할 수 있다.',M,y,CW,19,4);
    y+=20;
    y=d8Para(ctx,'제3조(이용료) 서비스 이용료 중 이용자 부담금은 월 '+(trimS(f.selfPay)?(comma(Number(String(f.selfPay).replace(/[^0-9]/g,''))||0)+'원'):'없음')+'으로 하며, 관계 법령과 지급 기준에 따라 정산한다.',M,y,CW,19,4);
    y+=20;
    y=d8Section(ctx,M,y,CW,'제4조(특약사항)',f.special||'-',{minH:150,maxLines:5});
    y+=26;
    y=d8Para(ctx,'제5조(기타) 이 계약에 정하지 않은 사항은 관계 법령과 상호 협의에 따른다. 본 계약의 성립을 증명하기 위하여 계약서 2부를 작성하고 기관과 보호자가 각 1부씩 보관한다.',M,y,CW,19,5);
  }else if(key==='c15'){
    y=exTable(ctx,M,y,CW,[
      [{t:'이용자',w:lw,fill:'#f1f0ea',bold:true},{t:d9Person(D9.code),w:CW-lw,align:'left'}],
      [{t:'수집·이용 동의',w:lw,fill:'#f1f0ea',bold:true},{t:d9ChkMark(f.collect===true),w:CW-lw,align:'left'}],
      [{t:'제3자 제공 동의',w:lw,fill:'#f1f0ea',bold:true},{t:d9ChkMark(f.provide===true),w:CW-lw,align:'left'}],
      [{t:'고유식별정보 처리',w:lw,fill:'#f1f0ea',bold:true},{t:d9ChkMark(f.unique===true),w:CW-lw,align:'left'}],
      [{t:'동의일',w:lw,fill:'#f1f0ea',bold:true},{t:(trimS(f.date)?d8DateK(f.date):'-'),w:CW-lw,align:'left'}]
    ],66);
    y+=26;
    y=d8Para(ctx,'1. 수집·이용 목적 : '+svcTitle()+' 제공, 이용자 관리, 서비스 정산 및 사후관리',M,y,CW,19,3);
    y+=16;
    y=d8Para(ctx,'2. 수집 항목 : 성명, 생년월일, 장애 유형·정도, 보호자 연락처, 서비스 이용 기록',M,y,CW,19,3);
    y+=16;
    y=d8Para(ctx,'3. 보유 기간 : 서비스 이용 종료 후 5년 (관련 법령에 따른 보존 기간)',M,y,CW,19,3);
    y+=16;
    y=d8Para(ctx,'4. 동의 거부 권리 : 동의를 거부할 수 있으며, 필수 항목 동의를 거부하면 서비스 제공이 제한될 수 있습니다.',M,y,CW,19,4);
    y+=22;
    y=d8Section(ctx,M,y,CW,'제3자 제공',(f.provide?'기관은 서비스 정산과 사후관리를 위하여 지방자치단체 및 전자바우처 운영기관에 아래 정보를 제공합니다.\n제공 항목 : 이용자 성명, 서비스 이용 기록, 정산 내역':'제3자 제공에 동의하지 않았습니다. 서비스 정산에 필요한 최소 정보만 관계 법령에 따라 처리합니다.'),{minH:170,maxLines:6});
  }else if(key==='c26'){
    y=exTable(ctx,M,y,CW,[
      [{t:'이용자',w:lw,fill:'#f1f0ea',bold:true},{t:d9Person(D9.code),w:CW-lw,align:'left'}],
      [{t:'비상연락처',w:lw,fill:'#f1f0ea',bold:true},{t:[trimS(f.ename),trimS(f.etel)].filter(Boolean).join(' · ')||'-',w:CW-lw,align:'left'}],
      [{t:'응급이송 동의',w:lw,fill:'#f1f0ea',bold:true},{t:d9ChkMark(f.transfer===true),w:CW-lw,align:'left'}],
      [{t:'작성일',w:lw,fill:'#f1f0ea',bold:true},{t:d8DateK(f.signedAt||d9Today()),w:CW-lw,align:'left'}]
    ],66);
    y+=26;
    y=d8Section(ctx,M,y,CW,'특이사항·주의',f.note||'-',{minH:170,maxLines:6});
    y+=24;
    y=d8Para(ctx,'1. 기관은 서비스 제공 중 응급상황이 발생하면 즉시 응급처치를 실시하고 보호자에게 알린다.',M,y,CW,19,3);
    y+=16;
    y=d8Para(ctx,'2. 보호자와 연락이 되지 않거나 생명이 위험한 경우 119 구급대에 신고하여 이송하며, 이에 동의한다.',M,y,CW,19,3);
    y+=16;
    y=d8Para(ctx,'3. 이송 후에는 발생 경위와 조치 내용을 사고보고서([서식 제27호])로 작성하여 보호자에게 알린다.',M,y,CW,19,3);
  }else{
    y=exTable(ctx,M,y,CW,[
      [{t:'이용자',w:lw,fill:'#f1f0ea',bold:true},{t:d9Person(D9.code),w:hw,align:'left'},
       {t:'작성일',w:lw,fill:'#f1f0ea',bold:true},{t:d8DateK(f.signedAt||d9Today()),w:hw,align:'left'}]
    ],66);
    y+=26;
    y=d8Section(ctx,M,y,CW,'의사소통 방식',f.comm||'-',{minH:150,maxLines:5});
    y+=22;
    y=d8Section(ctx,M,y,CW,'선호하는 활동',f.prefer||'-',{minH:170,maxLines:5});
    y+=24;
    y=d8Section(ctx,M,y,CW,'지원 시 주의사항',f.caution||'-',{minH:210,maxLines:7});
    y+=24;
    y=d8Para(ctx,'위 내용은 이용자와 보호자가 제공한 정보로, 서비스 제공 시 참고하여 개별 지원에 활용합니다.',M,y,CW,19,3);
  }

  /* 서명 */
  var sy=Math.min(Math.max(y+70,760),1740);
  var sx=M, sw=520, sh=190;
  exText(ctx,'이용자(보호자) 서명',sx,sy-18,19,{color:'#333'});
  d9DrawSignBox(ctx,sx,sy,sw,sh,f.sign,'');
  exText(ctx,dateStr,sx+sw+80,sy+40,21,{});
  exText(ctx,'보호자 성명',sx+sw+80,sy+90,18,{color:'#555'});
  exHLine(ctx,sx+sw+80,sx+sw+430,sy+120,'#333',1.2);
  exText(ctx,'(서명 또는 인)',sx+sw+80,sy+146,14,{color:'#777'});
  exText(ctx,'※ 본 동의서는 [서식 '+def.no+'] 서식으로, 서명 후 기관에 비치하고 사본을 보호자에게 드립니다.',W/2,H-150,17,{align:'center',color:'#555'});
  return true;
}
function drawDoc9Acc(cv,id){
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=cv.getContext('2d'); if(!ctx) return false;
  var hit=null;
  acc9List().forEach(function(a){ if(a.id===id) hit=a; });
  if(!hit) return false;
  var W=1654,H=2339,M=110,CW=W-M*2,lw=250,hw=(CW-lw*2)/2;
  cv.width=W; cv.height=H;
  var y=d8DocBase(ctx,'사 고 보 고 서','[서식 제27호] · 발달장애인 '+svcTitle(),'서식 제27호');
  y=exTable(ctx,M,y,CW,[
    [{t:'보고번호',w:lw,fill:'#f1f0ea',bold:true},{t:hit.id,w:hw,align:'left',mono:true},
     {t:'발생 일시',w:lw,fill:'#f1f0ea',bold:true},{t:d9WhenKo(hit.when),w:hw,align:'left'}],
    [{t:'대상 이용자',w:lw,fill:'#f1f0ea',bold:true},{t:d9Person(hit.code)||'-',w:hw,align:'left'},
     {t:'사고 유형',w:lw,fill:'#f1f0ea',bold:true},{t:hit.type||'-',w:hw,align:'left'}],
    [{t:'발생 장소',w:lw,fill:'#f1f0ea',bold:true},{t:hit.place||'-',w:CW-lw,align:'left'}]
  ],70);
  y+=26;
  y=d8Section(ctx,M,y,CW,'사고 경위',hit.detail||'-',{minH:250,maxLines:9});
  y+=22;
  y=d8Section(ctx,M,y,CW,'응급조치 내역',hit.aid||'-',{minH:200,maxLines:7});
  y+=22;
  y=d8Section(ctx,M,y,CW,'보호자 통보 결과',hit.notify||'-',{minH:170,maxLines:6});
  y+=22;
  y=d8Section(ctx,M,y,CW,'재발방지 대책',hit.prevent||'-',{minH:190,maxLines:6});
  d9SignLines(ctx,{role:'작성자',name:hit.worker},{role:'기관장',name:hit.chief},d8DateKo(hit.createdAt||d9Today()),y+220);
  exText(ctx,'※ 사고보고서는 사고 발생 즉시 작성하여 기관에 비치하고, 보호자에게 통보한 내용을 함께 남깁니다.',W/2,H-150,17,{align:'center',color:'#555'});
  return true;
}
function doc9Title(kind,id){
  if(kind==='isp4') return '[별첨 제4호] 개인별서비스지원계획서';
  if(kind==='isp5') return '[별첨 제5호] 서비스 평가서';
  if(kind==='acc27') return '[서식 제27호] 사고보고서';
  var d=d9ConsDef(kind);
  return d?('[서식 '+d.no+'] '+d.name):'이용자서류';
}
function doc9FileName(kind,id){
  var base=(kind==='acc27')?('사고보고서_'+(id||'')):((kind==='isp4')?('개인별서비스지원계획서_'+D9.code):((kind==='isp5')?('서비스평가서_'+D9.code):('동의서_'+kind+'_'+D9.code)));
  return base;
}
function doc9Draw(cv,kind,id){
  if(kind==='isp4') return drawDoc9Plan(cv);
  if(kind==='isp5') return drawDoc9Eval(cv);
  if(kind==='acc27') return drawDoc9Acc(cv,id);
  if(kind==='c14'||kind==='c15'||kind==='c26'||kind==='c38') return drawDoc9Cons(cv,kind);
  return false;
}
function doc9OpenPrev(kind,id){
  D9.prev=kind; D9.prevId=id||'';
  if(!doc9Draw($('#doc9cv'),kind,id)){ toast('출력할 서류를 찾지 못했습니다'); return false; }
  var t=$('#doc9PrevTitle'); if(t) t.textContent=doc9Title(kind,id);
  var m=$('#doc9PrevModal'); if(m) m.hidden=false;
  try{ document.body.style.overflow='hidden'; }catch(e){}
  return true;
}
function doc9PrevClose(){
  var m=$('#doc9PrevModal'); if(m) m.hidden=true;
  D9.prev=''; D9.prevId='';
  try{ document.body.style.overflow=''; }catch(e){}
  return true;
}
function doc9SavePng(){
  var cv=$('#doc9cv');
  if(!cv||typeof cv.toDataURL!=='function') return false;
  var url='';
  try{ url=cv.toDataURL('image/png'); }catch(e){ return false; }
  if(!url) return false;
  try{
    var a=document.createElement('a');
    a.href=url; a.download=doc9FileName(D9.prev||'isp4',D9.prevId||'')+'.png'; a.rel='noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} },2000);
  }catch(e){ return false; }
  toast('서류 이미지를 저장했습니다');
  return true;
}
function doc9Print(){
  var area=$('#d9PrintArea'), cv=$('#doc9cv'), url='';
  try{ url=cv?cv.toDataURL('image/png'):''; }catch(e){ url=''; }
  if(!area||!url) return false;
  area.innerHTML='<img src="'+url+'" alt="이용자서류">';
  area.hidden=false;
  try{ document.body.classList.add('d9printing'); }catch(e){}
  try{ if(window.print) window.print(); }catch(e){}
  try{
    window.onafterprint=function(){
      area.hidden=true; area.innerHTML='';
      try{ document.body.classList.remove('d9printing'); }catch(e){}
      window.onafterprint=null;
    };
  }catch(e){}
  return true;
}

/* ── 입력·선택 ── */
function d9SetGoalField(id,val){
  var m=/^d9g([0-3])(Area|Target|Method|Result|Eval|Pick)$/.exec(String(id||''));
  if(!m) return false;
  var g=(D9ISP&&D9ISP.goals)?D9ISP.goals[parseInt(m[1],10)]:null;
  if(!g) return false;
  var k=m[2].toLowerCase();
  if(k==='result'){ g.result=(val==='done'||val==='partial'||val==='none')?val:''; }
  else if(k==='pick'){ if(trimS(val)) g.area=String(val); }
  else g[k]=String(val==null?'':val);
  return true;
}
function onDoc9Input(ev){
  var t=ev&&ev.target;
  if(!t||!t.id) return false;
  var id=String(t.id), v=String(t.value==null?'':t.value);
  if(d9SetGoalField(id,v)) return true;
  if(id==='d9pNote'){
    if(!D9PROF) D9PROF=profile9Blank();
    D9PROF.note=v;
    return true;
  }
  if(id==='d9IspDate'||id==='d9IspWorker'||id==='d9IspChief'||id==='d9IspSummary'||id==='d9IspGuardian'){
    if(!D9ISP) D9ISP=isp9Blank();
    var map={d9IspDate:'date',d9IspWorker:'worker',d9IspChief:'chief',d9IspSummary:'summary',d9IspGuardian:'guardian'};
    D9ISP[map[id]]=v;
    return true;
  }
  if(id==='d9IspStart'||id==='d9IspPlan'||id==='d9IspPStart'||id==='d9IspPEnd'||id==='d9IspMidDone'||id==='d9IspFinalDone'){
    if(!D9ISP) D9ISP=isp9Blank();
    var map2={d9IspStart:'startDate',d9IspPlan:'planDate',d9IspPStart:'periodStart',d9IspPEnd:'periodEnd',d9IspMidDone:'midDoneDate',d9IspFinalDone:'finalDoneDate'};
    D9ISP[map2[id]]=v;
    return true;
  }
  if(id==='d9IspStage'){
    if(!D9ISP) D9ISP=isp9Blank();
    D9ISP.evalStage=(v==='mid'||v==='final')?v:'';
    return true;
  }
  if(id==='d9IspSvc'||id==='d9IspAdjust'){
    if(!D9ISP) D9ISP=isp9Blank();
    if(id==='d9IspSvc') D9ISP.svc=(v==='ext'||v==='after')?v:'basic';
    else D9ISP.adjust=(v==='revise'||v==='new')?v:'keep';
    return true;
  }
  var c=/^d9c(14|15|26|38)(From|To|Svc|SelfPay|Special|Date|Ename|Etel|Note|Comm|Prefer|Caution)$/.exec(id);
  if(c){
    if(!D9CONS) D9CONS=consent9Blank();
    var key='c'+c[1], f=D9CONS[key], fld=c[2];
    if(!f) return false;
    if(fld==='Svc') f.svc=modeIsAfter()?'after':((v==='ext'||v==='after')?v:'basic');
    else f[fld.charAt(0).toLowerCase()+fld.slice(1)]=v;
    return true;
  }
  var a=/^d9a(When|Code|Place|Type|Detail|Aid|Notify|Prevent|Worker|Chief)$/.exec(id);
  if(a){
    if(!D9ACC) D9ACC=acc9Blank(D9.code);
    var fk=a[1].charAt(0).toLowerCase()+a[1].slice(1);
    if(fk==='when') D9ACC.when=v; else D9ACC[fk]=v;
    return true;
  }
  return false;
}
function onDoc9Change(ev){
  var t=ev&&ev.target;
  if(!t||!t.id) return false;
  var id=String(t.id), v=String(t.value==null?'':t.value);
  if(/^d9g[0-3]Result$/.test(id)){ if(d9SetGoalField(id,v)){ renderDoc9(); return true; } }
  if(/^d9g[0-3]Pick$/.test(id)){ if(d9SetGoalField(id,v)){ renderDoc9(); return true; } }
  if(id==='d9IspSvc'||id==='d9IspAdjust'||id==='d9IspStage'){ onDoc9Input(ev); renderDoc9(); return true; }
  if(/^d9Isp(Start|Plan|PStart|PEnd|MidDone|FinalDone)$/.test(id)){ if(onDoc9Input(ev)){ renderDoc9(); return true; } }
  if(/^d9c(14|15|26|38)/.test(id)){ if(onDoc9Input(ev)){ return true; } }
  if(/^d9a(When|Code|Place|Type)/.test(id)){ if(onDoc9Input(ev)){ renderDoc9(); return true; } }
  return false;
}
function onDoc9Click(ev){
  if(!ev||!ev.target||!ev.target.closest) return false;
  var el;
  el=ev.target.closest('[data-d9code]');
  if(el){
    var c=normCode(el.getAttribute('data-d9code'))||D9.code;
    if(c!==D9.code){ d9Load(c); renderDoc9(); }
    return true;
  }
  el=ev.target.closest('[data-d9sub]');
  if(el){
    var k=el.getAttribute('data-d9sub');
    D9.sub=(k==='consent'||k==='acc')?k:'isp';
    if(D9.sub==='acc'&&!D9ACC) D9ACC=acc9Blank(D9.code);
    renderDoc9();
    return true;
  }
  if(ev.target.closest('#d9IspSave')){ d9SaveIsp(); return true; }
  el=ev.target.closest('[data-d9cyctoday]');
  if(el){ d9CycleDone(el.getAttribute('data-d9cyctoday'),'today'); return true; }
  el=ev.target.closest('[data-d9cycclear]');
  if(el){ d9CycleDone(el.getAttribute('data-d9cycclear'),''); return true; }
  el=ev.target.closest('[data-d9ptype]');
  if(el){
    if(!D9PROF) D9PROF=profile9Blank();
    var tk=el.getAttribute('data-d9ptype');
    D9PROF.type=(D9PROF.type===tk)?'':tk;
    renderDoc9();
    return true;
  }
  el=ev.target.closest('[data-d9ptag]');
  if(el){
    if(!D9PROF) D9PROF=profile9Blank();
    var gk=el.getAttribute('data-d9ptag'), gi2=D9PROF.tags.indexOf(gk);
    if(gi2>=0) D9PROF.tags.splice(gi2,1); else D9PROF.tags.push(gk);
    renderDoc9();
    return true;
  }
  if(ev.target.closest('#d9pSave')){ d9SaveProf(); return true; }
  if(ev.target.closest('[data-d9pfrom38]')){ d9pFromC38(); return true; }
  if(ev.target.closest('[data-d9p2c38]')){ d9pToC38(); return true; }
  el=ev.target.closest('[data-d9aigoal]');
  if(el){ d9AiGoalFill(parseInt(el.getAttribute('data-d9aigoal'),10)||0); return true; }
  if(ev.target.closest('[data-d9aisum]')){ d9AiSummaryFill(); return true; }
  el=ev.target.closest('[data-d9goaladd]');
  if(el){
    if(D9ISP&&D9ISP.goals.length<4){
      D9ISP.goals.push({area:'',target:'',method:'',result:'',eval:''});
      renderDoc9();
    }
    return true;
  }
  el=ev.target.closest('[data-d9goaldel]');
  if(el){
    var gi=parseInt(el.getAttribute('data-d9goaldel'),10)||0;
    if(D9ISP&&D9ISP.goals[gi]){ D9ISP.goals.splice(gi,1); renderDoc9(); }
    return true;
  }
  el=ev.target.closest('[data-d9copen]');
  if(el){
    var ck=el.getAttribute('data-d9copen');
    D9.open=(D9.open===ck)?'':ck;
    renderDoc9();
    return true;
  }
  el=ev.target.closest('[data-d9ctog]');
  if(el){
    var q=String(el.getAttribute('data-d9ctog')||'').split('|');
    var key=q[0], fld=q[1];
    if(D9CONS&&D9CONS[key]&&(fld==='collect'||fld==='provide'||fld==='unique'||fld==='transfer')){
      D9CONS[key][fld]=!D9CONS[key][fld];
      renderDoc9();
    }
    return true;
  }
  if(ev.target.closest('#d9ConsSave')){ d9SaveCons(); return true; }
  if(ev.target.closest('[data-d9signclear]')){ d9SignClear(); return true; }
  if(ev.target.closest('#d9AccSave')){ d9SaveAcc(); return true; }
  if(ev.target.closest('#d9AccClose')){
    D9.accId=''; D9ACC=acc9Blank(D9.code); renderDoc9(); return true;
  }
  el=ev.target.closest('[data-d9acedit]');
  if(el){ d9AccEdit(el.getAttribute('data-d9acedit')); return true; }
  el=ev.target.closest('[data-d9acdel]');
  if(el){ D9.del=el.getAttribute('data-d9acdel'); renderDoc9(); return true; }
  el=ev.target.closest('[data-d9acdelok]');
  if(el){ d9AccDel(el.getAttribute('data-d9acdelok')); return true; }
  if(ev.target.closest('[data-d9acno]')){ D9.del=''; renderDoc9(); return true; }
  el=ev.target.closest('[data-d9doc]');
  if(el){
    var dq=String(el.getAttribute('data-d9doc')||'').split('|');
    doc9OpenPrev(dq[0],dq[1]||'');
    return true;
  }
  if(ev.target.closest('#doc9PrevClose')){ doc9PrevClose(); return true; }
  if(ev.target.closest('#doc9Png')){ doc9SavePng(); return true; }
  if(ev.target.closest('#doc9Print')){ doc9Print(); return true; }
  return false;
}

/* ── 7호 진단 9번: 이용자 계약·동의·지원계획 ──
   동의·계획서는 기존처럼 경고하고, 중간·최종평가는 주기(isp9CycleStatus)상
   실제 도래(D-30 이내)이나 기한을 지난 경우에만 경고한다. 아직 시기 전이면 조용하다. */
function mon7ChkDocs9(ym){
  var codes=getCodes(), items=[], red=0, yel=0, noCons=0, noIsp=0, noEval=0;
  var today=d9Today();
  codes.forEach(function(c){
    var cons=d9ConsCount(c), isp=d9IspState(c);
    if(!cons.done){
      red++; noCons++;
      items.push({code:c,date:'',txt:'신규동의 4종 미작성'});
    }else if(cons.done<4){
      var miss=[];
      D9_CDEFS.forEach(function(d){ if(!cons[d.k]) miss.push(d.no); });
      yel++;
      items.push({code:c,date:'',txt:'동의 미완료 — '+miss.join('·')});
    }
    if(!isp.plan){
      red++; noIsp++;
      items.push({code:c,date:'',txt:'개인별지원계획서 미작성'});
    }else if(!isp.evald){
      var cyc=isp9CycleStatus(c,today), pk=cyc.active?cyc.steps[cyc.active]:null;
      if(pk){
        noEval++;
        var nm=(pk.key==='final')?'최종평가':((pk.key==='mid')?'중간평가':'계획 수립');
        var when=(pk.state==='over')?'기한 경과':'시기';
        if(pk.state==='over') red++; else yel++;
        items.push({code:c,date:'',txt:'평가서 미완료 — '+nm+' '+when+' ('+pk.short+') · 목표 '+isp.goals+'개 평가결과 미입력'});
      }
    }
  });
  var level=red?'red':(yel?'yellow':(codes.length?'green':'yellow'));
  var head='등록 <b>'+codes.length+'</b>명 · 동의 미비 <b>'+noCons+'</b>명 · 계획 미비 <b>'+noIsp+'</b>명'+
    (noEval?(' · 평가 도래 <b>'+noEval+'</b>명'):'');
  return {no:9,key:'docs9',title:'이용자 계약·동의·지원계획',
    level:level,items:items,open:'docs9',openLabel:'📑 9호 이용자서류 열기',
    head:head,noCons:noCons,noIsp:noIsp,noEval:noEval};
}

/* ── 7호 진단 7·8번 ── */
function mon7ChkPartner(ym){
  var use=d8UseMap([ym]), list=d8UseList(use);
  var unreg=[], expired=[], soon=[], ok=0;
  list.forEach(function(u){
    var p=partner8ByName(u.name);
    if(!p){ unreg.push(u); return; }
    var st=partner8Status(p);
    if(st.key==='over'||st.key==='unsigned'||st.key==='none') expired.push({u:u,st:st});
    else if(st.key==='soon'||st.key==='nodate') soon.push({u:u,st:st});
    else ok++;
  });
  var items=[];
  unreg.forEach(function(u){
    items.push({code:'',date:'',txt:u.name+' — 미등록 (1호 '+u.plan+' · 2호 '+u.day+'건)'});
  });
  expired.forEach(function(x){
    items.push({code:'',date:'',txt:x.u.name+' — '+x.st.label});
  });
  soon.forEach(function(x){
    items.push({code:'',date:'',txt:x.u.name+' — '+x.st.label});
  });
  var level=(unreg.length||expired.length)?'red':(soon.length?'yellow':'green');
  var head='이 달 협력기관 <b>'+list.length+'</b>곳 · 미등록 <b>'+unreg.length+'</b> · 만료·미체결 <b>'+expired.length+'</b>';
  if(!list.length) head='이 달 쓰인 협력기관이 없습니다 — 1·2호에 (협) 표시가 있는지 확인해 주세요';
  return {no:7,key:'partner',title:'협력기관 협약·정보지',
    level:level,head:head,items:items,open:'docs8',
    unreg:unreg.length,expired:expired.length,soon:soon.length,total:list.length,used:list};
}
function mon7ChkDoc8(ym){
  var y=d8Year(ym), month=parseInt(String(ym).slice(5,7),10)||1;
  var safety=getSafety(y), items=[], red=0, yel=0;
  var halves=['H1','H2'], stat={};
  D8_EDU_KINDS.forEach(function(kd){
    stat[kd.k]={};
    halves.forEach(function(h){
      var s=d8EduHalf(safety,kd.k,h,month);
      stat[kd.k][h]=s;
      if(s.key==='over'){
        red++;
        items.push({code:'',date:'',txt:y+'년 '+d8HalfName(h)+' '+kd.label+' 미실시'});
      }else if(s.key==='wait'){
        yel++;
        items.push({code:'',date:'',txt:y+'년 '+d8HalfName(h)+' '+kd.label+' 미실시 — 기한 전'});
      }
    });
  });
  var staff=getStaff(), docs=getStaffDocs();
  if(!staff.length){ yel++; items.push({code:'',date:'',txt:'등록된 제공인력이 없습니다 — 8호 인력·보험에서 선생님을 등록해 주세요'}); }
  staff.forEach(function(s){
    var d=staffDocOf(docs,s.id), r=staffDocState(s,d), nm=s.name||s.id;
    red+=r.red; yel+=r.yellow;
    r.items.forEach(function(x){
      items.push({code:'',date:'',txt:nm+' — '+x.label});
    });
  });
  var level=red?'red':(yel?'yellow':'green');
  var h1=stat.safe.H1, h2=stat.safe.H2;
  function mk(s){ return s.key==='ok'?'실시':(s.key==='over'?'미실시':(s.key==='wait'?'예정':'해당 전')); }
  function cnt(k){ var n=0; halves.forEach(function(h){ if(stat[k][h].key==='ok') n++; }); return n; }
  var head=y+'년 안전교육 상반기 <b>'+mk(h1)+'</b> · 하반기 <b>'+mk(h2)+'</b>'+
    ' · 인권(이용자) <b>'+cnt('user')+'/2</b> · 인권(종사자) <b>'+cnt('staff')+'/2</b>'+
    ' · 인력 <b>'+staff.length+'</b>명 · 미비 <b>'+red+'</b>건';
  return {no:8,key:'staffdoc',title:'안전교육·인력 서류',
    level:level,open:'docs8',items:items,
    head:head, red:red,yellow:yel};
}

/* ── 6호 클릭 ── */
function onExpClick(ev){
  var el;
  el=ev.target.closest('[data-ucat]');
  if(el){ setCat(el.getAttribute('data-ucat')); return true; }
  el=ev.target.closest('[data-emode]');
  if(el){ if(state.cat==='center'){ var em=el.getAttribute('data-emode');
      if(!roleCanOpen(em)){ adminGate(em); return true; }
      state.mode=(em==='mon7'||em==='docs8'||em==='docs9'||em==='d10')?em:'exp6'; ssSet('mode',state.mode); ssSet('cmode',state.mode); renderMode(); } return true; }
  if(ev.target.closest('#expAdd')){ expNew(); return true; }
  if(ev.target.closest('#expFormClose')||ev.target.closest('#expFormCancel')){ closeExpForm(); return true; }
  if(ev.target.closest('#expFormSave')){ expSubmit(); return true; }
  if(ev.target.closest('#expItemAdd')){ expAddItem(); return true; }
  el=ev.target.closest('[data-exidel]');
  if(el){ expDelItem(parseInt(el.getAttribute('data-exidel'),10)||0); return true; }
  el=ev.target.closest('[data-eximgdel]');
  if(el){
    var kind=el.getAttribute('data-eximgkind')==='itemImgs'?'itemImgs':'receiptImgs';
    var ii=parseInt(el.getAttribute('data-eximgdel'),10)||0;
    if(EXPD && EXPD[kind]){ EXPD[kind].splice(ii,1); renderExpForm(); }
    return true;
  }
  el=ev.target.closest('[data-ecat]');
  if(el && EXPD){ EXPD.cat=(el.getAttribute('data-ecat')==='op')?'op':'prog'; renderExpForm(); return true; }
  el=ev.target.closest('[data-ebasis]');
  if(el){ expSetBasis(el.getAttribute('data-ebasis')); return true; }
  if(ev.target.closest('#expRateBtn')){ EXPUI.rateOpen=!EXPUI.rateOpen; renderCenter(); return true; }
  if(ev.target.closest('#expAggBtn')){ EXPUI.aggOpen=!EXPUI.aggOpen; renderCenter(); return true; }
  el=ev.target.closest('[data-exview]');
  if(el){ openExpPreview(el.getAttribute('data-exview')); return true; }
  el=ev.target.closest('[data-exedit]');
  if(el){ expEdit(el.getAttribute('data-exedit')); return true; }
  el=ev.target.closest('[data-exdel]');
  if(el){ expAskDel(el.getAttribute('data-exdel')); return true; }
  if(ev.target.closest('[data-exno]')){ EXPDEL=''; renderCenter(); return true; }
  el=ev.target.closest('[data-exok]');
  if(el){ expDel(el.getAttribute('data-exok')); return true; }
  el=ev.target.closest('[data-eppage]');
  if(el){ EXPUI.page=parseInt(el.getAttribute('data-eppage'),10)||1; expRenderPreview(); return true; }
  if(ev.target.closest('#expPrevClose')){ closeExpPreview(); return true; }
  if(ev.target.closest('#expPng')){ expSavePng(); return true; }
  if(ev.target.closest('#expPrint')){ expPrintNow(); return true; }
  return false;
}

/* ── 6호 입력·변경 ── */
var EXP_FIELD_IDS={expDate:'date',expPayDate:'payDate',expPayMethod:'payMethod',expVendor:'vendor',
  expTitle:'title',expNote:'note',expOrg:'org',expRoleStaff:'roles.staff',expRoleTeam:'roles.team',
  expRoleChief:'roles.chief',expInspectDate:'inspect.date',expInspector:'inspect.inspector',
  expResult:'inspect.result',expInspectNote:'inspect.note'};
function expInputTarget(t){
  if(!t) return null;
  var ei=(t.getAttribute?t.getAttribute('data-ei'):null);
  if(ei!==null && ei!==undefined && ei!==''){
    var f=(t.getAttribute('data-eif')||'');
    return {item:parseInt(ei,10)||0,field:f};
  }
  var id=String(t.id||''), m=/^expI(Name|Spec|Qty|Price)(\d+)$/.exec(id);
  if(m){
    var map={Name:'name',Spec:'spec',Qty:'qty',Price:'price'};
    return {item:parseInt(m[2],10),field:map[m[1]]};
  }
  return null;
}
function expHandleField(t){
  if(!EXPD||!t) return false;
  var it=expInputTarget(t);
  if(it){
    var row=EXPD.items[it.item];
    if(row && it.field){
      row[it.field]=(it.field==='qty'||it.field==='price')?expNum(t.value,0):String(t.value||'');
      expRefreshTotal();
    }
    return true;
  }
  var ef=(t.getAttribute?t.getAttribute('data-ef'):null)||EXP_FIELD_IDS[String(t.id||'')];
  if(!ef) return false;
  var val=String(t.value==null?'':t.value);
  expSetPath(EXPD,ef,val);
  if(ef==='inspect.date'||ef==='payDate'){ /* 날짜는 그대로 저장 */ }
  return true;
}
function onExpInput(ev){
  var t=ev.target;
  if(!t) return false;
  if(EXPD && (t.getAttribute&&t.getAttribute('data-ef') || /^expI/.test(String(t.id||'')) || EXP_FIELD_IDS[String(t.id||'')])){
    return expHandleField(t);
  }
  return false;
}
function onExpChange(ev){
  var t=ev.target;
  if(!t) return false;
  if(t.files){
    var eg=(t.getAttribute&&t.getAttribute('data-eg'))||'';
    if(eg==='receiptImgs'||eg==='itemImgs'){ expAddFiles(t.files,eg); return true; }
  }
  if(t.id==='expRateOne'||t.id==='expRateTwo'||t.id==='expRateThree'||t.id==='expRateFour'){
    expSetRate(t.id==='expRateOne'?'one':(t.id==='expRateTwo'?'two':(t.id==='expRateFour'?'four':'three')),t.value);
    return true;
  }
  if(t.id==='expManual'){ expSetManual(t.value); return true; }
  if(EXPD && (t.getAttribute&&t.getAttribute('data-ef') || EXP_FIELD_IDS[String(t.id||'')])) return expHandleField(t);
  return false;
}

/* ── 새 UX 요소 클릭 ── */
function onUxClick(ev){
  var el;
  el=ev.target.closest('[data-uc]');
  if(el){ stepUser(parseInt(el.getAttribute('data-uc'),10)||1); return true; }
  el=ev.target.closest('[data-foldtoggle]');
  if(el){ toggleFold(el.getAttribute('data-foldtoggle')); return true; }
  if(ev.target.closest('#bulkOpen')){ openBulk(); return true; }
  if(ev.target.closest('#bulkClose')){ closeBulk(); return true; }
  if(ev.target.closest('#bulkAll')){ bulkAll(); return true; }
  if(ev.target.closest('#bulkSave')){ bulkSave(); return true; }
  el=ev.target.closest('[data-bkday]');
  if(el){
    var dd=parseInt(el.getAttribute('data-bkday'),10)||0;
    var dt=parseYMD(BULK.date); dt.setDate(dt.getDate()+dd);
    BULK.date=ymdOf(dt);
    buildBulkRows(); renderBulk();
    return true;
  }
  el=ev.target.closest('[data-bkscope]');
  if(el){
    BULK.scope=(el.getAttribute('data-bkscope')==='all')?'all':'group';
    buildBulkRows(); renderBulk();
    return true;
  }
  el=ev.target.closest('[data-bkst]');
  if(el){ bulkSet(parseInt(el.getAttribute('data-bki'),10),'st',el.getAttribute('data-bkst')); return true; }
  el=ev.target.closest('[data-bktr]');
  if(el){ bulkSet(parseInt(el.getAttribute('data-bki'),10),'tr',el.getAttribute('data-bktr')); return true; }
  if(ev.target.closest('#ovBtn')){ openOv(); return true; }
  if(ev.target.closest('#ovClose')||ev.target.closest('#ovDone')){ closeOv(); return true; }
  el=ev.target.closest('[data-ovcode]');
  if(el){ ovPick(el.getAttribute('data-ovcode')); return true; }
  if(ev.target.closest('#applyPlanBar')){ applyPlanNow(); return true; }
  if(ev.target.closest('[data-goplan]')){ setMode('plan'); return true; }
  if(ev.target.closest('[data-golog]')){ setMode('log'); return true; }
  if(ev.target.closest('[data-gotr]')){ setMode('tr'); return true; }
  return false;
}

/* ══════════ ⚙️ 센터 초기 설정 — 운영정보 + 이용자 시작일 → 맞춤 준비서류 ══════════
   신규 센터가 처음 열었을 때 "지금 무엇을 준비해야 하는지"를 바로 뽑아 주는 화면이다.
   저장 키
     wemily.v1.centercfg   = {name, opType:'existing'|'new', openDate, updated}
     wemily.v1.mon7cfg     = {area}             ← 전용면적은 7호 정원 계산과 같은 값(한 곳에만 저장)
     wemily.v1.isp9.{코드}  = {…, startDate}     ← 이용자 시작일은 9호와 양방향으로 함께 쓴다
   화면을 열기만 해서는 아무것도 저장하지 않는다(배너를 닫은 기억만 sessionStorage). */
var CC_KEY=STORE+'centercfg';
var CC_NAME_DEFAULT='위밀리 동백점';
var CC_OPTS=[{k:'existing',label:'기존 운영 중'},{k:'new',label:'신규 개원'}];
var CC_DAYS=14;   /* 신규: 서비스 시작일 14일 이내 */
var CC={open:false,fd:null};

function ccBlank(){ return {name:'',opType:'existing',openDate:'',updated:''}; }
function ccRead(){
  var o=ccBlank(), raw=lsGet(CC_KEY);
  if(raw){
    try{
      var p=JSON.parse(raw);
      if(p&&typeof p==='object'){
        o.name=trimS(p.name);
        if(p.opType==='new') o.opType='new';
        if(/^\d{4}-\d{2}-\d{2}$/.test(String(p.openDate||''))) o.openDate=String(p.openDate);
        o.updated=String(p.updated||'');
      }
    }catch(e){}
  }
  return o;
}
function ccWrite(p){
  p=p||{};
  return lsSet(CC_KEY,JSON.stringify({
    name:trimS(p.name),opType:(p.opType==='new'?'new':'existing'),
    openDate:String(p.openDate||''),updated:String(p.updated||'')
  }));
}
/* 전용면적 — 7호(mon7cfg.area)와 같은 값을 읽고 쓴다 */
function ccAreaRead(){ return mon7ReadCfg().area||0; }
function ccAreaValue(v){
  return Math.max(0,Math.round((parseFloat(String(v==null?'':v).replace(/[^0-9.]/g,''))||0)*100)/100);
}
function ccAreaWrite(v){ return mon7WriteCfg({area:ccAreaValue(v)}); }
/* 이용자 서비스 시작일 — 9호 개인별지원계획서의 startDate 하나만 고친다 */
function ccStartOf(code){
  var raw=lsGet(isp9Key(code));
  if(!raw) return '';
  try{
    var o=JSON.parse(raw);
    if(o&&typeof o==='object'){
      var v=String(o.startDate||'');
      return /^\d{4}-\d{2}-\d{2}$/.test(v)?v:'';
    }
  }catch(e){}
  return '';
}

/* ── 완전 초기 상태인가 (배너는 이때만) ── */
function ccHasData(){
  try{
    if(typeof localStorage.length==='number'&&typeof localStorage.key==='function'){
      for(var i=0;i<localStorage.length;i++){
        var k=localStorage.key(i)||'';
        if(isAppKey(k)) return true;   /* 방과후 모드에서도 센터가 이미 설정된 것으로 본다 */
      }
      return false;
    }
  }catch(e){}
  /* key()를 쓸 수 없는 곳: 대표 키를 직접 확인한다 */
  if(lsGet(GROUP_KEY)||lsGet(STORE+'codes')||lsGet(CC_KEY)) return true;
  var ms=[state.ym,state.pym];
  for(var j=0;j<ms.length;j++){
    if(lsGet(STORE+'plan2.'+ms[j])) return true;
    var gs=getGroups();
    for(var g=0;g<gs.length;g++){ if(lsGet(STORE+'plan2.'+ms[j]+'.'+gs[g].id)) return true; }
    var cs=getCodes();
    for(var c=0;c<cs.length;c++){ if(lsGet(STORE+'svc.'+cs[c]+'.'+ms[j])) return true; }
  }
  return false;
}
function ccOnboard(){
  var el=$('#ccOnb'); if(!el) return false;
  if(ADMIN_PIN_ENABLED&&PROLE!=='boss'){ el.hidden=true; return false; }   /* 웹앱: 제공인력에게는 안내를 두지 않는다 */
  var show=(ssGet('ccOnbHide')!=='1' && !ccHasData());
  el.hidden=!show;
  return show;
}
function ccOnbHide(){
  ssSet('ccOnbHide','1');
  var el=$('#ccOnb'); if(el) el.hidden=true;
  return true;
}

/* ── 맞춤 준비서류 진단 (읽기 전용) ── */
function ccDiag(){
  var today=d9Today(), ym=today.slice(0,7), y=today.slice(0,4);
  var month=parseInt(today.slice(5,7),10)||1;
  var codes=getCodes(), fresh=[], mid=[], fin=[], common=[];
  codes.forEach(function(c){
    var doc=d9ReadIsp(c), start=(doc&&doc.startDate)||'';
    var cons=d9ConsCount(c), isp=d9IspState(c);
    var d=start?d9DayDiff(start,today):null;
    if(d!==null&&Math.abs(d)<=CC_DAYS){
      fresh.push({code:c,start:start,day:d,cons:cons,isp:isp,need:(4-cons.done)+(isp.plan?0:1)});
    }
    var st=isp9CycleStatus(c,today,doc||undefined);
    if(!isp.plan) return;   /* 계획서가 없으면 아래 '센터 공통'에서 한 번만 짚어 준다 */
    if(st.active==='final') fin.push({code:c,step:st.steps.final,isp:isp});
    else if(st.active==='mid') mid.push({code:c,step:st.steps.mid,isp:isp});
  });
  /* 센터 공통 — 협력기관 */
  var use=d8UseList(d8UseMap([ym])), unreg=[], badP=[];
  use.forEach(function(u){
    var p=partner8ByName(u.name);
    if(!p){ unreg.push(u.name); return; }
    var s=partner8Status(p);
    if(s.key==='over'||s.key==='unsigned'||s.key==='none') badP.push(u.name);
  });
  if(unreg.length||badP.length){
    var pd=[];
    if(unreg.length) pd.push('미등록 '+unreg.length+'곳 ('+unreg.slice(0,3).join(', ')+(unreg.length>3?' 외':'')+')');
    if(badP.length) pd.push('만료·미체결 '+badP.length+'곳');
    common.push({key:'partner',label:'협력기관 정보지·협약서 (22·23호)',level:'red',
      detail:pd.join(' · '),go:'docs8|partner',goLabel:'🤝 8호 협력기관'});
  }else if(!use.length){
    common.push({key:'partner',label:'협력기관 정보지·협약서 (22·23호)',level:'yellow',
      detail:'이 달 1·2호에 쓰인 협력기관이 없습니다 — 활동 분류 (협) 표시를 확인해 주세요',
      go:'docs8|partner',goLabel:'🤝 8호 협력기관'});
  }
  /* 센터 공통 — 안전·인권교육 */
  var safety=getSafety(y);
  D8_EDU_KINDS.forEach(function(kd){
    var miss=[], red=0;
    ['H1','H2'].forEach(function(half){
      var s=d8EduHalf(safety,kd.k,half,month);
      if(s.key==='ok') return;
      if(s.key==='over'){ red++; miss.push(d8HalfName(half)+' 미실시'); }
      else if(s.key==='wait') miss.push(d8HalfName(half)+' 예정');
    });
    if(!miss.length) return;
    common.push({key:'edu_'+kd.k,label:kd.badge+' '+kd.label+' (연 2회)',level:red?'red':'yellow',
      detail:y+'년 '+miss.join(' · '),go:'docs8|safety',goLabel:'🖨️ 8호 안전·인권교육'});
  });
  /* 센터 공통 — 인력 서류·보험 */
  var staff=getStaff(), docs=getStaffDocs(), sRed=0, sYel=0;
  staff.forEach(function(s){
    var r=staffDocState(s,staffDocOf(docs,s.id));
    sRed+=r.red; sYel+=r.yellow;
  });
  if(!staff.length){
    common.push({key:'staff',label:'제공인력 서약서·보험 (29호)',level:'red',
      detail:'등록된 제공인력이 없습니다 — 8호 인력·보험에서 선생님을 등록해 주세요',
      go:'docs8|staff',goLabel:'👩‍🏫 8호 인력·보험'});
  }else if(sRed||sYel){
    common.push({key:'staff',label:'제공인력 서약서·보험 (29호)',level:sRed?'red':'yellow',
      detail:'인력 '+staff.length+'명 · 미비 '+sRed+'건 · 확인 '+sYel+'건',
      go:'docs8|staff',goLabel:'👩‍🏫 8호 인력·보험'});
  }
  /* 센터 공통 — 지원계획서 (신규로 이미 잡힌 사람은 빼고) */
  var inFresh={};
  fresh.forEach(function(u){ inFresh[u.code]=1; });
  var noPlan=[];
  codes.forEach(function(c){ if(!inFresh[c]&&!d9IspState(c).plan) noPlan.push(c); });
  if(noPlan.length){
    common.push({key:'plan',label:'개인별지원계획서 (별첨 4호)',level:'red',
      detail:'미작성 '+noPlan.length+'명 · '+noPlan.slice(0,4).join(', ')+(noPlan.length>4?' 외':''),
      go:'docs9|isp|'+noPlan[0],goLabel:'📄 9호 지원계획'});
  }
  return {today:today,ym:ym,year:y,codes:codes,cfg:ccRead(),fresh:fresh,mid:mid,fin:fin,common:common};
}
function ccEvalTxt(u){
  var st=u.step;
  var over=(st.state==='over');
  return (over?'기한 경과 ':'기한 ')+d8DateK(st.due)+' ('+st.short+') · 평가결과 미입력';
}
function ccDiagHTML(dg){
  dg=dg||ccDiag();
  var nEval=dg.mid.length+dg.fin.length, cRed=0;
  dg.common.forEach(function(c){ if(c.level==='red') cRed++; });
  var h='<div class="ccdh"><b>📋 우리 센터 지금 준비할 서류</b><em>'+esc(dg.today)+' 기준';
  var cfg=dg.cfg||ccRead();
  if(cfg.opType==='new'&&cfg.openDate){
    var od=d9DayDiff(dg.today,cfg.openDate);
    if(od!==null) h+=' · 개원 '+(od===0?'D-day':(od>0?('D-'+od):('D+'+(-od))));
  }
  h+='</em></div>';
  h+='<div class="ccsum">';
  h+='<span'+(dg.fresh.length?' class="y"':'')+'>신규 '+dg.fresh.length+'</span>';
  h+='<span'+(nEval?' class="y"':'')+'>평가 도래 '+nEval+'</span>';
  h+='<span'+(cRed?' class="r"':'')+'>센터 공통 '+dg.common.length+'</span>';
  h+='</div>';
  if(!dg.fresh.length&&!nEval&&!dg.common.length){
    return h+'<div class="d8empty"><b>지금 챙길 서류가 없습니다</b>계약·동의·지원계획·평가와 센터 비치서류가 모두 갖춰져 있습니다.</div>';
  }
  if(dg.fresh.length){
    h+='<div class="ccgrp"><h4>🆕 신규 — 시작일 14일 이내 (계약·동의 4종 + 개인별지원계획서)</h4>';
    dg.fresh.forEach(function(u){
      var d=(u.day===0)?'오늘 시작':((u.day>0)?('시작 '+u.day+'일 차'):('시작 D-'+(-u.day)));
      var det=d8DateK(u.start)+' · '+d+' · 동의 '+u.cons.done+'/4'+(u.isp.plan?' · 계획 ✓':' · 계획 미작성');
      h+='<article class="ccr '+(u.need?'yell':'')+'"><div class="ch"><b>'+esc(u.code)+'</b><em>신규</em></div>';
      h+='<div class="cd">'+esc(det)+'</div><div class="ca">';
      h+='<button data-ccgo="docs9|consent|'+esc(u.code)+'">✍️ 계약·동의 4종</button>';
      h+='<button data-ccgo="docs9|isp|'+esc(u.code)+'">📄 지원계획서 4호</button>';
      h+='</div></article>';
    });
    h+='</div>';
  }else{
    h+='<div class="ccgrp"><h4>🆕 신규 — 시작일 14일 이내 (계약·동의 4종 + 개인별지원계획서)</h4>';
    h+='<p class="d8fine">이용자 서비스 시작일을 넣으면 그 이용자가 지금 준비할 계약·동의 4종과 지원계획서가 여기에 나옵니다.</p></div>';
  }
  if(nEval){
    h+='<div class="ccgrp"><h4>📅 평가 도래 — 기한 30일 전부터 (별첨 5호)</h4>';
    dg.mid.concat(dg.fin).forEach(function(u){
      var isFinal=(u.step.key==='final');
      h+='<article class="ccr '+(u.step.state==='over'?'red':'yell')+'"><div class="ch"><b>'+esc(u.code)+'</b><em>'+(isFinal?'최종평가':'중간평가')+'</em></div>';
      h+='<div class="cd">'+esc(ccEvalTxt(u))+'</div><div class="ca">';
      h+='<button data-ccgo="docs9|isp|'+esc(u.code)+'">📄 '+(isFinal?'최종평가':'중간평가')+' 5호</button>';
      h+='</div></article>';
    });
    h+='</div>';
  }
  if(dg.common.length){
    h+='<div class="ccgrp"><h4>🏢 센터 공통 — 빠진 비치서류</h4>';
    dg.common.forEach(function(c){
      h+='<article class="ccr '+(c.level==='red'?'red':(c.level==='yellow'?'yell':''))+'" data-cckey="'+esc(c.key)+'">';
      h+='<div class="ch"><b>'+esc(c.label)+'</b><em>센터</em></div>';
      h+='<div class="cd">'+esc(c.detail)+'</div><div class="ca"><button data-ccgo="'+esc(c.go)+'">'+esc(c.goLabel)+'</button></div></article>';
    });
    h+='</div>';
  }
  return h;
}

/* ── 센터 설정 화면 ── */
function ccFormData(){
  var cfg=ccRead(), area=ccAreaRead(), starts={};
  getCodes().forEach(function(c){ starts[c]=ccStartOf(c); });
  return {name:cfg.name||CC_NAME_DEFAULT,opType:cfg.opType,openDate:cfg.openDate,
    area:(area?String(area):''),starts:starts,newCode:'',newDate:'',newVtype:'',newSvc:(modeIsAfter()?'after':'basic'),
    newGroup:((getGroups()[0]||{}).id||'A')};
}
function ccGroupOpts(sel){
  return getGroups().map(function(g){
    return '<option value="'+esc(g.id)+'"'+(sel===g.id?' selected':'')+'>'+esc(g.name)+'</option>';
  }).join('');
}
/* 1호에서 옮긴 편집 패널(그룹 관리·요일별 고정 틀)은 ccBody를 다시 그릴 때마다 사라지므로,
   그리기 전에 숨김 보관함(#pCfgStash)으로 되돌리고 그린 뒤 다시 붙인다.
   저장 키·데이터 구조는 그대로라 기존 값은 손실되지 않는다. */
function ccPlanEditors(unmount){
  var st=document.getElementById('pCfgStash');
  var gf=document.getElementById('pGroupFold'), ff=document.getElementById('pFixedFold');
  if(unmount||!(typeof CC!=='undefined'&&CC&&CC.open)){
    if(st){
      if(gf&&gf.parentNode!==st) st.appendChild(gf);
      if(ff&&ff.parentNode!==st) st.appendChild(ff);
    }
    return false;
  }
  var gh=document.getElementById('ccGroupHost'), fh=document.getElementById('ccFixedHost');
  if(gh&&gf&&gf.parentNode!==gh) gh.appendChild(gf);
  if(fh&&ff&&ff.parentNode!==fh) fh.appendChild(ff);
  if(typeof renderPGroupsPanel==='function') renderPGroupsPanel();
  if(typeof renderPFixed==='function') renderPFixed();
  /* 설정 안에서는 두 패널을 펼친 채로 보여 준다(접힌 채면 편집할 수 없다) */
  if(typeof applyFold==='function'){ applyFold('gmanage'); applyFold('fixed'); }
  return true;
}
function renderCC(){
  var b=$('#ccBody');
  if(!b||!CC.fd) return;
  ccPlanEditors(true);
  var f=CC.fd, h='';
  h+='<div class="xfb">';
  h+='<section class="xsec"><h3>센터 정보</h3><div class="xgrid">';
  h+=d8Fld('센터명','ccName',f.name,{placeholder:'예: 위밀리 동백점',maxlength:'30',full:true});
  h+='<label class="xf full">운영 형태<div class="d8tog">'+CC_OPTS.map(function(o){
    return '<button type="button" data-cctype="'+o.k+'" class="'+(f.opType===o.k?'on':'')+'">'+esc(o.label)+'</button>';
  }).join('')+'</div></label>';
  h+=d8Fld('개원일·운영 시작일','ccOpenDate',f.openDate,{type:'date'});
  h+=d8Fld('전용면적(㎡)','ccArea',f.area,{inputmode:'decimal',placeholder:'예: 66.1'});
  h+='</div><p class="d8fine">전용면적은 7호 정원 계산과 같은 값입니다 — 한 곳만 고치면 함께 바뀝니다.</p></section>';
  h+='<section class="xsec"><h3>이용자 서비스 시작일</h3><div class="ccstarts">';
  var codes=getCodes();
  codes.forEach(function(c){
    var g=groupOfCode(c);
    h+='<div class="ccsr"><b>'+esc(c)+'</b><span>'+esc(g?g.name:'미배정')+'</span>';
    h+='<button type="button" class="ccdrop" data-ccrel="'+esc(c)+'" aria-label="'+esc(c)+' 이용자 해제">해제</button>';
    h+='<input id="ccstart-'+esc(c)+'" type="date" value="'+esc(f.starts[c]||'')+'" aria-label="'+esc(c)+' 서비스 시작일">';
    h+='<div class="ccmeta">'+provPickHTML(c,'cc')+vtypeSelectHTML(c,'cc')+'</div>';
    h+=usvcRowHTML(c)+'</div>';
  });
  if(!codes.length) h+='<div class="d8empty"><b>등록된 이용자가 없습니다</b>아래에서 코드와 시작일을 넣어 바로 추가할 수 있습니다.</div>';
  h+='</div>';
  /* 그룹 관리 패널과 같은 안내·되돌리기 — 실수로 해제해도 여기서 한 번 되돌릴 수 있다 */
  if(lastReleased && codes.indexOf(lastReleased.code)<0){
    h+='<div class="gundo ccundo"><span><b>'+esc(lastReleased.code)+'</b> 해제됨 · 지난 기록은 그대로 남아 있습니다</span>'+
       '<button type="button" data-ccrestore="'+esc(lastReleased.code)+'">되돌리기</button></div>';
  }
  h+='<div class="ccnew">';
  h+='<input id="ccNewCode" maxlength="10" placeholder="새 이용자 코드" aria-label="새 이용자 코드">';
  h+='<input id="ccNewDate" type="date" value="'+esc(f.newDate||'')+'" aria-label="새 이용자 시작일">';
  h+='<select id="ccNewGroup" aria-label="새 이용자 그룹">'+ccGroupOpts(f.newGroup)+'</select>';
  h+='<select id="ccNewVtype" aria-label="새 이용자 바우처 유형">'+vtypeOptions(f.newVtype)+'</select>';
  h+='<select id="ccNewSvc" style="grid-column:1/-1" aria-label="새 이용자 서비스 유형">'+usvcOptions(f.newSvc||usvcShown(''))+'</select>';
  h+='<button type="button" id="ccAddUser">＋ 이용자 추가</button>';
  h+='</div>';
  h+='<p class="d8fine">시작일은 9호 개인별지원계획서의 서비스 시작일과 같은 값입니다. 계획 수립은 시작일+14일, 중간평가는 시작일+180일로 계산합니다.</p>';
  h+='<p class="d8fine">서비스 유형은 1호 활동계획·2호 활동일지의 서비스 유형(기본형 132h·확장형 176h·방과후 66h)과 목표 시간 검산, 3~10호 계산에 함께 쓰입니다. 방과후로 지정하면 <b>🎒 방과후활동 명단</b>에도 같은 그룹으로 등록되고, 지난 기록은 그대로 남습니다.</p>';
  h+='</section>';
  /* ── 제공인력 명단 · 담당 이용자 배정(최대 3명) ── */
  var provs=getProviders();
  h+='<section class="xsec" id="provSec"><h3>제공인력 · 담당 이용자</h3>';
  h+='<p class="d8fine">제공인력 한 명당 담당 이용자는 최대 <b>'+PROV_MAX+'명</b>까지 배정합니다. 배정은 제공인력 모드에서 본인 담당 이용자만 보는 데 쓰고, 2호 활동일지·서식의 서비스제공인력란은 그날 직접 적은 값만 출력합니다.</p>';
  h+='<div class="provlist">';
  if(!provs.length) h+='<div class="d8empty"><b>등록된 제공인력이 없습니다</b>아래 ＋ 제공인력 추가로 이름을 넣으면 담당 이용자를 배정할 수 있습니다.</div>';
  provs.forEach(function(p){
    var us=provUsers(p);
    h+='<div class="provcard">';
    h+='<div class="pc-h"><input class="pnm" data-provname="'+esc(p.id)+'" value="'+esc(p.name)+'" maxlength="12" placeholder="제공인력 이름" aria-label="제공인력 이름">'+
      '<span class="pc-cnt'+(us.length>=PROV_MAX?' full':'')+'">'+us.length+'/'+PROV_MAX+'명</span>'+
      '<button type="button" class="pdel" data-provdel="'+esc(p.id)+'">'+(provDelAsk===p.id?'정말 삭제':'삭제')+'</button></div>';
    h+='<input class="pmemo" data-provsmemo="'+esc(p.id)+'" value="'+esc(p.memo||'')+'" maxlength="40" placeholder="메모 (예: 수영 · 오전 담당)" aria-label="'+esc(p.name||p.id)+' 메모">';
    h+='<div class="pc-us">';
    if(us.length){
      us.forEach(function(c){
        h+='<button type="button" class="pc-u" data-provunassign="'+esc(p.id)+'|'+esc(c)+'" aria-label="'+esc(c)+' 배정 해제">'+
          esc(c)+vtypeTag(c)+'<i>✕</i></button>';
      });
    }else h+='<span class="gempty">배정된 이용자 없음</span>';
    h+='</div>';
    var opts='', nfree=0;
    getCodes().forEach(function(c){
      var cur=provOfCode(c);
      if(cur&&cur.id===p.id) return;
      nfree++;
      opts+='<option value="'+esc(c)+'">'+esc(c)+(cur?(' · '+esc(cur.name||cur.id)):' · 미배정')+'</option>';
    });
    h+='<div class="pc-add">'+(nfree
      ?('<select id="provasg-'+esc(p.id)+'" aria-label="'+esc(p.name||p.id)+'에 배정할 이용자">'+opts+'</select>'+
        '<button type="button" data-provassign="'+esc(p.id)+'">＋ 배정</button>')
      :'<span class="gempty">배정할 이용자가 없습니다</span>')+'</div>';
    h+='</div>';
  });
  h+='<button type="button" class="provaddbtn" id="provAdd">＋ 제공인력 추가</button>';
  h+='</div></section>';
  /* ── 1호에서 옮겨 온 편집 패널: 그룹 관리 · 요일별 고정 틀 ── */
  h+='<section class="xsec" id="ccGroupSec"><h3>그룹 관리</h3>'+
     '<div class="cccfgbox" id="ccGroupHost"></div></section>';
  h+='<section class="xsec" id="ccFixedSec"><h3>요일별 고정 틀</h3>'+
     '<div class="cccfgbox" id="ccFixedHost"></div></section>';
  h+='<section class="xsec" id="ccDiagBox">'+ccDiagHTML()+'</section>';
  h+='</div>';
  b.innerHTML=h;
  ccPlanEditors(false);
}
function ccOpen(){
  if(ADMIN_PIN_ENABLED&&PROLE!=='boss'){ adminGate('cc'); return false; }   /* 웹앱: 센터 설정은 비밀번호 확인 */
  CC.open=true; CC.fd=ccFormData();
  pGroupOpen=true; FOLD.gmanage=true; FOLD.fixed=true;
  var m=$('#ccModal'); if(m) m.hidden=false;
  try{ document.body.style.overflow='hidden'; }catch(e){}
  renderCC();
  return true;
}
function ccClose(){
  CC.open=false; CC.fd=null;
  ccPlanEditors(true);
  var m=$('#ccModal'); if(m) m.hidden=true;
  try{ document.body.style.overflow=''; }catch(e){}
  return true;
}
function ccSetStart(code,date){
  code=normCode(code);
  if(!code) return false;
  var v=/^\d{4}-\d{2}-\d{2}$/.test(String(date||''))?String(date):'';
  if(v===ccStartOf(code)) return false;
  var doc=d9ReadIsp(code)||isp9Blank();
  doc.startDate=v;
  doc.updated=d9Today();
  return d9WriteIsp(code,doc);
}
function ccSave(){
  var f=CC.fd;
  if(!f) return false;
  f.name=trimS(f.name);
  if(!f.name){ toast('센터명을 입력해 주세요'); return false; }
  if(f.openDate&&!/^\d{4}-\d{2}-\d{2}$/.test(String(f.openDate))){ toast('개원일을 다시 확인해 주세요'); return false; }
  if(!ccWrite({name:f.name,opType:f.opType,openDate:f.openDate,updated:d9Today()})){ toast('저장 공간이 부족합니다'); return false; }
  ccAreaWrite(f.area);
  var n=0;
  Object.keys(f.starts||{}).forEach(function(c){ if(ccSetStart(c,f.starts[c])) n++; });
  ssSet('ccOnbHide','1');
  renderCC();
  toast('센터 설정을 저장했습니다'+(n?(' · 시작일 '+n+'명 반영'):''));
  return true;
}
function ccAddUser(){
  var f=CC.fd;
  if(!f) return false;
  var code=normCode(f.newCode||'');
  if(!code){ toast('이용자 코드를 입력해 주세요'); return false; }
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(f.newDate||''))){ toast('서비스 시작일을 넣어 주세요'); return false; }
  var gid=f.newGroup||((getGroups()[0]||{}).id||'A');
  if(!addMember(gid,code)){ toast('그룹을 찾지 못했습니다'); return false; }
  f.starts[code]=f.newDate;
  ccSetStart(code,f.newDate);
  if(f.newVtype) setVtype(code,f.newVtype);
  var nsvc=f.newSvc||usvcShown('');
  setUserSvc(code,nsvc);
  f.newCode=''; f.newDate='';
  refreshRosterUI();   /* 전체 인원·코드 칩도 바로 반영 */
  renderCC();
  toast(code+' 이용자를 '+groupNameOf(gid)+'에 등록했습니다 · '+userSvcLabel(nsvc));
  return true;
}
/* 이용자 해제 — 1호 '그룹 & 이용자 관리'와 같은 로직을 쓴다(releaseMember).
   모든 그룹과 이용자 목록(wemily.v1.codes)에서 빠지고, 지난 기록(day.*·plan2.*·동의·평가)은 그대로 남는다.
   미니앱의 확인 대화상자는 항상 '아니오'로만 답하므로 띄우지 않는다 — 실수는 바로 뜨는 [되돌리기]로 되돌린다. */
function ccRelease(code){
  code=normCode(code);
  if(!code) return false;
  var wasIn=!!groupOfCode(code);
  if(!releaseMember(code)){
    toast('해제하지 못했습니다 — 화면을 새로 고쳐 다시 시도해 주세요');
    renderCC();
    return false;
  }
  if(CC.fd){
    delete CC.fd.starts[code];
    if(normCode(CC.fd.newCode||'')===code) CC.fd.newCode='';
  }
  try{ renderPlan(); }catch(e){}
  renderCC();
  toast(wasIn?('🗑 '+code+' 이용자를 해제했습니다 · 지난 기록은 그대로 남아 있어요'):('🗑 '+code+' 을(를) 목록에서 지웠습니다'));
  return true;
}
function ccRestore(code){
  code=normCode(code);
  if(!code) return false;
  var rg=(lastReleased&&lastReleased.code===code&&lastReleased.gid)?lastReleased.gid:((getGroups()[0]||{}).id||'A');
  if(!addMember(rg,code)){ toast('되돌릴 그룹을 찾지 못했습니다'); return false; }
  lastReleased=null;
  /* 계획 파일은 건드리지 않는다 — 이용자 명단만 되돌리는 일이라, 저장해 둔 적 없는 계획 키를
     새로 만들지 않도록 다시 읽기만 한다(편집 중이던 내용만 마저 저장). */
  if(pSaveTimer){ clearTimeout(pSaveTimer); pSaveTimer=null; savePlan(); }
  planDoc=readPlan(state.pym,planGroup);
  renderPlan();
  refreshRosterUI();
  if(CC.fd) CC.fd.starts[code]=ccStartOf(code)||'';
  renderCC();
  toast('↩ '+code+' 을(를) '+groupNameOf(rg)+'에 되돌렸습니다');
  return true;
}
function ccGo(spec){
  var p=String(spec||'').split('|'), t=p[0]||'';
  ccClose();
  if(t==='docs8'){
    var ds=(p[1]==='partner'||p[1]==='staff'||p[1]==='safety')?p[1]:'safety';
    return d8Go(ds);
  }
  if(t==='docs9'){
    var code=normCode(p[2]||''), sub=(p[1]==='consent')?'consent':((p[1]==='acc')?'acc':'isp');
    if(code&&getCodes().indexOf(code)>=0){ D9.code=code; d9Load(code); }
    return d9Go(sub);
  }
  return false;
}
function onCCClick(ev){
  if(!ev||!ev.target||!ev.target.closest) return false;
  var el;
  if(ev.target.closest('#ccBtn')){ return ccOpen(); }
  if(ev.target.closest('#ccOnbOpen')){ return ccOpen(); }
  if(ev.target.closest('#ccOnbHide')){ return ccOnbHide(); }
  if(ev.target.closest('#ccClose')||ev.target.closest('#ccCancel')){ return ccClose(); }
  if(ev.target.closest('#ccSave')){ return ccSave(); }
  if(ev.target.closest('#ccAddUser')){ return ccAddUser(); }
  if(ev.target.closest('#provAdd')){ addProvider(''); renderCC(); return true; }
  el=ev.target.closest('[data-provdel]');
  if(el){
    var dpid=el.getAttribute('data-provdel');
    if(delProvider(dpid)){ toast('제공인력을 삭제했습니다'); refreshRosterUI(); }
    renderCC(); return true;
  }
  el=ev.target.closest('[data-provunassign]');
  if(el){
    var uv=String(el.getAttribute('data-provunassign')).split('|');
    if(assignProv(uv[1]||'','')) toast((uv[1]||'')+' 배정을 해제했습니다');
    renderCC(); refreshRosterUI(); return true;
  }
  el=ev.target.closest('[data-provassign]');
  if(el){
    var apid=el.getAttribute('data-provassign'), asel=$('#provasg-'+apid);
    var acode=asel?String(asel.value||''):'';
    if(!acode){ toast('배정할 이용자를 골라 주세요'); return true; }
    if(assignProv(acode,apid)){
      var ap=provById(apid);
      toast(acode+' → '+((ap&&ap.name)||apid)+' 배정');
      renderCC(); refreshRosterUI();
    }else{
      renderCC();
    }
    return true;
  }
  el=ev.target.closest('[data-ccrel]');
  if(el&&CC.fd){ return ccRelease(el.getAttribute('data-ccrel')); }
  el=ev.target.closest('[data-ccrestore]');
  if(el&&CC.fd){ return ccRestore(el.getAttribute('data-ccrestore')); }
  el=ev.target.closest('[data-cctype]');
  if(el&&CC.fd){ CC.fd.opType=(el.getAttribute('data-cctype')==='new')?'new':'existing'; renderCC(); return true; }
  el=ev.target.closest('[data-ccgo]');
  if(el){ return ccGo(el.getAttribute('data-ccgo')); }
  return false;
}
function onCCInput(ev){
  var t=ev&&ev.target;
  if(!t||!CC.open||!CC.fd) return false;
  var id=String(t.id||''), v=String(t.value==null?'':t.value);
  if(id==='ccName'){ CC.fd.name=v; return true; }
  if(id==='ccOpenDate'){ CC.fd.openDate=v; return true; }
  if(id==='ccArea'){ CC.fd.area=v; return true; }
  if(id==='ccNewCode'){ CC.fd.newCode=v; return true; }
  if(id==='ccNewDate'){ CC.fd.newDate=v; return true; }
  var m=/^ccstart-(.+)$/.exec(id);
  if(m){ CC.fd.starts[m[1]]=v; return true; }
  var pn=t.getAttribute?t.getAttribute('data-provname'):null;
  if(pn){ renameProvider(pn,v); return true; }
  var pm2=t.getAttribute?t.getAttribute('data-provsmemo'):null;
  if(pm2){ setProviderMemo(pm2,v); return true; }
  return false;
}
function onCCChange(ev){
  var t=ev&&ev.target;
  if(!t||!CC.open||!CC.fd) return false;
  if(String(t.id||'')==='ccNewGroup'){ CC.fd.newGroup=String(t.value||''); return true; }
  if(String(t.id||'')==='ccNewVtype'){ CC.fd.newVtype=String(t.value||''); return true; }
  if(String(t.id||'')==='ccNewSvc'){ CC.fd.newSvc=String(t.value||''); return true; }
  var rp=t.getAttribute?t.getAttribute('data-provname'):null;
  if(rp){ renameProvider(rp,String(t.value||'')); setTimeout(renderCC,0); return true; }
  var cs=t.getAttribute?t.getAttribute('data-ccprovsel'):null;
  if(cs){ assignProv(cs,String(t.value||'')); renderCC(); refreshRosterUI(); return true; }
  var cv=t.getAttribute?t.getAttribute('data-ccvt'):null;
  if(cv){ setVtype(cv,String(t.value||'')); renderCC(); return true; }
  var cu=t.getAttribute?t.getAttribute('data-ccusvc'):null;
  if(cu){
    var uv=String(t.value||'');
    if(setUserSvc(cu,uv)){ refreshRosterUI(); toast(cu+' 서비스 유형 → '+userSvcLabel(uv||usvcShown(cu))); }
    renderCC();
    return true;
  }
  return onCCInput(ev);
}

/* ══════════ 10호: 센터관리 — 연간마감(모니터링 총괄·일괄 인쇄·데이터 백업) ══════════
   1~9호의 저장값을 연도 기준으로 '읽기만' 해서 연간 준비율을 낸다.
   화면을 열거나 연도를 바꿔도 localStorage에 아무 값도 쓰지 않는다.
   값을 쓰는 곳은 백업 복원 하나뿐이고, 그것도 사용자가 확인을 누른 뒤에만 쓴다. */
var D10={year:0,asOf:'',sel:null,pending:null,err:'',info:'',poster:false};
var D10DATA=null;
var D10_SELDEF={p12:true,p34:true,p6:true,p8:true,p9:true};
var D10_PAGES=[
  {k:'p12',label:'1~2호 요약',title:'1~2호 활동계획·활동기록 연간 요약'},
  {k:'p34',label:'3~4호 요약',title:'3~4호 송영현황·차량운행일지 연간 요약'},
  {k:'p6',label:'6호 요약',title:'6호 지출결의·예산 집행 연간 요약'},
  {k:'p8',label:'8호 요약',title:'8호 협력기관·안전·인권교육·인력 연간 요약'},
  {k:'p9',label:'9호 요약',title:'9호 이용자 계약·동의·지원계획 연간 요약'}
];

function d10Now(){ var d=new Date(); return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()); }
function d10Today(){ return d10Now(); }
function d10Stamp(){
  var d=new Date();
  return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+' '+p2(d.getHours())+':'+p2(d.getMinutes());
}
function d10AsOf(){ var s=String(D10.asOf||''); return /^\d{4}-\d{2}$/.test(s)?s:d10Now().slice(0,7); }
function d10Year(){
  if(!D10.year) D10.year=parseInt(d10AsOf().slice(0,4),10)||new Date().getFullYear();
  return D10.year;
}
function d10Ym(y,m){ return y+'-'+p2(m); }
function d10SetYear(y){
  y=parseInt(String(y==null?'':y),10);
  if(!isFinite(y)||y<2000||y>2100) return false;
  if(D10.year!==y){ D10.year=y; D10DATA=null; D10.info=''; D10.pending=null; D10.err=''; }
  return true;
}
function d10ShiftYear(n){ return d10SetYear(d10Year()+n); }
function d10Elapsed(y){
  var a=d10AsOf(), ay=parseInt(a.slice(0,4),10), am=parseInt(a.slice(5,7),10);
  if(y<ay) return 12;
  if(y>ay) return 0;
  return Math.max(0,Math.min(12,am));
}
function d10Sel(){ if(!D10.sel) D10.sel={p12:true,p34:true,p6:true,p8:true,p9:true}; return D10.sel; }
function d10SelOn(k){ return !!d10Sel()[k]; }
function d10SetSel(k,on){ if(!(k in D10_SELDEF)) return false; d10Sel()[k]=!!on; return true; }
function d10SelCount(){ var n=0; D10_PAGES.forEach(function(p){ if(d10SelOn(p.k)) n++; }); return n; }
function d10Pct(done,need){ return need>0?(Math.round(done/need*1000)/10):0; }
function d10MonthsTxt(arr,max){
  max=max||6;
  if(!arr||!arr.length) return '';
  var a=[];
  arr.slice(0,max).forEach(function(m){ a.push(m+'월'); });
  return a.join('·')+((arr.length>max)?(' 외 '+(arr.length-max)+'개월'):'');
}
function d10PeriodTxt(d){
  if(!d.elapsed) return d.year+'년 (집계 전)';
  var last=new Date(d.year,d.elapsed,0).getDate();
  return d.year+'. 1. 1. ~ '+d.year+'. '+d.elapsed+'. '+last+'.';
}
function d10MonthList(a,b){
  var out=[];
  for(var m=a;m<=b;m++){ if(m>=1&&m<=12) out.push(m); }
  return out;
}

/* ── 저장값 열쇠 (읽기 전용) ── */
function d10Keys(){
  /* 주간·방과후 두 저장소를 모두 담는다 — 백업 파일 하나로 둘 다 살릴 수 있게 */
  try{
    if(typeof localStorage.length==='number'&&typeof localStorage.key==='function'){
      var out=[], n=localStorage.length;
      for(var i=0;i<n;i++){
        var k=localStorage.key(i)||'';
        if(isAppKey(k)) out.push(k);
      }
      return out.sort();
    }
  }catch(e){}
  return d10KeysFallback();
}
/* localStorage.key()를 쓸 수 없는 곳: 앱이 쓰는 열쇠 이름을 직접 확인한다.
   두 저장소를 차례로 훑는다(STORE를 잠시 바꿔 같은 점검을 한 번 더 한다). */
function d10KeysFallback(){
  var out=[], seen={}, keep=STORE;
  appPrefixes().forEach(function(pre){
    STORE=pre;
    try{
      d10KeysFallbackOne().forEach(function(k){ if(!seen[k]){ seen[k]=1; out.push(k); } });
    }catch(e){}
  });
  STORE=keep;
  return out.sort();
}
function d10KeysFallbackOne(){
  var out=[], seen={};
  function add(k){ if(!k||seen[k]) return; seen[k]=1; if(lsGet(k)!==null) out.push(k); }
  ['centercfg','codes','groups','staff','staffdoc8','partner8','vehicles','mon7cfg','accident9','staffplan','activities']
    .forEach(function(n){ add(STORE+n); });
  var codes=getCodes().slice();
  ['U01','U02','U03'].forEach(function(c){ if(codes.indexOf(c)<0) codes.push(c); });
  var gs=getGroups(), staff=getStaff(), vids=d10VehicleIds();
  var base=parseInt(d10AsOf().slice(0,4),10)||new Date().getFullYear();
  for(var y=base-2;y<=base+1;y++){
    ['rate6','trprice6','trprice','safety8','staffcert8'].forEach(function(p){ add(STORE+p+'.'+y); });
    for(var m=1;m<=12;m++){
      var ym=y+'-'+p2(m);
      ['plan2.','exp6.','exp6cfg.','exp6seq.','mon7.'].forEach(function(p){ add(STORE+p+ym); });
      gs.forEach(function(g){ add(STORE+'plan2.'+ym+'.'+g.id); });
      codes.forEach(function(c){
        add(STORE+'svc.'+c+'.'+ym);
        add(STORE+'eval5.'+c+'.'+ym);
        daysOfMonth(ym).forEach(function(date){
          add(STORE+'day.'+c+'.'+ym+'.'+date);
          vids.forEach(function(v){ add(STORE+'vlog.'+v+'.'+date); });
        });
      });
      staff.forEach(function(s){ add(STORE+'staffplan.'+ym+'.'+s.id); });
      add(STORE+'actweek.'+ym);
      add(STORE+'actlast.'+ym);
    }
  }
  codes.forEach(function(c){
    add(SHARED_ROOT+'usvc.'+c);   /* 이용자별 서비스 유형은 두 모드 공통 값 */
    ['isp9.','consent9.','profile9.','trcfg.'].forEach(function(p){ add(STORE+p+c); });
    ['d13.name.','d13.org.','d13.date.','d13.cut.','d13.prov.'].forEach(function(p){ add(STORE+p+c); });
  });
  return out.sort();
}
function d10VehicleIds(){
  var out=[];
  getVehicles().forEach(function(v){ if(v&&v.id) out.push(v.id); });
  return out;
}
function d10Years(){
  var base=parseInt(d10AsOf().slice(0,4),10)||new Date().getFullYear();
  var out=[base+1,base,base-1,base-2];
  try{
    d10Keys().forEach(function(k){
      var m=/(?:^|\.)(20\d\d)(?:\.|-|$)/.exec(k);
      if(!m) return;
      var y=parseInt(m[1],10);
      if(y>=2000&&y<=2100&&out.indexOf(y)<0) out.push(y);
    });
  }catch(e){}
  return out.sort(function(a,b){ return b-a; });
}

/* ── 월별 집계 (1~9호 읽기 전용) ── */
function d10VlogDays(ym,vids){
  var set={};
  (vids||[]).forEach(function(vid){
    daysOfMonth(ym).forEach(function(date){
      var raw=lsGet(vlogKey(vid,date));
      if(!raw) return;
      var o=null;
      try{ o=JSON.parse(raw); }catch(e){ return; }
      if(!o||typeof o!=='object') return;
      var filled=false;
      ['am','pm'].forEach(function(k){
        var b=o[k];
        if(!b||typeof b!=='object') return;
        Object.keys(b).forEach(function(f){
          var v=b[f];
          if(v!=null&&trimS(String(v))!=='') filled=true;
        });
      });
      if(filled) set[date]=1;
    });
  });
  return Object.keys(set).length;
}
function d10MonthStat(ym,codes,vids){
  var dates={}, recs=0, trH=0, trRecs=0;
  (codes||[]).forEach(function(c){
    var pre=STORE+'day.'+c+'.'+ym+'.', svc=SERVICES[svcOf(c,ym)];
    daysOfMonth(ym).forEach(function(date){
      var raw=lsGet(pre+date);
      if(!raw) return;
      var o=null;
      try{ o=JSON.parse(raw); }catch(e){ return; }
      if(!o||typeof o!=='object') return;
      var d=normalizeDay(o,svc);
      recs++; dates[date]=1;
      var k=trKind(d);
      if(k==='both') trH+=1;
      else if(k!=='none') trH+=0.5;
      if(k!=='none') trRecs++;
    });
  });
  var b=expBudget(ym);
  var pay=mon7ReadPay(ym), ms=mon7MatchAll(ym).stat;
  return {
    ym:ym, month:parseInt(ym.slice(5,7),10),
    days:Object.keys(dates).length, recs:recs,
    trH:r1(trH), trRecs:trRecs, vdays:d10VlogDays(ym,vids),
    expN:b.count, prog:b.prog, income:b.income, progPct:r1(b.progPct), expStatus:b.status,
    payN:pay.rows.length,
    payDiff:(ms.diff||0)+(ms.miss||0)+(ms.absent||0),
    payMatch:(ms.match||0)
  };
}
function d10PlanMonths(y){
  var out={}, gs=getGroups();
  for(var m=1;m<=12;m++){
    var ym=d10Ym(y,m), has=false;
    gs.forEach(function(g){ if(!has&&readPlanForKey(ym,g.id)) has=true; });
    out[ym]=has;
  }
  return out;
}

/* ── 5대 영역 ── */
function d10AreaO(o){
  var pct=(o.pct==null)?0:o.pct;
  var level=o.wait?'wait':(pct>=100?'ok':(pct>0?'warn':'no'));
  return {key:o.key,no:o.no,tag:o.tag,title:o.title,sub:o.sub,pct:pct,level:level,
    sum:o.sum||'',missHtml:o.missHtml||'',jumps:o.jumps||[]};
}
function d10Area1(y,months,elapsed,plans){
  plans=plans||d10PlanMonths(y);
  var planOk=0, dayOk=0, recs=0, miss=[], ok=0;
  months.slice(0,elapsed).forEach(function(ms){
    var hp=!!plans[ms.ym], hd=ms.recs>0;
    if(hp) planOk++;
    if(hd) dayOk++;
    recs+=ms.recs;
    if(hp&&hd) ok++; else miss.push(ms.month);
  });
  miss.sort(function(a,b){ return a-b; });
  return d10AreaO({key:'a1',no:'1',tag:'1~2호',title:'1~2호 월별 활동계획·기록지',sub:'서식 제13호',
    pct:d10Pct(ok,elapsed),
    sum:'계획 <b>'+planOk+'/'+elapsed+'</b>개월 · 기록 <b>'+dayOk+'/'+elapsed+'</b>개월 · 총 <b>'+recs+'</b>건',
    missHtml:miss.length?('<span class="miss">누락 '+d10MonthsTxt(miss)+'</span>'):'',
    jumps:[{k:'plan',label:'1호 계획'},{k:'log',label:'2호 일지'}]});
}
function d10Area2(months,elapsed,vids){
  var ok=0, trM=0, vehM=0, trH=0, miss=[], noTr=[], noVeh=[];
  months.slice(0,elapsed).forEach(function(ms){
    var t=ms.trRecs>0, v=(!vids.length)||(ms.vdays>0);
    if(t) trM++;
    if(v) vehM++;
    trH+=ms.trH;
    if(t&&v) ok++;
    else{
      miss.push(ms.month);
      if(!t) noTr.push(ms.month);
      if(!v) noVeh.push(ms.month);
    }
  });
  miss.sort(function(a,b){ return a-b; });
  var bits=[];
  if(noTr.length) bits.push('<span class="miss">송영 없음 '+d10MonthsTxt(noTr)+'</span>');
  if(noVeh.length) bits.push('<span class="miss">차량일지 없음 '+d10MonthsTxt(noVeh)+'</span>');
  return d10AreaO({key:'a2',no:'2',tag:'3~4호',title:'3~4호 송영현황·차량운행일지',sub:'서식 제24·25호',
    pct:d10Pct(ok,elapsed),
    sum:'송영 <b>'+trM+'/'+elapsed+'</b>개월 · 차량일지 <b>'+vehM+'/'+elapsed+'</b>개월'+
      (vids.length?'':' · <b>차량 미등록</b>')+' · 송영 <b>'+fH(r1(trH))+'h</b>',
    missHtml:bits.join(' · '),
    jumps:[{k:'tr',label:'3호 송영'},{k:'veh',label:'4호 차량일지'}]});
}
function d10Area3(months,elapsed){
  var ok=0, low=[], over=[], none=[], expN=0, prog=0, income=0, miss=[];
  months.slice(0,elapsed).forEach(function(ms){
    expN+=ms.expN; prog+=ms.prog; income+=ms.income;
    if(!ms.expN){ none.push(ms.month); miss.push(ms.month); return; }
    if(ms.progPct<10){ low.push(ms.month); miss.push(ms.month); }
    else if(ms.progPct>15) over.push(ms.month);
    else ok++;
  });
  miss.sort(function(a,b){ return a-b; });
  var bits=[];
  if(low.length) bits.push('<span class="miss">10% 미달 '+d10MonthsTxt(low)+'</span>');
  if(over.length) bits.push('<span class="miss">15% 초과 '+d10MonthsTxt(over)+'</span>');
  if(none.length) bits.push('<span class="miss">지출 없음 '+d10MonthsTxt(none)+'</span>');
  var yearPct=income>0?r1(prog/income*100):0;
  return d10AreaO({key:'a3',no:'3',tag:'6호',title:'6호 지출결의·예산 집행',sub:'프로그램 진행비 10~15%',
    pct:d10Pct(ok,elapsed),
    sum:'지출 <b>'+expN+'</b>건 · 적정 <b>'+ok+'/'+elapsed+'</b>개월 · 연간 진행비 <b>'+(income>0?yearPct.toFixed(1):'—')+'%</b>',
    missHtml:bits.join(' · '),
    jumps:[{k:'exp6',label:'6호 지출결의'}]});
}
function d10A4Parts(y){
  var partners=getPartners(), pOk=0;
  partners.forEach(function(p){
    var st=partner8Status(p);
    if(st.key==='ok'||st.key==='soon') pOk++;
  });
  var safe=getSafety(y);
  function eduHas(kind,half){
    kind=d8KindOk(kind);
    for(var i=0;i<safe.length;i++){
      if(d8KindOk(safe[i].kind)===kind&&safe[i].half===half) return true;
    }
    return false;
  }
  var eduKeys=[['safe','H1','안전 상반기'],['safe','H2','안전 하반기'],
               ['user','H1','이용자 인권 상반기'],['user','H2','이용자 인권 하반기'],
               ['staff','H1','종사자 인권 상반기'],['staff','H2','종사자 인권 하반기']];
  var eduOk=0, eduMiss=[], eduTxt=[];
  eduKeys.forEach(function(k){
    var on=eduHas(k[0],k[1]);
    if(on) eduOk++; else eduMiss.push(k[2]);
    eduTxt.push(k[2].replace(' ','')+' '+(on?'O':'X'));
  });
  var staff=getStaff(), docs=getStaffDocs(), certs=getCerts(y);
  var sNeed=staff.length*3, sOk=0, staffMiss=[], staffTxt=[];
  staff.forEach(function(s){
    var d=staffDocOf(docs,s.id), c=cert8Of(certs,s.id), nm=(s.name||s.id);
    var a=d.oath?1:0, h1=cert8Done(c.H1)?1:0, h2=cert8Done(c.H2)?1:0;
    sOk+=a+h1+h2;
    if(!a) staffMiss.push(nm+' 서약서');
    if(!h1) staffMiss.push(nm+' 상반기 수료증');
    if(!h2) staffMiss.push(nm+' 하반기 수료증');
    staffTxt.push(nm+' 서약 '+(a?'O':'X')+' · 수료 상 '+(h1?'O':'X')+'·하 '+(h2?'O':'X'));
  });
  return {pOk:pOk, partners:partners, eduOk:eduOk, eduMiss:eduMiss, eduTxt:eduTxt,
    staff:staff, sOk:sOk, sNeed:sNeed, staffMiss:staffMiss, staffTxt:staffTxt,
    pct:Math.round((((pOk>0?1:0)+(eduOk/6)+((sNeed>0?(sOk/sNeed):0)))/3)*1000)/10};
}
function d10Area4(y,elapsed){
  var q=d10A4Parts(y), bits=[];
  if(!q.pOk) bits.push('<span class="miss">협력기관 '+(q.partners.length?'협약 만료·미체결':'미등록')+'</span>');
  if(q.eduMiss.length) bits.push('<span class="miss">교육 누락 '+q.eduMiss.join('·')+'</span>');
  if(!q.staff.length) bits.push('<span class="miss">인력 미등록</span>');
  else if(q.staffMiss.length) bits.push('<span class="miss">인력 서류 '+q.staffMiss.join('·')+'</span>');
  return d10AreaO({key:'a4',no:'4',tag:'8호',title:'8호 협력기관·안전·인권교육·인력',sub:'서식 22·23·29호',
    pct:q.pct,
    sum:'협력기관 <b>'+q.pOk+'</b>곳 유효 · 안전·인권교육 <b>'+q.eduOk+'/6</b>회 · 인력 서류 <b>'+q.sOk+'/'+q.sNeed+'</b>',
    missHtml:bits.join(' · '),
    jumps:[{k:'docs8',label:'8호 비치서류'}]});
}
function d10Area5(y,elapsed){
  var codes=getCodes(), cons=0, plan=0, ev=0, cMiss=[], pMiss=[], eMiss=[];
  codes.forEach(function(c){
    var cc=d9ConsCount(c), isp=d9IspState(c);
    if(cc.done===4) cons++; else cMiss.push(c+' 동의 '+cc.done+'/4');
    if(isp.plan) plan++; else pMiss.push(c+' 계획');
    if(isp.evald) ev++; else eMiss.push(c+' 평가');
  });
  var accs=acc9List().filter(function(a){
    return String(a.when||a.createdAt||'').slice(0,4)===String(y);
  });
  var need=codes.length*3, done=cons+plan+ev;
  var bits=[];
  if(!codes.length) bits.push('<span class="miss">이용자 미등록</span>');
  if(cMiss.length) bits.push('<span class="miss">'+cMiss.slice(0,3).join('·')+'</span>');
  if(pMiss.length) bits.push('<span class="miss">'+pMiss.slice(0,3).join('·')+'</span>');
  if(eMiss.length) bits.push('<span class="miss">'+eMiss.slice(0,3).join('·')+'</span>');
  return d10AreaO({key:'a5',no:'5',tag:'9호',title:'9호 이용자 계약·동의·지원계획·평가',sub:'서식 14·15·26·38호 · 별첨 4·5호',
    pct:d10Pct(done,need),
    sum:'동의 완비 <b>'+cons+'/'+codes.length+'</b>명 · 계획 <b>'+plan+'/'+codes.length+'</b> · 평가 <b>'+ev+'/'+codes.length+'</b> · 사고보고 <b>'+accs.length+'</b>건',
    missHtml:bits.join(' · '),
    jumps:[{k:'docs9',label:'9호 이용자서류'}]});
}

/* ── 연도 총괄 ── */
function d10Build(y){
  y=parseInt(y,10)||d10Year();
  var codes=getCodes(), vids=d10VehicleIds(), elapsed=d10Elapsed(y), months=[], plans=d10PlanMonths(y);
  for(var m=1;m<=12;m++) months.push(d10MonthStat(d10Ym(y,m),codes,vids));
  var areas=[d10Area1(y,months,elapsed,plans),d10Area2(months,elapsed,vids),d10Area3(months,elapsed),
             d10Area4(y,elapsed),d10Area5(y,elapsed)];
  var tot={days:0,recs:0,trH:0,trRecs:0,vdays:0,expN:0,prog:0,income:0,payN:0,payDiff:0};
  months.slice(0,elapsed).forEach(function(ms){
    tot.days+=ms.days; tot.recs+=ms.recs; tot.trH+=ms.trH; tot.trRecs+=ms.trRecs;
    tot.vdays+=ms.vdays; tot.expN+=ms.expN; tot.prog+=ms.prog; tot.income+=ms.income;
    tot.payN+=ms.payN; tot.payDiff+=ms.payDiff;
  });
  tot.trH=r1(tot.trH);
  tot.progPct=tot.income>0?r1(tot.prog/tot.income*100):0;
  var pct=0;
  if(elapsed>0){
    var sum=0;
    areas.forEach(function(a){ sum+=a.pct; });
    pct=r1(sum/areas.length);
  }
  if(elapsed<=0){
    areas=areas.map(function(a){
      return {key:a.key,no:a.no,tag:a.tag,title:a.title,sub:a.sub,pct:0,level:'wait',
        sum:'대상 기간 전입니다 — '+(y)+'년 1월부터 집계합니다',missHtml:'',jumps:a.jumps};
    });
  }
  var level=(elapsed<=0)?'wait':(pct>=90?'ok':(pct>=70?'warn':'no'));
  return {year:y, elapsed:elapsed, months:months, areas:areas, totals:tot, pct:pct, level:level,
    plans:plans, codes:codes, staff:getStaff(), vids:vids,
    org:(ccRead().name||CC_NAME_DEFAULT), area:ccAreaRead(),
    keys:d10Keys(), today:d10Today(), asOfYM:d10AsOf()};
}

/* ── 화면 ── */
function d10LevelLbl(l){ return l==='ok'?'제출 준비 완료':(l==='warn'?'보완 필요':(l==='wait'?'집계 전':'서류 미비')); }
function d10Lamp(l){ return l==='ok'?'🟢':(l==='warn'?'🟡':(l==='wait'?'⏳':'🔴')); }
function d10StripHTML(d){
  var h='';
  d.months.forEach(function(ms){
    var cls=ms.recs>0?(ms.days>=5?'has':'part'):'';
    var now=(d.asOfYM===ms.ym)?' now':'';
    h+='<button type="button" data-d10jump="log|'+ms.ym+'" class="'+cls+now+'" aria-label="'+ms.month+'월 2호 일지로 이동">'+ms.month+'</button>';
  });
  return h;
}
function d10HeroHTML(d){
  var opts='';
  d10Years().forEach(function(y){
    opts+='<option value="'+y+'"'+(y===d.year?' selected':'')+'>'+y+'년</option>';
  });
  var h='<div class="hh"><span class="t">📦 연간마감 10호 · 연간 모니터링 총괄</span><span class="m">'+d.year+'년</span></div>';
  h+='<div class="big"><b>'+d.pct.toFixed(1)+'%</b><em>'+d10Lamp(d.level)+' '+d10LevelLbl(d.level)+' · 5대 영역 평균</em></div>';
  h+='<div class="d10yg"><label>연도<select id="d10year" aria-label="연간마감 연도">'+opts+'</select></label>';
  h+='<span class="d10asof">대상 <b>'+d.year+'년 1~'+d.elapsed+'월</b> · 이용자 '+d.codes.length+'명 · 인력 '+d.staff.length+'명'+
     (d.area>0?(' · 전용면적 '+fH(d.area)+'㎡'):'')+'</span></div>';
  h+='<div class="m7lamps d10lamps">';
  d.areas.forEach(function(a){
    h+='<div class="lp'+(a.level==='no'?' r':(a.level==='warn'?' y':''))+'"><i></i><b>'+a.tag+'</b><span>'+a.pct.toFixed(0)+'%</span></div>';
  });
  h+='</div><div class="d10strip">'+d10StripHTML(d)+'</div>';
  return h;
}
function d10TableHTML(d){
  var h='<table class="d10tbl"><thead><tr><th>월</th><th>2호 일지</th><th>3호 송영</th><th>6호 지출</th><th>진행비</th><th>7호 대조</th><th>이동</th></tr></thead><tbody>';
  d.months.forEach(function(ms){
    var fut=(ms.month>d.elapsed);
    var now=(d.asOfYM===ms.ym)?' now':'';
    h+='<tr data-d10row="'+ms.ym+'" class="'+(fut?'future':now)+'">';
    h+='<td class="m">'+ms.month+'</td>';
    h+='<td>'+(ms.recs?('<b>'+ms.days+'일</b><i>'+ms.recs+'건</i>'):'—')+'</td>';
    h+='<td>'+(ms.trH>0?(fH(ms.trH)+'h'):'—')+'</td>';
    h+='<td>'+(ms.expN?(ms.expN+'건'):'—')+'</td>';
    h+='<td>'+(ms.expN?('<span class="'+(ms.progPct<10?'low':(ms.progPct>15?'over':'good'))+'">'+ms.progPct.toFixed(1)+'%</span>'):'—')+'</td>';
    h+='<td>'+(ms.payN?(ms.payN+'건'+(ms.payDiff?('<i>불일치 '+ms.payDiff+'</i>'):'')):'—')+'</td>';
    h+='<td class="act"><span class="d10j">'+
      '<button type="button" data-d10jump="log|'+ms.ym+'">2호</button>'+
      '<button type="button" data-d10jump="exp6|'+ms.ym+'">6호</button>'+
      '<button type="button" data-d10jump="mon7|'+ms.ym+'">7호</button>'+
      '</span></td></tr>';
  });
  var t=d.totals;
  h+='</tbody><tfoot><tr data-d10row="total"><td class="m">합계</td>'+
    '<td><b>'+t.days+'일</b><i>'+t.recs+'건</i></td>'+
    '<td>'+fH(t.trH)+'h</td><td>'+t.expN+'건</td>'+
    '<td>'+(t.income>0?t.progPct.toFixed(1)+'%':'—')+'</td>'+
    '<td>'+t.payN+'건</td><td class="act"></td></tr></tfoot></table>';
  return h;
}
function d10AreasHTML(d){
  var h='';
  d.areas.forEach(function(a){
    var badge=(a.level==='ok'?'충족':(a.level==='warn'?'보완':(a.level==='wait'?'예정':'미비')));
    var bcls=(a.level==='ok'?'ok':(a.level==='warn'?'soon':(a.level==='wait'?'soon':'over')));
    var w=Math.max(0,Math.min(100,a.pct));
    h+='<article class="d10a '+a.level+'" data-d10area="'+a.key+'">';
    h+='<div class="ah"><span class="no">'+a.no+'</span><b>'+esc(a.title)+'</b><span class="sub">'+esc(a.sub)+'</span>'+
       '<em class="d8badge '+bcls+'">'+badge+'</em></div>';
    h+='<div class="as">'+a.sum+'</div>';
    if(a.missHtml) h+='<div class="as">'+a.missHtml+'</div>';
    h+='<div class="ab"><span class="track"><i style="width:'+w+'%"></i></span><span class="pc">'+a.pct.toFixed(1)+'%</span></div>';
    h+='<div class="aj">';
    a.jumps.forEach(function(j){ h+='<button type="button" data-d10jump="'+j.k+'">'+esc(j.label)+'</button>'; });
    h+='</div></article>';
  });
  return h;
}
function d10RestoreHTML(){
  if(D10.err){
    return '<div class="d10ask bad" id="d10ask"><b>복원하지 않았습니다</b><br>'+esc(D10.err)+'</div>';
  }
  if(D10.pending){
    var p=D10.pending;
    return '<div class="d10ask" id="d10ask"><b>복원 확인</b><br>'+
      esc(p.label)+'의 <b>'+p.count+'</b>개 값 중 이 기기에 이미 있는 <b>'+p.over+'</b>개를 덮어씁니다.'+
      '<br>파일에 없는 값은 그대로 둡니다.'+
      '<div class="xb"><button type="button" id="d10RestoreNo">취소</button>'+
      '<button type="button" class="ok" id="d10RestoreGo">복원 실행</button></div></div>';
  }
  if(D10.info) return '<div class="d10fine" id="d10info">'+esc(D10.info)+'</div>';
  return '<p class="d10fine">백업 파일을 고르면 값 개수와 덮어쓸 개수를 먼저 보여주고, 확인을 누를 때만 복원합니다.</p>';
}
function d10ToolsHTML(d){
  var h='';
  h+='<div class="d10bkinfo">이 기기에서 읽은 저장값 <b>'+d.keys.length+'</b>개 · 백업 파일 <b>wemily-backup-'+d.today+'.json</b></div>';
  h+='<button type="button" class="d10tool pri" id="d10Poster">🖨️ 연간 모니터링 총괄표 (A4)<em>PNG · 인쇄</em></button>';
  h+='<div class="d10chs">';
  D10_PAGES.forEach(function(p){
    h+='<label><input type="checkbox" id="d10sel-'+p.k+'" data-d10sel="'+p.k+'"'+(d10SelOn(p.k)?' checked':'')+'>'+p.label+'</label>';
  });
  h+='</div>';
  h+='<button type="button" class="d10tool" id="d10BatchPrint">📑 연간 제출서류 일괄 인쇄 (PDF)<em>선택 '+d10SelCount()+'개</em></button>';
  h+='<button type="button" class="d10tool" id="d10Backup">💾 전체 데이터 백업<em>JSON</em></button>';
  h+='<label class="d10file">📂 백업 파일로 복원<input type="file" id="d10file" accept=".json,application/json"></label>';
  h+=d10RestoreHTML();
  return h;
}
function renderD10(){
  if(!(state.cat==='center'&&state.mode==='d10')) return false;
  renderMast();
  var d=D10DATA||(D10DATA=d10Build(d10Year()));
  var hero=$('#d10hero');
  if(hero){
    hero.className='m7hero d10hero '+(d.level==='ok'?'green':(d.level==='no'?'red':'yellow'));
    hero.innerHTML=d10HeroHTML(d);
  }
  var tb=$('#d10months'); if(tb) tb.innerHTML=d10TableHTML(d);
  var ar=$('#d10areas'); if(ar) ar.innerHTML=d10AreasHTML(d);
  var to=$('#d10tools'); if(to) to.innerHTML=d10ToolsHTML(d);
  var ms=$('#d10monthSub'); if(ms) ms.textContent=d.year+'년 · 1~'+d.elapsed+'월';
  var as=$('#d10areaSub');
  if(as){
    var open=d.areas.filter(function(a){ return a.level!=='ok'&&a.level!=='wait'; }).length;
    as.textContent=(d.elapsed<=0)?'집계 전':(open?('누락 '+open+'개 영역'):'5대 영역 모두 충족');
  }
  return true;
}

/* ── 이동 ── */
function d10Jump(target,ym){
  var t=String(target||'');
  if(ym&&/^\d{4}-\d{2}$/.test(String(ym))){ state.ym=String(ym); ssSet('ym',state.ym); }
  var center=('exp6 mon7 docs8 docs9 d10').split(' ').indexOf(t)>=0;
  if(center){
    state.cat='center'; state.mode=t;
    ssSet('cat','center'); ssSet('mode',t); ssSet('cmode',t);
  }else{
    state.cat='user';
    state.mode=(t==='plan'||t==='log'||t==='tr'||t==='veh'||t==='eval')?t:'log';
    ssSet('cat','user'); ssSet('mode',state.mode); ssSet('umode',state.mode);
    if(state.mode==='plan'&&!planDoc) planDoc=readPlan(state.pym,planGroup);
  }
  renderMode();
  if(state.cat==='user') renderAll();
  try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){}
  return true;
}

/* ── A4 총괄표 ── */
function d10DrawPoster(cv,d){
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=cv.getContext('2d');
  if(!ctx) return false;
  var W=1654,H=2339,M=84,CW=W-M*2;
  cv.width=W; cv.height=H;
  try{ ctx.clearRect(0,0,W,H); }catch(e){}
  ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H);
  function tx(t,x,y,size,opt){ exText(ctx,t,x,y,size,opt||{}); }
  function bx(x,y,w,h,fill){ exRect(ctx,x,y,w,h,{fill:fill,stroke:'#3a3a34',lw:1.6}); }
  function cell(x,y,w,h,txt,size,o){
    o=o||{};
    var al=o.align||'center';
    var px=(al==='left')?(x+12):(al==='right'?(x+w-12):(x+w/2));
    tx(pFit(ctx,String(txt==null?'':txt),w-16),px,y+h/2,size,{align:al,bold:o.bold,color:o.color,mono:o.mono});
  }
  function widths(ws,total){
    var out=[], acc=0, i;
    for(i=0;i<ws.length-1;i++){ out.push(Math.round(total*ws[i])); acc+=out[i]; }
    out.push(total-acc);
    return out;
  }
  function tableRow(x,y,cws,rh,cells,opt){
    opt=opt||{};
    var cx=x;
    for(var i=0;i<cws.length;i++){
      var c=cells[i]||{};
      bx(cx,y,cws[i],rh,c.fill);
      cell(cx,y,cws[i],rh,c.t,c.size||20,{align:c.align,bold:c.bold,mono:c.mono,color:c.color});
      cx+=cws[i];
    }
  }

  tx('위밀리 활동일지 · 연간마감 10호',W-M,100,19,{align:'right',color:'#666'});
  tx('연간 모니터링 총괄표',W/2,168,44,{align:'center',bold:true});
  tx(d.year+'년 · '+d.org,W/2,214,22,{align:'center',color:'#444'});

  /* 기본 정보 */
  var mw=widths([0.13,0.37,0.16,0.34],CW), my=254, mh=54;
  var info=[
    [{t:'기관명',bold:true,fill:'#f1f0ea'},{t:d.org,align:'left'},{t:'전용면적',bold:true,fill:'#f1f0ea'},{t:(d.area>0?fH(d.area)+'㎡':'미입력')}],
    [{t:'이용자 수',bold:true,fill:'#f1f0ea'},{t:d.codes.length+'명'},{t:'제공인력',bold:true,fill:'#f1f0ea'},{t:d.staff.length+'명'}],
    [{t:'대상 기간',bold:true,fill:'#f1f0ea'},{t:d10PeriodTxt(d),size:17},{t:'연간 준비율',bold:true,fill:'#f1f0ea'},{t:d.pct.toFixed(1)+'% · '+d10LevelLbl(d.level),bold:true,size:19}]
  ];
  info.forEach(function(row,i){ tableRow(M,my+i*mh,mw,mh,row); });

  /* ① 월별 */
  var y1=my+mh*3+56;
  tx('1. 월별 운영 · 집행 현황',M,y1,24,{bold:true});
  var cw=widths([0.08,0.13,0.11,0.13,0.11,0.12,0.16,0.16],CW);
  var ty=y1+26, hh=56, rh=54;
  var head=[{t:'월',bold:true,fill:'#f1f0ea'},{t:'2호 일지',bold:true,fill:'#f1f0ea',size:17},{t:'기록 건',bold:true,fill:'#f1f0ea',size:17},
            {t:'3호 송영',bold:true,fill:'#f1f0ea',size:17},{t:'4호 차량',bold:true,fill:'#f1f0ea',size:17},
            {t:'6호 지출',bold:true,fill:'#f1f0ea',size:17},{t:'진행비',bold:true,fill:'#f1f0ea',size:17},
            {t:'7호 대조',bold:true,fill:'#f1f0ea',size:17}];
  tableRow(M,ty,cw,hh,head);
  d.months.forEach(function(ms,i){
    var ry=ty+hh+i*rh;
    var pcColor=(!ms.expN)?'#333':(ms.progPct<10?'#9c6a15':(ms.progPct>15?'#a8412f':'#0f6b57'));
    tableRow(M,ry,cw,rh,[
      {t:String(ms.month),bold:true},
      {t:ms.recs?(ms.days+'일'):'—',mono:true},
      {t:ms.recs?(ms.recs+'건'):'—',mono:true,color:'#666'},
      {t:ms.trH>0?(fH(ms.trH)+'h'):'—',mono:true},
      {t:ms.vdays?(ms.vdays+'일'):'—',mono:true,color:'#666'},
      {t:ms.expN?(ms.expN+'건'):'—',mono:true},
      {t:ms.expN?(ms.progPct.toFixed(1)+'%'):'—',mono:true,bold:true,color:pcColor},
      {t:ms.payN?(ms.payN+'건'):'—',mono:true}
    ]);
  });
  var totY=ty+hh+12*rh;
  var t=d.totals;
  tableRow(M,totY,cw,56,[
    {t:'합계',bold:true,fill:'#f7f6f0'},{t:t.days+'일',bold:true,fill:'#f7f6f0',mono:true},
    {t:t.recs+'건',bold:true,fill:'#f7f6f0',mono:true},{t:fH(t.trH)+'h',bold:true,fill:'#f7f6f0',mono:true},
    {t:t.vdays+'일',bold:true,fill:'#f7f6f0',mono:true},{t:t.expN+'건',bold:true,fill:'#f7f6f0',mono:true},
    {t:(t.income>0?t.progPct.toFixed(1)+'%':'—'),bold:true,fill:'#f7f6f0',mono:true},
    {t:t.payN+'건',bold:true,fill:'#f7f6f0',mono:true}
  ]);

  /* ② 5대 영역 */
  var y2=totY+56+52;
  tx('2. 5대 영역 구비 현황',M,y2,24,{bold:true});
  var aw=widths([0.06,0.38,0.11,0.11,0.34],CW);
  var ay=y2+26, ah=54, arh=62;
  tableRow(M,ay,aw,ah,[
    {t:'번호',bold:true,fill:'#f1f0ea',size:17},{t:'영역',bold:true,fill:'#f1f0ea',size:18},
    {t:'상태',bold:true,fill:'#f1f0ea',size:18},{t:'충족도',bold:true,fill:'#f1f0ea',size:18},
    {t:'비고',bold:true,fill:'#f1f0ea',size:18}
  ]);
  d.areas.forEach(function(a,i){
    var st=(a.level==='ok'?'충족':(a.level==='warn'?'보완':(a.level==='wait'?'예정':'미비')));
    var col=(a.level==='ok'?'#0f6b57':(a.level==='warn'?'#9c6a15':'#a8412f'));
    var note=(a.missHtml||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
    tableRow(M,ay+ah+i*arh,aw,arh,[
      {t:a.no,mono:true,color:'#666'},
      {t:a.title,align:'left',size:17},
      {t:st,bold:true,color:col,size:18},
      {t:a.pct.toFixed(1)+'%',mono:true,bold:true},
      {t:note?pFit(ctx,note,CW*0.34-24):'—',align:'left',size:15,color:'#444'}
    ]);
  });

  /* ③ 종합 의견 */
  var y3=ay+ah+5*arh+50;
  tx('3. 종합 의견',M,y3,24,{bold:true});
  var open=d.areas.filter(function(a){ return a.level!=='ok'&&a.level!=='wait'; });
  var line=d.year+'년 연간 준비율은 '+d.pct.toFixed(1)+'%로 "'+d10LevelLbl(d.level)+'" 단계입니다. ';
  if(!open.length) line+='5대 영역이 모두 충족되어 연말 제출 서류를 그대로 인쇄할 수 있습니다.';
  else line+='보완이 필요한 영역은 '+open.map(function(a){ return a.tag+'('+a.pct.toFixed(1)+'%)'; }).join(', ')+'입니다. 아래 근거 화면에서 누락분을 보완한 뒤 다시 출력하세요.';
  exWrap(ctx,line,M+18,y3+38,CW-36,28,18,{maxLines:5});
  var boxY=y3+30, boxH=Math.max(120,28*3+40);
  bx(M,boxY,CW,boxH,null);

  /* 확인 서명란 */
  var sgY=boxY+boxH+56;
  tx('확 인',M+18,sgY,22,{bold:true});
  var lineY=sgY+96;
  var colW=Math.round((CW-36)/3);
  ['센터장','담당자','확인일'].forEach(function(lb,i){
    var x=M+18+i*colW;
    tx(lb,x,lineY-46,17,{color:'#444'});
    exHLine(ctx,x+70,lineY+colW-90,lineY,'#333',1.4);
    if(i===2) tx(d10Today().replace(/-/g,'. ')+'.',x+76,lineY-16,17,{align:'left',color:'#333'});
  });

  tx('생성 '+d10Stamp()+' · 위밀리 활동일지 연간마감 10호',M,H-56,15,{color:'#777'});
  tx('1 / 1',W-M,H-56,15,{align:'right',color:'#777'});
  return true;
}
function d10PosterOpen(){
  var d=D10DATA||(D10DATA=d10Build(d10Year()));
  var cv=$('#d10cv');
  if(!d10DrawPoster(cv,d)){ toast('총괄표를 만들지 못했습니다'); return false; }
  var t=$('#d10PrevTitle');
  if(t) t.textContent='연간 모니터링 총괄표 · '+d.year+'년';
  var m=$('#d10PrevModal');
  if(m) m.hidden=false;
  try{ document.body.style.overflow='hidden'; }catch(e){}
  D10.poster=true;
  return true;
}
function d10PrevClose(){
  var m=$('#d10PrevModal');
  if(m) m.hidden=true;
  try{ document.body.style.overflow=''; }catch(e){}
  D10.poster=false;
  return true;
}
function d10SavePng(){
  var cv=$('#d10cv');
  if(!cv||typeof cv.toDataURL!=='function') return false;
  var url='';
  try{ url=cv.toDataURL('image/png'); }catch(e){ return false; }
  if(!url) return false;
  var d=D10DATA||{year:d10Year()};
  var name='연간모니터링총괄표_'+d.year+'.png';
  try{
    var a=document.createElement('a');
    a.href=url; a.download=name; a.rel='noopener';
    if(document.body&&document.body.appendChild) document.body.appendChild(a);
    a.click();
    setTimeout(function(){ try{ if(document.body&&document.body.removeChild) document.body.removeChild(a); }catch(e){} },2000);
  }catch(e){ return false; }
  toast('총괄표 이미지를 저장했습니다');
  return true;
}
function d10PrintPoster(){
  var area=$('#d10PrintArea'), cv=$('#d10cv'), url='';
  try{ url=cv?cv.toDataURL('image/png'):''; }catch(e){ url=''; }
  if(!area||!url) return false;
  area.innerHTML='<img src="'+url+'" alt="연간 모니터링 총괄표">';
  area.hidden=false;
  try{ document.body.classList.add('d10printing'); }catch(e){}
  try{ if(window.print) window.print(); }catch(e){}
  try{
    window.onafterprint=function(){
      area.hidden=true; area.innerHTML='';
      try{ document.body.classList.remove('d10printing'); }catch(e){}
      window.onafterprint=null;
    };
  }catch(e){}
  return true;
}

/* ── 연간 제출서류 일괄 인쇄 ── */
function d10PageHTML(d,k){
  var page=null;
  D10_PAGES.forEach(function(p){ if(p.k===k) page=p; });
  if(!page) return '';
  var h='<section class="d10A" data-d10page="'+k+'">';
  h+='<div class="d10Ah"><span>'+esc(d.org)+'</span><span>'+d.year+'년 연간마감 10호</span></div>';
  h+='<h1>'+esc(page.title)+'</h1>';
  h+='<p class="d10Asub">대상 기간 '+esc(d10PeriodTxt(d))+' · 작성일 '+d.today.replace(/-/g,'. ')+'.</p>';
  if(k==='p12'){
    h+='<table><thead><tr><th style="width:12%">월</th><th style="width:20%">활동계획</th><th style="width:18%">기록 일수</th><th style="width:18%">기록 건수</th><th>비고</th></tr></thead><tbody>';
    d.months.forEach(function(ms){
      var fut=ms.month>d.elapsed;
      h+='<tr><td class="c">'+ms.month+'월</td><td class="c">'+(fut?'예정':((d.plans&&d.plans[ms.ym])?'○':'✕'))+'</td>'+
         '<td class="r">'+(ms.days?ms.days+'일':'-')+'</td><td class="r">'+(ms.recs?ms.recs+'건':'-')+'</td>'+
         '<td class="'+(ms.recs?'':'miss')+'">'+(ms.recs?'':'기록 없음')+'</td></tr>';
    });
    h+='<tr><td class="c">합계</td><td class="c">-</td><td class="r">'+d.totals.days+'일</td><td class="r">'+d.totals.recs+'건</td><td></td></tr>';
    h+='</tbody></table>';
  }else if(k==='p34'){
    h+='<table><thead><tr><th style="width:14%">월</th><th style="width:24%">송영 인정시간</th><th style="width:20%">송영 기록일</th><th style="width:20%">차량운행일</th><th>비고</th></tr></thead><tbody>';
    d.months.forEach(function(ms){
      var fut=ms.month>d.elapsed;
      h+='<tr><td class="c">'+ms.month+'월</td><td class="r">'+(ms.trH>0?fH(ms.trH)+'h':'-')+'</td>'+
         '<td class="r">'+(ms.trRecs?ms.trRecs+'일':'-')+'</td><td class="r">'+(ms.vdays?ms.vdays+'일':'-')+'</td>'+
         '<td class="'+(fut||(ms.trRecs&&(!d.vids.length||ms.vdays))?'':'miss')+'">'+(fut?'예정':(ms.trRecs&&(!d.vids.length||ms.vdays)?'':'누락'))+'</td></tr>';
    });
    h+='<tr><td class="c">합계</td><td class="r">'+fH(d.totals.trH)+'h</td><td class="r">'+d.totals.trRecs+'일</td><td class="r">'+d.totals.vdays+'일</td><td></td></tr>';
    h+='</tbody></table>';
  }else if(k==='p6'){
    h+='<table><thead><tr><th style="width:12%">월</th><th style="width:16%">지출 건수</th><th style="width:20%">진행비 집행</th><th style="width:20%">수입 기준액</th><th style="width:14%">진행비율</th><th>판정</th></tr></thead><tbody>';
    d.months.forEach(function(ms){
      var fut=ms.month>d.elapsed;
      var j=(!ms.expN)?(fut?'예정':'지출 없음'):(ms.progPct<10?'10% 미달':(ms.progPct>15?'15% 초과':'적정'));
      var cls=(!ms.expN&&!fut)?'miss':((ms.expN&&(ms.progPct<10||ms.progPct>15))?'miss':'ok');
      h+='<tr><td class="c">'+ms.month+'월</td><td class="r">'+(ms.expN?ms.expN+'건':'-')+'</td>'+
         '<td class="r">'+(ms.prog?comma(ms.prog)+'원':'-')+'</td><td class="r">'+(ms.income?comma(ms.income)+'원':'-')+'</td>'+
         '<td class="r">'+(ms.expN?ms.progPct.toFixed(1)+'%':'-')+'</td><td class="c '+cls+'">'+j+'</td></tr>';
    });
    h+='<tr><td class="c">합계</td><td class="r">'+d.totals.expN+'건</td><td class="r">'+comma(d.totals.prog)+'원</td><td class="r">'+comma(d.totals.income)+'원</td><td class="r">'+(d.totals.income>0?d.totals.progPct.toFixed(1)+'%':'-')+'</td><td></td></tr>';
    h+='</tbody></table>';
  }else if(k==='p8'){
    var q=d10A4Parts(d.year);
    var a4=null;
    d.areas.forEach(function(a){ if(a.key==='a4') a4=a; });
    h+='<table><thead><tr><th style="width:34%">항목</th><th>내용</th><th style="width:12%">상태</th></tr></thead><tbody>';
    h+='<tr><td>협력기관 협약 (22·23호)</td><td>유효한 협약 <b>'+q.pOk+'</b>곳 / 등록 '+q.partners.length+'곳</td>'+
       '<td class="c '+(q.pOk?'ok':'miss')+'">'+(q.pOk?'충족':'보완')+'</td></tr>';
    h+='<tr><td>안전·인권교육 (연 2회)</td><td>'+esc(q.eduTxt.join(' / '))+'</td>'+
       '<td class="c '+(q.eduOk===6?'ok':'miss')+'">'+q.eduOk+'/6</td></tr>';
    h+='<tr><td>제공인력 서류 (29호)</td><td>'+esc(q.staffTxt.length?q.staffTxt.join(' / '):'인력 미등록')+'</td>'+
       '<td class="c '+(q.sNeed>0&&q.sOk===q.sNeed?'ok':'miss')+'">'+q.sOk+'/'+q.sNeed+'</td></tr>';
    h+='</tbody></table>';
    if(a4&&a4.missHtml){
      h+='<p class="d10Asub" style="text-align:left">'+esc(a4.missHtml.replace(/<[^>]*>/g,' '))+'</p>';
    }
  }else if(k==='p9'){
    h+='<table><thead><tr><th style="width:18%">이용자</th><th style="width:26%">계약·동의 4종</th><th style="width:18%">지원계획</th><th style="width:18%">평가</th><th>사고보고</th></tr></thead><tbody>';
    var accs=acc9List().filter(function(a){ return String(a.when||a.createdAt||'').slice(0,4)===String(d.year); });
    d.codes.forEach(function(c){
      var cc=d9ConsCount(c), isp=d9IspState(c);
      var acc=accs.filter(function(a){ return a.code===c; }).length;
      h+='<tr><td class="c">'+esc(c)+'</td><td class="c '+(cc.done===4?'ok':'miss')+'">'+cc.done+'/4</td>'+
         '<td class="c '+(isp.plan?'ok':'miss')+'">'+(isp.plan?'완료':'미비')+'</td>'+
         '<td class="c '+(isp.evald?'ok':'miss')+'">'+(isp.evald?'완료':'미비')+'</td>'+
         '<td class="c">'+(acc?acc+'건':'해당 없음')+'</td></tr>';
    });
    h+='</tbody></table>';
  }
  h+='<p class="d10Af">위밀리 활동일지 · 연간마감 10호에서 생성 · '+d10Stamp()+'</p></section>';
  return h;
}
function d10BatchPrint(){
  var d=D10DATA||(D10DATA=d10Build(d10Year()));
  var picked=D10_PAGES.filter(function(p){ return d10SelOn(p.k); });
  if(!picked.length){ toast('인쇄할 항목을 하나 이상 선택해 주세요'); return false; }
  var area=$('#d10PrintArea');
  if(!area) return false;
  var html='';
  picked.forEach(function(p){ html+=d10PageHTML(d,p.k); });
  area.innerHTML=html;
  area.hidden=false;
  try{ document.body.classList.add('d10printing'); }catch(e){}
  try{ if(window.print) window.print(); }catch(e){}
  try{
    window.onafterprint=function(){
      area.hidden=true; area.innerHTML='';
      try{ document.body.classList.remove('d10printing'); }catch(e){}
      window.onafterprint=null;
    };
  }catch(e){}
  return true;
}

/* ── 백업 · 복원 ── */
function d10BackupMap(){
  var map={};
  d10Keys().forEach(function(k){
    var v=lsGet(k);
    if(v!==null) map[k]=v;
  });
  return map;
}
function d10BackupText(){
  var map=d10BackupMap();
  return JSON.stringify({app:'wemily-activity-log',version:1,exportedAt:d10Stamp(),keys:map},null,1);
}
function d10Download(name,text,mime){
  var url='';
  try{
    if(typeof Blob!=='undefined'&&typeof URL!=='undefined'&&URL.createObjectURL){
      url=URL.createObjectURL(new Blob([String(text)],{type:mime||'application/json;charset=utf-8'}));
    }
  }catch(e){ url=''; }
  if(!url){
    try{ url='data:'+(mime||'application/json')+';charset=utf-8,'+encodeURIComponent(String(text)); }
    catch(e){ return false; }
  }
  try{
    var a=document.createElement('a');
    a.href=url; a.download=name; a.rel='noopener';
    if(document.body&&document.body.appendChild) document.body.appendChild(a);
    a.click();
    setTimeout(function(){
      try{ if(document.body&&document.body.removeChild) document.body.removeChild(a); }catch(e){}
      try{ if(url.indexOf('blob:')===0&&typeof URL!=='undefined'&&URL.revokeObjectURL) URL.revokeObjectURL(url); }catch(e){}
    },2000);
    return true;
  }catch(e){ return false; }
}
function d10Backup(){
  var map=d10BackupMap(), n=0;
  Object.keys(map).forEach(function(k){ n++; });
  if(!n){ toast('백업할 저장값이 없습니다'); return false; }
  var name='wemily-backup-'+d10Now()+'.json';
  var ok=d10Download(name,d10BackupText(),'application/json');
  D10.err=''; D10.pending=null;
  D10.info=ok?(n+'개 값을 '+name+' 파일로 내보냈습니다'):'백업 파일을 만들지 못했습니다';
  renderD10();
  toast(ok?('백업 파일을 만들었습니다 · '+n+'개 값'):'백업 파일을 만들지 못했습니다');
  return ok;
}
function d10ParseBackup(text){
  var s=String(text==null?'':text);
  if(!trimS(s)) return {ok:false,err:'빈 파일입니다.'};
  var o=null;
  try{ o=JSON.parse(s); }catch(e){ return {ok:false,err:'JSON 형식이 아닙니다.'}; }
  if(!o||typeof o!=='object'||Array.isArray(o)) return {ok:false,err:'백업 파일 형식이 아닙니다.'};
  var map=null, app='', exportedAt='';
  if('keys' in o&&o.keys&&typeof o.keys==='object'&&!Array.isArray(o.keys)){
    map=o.keys;
    app=String(o.app||'');
    exportedAt=String(o.exportedAt||'');
  }else if('keys' in o){
    return {ok:false,err:'keys 항목이 객체가 아닙니다.'};
  }else{
    map=o;
  }
  var keys={}, n=0, bad=0, skip=0, over=0;
  Object.keys(map).forEach(function(k){
    if(!isAppKey(k)){ skip++; return; }
    var v=map[k];
    if(typeof v!=='string'){ bad++; return; }
    keys[k]=v; n++;
  });
  if(bad) return {ok:false,err:'값이 문자열이 아닌 항목이 '+bad+'개 있어 복원할 수 없습니다.'};
  if(!n) return {ok:false,err:'wemily 저장값(wemily.v1.* · wemily.after.v1.*)이 없습니다.'};
  Object.keys(keys).forEach(function(k){ if(lsGet(k)!==null) over++; });
  return {ok:true,keys:keys,count:n,over:over,skip:skip,app:app,exportedAt:exportedAt,
    label:(exportedAt?exportedAt+' 백업':'백업 파일')};
}
function d10ReceiveBackup(text){
  var p=d10ParseBackup(text);
  if(!p.ok){
    D10.pending=null; D10.err=p.err; D10.info='';
    renderD10();
    toast('복원하지 않았습니다 — '+p.err);
    return false;
  }
  D10.err=''; D10.info=''; D10.pending=p;
  renderD10();
  return true;
}
function d10ReadFile(f){
  if(!f) return false;
  try{
    if(typeof FileReader==='undefined'){ D10.err='이 환경에서는 파일을 읽을 수 없습니다.'; renderD10(); return false; }
    var fr=new FileReader();
    fr.onload=function(){ d10ReceiveBackup(fr.result); };
    fr.onerror=function(){ D10.err='파일을 읽지 못했습니다.'; renderD10(); };
    fr.readAsText(f);
    return true;
  }catch(e){
    D10.err='파일을 읽지 못했습니다.';
    renderD10();
    return false;
  }
}
function d10ApplyBackup(){
  var p=D10.pending;
  if(!p||!p.ok) return false;
  var ok=0, fail=0;
  Object.keys(p.keys).forEach(function(k){ if(lsSet(k,p.keys[k])) ok++; else fail++; });
  D10.pending=null; D10.err='';
  D10.info=ok+'개 값을 파일에서 복원했습니다'+(fail?(' · '+fail+'개 실패'):'');
  D10DATA=null;
  try{ if(typeof planDoc!=='undefined') planDoc=readPlan(state.pym,planGroup); }catch(e){}
  renderD10();
  toast(fail?'일부 값을 복원하지 못했습니다':('백업에서 '+ok+'개 값을 복원했습니다'));
  return ok>0;
}

/* ── 10호 이벤트 ── */
function onD10Click(ev){
  if(!ev||!ev.target||!ev.target.closest) return false;
  var el;
  if(state.cat==='center'&&state.mode==='d10'){
    if(ev.target.closest('#prevM')){ d10ShiftYear(-1); renderD10(); return true; }
    if(ev.target.closest('#nextM')){ d10ShiftYear(1); renderD10(); return true; }
  }
  el=ev.target.closest('[data-d10jump]');
  if(el){
    var v=String(el.getAttribute('data-d10jump')||''), q=v.split('|');
    d10Jump(q[0],q[1]||'');
    return true;
  }
  if(ev.target.closest('#d10Poster')) return d10PosterOpen();
  if(ev.target.closest('#d10PrevClose')) return d10PrevClose();
  if(ev.target.closest('#d10Png')) return d10SavePng();
  if(ev.target.closest('#d10PrintOne')) return d10PrintPoster();
  if(ev.target.closest('#d10BatchPrint')) return d10BatchPrint();
  if(ev.target.closest('#d10Backup')) return d10Backup();
  if(ev.target.closest('#d10RestoreGo')) return d10ApplyBackup();
  if(ev.target.closest('#d10RestoreNo')){ D10.pending=null; D10.err=''; renderD10(); return true; }
  return false;
}
function onD10Change(ev){
  var t=ev&&ev.target;
  if(!t||!t.id) return false;
  var id=String(t.id||'');
  if(id==='d10year'){
    if(d10SetYear(t.value)){ renderD10(); }
    return true;
  }
  if(id.indexOf('d10sel-')===0){
    var k=id.slice(7);
    var on=(typeof t.checked==='boolean')?t.checked:!d10SelOn(k);
    if(d10SetSel(k,on)){
      var to=$('#d10tools');
      if(to) to.innerHTML=d10ToolsHTML(D10DATA||d10Build(d10Year()));
    }
    return true;
  }
  if(id==='d10file'){
    var f=(t.files&&t.files.length)?t.files[0]:null;
    if(f) d10ReadFile(f);
    return true;
  }
  return false;
}

/* ══════════ 시작 ══════════ */
/* 고정 오버레이(시트·모달·토스트·하단 바)가 다른 화면 안에 중첩되면 그 화면이
   hidden일 때 같이 사라져 버린다(2026-12-12 1·2호 시트 미표시 사고: #d10wrap의
   닫는 태그 누락). 태그 구조가 다시 틀어져도 화면이 막히지 않도록 body로 옮겨 둔다. */
function ensureOverlays(){
  try{
    var ids=['psheet','sheet','planBar','toast','bulkModal','ovModal','trModal','vModal',
             'd13Modal','d13PrintArea','d10PrevModal','d10PrintArea','doc9PrevModal','doc9PrintArea',
             'd8FormModal','ccModal','tdaywrap'];
    for(var i=0;i<ids.length;i++){
      var n=document.getElementById(ids[i]);
      if(n&&n.parentNode&&n.parentNode!==document.body) document.body.appendChild(n);
    }
  }catch(e){}
}
function boot(){
  /* 저장된 서비스 모드(🌞/🎒)를 먼저 읽어 열쇠 접두어를 맞춘다 — 읽기만 하고 저장하지 않는다 */
  try{ var m0=lsGet(MODE_KEY); SVC_MODE=(m0==='after')?'after':'week'; }catch(e){ SVC_MODE='week'; }
  applyStore();
  wmLogoLoad();
  ensureOverlays();
  var c=ssGet('code'); if(c) state.code=c;
  var lg=ssGet('lg'); if(lg) state.lg=lg;
  var y=ssGet('ym');
  if(y&&/^\d{4}-\d{2}$/.test(y)){ state.ym=y; }
  else{
    var now=new Date();
    state.ym=now.getFullYear()+'-'+p2(now.getMonth()+1);
    if(now.getFullYear()===2026&&now.getMonth()+1===12) state.ym='2026-12';
  }
  var pm=ssGet('pym');
  if(pm&&/^\d{4}-\d{2}$/.test(pm)) state.pym=pm;
  else state.pym=nextYm(state.ym);
  state.mode=(ssGet('mode')==='log')?'log':((ssGet('mode')==='tr')?'tr':((ssGet('mode')==='veh')?'veh':((ssGet('mode')==='eval')?'eval':'plan')));
  state.cat=(ssGet('cat')==='center')?'center':((ssGet('cat')==='today')?'today':'user');
  /* 진입 역할 — 웹앱은 항상 제공인력(전담관리로 올라가는 길은 비밀번호뿐, 새로 열어도 기억하지 않는다).
     미니앱은 예전처럼 이 기기에 기억된 역할을 그대로 쓴다. */
  if(ADMIN_PIN_ENABLED){
    PROLE='staff'; try{ ssSet('role','staff'); }catch(e){}
    adminGateBind();
  }else{
    PROLE=(ssGet('role')==='staff')?'staff':'boss';
  }
  if(state.cat==='center'){ var cm0=ssGet('cmode'); state.mode=(cm0==='mon7'||cm0==='docs8'||cm0==='docs9'||cm0==='d10')?cm0:'exp6'; }
  if(ADMIN_PIN_ENABLED&&state.cat==='center'&&state.mode!=='docs9'){ state.cat='today'; ssSet('cat','today'); }
  var codes=getCodes();
  if(codes.indexOf(state.code)<0) state.code=codes[0]||'U01';
  var pg=ssGet('pgid');
  var gs=getGroups();
  planGroup=(pg&&groupById(pg))?pg:gs[0].id;
  refreshActLabels();
  planDoc=readPlan(state.pym,planGroup);
  if(state.cat==='today'){ renderMode(); return; }
  renderAll();
  renderMode();
}
/* 웹앱 동기화 계층이 서버 값을 반영한 뒤 화면을 다시 그릴 수 있도록 노출 */
try{ window.__WM_BOOT=boot; window.__WM_STORE=STORE; }catch(e){}
boot();
