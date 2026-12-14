/* ═══════════════════════════════════════════════════════════════════════
   위밀리 활동일지 — calculator.js : 시간 · 금액 계산
   · 원래 index.html 한 파일의 IIFE 안에 있던 코드를 그대로 옮겼다.
     함수·변수 이름을 하나도 바꾸지 않아 기존 동작이 그대로 유지된다.
   · statsOf · dayInfo · totals (인정시간·송영·합계 · 하루 정보 · 월 합계)
   · fitBlocks — 결제 인정구간이 바뀔 때 시간표 항목 보정
   · 주간 기본/확장 · 방과후 그룹단가(TRG·TRG_AFTER·EXP_RATE_DEF)와 연도별 단가 읽기/쓰기
   · 금액 서식(comma·korAmount·expMoney) · 바우처 단가(expRateFor)
   ═══════════════════════════════════════════════════════════════════════ */
'use strict';
/* ══════════ 계산 ══════════ */
function statsOf(d){
  var absent=(d.st==='absent');
  var ws=mins(d.ws), we=mins(d.we);
  if(we<ws) we=ws;
  var bi=0,bo=0,bc=0;
  var blocks=(d.b||[]).map(function(b){
    var h=Math.max(0,Math.min(we,mins(b.e))-Math.max(ws,mins(b.s)))/60;
    if(!absent){
      if(b.c==='coop') bc+=h; else if(b.c==='out') bo+=h; else bi+=h;
    }
    return {h:(absent?0:h),raw:(Math.max(0,mins(b.e)-mins(b.s))/60)};
  });
  var tr=0,ai=0,ao=0,ac=0;
  if(!absent){
    ai=Number(d.adj&&d.adj.in)||0; ao=Number(d.adj&&d.adj.out)||0; ac=Number(d.adj&&d.adj.coop)||0;
    tr=(d.tr==='round')?1:((d.tr==='one'||d.tr==='am'||d.tr==='pm')?0.5:0);
  }
  var i=r1(Math.max(0,bi+ai)), o=r1(Math.max(0,bo+ao)), c=r1(Math.max(0,bc+ac));
  return {blocks:blocks,bi:r1(bi),bo:r1(bo),bc:r1(bc),i:i,o:o,c:c,tr:tr,tot:r1(i+o+c),win:r1(Math.max(0,we-ws)/60),absent:absent};
}

/* 결제 인정시간이 바뀌면 시간표 항목의 시작·종료 시각을 새 구간에 맞춘다.
   - 시작·종료가 같은 폭으로 움직이면 시간표 전체를 그만큼 옮긴다.
   - 지각/조기하원처럼 한쪽만 잘리면 구간 밖 항목을 정리하고 경계에 걸친 항목을 자른다.
   - 구간이 늘어나면 구간 끝에 붙어 있던 첫/마지막 항목을 새 경계까지 늘린다. */
function hmm(m){
  m=Math.round(m);
  if(m<0) m=0;
  if(m>23*60+59) m=23*60+59;
  return p2(Math.floor(m/60))+':'+p2(m%60);
}
function fitBlocks(list,ws0,we0,ws1,we1){
  var W0=mins(ws0),E0=mins(we0),W1=mins(ws1),E1=mins(we1);
  var out=(list||[]).map(function(b){
    return {s:b.s,e:b.e,t:b.t||'',c:b.c||'in',o:b.o||''};
  });
  if(E1<=W1) return out;
  if(W0===W1&&E0===E1) return out;
  function clipWin(){
    out=out.filter(function(b){ return mins(b.e)>W1 && mins(b.s)<E1; });
    out.forEach(function(b){
      if(mins(b.s)<W1) b.s=hmm(W1);
      if(mins(b.e)>E1) b.e=hmm(E1);
    });
  }
  if((W1-W0)===(E1-E0)){
    var d=W1-W0;
    out.forEach(function(b){ b.s=hmm(mins(b.s)+d); b.e=hmm(mins(b.e)+d); });
    clipWin();
  }else{
    /* 앞쪽 경계 */
    if(W1>W0){
      out=out.filter(function(b){ return mins(b.e)>W1; });
      out.forEach(function(b){ if(mins(b.s)<W1) b.s=hmm(W1); });
    }else if(W1<W0 && out.length && mins(out[0].s)===W0){
      out[0].s=hmm(W1);
    }
    /* 뒤쪽 경계 */
    if(E1<E0){
      out=out.filter(function(b){ return mins(b.s)<E1; });
      out.forEach(function(b){ if(mins(b.e)>E1) b.e=hmm(E1); });
    }else if(E1>E0 && out.length && mins(out[out.length-1].e)===E0){
      out[out.length-1].e=hmm(E1);
    }
  }
  return out.filter(function(b){ return mins(b.e)>mins(b.s); });
}

