#!/usr/bin/env python3
"""위밀리 활동일지 — 리팩토링 전/후 화면·저장값 비교(회귀) 테스트.

같은 저장값으로 시작해 같은 순서로 화면을 눌러 보고, 단계마다
  · 화면 HTML(document.body)
  · localStorage / sessionStorage 전체
  · 콘솔 오류·페이지 오류·네트워크 실패
를 양쪽에서 모아 서로 같은지 확인한다. 100% 동작 보존을 확인하는 주 검증이다.

  # 웹앱(모듈 구조) — 예전 단일 파일과 비교
  python3 tests/diff_old_new.py --old /path/index.original.html --new index.html \
      --seed tests/seed.json --out /tmp/diff-report.json

  # 미니앱 단일 파일 — 예전 미니앱 파일과 비교
  python3 tests/diff_old_new.py --old /path/mini.original.html \
      --new ../mini-app/wemily-activity-log/index.html --seed tests/seed.json --mini

--old/--new 에 폴더를 주면 그 폴더를, 파일을 주면 그 파일 하나를 index.html 로 서비스한다.
"""
import argparse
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

VOLATILE_IDS = ['wmStLast', 'wmStConn', 'wmStCount', 'wmModeChip', 'wmCfgMsg', 'wmErr', 'admMsg', 'toast']

SNAP_JS = """
(ids)=>{
  const c=document.body.cloneNode(true);
  ids.forEach(id=>{ const e=c.querySelector('#'+id); if(e){ if(id==='toast'){ e.textContent=''; e.className=''; } else e.remove(); } });
  return c.innerHTML;
}
"""


def quiet(handler_cls):
    class H(handler_cls):
        def log_message(self, *a):
            pass
    return H


