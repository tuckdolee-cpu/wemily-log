# 위밀리 활동일지 — 개발 인수인계 문서

> 이 문서는 `deliverables/wemily-log-web`(저장소 `tuckdolee-cpu/wemily-log`)의 개발·운영을 넘겨받는 사람을 위한 것입니다.
> 마지막 갱신: 2026-12-15 (모듈 구조 리팩토링 + 배포 검증 완료 시점)

---

## 1. 한눈에 보기

| 항목 | 내용 |
| --- | --- |
| 무엇 | 발달장애인 주간활동·방과후활동 제공기관(위밀리 동백점)의 **활동일지·행정서류 웹앱** |
| 웹앱 주소 | <https://tuckdolee-cpu.github.io/wemily-log/> |
| 피클 미니앱 | id `419f2270-d246-45ee-b72d-faa728c2c24b` (같은 소스를 단일 HTML로 합쳐 배포) |
| 저장 방식 | ① 브라우저 `localStorage`(주 저장) → ② Google 시트 미러(Apps Script, 선택) |
| 서버 코드 | `gas/Code.gs` (Google Apps Script, 시트 1개 + `kv_store` 탭) |
| 빌드 도구 | 없음. 정적 파일(HTML/CSS/JS)만. 미니앱용 합본만 `scripts/build_single.py` |
| 화면 수 | 1호~10호 + ⚡ 오늘 할 일 + ⚙️ 센터 초기 설정 |
| 서비스 모드 | 🌞 주간활동(`wemily.v1.*`) / 🎒 방과후활동(`wemily.after.v1.*`) — 저장소 분리 |
| 공개 여부 | **공개(Public) 저장소**. 개인정보·비밀값 반입 금지 → `scripts/check_public_safety.py` 참고 |

---

## 2. 디렉토리 구조

```
wemily-log/
├── index.html              화면 뼈대(마크업) — CSS·JS는 외부 파일로 불러온다 (?v=YYYYMMDD 캐시 방지)
├── README.md               사용자용 안내
├── HANDOVER.md             이 문서(개발 인수인계)
├── css/
│   └── style.css           전체 스타일 + PIN 잠금/서버 동기화 화면 스타일
├── js/                     앱 코드(8개 모듈, 아래 3장 참고)
│   ├── storage.js
│   ├── calculator.js
│   ├── auth.js
│   ├── plan.js
│   ├── log.js
│   ├── evaluation.js
│   ├── documents.js
│   └── sync.js
├── gas/
│   └── Code.gs             Google Apps Script 서버 코드(PIN·시트ID는 플레이스홀더)
├── scripts/
│   ├── build_single.py     모듈 소스 → 피클 미니앱 단일 HTML 합본
│   └── check_public_safety.py  공개 저장소 반입 금지 문자열 스캔
└── tests/
    ├── ui_checks.py            화면이 뜨고 오류·가로 넘침이 없는지(모바일·PC)
    ├── test_docs_1_10.py       1호~10호 입력→저장 경로
    ├── test_mode_separation.py 주간/방과후 저장소 분리
    ├── test_gas.py             Apps Script 서버 동작(quickjs, 브라우저 불필요)
    └── diff_old_new.py         리팩토링 전후 1:1 비교(개발용·기준 파일 필요)
```

---

## 3. JS 모듈 역할 · 로드 순서 · 의존 관계

### 3.1 로드 순서 (index.html)

```
storage.js → calculator.js → auth.js → plan.js → log.js → evaluation.js → documents.js → sync.js
```

- `documents.js` 끝에서 **`boot()` 를 한 번 호출**합니다(로드 순서상 마지막 앱 모듈이라 여기에 둡니다).
- `sync.js` 는 웹앱 전용(서버 동기화·PIN 잠금 화면)이며 **가장 마지막**에 로드합니다.
  `boot()` 가 끝난 뒤 `DOMContentLoaded` 에서 동기화를 시작하는 원래 순서를 지키기 위해서입니다.
- 미니앱 합본에는 `sync.js` 가 들어가지 않습니다.

### 3.2 모듈별 책임

