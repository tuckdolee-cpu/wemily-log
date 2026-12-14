/* ═══════════════════════════════════════════════════════════════════════
   위밀리 활동일지 — evaluation.js : 월말평가 · 학부모 알림장 (5호)
   · 원래 index.html 한 파일의 IIFE 안에 있던 코드를 그대로 옮겼다.
     함수·변수 이름을 하나도 바꾸지 않아 기존 동작이 그대로 유지된다.
   · 2호 기록 → 영역별 평가 · 알림장 문구 · 미리보기/인쇄
   ═══════════════════════════════════════════════════════════════════════ */
'use strict';
/* ══════════ 5호: 월말평가 · 학부모 알림장 ══════════
   2호 활동일지의 실제 수행 기록(결석 제외, 등·하교·점심·쉬는시간 제외)을 영역별로 묶고,
   관찰 태그·짧은 메모로 학부모 알림장 문구를 만든다.
   저장: wemily.v1.eval5.{코드}.{YYYY-MM} */
var EVDOMS=[
  {key:'cog',   name:'인지활동',   short:'인지',  kws:['인지']},
  {key:'cook',  name:'조리활동',   short:'조리',  kws:['조리','요리','제과','베이킹']},
  {key:'self',  name:'자조활동',   short:'자조',  kws:['일상생활','자조']},
  {key:'music', name:'음악활동',   short:'음악',  kws:['음악','노래','연극','동요','악기','율동','합창']},
  {key:'art',   name:'미술활동',   short:'미술',  kws:['미술','그림','그리기','색칠','회화']},
  {key:'craft', name:'공예활동',   short:'공예',  kws:['공예','만들기']},
  {key:'phys',  name:'체육활동',   short:'체육',  kws:['체육','수영','운동','체조','심리운동','줄넘기','공놀이']},
  {key:'social',name:'외부·사회활동', short:'외부', kws:['외부','맛집','직업','나들이','농장','산책','체험','견학','지역']}
];
var EVDOM_MAP={}; EVDOMS.forEach(function(d){ EVDOM_MAP[d.key]=d; });
var EV_EXCL={'등교지도':1,'하교지도':1,'점심식사':1,'쉬는시간':1};
var EV_TAGS=[
  {key:'active',  label:'적극 참여'},
  {key:'interest',label:'흥미 보임'},
  {key:'guided',  label:'안내 따라 수행'},
  {key:'focus',   label:'집중 유지 어려움'},
  {key:'partial', label:'일부 지원 필요'},
  {key:'repeat',  label:'반복 안내 필요'},
  {key:'self',    label:'스스로 수행'},
  {key:'positive',label:'긍정적 태도'},
  {key:'finish',  label:'끝까지 참여'}
];
var EV_TAG_MAP={}; EV_TAGS.forEach(function(t){ EV_TAG_MAP[t.key]=t; });
var EV_POS={active:'활동에 적극적으로 참여하였으며',interest:'활동에 흥미를 보이며 참여하였으며',
  guided:'선생님의 안내에 따라 활동을 수행하였으며',self:'스스로 해 보려는 모습을 보였으며'};
var EV_LIM={focus:'집중 유지에는 다소 어려움이 있었으나',partial:'세부적인 수행에는 일부 지원이 필요하였으나',
  repeat:'반복적인 안내와 지원이 필요하였으나'};

function evKey(){ return STORE+'eval5.'+state.code+'.'+state.ym; }
function evKeyFor(code,ym){ return STORE+'eval5.'+code+'.'+ym; }
function evNorm(o){
  var out={ver:1,doms:{},extra:[],mv:{},disp:'',nameMode:'code'};
  if(o&&typeof o==='object'){
    if(o.doms&&typeof o.doms==='object'){
      Object.keys(o.doms).forEach(function(k){
        if(!EVDOM_MAP[k]) return;
        var v=o.doms[k]||{}, d={tags:[],memo:'',text:'',gen:'',on:null,acts:'',keywords:''};
        if(Array.isArray(v.tags)) v.tags.forEach(function(t){ if(t&&d.tags.indexOf(String(t))<0) d.tags.push(String(t)); });
        if(typeof v.memo==='string') d.memo=v.memo;
        if(typeof v.text==='string') d.text=v.text;
        if(typeof v.gen==='string') d.gen=v.gen;
        if(typeof v.on==='boolean') d.on=v.on;
        /* 5호 키워드 자동작성 — 예전에 저장된 값에는 없으므로 빈 문자열로 읽힌다(100% 호환) */
        if(typeof v.acts==='string') d.acts=v.acts;
        if(typeof v.keywords==='string') d.keywords=v.keywords;
        out.doms[k]=d;
      });
    }
    if(Array.isArray(o.extra)) o.extra.forEach(function(k){ if(EVDOM_MAP[k]&&out.extra.indexOf(k)<0) out.extra.push(k); });
    if(o.mv&&typeof o.mv==='object'){
      Object.keys(o.mv).forEach(function(k){
        var v=o.mv[k];
        if(v==='-'||EVDOM_MAP[v]) out.mv[k]=v;
      });
    }
    if(typeof o.disp==='string') out.disp=o.disp;
    if(o.nameMode==='name') out.nameMode='name';
  }
  return out;
}
function readEv(){
  var raw=lsGet(evKey());
  if(raw){ try{ var o=JSON.parse(raw); if(o&&typeof o==='object') return evNorm(o); }catch(e){} }
  return evNorm(null);
}
function readEvFor(code,ym){
  var raw=lsGet(evKeyFor(code,ym));
  if(raw){ try{ var o=JSON.parse(raw); if(o&&typeof o==='object') return evNorm(o); }catch(e){} }
  return evNorm(null);
}
function writeEv(o){ return lsSet(evKey(),JSON.stringify(evNorm(o))); }
function evPut(ev,key,patch){
  var e=ev.doms[key]||{};
  var d={tags:(Array.isArray(e.tags)?e.tags.slice():[]),memo:e.memo||'',text:e.text||'',
    gen:e.gen||'',on:(typeof e.on==='boolean'?e.on:null),
    acts:(typeof e.acts==='string'?e.acts:''),keywords:(typeof e.keywords==='string'?e.keywords:'')};
  if(patch) Object.keys(patch).forEach(function(k){ d[k]=patch[k]; });
  ev.doms[key]=d;
  return d;
}
function evSaveDomain(key,patch){ var ev=readEv(); evPut(ev,key,patch); writeEv(ev); return true; }