function dayInfo(date){
  var svc=SERVICES[getSvcKey()];
  var saved=readDay(date);
  var preset=predicate(date);
  var d=saved||preset||blankDay(svc);
  var st=statsOf(d);
  st.date=date; st.d=d; st.operated=(!!saved||!!preset); st.saved=!!saved;
  return st;
}

function totals(){
  var svc=SERVICES[getSvcKey()];
  var t={i:0,o:0,c:0,tr:0,list:[],abs:0,days:0,edited:0};
  daysOfMonth(state.ym).forEach(function(date){
    var inf=dayInfo(date);
    t.list.push(inf);
    if(inf.absent) t.abs++;
    if(inf.tot>0) t.days++;
    if(inf.saved) t.edited++;
    t.i+=inf.i; t.o+=inf.o; t.c+=inf.c; t.tr+=inf.tr;
  });
  t.i=r1(t.i); t.o=r1(t.o); t.c=r1(t.c); t.tr=r1(t.tr);
  t.act=r1(t.i+t.o+t.c);
  t.grand=r1(t.act+t.tr);
  t.ratio=svc.target?(t.o+t.c)/svc.target*100:0;
  t.actRatio=svc.target?t.act/svc.target*100:0;
  t.trRatio=svc.tmax?t.tr/svc.tmax*100:0;
  t.grandRatio=svc.target?t.grand/svc.target*100:0;
  return t;
}
var TRG={two:{label:'2인그룹',price:16620},three:{label:'3인그룹',price:13300}};
/* 방과후활동 2026년 그룹단가(2인 17,270원 · 3인 90% 15,540원) — 저장된 단가가 없을 때만 쓴다 */
var TRG_AFTER={two:{label:'2인그룹',price:17270},three:{label:'3인그룹',price:15540}};
function trgDef(){ return modeIsAfter()?TRG_AFTER:TRG; }
function comma(n){
  n=Math.round(Number(n)||0);
  var s=String(Math.abs(n)), out='';
  while(s.length>3){ out=','+s.slice(-3)+out; s=s.slice(0,-3); }
  return (n<0?'−':'')+s+out;
}
function trPriceKey(y){ return STORE+'trprice.'+y; }
function readTrPrice(y){
  y=parseInt(y,10)||trYear();
  for(var k=y;k>=y-30;k--){
    var raw=lsGet(trPriceKey(k));
    if(raw){
      try{
        var o=JSON.parse(raw);
        if(o&&typeof o==='object'){
          return {two:Math.round(Number(o.two)||trgDef().two.price),
                  three:Math.round(Number(o.three)||trgDef().three.price),
                  year:k,inherited:(k!==y),configured:true};
        }
      }catch(e){}
    }
  }
  return {two:trgDef().two.price,three:trgDef().three.price,year:y,inherited:false,configured:false};
}
function writeTrPrice(y,p){ lsSet(trPriceKey(y),JSON.stringify({two:Math.round(p.two),three:Math.round(p.three)})); }

/* 2026년 고시 시간당 단가 (예산편성단가 17,270원 · 30분 8,635원)
   · 주간활동 : 1인 집중 150%=25,910 · 2인 100%=17,270 · 3인 80%=13,820
   · 방과후활동: 1인 집중 150%=25,910 · 2인 100%=17,270 · 3인 90%=15,540 · 4인 80%=13,820 */