| 파일 | 줄 수(약) | 담당 |
| --- | --- | --- |
| `storage.js` | 980 | **기반 계층.** 기준값(`SERVICES`·`ST`·`HOLIDAYS`·`PLAN_WEEK`/`PLAN_AFTER`), 서비스 모드 접두어(`STORE_WEEK`/`STORE_AFTER`/`applyStore()`), 유틸(`trimS`·`parseAct`·`esc`·`mins`·`clone`…), 로컬/세션 스토리지 래퍼, 전역 상태(`state`), 그룹, 제공인력 명단·배정, 이용자별 서비스 유형, 공용 UI(토스트·접이식 카드) |
| `calculator.js` | 220 | **계산.** `statsOf`(인정시간·송영·합계), `fitBlocks`(인정구간 변경 시 시간표 보정), `dayInfo`, `totals`, 주간/방과후 그룹단가(`TRG`·`TRG_AFTER`·`EXP_RATE_DEF`), 연도별 단가 읽기/쓰기(`readTrPrice`·`expReadRate`), 금액 서식(`comma`·`korAmount`·`expMoney`), `expRateFor`(바우처 단가) |
| `auth.js` | 1,180 | **권한·화면 배치.** `PROLE`(제공인력/전담관리), 탭 구조(`PGROUPS`·`PTABS`), `roleCanOpen`·`roleGuard`·`goTab`·`renderTabs`·`renderMode`, 전담관리 비밀번호(SHA-256 해시만 저장), `ADMIN_PIN_ENABLED` 스위치 |
| `plan.js` | 1,770 | **1호 활동계획.** 계획표(요일별 고정 틀·휴관일·주차 활동), 활동 등록(`activities`), 활동별 주차별 입력·반영 |
| `log.js` | 1,560 | **2호 활동일지 + 오늘 할 일.** 상단/게이지/달력/집계/특이사항/일지 시트, 그룹 일괄 출석·송영, 월간 전체 현황, 빈 상태 안내, ⚡ 오늘 할 일(30초 모드) |
| `evaluation.js` | 740 | **5호 월말평가·학부모 알림장.** 2호 기록 → 영역별 평가·문구·알림장 |
| `documents.js` | 9,070 | **서류 나머지 전부.** 3호 송영현황(연도별 단가), 4호 차량·운행일지, 6호 지출결의서·예산(카드/입력폼/3장 세트), 7호 모니터링·결제 대조, 8호 비치서류(협력기관·안전/인권교육·인력·보험), 9호 이용자서류(지원계획·동의 4종·사고보고·특성), ⚙️ 센터 초기 설정, [서식 제13호], 월간 시간표 포스터, 브랜드 로고, **앱 시작(`boot`)** |
| `sync.js` | 500 | **웹앱 전용.** PIN 잠금 화면, JSONP 읽기/`text/plain` POST 쓰기, 대기열(`pending`)·삭제표시(`tomb`), ☁️ 동기화 패널 |

### 3.3 의존 관계 (호출 방향)

```
sync.js ──(window.__WM_STORE, window.__WMSYNC 훅)──► storage.js(lsSet/lsDel)
   └─(window.__WM_BOOT)──► documents.js(boot)

auth.js  ──► storage.js(state·ssGet) · plan/log/documents 의 render* 함수 호출
plan.js  ──► storage.js · calculator.js · log.js(2호 반영 결과 보기)
log.js   ──► storage.js · calculator.js(집계·인정시간)
evaluation.js ──► log.js(2호 기록) · storage.js
documents.js  ──► 거의 모든 모듈(서류가 화면·계산·저장을 모두 읽음)
```

- **모든 함수·변수는 전역입니다.** 원래 한 파일의 IIFE 안에 있던 코드를 이름 하나 바꾸지 않고 그대로 옮겨,
  기존 호출·서식·저장값·인라인 참조가 100% 그대로 동작합니다. (모듈 간 경계는 "책임"이지 "캡슐화"가 아닙니다.)
- 각 파일은 맨 위 `'use strict';` 로 시작합니다(원래 IIFE가 strict 였음).
- 전역 이름이 브라우저 기본 속성(`window.name`·`location` 등)과 겹치지 않음을 확인했습니다(충돌 0건).

### 3.4 웹앱 / 미니앱 차이 — `ADMIN_PIN_ENABLED` 하나

| | 웹앱(index.html) | 미니앱(build_single.py 결과) |
| --- | --- | --- |
| `ADMIN_PIN_ENABLED` | (선언 없음) → `true` | 빌드가 맨 앞에 `var ADMIN_PIN_ENABLED=false;` |
| PIN 잠금·전담관리 비밀번호 | 있음 | 없음(예전과 동일) |
| 서버 동기화(`sync.js`) | 있음 | 없음(기기 저장만) |
| 역할 기본값 | 항상 제공인력, 전담관리는 비밀번호로 | 기기에 기억된 역할(기본 전담관리) |
| 그 외 화면·계산·저장 | **동일** |

코드 안에서 갈라지는 곳은 `if(ADMIN_PIN_ENABLED)` 로 표시해 두었습니다(`auth.js` 8곳, `documents.js` 4곳).
**미니앱 고유 동작을 바꾸려면 이 스위치를 쓰세요. 두 앱의 코드가 갈라지지 않습니다.**

---

## 4. localStorage 저장 키 전체 목록

`STORE` 는 현재 서비스 모드의 접두어입니다.
🌞 주간 = `wemily.v1.` / 🎒 방과후 = `wemily.after.v1.` (키 이름은 같고 접두어만 다름)
`SHARED` 는 항상 `wemily.v1.` (두 모드가 함께 쓰는 센터 공통값)

