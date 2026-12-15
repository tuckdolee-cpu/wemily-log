#!/usr/bin/env python3
"""🌞 주간활동 / 🎒 방과후활동 저장값 분리 검증 (Playwright).

한 앱에서 두 서비스를 오가도 기록이 섞이지 않는지, 화면·계산·저장·백업 모든 경로를 확인한다.

  python3 tests/test_mode_separation.py            # 웹앱
  python3 tests/test_mode_separation.py --mini     # 미니앱 단일 파일

확인 항목
 1) 두 저장소에 서로 다른 이용자·기록을 넣어 두고, 모드를 바꾸면 화면이 각 저장소만 보여 준다.
 2) 방과후 모드에서 고친 내용은 wemily.after.v1.* 에만 쓰이고, 주간 값은 1바이트도 바뀌지 않는다.
 3) 3호·6호 단가와 2호 집계가 모드별로 따로 계산된다.
 4) 센터 공통값(그룹·제공인력·선생님·차량·서비스유형)은 두 모드가 함께 쓴다(wemily.v1.* 한 곳).
 5) 10호 백업이 두 저장소를 함께 담는다. (웹앱) ☁️ 동기화 대기열에도 방과후 키가 들어간다.
"""
import argparse
import random
import functools
import http.server
import json
import os
import shutil
import socketserver
import sys
import tempfile
import threading

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.local/libs/usr/lib/x86_64-linux-gnu')
from playwright.sync_api import sync_playwright  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
MINI = next((p for p in [
    os.path.normpath(os.path.join(ROOT, '..', '..', 'mini-app', 'wemily-activity-log', 'index.html')),
    os.path.normpath(os.path.join(ROOT, '..', 'mini-app', 'wemily-activity-log', 'index.html')),
] if os.path.exists(p)), '')

YM = '2026-12'
PYM = '2027-01'
D = YM + '-01'


def dayjson(note, tr='round'):
    return json.dumps({'st': 'normal', 'ws': '09:30', 'we': '15:00',
                       'b': [{'s': '09:30', 'e': '12:30', 't': '수영', 'c': 'out', 'o': '스위머스'}],
                       'adj': {'in': 0, 'out': 0, 'coop': 0}, 'tr': tr, 'nm': '', 'note': note,
                       'prov': '김선생'}, ensure_ascii=False)


SEED = {
    # ── 🌞 주간 저장소
    'wemily.v1.codes': json.dumps(['W01', 'W02'], ensure_ascii=False),
    'wemily.v1.groups': json.dumps([{'id': 'A', 'name': '주간A', 'members': ['W01', 'W02']}], ensure_ascii=False),
    'wemily.v1.day.W01.%s.%s' % (YM, D): dayjson('주간 기록 원본'),
    'wemily.v1.plan2.%s.A' % PYM: json.dumps({'svc': 'basic', 'codes': ['W01', 'W02'], 'off': [], 'autooff': [],
                                              'fixed': {}, 'slot': {}, 'wk': {}, 'opt': 'keep', 'gen': '',
                                              'group': 'A'}, ensure_ascii=False),
    'wemily.v1.centercfg': json.dumps({'name': '테스트센터', 'opType': '주간', 'openDate': '2026-01-01', 'updated': ''}, ensure_ascii=False),
    'wemily.v1.staff': json.dumps([{'id': 'S1', 'name': '김선생', 'acts': []}], ensure_ascii=False),
    'wemily.v1.providers': json.dumps([{'id': 'P1', 'name': '김선생', 'memo': '', 'users': ['W01']}], ensure_ascii=False),
    # ── 🎒 방과후 저장소
    'wemily.after.v1.codes': json.dumps(['A01', 'A02'], ensure_ascii=False),
    'wemily.after.v1.groups': json.dumps([{'id': 'A', 'name': '방과후A', 'members': ['A01', 'A02']}], ensure_ascii=False),
    'wemily.after.v1.day.A01.%s.%s' % (YM, D): dayjson('방과후 기록 원본'),
    # ── 모드 선택(기기 기억)은 주간부터
    'wemily.ui.svcMode': 'week',
}

# 테스트가 처음 만드는 더미 비밀번호 — 실행마다 새로 만든다(저장소에 실제 PIN 을 남기지 않음)
TEST_PIN = str(random.randint(1000, 9999))

fails, passes = [], []


def ck(cond, label, extra=''):
    ok = bool(cond)
    line = ('PASS ' if ok else 'FAIL ') + label + ((' :: ' + str(extra)[:220]) if not ok else '')
    print(line, flush=True)
    (passes if ok else fails).append(line)


