/**
 * Bridal Biceps: the shared data for the crew.
 * Lives in Apps Script next to a private Google Sheet with two tabs:
 *   data      path | json | rev      one row per saved thing
 *   settings  name | value           crew code, owner code, hevy key
 * Nothing here is secret. The codes and the key stay in the Sheet.
 */
const SHEET_ID = '';  // leave empty when the script is attached to the Sheet

const PATH = /^(crew|logs|cheers|events|routines|challenge|plan|settings|pushups)\/[A-Za-z0-9_-]{1,80}$/;
const MAX_DOC = 45000, MAX_OPS = 60, MAX_ROWS = 20000;
const HEVY = 'https://api.hevyapp.com/v1/';

function doGet() { return ContentService.createTextOutput('Bridal Biceps is running.'); }

function doPost(e) {
  let out;
  try { out = handle(JSON.parse(e.postData.contents)); }
  catch (x) { out = { error: ['code', 'owner', 'hevy', 'busy'].indexOf(x.message) >= 0 ? x.message : 'server' }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function handle(req) {
  const book = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  const conf = {};
  book.getSheetByName('settings').getDataRange().getValues().forEach(function (r) { conf[String(r[0]).trim().toLowerCase()] = String(r[1]).trim(); });
  const code = String(req.code || '').trim().toLowerCase();
  const crew = conf['crew code'].toLowerCase(), boss = conf['owner code'].toLowerCase();
  const owner = boss.length >= 8 && code === boss;
  if (!owner && !(crew.length >= 8 && code === crew)) throw new Error('code');
  if (req.fn === 'hevy') {
    if (!owner) throw new Error('owner');
    return { payload: hevy(conf['hevy key'], req.tool, req.input || {}) };
  }
  const out = sync(book.getSheetByName('data'), req, owner);
  out.owner = owner; out.crew = conf['crew code']; out.hevy = !!conf['hevy key'];
  return out;
}

function sync(sheet, req, owner) {
  const ops = Array.isArray(req.ops) ? req.ops.slice(0, MAX_OPS) : [];
  let lock = null, rejected = 0;
  if (ops.length) { lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) throw new Error('busy'); }
  try {
    const n = sheet.getLastRow() - 1, rows = n > 0 ? sheet.getRange(2, 1, n, 3).getValues() : [];
    const at = {}; let rev = 0;
    rows.forEach(function (r, i) { at[r[0]] = i; rev = Math.max(rev, +r[2] || 0); });
    if (ops.length) {
      const touched = {}, first = rows.length; rev++;
      ops.forEach(function (o) {
        const p = String(o && o.path);
        if (!PATH.test(p) || (p.indexOf('plan/') === 0 && !owner) || ['set', 'update', 'delete'].indexOf(o.op) < 0) { rejected++; return; }
        let i = Object.prototype.hasOwnProperty.call(at, p) ? at[p] : -1, json = '';
        if (o.op !== 'delete') {
          if (!plain(o.data)) { rejected++; return; }
          const old = i >= 0 && rows[i][1] ? JSON.parse(rows[i][1]) : {};
          json = JSON.stringify(merge(o.op === 'update' ? old : {}, o.data));
          if (json.length > MAX_DOC) { rejected++; return; }
        } else if (i < 0) return;
        if (i < 0) { if (rows.length >= MAX_ROWS) { rejected++; return; } i = at[p] = rows.length; rows.push([p, '', 0]); }
        rows[i] = [p, json, rev]; touched[i] = 1;
      });
      Object.keys(touched).map(Number).filter(function (i) { return i < first; }).forEach(function (i) { sheet.getRange(i + 2, 1, 1, 3).setValues([rows[i]]); });
      if (rows.length > first) sheet.getRange(first + 2, 1, rows.length - first, 3).setValues(rows.slice(first));
      SpreadsheetApp.flush();
    }
    let since = +req.since || 0; const full = since <= 0 || since > rev; if (full) since = -1;
    const docs = rows.filter(function (r) { return (+r[2] || 0) > since && (!full || r[1]); }).map(function (r) { return [r[0], r[1] ? JSON.parse(r[1]) : null]; });
    return { rev: rev, full: full, docs: docs, rejected: rejected };
  } finally { if (lock) lock.releaseLock(); }
}

function plain(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
function merge(a, b) {
  const o = {};
  Object.keys(a).forEach(function (k) { o[k] = a[k]; });
  Object.keys(b).forEach(function (k) { if (k !== '__proto__') o[k] = plain(b[k]) ? merge(plain(o[k]) ? o[k] : {}, b[k]) : b[k]; });
  return o;
}

// Hevy, with the owner's own key. Only these four things can be asked for.
function hevy(key, tool, x) {
  if (!key) throw new Error('hevy');
  const q = '?page=' + Math.max(1, +x.page || 1) + '&pageSize=' + Math.min(10, Math.max(1, +x.pageSize || 10));
  let path, method = 'get', body = null;
  if (tool === 'get_user_workouts') path = 'workouts' + q;
  else if (tool === 'get_user_routines') path = 'routines' + q;
  else if (tool === 'create_hevy_routine') { path = 'routines'; method = 'post'; body = { routine: x.routine }; }
  else if (tool === 'update_hevy_routine' && /^[A-Za-z0-9-]{8,60}$/.test(x.routine_id)) {
    path = 'routines/' + x.routine_id; method = 'put';
    body = { routine: { title: x.routine.title, notes: x.routine.notes, exercises: x.routine.exercises } };
  } else throw new Error('hevy');
  const opt = { method: method, headers: { 'api-key': key, accept: 'application/json' }, muteHttpExceptions: true };
  if (body) { opt.contentType = 'application/json'; opt.payload = JSON.stringify(body); }
  const r = UrlFetchApp.fetch(HEVY + path, opt);
  if (r.getResponseCode() >= 300) { console.log(tool, r.getResponseCode(), r.getContentText().slice(0, 500)); throw new Error('hevy'); }
  const d = JSON.parse(r.getContentText() || '{}');
  (d.routines || []).forEach(function (t) { (t.exercises || []).forEach(function (ex) { if (ex.superset_id == null && ex.supersets_id != null) ex.superset_id = ex.supersets_id; }); });
  return d;
}