### 4.1 센터 공통 (두 모드가 함께 씀)

| 키 | 값(JSON) | 설명 |
| --- | --- | --- |
| `wemily.v1.codes` | `["U01","U02",…]` | 이용자 코드 목록(문자열 배열) |
| `wemily.v1.groups` | `[{id:"A",name:"A그룹",members:["U01","U02"]}]` | 그룹. `id` 는 A·B·C… |
| `wemily.v1.providers` | `[{id:"P1",name:"김선생",memo:"",users:[…],usersA:[…]}]` | 제공인력 명단. `users`=주간 담당, `usersA`=방과후 담당(각 최대 3명) |
| `wemily.v1.staff` | `[{id:"S1",name:"김선생",acts:["수영"]}]` | 선생님 명단(1호 담당 활동 표시용) |
| `wemily.v1.vehicles` | `[{id:"V01",model:"카니발",plate:"12가3456",driver:"",helper:""}]` | 센터 차량 |
| `wemily.v1.activities` | `[{id:"A1",name:"생활체육"}]` | 1호 활동 등록 목록 |
| `wemily.v1.centercfg` | `{name,opType,openDate,updated}` | 센터 운영정보 |
| `wemily.v1.usvc.<코드>` | `"basic"\|"ext"\|"after"` | 이용자별 서비스 유형(센터 초기 설정) |
| `wemily.v1.adminPinHash` | `"<sha256 hex 64자>"` | 전담관리 비밀번호 **해시만**(웹앱 전용) |
| `wemily.ui.svcMode` | `"week"\|"after"` | 이 기기의 서비스 모드(동기화 대상 아님) |
| `wemily.ui.viewProv` | `"P1"` | 이 기기의 담당 제공인력 필터(동기화 대상 아님) |

### 4.2 모드별 저장 (🌞 `wemily.v1.*` / 🎒 `wemily.after.v1.*`)

| 키 | 값(JSON) | 설명 |
| --- | --- | --- |
| `STORE+'svc.'+코드+'.'+YM` | `"basic"` | 그 달 그 이용자의 서비스 유형(1호에서 확정) |
| `STORE+'vtype.'+코드` | `"one"\|"two"\|"three"\|"four"` | 일지 입력용 그룹 유형(단가 계산 기준) |
| `STORE+'day.'+코드+'.'+YM+'.'+날짜` | 아래 Day | 2호 하루 기록 |
| `STORE+'plan2.'+YM+'.'+그룹ID` | 아래 Plan | 1호 계획표 |
| `STORE+'actweek.'+YM` | `{활동ID:{주차:"세부활동"}}` | 활동별 주차 계획 |
| `STORE+'actlast.'+YM` | `{활동ID:{slots,weeks,period,dows,at}}` | 마지막 반영 기록 |
| `STORE+'staffplan.'+YM+'.'+선생님ID` | `{scope:"A",acts:{활동명:{주차:"세부활동"}}}` | (이전 방식) 선생님별 계획 — 읽기 호환용 |
| `STORE+'trcfg.'+코드` | `{group:"two"\|"three",region:"normal"\|"rural",from,to,vehicleId}` | 3호 송영 설정 |
| `STORE+'trprice.'+연도` | `{two:16620,three:13300}` | 3호 연도별 그룹단가 |
| `STORE+'vlog.'+차량ID+'.'+날짜` | `{am:{driver,helper,note},pm:{driver,helper,note}}` | 4호 운행일지 |
| `STORE+'eval5.'+코드+'.'+YM` | 아래 Eval5 | 5호 월말평가 |
| `STORE+'exp6.'+YM` | `[{id:"2026-12-001",…}]` | 6호 지출결의서 목록 |
| `STORE+'exp6cfg.'+YM` | `{basis:"cur"\|"prev"\|"manual",manual:0}` | 6호 수입 기준 |
| `STORE+'exp6seq.'+YM` | `"3"` | 6호 문서번호 시퀀스 |
| `STORE+'rate6.'+연도` | `{one:25910,two:17270,three:13820,four?:13820}` | 6호 연도별 시간당 단가 |
| `STORE+'trprice6.'+연도` | `{two,three}` | 6호 단가의 옛 저장 위치(읽기 호환) |
| `STORE+'mon7cfg'` | `{area:66.1}` | 7호 월 제공시간(면적) |
| `STORE+'mon7.'+YM` | `{ym,src,rows:[…],skipped,importedAt}` | 7호 결제 대조 자료 |
| `STORE+'partner8'` | `[{id,name,ceo,addr,tel,program,cap,start,end,signed,date,writer,note}]` | 8호 협력기관 |
| `STORE+'safety8.'+연도` | `[{id,date,half,kind,topic,instructor,attend,count,content,photos[],writer}]` | 8호 안전·인권교육 일지 |
| `STORE+'staffdoc8'` | `{선생님ID:{oath,oathDate,eduDate,eduDue,liabEnd,four,note}}` | 8호 인력 서류 상태 |
| `STORE+'staffcert8.'+연도` | `{선생님ID:{H1:{done,date,img},H2:{…}}}` | 8호 인권교육 수료증(이미지 dataURL) |
| `STORE+'isp9.'+코드` | 아래 Isp9 | 9호 지원계획·평가 |
| `STORE+'consent9.'+코드` | 아래 Consent9 | 9호 신규 동의 4종 |
| `STORE+'accident9'` | `[{id,when,code,place,type,detail,aid,notify,prevent,worker,chief,createdAt}]` | 9호 사고보고서 목록 |
| `STORE+'profile9.'+코드` | `{ver,type,tags:[],note,updated}` | 9호 이용자 특성 |
| `STORE+'d13.name.'+코드` | `"이용자 이름"` | [서식 13호] 성명 |
| `STORE+'d13.org.'+코드` | `"기관명"` | [서식 13호] 기관 |
| `STORE+'d13.prov.'+코드` | `"김선생"` | [서식 13호] 제공인력 |
| `STORE+'d13.date.'+코드+'.'+YM` | `"2026. 12. 31.(목)"` | [서식 13호] 작성일 |
| `STORE+'d13.cut.'+코드+'.'+YM` | `"15:00"` | [서식 13호] 인정시간 종료 |

