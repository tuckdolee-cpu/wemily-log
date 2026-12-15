#!/usr/bin/env python3
"""1호~10호 전체 기능 동작 검증 (Playwright).

각 호의 "입력 → 저장" 경로를 실제로 눌러 보고, 저장된 localStorage 값까지 확인한다.
리팩토링 전 파일이 없어도 단독으로 돌릴 수 있다.

  python3 tests/test_docs_1_10.py                # 웹앱 (PIN 잠금 있음)
  python3 tests/test_docs_1_10.py --mini         # 미니앱 단일 파일 (PIN 없음)
"""
import argparse
import random
import functools
import http.server
import json
import os
import re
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

# 테스트가 처음 만드는 더미 비밀번호 — 실행마다 새로 만든다(저장소에 실제 PIN 을 남기지 않음)
TEST_PIN = str(random.randint(1000, 9999))

fails, passes = [], []


def ck(cond, label, extra=''):
    ok = bool(cond)
    line = ('PASS ' if ok else 'FAIL ') + label + ((' :: ' + str(extra)[:200]) if not ok else '')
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

    tmp = tempfile.mkdtemp(prefix='wm-docs-')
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
        pg.reload()
        pg.wait_for_timeout(900)
        pg.evaluate("()=>{const l=document.getElementById('wmLock'); if(l) l.hidden=true; document.body.style.overflow='';}")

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

        def ls(key):
            return js("k=>localStorage.getItem(k)", key)

        def keys(prefix=''):
            return js("p=>Object.keys(localStorage).filter(k=>k.indexOf(p)===0).sort()", prefix)

        # ── 전담관리로 올라가기 (웹앱: 비밀번호 설정 / 미니앱: 바로)
        if not a.mini:
            click('[data-prole="boss"]', 400)
            fill('#admPin', TEST_PIN, 120); fill('#admPin2', TEST_PIN, 120)
            click('#admOk', 500)
            ck(js("()=>{const g=document.getElementById('admGate');return !!(g&&g.hidden)}"), tag + ' · 전담관리 잠금 해제')
        else:
            ck(js("()=>!document.getElementById('admGate')"), tag + ' · PIN 잠금 창 없음(미니앱 고유)')

        ym = js("()=>state.ym")
        pym = js("()=>state.pym")
        ck(bool(ym) and bool(pym), tag + ' · 기준 월/계획 월', (ym, pym))

        # ══════ 1호 활동계획 ══════
        tab('monthly', 'plan')
        ck(js("()=>{const w=document.getElementById('pwrap');return !!(w&&!w.hidden)}"), tag + ' · 1호 화면 표시')
        opened = click('[data-pcal]', 500)
        ck(opened and js("()=>{const s=document.getElementById('psheet');return !!(s&&!s.hidden)}"), tag + ' · 1호 계획 시트 열림')
        click('[data-pact="수영"]', 300)
        click('#pClose', 500)
        plan_key = 'wemily.v1.plan2.%s.A' % pym
        raw = ls(plan_key) or ls('wemily.v1.plan2.%s' % pym)
        ck(bool(raw) and '수영' in (raw or ''), tag + ' · 1호 계획 저장(수영)', (raw or '')[:80])
        # 활동 등록 → 주차별 입력 → 1호 반영
        click('[data-actsel]', 400)
        fill('input[data-w="1"]', '줄넘기', 300)
        click('[data-actgo="1"]', 400)
        ok_run = click('#pActRun', 700)
        raw2 = ls(plan_key) or ls('wemily.v1.plan2.%s' % pym) or ''
        ck(ok_run and '줄넘기' in raw2, tag + ' · 활동 주차별 기입 → 계획 반영(줄넘기)', raw2[:80])

        # ══════ 2호 활동일지 ══════
        tab('daily', 'log')
        ck(js("()=>{const w=document.getElementById('wrapLog');return !!(w&&!w.hidden)}"), tag + ' · 2호 화면 표시')
        click('[data-date="%s-03"]' % ym, 450)
        ck(js("()=>{const s=document.getElementById('sheet');return !!(s&&!s.hidden)}"), tag + ' · 2호 일지 시트 열림')
        fill('#note', '1~10호 검증 메모')
        click('[data-st="early"]', 250)
        click('[data-tr="round"]', 250)      # 송영 왕복 → 4호 운행일지에 행이 생긴다
        fill('#dayProv', '김선생')
        click('#doneBtn', 600)
        day_key = 'wemily.v1.day.U01.%s.%s-03' % (ym, ym)
        raw = ls(day_key) or ''
        ck('1~10호 검증 메모' in raw and '"st":"early"' in raw, tag + ' · 2호 저장(상태·메모)', raw[:90])
        # ⚡ 오늘 할 일
        tab('daily', 'today')
        ck(js("()=>{const w=document.getElementById('tdaywrap');return !!(w&&!w.hidden)}"), tag + ' · ⚡ 오늘 할 일 표시')
        click('#tdSaveAll', 700)
        td = ls('wemily.v1.day.U01.%s.%s' % (ym, js("()=>TDAY.date"))) if js("()=>typeof TDAY!=='undefined'") else None
        ck(bool(td), tag + ' · 오늘 할 일 일괄 저장', (td or '')[:60])

        # ══════ 3호 송영현황 ══════
        tab('monthly', 'tr')
        ck(js("()=>{const w=document.getElementById('trwrap');return !!(w&&!w.hidden)}"), tag + ' · 3호 화면 표시')
        click('[data-code="U02"]', 350)
        click('[data-trg="three"]', 300)
        fill('#trP2', '17000'); fill('#trP3', '14000')
        click('#trPSave', 500)
        year = ym[:4]
        raw = ls('wemily.v1.trprice.%s' % year) or ''
        ck('"two":17000' in raw, tag + ' · 3호 연도별 단가 저장', raw[:60])
        ck(js("()=>{const w=document.getElementById('trwrap');return (w.innerText||'').length>80}"), tag + ' · 3호 계산 결과 표시')

        # ══════ 4호 차량일지 ══════
        tab('daily', 'veh')
        ck(js("()=>{const w=document.getElementById('vwrap');return !!(w&&!w.hidden)}"), tag + ' · 4호 화면 표시')
        click('[data-vehadd="1"]', 400)
        fill('#vModel', '카니발'); fill('#vPlate', '12가3456'); fill('#vDriver', '김선생')
        click('#vInfoSave', 500)
        veh = ls('wemily.v1.vehicles') or ''
        ck('카니발' in veh and '12가3456' in veh, tag + ' · 4호 차량 등록', veh[:80])
        # 3호에서 U01에 이 차량을 배정하면 4호 운행일지 행이 만들어진다
        tab('monthly', 'tr')
        click('[data-code="U01"]', 400)
        assigned = js("""()=>{const b=[...document.querySelectorAll('[data-trv]')].find(x=>x.getAttribute('data-trv'));
                       if(!b) return false; b.click(); return true;}""")
        pg.wait_for_timeout(500)
        off = ls('wemily.v1.trcfg.U01') or ''
        ck(assigned and '"vehicleId"' in off, tag + ' · 3호 차량 배정', off[:60])
        tab('daily', 'veh')
        click('[data-veh]', 400)          # 차량 선택 후 운행일지 칸이 그려진다
        vsel = js("""()=>{const e=document.querySelector('[data-vdate][data-vdir=\"am\"][data-vf=\"driver\"]');
                 return e?('input[data-vdate=\"'+e.getAttribute('data-vdate')+'\"][data-vdir=\"am\"][data-vf=\"driver\"]'):''}""")
        wrote_vlog = fill(vsel, '김선생', 500) if vsel else False
        vlogs = keys('wemily.v1.vlog.')
        ck(wrote_vlog and len(vlogs) > 0, tag + ' · 4호 운행일지 저장', vlogs[:3])

        # ══════ 5호 월말평가 ══════
        tab('monthly', 'eval')
        ck(js("()=>{const w=document.getElementById('evwrap');return !!(w&&!w.hidden)}"), tag + ' · 5호 화면 표시')
        click('[data-evcode="U01"]', 450)
        click('[data-evtg]', 350)
        click('[data-evname="name"]', 300)
        fill('#evName', '김○○', 300)
        ev = ls('wemily.v1.eval5.U01.%s' % ym) or ''
        ck('doms' in ev, tag + ' · 5호 평가 저장', ev[:80])
        ck(js("()=>{const b=document.getElementById('evGenAll');return !!b}"), tag + ' · 5호 문구 일괄 생성 버튼 있음')

        # ══════ 6호 지출결의서 ══════
        tab('monthly', 'exp6')
        ck(js("()=>{const w=document.getElementById('cwrap');return !!(w&&!w.hidden)}"), tag + ' · 6호 화면 표시')
        rate = js("()=>{const e=document.getElementById('expRateThree');return e?e.value:''}")
        click('#expRateBtn', 300)
        fill('#expRateTwo', '18000', 400)
        raw = ls('wemily.v1.rate6.%s' % year) or ''
        ck('"two":18000' in raw, tag + ' · 6호 연도별 단가 저장(2인 18000)', (raw or rate)[:60])
        click('#expAdd', 600)
        ck(js("()=>{const m=document.getElementById('expFormModal');return !!(m&&!m.hidden)}"), tag + ' · 6호 결의서 입력폼 열림')
        fill('#expVendor', '문구나라'); fill('#expTitle', '프로그램 재료비')
        fill('#expIName0', 'A4용지'); fill('#expIQty0', '2'); fill('#expIPrice0', '5000')
        click('#expFormSave', 700)
        ex = ls('wemily.v1.exp6.%s' % ym) or ''
        ck('문구나라' in ex and '"price":5000' in ex, tag + ' · 6호 결의서 저장', ex[:100])

        # ══════ 7호 모니터링 ══════
        tab('boss', 'mon7')
        ck(js("()=>{const w=document.getElementById('mwrap');return !!(w&&!w.hidden)}"), tag + ' · 7호 화면 표시')
        click('[data-m7sub="pay"]', 400)
        click('#m7sample', 700)
        mon = ls('wemily.v1.mon7.%s' % ym) or ''
        ck('rows' in mon, tag + ' · 7호 결제 대조 자료 생성', mon[:80])
        fill('#m7area', '66.1', 200)
        click('#m7areaSave', 400)
        ck('66.1' in (ls('wemily.v1.mon7cfg') or ''), tag + ' · 7호 면적 설정 저장', ls('wemily.v1.mon7cfg'))

        # ══════ 8호 비치서류 ══════
        tab('boss', 'docs8')
        ck(js("()=>{const w=document.getElementById('d8wrap');return !!(w&&!w.hidden)}"), tag + ' · 8호 화면 표시')
        click('#d8pAdd', 500)
        fill('#d8fName', '스위머스'); fill('#d8fCeo', '홍길동')
        click('#d8FormSave', 600)
        pa = ls('wemily.v1.partner8') or ''
        ck('스위머스' in pa, tag + ' · 8호 협력기관 저장', pa[:80])
        click('[data-d8sub="safety"]', 450)
        click('#d8sAdd', 500)
        topic = js("""()=>{const s=document.getElementById('d8sTopic');
                 if(!s) return '';
                 const o=[...s.options].map(x=>x.value).filter(v=>v&&v!=='직접 입력');
                 if(!o.length) return '';
                 s.value=o[0]; s.dispatchEvent(new Event('change',{bubbles:true})); return o[0];}""")
        if topic:
            fill('#d8sContent', '지진 대피 훈련', 200)
        click('#d8FormSave', 600)
        sa = keys('wemily.v1.safety8.')
        ck(len(sa) > 0, tag + ' · 8호 안전·인권교육 일지 생성', (sa[:3], topic))

        # ══════ 9호 이용자서류 ══════
        tab('boss', 'docs9')
        ck(js("()=>{const w=document.getElementById('d9wrap');return !!(w&&!w.hidden)}"), tag + ' · 9호 화면 표시')
        click('[data-d9code="U02"]', 450)
        click('[data-d9sub="isp"]', 450)
        fill('#d9IspChief', '홍길동', 200)
        click('#d9IspSave', 600)
        ck('홍길동' in (ls('wemily.v1.isp9.U02') or ''), tag + ' · 9호 지원계획 저장', (ls('wemily.v1.isp9.U02') or '')[:70])
        click('[data-d9sub="consent"]', 450)
        click('[data-d9sub="acc"]', 500)
        det = fill('#d9aDetail', '복도 이동 중 넘어짐 — 무릎 찰과상, 냉찜질 후 안정', 250)
        if not det:
            click('#d9AccNew', 400)
            det = fill('#d9aDetail', '복도 이동 중 넘어짐 — 무릎 찰과상, 냉찜질 후 안정', 250)
        click('#d9AccSave', 700)
        ck(bool(ls('wemily.v1.accident9')), tag + ' · 9호 사고보고서 저장', (ls('wemily.v1.accident9') or '')[:60])

        # ══════ 10호 연간마감 ══════
        tab('boss', 'd10')
        ck(js("()=>{const w=document.getElementById('d10wrap');return !!(w&&!w.hidden)}"), tag + ' · 10호 화면 표시')
        try:
            with pg.expect_download(timeout=6000) as dl:
                click('#d10Backup', 200)
            d = dl.value
            ck(d.suggested_filename.endswith('.json') or 'json' in (d.suggested_filename or '').lower(),
               tag + ' · 10호 전체 백업 파일 생성', d.suggested_filename)
        except Exception as e:                     # noqa: BLE001
            ck(False, tag + ' · 10호 전체 백업 파일 생성', str(e)[:120])
        click('[data-d10jump="log|%s-05"]' % year, 700)
        ck(js("()=>{const w=document.getElementById('wrapLog');return !!(w&&!w.hidden)}"), tag + ' · 10호 → 해당 월 2호로 이동')

        # ══════ 서비스 모드 분리(요약) ══════
        click('[data-smode="after"]', 700)
        ck(js("()=>localStorage.getItem('wemily.ui.svcMode')==='after'"), tag + ' · 🎒 방과후 모드 저장')
        click('[data-smode="week"]', 700)
        ck(js("()=>localStorage.getItem('wemily.ui.svcMode')==='week'"), tag + ' · 🌞 주간 모드 복귀')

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