def serve(directory):
    handler = functools.partial(quiet(http.server.SimpleHTTPRequestHandler), directory=directory)
    httpd = socketserver.TCPServer(('127.0.0.1', 0), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, httpd.server_address[1]


def stage(path, folder_root):
    """파일 하나 또는 폴더를 folder_root/index.html (+css, js …) 로 준비."""
    os.makedirs(folder_root, exist_ok=True)
    if os.path.isdir(path):
        for name in os.listdir(path):
            src = os.path.join(path, name)
            dst = os.path.join(folder_root, name)
            if os.path.isdir(src):
                shutil.copytree(src, dst, dirs_exist_ok=True)
            else:
                shutil.copy2(src, dst)
    else:
        shutil.copy2(path, os.path.join(folder_root, 'index.html'))


class Runner:
    def __init__(self, page):
        self.pg = page
        self.steps = []
        self.errors = []
        self.missing = []

    def click(self, sel, wait=380):
        ok = self.pg.evaluate("s=>{const e=document.querySelector(s); if(!e) return false; e.click(); return true;}", sel)
        if not ok:
            self.missing.append('click ' + sel)
        self.pg.wait_for_timeout(wait)
        return ok

    def fill(self, sel, value, wait=350):
        ok = self.pg.evaluate(
            """a=>{const e=document.querySelector(a.s); if(!e) return false;
                 e.value=a.v;
                 e.dispatchEvent(new Event('input',{bubbles:true}));
                 e.dispatchEvent(new Event('change',{bubbles:true}));
                 return true;}""",
            {'s': sel, 'v': value})
        if not ok:
            self.missing.append('select/fill ' + sel)
        self.pg.wait_for_timeout(wait)
        return ok

    def select(self, sel, value, wait=350):
        ok = self.pg.evaluate(
            """a=>{const e=document.querySelector(a.s); if(!e) return false;
                 e.value=a.v; e.dispatchEvent(new Event('change',{bubbles:true})); return true;}""",
            {'s': sel, 'v': value})
        if not ok:
            self.missing.append('select/fill ' + sel)
        self.pg.wait_for_timeout(wait)
        return ok

    def snap(self, label):
        data = self.pg.evaluate(
            """ids=>{
              const c=document.body.cloneNode(true);
              ids.forEach(id=>{ const e=c.querySelector('#'+id); if(e){ if(id==='toast'){ e.textContent=''; e.className=''; } else e.remove(); } });
              /* script 태그(인라인 ↔ 외부 파일)와 주석 노드는 화면에 그려지지 않으므로 비교에서 뺀다 */
              c.querySelectorAll('script').forEach(x=>x.remove());
              const walk=document.createTreeWalker(c, NodeFilter.SHOW_COMMENT);
              const cs=[]; while(walk.nextNode()) cs.push(walk.currentNode);
              cs.forEach(n=>n.parentNode.removeChild(n));
              const ls={}, ss={};
              for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); ls[k]=localStorage.getItem(k); }
              for(let i=0;i<sessionStorage.length;i++){ const k=sessionStorage.key(i); ss[k]=sessionStorage.getItem(k); }
              return {
                html: c.innerHTML,
                ls: Object.keys(ls).sort().map(k=>[k,ls[k]]),
                ss: Object.keys(ss).sort().map(k=>[k,ss[k]]),
                scrollW: document.documentElement.scrollWidth,
                clientW: document.documentElement.clientWidth
              };
            }""",
            VOLATILE_IDS)
        data['label'] = label
        self.steps.append(data)
        return data


def scenario(R, web=True):
    """양쪽 페이지에 똑같이 적용하는 조작 순서."""
    R.snap('00 첫 화면')

    # ── 2호 활동일지: 날짜 열어 상태·메모 저장
    R.click('[data-pgrp="daily"]'); R.click('[data-ptab="log"]')
    R.snap('01 2호 활동일지')
    R.click('[data-date="2026-12-02"]')
    R.snap('02 일지 시트 열림')
    R.fill('#note', '회귀 테스트 메모')
    R.click('[data-st="change"]')              # 상태: 프로그램 변경
    R.fill('#dayProv', '김선생')
    R.fill('#winS', '10:00'); R.fill('#winE', '14:00')     # 결제 인정시간 변경 → 시간표 보정
    R.snap('03b 인정시간 변경')
    R.click('#doneBtn')
    R.snap('03 일지 저장')

    # ── 2호 그룹 일괄 출석·송영
    R.click('#bulkOpen'); R.snap('04 일괄 출석 창')
    R.click('#bulkAll'); R.snap('05 일괄 전원 선택')
    R.click('#bulkSave'); R.snap('06 일괄 저장')
    R.click('#mbClose') if R.pg.evaluate("()=>!!document.getElementById('mbClose')") else None

    # ── 1호 활동계획: 날짜 칸 열어 편집
    R.click('[data-pgrp="monthly"]'); R.click('[data-ptab="plan"]')
    R.snap('07 1호 활동계획')
    R.click('[data-pcal="2027-01-05"]')
    R.snap('08 계획 시트')
    R.click('[data-pact="수영"]'); R.snap('09 계획 시트 — 활동 선택')
    R.click('[data-pcat="coop"]'); R.click('#pClose'); R.snap('10 계획 저장')
    R.click('[data-actsel="A1"]'); R.snap('11 활동별 주차별 입력')
    R.fill('input[data-w="1"]', '줄넘기'); R.snap('12 주차별 세부활동 입력')
    R.click('[data-actgo="1"]'); R.snap('13 1주차 넣기')
    R.click('#pActRun'); R.snap('14 1호 계획에 반영')

    # ── 3호 송영현황 · 4호 차량일지 · 5호 월말평가
    R.click('[data-ptab="tr"]'); R.snap('10 3호 송영현황')
    R.click('[data-pgrp="daily"]'); R.click('[data-ptab="veh"]'); R.snap('11 4호 차량일지')
    R.click('[data-pgrp="monthly"]'); R.click('[data-ptab="eval"]'); R.snap('12 5호 월말평가')

    # ── 전담관리 잠금
    if web:
        R.click('[data-prole="boss"]'); R.snap('13 전담관리 비밀번호 창')
        R.fill('#admPin', '2580'); R.fill('#admPin2', '2580')
        R.click('#admOk'); R.snap('14 전담관리 올라감')

    # ── 6~10호 서류
    R.click('[data-pgrp="monthly"]'); R.click('[data-ptab="exp6"]'); R.snap('15 6호 지출결의')
    R.click('#expRateBtn'); R.snap('16 6호 단가 펼침')
    R.click('[data-pgrp="boss"]'); R.click('[data-ptab="mon7"]'); R.snap('17 7호 모니터링')
    R.click('[data-ptab="docs8"]'); R.snap('18 8호 비치서류')
    R.click('[data-ptab="docs9"]'); R.snap('19 9호 이용자서류')
    R.click('[data-ptab="d10"]'); R.snap('20 10호 연간마감')

    # ── 센터 초기 설정(이용자 서비스 유형 연동)
    R.click('#ccBtn'); R.snap('21 센터 초기 설정')
    R.select('[data-ccusvc="U01"]', 'ext'); R.snap('22 서비스 유형 변경(확장형)')
    R.select('[data-ccusvc="U02"]', 'basic'); R.snap('23 서비스 유형 변경(기본형)')
    R.click('#ccClose'); R.snap('24 설정 닫기')
    R.click('[data-pgrp="monthly"]'); R.click('[data-ptab="plan"]'); R.snap('25 1호 서비스 유형 반영')
    R.click('[data-pgrp="daily"]'); R.click('[data-ptab="log"]'); R.snap('26 2호 서비스 유형 반영')

    # ── ⚡ 오늘 할 일(30초 모드)
    R.click('[data-pgrp="daily"]'); R.click('[data-ptab="today"]'); R.snap('27 오늘 할 일')

    # ── 서비스 모드 전환 🌞 ↔ 🎒
    R.click('[data-smode="after"]'); R.snap('28 방과후 모드')
    R.click('[data-pgrp="daily"]'); R.click('[data-ptab="log"]'); R.snap('29 방과후 2호')
    R.click('[data-smode="week"]'); R.snap('30 주간 모드 복귀')

    # ── 제공인력으로 내려오기 → 대표관리 그룹 다시 시도(웹: 비밀번호 창 / 미니: 바로 올라감)
    R.click('[data-prole="staff"]'); R.snap('31 제공인력 모드')
    R.click('[data-prole="boss"]'); R.snap('32 전담관리 다시 시도')
    if web:
        R.fill('#admPin', '2580'); R.click('#admOk'); R.snap('33 비밀번호 다시 입력')
        R.click('[data-pgrp="boss"]'); R.snap('34 대표관리 그룹')


def run(port, seed, web=True, viewport=(1280, 800)):
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': viewport[0], 'height': viewport[1]})
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERROR %s' % e))
        pg.on('console', lambda m: errs.append('CONSOLE %s %s' % (m.type, m.text)) if m.type == 'error' else None)
        pg.on('requestfailed', lambda r: errs.append('REQFAIL %s %s' % (r.url, r.failure)) if 'script.google.com' not in r.url else None)
        pg.route('**script.google.com/**', lambda route: route.abort())
        pg.goto('http://127.0.0.1:%d/' % port)
        pg.evaluate("()=>{localStorage.clear();sessionStorage.clear();}")
        if seed:
            pg.evaluate("(s)=>{Object.keys(s).forEach(k=>localStorage.setItem(k,s[k]));}", seed)
        pg.reload()
        pg.wait_for_timeout(900)
        pg.evaluate("()=>{const l=document.getElementById('wmLock'); if(l) l.hidden=true; document.body.style.overflow='';}")
        R = Runner(pg)
        scenario(R, web=web)
        b.close()
    return [{'label': s['label'], 'html': s['html'], 'ls': s['ls'], 'ss': s['ss'],
             'overflow': s['scrollW'] - s['clientW']} for s in R.steps], errs, R.missing


def first_diff(a, b, n=6):
    al, bl = a.split('\n'), b.split('\n')
    out = []
    for i in range(max(len(al), len(bl))):
        x = al[i] if i < len(al) else '<없음>'
        y = bl[i] if i < len(bl) else '<없음>'
        if x != y:
            out.append({'line': i + 1, 'old': x[:300], 'new': y[:300]})
            if len(out) >= n:
                break
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--old', required=True)
    ap.add_argument('--new', required=True)
    ap.add_argument('--seed', default=os.path.join(HERE, 'seed.json'))
    ap.add_argument('--mini', action='store_true', help='PIN 잠금이 없는 미니앱 판으로 비교')
    ap.add_argument('--out', default=None)
    ap.add_argument('--viewport', default='1280x800')
    a = ap.parse_args()
    vw, vh = [int(x) for x in a.viewport.lower().split('x')]
    seed = json.load(open(a.seed, encoding='utf-8')) if a.seed and os.path.exists(a.seed) else {}

    tmp = tempfile.mkdtemp(prefix='wm-diff-')
    stage(a.old, os.path.join(tmp, 'old'))
    stage(a.new, os.path.join(tmp, 'new'))
    h1, p1 = serve(os.path.join(tmp, 'old'))
    h2, p2 = serve(os.path.join(tmp, 'new'))

    old_steps, old_err, old_miss = run(p1, seed, web=not a.mini, viewport=(vw, vh))
    new_steps, new_err, new_miss = run(p2, seed, web=not a.mini, viewport=(vw, vh))
    h1.shutdown(); h2.shutdown()

    def normv(v):
        # 실행 시각이 들어가는 값(저장 시각 at · 동기화 대기열 시각)만 지운다
        v = re.sub(r'"at"\s*:\s*\d+', '"at":0', v)
        v = re.sub(r'\b\d{13}\b', '<ts>', v)
        v = re.sub(r'\b\d{10}\b', '<ts10>', v)
        return v

    def norm(html):
        # 빌드 마커(<!--#web-only-->) 자리가 만드는 빈 줄만 지운다 — 내용은 그대로 비교한다.
        # '예: 홍길동' → '예: 홍길동' 은 공개 저장소에 개인 이름을 남기지 않으려고 일부러 바꾼
        # 자리표시자 문구라, 비교할 때 같은 글자로 맞춘다(동작 차이 아님).
        html = re.sub(r'예: [가-힣]{3}', '예: ○○○', html)
        return '\n'.join(l for l in html.split('\n') if l.strip())

    problems = []
    for o, n in zip(old_steps, new_steps):
        if o['label'] != n['label']:
            problems.append({'step': o['label'], 'problem': '단계 이름이 어긋남'})
            continue
        if norm(o['html']) != norm(n['html']):
            problems.append({'step': o['label'], 'problem': '화면 HTML 다름',
                             'diff': first_diff(norm(o['html']), norm(n['html']))})
        ol = [(k, normv(v)) for k, v in o['ls']]
        nl = [(k, normv(v)) for k, v in n['ls']]
        if ol != nl:
            ok = dict(ol); nk = dict(nl)
            ks = sorted(set(ok) | set(nk))
            d = [{'key': k, 'old': (ok.get(k) or '')[:160], 'new': (nk.get(k) or '')[:160]}
                 for k in ks if ok.get(k) != nk.get(k)]
            problems.append({'step': o['label'], 'problem': 'localStorage 다름', 'diff': d[:8]})
        if o['ss'] != n['ss']:
            problems.append({'step': o['label'], 'problem': 'sessionStorage 다름'})
        if n['overflow'] > 0:
            problems.append({'step': n['label'], 'problem': '가로 넘침 %dpx' % n['overflow']})

    report = {
        'old': a.old, 'new': a.new, 'mini': a.mini, 'viewport': '%dx%d' % (vw, vh),
        'steps': len(old_steps),
        'problems': problems,
        'missing_controls': new_miss[:12],
        'old_errors': old_err[:8],
        'new_errors': new_err[:8],
    }
    print(json.dumps(report, ensure_ascii=False, indent=1)[:20000])
    if a.out:
        json.dump(report, open(a.out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    ok = not problems and not new_err
    print('\n결과:', 'PASS — 예전과 화면·저장값이 모두 같습니다' if ok else 'FAIL — 위 문제를 확인하세요')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