### 4.3 JSON 스키마(주요 구조)

```jsonc
// Day — wemily.v1.day.{코드}.{YYYY-MM}.{YYYY-MM-DD}
{
  "st": "normal|absent|early|change|sub",   // 출결 상태
  "ws": "09:30", "we": "15:00",             // 결제 인정시간(시작·종료)
  "b": [ {"s":"09:30","e":"10:00","t":"등교지도","c":"in|out|coop","o":"기관명"} ],
  "adj": {"in":0,"out":0,"coop":0},         // 손으로 더한/뺀 시간
  "tr": "none|round|one|am|pm",             // 송영(왕복·편도·등원·하원)
  "nm": "",                                  // 대체인력 이름
  "note": "",                                // 특이사항
  "prov": "김선생"                           // 그날 서비스제공인력(직접 입력)
}

// Plan2 — wemily.v1.plan2.{YYYY-MM}.{그룹ID}
{
  "svc":"basic|ext|after", "codes":["U01"],
  "off":["2026-12-24"], "autooff":["2026-12-25"],   // 사용자 휴관 / 공휴일 자동 휴관
  "fixed":{ "1":[{"s":"09:30","e":"10:00","t":"등교지도","c":"in","o":""}] },  // 요일별 고정 틀
  "slot":{ "1":3 },                                  // 요일별 기본 교시 수
  "wk":{ "2":{ "3":{"big":"수영","detail":"자유형","cat":"coop","org":"스위머스"} } }, // 주차×요일 활동
  "opt":"keep", "gen":"", "group":"A"
}

// Eval5 — wemily.v1.eval5.{코드}.{YYYY-MM}
{
  "ver":1,
  "doms":{ "music":{"tags":["active"],"memo":"","text":"…","gen":"…","on":null,"acts":"…","keywords":"…"} },
  "extra":[], "mv":{}, "disp":"code|name", "nameMode":"…"
}

// Isp9 — wemily.v1.isp9.{코드}
{
  "ver":1,"svc":"basic","date":"2026-12-01","worker":"","chief":"",
  "startDate":"","planDate":"","periodStart":"","periodEnd":"",
  "evalStage":"","midDoneDate":"","finalDoneDate":"",
  "goals":[],"summary":"","adjust":"keep","guardian":"","updated":""
}

// Consent9 — wemily.v1.consent9.{코드}
{
  "ver":1,
  "c14":{"from":"","to":"","svc":"basic","selfPay":"","special":"","sign":"","signedAt":""},
  "c15":{"collect":false,"provide":false,"unique":false,"date":"","sign":"","signedAt":""},
  "c26":{"ename":"","etel":"","note":"","transfer":false,"sign":"","signedAt":""},
  "c38":{"comm":"","prefer":"","caution":"","sign":"","signedAt":""}
}

// Exp6 (배열의 한 건) — wemily.v1.exp6.{YYYY-MM}
{
  "id":"2026-12-001","cat":"prog|op","date":"2026-12-05","payDate":"2026-12-05",
  "payMethod":"법인카드","vendor":"문구나라","title":"프로그램 재료비",
  "items":[{"name":"A4용지","spec":"80g","qty":2,"price":5000}],
  "note":"","org":"위밀리",
  "roles":{"staff":"","team":"","chief":""},
  "inspect":{"date":"","inspector":"","result":"적합","note":""},
  "receiptImgs":["data:image/jpeg;base64,…"], "itemImgs":[]
}
```

### 4.4 서버 동기화 계층 키 (웹앱 전용)