/* 활동 문자열 → 영역 · 세부활동명 */
function evDomOfWord(w){
  var s=String(w==null?'':w);
  if(!s) return '';
  for(var i=0;i<EVDOMS.length;i++){
    for(var j=0;j<EVDOMS[i].kws.length;j++){
      if(s.indexOf(EVDOMS[i].kws[j])>=0) return EVDOMS[i].key;
    }
  }
  return '';
}
function evSplit(t){
  var s=trimS(t);
  if(!s) return {dom:'',name:'',raw:''};
  var pa=parseAct(s), big=pa.big, detail=trimS(pa.detail);
  var name=detail||big||s, dom='';
  if(big) dom=evDomOfWord(big);
  if(!big){
    var m=s.match(/^([가-힣·]+)\s*[:：]\s*(.+)$/);
    if(m){
      var pd=evDomOfWord(m[1]);
      if(pd){ dom=pd; name=trimS(m[2])||s; }
      else name=trimS(m[2])||s;
    }
  }
  if(!dom) dom=evDomOfWord(name)||'social';
  return {dom:dom,name:name||s,raw:s};
}

/* 2호 한 달치 집계 */
function evProfileFor(code,ym){
  code=code||state.code; ym=ym||state.ym;
  var ev=readEvFor(code,ym), acts={}, notes=[], days=0, total=0;
  daysOfMonth(ym).forEach(function(date){
    var raw=lsGet(STORE+'day.'+code+'.'+ym+'.'+date);
    if(!raw) return;
    var o=null;
    try{ o=JSON.parse(raw); }catch(e){ return; }
    if(!o||typeof o!=='object') return;
    if(o.st==='absent') return;                 /* 결석일은 수행 기록이 없다 */
    days++;
    var nt=trimS(o.note);
    if(nt) notes.push({date:date,text:nt});
    (Array.isArray(o.b)?o.b:[]).forEach(function(b){
      var t=trimS(b&&b.t);
      if(!t) return;
      var pa=parseAct(t);
      if(EV_EXCL[pa.big]||EV_EXCL[t]) return;   /* 등·하교·점심·쉬는시간 제외 */
      var sp=evSplit(t);
      if(!sp.dom) return;
      if(Object.prototype.hasOwnProperty.call(ev.mv,sp.raw)){
        if(ev.mv[sp.raw]==='-') return;
        sp.dom=ev.mv[sp.raw];
      }
      if(!acts[sp.raw]) acts[sp.raw]={raw:sp.raw,name:sp.name,dom:sp.dom,dates:[]};
      if(acts[sp.raw].dates.indexOf(date)<0) acts[sp.raw].dates.push(date);
      total++;
    });
  });
  var groups={};
  EVDOMS.forEach(function(d){ groups[d.key]={dom:d,acts:[]}; });
  Object.keys(acts).forEach(function(k){ if(groups[acts[k].dom]) groups[acts[k].dom].acts.push(acts[k]); });
  EVDOMS.forEach(function(d){
    groups[d.key].acts.sort(function(a,b){
      return (b.dates.length-a.dates.length)||(a.name<b.name?-1:(a.name>b.name?1:0));
    });
  });
  return {ev:ev,groups:groups,notes:notes,days:days,total:total,kinds:Object.keys(acts).length,code:code,ym:ym};
}
function evProfile(){ return evProfileFor(state.code,state.ym); }
function evOn(ev,key,grp){
  var d=ev&&ev.doms?ev.doms[key]:null;
  if(d&&typeof d.on==='boolean') return d.on;
  if(ev&&ev.extra&&ev.extra.indexOf(key)>=0) return true;
  return !!(grp&&grp.acts&&grp.acts.length);
}
function evDisplayName(ev){
  if(ev&&ev.nameMode==='name'){ var d=trimS(ev.disp); if(d) return d; }
  return state.code;
}
function evDates(list){
  var s=(list||[]).slice(0,6).map(trMD).join(' ');
  if(list&&list.length>6) s+=' …';
  return s;
}
function evRows(p){
  var rows=[];
  EVDOMS.forEach(function(d){
    if(!evOn(p.ev,d.key,p.groups[d.key])) return;
    var txt=trimS((p.ev.doms[d.key]||{}).text);
    if(!txt) return;
    rows.push({key:d.key,name:d.name,acts:p.groups[d.key].acts,text:txt});
  });
  return rows;
}

