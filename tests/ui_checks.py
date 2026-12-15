#!/usr/bin/env python3
"""위밀리 활동일지 — 모듈 구조 배포 점검(Playwright).

화면이 실제로 뜨고, 파일이 모두 200으로 실리고, 오류·가로 넘침이 없는지 본다.
리팩토링 전 파일이 없어도 돌릴 수 있는 자체 점검이고, 예전 파일과의 1:1 비교는
tests/diff_old_new.py 가 맡는다.

  python3 tests/ui_checks.py                 # 웹앱(모듈 구조) 점검
  python3 tests/ui_checks.py --mini          # 미니앱 단일 파일 점검
  python3 tests/ui_checks.py --url https://tuckdolee-cpu.github.io/wemily-log/   # 라이브 점검
"""
import argparse
import random
import functools
import http.server
import json
import os
import re
import socketserver
import sys
import threading

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.local/libs/usr/lib/x86_64-linux-gnu')
from playwright.sync_api import sync_playwright  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
_MINI_CANDIDATES = [
    os.path.normpath(os.path.join(ROOT, '..', '..', 'mini-app', 'wemily-activity-log', 'index.html')),
    os.path.normpath(os.path.join(ROOT, '..', 'mini-app', 'wemily-activity-log', 'index.html')),
]
MINI = next((p for p in _MINI_CANDIDATES if os.path.exists(p)), _MINI_CANDIDATES[0])

SCREENS = [
    ('today', '[data-pgrp="daily"]', '[data-ptab="today"]'),
    ('log', '[data-pgrp="daily"]', '[data-ptab="log"]'),
    ('veh', '[data-pgrp="daily"]', '[data-ptab="veh"]'),
    ('plan', '[data-pgrp="monthly"]', '[data-ptab="plan"]'),
    ('tr', '[data-pgrp="monthly"]', '[data-ptab="tr"]'),
    ('eval', '[data-pgrp="monthly"]', '[data-ptab="eval"]'),
    ('exp6', '[data-pgrp="monthly"]', '[data-ptab="exp6"]'),
]
BOSS_SCREENS = [('mon7', '[data-ptab="mon7"]'), ('docs8', '[data-ptab="docs8"]'),
                ('docs9', '[data-ptab="docs9"]'), ('d10', '[data-ptab="d10"]')]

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