| 키 | 값 | 설명 |
| --- | --- | --- |
| `wmweb.api` | `"https://script.google.com/macros/s/…/exec"` | 연결된 웹 앱 주소 |
| `wmweb.pin` | `"****"` | 이 기기에만 저장하는 PIN(서버로 보내지 않고 요청마다 함께 전송) |
| `wmweb.pending` | `{키:값}` | 아직 못 올린 변경(대기열) |
| `wmweb.tomb` | `{키:1}` | 기기에서 지운 키(서버에서도 지우기 위해) |
| `wmweb.lastSync` | `1797…` (epoch ms) | 마지막 동기화 시각 |
| `wmweb.dev` | `"dev-ab12cde"` | 이 기기 임의 ID(`updated_by`) |

### 4.5 sessionStorage (기기 기억 — 새 탭을 닫으면 사라짐)

`code`(선택 이용자) `lg`(그룹 필터) `ym`·`pym`(보는 달·계획 달) `mode`·`umode`·`cmode`(마지막 탭)
`cat`·`catprev`(분류) `pgid`(계획 그룹) `role`(역할) `ccOnbHide` `pt_<그룹>`(그룹별 마지막 탭) `tdate`·`tgid`·`tprot`(오늘 화면)

---

## 5. 서버 연동 (`gas/Code.gs`)

### 5.1 구조

```
브라우저(localStorage)  ──lsSet() 훅──►  js/sync.js 대기열(pending/tomb)
                                   └──► POST {action:'batch_set', pin, data}  (text/plain, preflight 없음)
                                   └──► GET  ?action=load&pin&callback=cb     (JSONP)
Google 시트  ◄──Apps Script(Code.gs)── kv_store 탭 : key | value | updated_at | updated_by
```

- **읽기(GET)=JSONP**, **쓰기(POST)=`text/plain` JSON** — Apps Script의 CORS 제약을 피하는 방식입니다.
- 쓰기는 1.2초 디바운스로 모았다가 한 번에 올립니다. 실패하면 대기열에 남아 다음 저장·다음 실행 때 다시 시도합니다.
- 응답을 읽을 수 없는 환경(`no-cors` 폴백)에서는 성공 여부를 알 수 없으므로 **지우지 않고** 큐에 남겨 둡니다.
- 값 하나가 45,000자를 넘으면 그 키만 `VALUE_TOO_LARGE` 로 거부하고 나머지는 저장합니다.

### 5.2 API 액션 (앱이 실제로 쓰는 것)

| action | 방식 | 보내는 값 | 응답 |
| --- | --- | --- | --- |
| `ping` | GET | `pin` | `{ok:true,count:n,sheet,serverTime}` |
| `load` | GET(JSONP) | `pin`, `callback` | `{ok:true,data:{키:값},meta:{키:{updatedAt,updatedBy}},count,serverTime}` |
| `set` | POST | `pin,key,value,by` | `{ok:true,written:1}` |
| `batch_set` | POST | `pin,data:{키:값,…},by` | `{ok:true,written:n,errors?:[…]}` |
| `remove` | POST | `pin,keys:[…]` | `{ok:true,removed:n}` |

- 예전 이름 호환: `get`→`load`, `del`/`delete`→`remove`, `bulk`/`bulk_set`→`batch_set`
- PIN 불일치 → `{ok:false,error:'INVALID_PIN'}` (그 외 `UNKNOWN_ACTION`, `MISSING_KEY`, `MISSING_DATA`, `SERVER_ERROR`)
- 앱은 `load`/`batch_set`/`remove`/`ping` 만 사용합니다. (`js/sync.js` 안의 `action:` 문자열과 1:1)

### 5.3 설치

1. 기록을 담을 구글 시트를 연다. (탭 `kv_store` 는 자동 생성)
2. 시트 → [확장 프로그램] → [Apps Script] → 기존 코드 지우고 `gas/Code.gs` 전체 붙여넣기 → 저장
3. `gas/Code.gs` 맨 위 `CONFIG.PIN_CODE` 를 실제 비밀번호로 바꾼다(**저장소에는 절대 올리지 않음**)
4. [배포] → [새 배포] → 유형 [웹 앱] / 실행: 나 / 액세스: 모든 사용자
5. 나온 `…/exec` 주소를 앱 잠금 화면 → [연결 설정]에 넣고 PIN 입력

### 5.4 보안 모델 (중요)

- 서버는 **PIN 하나**로 전체 접근을 허용합니다. PIN을 아는 사람은 그 시트의 모든 기록을 읽고 쓸 수 있습니다.
- 웹 앱 주소(`BUILTIN_API_URL`, `js/sync.js`)는 공개되어 있어도 **PIN 없이는 아무것도 반환하지 않습니다**.
- PIN 원문은 시트에 저장하지 않습니다. 앱은 (웹앱) 전담관리 비밀번호의 SHA-256 해시만 저장하고,
  서버 PIN은 기기 `localStorage`(`wmweb.pin`)에만 둡니다.