/* ── 문구 생성 ── */
function evJosa(w,withB,noB){
  var s=String(w==null?'':w);
  if(!s) return noB;
  var c=s.charCodeAt(s.length-1);
  if(c<0xAC00||c>0xD7A3) return noB;
  return ((c-0xAC00)%28)?withB:noB;
}
function evActSentence(names){
  names=(names||[]).filter(function(n){ return trimS(n)!==''; });
  if(!names.length) return '';
  if(names.length===1){
    var n=names[0];
    if(/만들기$/.test(n)) return n+'를 진행함.';
    if(/활동$/.test(n)) return n+'을 진행함.';
    return n+evJosa(n,'을','를')+' 진행함.';
  }
  return names.join(', ')+' 활동을 진행함.';
}
function evMemoSentence(m){
  m=trimS(m);
  if(!m) return '';
  if(/[.!?]$/.test(m)) return m;
  if(/(함|음|임|봄|였음|었음|했음)$/.test(m)) return m+'.';
  return '활동 과정에서 '+m+' 등이 관찰됨.';
}
/* ── 활동명 · 활동내용 키워드 → 알림장 문장 ──
   저장: wemily.v1.eval5.{코드}.{YYYY-MM} 안 영역마다
     acts     = 문장에 쓸 활동명 (비우면 2호 세부활동명)
     keywords = 활동내용 키워드 (2호 활동명을 눌러 담거나 직접 입력 · 쉼표 구분)
   화면을 열기만 해서는 아무 값도 쓰지 않는다(칩을 누르거나 입력했을 때만 저장). */
function evKwParse(s){
  var out=[];
  String(s==null?'':s).split(/[,、·\/\n]+/).forEach(function(x){
    x=trimS(x);
    if(x&&out.indexOf(x)<0) out.push(x);
  });
  return out;
}
function evKwJoin(list){ return (list||[]).join(', '); }
function evActsOf(e,p,key){
  e=e||{};
  var m=evKwParse(e.acts);
  if(m.length) return m;
  return ((p&&p.groups&&p.groups[key]&&p.groups[key].acts)||[]).map(function(a){ return a.name; });
}
function evKwOf(e){
  e=e||{};
  return evKwParse(e.keywords);
}
var EV_END_POS={active:'적극적으로 참여했습니다',interest:'흥미를 보이며 참여했습니다',
  guided:'선생님의 안내에 따라 차분히 수행했습니다',self:'스스로 해 보려는 모습을 보였습니다',
  positive:'긍정적인 태도로 임했습니다',finish:'끝까지 참여했습니다'};
var EV_END_LIM={focus:'집중을 유지하는 데는 조금 어려움이 있었지만',
  partial:'세부적인 부분은 조금 도움이 필요했지만',
  repeat:'반복해서 안내해 드리자 잘 따라와 주었습니다'};
function evMemoWarm(m){
  m=trimS(m);
  if(!m) return '';
  if(/[.!?]$/.test(m)) return m;
  var map={'했음':'했습니다','였음':'였습니다','었음':'었습니다','함':'하였습니다','음':'보였습니다','임':'입니다','봄':'보였습니다','됨':'되었습니다'};
  var re=/(했음|였음|었음|함|음|임|봄|됨)$/;
  if(re.test(m)) return m.replace(re,function(x){ return map[x]||x; })+'.';
  return '활동 과정에서 '+m+' 등이 관찰되었습니다.';
}
function evWarmText(key,names,kws,tags,memo){
  var d=EVDOM_MAP[key]||{name:'활동',short:'활동'};
  var nm=(names||[]).map(trimS).filter(function(x){ return x!==''; });
  var kw=(kws||[]).map(trimS).filter(function(x){ return x!=='' && nm.indexOf(x)<0; });
  var head=d.name+'에서는';
  var actPart='';
  if(nm.length===1) actPart=' \''+nm[0]+'\''+evJosa(nm[0],'을','를')+' 진행하며';
  else if(nm.length>1) actPart=' \''+nm.join('\', \'')+'\' 활동을 진행하며';
  var kwPart=kw.length?(' '+kw.join(', ')+' 과정에서'):'';
  var pos=[], lim=[];
  (tags||[]).forEach(function(t){
    if(EV_END_POS[t]) pos.push(EV_END_POS[t]);
    else if(EV_END_LIM[t]) lim.push(EV_END_LIM[t]);
  });
  function joinPos(list){
    if(list.length<2) return list[0]||'';
    return list.map(function(x,i){ return (i<list.length-1)?x.replace(/습니다$/,'으며'):x; }).join(' ');
  }
  var body='';
  if(lim.length&&pos.length) body=lim.join(' ')+', '+joinPos(pos);
  else if(lim.length) body=lim.join(' ')+', '+((nm.length||kw.length)?'끝까지 활동에 참여해 주었습니다':'활동에 참여해 주었습니다');
  else if(pos.length) body=joinPos(pos);
  else body=(nm.length||kw.length)?'끝까지 활동에 참여해 주었습니다':'활동에 참여하는 모습을 보였습니다';
  var s=head+actPart+kwPart+' '+body;
  if(!/[.!?]$/.test(s)) s+='.';
  var ms=evMemoWarm(memo);
  if(ms) s+=' '+ms;
  return s;
}
function evTextOf(key,names,tags,memo,kws){
  return evWarmText(key,names,kws,tags,memo);
}
function evGenOne(key){
  var p=evProfile(), d=EVDOM_MAP[key];
  if(!d) return false;
  var e=p.ev.doms[key]||{};
  var txt=evWarmText(key,evActsOf(e,p,key),evKwOf(e),e.tags,e.memo);
  if(!txt) return false;
  evSaveDomain(key,{text:txt,gen:txt});
  renderEval();
  return true;
}
function evGenAll(){
  var p=evProfile(), ev=p.ev, n=0;
  EVDOMS.forEach(function(d){
    if(!evOn(ev,d.key,p.groups[d.key])) return;
    var e=ev.doms[d.key]||{};
    var cur=trimS(e.text);
    if(cur && cur!==trimS(e.gen)) return;   /* 손으로 고친 문구는 덮지 않는다 */
    var txt=evWarmText(d.key,evActsOf(e,p,d.key),evKwOf(e),e.tags,e.memo);
    if(!txt) return;
    evPut(ev,d.key,{text:txt,gen:txt});
    n++;
  });
  if(n) writeEv(ev);
  renderEval();
  return n;
}

