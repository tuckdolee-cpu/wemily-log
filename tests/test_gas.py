#!/usr/bin/env python3
"""Google Apps Script 서버(gas/Code.gs) 동작 검증 — 브라우저 없이 quickjs 로 실행.

구글 시트·ContentService·LockService 를 흉내 내는 스텁을 붙여, 앱(js/sync.js)이 실제로
보내는 요청(ping·load·set·batch_set·remove)과 예전 이름(get·del·bulk)을 모두 확인한다.

  python3 tests/test_gas.py
"""
import os
import random
import re
import sys

import quickjs

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(os.path.dirname(HERE), 'gas', 'Code.gs')

STUB = r"""
/* ── 구글 시트 스텁 ───────────────────────────────────────────── */
function Sheet(name){
  this.name=name; this.data=[]; this.frozen=0;
}
Sheet.prototype.getName=function(){ return this.name; };
Sheet.prototype.getLastRow=function(){ return this.data.length; };
Sheet.prototype.setFrozenRows=function(n){ this.frozen=n; };
Sheet.prototype.deleteRow=function(r){ this.data.splice(r-1,1); };
Sheet.prototype.getRange=function(r,c,nr,nc){
  var sh=this;
  return {
    getValue:function(){ var row=sh.data[r-1]||[]; return row[c-1]; },
    getValues:function(){
      var out=[];
      for(var i=0;i<(nr||1);i++){
        var row=sh.data[r-1+i]||[];
        var line=[];
        for(var j=0;j<(nc||1);j++) line.push(row[c-1+j]===undefined?'':row[c-1+j]);
        out.push(line);
      }
      return out;
    },
    setValues:function(vals){
      for(var i=0;i<vals.length;i++){
        var ri=r-1+i;
        while(sh.data.length<ri+1) sh.data.push([]);
        for(var j=0;j<vals[i].length;j++){
          var cj=c-1+j;
          while(sh.data[ri].length<cj+1) sh.data[ri].push('');
          sh.data[ri][cj]=vals[i][j];
        }
      }
      return this;
    }
  };
};
function Spreadsheet(){ this.sheets={}; }
Spreadsheet.prototype.getSheetByName=function(n){ return this.sheets[n]||null; };
Spreadsheet.prototype.insertSheet=function(n){ var s=new Sheet(n); this.sheets[n]=s; return s; };

var __ss=new Spreadsheet();
var SpreadsheetApp={
  getActiveSpreadsheet:function(){ return __ss; },
  openById:function(id){ return __ss; }
};
/* ── 나머지 스텁 ─────────────────────────────────────────────── */
var __out=[];
var ContentService={
  MimeType:{JSON:'application/json',JAVASCRIPT:'application/javascript'},
  createTextOutput:function(t){
    var o={text:String(t),mime:'',setMimeType:function(m){ this.mime=m; return this; }};
    __out.push(o); return o;
  }
};
var Utilities={ formatDate:function(d,tz,fmt){ return '2026-12-15T09:00:00+09:00'; } };
var LockService={ getScriptLock:function(){ return {waitLock:function(){},releaseLock:function(){}}; } };
function __reset(){ __ss=new Spreadsheet(); __out=[]; }
function __last(){ return __out[__out.length-1]; }
"""

CASES = []


def case(name, code, check):
    CASES.append((name, code, check))


# 매 실행마다 초기화하고, PIN 은 실행할 때마다 새로 만든 더미 값을 쓴다(저장소에 실제 PIN 을 남기지 않음)
TEST_PIN = str(random.randint(1000, 9999))
BAD_PIN = str((int(TEST_PIN) % 9000) + 1000)
PRE = ("__reset(); CONFIG.PIN_CODE='%s'; var __PIN='%s', __BAD='%s';\n"
       % (TEST_PIN, TEST_PIN, BAD_PIN))

case('PIN 없이 ping → INVALID_PIN', PRE + "JSON.stringify(handle({action:'ping'}));",
     lambda r: 'INVALID_PIN' in r)
case('PIN 불일치 → INVALID_PIN', PRE + "JSON.stringify(handle({action:'load',pin:__BAD}));",
     lambda r: '"INVALID_PIN"' in r)
case('ping → ok·count 0', PRE + "JSON.stringify(handle({action:'ping',pin:__PIN}));",
     lambda r: '"ok":true' in r and '"count":0' in r)
case('set → 1건 저장', PRE + "handle({action:'set',pin:__PIN,key:'wemily.v1.codes',value:'[\\\"U01\\\"]'});JSON.stringify(handle({action:'ping',pin:__PIN}));",
     lambda r: '"count":1' in r)
case('batch_set → 3건', PRE + "handle({action:'batch_set',pin:__PIN,data:{a:'1',b:'2',c:'3'},by:'t'});JSON.stringify(opLoad());",
     lambda r: '"count":3' in r)
case('load → data·meta', PRE + "handle({action:'batch_set',pin:__PIN,data:{'wemily.v1.groups':'[]'}});JSON.stringify(handle({action:'load',pin:__PIN}));",
     lambda r: '"data"' in r and '"meta"' in r and 'wemily.v1.groups' in r)