- 시트 ID는 코드에 넣지 않습니다(스크립트가 붙은 시트를 그대로 사용, `CONFIG.SHEET_ID` 로만 변경).
- 상세 거주지·연락처 같은 개인정보는 **시트에만** 저장되고 공개 저장소에는 올리지 않습니다.

---

## 6. 구현 완료 기능

### 공통
- 🌞 주간 / 🎒 방과후 서비스 모드 전환 — 저장소·단가·서식 제목까지 분리, 센터 공통값은 공유
- 👩‍🏫 제공인력 / 👔 전담관리 역할 — 전담관리는 SHA-256 비밀번호(기기 간 동기화), 내려오는 것은 즉시
- 제공인력 담당 배정(최대 3명, 모드별 분리), 담당자 필터
- 이용자별 서비스 유형(기본형·확장형·방과후) → 1·2·3~10호 자동 연동
- 기기 저장(localStorage) + 구글 시트 미러(선택), 오프라인 입력 유지
- 인쇄·PNG 저장(미리보기 → 이미지 저장/공유/인쇄), 브랜드 로고(WE:MILY)

### 호별
| 호 | 기능 |
| --- | --- |
| ⚡ 오늘 할 일 | 30초 모드: 날짜·그룹 필터, 퀵 버튼, 일괄 저장, 덮어쓰기 방지 |
| 1호 활동계획 | 요일별 고정 틀·휴관일·주차별 활동, 활동 등록·주차별 기입→계획 반영, 계획표 미리보기 |
| 2호 활동일지 | 일지 시트(상태·시간표·인정시간·송영·인력·특이사항), 달력·게이지·집계, 그룹 일괄 출석·송영, 월간 전체 현황 |
| 3호 송영현황 | 이용자별 송영 설정(그룹·지역·출발/도착·차량), 연도별 단가, 월 비용 산출·미리보기 |
| 4호 차량일지 | 차량 등록·관리, 날짜별 등원/하원 운전원·동승자·비고, 미리보기 |
| 5호 월말평가 | 2호 기록 → 영역별 평가·태그·문구 자동 생성, 학부모 알림장(이름 노출 방식 선택) |
| 6호 지출결의서 | 수입(2호 기반)·예산, 연도별 시간당 단가, 지출결의서 입력(품목·증빙·검수 사진), 3장 세트 미리보기·PNG |
| 7호 모니터링 | 실시간 점검, 결제 대조(CSV/샘플), 소명서, 면적(월 제공시간) 설정 |
| 8호 비치서류 | 협력기관(정보지·협약서), 안전·인권교육 일지, 인력·보험(서약서·수료증) |
| 9호 이용자서류 | 지원계획·평가(ISP), 신규 동의 4종(서명), 사고보고서, 이용자 특성 |
| 10호 연간마감 | 연간 모니터링 총괄표, 월별 바로가기, 제출서류 일괄 인쇄, 전체 데이터 백업(JSON)·복원 |
| ⚙️ 센터 초기 설정 | 센터 운영정보·이용자 시작일 → 맞춤 준비서류, 그룹 관리, 요일별 고정 틀, 제공인력 배정 |
| [서식 13호] | 활동계획서·활동기록지(성명·기관·인정시간), 미리보기·인쇄 |

---

## 7. 미완성 · 제한사항

| 항목 | 상태 |
| --- | --- |
| 회원가입·계정·조직 관리 | **없음(의도적 제외)** — 센터 1곳·PIN 1개 모델 |
| 별도 데이터베이스 | **없음** — 구글 시트(`kv_store`)가 서버 저장소 |
| 구독·결제 | **없음(의도적 제외)** |
| 서버 측 권한 분리 | 없음 — 제공인력/전담관리 구분은 화면 표시 수준. PIN을 알면 서버 전체 접근 |
| 다중 기기 동시 편집 병합 | 없음 — 키 단위 "마지막 쓰기 우선". 충돌 감지·병합 없음 |
| 서버 감사 로그 | `updated_at`·`updated_by`(기기 임의 ID)만 남음 |
| 알림(문자·카톡) | 없음 |
| 자동 백업 | 없음 — 10호 백업 버튼 수동 |

---

## 8. 알려진 오류 · 주의사항 (Known Issues)

1. **PIN 분실 시 복구 경로가 없습니다.** 해시만 저장하므로, 잊으면 구글 시트 `kv_store` 에서
   `wemily.v1.adminPinHash` 행을 지워 다시 설정해야 합니다. (서버 PIN은 `gas/Code.gs` 재배포로 변경)
2. **여러 기기에서 같은 날짜를 동시에 고치면** 나중에 올린 값이 남습니다(병합 없음).
   ☁️ → [🔄 새로고침]으로 서버 값을 먼저 받아오는 것을 권장합니다.