/* ── 5호 화면 ── */
function evNameSegHTML(ev){
  return '<button data-evname="code" class="'+(ev.nameMode!=='name'?'on':'')+'"><b>코드</b><i>'+esc(state.code)+'</i></button>'+
    '<button data-evname="name" class="'+(ev.nameMode==='name'?'on':'')+'"><b>이름</b><i>직접 입력</i></button>';
}
function evKwChipsHTML(d,g,e,p){
  var kws=evKwOf(e), auto=(g&&g.acts)||[], h='';
  /* 2호에서 꺼내온 세부활동명 — 누르면 키워드에 담긴다/빠진다 */
  auto.forEach(function(a){
    var on=kws.indexOf(a.name)>=0;
    h+='<button type="button" class="kwchip auto'+(on?' on':'')+'" data-evkw="'+esc(d.key)+'|'+esc(a.name)+'" aria-pressed="'+(on?'true':'false')+'">'+
       esc(a.name)+'<i>2호</i></button>';
  });
  /* 직접 넣은 키워드(2호 활동명이 아닌 것) */
  kws.forEach(function(k){
    if(auto.some(function(a){ return a.name===k; })) return;
    h+='<button type="button" class="kwchip on custom" data-evkwrm="'+esc(d.key)+'|'+esc(k)+'" aria-label="'+esc(k)+' 키워드 빼기">'+esc(k)+'<i>✕</i></button>';
  });
  if(!h) h='<span class="kwnone">2호 기록이 없습니다 — 키워드를 직접 적으면 문장에 들어갑니다</span>';
  return h;
}
function evKwBlockHTML(d,g,e,p){
  return '<div class="evkw"><span class="evkwl">활동내용 키워드</span>'+
    '<div class="evkwch" id="evkwch-'+esc(d.key)+'">'+evKwChipsHTML(d,g,e,p)+'</div>'+
    '<input class="evkwin" id="evkw-'+esc(d.key)+'" data-evdg="'+esc(d.key)+'" value="'+esc(e.keywords||'')+'" '+
    'placeholder="직접 추가 · 쉼표로 구분 (예: 반죽 젓기, 친구와 나누기)" aria-label="'+esc(d.name)+' 활동내용 키워드">'+
    '</div>';
}
/* 키워드를 담았을 때, 아직 문구가 없거나 자동 생성본이면 바로 다시 만들어 준다.
   선생님이 손으로 고친 문구는 절대 건드리지 않는다. */
