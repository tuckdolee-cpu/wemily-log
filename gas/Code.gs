/**
 * 위밀리 활동일지 — Google Apps Script 서버 (kv_store 미러)
 * ═══════════════════════════════════════════════════════════════════════════
 *  이 파일은 `wemily-log` 웹앱·미니앱의 2호~10호 기록을 구글 시트에 미러링하는
 *  서버 코드입니다. 브라우저는 localStorage 에 먼저 저장하고, 이 서버에는
 *  "바뀐 키만" 올립니다(오프라인에서도 입력이 남는 이유).
 *
 *  ── 설치 (5단계) ───────────────────────────────────────────────────────────
 *   1) 기록을 담을 구글 시트를 연다. (앱이 쓰는 탭은 자동으로 만들어집니다)
 *   2) 시트 메뉴 [확장 프로그램] → [Apps Script] → 기존 코드 지우고 이 파일 전체 붙여넣기 → 저장
 *   3) 아래 CONFIG 의 PIN_CODE 를 실제 비밀번호로 바꾼다. (4~8자리 권장)
 *      · 이 저장소에는 절대 실제 PIN 을 적지 않습니다. 배포할 때만 채웁니다.
 *   4) [배포] → [새 배포] → 유형 [웹 앱]
 *      · 다음 사용자로 실행: "나"   · 액세스 권한: "모든 사용자"
 *   5) 나오는 웹 앱 URL(https://script.google.com/macros/s/…/exec)을
 *      앱의 잠금 화면 → [연결 설정]에 붙여넣고 PIN 을 넣으면 연결됩니다.
 *
 *  ── 보안 ─────────────────────────────────────────────────────────────────
 *   · 모든 요청은 PIN 이 맞아야만 처리됩니다(불일치 → {ok:false,error:'INVALID_PIN'}).
 *   · PIN 은 시트에 저장하지 않고 이 스크립트 안에만 있습니다. 앱은 PIN 을 기기에만 보관합니다.
 *   · 시트 ID 는 코드에 넣지 않습니다(스크립트가 붙은 시트를 그대로 씀).
 *   · 웹 앱 URL 은 공개되어도 PIN 없이는 아무 데이터도 읽거나 쓸 수 없습니다.
 *   · 개인정보(이용자 이름·연락처 등)는 시트에만 저장되고 저장소에는 올리지 않습니다.
 *
 *  ── 앱이 보내는 요청 (js/sync.js 와 1:1) ─────────────────────────────────
 *   GET  ?action=ping&pin=…&callback=cb
 *        → {ok:true, count:n, sheet:'kv_store', serverTime:'…'}
 *   GET  ?action=load&pin=…&callback=cb        (JSONP 로 읽음)
 *        → {ok:true, data:{key:value,…}, meta:{key:{updatedAt,updatedBy}}, count:n, serverTime}
 *   POST {action:'set',        pin, key, value, by}
 *   POST {action:'batch_set',  pin, data:{key:value,…}, by}      ← 앱이 쓰는 기본 경로
 *   POST {action:'remove',     pin, keys:[…]}                    ← 기기에서 지운 키
 *        → {ok:true, written:n, serverTime:'…'} / 삭제는 {ok:true, removed:n}
 *
 *   · 예전 이름도 그대로 받습니다: get→load, del→remove, bulk→batch_set.
 *   · 값 하나가 45,000자를 넘으면 그 키만 errors:[{key,error:'VALUE_TOO_LARGE'}] 로
 *     알려 주고 나머지는 정상 저장합니다(구글 시트 셀 한도 50,000자).
 *
 *  ── 시트 구조 (탭 이름 kv_store) ─────────────────────────────────────────
 *   A열 key | B열 value(대개 JSON 문자열) | C열 updated_at(ISO) | D열 updated_by
 *   key 는 앱의 localStorage 키와 같습니다. 예) wemily.v1.day.U01.2026-12.2026-12-01
 *   주간(wemily.v1.*)과 방과후(wemily.after.v1.*) 저장소가 한 시트에 함께 들어갑니다.
 * ═══════════════════════════════════════════════════════════════════════════
 */