var EXP_RATE_DEF={one:25910,two:17270,three:13820};
var EXP_RATE_DEF_AFTER={one:25910,two:17270,three:15540,four:13820};
function expRateDef(){ return modeIsAfter()?EXP_RATE_DEF_AFTER:EXP_RATE_DEF; }
/* ── 금액·숫자 ── */
function expNum(v,d){
  if(typeof v==='number' && isFinite(v)) return v;
  var s=String(v==null?'':v).replace(/[^0-9.\-]/g,'');
  if(s===''||s==='-'||s==='.') return (d===undefined?0:d);
  var n=parseFloat(s);
  return isFinite(n)?n:(d===undefined?0:d);
}
function expMoney(n){ return comma(Math.round(Number(n)||0)); }
var KOR_D=['','일','이','삼','사','오','육','칠','팔','구'];
var KOR_U=['','십','백','천'];
function korGroup4(n){
  var out='';
  for(var i=3;i>=0;i--){
    var d=Math.floor(n/Math.pow(10,i))%10;
    if(d) out+=KOR_D[d]+KOR_U[i];
  }
  return out;
}
function korAmount(n){
  n=Math.round(Math.abs(Number(n)||0));
  if(!n) return '영';
  var eok=Math.floor(n/1e8), man=Math.floor((n%1e8)/1e4), won=n%1e4;
  var out='';
  if(eok) out+=(eok===1?'일':korGroup4(eok))+'억';
  if(man) out+=(man===1?'일':korGroup4(man))+'만';
  if(won) out+=korGroup4(won);
  return out;
}
function expKorWon(n){ return '일금 '+korAmount(n)+'원정'; }

/* ── 단가 (연도별) ── */
function expYearOf(ym){ return parseInt(String(ym||'').slice(0,4),10)||new Date().getFullYear(); }
function expRateKey(y){ return STORE+'rate6.'+y; }
function expRateAltKey(y){ return STORE+'trprice6.'+y; }
function expReadRate(y){
  var d=expRateDef();
  var out={one:d.one,two:d.two,three:d.three};
  if(d.four) out.four=d.four;
  var keys=[expRateKey(y),expRateAltKey(y)];
  for(var i=0;i<keys.length;i++){
    var raw=lsGet(keys[i]);
    if(!raw) continue;
    try{
      var o=JSON.parse(raw);
      if(o&&typeof o==='object'){
        ['one','two','three','four'].forEach(function(f){ var n=Number(o[f]); if(n>0&&out[f]!==undefined) out[f]=Math.round(n); });
        return out;
      }
    }catch(e){}
  }
  return out;
}
function expWriteRate(y,o){
  var w={one:Math.max(0,Math.round(Number(o.one)||0)),
         two:Math.max(0,Math.round(Number(o.two)||0)),
         three:Math.max(0,Math.round(Number(o.three)||0))};
  if(o&&o.four!==undefined) w.four=Math.max(0,Math.round(Number(o.four)||0));
  return lsSet(expRateKey(y),JSON.stringify(w));
}

/* ── 2호 활동일지 → 바우처 수입 ── */
function expGroupSize(code){
  var g=groupOfCode(code);
  return g?Math.max(1,g.members.length):1;
}
/* 이용자 바우처 유형(1인집중·2인그룹·3인그룹)이 있으면 그 단가를 먼저 쓴다.
   유형을 정하지 않은 이용자만 예전처럼 그룹 인원으로 정한다(기존 계산 100% 호환). */
function expRateFor(code,y){
  var r=expReadRate(y), n=expGroupSize(code), k=getVtype(code);
  if(k && r[k]!==undefined) return r[k];
  if(n<=1) return r.one;
  if(n===2) return r.two;
  if(n>=4 && r.four!==undefined) return r.four;   /* 방과후 4인 그룹은 80% 단가 */
  return r.three;
}