function evAutoGenIfFree(key){
  var d=EVDOM_MAP[key]; if(!d) return false;
  var p=evProfile(), e=p.ev.doms[key]||{};
  var cur=trimS(e.text);
  if(cur && cur!==trimS(e.gen)) return false;
  var txt=evWarmText(key,evActsOf(e,p,key),evKwOf(e),e.tags,e.memo);
  if(!txt) return false;
  var ev=readEv(); evPut(ev,key,{text:txt,gen:txt}); writeEv(ev);
  return true;
}
function evRefreshKw(key){
  var d=EVDOM_MAP[key]; if(!d) return false;
  var p=evProfile(), e=p.ev.doms[key]||{};
  var box=$('#evkwch-'+key);
  if(box) box.innerHTML=evKwChipsHTML(d,p.groups[key],e,p);
  return true;
}
function evCardHTML(d,g,e,on,p){
  e=e||{};
  var tags=Array.isArray(e.tags)?e.tags:[], acts=(g&&g.acts)||[];
  var namePh=acts.length?('2호: '+acts.slice(0,3).map(function(a){ return a.name; }).join(', ')):'예: 컵케잌만들기';
  var h='<div class="evdom" data-evdgwrap="'+esc(d.key)+'">';
  h+='<div class="evdh"><b>'+esc(d.name)+'</b><i class="evn">'+acts.length+'건</i>'+
     '<button class="evtgl'+(on?' on':'')+'" data-evdgk="'+esc(d.key)+'" aria-label="'+esc(d.name)+' 표 포함 전환">'+(on?'표에서 빼기':'표에 넣기')+'</button></div>';
  h+='<div class="evacts">';
  if(acts.length){
    acts.forEach(function(a){
      h+='<span class="evact"><span class="evaN">'+esc(a.name)+'</span><i>'+a.dates.length+'회</i>'+
         '<em>'+esc(evDates(a.dates))+'</em>'+
         '<select data-evmv="'+esc(a.raw)+'" aria-label="'+esc(a.name)+' 영역 이동">';
      EVDOMS.forEach(function(x){ h+='<option value="'+x.key+'"'+(x.key===a.dom?' selected':'')+'>'+esc(x.short)+'</option>'; });
      h+='<option value="-">표에서 빼기</option>';
      h+='</select></span>';
    });
  }else{
    h+='<span class="evact"><span class="evaN">이 달 활동 기록 없음</span></span>';
  }
  h+='</div>';
  h+='<div class="evnm"><span class="evkwl">활동명</span>'+
     '<input class="evnmin" id="evact-'+esc(d.key)+'" data-evdg="'+esc(d.key)+'" value="'+esc(e.acts||'')+'" placeholder="'+esc(namePh)+'" aria-label="'+esc(d.name)+' 활동명">'+
     '<i>비우면 '+esc(acts.length?('2호 '+acts.length+'건'):'직접 입력')+'</i></div>';
  h+=evKwBlockHTML(d,g,e,p);
  h+='<div class="evtags">';
  EV_TAGS.forEach(function(t){
    h+='<button class="evtag'+(tags.indexOf(t.key)>=0?' on':'')+'" data-evtg="'+esc(d.key)+'|'+t.key+'">'+t.label+'</button>';
  });
  h+='</div>';
  h+='<input class="evmemo" id="evmemo-'+esc(d.key)+'" data-evdg="'+esc(d.key)+'" value="'+esc(e.memo||'')+'" placeholder="짧은 관찰 메모 (예: 키보드 관심, 숫자 직접 입력)" aria-label="'+esc(d.name)+' 관찰 메모">';
  h+='<textarea class="evtxt" id="evtxt-'+esc(d.key)+'" data-evdg="'+esc(d.key)+'" aria-label="'+esc(d.name)+' 활동내용평가" placeholder="✨ 문구 자동 생성을 누르면 이 달 활동과 관찰 태그로 문구가 채워집니다">'+esc(e.text||'')+'</textarea>';
  h+='<button class="evgen" data-evgen="'+esc(d.key)+'">✨ 활동명·키워드로 문구 생성</button>';
  h+='</div>';
  return h;
}
function evPrevHTML(p,rows){
  var name=evDisplayName(p.ev);
  var h='<div class="evhead"><b>'+esc(trYmLbl(state.ym))+' 프로그램 활동내용평가</b><span>위밀리 동백점 특수지원센터</span></div>';
  var missing=[];
  EVDOMS.forEach(function(d){
    if(!evOn(p.ev,d.key,p.groups[d.key])) return;
    if(p.groups[d.key].acts.length && !trimS((p.ev.doms[d.key]||{}).text)) missing.push(d.name);
  });
  if(!rows.length){
    h+='<div class="vempty">아직 만든 문구가 없습니다.<br>영역마다 관찰 태그와 메모를 넣고 <b>✨ 문구 자동 생성</b>을 눌러 주세요.</div>';
    return h;
  }
  h+='<table class="evtbl"><colgroup><col style="width:15%"><col style="width:12%"><col style="width:15%"><col></colgroup>';
  h+='<tr><th></th><th>이름</th><th>영역</th><th>활동내용평가</th></tr>';
  rows.forEach(function(r,i){
    h+='<tr>';
    if(i===0){
      h+='<td class="prg" rowspan="'+rows.length+'">프로그램내용</td>';
      h+='<td class="dom" rowspan="'+rows.length+'">'+esc(name)+'</td>';
    }
    h+='<td class="dom">'+esc(r.name)+'</td><td class="ev">'+esc(r.text)+'</td></tr>';
  });
  h+='</table>';
  if(missing.length) h+='<div class="evmiss">문구를 아직 만들지 않은 영역: '+esc(missing.join(', '))+'</div>';
  return h;
}
function evRefreshPreview(){
  var p=evProfile(), rows=evRows(p);
  var pe=$('#evPrev');
  if(pe) pe.innerHTML=evPrevHTML(p,rows);
  var ps=$('#evPrevSub');
  if(ps) ps.textContent=rows.length?(rows.length+'개 영역'):'문구 없음';
}
function renderEval(){
  var p=evProfile(), ev=p.ev;
  var codes=getCodes();
  if(codes.indexOf(state.code)<0) state.code=codes[0]||'U01';

  var h='';
  codes.forEach(function(c){
    h+='<button class="pill'+(c===state.code?' on':'')+'" data-evcode="'+esc(c)+'">'+esc(c)+vtypeTag(c)+'</button>';
  });
  h+='<button class="pill add" data-evaddcode="1" aria-label="이용자 코드 추가">＋</button>';
  var ce=$('#evCodes'); if(ce) ce.innerHTML=h;
  var ml=$('#evMonthLbl'); if(ml) ml.textContent=trYmLbl(state.ym);

  var onActs=0, done=0;
  EVDOMS.forEach(function(d){
    if(!evOn(ev,d.key,p.groups[d.key])) return;
    if(p.groups[d.key].acts.length) onActs++;
    if(trimS((ev.doms[d.key]||{}).text)) done++;
  });
  var kp=$('#evKpi');
  if(kp) kp.innerHTML=
    '<div class="k"><span>참여일</span><b>'+p.days+'</b><i>일</i></div>'+
    '<div class="k"><span>활동</span><b>'+p.kinds+'</b><i>건</i></div>'+
    '<div class="k"><span>영역</span><b>'+onActs+'</b><i>개</i></div>'+
    '<div class="k"><span>문구</span><b>'+done+'</b><i>건</i></div>';

  var dp=$('#evDup');
  if(dp){
    if(p.notes.length){
      var nh='<div class="evdup"><b>2호 기타사항 참고</b><br>';
      p.notes.forEach(function(n){ nh+='<span>'+esc(trMD(n.date))+'</span> '+esc(n.text)+'<br>'; });
      dp.innerHTML=nh+'</div>';
    }else dp.innerHTML='';
  }

  var nm=$('#evNameMode'); if(nm) nm.innerHTML=evNameSegHTML(ev);
  var ni=$('#evName'); if(ni) ni.value=ev.disp;
  var gs=$('#evGenSub'); if(gs) gs.textContent='문구 '+done+'/'+onActs;

  var cards='', add='';
  EVDOMS.forEach(function(d){
    var grp=p.groups[d.key];
    if(evOn(ev,d.key,grp)) cards+=evCardHTML(d,grp,ev.doms[d.key],true,p);
    else add+='<button data-evadd="'+esc(d.key)+'">＋ '+esc(d.name)+'</button>';
  });
  var de=$('#evDoms');
  if(de) de.innerHTML=cards||'<div class="vempty">이 달 2호 활동일지에 기록된 활동이 없습니다.<br>2호에서 날짜를 눌러 활동을 남기면 영역별로 자동으로 묶입니다.</div>';
  var ae=$('#evAdd');
  if(ae) ae.innerHTML=add?('<span>다른 영역 추가</span>'+add):'';
  var ds=$('#evDomSub'); if(ds) ds.textContent=onActs+'개 영역 · '+p.total+'건 · '+p.kinds+'가지 활동';

  renderEvEmpty(p);
  evRefreshPreview();
}