def page_run(url, mini, vw, vh):
    tag = ('미니앱' if mini else '웹앱') + ' %dx%d' % (vw, vh)
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': vw, 'height': vh})
        pg = ctx.new_page()
        errs, bad = [], []
        pg.on('pageerror', lambda e: errs.append('PAGEERROR %s' % e))
        pg.on('console', lambda m: errs.append('CONSOLE %s %s' % (m.type, m.text)) if m.type == 'error' else None)
        pg.on('response', lambda r: bad.append('%s %s' % (r.status, r.url)) if r.status >= 400 else None)
        seen = []
        pg.on('request', lambda r: seen.append(r.url))
        pg.route('**script.google.com/**', lambda route: route.abort())
        pg.goto(url, wait_until='load')
        pg.wait_for_timeout(900)
        pg.evaluate("()=>{const l=document.getElementById('wmLock'); if(l) l.hidden=true; document.body.style.overflow='';}")

        ck(not errs, tag + ' · 콘솔/페이지 오류 0건', errs[:3])
        ck(not bad, tag + ' · 404·네트워크 실패 0건', bad[:4])
        origin = re.match(r'https?://[^/]+', url).group(0)
        outside = [u for u in seen if u.startswith('http') and not u.startswith(origin)
                   and 'script.google.com' not in u]
        ck(not outside, tag + ' · 외부 요청 0건(자기 서버 밖)', outside[:4])

        def click(sel):
            return pg.evaluate("s=>{const e=document.querySelector(s); if(!e) return false; e.click(); return true;}", sel)

        def overflow():
            return pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth")

        for name, grp, tab in SCREENS:
            click(grp); pg.wait_for_timeout(150); click(tab); pg.wait_for_timeout(420)
            vis = pg.evaluate("()=>[...document.querySelectorAll('.wrap')].filter(w=>w.offsetParent!==null).map(w=>w.id)")
            ck(len(vis) == 1, tag + ' · %s 화면 하나만 보임' % name, vis)
            ck(overflow() <= 0, tag + ' · %s 가로 넘침 0' % name, overflow())

        if mini:
            click('[data-pgrp="boss"]'); pg.wait_for_timeout(400)
            ck(pg.evaluate("()=>!document.getElementById('admGate')"), tag + ' · PIN 잠금 창 없음(미니앱 고유)')
            ck(pg.evaluate("()=>typeof window.__WMSYNC==='undefined'"), tag + ' · 서버 동기화 계층 없음(미니앱 고유)')
        else:
            click('[data-prole="boss"]'); pg.wait_for_timeout(400)
            ck(pg.evaluate("()=>{const g=document.getElementById('admGate');return !!(g&&!g.hidden)}"),
               tag + ' · 전담관리 비밀번호 창이 뜬다')
            pg.fill('#admPin', TEST_PIN); pg.fill('#admPin2', TEST_PIN); pg.click('#admOk'); pg.wait_for_timeout(600)
            ck(pg.evaluate("()=>{const g=document.getElementById('admGate');return !!(g&&g.hidden)}"),
               tag + ' · 비밀번호 입력 후 열린다')

        click('[data-pgrp="boss"]'); pg.wait_for_timeout(300)
        for name, tab in BOSS_SCREENS:
            click(tab); pg.wait_for_timeout(420)
            txt = pg.evaluate("()=>{const w=[...document.querySelectorAll('.wrap')].filter(x=>x.offsetParent!==null);return w.length?w[0].innerText.slice(0,20):''}")
            ck(bool(txt.strip()), tag + ' · %s 화면 내용 있음' % name, txt[:40])
            ck(overflow() <= 0, tag + ' · %s 가로 넘침 0' % name, overflow())

        # 6호 단가 기본값(주간) = 25,910 / 17,270 / 13,820
        click('[data-pgrp="monthly"]'); click('[data-ptab="exp6"]'); pg.wait_for_timeout(400)
        click('#expRateBtn'); pg.wait_for_timeout(300)
        rates = {i: pg.evaluate("i=>{const e=document.getElementById('expRate'+i);return e?(e.value||'').replace(/,/g,''):''}", i)
                 for i in ['One', 'Two', 'Three']}
        ck(rates == {'One': '25910', 'Two': '17270', 'Three': '13820'}, tag + ' · 6호 주간 단가 기본값', rates)

        # 1호 → 2호 반영 경로: 날짜를 눌러 기록이 저장되는지
        click('[data-pgrp="daily"]'); click('[data-ptab="log"]'); pg.wait_for_timeout(400)
        click('[data-date="2026-12-03"]'); pg.wait_for_timeout(400)
        ck(pg.evaluate("()=>{const s=document.getElementById('sheet');return !!(s&&!s.hidden)}"), tag + ' · 2호 일지 시트 열림')
        pg.evaluate("()=>{const e=document.getElementById('note'); if(e){e.value='점검 메모'; e.dispatchEvent(new Event('input',{bubbles:true}));}}")
        click('[data-st="early"]'); pg.wait_for_timeout(200)
        click('#doneBtn'); pg.wait_for_timeout(500)
        saved = pg.evaluate("()=>Object.keys(localStorage).filter(k=>k.indexOf('.day.')>=0).length")
        ck(saved > 0, tag + ' · 2호 기록이 저장됨(%d건)' % saved)

        # 서비스 모드 전환
        click('[data-smode="after"]'); pg.wait_for_timeout(500)
        ck(pg.evaluate("()=>localStorage.getItem('wemily.ui.svcMode')==='after'"), tag + ' · 방과후 모드로 저장')
        ck(overflow() <= 0, tag + ' · 방과후 모드 가로 넘침 0', overflow())
        click('[data-smode="week"]'); pg.wait_for_timeout(500)
        ck(pg.evaluate("()=>localStorage.getItem('wemily.ui.svcMode')==='week'"), tag + ' · 주간 모드로 복귀')

        b.close()
    return errs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mini', action='store_true')
    ap.add_argument('--url', default=None)
    ap.add_argument('--sizes', default='390x844,1280x800')
    a = ap.parse_args()

    sizes = [tuple(int(x) for x in s.lower().split('x')) for s in a.sizes.split(',')]

    if a.mini:
        import shutil
        import tempfile
        if not os.path.exists(MINI):
            print('미니앱 파일을 찾지 못했습니다: %s' % MINI)
            print('작업 공간에서 `python3 scripts/build_single.py` 로 먼저 만들어 주세요.')
            return 2
        tmp = tempfile.mkdtemp(prefix='wm-mini-')
        shutil.copy2(MINI, os.path.join(tmp, 'index.html'))
        httpd, port = serve(tmp)
        target = 'http://127.0.0.1:%d/' % port
    elif a.url:
        target = a.url
        httpd = None
    else:
        httpd, port = serve(ROOT)
        target = 'http://127.0.0.1:%d/' % port

    for vw, vh in sizes:
        page_run(target, a.mini, vw, vh)

    if httpd:
        httpd.shutdown()

    print('\n합계: PASS %d · FAIL %d' % (len(passes), len(fails)))
    if fails:
        print('실패 목록:')
        for f in fails:
            print('  ' + f)
    return 0 if not fails else 1


if __name__ == '__main__':
    sys.exit(main())