3. **저장 공간 한계**: 브라우저 localStorage는 보통 5MB. 6호·8호에 사진을 많이 넣으면 저장이 실패할 수 있습니다
   (실패 시 "저장 공간이 부족합니다" 안내). 사진은 최대 900px·JPEG 72%로 자동 압축합니다.
4. **서버 한 키 45,000자 제한**: 사진이 큰 서류는 서버 저장이 거부될 수 있습니다(`VALUE_TOO_LARGE`).
   앱은 나머지 키를 계속 저장하고 큐에 남기지만, 화면에 상세 안내는 없습니다.
5. **인쇄·PNG는 브라우저 기능에 의존**합니다. iOS Safari의 공유 시트·인쇄 동작이 기기·버전에 따라 다를 수 있습니다.
6. **미니앱에는 PIN 잠금·서버 동기화가 없습니다**(설계상 차이). 미니앱 값은 피클 앱이 기기 간 보관하고,
   위 웹앱의 시트와는 자동으로 합쳐지지 않습니다.
7. **동기화 응답을 읽을 수 없는 폴백(`no-cors`)** 에서는 성공 여부를 알 수 없어 큐를 유지합니다.
   같은 값을 다시 올리는 것은 upsert라 안전하지만, 대기 건수가 남아 보일 수 있습니다.
8. 서버 시간대는 **Asia/Seoul 고정**입니다.
9. 1호의 "선생님별 담당 활동"은 이전 방식(`staffplan`)으로, 새 흐름(활동 등록)과 화면이 다릅니다(읽기 호환만 유지).
10. 리팩토링으로 **예시 이름 자리표시자에 들어 있던 개인 이름을 `예: 홍길동`** 으로 바꿨습니다(공개 저장소 개인정보 제거, 동작 영향 없음).

---

## 9. 상용화 시 개선 사항 (지금은 구현하지 않음)

1. **계정·조직 모델**: 센터(조직) 계정 + 사용자별 로그인(소셜/이메일), 역할(센터장·팀장·제공인력·학부모) 서버 측 강제.
2. **데이터베이스**: localStorage → 서버 DB(예: Postgres). 키 단위 `version`·`updated_at` 기반 충돌 병합, 변경 이력(감사 로그).
3. **동기화 개선**: WebSocket/폴링 기반 실시간 반영, 오프라인 우선(IndexedDB) + 재시도 백오프, 기기별 세션 관리.
4. **구독·결제**: 센터 단위 요금제(무료 체험 → 유료), 청구·세금계산서, 사용량(이용자 수) 기준 과금.
5. **파일 저장 분리**: 사진·PDF는 오브젝트 스토리지로 분리(현재는 localStorage/시트에 base64로 들어감).
6. **보안 강화**: 서버 측 세션 토큰(JWT)·요청 서명, PIN 대신 계정 인증, IP/기기 제한, 개인정보 암호화(휴대폰·주소).
7. **규정 대응**: 발달재활서비스·주간활동 고시 개정 자동 반영(단가·서식 연도 테이블), 전자서명 법적 효력 보완.
8. **운영 편의**: 자동 백업(일 1회), 서류 제출 기한 알림, 통계 대시보드, 다국어(외국인 종사자).
9. **접근성·호환**: iOS 인쇄/공유 안정화, 스크린리더 레이블 전수 점검, 다크모드 세부 대비 점검.

---

## 10. 테스트 실행 방법 (`tests/`)

준비물: Python 3 + Playwright(Chromium). 이 작업 환경에서는 다음 한 줄이 필요합니다.

```bash
export LD_LIBRARY_PATH=/workspace/.local/libs/usr/lib/x86_64-linux-gnu:$LD_LIBRARY_PATH
```

| 명령 | 무엇을 보는가 | 기대 결과 |
| --- | --- | --- |
| `python3 tests/ui_checks.py` | 웹앱이 뜨고, CSS/JS가 모두 200, 콘솔·페이지 오류 0, 가로 넘침 0, 1~10호 화면 렌더, 6호 단가 기본값, 2호 저장, 모드 전환 (모바일 390×844 + PC 1280×800) | 66 PASS · 0 FAIL |
| `python3 tests/ui_checks.py --mini` | 위와 같음(미니앱 단일 파일) + PIN 창·동기화 계층이 없음 | 66 PASS · 0 FAIL |
| `python3 tests/ui_checks.py --url https://tuckdolee-cpu.github.io/wemily-log/` | 배포된 라이브 페이지 | 66 PASS · 0 FAIL |
| `python3 tests/test_docs_1_10.py` | 1호~10호 "입력 → 저장" 경로를 실제로 눌러 localStorage 값까지 확인 | 40 PASS · 0 FAIL |
| `python3 tests/test_docs_1_10.py --mini` | 위와 같음(미니앱) | 40 PASS · 0 FAIL |
| `python3 tests/test_mode_separation.py` | 🌞/🎒 저장소 분리(화면·계산·저장·백업·동기화 큐) | 21 PASS(웹) / 20 PASS(미니) |
| `python3 tests/test_gas.py` | `gas/Code.gs` 의 ping·load·set·batch_set·remove·JSONP·한도초과·예전 이름 (quickjs, 브라우저 불필요) | 25 PASS · 0 FAIL |
| `python3 scripts/check_public_safety.py` | 공개 저장소 반입 금지 문자열(전화·이메일·시트ID·비밀키·PIN·개인 이름) | 통과 |
| `python3 scripts/build_single.py --check` | 미니앱 파일이 모듈 소스와 같은지 | `OK` |
| `python3 tests/diff_old_new.py --old <리팩토링 전 파일> --new index.html --seed <저장값 JSON>` | 리팩토링 전후 **화면 HTML·localStorage·sessionStorage를 단계마다 1:1 비교**(개발용) | `PASS` (41단계) |