/* ══════════ 설정 (배포할 때 이 블록만 채우면 됩니다) ══════════ */
var CONFIG = {
  PIN_CODE: 'PIN_HERE',          // ← 실제 PIN 으로 바꾸세요. 저장소에는 절대 올리지 마세요.
  SHEET_NAME: 'kv_store',        // 기록을 담을 탭 이름 (없으면 자동 생성)
  SHEET_ID: '',                  // 비워 두면 이 스크립트가 붙은 시트를 씁니다. 다른 시트를 쓰려면 ID 입력.
  MAX_VALUE_CHARS: 45000,        // 셀 한도(50,000자)보다 조금 낮게
  ALLOWED_ACTIONS: ['ping', 'load', 'set', 'batch_set', 'remove']
};

var HEADER = ['key', 'value', 'updated_at', 'updated_by'];

/* ══════════ 진입점 ══════════ */
function doGet(e) {
  var p = (e && e.parameter) ? e.parameter : {};
  return respond(handle(p), p.callback);
}

function doPost(e) {
  var p = {};
  try {
    if (e && e.postData && e.postData.contents) {
      var raw = e.postData.contents;
      try { p = JSON.parse(raw) || {}; } catch (err) { /* JSON이 아니면 아래에서 쿼리 형식 시도 */ }
      if (!p || typeof p !== 'object' || !p.action) {
        var o = parseQuery(raw);
        for (var k in o) p[k] = o[k];
      }
    }
  } catch (err2) { p = {}; }
  if (e && e.parameter) for (var q in e.parameter) if (p[q] === undefined) p[q] = e.parameter[q];
  return respond(handle(p), null);
}

/* ══════════ 공통 처리 ══════════ */
function handle(p) {
  p = p || {};
  var action = normalizeAction_(String(p.action || 'ping'));

  if (String(p.pin || '') !== String(CONFIG.PIN_CODE)) {
    return { ok: false, error: 'INVALID_PIN' };
  }

  try {
    if (action === 'ping') return opPing();
    if (action === 'load') return opLoad();
    if (action === 'set') return opSet(p);
    if (action === 'batch_set') return opBatchSet(p);
    if (action === 'remove') return opRemove(p);
    return { ok: false, error: 'UNKNOWN_ACTION', action: action };
  } catch (err) {
    return { ok: false, error: 'SERVER_ERROR', message: String(err && err.message ? err.message : err) };
  }
}

/** 예전 이름 호환 — 앱은 load/batch_set/remove 를 쓰지만 옛 호출도 받아 준다 */
function normalizeAction_(a) {
  if (a === 'get') return 'load';
  if (a === 'del' || a === 'delete') return 'remove';
  if (a === 'bulk' || a === 'bulk_set') return 'batch_set';
  return a;
}