/* ── 복사 문구 ── */
function evCopyString(){
  var p=evProfile(), rows=evRows(p);
  var out='[위밀리 동백점 특수지원센터] '+trYmLbl(state.ym)+' 프로그램 활동내용평가';
  out+='\n이름: '+evDisplayName(p.ev);
  if(!rows.length) return out+'\n\n아직 만든 문구가 없습니다.';
  rows.forEach(function(r){
    out+='\n\n■ '+r.name;
    if(r.acts.length){
      out+='\n· '+r.acts.map(function(a){ return a.name+' ('+a.dates.length+'회: '+evDates(a.dates)+')'; }).join('\n· ');
    }
    out+='\n'+r.text;
  });
  return out;
}
function openEvCopySheet(txt){
  var m=$('#evCopyModal'), a=$('#evCopyArea');
  if(a) a.value=txt;
  if(m){ m.hidden=false; m.setAttribute('aria-hidden','false'); }
  return true;
}
function closeEvCopySheet(){
  var m=$('#evCopyModal');
  if(m){ m.hidden=true; m.setAttribute('aria-hidden','true'); }
  return true;
}
function evCopyNow(){
  var txt=evCopyString(), note=$('#evCopyNote');
  /* 이 화면에서는 navigator.clipboard가 동작하지 않으므로(안드로이드 없음 · 아이폰 거부),
     선택해서 복사할 수 있는 복사 시트를 연다. */
  openEvCopySheet(txt);
  if(note) note.textContent='복사 시트를 열었습니다. 글자를 길게 눌러 전체 선택한 뒤 복사하세요.';
  toast('📋 알림장 문구를 복사 시트로 열었습니다');
  return txt;
}

