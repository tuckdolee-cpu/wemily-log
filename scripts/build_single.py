#!/usr/bin/env python3
"""위밀리 활동일지 — 모듈 소스 → 피클 미니앱 단일 HTML 합본.

  python3 scripts/build_single.py            # mini-app/wemily-activity-log/index.html 생성
  python3 scripts/build_single.py --check    # 지금 파일이 소스와 같은지만 확인(다르면 exit 1)

합치는 순서
  · index.html 의 <head> 메타 + css/style.css + 본문 마크업
  · js/*.js 모듈(로드 순서 그대로) — 단 js/sync.js 는 웹 전용이라 뺀다.
  · 맨 앞에 'use strict'; 와 var ADMIN_PIN_ENABLED=false; 를 넣는다
    (auth.js 는 이 값이 undefined 면 true 로 본다 → 미니앱에는 PIN 잠금 창이 없다).

빼는 것
  <!--#web-only--> … <!--#end-->  (HTML)   잠금 화면·서버 연결 설정·전담관리 비밀번호 창
  /*#web-only*/    … /*#end*/     (CSS)    위 요소들의 스타일

미니앱 고유 차이(예전 그대로 유지)
  · PIN 잠금 없음 — ADMIN_PIN_ENABLED=false 라 역할 제한·비밀번호 확인이 모두 꺼진다.
  · 서버 동기화 없음 — sync.js 를 넣지 않으므로 localStorage 에만 저장된다.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(os.path.dirname(ROOT), '..', 'mini-app', 'wemily-activity-log', 'index.html')
OUT = os.path.normpath(OUT)

MODULES = ['storage', 'calculator', 'auth', 'plan', 'log', 'evaluation', 'documents']

HTML_BLOCK = re.compile(r'[ \t]*<!--#web-only-->.*?<!--#end-->[ \t]*\n?', re.S)
CSS_BLOCK = re.compile(r'[ \t]*/\*#web-only\*/.*?/\*#end\*/[ \t]*\n?', re.S)


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def build():
    html = read(os.path.join(ROOT, 'index.html'))
    css = read(os.path.join(ROOT, 'css', 'style.css'))
    js = [read(os.path.join(ROOT, 'js', '%s.js' % m)) for m in MODULES]

    css = CSS_BLOCK.sub('', css).strip('\n')
    html = HTML_BLOCK.sub('', html)

    # <head> 메타(제목까지) — <link> 는 인라인 <style> 로 바꾼다
    head = html.split('</head>')[0]
    metas = '\n'.join(l for l in head.split('\n')
                      if l.strip().startswith('<meta') or '<title>' in l)
    body = html.split('<body>', 1)[1]
    body = body.split('<script src="js/sync.js', 1)[0]      # 웹 전용 동기화 계층 제외
    body = re.sub(r'[ \t]*<script src="js/[^"]*"></script>[ \t]*\n?', '', body)
    body = body.strip('\n')

    script = ["'use strict';",
              '/* 미니앱 빌드 설정 — PIN 잠금·역할 제한 없이 예전 그대로 동작한다 */',
              'var ADMIN_PIN_ENABLED=false;', '']
    script += [s.strip('\n') + '\n' for s in js]

    out = ['<!doctype html>',
           '<html lang="ko" data-wide>',
           '<head>',
           metas,
           '<style>',
           css,
           '</style>',
           '</head>',
           '<body>',
           body,
           '',
           '<script>',
           '\n'.join(script).rstrip(),
           '</script>',
           '',
           '</body>',
           '</html>',
           '']
    return '\n'.join(out)


def main():
    text = build()
    if '--check' in sys.argv:
        cur = read(OUT) if os.path.exists(OUT) else ''
        if cur == text:
            print('OK  미니앱 파일이 모듈 소스와 같습니다: %s' % OUT)
            return 0
        print('DRIFT 미니앱 파일이 모듈 소스와 다릅니다 — build_single.py 를 다시 실행하세요')
        return 1
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(text)
    print('wrote %s (%d bytes)' % (OUT, len(text.encode('utf-8'))))
    return 0


if __name__ == '__main__':
    sys.exit(main())