case('upsert 갱신(행 늘지 않음)', PRE + "handle({action:'batch_set',pin:__PIN,data:{k:'v1'}});handle({action:'batch_set',pin:__PIN,data:{k:'v2'}});JSON.stringify(handle({action:'load',pin:__PIN}));",
     lambda r: '"count":1' in r and 'v2' in r)
case('remove → 삭제', PRE + "handle({action:'batch_set',pin:__PIN,data:{a:'1',b:'2'}});var x=handle({action:'remove',pin:__PIN,keys:['a']});JSON.stringify([x,handle({action:'ping',pin:__PIN})]);",
     lambda r: '"removed":1' in r and '"count":1' in r)
case('없는 키 remove → removed 0', PRE + "JSON.stringify(handle({action:'remove',pin:__PIN,keys:['nope']}));",
     lambda r: '"removed":0' in r)
case('예전 이름 get → load', PRE + "handle({action:'batch_set',pin:__PIN,data:{q:'1'}});JSON.stringify(handle({action:'get',pin:__PIN}));",
     lambda r: '"data"' in r and '"q"' in r)
case('예전 이름 bulk → batch_set', PRE + "JSON.stringify(handle({action:'bulk',pin:__PIN,data:{z:'9'}}));",
     lambda r: '"written":1' in r)
case('예전 이름 del → remove', PRE + "handle({action:'batch_set',pin:__PIN,data:{d:'1'}});JSON.stringify(handle({action:'del',pin:__PIN,keys:['d']}));",
     lambda r: '"removed":1' in r)
case('모르는 action', PRE + "JSON.stringify(handle({action:'nope',pin:__PIN}));",
     lambda r: 'UNKNOWN_ACTION' in r)
case('셀 한도 초과 → VALUE_TOO_LARGE', PRE + "var big=new Array(46000).join('x');JSON.stringify(handle({action:'batch_set',pin:__PIN,data:{big:big,small:'ok'}}));",
     lambda r: 'VALUE_TOO_LARGE' in r and '"written":1' in r)
case('doGet JSONP 콜백', PRE + "doGet({parameter:{action:'ping',pin:__PIN,callback:'cb'}});__last().text.slice(0,3)+'|'+__last().mime;",
     lambda r: r.startswith('cb(') and 'application/javascript' in r)
case('doGet 했을 때 시트 탭 자동 생성 + 헤더', PRE + "doGet({parameter:{action:'ping',pin:__PIN}});__ss.sheets['kv_store'].data[0].join(',');",
     lambda r: 'key,value,updated_at,updated_by' in r)
case('doPost text/plain JSON 본문', PRE + "doPost({postData:{contents:JSON.stringify({action:'batch_set',pin:__PIN,data:{p:'1'}})}});__last().text;",
     lambda r: '"written":1' in r)
case('doPost 쿼리스트링 본문', PRE + "doPost({postData:{contents:'action=set&pin='+__PIN+'&key=wemily.v1.codes&value=[%22U01%22]'}});JSON.stringify(handle({action:'ping',pin:__PIN}));",
     lambda r: '"count":1' in r)
case('doPost 폼 파라미터(e.parameter) 폴백', PRE + "doPost({parameter:{action:'ping',pin:__PIN},postData:{contents:''}});__last().text;",
     lambda r: '"count":0' in r)
case('저장하지 않는 값(빈 batch) → written 0', PRE + "JSON.stringify(handle({action:'batch_set',pin:__PIN,data:{}}));",
     lambda r: '"written":0' in r)
case('기본 PIN 플레이스홀더(실제 PIN 아님)', None, None)


def run():
    src = open(SRC, encoding='utf-8').read()
    fails, passes = [], []

    # 정적 점검: 실제 비밀값이 들어 있지 않은지
    checks = [
        ('PIN 플레이스홀더', "PIN_CODE: 'PIN_HERE'" in src),
        ('시트 ID 없음', not re.search(r'spreadsheets/d/[A-Za-z0-9_-]{20,}', src)),
        ('실제 웹앱 URL 없음(설명 속 …/exec 자리표시 말고)', not re.search(r'macros/s/[A-Za-z0-9_-]{20,}/exec', src)),
        ('이메일 없음', not re.search(r'[\w.+-]+@[\w-]+\.[\w.]+', src)),
        ('전화번호 없음', not re.search(r'01[016789][- ]?\d{3,4}[- ]?\d{4}', src)),
    ]
    for name, ok in checks:
        line = ('PASS ' if ok else 'FAIL ') + 'gas/Code.gs · ' + name
        print(line)
        (passes if ok else fails).append(line)

    ctx_base = STUB + "\n" + src + "\n"
    for name, code, check in CASES:
        if code is None:
            continue
        ctx = quickjs.Context()
        try:
            ctx.eval(ctx_base)
            got = ctx.eval(code)
            ok = check(got)
        except Exception as e:                       # noqa: BLE001
            got, ok = 'EXCEPTION: %s' % e, False
        line = ('PASS ' if ok else 'FAIL ') + name + ('' if ok else ' :: %s' % str(got)[:200])
        print(line)
        (passes if ok else fails).append(line)

    print('\n합계: PASS %d · FAIL %d' % (len(passes), len(fails)))
    return 0 if not fails else 1


if __name__ == '__main__':
    sys.exit(run())