/* ── 5호 출력 ── */
function drawEvalDoc(cv){
  if(!cv||typeof cv.getContext!=='function') return false;
  var ctx=cv.getContext('2d');
  if(!ctx) return false;
  var p=evProfile(), rows=evRows(p), name=evDisplayName(p.ev);
  var W0=1654, M=104;
  var cw=[236,196,236];
  cw.push(W0-2*M-cw[0]-cw[1]-cw[2]);
  var xs=[M,M+cw[0],M+cw[0]+cw[1],M+cw[0]+cw[1]+cw[2]];
  var tableW=cw[0]+cw[1]+cw[2]+cw[3];
  function fr(x,y,w,h,c){ ctx.fillStyle=c||'#3a3a34'; ctx.fillRect(x,y,w,h); }
  function bx(x,y,w,h){ var k=2.2; fr(x,y,w,k); fr(x,y+h-k,w,k); fr(x,y,k,h); fr(x+w-k,y,k,h); }
  function tx(t,x,y,size,weight,align,color){
    ctx.fillStyle=color||'#1b1e1a';
    ctx.font=(weight||'400')+' '+size+'px sans-serif';
    ctx.textAlign=align||'left';
    ctx.fillText(String(t==null?'':t),x,y);
  }
  ctx.font='400 21px sans-serif';
  ctx.textAlign='left';
  var bodyW=cw[3]-24, lineH=31;
  var lines=rows.map(function(r){ return pWrap(ctx,r.text,bodyW,60); });
  var hs=lines.map(function(ls){ return Math.max(66,ls.length*lineH+26); });
  var HH=54, bodyH=0;
  var lkW=wmLockW(38);
  var hS=lkW?44:0;
  var top=150+hS;
  hs.forEach(function(x){ bodyH+=x; });
  if(!rows.length) bodyH=96;
  var H=Math.max(top+HH+bodyH+130,620);
  cv.width=W0; cv.height=H;
  fr(0,0,W0,H,'#ffffff');
  var lkW2=wmLockDraw(ctx,M,54,38);
  tx('['+trYmLbl(state.ym)+'] 프로그램 활동내용평가',M,86+hS,34,'700','left');
  tx('위밀리(WE:MILY) 동백점 특수지원센터',M,122+hS,20,'400','left','#5a6055');
  tx('이름  '+name,W0-M,86+hS,24,'700','right');
  tx('출력 '+ymdOf(new Date()),W0-M,122+hS,19,'400','right','#5a6055');
  fr(xs[0],top,tableW,HH,'#ececE6');
  tx('이름',xs[1]+cw[1]/2,top+HH/2+7,20,'700','center');
  tx('영역',xs[2]+cw[2]/2,top+HH/2+7,20,'700','center');
  tx('활동내용평가',xs[3]+cw[3]/2,top+HH/2+7,20,'700','center');
  bx(xs[0],top,tableW,HH);
  [1,2,3].forEach(function(i){ fr(xs[i],top,2.2,HH,'#3a3a34'); });
  var y=top+HH;
  if(!rows.length){
    bx(xs[0],y,tableW,bodyH);
    tx('이 달에 만든 문구가 없습니다. 영역별로 문구를 생성해 주세요.',xs[0]+24,y+bodyH/2+8,20,'400','left','#8b9185');
  }else{
    rows.forEach(function(r,i){
      var rh=hs[i];
      bx(xs[0],y,tableW,rh);
      [1,2,3].forEach(function(c){ fr(xs[c],y,2.2,rh,'#3a3a34'); });
      tx(r.name,xs[2]+cw[2]/2,y+rh/2+7,21,'700','center');
      lines[i].forEach(function(ln,j){ tx(ln,xs[3]+12,y+27+j*lineH,21,'400','left'); });
      y+=rh;
    });
    fr(xs[0]+1,top+HH+1,cw[0]+cw[1]-2,bodyH-2,'#ffffff');
    bx(xs[0],top+HH,cw[0]+cw[1],bodyH);
    fr(xs[1],top+HH,2.2,bodyH,'#3a3a34');
    tx('프로그램내용',xs[0]+cw[0]/2,top+HH+bodyH/2+8,22,'700','center');
    tx(name,xs[1]+cw[1]/2,top+HH+bodyH/2+8,22,'700','center');
  }
  tx('위밀리(WE:MILY) 동백점 특수지원센터 · 학부모 알림장(프로그램 활동내용평가)',M,H-46,19,'400','left','#6b7064');
  tx('출력 '+ymdOf(new Date()),W0-M,H-46,19,'400','right','#6b7064');
  return true;
}
function openEvalDoc(){
  var m=$('#evModal'), cv=$('#evCv');
  if(!m||!cv) return false;
  var ok=false;
  try{ ok=drawEvalDoc(cv); }catch(e){ ok=false; }
  if(!ok) return false;
  var t=$('#evModalTitle');
  if(t) t.textContent='월말 학부모 알림장 · '+state.code+' · '+trYmLbl(state.ym);
  m.hidden=false; m.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  return true;
}
function closeEvalDoc(){
  var m=$('#evModal');
  if(m){ m.hidden=true; m.setAttribute('aria-hidden','true'); }
  document.body.style.overflow='';
}
function evalDocURL(){
  var cv=$('#evCv');
  if(!cv||typeof cv.toDataURL!=='function') return '';
  try{ return cv.toDataURL('image/png'); }catch(e){ return ''; }
}
function saveEvalDoc(){
  var url=evalDocURL();
  if(!url) return false;
  var name='위밀리_월말평가_'+state.code+'_'+state.ym+'.png';
  try{
    var a=document.createElement('a');
    a.href=url; a.download=name; a.rel='noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} },2000);
  }catch(e){ return false; }
  return true;
}
function printEvalDoc(){ try{ if(window.print) window.print(); }catch(e){} return true; }