> 팁: `diff_old_new.py` 는 `--mini` 로 미니앱 판 비교, `--viewport 390x844` 로 모바일 비교도 됩니다.

### 이번 리팩토링에서 실제로 확인한 것

- 리팩토링 **전 단일 파일**과 **후 모듈 구조**를 같은 저장값(실데이터 195키)으로 41단계 조작 →
  화면 HTML·localStorage·sessionStorage **모두 일치**. 웹앱(PC·모바일)·미니앱(PC·모바일) 4조합 통과.
- 빈 저장값(신규 설치)에서도 동일.
- 1~10호 입력·저장 40항목, 모드 분리 21항목, 서버 코드 25항목 통과.

---

## 11. 미니앱 단일 파일 빌드 · 배포

```bash
python3 scripts/build_single.py           # mini-app/wemily-activity-log/index.html 생성
python3 scripts/build_single.py --check   # 소스와 같은지 확인(다르면 exit 1)
```

- 합치는 순서: `index.html` 메타 → `css/style.css` → 본문 마크업 → `js/*.js`(8개, `sync.js` 제외)
- `<!--#web-only--> … <!--#end-->` (HTML), `/*#web-only*/ … /*#end*/` (CSS) 구간은 합본에서 빠집니다
  (잠금 화면·서버 설정 창·전담관리 비밀번호 창과 그 스타일).
- 합본 맨 앞에 `var ADMIN_PIN_ENABLED=false;` 를 넣어 미니앱 고유 동작(잠금 없음)을 유지합니다.
- 피클 앱에 반영: `mini-app update 419f2270-d246-45ee-b72d-faa728c2c24b --file mini-app/wemily-activity-log/index.html --seen <marker>`
  - 저장값은 그대로 유지됩니다(업데이트 전후 196건 SHA-256 동일 확인).

---

## 12. 웹 배포 절차 (GitHub Pages)

1. `main` 브랜치에 파일을 올린다 → GitHub Pages가 1~2분 내 반영.
2. **캐시 방지 번호를 함께 올린다**: `index.html` 의 `css/style.css?v=YYYYMMDD`, `js/*.js?v=YYYYMMDD`.
   (번호를 안 바꾸면 브라우저가 예전 파일을 계속 씁니다.)
3. 배포 후 확인:
   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" https://tuckdolee-cpu.github.io/wemily-log/js/storage.js
   python3 tests/ui_checks.py --url https://tuckdolee-cpu.github.io/wemily-log/
   ```
4. 커밋 전 개인정보 스캔: `python3 scripts/check_public_safety.py`

---

## 13. 이번 변경 이력 (2026-12-15)

- `index.html` 단일 파일(18,500줄) → `index.html` + `css/style.css` + `js/` 8개 모듈로 분리.
  **함수·변수 이름·저장 키·화면 문구를 바꾸지 않아** 기존 저장값과 동작이 그대로 이어집니다.
- 앱 시작(`boot`)을 `documents.js` 끝으로, 6호 지출결의서 UI(원래 권한 모듈 구역에 섞여 있던 코드)를 `documents.js` 로 정리.
- 미니앱 합본 스크립트(`scripts/build_single.py`)와 웹앱/미니앱 차이 스위치(`ADMIN_PIN_ENABLED`) 도입.
- 검증 도구 추가: `tests/ui_checks.py`, `tests/test_docs_1_10.py`, `tests/test_mode_separation.py`,
  `tests/test_gas.py`, `tests/diff_old_new.py`, `scripts/check_public_safety.py`.
- `gas/Code.gs` 를 공개용으로 정리(PIN·시트 ID 플레이스홀더, API 문서화, 예전 action 이름 호환).
- 공개 저장소 개인정보 제거: 예시 이름 자리표시자에 들어 있던 개인 이름을 `예: 홍길동` 으로, 테스트 PIN 을 실행마다 무작위로.
