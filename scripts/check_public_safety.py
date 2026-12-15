#!/usr/bin/env python3
"""공개 저장소 업로드 전 점검 — 개인정보·비밀값이 파일에 박혀 있지 않은지 스캔한다.

`tuckdolee-cpu/wemily-log` 는 공개(Public) 저장소이고 GitHub Pages로 누구나 열 수 있다.
그래서 커밋 전에 이 스크립트를 돌려 아래 항목이 없는지 확인한다.

  · 휴대전화·유선 전화번호, 이메일 주소
  · 구글 시트/드라이브 ID, Apps Script 웹 앱 주소(허용된 진입점 1개 제외)
  · 실제 PIN 숫자, API 키·비밀키·개인키, 주민등록번호·카드번호 형태
  · 개인 이름(알려진 이름 목록)

  python3 scripts/check_public_safety.py            # 이 폴더 전체
  python3 scripts/check_public_safety.py --root .   # 다른 위치
  python3 scripts/check_public_safety.py --list-all # 통과/실패 모두 자세히

허용 목록
  · js/sync.js 의 BUILTIN_API_URL — 앱이 접속하는 공개 웹 앱 진입점.
    PIN 없이는 아무 데이터도 읽거나 쓸 수 없어 공개해도 안전하다(핸드오버 문서 참고).
"""
import argparse
import os
import re
import sys

SKIP_DIRS = {'.git', 'node_modules', '__pycache__', '.idea', '.vscode'}
SKIP_EXT = {'.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.pdf', '.zip', '.woff', '.woff2'}

# 허용: 공개해도 되는 Apps Script 진입점 (PIN 없이는 아무것도 못 함)
ALLOWED_SCRIPT_IDS = {
    'AKfycbztPb4h-A2_qLzg56XoNs9xZK9hlbbUFtyQzv7sNzV0tvv4f2s3LRg5_ldiBnXEcwwhMA',
}
# 자리표시용으로 쓰는 가짜 번호·이메일(모두 0 이거나 example)은 개인정보가 아니다
PLACEHOLDER = re.compile(r'^0{2,3}[-.\s]?0{3,4}[-.\s]?0{4}$|^010-0000-0000$|@example\.(com|org)$')

# 알려진 개인 이름(문서·코드에 남으면 안 됨). 필요하면 여기에 추가한다.
PERSONAL_NAMES = ['이창재', '주영', '김진헌', '김규민', '곽동현', '이재준', '심재환']

CHECKS = [
    ('휴대전화번호', re.compile(r'01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}')),
    ('일반전화번호', re.compile(r'0(2|3[1-3]|4[1-4]|5[1-5]|6[1-4]|7[0-9])[-.\s]?\d{3,4}[-.\s]?\d{4}')),
    ('이메일 주소', re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}')),
    ('구글 시트/드라이브 ID', re.compile(r'(?:spreadsheets|document|drive)/d/[A-Za-z0-9_-]{20,}')),
    ('Apps Script 웹앱 주소', re.compile(r'script\.google\.com/macros/s/[A-Za-z0-9_-]{20,}')),
    ('코드에 박힌 PIN 숫자', re.compile(r'(?:PIN_CODE|pin)\s*[:=]\s*[\'"](\d{4,8})[\'"]')),
    ('API 키 형태', re.compile(r'(?:AIza[0-9A-Za-z_-]{35}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{36}|xox[baprs]-[A-Za-z0-9-]{10,})')),
    ('개인키 블록', re.compile(r'BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY')),
    ('주민등록번호 형태', re.compile(r'\b\d{6}[-]\d{7}\b')),
    ('카드번호 형태', re.compile(r'\b(?:\d{4}[- ]){3}\d{4}\b')),
]

MAX_LINE = 400
SELF = os.path.abspath(__file__)


def scan(root, verbose=False):
    problems = []
    scanned = 0
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fn in filenames:
            ext = os.path.splitext(fn)[1].lower()
            if ext in SKIP_EXT:
                continue
            path = os.path.join(dirpath, fn)
            if os.path.abspath(path) == SELF:
                continue          # 이 스크립트의 허용 목록·이름 목록은 검사 대상이 아니다
            rel = os.path.relpath(path, root)
            try:
                text = open(path, encoding='utf-8').read()
            except UnicodeDecodeError:
                continue
            scanned += 1
            for name, rx in CHECKS:
                for m in rx.finditer(text):
                    hit = m.group(0)
                    if name == 'Apps Script 웹앱 주소' and any(sid in hit for sid in ALLOWED_SCRIPT_IDS):
                        continue
                    if PLACEHOLDER.search(hit):
                        continue
                    line_no = text[:m.start()].count('\n') + 1
                    problems.append({'kind': name, 'file': rel, 'line': line_no, 'text': hit[:120]})
            for nm in PERSONAL_NAMES:
                if nm in text:
                    idx = text.index(nm)
                    problems.append({'kind': '개인 이름(%s)' % nm, 'file': rel,
                                     'line': text[:idx].count('\n') + 1, 'text': nm})
    return problems, scanned


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--list-all', action='store_true')
    a = ap.parse_args()
    problems, scanned = scan(a.root, a.list_all)

    # 같은 파일·줄·종류는 한 번만 보여 준다
    uniq = {}
    for p in problems:
        uniq[(p['kind'], p['file'], p['line'])] = p
    problems = list(uniq.values())

    print('검사한 파일: %d개  (%s)' % (scanned, os.path.abspath(a.root)))
    if not problems:
        print('통과 — 개인정보·비밀값으로 보이는 문자열이 없습니다.')
        return 0
    print('발견 %d건:' % len(problems))
    for p in problems:
        print('  · [%s] %s:%d  %s' % (p['kind'], p['file'], p['line'], p['text']))
    print('\n공개 저장소에 올리기 전에 지우거나 플레이스홀더로 바꾸세요.')
    return 1


if __name__ == '__main__':
    sys.exit(main())