/* ── 5호 이벤트 ── */
function onEvalClick(ev){
  var el;
  el=ev.target.closest('[data-evcode]');
  if(el){ state.code=el.getAttribute('data-evcode'); ssSet('code',state.code); renderAll(); return true; }
  if(ev.target.closest('[data-evaddcode]')){ addCode(); return true; }
  el=ev.target.closest('[data-evname]');
  if(el){
    var e1=readEv();
    e1.nameMode=(el.getAttribute('data-evname')==='name')?'name':'code';
    writeEv(e1); renderEval(); return true;
  }
  if(ev.target.closest('#evGenAll')){ evGenAll(); return true; }
  el=ev.target.closest('[data-evdgk]');
  if(el){
    var k=el.getAttribute('data-evdgk'), e2=readEv(), grp=evProfile().groups[k];
    var cur=evOn(e2,k,grp);
    evPut(e2,k,{on:!cur});
    writeEv(e2); renderEval(); return true;
  }
  el=ev.target.closest('[data-evadd]');
  if(el){
    var ka=el.getAttribute('data-evadd'), e3=readEv();
    if(EVDOM_MAP[ka]){
      evPut(e3,ka,{on:true});
      if(e3.extra.indexOf(ka)<0) e3.extra.push(ka);
      writeEv(e3); renderEval();
    }
    return true;
  }
  el=ev.target.closest('[data-evtg]');
  if(el){
    var v=String(el.getAttribute('data-evtg')).split('|'), kd=v[0], tk=v[1];
    if(EVDOM_MAP[kd]&&EV_TAG_MAP[tk]){
      var e4=readEv(), cur4=(e4.doms[kd]||{}).tags; cur4=Array.isArray(cur4)?cur4.slice():[];
      var i4=cur4.indexOf(tk);
      if(i4>=0) cur4.splice(i4,1); else cur4.push(tk);
      evPut(e4,kd,{tags:cur4});
      writeEv(e4); renderEval();
    }
    return true;
  }
  el=ev.target.closest('[data-evgen]');
  if(el){ evGenOne(el.getAttribute('data-evgen')); return true; }
  /* 2호 활동명 칩 → 키워드에 담기/빼기 (활동명은 그대로 두고 키워드만 토글) */
  el=ev.target.closest('[data-evkw]');
  if(el){
    var kv=String(el.getAttribute('data-evkw')).split('|'), kk=kv[0], kw=kv.slice(1).join('|');
    if(EVDOM_MAP[kk]&&trimS(kw)){
      var e5=readEv(), list=evKwOf(e5.doms[kk]);
      var i5=list.indexOf(kw);
      if(i5>=0) list.splice(i5,1); else list.push(kw);
      evPut(e5,kk,{keywords:evKwJoin(list)});
      writeEv(e5); evAutoGenIfFree(kk); renderEval();
    }
    return true;
  }
  el=ev.target.closest('[data-evkwrm]');
  if(el){
    var rv=String(el.getAttribute('data-evkwrm')).split('|'), rk=rv[0], rw=rv.slice(1).join('|');
    if(EVDOM_MAP[rk]){
      var e6=readEv(), l6=evKwOf(e6.doms[rk]).filter(function(x){ return x!==rw; });
      evPut(e6,rk,{keywords:evKwJoin(l6)});
      writeEv(e6); evAutoGenIfFree(rk); renderEval();
    }
    return true;
  }
  if(ev.target.closest('#evCopy')){ evCopyNow(); return true; }
  if(ev.target.closest('#evPrint')){ openEvalDoc(); return true; }
  if(ev.target.closest('#evClose')){ closeEvalDoc(); return true; }
  if(ev.target.closest('#evSave')){ saveEvalDoc(); return true; }
  if(ev.target.closest('#evPrintBtn')){ printEvalDoc(); return true; }
  if(ev.target.closest('#evCopyClose')){ closeEvCopySheet(); return true; }
  if(ev.target.closest('#evCopySel')){ var a=$('#evCopyArea'); if(a&&a.select) a.select(); return true; }
  return false;
}
function onEvalInput(ev){
  var t=ev.target;
  if(!t||!t.getAttribute) return false;
  var k=t.getAttribute('data-evdg');
  if(k&&EVDOM_MAP[k]){
    if(t.id&&t.id.indexOf('evmemo-')===0){ evSaveDomain(k,{memo:t.value}); evRefreshPreview(); return true; }
    if(t.id&&t.id.indexOf('evtxt-')===0){ evSaveDomain(k,{text:t.value}); evRefreshPreview(); return true; }
    if(t.id&&t.id.indexOf('evact-')===0){ evSaveDomain(k,{acts:String(t.value==null?'':t.value)}); evAutoGenIfFree(k); evRefreshKw(k); return true; }
    if(t.id&&t.id.indexOf('evkw-')===0){ evSaveDomain(k,{keywords:String(t.value==null?'':t.value)}); evRefreshKw(k); return true; }
    return false;
  }
  if(t.id==='evName'){
    var e=readEv();
    e.disp=t.value;
    e.nameMode=trimS(t.value)?'name':'code';
    writeEv(e);
    var nm=$('#evNameMode'); if(nm) nm.innerHTML=evNameSegHTML(e);
    evRefreshPreview();
    return true;
  }
  return false;
}
function onEvalChange(ev){
  var t=ev.target;
  if(!t||!t.getAttribute) return false;
  var raw=t.getAttribute('data-evmv');
  if(raw!=null&&raw!==''){
    var e=readEv();
    if(t.value==='-') e.mv[raw]='-';
    else if(EVDOM_MAP[t.value]) e.mv[raw]=t.value;
    else return false;
    /* 활동이 영역을 옮기면 손대지 않은 자동 문구는 비워 다시 만들 수 있게 한다(직접 고친 문구는 보존) */
    var olds=evSplit(raw).dom, news=(t.value==='-')?'':t.value;
    [olds,news].forEach(function(k){
      if(!k||!EVDOM_MAP[k]) return;
      var d=e.doms[k];
      if(d&&trimS(d.text)&&trimS(d.text)===trimS(d.gen)){ d.text=''; d.gen=''; }
    });
    writeEv(e); renderEval(); return true;
  }
  return false;
}