function respond(obj, jsonpCallback) {
  var text = JSON.stringify(obj);
  if (jsonpCallback) {
    return ContentService
      .createTextOutput(String(jsonpCallback) + '(' + text + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(text)
    .setMimeType(ContentService.MimeType.JSON);
}

/* ══════════ 시트 접근 ══════════ */
function getSheet_() {
  var ss = CONFIG.SHEET_ID
    ? SpreadsheetApp.openById(CONFIG.SHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('NO_SPREADSHEET — 시트에서 연 스크립트인지, SHEET_ID 가 맞는지 확인하세요');
  var sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) sh = ss.insertSheet(CONFIG.SHEET_NAME);
  if (sh.getLastRow() === 0 || String(sh.getRange(1, 1).getValue()) !== HEADER[0]) {
    sh.getRange(1, 1, 1, HEADER.length).setValues([HEADER]);
    sh.setFrozenRows(1);
  }
  return sh;
}

/** key → {row: 행번호, value: 문자열, updatedAt, updatedBy} */
function readMap_(sh) {
  var map = {};
  var last = sh.getLastRow();
  if (last < 2) return map;
  var vals = sh.getRange(2, 1, last - 1, HEADER.length).getValues();
  for (var i = 0; i < vals.length; i++) {
    var key = String(vals[i][0] == null ? '' : vals[i][0]);
    if (!key) continue;
    map[key] = {
      row: i + 2,
      value: vals[i][1] == null ? '' : String(vals[i][1]),
      updatedAt: vals[i][2] ? String(vals[i][2]) : '',
      updatedBy: vals[i][3] ? String(vals[i][3]) : ''
    };
  }
  return map;
}

function nowIso_() {
  return Utilities.formatDate(new Date(), 'Asia/Seoul', "yyyy-MM-dd'T'HH:mm:ssXXX");
}

/** 값 정규화: 문자열이 아니면 JSON 문자열로 */
function normValue_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string') return v;
  try { return JSON.stringify(v); } catch (e) { return String(v); }
}

/* ══════════ action 구현 ══════════ */
function opPing() {
  var sh = getSheet_();
  var count = Math.max(0, sh.getLastRow() - 1);
  return { ok: true, count: count, sheet: CONFIG.SHEET_NAME, serverTime: nowIso_() };
}

function opLoad() {
  var sh = getSheet_();
  var map = readMap_(sh);
  var data = {}, meta = {};
  for (var k in map) {
    data[k] = map[k].value;
    meta[k] = { updatedAt: map[k].updatedAt, updatedBy: map[k].updatedBy };
  }
  return { ok: true, data: data, meta: meta, count: Object.keys(data).length, serverTime: nowIso_() };
}

function opSet(p) {
  var key = String(p.key || '');
  if (!key) return { ok: false, error: 'MISSING_KEY' };
  var data = {};
  data[key] = p.value;
  return writeData_(data, p.by || 'webapp');
}

function opBatchSet(p) {
  var data = p.data;
  if (!data || typeof data !== 'object') {
    if (Array.isArray(p.items)) {
      data = {};
      for (var i = 0; i < p.items.length; i++) {
        if (p.items[i] && p.items[i].key != null) data[String(p.items[i].key)] = p.items[i].value;
      }
    } else {
      return { ok: false, error: 'MISSING_DATA' };
    }
  }
  return writeData_(data, p.by || 'webapp');
}

function opRemove(p) {
  var keys = [];
  if (Array.isArray(p.keys)) keys = p.keys;
  else if (p.key != null) keys = [p.key];
  keys = keys.map(function (k) { return String(k); }).filter(function (k) { return !!k; });
  if (!keys.length) return { ok: false, error: 'MISSING_KEY' };

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sh = getSheet_();
    var map = readMap_(sh);
    var rows = [];
    keys.forEach(function (k) { if (map[k]) rows.push(map[k].row); });
    rows.sort(function (a, b) { return b - a; });   // 아래에서부터 지워야 행 번호가 밀리지 않는다
    rows.forEach(function (r) { sh.deleteRow(r); });
    return { ok: true, removed: rows.length, serverTime: nowIso_() };
  } finally {
    lock.releaseLock();
  }
}

/** upsert 본체 — 잠금으로 동시 쓰기 보호 */
function writeData_(data, by) {
  var keys = Object.keys(data || {});
  if (!keys.length) return { ok: true, written: 0, serverTime: nowIso_() };

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sh = getSheet_();
    var map = readMap_(sh);
    var ts = nowIso_();
    var errors = [];
    var updatedRows = [];
    var newRows = [];

    keys.forEach(function (k) {
      var v = normValue_(data[k]);
      if (v.length > CONFIG.MAX_VALUE_CHARS) {
        errors.push({ key: k, error: 'VALUE_TOO_LARGE', chars: v.length });
        return;
      }
      if (map[k]) updatedRows.push({ row: map[k].row, value: v });
      else newRows.push([k, v, ts, by]);
    });

    for (var i = 0; i < updatedRows.length; i++) {
      sh.getRange(updatedRows[i].row, 2, 1, 3).setValues([[updatedRows[i].value, ts, by]]);
    }
    if (newRows.length) {
      var start = sh.getLastRow() + 1;
      sh.getRange(start, 1, newRows.length, HEADER.length).setValues(newRows);
    }

    var out = { ok: true, written: updatedRows.length + newRows.length, serverTime: ts };
    if (errors.length) out.errors = errors;
    return out;
  } finally {
    lock.releaseLock();
  }
}

/* ══════════ 도우미 ══════════ */
function parseQuery(s) {
  var out = {};
  String(s || '').split('&').forEach(function (pair) {
    if (!pair) return;
    var i = pair.indexOf('=');
    var k = decodeURIComponent((i < 0 ? pair : pair.slice(0, i)).replace(/\+/g, ' '));
    var v = i < 0 ? '' : decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' '));
    if (k) out[k] = v;
  });
  return out;
}