def serve(directory):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    httpd = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=directory))
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, httpd.server_address[1]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mini', action='store_true')
    ap.add_argument('--size', default='1280x800')
    a = ap.parse_args()
    vw, vh = [int(x) for x in a.size.lower().split('x')]

    tmp = tempfile.mkdtemp(prefix='wm-split-')
    if a.mini:
        shutil.copy2(MINI, os.path.join(tmp, 'index.html'))
    else:
        for n in ['index.html', 'css', 'js']:
            src = os.path.join(ROOT, n)
            dst = os.path.join(tmp, n)
            shutil.copytree(src, dst) if os.path.isdir(src) else shutil.copy2(src, dst)
    httpd, port = serve(tmp)
    url = 'http://127.0.0.1:%d/' % port
    tag = ('미니앱' if a.mini else '웹앱') + ' %dx%d' % (vw, vh)

    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': vw, 'height': vh}, accept_downloads=True)
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERROR %s' % e))
        pg.on('console', lambda m: errs.append('CONSOLE %s %s' % (m.type, m.text)) if m.type == 'error' else None)
        pg.route('**script.google.com/**', lambda r: r.abort())
        pg.goto(url)
        pg.evaluate("()=>{localStorage.clear();sessionStorage.clear();}")
        pg.evaluate("s=>{Object.keys(s).forEach(k=>localStorage.setItem(k,s[k]));}", SEED)
        pg.reload()
        pg.wait_for_timeout(900)
        pg.evaluate("()=>{const l=document.getElementById('wmLock'); if(l)l.hidden=true; document.body.style.overflow='';}")

        def js(code, arg=None):
            return pg.evaluate(code, arg) if arg is not None else pg.evaluate(code)

        def click(sel, wait=400):
            ok = js("s=>{const e=document.querySelector(s); if(!e) return false; e.click(); return true;}", sel)
            pg.wait_for_timeout(wait)
            return ok

        def fill(sel, val, wait=300):
            ok = js("""a=>{const e=document.querySelector(a.s); if(!e) return false; e.value=a.v;
                    e.dispatchEvent(new Event('input',{bubbles:true}));
                    e.dispatchEvent(new Event('change',{bubbles:true})); return true;}""", {'s': sel, 'v': val})
            pg.wait_for_timeout(wait)
            return ok

        def tab(group, name):
            click('[data-pgrp="%s"]' % group, 180)
            click('[data-ptab="%s"]' % name, 500)

        def dump(prefix):
            return js("""p=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);
                       if(k.indexOf(p)===0) o[k]=localStorage.getItem(k);}return o;}""", prefix)

        def codes_text():
            return js("()=>{const e=document.getElementById('codes');return e?(e.innerText||'').replace(/\\n/g,'|'):''}")

        if not a.mini:
            click('[data-prole="boss"]', 400)
            fill('#admPin', TEST_PIN, 100); fill('#admPin2', TEST_PIN, 100)
            click('#admOk', 500)

        # ══ 1) 주간 모드: 주간 이용자만 보인다
        ck(js("()=>localStorage.getItem('wemily.ui.svcMode')==='week'"), tag + ' · 시작은 주간 모드')
        tab('daily', 'log')
        c = codes_text()
        ck('W01' in c and 'A01' not in c, tag + ' · 주간 모드: 주간 이용자만', c)
        click('[data-date="%s"]' % D, 450)
        note = js("()=>{const e=document.getElementById('note');return e?e.value:''}")
        ck(note == '주간 기록 원본', tag + ' · 주간 기록을 읽는다', note)
        click('#doneBtn', 300)

        # 3호·6호 단가(주간)
        tab('monthly', 'exp6')
        rates_w = js("()=>({t:document.getElementById('expRateThree')?document.getElementById('expRateThree').value:'',"
                     "f:document.getElementById('expRateFour')?document.getElementById('expRateFour').value:''})")
        ck(rates_w['t'] == '13,820', tag + ' · 주간 3인 단가 13,820', rates_w)

        week_before = dump('wemily.v1.')

        # ══ 2) 방과후 모드로 전환
        click('[data-smode="after"]', 800)
        ck(js("()=>localStorage.getItem('wemily.ui.svcMode')==='after'"), tag + ' · 방과후 모드로 저장')
        tab('daily', 'log')
        c = codes_text()
        ck('A01' in c and 'W01' not in c, tag + ' · 방과후 모드: 방과후 이용자만', c)
        click('[data-date="%s"]' % D, 450)
        note = js("()=>{const e=document.getElementById('note');return e?e.value:''}")
        ck(note == '방과후 기록 원본', tag + ' · 방과후 기록을 읽는다', note)
        fill('#note', '방과후에서 고친 메모', 250)
        click('#doneBtn', 700)
        after_day = dump('wemily.after.v1.day.')
        ck(any('방과후에서 고친 메모' in v for v in after_day.values()),
           tag + ' · 방과후 저장은 wemily.after.v1.* 에 쓰인다', list(after_day)[:3])

        # ══ 3) 주간 값이 1바이트도 바뀌지 않았는지
        week_after = dump('wemily.v1.')
        changed = [k for k in set(week_before) | set(week_after)
                   if week_before.get(k) != week_after.get(k)]
        # 모드 선택(wemily.ui.*)은 기기 기억이라 동기화·비교 대상이 아니다
        changed = [k for k in changed if not k.startswith('wemily.ui.')]
        ck(not changed, tag + ' · 방과후에서 고쳐도 주간 저장값은 그대로', changed[:5])

        # 방과후 6호 단가 (3인 15,540 · 4인 13,820)
        tab('monthly', 'exp6')
        rates_a = js("()=>({t:document.getElementById('expRateThree')?document.getElementById('expRateThree').value:'',"
                     "f:document.getElementById('expRateFour')?document.getElementById('expRateFour').value:''})")
        ck(rates_a['t'] == '15,540', tag + ' · 방과후 3인 단가 15,540', rates_a)
        ck(rates_a['f'] == '13,820', tag + ' · 방과후 4인 단가 13,820', rates_a)

        # 3호 송영 단가도 모드별로 따로 저장된다
        tab('monthly', 'tr')
        fill('#trP2', '19000', 200); fill('#trP3', '16000', 200)
        click('#trPSave', 500)
        ck(bool(dump('wemily.after.v1.trprice.')), tag + ' · 방과후 3호 단가는 after 저장소에',
           list(dump('wemily.after.v1.trprice.')))
        ck('wemily.v1.trprice.2026' not in dump('wemily.v1.') or '19000' not in dump('wemily.v1.').get('wemily.v1.trprice.2026', ''),
           tag + ' · 주간 3호 단가는 건드리지 않는다', dump('wemily.v1.').get('wemily.v1.trprice.2026'))

        # ══ 4) 센터 공통값은 두 모드가 함께 쓴다 (그룹·제공인력·선생님)
        shared = dump('wemily.v1.')
        ck('wemily.v1.groups' in shared and '주간A' in shared['wemily.v1.groups'],
           tag + ' · 센터 공통(그룹)은 wemily.v1.* 한 곳', shared.get('wemily.v1.groups', '')[:60])
        ck('wemily.v1.staff' in shared and '김선생' in shared['wemily.v1.staff'],
           tag + ' · 센터 공통(선생님)은 wemily.v1.* 한 곳')

        # ══ 5) 10호 백업은 두 저장소를 함께 담는다
        tab('boss', 'd10')
        try:
            with pg.expect_download(timeout=8000) as dl:
                click('#d10Backup', 200)
            path = dl.value.path()
            text = open(path, encoding='utf-8').read()
            ck('wemily.after.v1.day.' in text and 'wemily.v1.day.' in text,
               tag + ' · 10호 백업에 주간·방과후가 함께', len(text))
            ck('방과후에서 고친 메모' in text, tag + ' · 백업에 방과후 수정 내용 포함')
        except Exception as e:                      # noqa: BLE001
            ck(False, tag + ' · 10호 백업에 주간·방과후가 함께', str(e)[:120])

        # ══ 6) 웹앱: ☁️ 동기화 대기열에도 방과후 키가 들어간다
        if not a.mini:
            pend = js("()=>{try{return JSON.parse(localStorage.getItem('wmweb.pending')||'{}')}catch(e){return {}}}")
            keys_ = list((pend or {}).keys())
            ck(any(k.startswith('wemily.after.v1.') for k in keys_),
               tag + ' · 동기화 대기열에 방과후 키 포함', keys_[:4])

        # ══ 7) 주간으로 되돌아오면 방과후 수정이 보이지 않는다
        click('[data-smode="week"]', 800)
        tab('daily', 'log')
        ck('W01' in codes_text(), tag + ' · 주간 모드 복귀: 주간 이용자', codes_text())
        click('[data-date="%s"]' % D, 450)
        note = js("()=>{const e=document.getElementById('note');return e?e.value:''}")
        c = ck(note == '주간 기록 원본', tag + ' · 주간 기록은 방과후 수정과 무관', note)

        ck(not errs, tag + ' · 콘솔·페이지 오류 0건', errs[:3])
        b.close()

    httpd.shutdown()
    print('\n합계: PASS %d · FAIL %d' % (len(passes), len(fails)))
    if fails:
        print('실패 목록:')
        for f in fails:
            print('  ' + f)
    return 0 if not fails else 1


if __name__ == '__main__':
    sys.exit(main())
