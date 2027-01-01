/* Stratcom Mobile - works on the same server functions as the Stratcom Hub (see gas/StratcomApi.gs). */
(function () {
'use strict';
var CFG = window.STRATCOM_CONFIG || {};
/* ---------- language: Thai (default) or English, one setting shared with the Marq screens ---------- */
var LANG = 'th'; try { if (localStorage.getItem('mb-lang') === 'en') LANG = 'en'; } catch (e) {}
document.documentElement.lang = LANG;
/* T('ไทย') = the text in the chosen language. It takes a whole piece of HTML too: only the Thai between tags and quotes is looked up
   (lang.js), so the markup stays one. Case text, customer messages and Owner results never go through T. */
var T_SEEN = {};
function T(s) {
  if (LANG === 'th') return s;
  if (T_SEEN[s] === undefined) { var D = window.STRATCOM_EN || {}; T_SEEN[s] = s.replace(/[^<>"]*[\u0e00-\u0e7f][^<>"]*/g, function (m) { return D[m] === undefined ? m : D[m]; }); }
  return T_SEEN[s];
}
/* A count with its word: '3 เคส', '1 case', '3 cases' */
function nOf(n, word) { return n + ' ' + (LANG === 'en' ? word.toLowerCase() + (Number(n) !== 1 ? 's' : '') : word); }
var DEMO = !CFG.apiUrl || /[?&]demo=1\b/.test(location.search);
if (DEMO && /[?&]theme=(dark|light)\b/.test(location.search)) document.documentElement.style.colorScheme = RegExp.$1; // demo only: force a theme to check screens
  // ?theme=dark or ?theme=light shows the app in that colour scheme whatever the phone is set to (for checking screens)
  var THEME = (location.search.match(/[?&]theme=(dark|light)\b/) || [])[1]; if (THEME) document.documentElement.style.colorScheme = THEME;
var OWNERS = [['nitiq', 'Nitiq', T('กฎหมายและเอกสารสิทธิ์')], ['calq', 'Calq', T('ผังเมือง พื้นที่อาคาร ต้นทุน')], ['rooq', 'Rooq', T('ทำเลและตลาด')], ['valiq', 'Valiq', T('ช่วงราคากลาง')], ['finq', 'Finq', T('การเงินและผลตอบแทน')]];
var VERDICTS = ['Go', 'Go with Conditions', 'Hold', 'Reposition', 'No-Go', 'Exit / Monetise'];
var STATUS = { received: T('รับเรื่องแล้ว'), in_analysis: T('กำลังวิเคราะห์'), result_ready: T('ผลพร้อมแล้ว'), moved_advisory: T('ย้ายไปบริการมีค่าบริการ'), declined: T('ไม่รับเรื่อง') };
var ROUTES = { '': '-', answer_only: T('ตอบอย่างเดียว'), quick_check: 'Quick Check', advisory: 'Advisory', sloq_call: T('นัดคุย (SLOQ)'), referral: T('ส่งต่อผู้เชี่ยวชาญ'), decline: T('ไม่รับ') };
var MQ_TYPES = [['Call', T('โทร')], ['Meeting', T('ประชุม')], ['LINE', 'LINE'], ['Email', T('อีเมล')], ['Note', T('บันทึก')]];
var PAY = { 'n/a': T('ไม่มี'), awaiting_slip: T('รอสลิป'), slip_uploaded: T('ส่งสลิปแล้ว'), paid: T('ชำระแล้ว'), refunded: T('คืนเงินแล้ว'), quote_pending: T('รอใบเสนอราคา') };
var CALQ_FIELDS = ['job_type', 'province', 'district', 'subdistrict', 'lat', 'lng', 'station_name', 'station_dist_m', 'interchange', 'pier_dist_m', 'land_sqw', 'frontage_m', 'depth_m', 'plot_shape', 'neck_width_m', 'existing_building', 'road1_name', 'road1_row_m', 'road2_name', 'road2_row_m', 'road_status', 'road_continuity', 'zone_current', 'zone_draft', 'far_known', 'osr_known', 'planned_road', 'water_body', 'special_area', 'adjacent_rowhouses', 'product', 'floors_units', 'avg_unit_sqm', 'share_60sqm_pct', 'parking_type', 'bonus_far', 'eff_pct', 'land_price_sqw', 'brand_tier', 'rise', 'target_price_sqm', 'concost_sqm', 'gp_target_pct', 'spec_level', 'fitout', 'start_month', 'vat'];
var A2_SUBJ = [['valuation_date', T('วันประเมิน'), 'date'], ['area_sqw', T('ขนาด (ตร.ว.)'), 'number'], ['frontage_m', T('หน้ากว้าง (ม.)'), 'number'], ['road_kind', T('ประเภทถนน'), 'road'], ['road_width_m', T('ความกว้างถนน (ม.)'), 'number'], ['shape', T('รูปแปลง'), 'text'], ['zoning_colour', T('สีผังเมือง'), 'text'], ['far', 'FAR', 'number']];
var A2_COMP = [['kind', T('ประเภทราคา'), 'kind'], ['price_sqw', T('ราคา บ./ตร.ว.'), 'number'], ['ask_discount_pct', T('ส่วนลดเสนอขาย %'), 'number'], ['date', T('เดือนของราคา'), 'month'], ['area_sqw', T('ขนาด (ตร.ว.)'), 'number'], ['frontage_m', T('หน้ากว้าง (ม.)'), 'number'], ['road_kind', T('ประเภทถนน'), 'road'], ['road_width_m', T('ความกว้างถนน (ม.)'), 'number'], ['shape', T('รูปแปลง'), 'text'], ['zoning_colour', T('สีผังเมือง'), 'text'], ['dist_km', T('ระยะห่าง (กม.)'), 'number'], ['time_pct', T('ปรับเวลา %'), 'number'], ['adj_location', T('ปรับทำเล %'), 'number'], ['adj_potential_hbu', T('ปรับศักยภาพ %'), 'number'], ['adj_size', T('ปรับขนาด %'), 'number'], ['adj_shape', T('ปรับรูปแปลง %'), 'number'], ['adj_frontage', T('ปรับหน้ากว้าง %'), 'number'], ['adj_road_access', T('ปรับถนน %'), 'number'], ['adj_zoning', T('ปรับผังเมือง %'), 'number'], ['adj_other', T('ปรับอื่นๆ %'), 'number']];
var A2_OPTS = { road: [['', '-'], ['main_road', T('ถนนใหญ่')], ['soi', T('ซอย')], ['poor', T('ทางเข้าไม่ดี')]], kind: [['', '-'], ['asking', T('เสนอขาย')], ['sale', T('ซื้อขายแล้ว')], ['transaction', T('โอนแล้ว (กรมที่ดิน)')]] };
var SNIPPETS = ['[F] ', '[A] ', '[J] ', 'ถ้าราคาขายลด 10% ', 'ถ้าขายช้ากว่าเป้า 6 เดือน ', 'ต้องตรวจก่อนตัดสิน: '];
/* The QA tick list on the Report tab is hidden (Top, 26 Dec: not needed). Nothing ever depended on the ticks. Set true to bring it back. */
var SHOW_QA = false;
var QA = [T('ข้อสรุปตามมาจากตัวเลข ไม่กระโดด'), T('หน่วย ช่วงเวลา และฐานเทียบตรงกัน'), T('รวมต้นทุนแฝงของที่ดินและทดสอบความอ่อนไหวแล้ว'), T('ข้อสรุปอยู่ย่อหน้าแรก'), T('ไม่มีตัวเลขที่ไม่มีที่มา')];

/* ---------- small helpers ---------- */
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
/* English content (translate.js). TR is null in Thai. */
var TR = LANG === 'en' ? window.StratcomTr || null : null;
function nmHtml(s) { return TR ? '<span class="nm">' + esc(s) + '</span>' : esc(s); }   // a person's name: spelled in English letters, never translated as a word
/* The exact message a customer gets stays as it is, in English mode too; its English is under it for reading. */
function exactHtml(m) {
  if (!TR || !TR.thai(String(m || ''))) return '<div class="ac-bubble">' + esc(m) + '</div>';
  return '<div class="ac-k tr-x">The customer gets this Thai text</div><div class="ac-bubble" data-nt lang="th">' + esc(m) + '</div><div class="ac-k tr-x">In English, for reading</div><div class="ac-bubble rd">' + esc(m) + '</div>';
}
/* Owners and tabs not opened yet are fetched quietly, so they open in English. A Judgement translation Top has checked is used as it is. */
function trCase(c, warm) {
  if (!TR || !c) return;
  var a = c.answer || {}, t = a.judgementTr && a.judgementTr.en, th = [].concat(a.judgement || []).map(function (x) { return String(x).trim(); }).filter(Boolean).join('\n');
  if (t && t.ok && t.text && String(t['for'] || '') === th) TR.checked(c.case_id, th, t.text);
  if (!warm) return;
  setTimeout(function () {
    if (S.c !== c) return; var h = '', keep = S.osub; S.osub = {};
    try { OWNERS.forEach(function (o) { var k = o[0], s = sectionOf(k); if (!hasResult(s)) return; ownerTabs(s, k).tabs.forEach(function (x) { S.osub[k] = x[0]; h += ownerResultHtml(s, k); }); }); h += digestHtml() + decideHtml(decideItems()); } catch (e) {} finally { S.osub = keep; }
    execShow(S.a.bottomLine).split('\n').forEach(function (l) { h += '<p>' + esc(l) + '</p>'; });
    TR.warm(c.case_id, h);
  }, 600);
}
function clone(x) { return JSON.parse(JSON.stringify(x === undefined ? null : x)); }
function toast(t) { var b = $('#toast'); b.innerHTML = '<span>' + esc(t) + '</span>'; clearTimeout(toast.t); toast.t = setTimeout(function () { b.innerHTML = ''; }, 2600); }
function nowText() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
function ownerName(k) { k = String(k || '').toLowerCase(); var o = OWNERS.filter(function (x) { return x[0] === k; })[0]; return o ? o[1] : k; }
/* Which Owner a section belongs to, read the way the Hub reads it: p, step or name, any case. */
function secKey(s) { return String((s && (s.p || s.step || s.name)) || '').toLowerCase(); }

/* ---------- local storage: IndexedDB key-value + outbox (falls back to memory) ---------- */
var DB_MEM = false;   // true when this browser gives the app no storage and everything stays in memory
var DB = (function () {
  var mem = {}, dbp = null;
  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (res) {
      try {
        var r = indexedDB.open(DEMO ? 'stratcom-demo' : 'stratcom', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
    return dbp;
  }
  /* op: 'get' | 'put' | 'delete'. Falls back to memory when IndexedDB is missing. */
  function run(op, k, v) {
    return open().then(function (db) {
      if (!db) { DB_MEM = true; if (op === 'get') return mem[k] === undefined ? null : mem[k]; if (op === 'put') mem[k] = v; else delete mem[k]; return null; }
      return new Promise(function (res, rej) {
        var t = db.transaction('kv', op === 'get' ? 'readonly' : 'readwrite'), s = t.objectStore('kv');
        var q = op === 'get' ? s.get(k) : op === 'put' ? s.put(v, k) : s.delete(k);
        t.oncomplete = function () { res(op === 'get' && q.result !== undefined ? q.result : null); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  return { mem: function () { return DB_MEM; }, get: function (k) { return run('get', k); }, set: function (k, v) { return run('put', k, v); }, del: function (k) { return run('delete', k); } };
})();

/* ---------- sign-in and device ---------- */
var AUTH = { token: '', session: '', device: '', email: '', approved: DEMO };
function deviceName() {
  var u = navigator.userAgent;
  return /Android/.test(u) ? 'Android' : /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Macintosh/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'อุปกรณ์';
}
/* The ID an approval belongs to. Kept in two places, so it stays the same if the browser loses one of them;
   DEV_KEPT = false when neither keeps it (the ID would then change each time the app opens). */
var DEV_KEPT = true, DEV_KEY = DEMO ? 'st-device-demo' : 'st-device';
function deviceId() {
  var ls = function (v) { try { if (v) localStorage.setItem(DEV_KEY, v); return localStorage.getItem(DEV_KEY) || ''; } catch (e) { return ''; } };
  return DB.get('device').catch(function () { return ''; }).then(function (d) {
    d = d || ls();
    if (!d) {
      var a = new Uint8Array(18); crypto.getRandomValues(a);
      d = { Android: 'and_', iPad: 'ipad_', iPhone: 'iph_', Mac: 'mac_' }[deviceName()] || 'dev_'; d += Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    }
    return DB.set('device', d).then(function () { return !DB.mem(); }, function () { return false; }).then(function (ok) { DEV_KEPT = ls(d) === d || ok; return d; });
  });
}
function loadGis() {
  return new Promise(function (res, rej) {
    if (window.google && google.accounts && google.accounts.id) return res();
    var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = res; s.onerror = function () { rej(new Error(T('โหลดหน้าล็อกอิน Google ไม่ได้'))); }; document.head.appendChild(s);
  });
}
function signIn() {
  return loadGis().then(function () {
    return new Promise(function (res) {
      google.accounts.id.initialize({ client_id: CFG.clientId, auto_select: true, cancel_on_tap_outside: false, callback: function (r) { AUTH.token = r.credential; AUTH.fresh = Date.now(); if (/^#marq/.test(location.hash)) marqFrame(true); res(); } });
      google.accounts.id.prompt();
      Splash.say('Sign in with your Google account');
      Splash.done();
      marqFrame(false); /* the sign-in button must not sit behind the Marq screen */
      setScr('sign');
      view(T('ลงชื่อเข้าใช้'), T('ใช้บัญชี Google เจ้าของ Stratcom'), T('<div class="pad"><p>แตะปุ่มด้านล่างเพื่อลงชื่อเข้าใช้</p><div id="gbtn"></div></div>'));
      google.accounts.id.renderButton($('#gbtn'), { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: LANG });
    });
  });
}

/* Remembered sign-in: after one Google sign-in on an approved phone the API hands back a session key,
   kept on this phone, so opening the app again needs no sign-in. It works only from this phone and only
   while the phone stays approved; it lapses after 30 days unused. ตั้งค่า > ออกจากระบบ ends it. */
function authBody(b) {
  b.v = 1; b.device = AUTH.device;
  if (AUTH.token) b.token = AUTH.token; else if (AUTH.session) b.session = AUTH.session;
  return b;
}
/* No call leaves before the saved sign-in has been read, only appHello does. A call sent earlier carries no sign-in, is refused, and
   that refusal used to throw the good sign-in away: every reload (language switch, new version) then ended at the Google button. */
var OPEN = false, opened, OPENED = new Promise(function (r) { opened = function () { OPEN = true; r(); }; });
/* A call was refused. 1) The sign-in changed meanwhile, here or in another window of this device: use the new one.
   2) Google's answer of a moment ago was refused: say so, do not ask again and again. 3) Else ask Google, once for all waiting calls. */
var SIGNING = null;
function signAgain(used, fn) {
  var now = AUTH.token || AUTH.session;
  if (now && now !== used) return Promise.resolve();
  return DB.get('session').catch(function () { return ''; }).then(function (kept) {
    now = AUTH.token || AUTH.session;
    if (now && now !== used) return;
    if (used && used === AUTH.token && Date.now() - AUTH.fresh < 300000) { AUTH.token = ''; throw { code: 'refused', message: T('ระบบไม่รับการลงชื่อครั้งนี้ ลองใหม่อีกครั้ง') }; }
    if (SIGNING) return SIGNING;
    if (kept && kept !== used) { AUTH.token = ''; AUTH.session = kept; return; }
    AUTH.session = ''; AUTH.token = '';
    SIGNING = DB.set('session', '').then(signIn).then(hello);
    var end = function () { SIGNING = null; }; SIGNING.then(end, function (e) { end(); setTimeout(function () { signFail(e); }, 200); });   // after the waiting calls have drawn their own errors
    return SIGNING;
  }).then(function (h) { if (h && !h.approved && fn !== 'appHello') return waitApproval(); });
}
function signFail(e) {
  Splash.done(); marqFrame(false); setScr('failed');
  view(T('เปิด Stratcom ไม่ได้'), '', '<div class="pad"><p class="bad">' + esc((e && e.message) || T('เกิดข้อผิดพลาด')) + '</p><button class="btn primary wide" id="st-again">Try again</button></div>');
  $('#st-again').onclick = function () { location.reload(); };
}
/* After signing in again the page that was open comes back, once. */
function backToPage() { if (OPEN && !SIGNING && !WAITING && scrNow() === 'sign') route(); }
function hello() {
  return API.call('appHello', { name: deviceName() }).then(function (h) {
    AUTH.email = h.email; AUTH.approved = h.approved;
    var keep = [DB.set('email', h.email || '')];
    if (h.session) { AUTH.session = h.session; AUTH.token = ''; keep.push(DB.set('session', h.session)); }   // the Google token lasts an hour; the session key is used from now on
    return Promise.all(keep).then(function () { return h; });
  });
}

/* A new device waits here until it is approved. Opening or checking never approves it: the ID goes to Claude, who approves it on Top's word.
   Checks run with the sign-in already made, on the button and when the app comes back to the front; never on a timer, because each
   check writes the device list on the server and could overwrite an approval made in the same moment. */
var WAITING = null;
function waitApproval() {
  if (WAITING) return WAITING;
  return WAITING = new Promise(function (done) {
    var busy = false, at = Date.now(), said = '';
    var icon = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
    var draw = function () {
      Splash.done(); marqFrame(false); setScr('sign');
      view(T('รออนุมัติเครื่องนี้'), AUTH.email, '<div class="pad wait">' + T('<p>ลงชื่อเข้าใช้สำเร็จแล้ว แต่เครื่องนี้ยังไม่ได้รับอนุมัติ ทำครั้งเดียวต่อเครื่อง</p>') +
        T('<ol><li>คัดลอกรหัสเครื่องด้านล่าง</li><li>วางในแชต Stratcom กับ Claude แล้วพิมพ์ว่า <b>อนุมัติเครื่องนี้</b></li><li>เมื่อ Claude ตอบว่าอนุมัติแล้ว กลับมาที่หน้านี้แล้วกด <b>Check approval status</b></li></ol>') +
        '<p class="card wait-id">' + esc(AUTH.device) + '</p><button class="btn primary wide" id="wait-copy">Copy device ID</button><button class="btn wide" id="wait-check">Check approval status</button>' +
        '<p id="wait-say" role="status"></p>' +
        (DEV_KEPT ? '' : T('<p class="bad small">เบราว์เซอร์นี้ไม่เก็บข้อมูลของแอป รหัสจะเปลี่ยนทุกครั้งที่เปิด ให้เปิดในหน้าต่างปกติ ไม่ใช่หน้าต่างส่วนตัว แล้วใช้รหัสใหม่</p>')) +
        (icon ? '' : T('<p class="small muted">ถ้าจะใช้แอปจากไอคอน ให้เปิดจากไอคอนแล้วส่งรหัสที่ขึ้นในนั้น เพราะแอปจากไอคอนกับหน้าเว็บนี้อาจได้รหัสคนละตัว</p>')) + '</div>');
      $('#wait-copy').onclick = function () { navigator.clipboard.writeText(AUTH.device).then(function () { toast(T('คัดลอกแล้ว')); }, function () { toast(T('คัดลอกไม่ได้')); }); };
      $('#wait-check').onclick = check;
      say(said || T('สถานะ: ยังไม่ได้รับอนุมัติ'));
    };
    var say = function (t, bad) { said = t; var n = $('#wait-say'); if (n) { n.textContent = t; n.className = bad ? 'bad' : ''; } };
    var check = function () {
      if (busy) return; busy = true; at = Date.now();
      var b = $('#wait-check'); if (b) { b.disabled = true; b.textContent = 'Checking…'; }
      hello().then(function (h) {
        busy = false;
        if (h.approved) { WAITING = null; document.removeEventListener('visibilitychange', back); window.removeEventListener('focus', back); return done(h); }
        said = T('ยังไม่ได้รับอนุมัติ ตรวจล่าสุด ') + nowText(); draw();
      }, function (e) {
        busy = false; draw(); say(T('ตรวจสถานะไม่ได้: ') + ((e && e.message) || T('เกิดข้อผิดพลาด')), true);
      });
    };
    var back = function () { if (document.visibilityState === 'visible' && Date.now() - at > 15000 && tokenLive()) check(); };
    document.addEventListener('visibilitychange', back); window.addEventListener('focus', back);
    draw();
  });
}
/* Is the Google sign-in made in this window still good? It lasts an hour; after that only the button asks for it again. */
function tokenLive() {
  try { return JSON.parse(atob(AUTH.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000 > Date.now() + 30000; } catch (e) { return false; }
}

/* ---------- server calls (the same functions google.script.run calls in the Hub) ---------- */
var API = {
  call: function (fn, arg, again) {
    if (DEMO) return Demo.call(fn, arg);
    if (!navigator.onLine) return Promise.reject({ code: 'offline', message: T('ไม่มีอินเทอร์เน็ต') });
    if (!OPEN && fn !== 'appHello') return OPENED.then(function () { return API.call(fn, arg); });
    var used = AUTH.token || AUTH.session;
    return post(authBody({ call: fn, arg: arg })).then(function (r) {
      if (!r.ok) throw r.error;
      return r.result;
    }).catch(function (e) {
      if (!e || e.code !== 'unauthorized' || (again || 0) > 2) throw e;
      var on = function () { return API.call(fn, arg, (again || 0) + 1); }, back = function () { if (fn !== 'appHello') setTimeout(backToPage, 0); };
      return signAgain(used, fn).then(on).then(function (r) { back(); return r; }, function (x) { back(); throw x; });
    });
  },
  batch: function (items) {
    if (DEMO) return Promise.all(items.map(function (q) { return Demo.call(q.call, q.arg).then(function (r) { return { id: q.id, ok: true, result: r }; }, function (e) { return { id: q.id, ok: false, error: e }; }); }));
    return post(authBody({ batch: items })).then(function (r) { if (!r.ok) throw r.error; return r.results; });
  }
};
function post(body) {
  /* text/plain keeps this a simple request: no CORS preflight, which Apps Script cannot answer */
  return fetch(CFG.apiUrl + (CFG.apiUrl.indexOf('?') < 0 ? '?' : '&') + 'api=stratcom', { method: 'POST', body: JSON.stringify(body), redirect: 'follow' })
    .then(function (r) { if (NET_DOWN) { NET_DOWN = false; setNet(); } return r.json(); })
    .catch(function (e) { if (!(e && e.code) && !NET_DOWN) { NET_DOWN = true; setNet(); } throw (e && e.code) ? e : { code: 'network', message: T('ติดต่อเซิร์ฟเวอร์ไม่ได้') }; });
}

/* ---------- outbox: work done offline, sent in order when back online ---------- */
var Outbox = {
  list: function () { return DB.get('outbox').then(function (l) { return l || []; }); },
  add: function (item) {
    return Outbox.list().then(function (l) { item.qid = 'q' + Date.now() + Math.floor(Math.random() * 1000); item.at = nowText(); l.push(item); return DB.set('outbox', l); }).then(Outbox.badge);
  },
  remove: function (qid) { return Outbox.list().then(function (l) { return DB.set('outbox', l.filter(function (x) { return x.qid !== qid; })); }).then(Outbox.badge); },
  badge: function () { return Outbox.list().then(function (l) { pendBadge(l); return l; }); },
  flush: function () {
    if (!navigator.onLine || Outbox.busy) return Promise.resolve();
    Outbox.busy = true;
    return Outbox.list().then(function (l) {
      var send = l.filter(function (x) { return !x.conflict; });
      return send.reduce(function (p, item) {
        return p.then(function () { return sendItem(item); }).then(function (res) {
          if (res === 'conflict') return Outbox.list().then(function (all) { all.forEach(function (x) { if (x.qid === item.qid) x.conflict = true; }); return DB.set('outbox', all); });
          return Outbox.remove(item.qid);
        }, function (e) { item.error = e && e.message; });
      }, Promise.resolve());
    }).then(function () { Outbox.busy = false; return Outbox.badge(); }, function () { Outbox.busy = false; });
  }
};

/* The judgement part of answer_json. The chain, DE and Owner results in the same answer keep changing
   while Owners work, so a save only checks and writes these fields, merged onto the latest answer. */
var DEC = ['verdict', 'bottomLine', 'exec', 'judgement', 'risks', 'assumptions', 'checks', 'facts', 'nextStep', 'notes', 'approved'];
var SEC_EDIT = ['judge', 'judgeAt', 'reviewed', 'include', 'hide'];
function decisionPrint(a) {
  a = normAnswer(clone(a));
  var o = {};
  DEC.forEach(function (k) { o[k] = a[k] === undefined ? null : a[k]; });
  o.sec = {};
  a.sections.forEach(function (s) { var e = {}; SEC_EDIT.forEach(function (k) { e[k] = s[k] === undefined ? null : s[k]; }); o.sec[secKey(s)] = e; });
  return JSON.stringify(o);
}
function mergeDecision(latest, mine) {
  var out = normAnswer(clone(latest)), m = normAnswer(clone(mine));
  DEC.forEach(function (k) { if (m[k] !== undefined) out[k] = m[k]; });
  m.sections.forEach(function (ms) {
    var t = out.sections.filter(function (s) { return secKey(s) === secKey(ms); })[0];
    if (!t) { out.sections.push(ms); return; }
    SEC_EDIT.forEach(function (k) { if (ms[k] !== undefined) t[k] = ms[k]; });
  });
  return out;
}
function sendItem(item) {
  if (item.call === 'stratcomSaveDecision') {
    return API.call('stratcomGetCase', item.arg.id).then(function (c) {
      if (!item.force && item.base !== undefined && decisionPrint(c.answer) !== item.base) return 'conflict';
      return API.call('stratcomSaveDecision', { id: item.arg.id, answer: mergeDecision(c.answer, item.mine), casePatch: item.arg.casePatch || {} });
    });
  }
  return API.call(item.call, item.arg);
}
/* Sends now when online, else keeps it in the outbox. */
function doWork(label, fn, arg, extra) {
  var item = Object.assign({ label: label, call: fn, arg: arg }, extra || {});
  if (!navigator.onLine && !DEMO) return Outbox.add(item).then(function () { toast(T('บันทึกไว้ในเครื่องแล้ว แอปจะส่งให้เองเมื่อต่ออินเทอร์เน็ตได้')); return { queued: true }; });
  return sendItem(item).then(function (r) {
    if (r === 'conflict') return { conflict: true };
    return { result: r };
  });
}
/* Runs one Hub action and shows what came back: most return the case, Owner Desk actions return the desk. */
function act(label, fn, arg, done, btn) {
  var old = btn && btn.textContent;
  if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
  return doWork(label, fn, arg).then(function (r) {
    if (btn) { btn.disabled = false; btn.textContent = old; }
    if (r.queued) return;
    var res = r.result;
    if (res && res.case_id) applyCase(res);
    else if (res && res.caseData && res.caseData.case_id) applyCase(res.caseData);
    else if (res && Array.isArray(res.owners) && res.decision !== undefined) S.desk = res;
    toast(done);
    drawCase();
  }, function (e) { if (btn) { btn.disabled = false; btn.textContent = old; } fail(e); });
}

/* ---------- screens ---------- */
var S = { cases: [], c: null, a: null, base: null, tab: 'owners', sel: 'nitiq', rep: 'judge', qa: {}, desk: null, hos: [] };
/* Tab views draw into tabBox(): the main area, or a box inside another view (case info, an Owner's extras). */
var TAB_TARGET = null;
function tabBox() { return TAB_TARGET || $('#tab'); }
function renderInto(el, fn) { var keep = TAB_TARGET; TAB_TARGET = el; try { fn(); } finally { TAB_TARGET = keep; } }
function view(title, sub, html, back) {
  $('#title').textContent = title; $('#sub').textContent = sub || '';
  $('#back').hidden = !back; $('#back').onclick = back || null; $('#baract').innerHTML = '';
  var tt = $('.titles'); tt.onclick = null; tt.classList.remove('tap'); tt.removeAttribute('role'); tt.removeAttribute('tabindex'); tt.removeAttribute('aria-label'); tt.onkeydown = null;
  $('#view').innerHTML = html; if (TR) TR.now($('#view')); $('#view').scrollTop = 0;
  var r = (location.hash.slice(1).split('/')[0]) || 'queue';
  $$('#nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === (r === 'case' ? 'queue' : r)); });
}
function fail(e) { toast(up2(e && e.message) || T('ทำไม่สำเร็จ')); }
/* The cover shown while the app opens. It stays at least 1.2 s, and goes as soon as the first real screen is drawn. */
var Splash = {
  t0: Date.now(),
  done: function () {
    if (Splash.gone) return; Splash.gone = true;
    var el = $('#splash'); if (!el) return;
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.hidden = true; }, 400); }, Math.max(0, 1200 - (Date.now() - Splash.t0)));
  },
  say: function (t) { var e = $('#sp-sub'); if (e) e.textContent = t; }
};

/* The Marq tab IS the Marq app: one set of screens for iPad, Mac and phone. It stays loaded when the person visits another tab. */
window.marqEnter = function (device, name) { return API.call('stratcomMarqCampaign', { op: 'enter', device: device, name: name }); };
function marqFrame(on, id) {
  var f = $('#marqapp');
  if (on && !f) { f = document.createElement('iframe'); f.id = 'marqapp'; f.title = 'Marq'; f.src = '../marq/?in=stratcom'; $('#view').after(f); f.addEventListener('load', function () { marqDress(); if (f.want) { f.contentWindow.MARQ_OPEN(f.want); f.want = ''; } }); }
  if (f) f.hidden = !on; $('#view').hidden = on; marqMenu();
  if (on) { view('Marq', 'by MeBhumi', ''); Splash.done(); if (id && id !== 'campaigns') { id = decodeURIComponent(id); if (f.contentWindow && f.contentWindow.MARQ_OPEN) f.contentWindow.MARQ_OPEN(id); else f.want = id; } }
}
function route() {
  if (WAITING) return;   // nothing opens before the device is approved
  var p = location.hash.slice(1).split('/');
  setScr(p[0] || 'queue');
  marqFrame(p[0] === 'marq', p[1]);
  if (p[0] === 'case' && p[1]) { if (LG && !S.boot) loadQueue(); return openCase(decodeURIComponent(p[1]), p[2]); }
  if (p[0] === 'marq') return;
  if (p[0] === 'upskill') return showUpskill(p[1] ? decodeURIComponent(p[1]) : '');
  if (p[0] === 'outbox') { history.replaceState(null, '', '#queue'); setScr('queue'); showQueue(); return pendSheet(); }   // old link
  if (p[0] === 'settings') return showSettings();
  return showQueue();
}

var LIST_KEYS = ['id', 'created', 'question', 'tier', 'tier_raw', 'status', 'payment', 'screened'];
function caseRow(x) { if (Array.isArray(x)) { var o = {}; LIST_KEYS.forEach(function (k, i) { o[k] = x[i]; }); x = o; } x = x || {};
  return String(x.question || '').length >= 240 ? Object.assign({}, x, { question: x.question.replace(/[\s\-•]*\S*$/, '') + ' …' }) : x; }   // the server cuts the list's text at 240 letters: never show half a word
function caseGroup(c) {
  if (!/^checked by Top: OK/.test(c.screened || '')) return /excluded/.test(c.screened || '') ? 'out' : 'triage';
  if (c.status === 'result_ready' || c.status === 'declined' || c.status === 'moved_advisory') return 'done';
  return 'work';
}
function firstText(o, keys) { for (var i = 0; i < keys.length; i++) if (o && o[keys[i]]) return String(o[keys[i]]); return ''; }
/* The queue shows one of two lists: cases still in analysis, or closed ones (Top, 27 Dec). An answered case that still
   waits for a payment slip is not finished, so it stays with the open work. */
var QSTATES = [['open', T('กำลังวิเคราะห์')], ['closed', T('ปิดแล้ว')]];
function caseWaitPay(c) { return caseGroup(c) === 'done' && /^(awaiting_slip|slip_uploaded)$/.test(c.payment || ''); }
function caseState(c) { return /^(done|out)$/.test(caseGroup(c)) && !caseWaitPay(c) ? 'closed' : 'open'; }
/* Queue tabs: Advisory work first, then Quick, then Scan. 'paid' stays the internal key; Top reads it as Advisory. */
/* KF (Top, 1 Jan 2027): work he runs through Stratcom for himself. It has a tab of its own, never goes to a customer, and the server refuses it too (KfJobs.gs). */
var QTABS = [['paid', 'Advisory'], ['quick', 'Quick'], ['scan', 'Scan'], ['kf', 'KF']];
var KF_TAG = /^\s*\[งานKF\]\s*/;
function caseIsKF(c) { return !!c && (c.case_type === 'kf' || /^MB-KF-/.test(c.case_id || c.id || '') || KF_TAG.test(c.name || '') || KF_TAG.test(c.question || '')); }
function kfText(t) { return String(t || '').replace(KF_TAG, ''); }
function statusText(c) { return caseIsKF(c) && c.status === 'result_ready' ? T('ปิดงานแล้ว') : STATUS[c.status] || c.status || ''; }
function caseKind(c) { if (caseIsKF(c)) return 'kf'; var t = (String(c.tier || '') + ' ' + String(c.tier_raw || '')).toLowerCase(); return /scan|free/.test(t) ? 'scan' : /quick/.test(t) ? 'quick' : 'paid'; }
function showQueue() {
  view('Stratcom Queue', DEMO ? T('โหมดตัวอย่าง ข้อมูลสมมติ') : AUTH.email, T('<p class="muted">กำลังโหลด…</p>'));
  loadQueue();
}
/* Phone: the queue is a page of its own. iPad and Mac: the case list stays at the left (#cases) and the page shows what waits for Top. */
function loadQueue() {
  var draw = function (boot, stale) {
    S.boot = boot || {};
    S.cases = ((boot && boot.caseList) || []).map(caseRow);
    var drafts = (boot && boot.intakeDrafts) || [];
    S.qtab = S.qtab || 'paid';
    S.qstate = S.qstate || 'open';
    var stCnt = { open: 0, closed: 0 }; S.cases.forEach(function (c) { stCnt[caseState(c)]++; });
    // all = search: every type, open and closed
    var groups = function (all) {
      var g = { triage: [], work: [], pay: [], done: [], out: [] };
      S.cases.forEach(function (c) { if (all || (caseKind(c) === S.qtab && caseState(c) === S.qstate)) g[caseWaitPay(c) ? 'pay' : caseGroup(c)].push(c); });
      return g;
    };
    var sec = function (name, items) {
      if (!items.length) return '';
      return '<h2>' + name + ' <span class="muted small">' + nOf(items.length, T('เคส')) + '</span></h2>' + items.map(function (c) {
        var q = parseQ(c.question);
        return '<button class="card qrow" data-open="' + esc(c.id) + '"' + (LG && caseOpen(c.id) ? ' aria-current="true"' : '') + '><div class="row between small muted"><span>' + esc(c.id) + '</span><span>' + esc(c.created) + '</span></div>' +
          '<div class="qrow-q">' + esc(q.text || T('(ไม่มีคำถาม)')) + '</div>' +
          '<div class="row small"><span class="badge">' + esc(statusText(c)) + '</span><span class="muted">' + esc(tierLabel(c)) + (c.payment && c.payment !== 'n/a' ? ' · ' + esc(PAY[c.payment] || c.payment) : '') + '</span>' + (q.tpl && q.tpl !== tierLabel(c) ? '<span class="tpl">' + esc(q.tpl) + '</span>' : '') + '</div></button>';
      }).join('');
    };
    var list = function (g) { var h = sec(T('รอผ่าน Triage'), g.triage) + sec(T('กำลังทำ'), g.work) + sec(T('ตอบแล้ว รอชำระเงิน'), g.pay) + sec(T('ปิดแล้ว'), g.done) + sec(T('ตัดออก'), g.out); return h || '<p class="muted" style="padding:12px 2px">' + (S.qstate === 'closed' ? T('ยังไม่มีเคสที่ปิดแล้วในหมวดนี้') : T('ไม่มีเคสที่กำลังวิเคราะห์ในหมวดนี้')) + '</p>'; };
    var bars = function () {
      var cnt = { paid: 0, quick: 0, scan: 0, kf: 0 }; S.cases.forEach(function (c) { if (caseState(c) === S.qstate) cnt[caseKind(c)]++; });
      return T('<div class="qstate" role="tablist" aria-label="สถานะเคส">') + QSTATES.map(function (t) { return '<button role="tab" data-qs="' + t[0] + '" aria-selected="' + (S.qstate === t[0]) + '">' + t[1] + '<span>' + stCnt[t[0]] + '</span></button>'; }).join('') + '</div>' +
        T('<div class="tabs owners qtabs" role="tablist" aria-label="ประเภทงาน">') + QTABS.map(function (t) { return '<button role="tab" data-qt="' + t[0] + '" class="' + (S.qtab === t[0] ? 'on' : '') + '" aria-selected="' + (S.qtab === t[0]) + '">' + t[1] + '<small>' + cnt[t[0]] + (cnt[t[0]] === 1 ? ' case' : ' cases') + '</small></button>'; }).join('') + '</div>' + (S.qtab === 'kf' && S.qstate !== 'closed' ? '<button class="sq main wide-sq kf-new" id="kf-new">New KF job</button>' : '');
    };
    var dr = drafts.length ? T('<h2>แชทลูกค้าที่ยังไม่เป็นเคส <span class="muted small">') + nOf(drafts.length, T('รายการ')) + '</span></h2>' + drafts.map(function (d) {
      return '<div class="card"><div class="small muted">' + esc(firstText(d, ['updated', 'updated_at', 'created', 'created_at'])) + '</div><div style="font-weight:600">' + nmHtml(firstText(d, ['name', 'display_name', 'email', 'id', 'draft_id'])) + '</div><div class="small">' + (TR ? '<span class="tr-c4">' + esc(firstText(d, ['summary', 'question', 'last_message', 'text'])) + '</span>' : esc(firstText(d, ['summary', 'question', 'last_message', 'text']).slice(0, 200))) + '</div></div>';
    }).join('') : '';
    var list0 = LG ? $('#ql') : null, top0 = list0 ? list0.scrollTop : 0, q0 = LG && $('#q') ? $('#q').value : '', f0 = LG ? listFocus() : null;
    (LG ? $('#cases') : $('#view')).innerHTML = (LG ? '<div class="cl-h"><h1>Queue</h1><button class="icon" id="q-new" aria-label="Refresh" title="Refresh">' + ico('again') + '</button></div>' : '') + (stale ? T('<div class="banner warn">ออฟไลน์อยู่ แสดงรายการเคสที่บันทึกไว้ล่าสุด</div>') : '') + (LG ? '' : '<div id="ibx"></div>') +
      '<input id="q" type="search" placeholder="' + (LG ? T('ค้นหาเคส ทุกประเภท') : T('ค้นหารหัสเคสหรือคำถาม ทุกประเภท')) + T('" aria-label="ค้นหาเคส" style="margin-bottom:8px">') +
      '<div id="qbars">' + bars() + '</div>' +
      '<div id="ql">' + list(groups()) + '</div>' + (LG ? '' : '<div id="drafts"' + (S.qstate === 'closed' ? ' hidden' : '') + '>' + dr + '</div>');
    Splash.done();
    if (LG) { S.home = dr; if ($('#q-new')) $('#q-new').onclick = function () { this.classList.add('busy'); loadQueue(); }; if (scrNow() === 'queue') drawHome(); }
    inboxDraw(); if (!stale) inboxLoad();
    var wire = function () { $$('[data-open]').forEach(function (b) { b.onclick = function () { location.hash = 'case/' + encodeURIComponent(b.getAttribute('data-open')); }; }); };
    // search looks through every type, open and closed; clearing it returns to the chosen tabs
    $('#q').oninput = function () {
      var t = this.value.toLowerCase().trim();
      $('#qbars').classList.toggle('dim', !!t);
      $('#ql').innerHTML = list(groups(!!t)); wire();
      if (TR) TR.now($('#ql'));   // search finds the Thai and the English
      if (t) $$('#ql .card').forEach(function (b) { var c = S.cases.filter(function (x) { return x.id === b.getAttribute('data-open'); })[0] || {}; b.hidden = (b.textContent + ' ' + (c.question || '')).toLowerCase().indexOf(t) < 0; });
      if (t) {   // a group with nothing found goes away, and its count says how many were found
        var h = null, n = 0, all = 0, end = function () { if (h) { h.hidden = !n; $('span', h).textContent = nOf(n, T('เคส')); } };
        [].forEach.call($('#ql').children, function (x) { if (x.tagName === 'H2') { end(); h = x; n = 0; } else if (!x.hidden && x.hasAttribute('data-open')) { n++; all++; } }); end();
        if (!all) $('#ql').innerHTML = T('<p class="muted" style="padding:12px 2px">ไม่พบเคสที่ตรงกับคำค้น</p>');
      }
    };
    var wireBars = function () {
      var pick = function (attr, key) {
        $$('[' + attr + ']').forEach(function (b) { b.onclick = function () {
          S[key] = b.getAttribute(attr); $('#q').value = '';
          $('#qbars').classList.remove('dim'); $('#qbars').innerHTML = bars(); wireBars();
          $('#ql').innerHTML = list(groups()); $('#ql').scrollTop = 0; if ($('#drafts')) $('#drafts').hidden = S.qstate === 'closed'; wire();
          $('[' + attr + '="' + S[key] + '"]').focus({ preventScroll: true });
        }; });
      };
      pick('data-qs', 'qstate'); pick('data-qt', 'qtab');
      if ($('#kf-new')) $('#kf-new').onclick = kfSheet;
    };
    wireBars();
    wire();
    if (LG) {
      if (q0) { $('#q').value = q0; $('#q').oninput(); }
      $('#ql').scrollTop = top0; if (f0) f0();
      /* the case on screen, or one that just changed, shows right away without asking the server for the whole list */
      S.repaint = function (move) {
        if (!LG || !$('#ql') || !$('#qbars')) return;
        var me = S.c && caseOpen(S.c.case_id) && S.cases.filter(function (x) { return x.id === S.c.case_id; })[0], y = $('#ql').scrollTop, f = listFocus();
        if (move && me && !$('#q').value) { S.qtab = caseKind(me); S.qstate = caseState(me); }
        stCnt.open = stCnt.closed = 0; S.cases.forEach(function (c) { stCnt[caseState(c)]++; });
        $('#qbars').innerHTML = bars(); wireBars();
        if ($('#q').value) $('#q').oninput(); else { $('#ql').innerHTML = list(groups()); wire(); }
        $('#ql').scrollTop = y; if (f) f();
        var on = $('#ql [aria-current]'); if (move && on) on.scrollIntoView({ block: 'nearest' });
      };
      if (caseOpen()) S.repaint(true);
    }
  };
  API.call('stratcomBootstrap', null).then(function (b) { DB.set('boot', b); draw(b); }, function (e) {
    DB.get('boot').then(function (b) { if (b) draw(b, true); else { Splash.done(); (caseOpen() ? $('#cases') : $('#view')).innerHTML = '<p class="bad">' + esc(e.message || T('โหลดไม่ได้')) + '</p>'; } });
  });
}

function openCase(id, tab) {
  S.tab = tab || S.tab || 'chain';
  var back = function () { location.hash = 'queue'; };
  if (!S.c || S.c.case_id !== id) { S.desk = null; S.hos = []; S.selFor = ''; view(id, T('กำลังโหลด…'), T('<p class="muted">กำลังโหลดเคส…</p>'), back); }
  Promise.all([
    API.call('stratcomGetCase', id).then(function (c) { DB.set('case:' + id, c); return c; }, function (e) {
      return DB.get('case:' + id).then(function (c) { if (!c) throw e; c._stale = true; return c; });
    }),
    API.call('adminListHandoffs', id).then(function (h) { DB.set('hos:' + id, h); return h; }, function () { return DB.get('hos:' + id); }),
    DB.get('draft:' + id), TR && TR.ready(id)
  ]).then(function (r) {
    var c = r[0], draft = r[2];
    S.hos = Array.isArray(r[1]) ? r[1] : ((r[1] && r[1].handoffs) || []);
    var moved = S.lastRow !== id; S.lastRow = id;
    S.c = c; S.base = decisionPrint(c.answer); syncRow(c, moved);
    S.a = draft && draft.base === S.base ? mergeDecision(c.answer, draft.a) : normAnswer(clone(c.answer));
    S.dirty = !!(draft && draft.base === S.base);
    if (draft && draft.base !== S.base) S.a._oldDraft = draft.a;
    trCase(c, true); drawCase();
    autoExec();
  }).catch(function (e) { Splash.done(); view(id, '', '<p class="bad">' + esc(e.message || T('เปิดเคสไม่ได้')) + '</p>', back); });
}
/* Takes a fresh case from the server. A judgement draft in progress is kept and laid over it. */
function applyCase(c) {
  var old = S.a && S.a._oldDraft;
  S.c = c; DB.set('case:' + c.case_id, c); syncRow(c); trCase(c);
  if (S.dirty) S.a = mergeDecision(c.answer, S.a);
  else { S.base = decisionPrint(c.answer); S.a = normAnswer(clone(c.answer)); }
  if (old) S.a._oldDraft = old;
}
function normAnswer(a) {
  a = a || {};
  ['exec', 'judgement', 'risks', 'assumptions', 'checks'].forEach(function (k) { if (!Array.isArray(a[k])) a[k] = []; });
  if (!Array.isArray(a.facts)) a.facts = [];
  if (!Array.isArray(a.sections)) a.sections = [];
  ['verdict', 'bottomLine', 'nextStep', 'notes'].forEach(function (k) { if (a[k] === undefined || a[k] === null) a[k] = ''; });
  return a;
}
function sc() { var st = (S.c.answer && S.c.answer.stratcom) || {}; return st; }
function chainOf() { return sc().chain || {}; }
function sectionOf(k) {
  var s = (S.a.sections || []).filter(function (x) { return secKey(x) === k; })[0];
  if (hasResult(s)) return s;
  var de = deOf(k), r = de.result || de.section || de.full_result || de.output;   // a result that came back through DE
  if (r && typeof r === 'object' && hasResult(r)) return s ? Object.assign({}, r, s) : r;
  return s;
}
function stateText(v) { if (v && typeof v === 'object') v = v.status || v.state || v.code || ''; return String(v || ''); }
function chainState(k) { var st = chainOf().state || {}; return stateText(st[k]); }
var CHAIN_TH = { passed: T('มีผลแล้ว'), complete: T('มีผลแล้ว'), completed: T('มีผลแล้ว'), pending: T('รอคิว'), accepted: T('รับผลแล้ว'), submitted: T('ส่งงานแล้ว รอตรวจ'), revise: T('ขอให้แก้'), revise_requested: T('ขอให้แก้'), ack: T('รับทราบแล้ว'), running: T('กำลังทำ'), working: T('กำลังทำ'), requested: T('ส่งแล้ว รอผล'), waiting: T('รอคิว'), queued: T('รอคิว'), blocked: T('รอข้อมูล'), need_data: T('รอข้อมูล'), returned: T('มีผลแล้ว'), done: T('เสร็จ'), confirmed: T('ยืนยันแล้ว'), stopped: T('หยุดอยู่'), error: T('มีปัญหา'), failed: T('มีปัญหา'), skipped: T('ข้าม') };
function chainLabel(s) { return CHAIN_TH[s] || CHAIN_TH[String(s || '').toLowerCase()] || s || T('ยังไม่เริ่ม'); }
function stTone(st) { st = String(st || '').toLowerCase(); return /done|confirmed|returned|passed|complete|accepted/.test(st) ? 'ok' : /error|fail/.test(st) ? 'bad' : /running|requested|work|waiting|queued|blocked|need_data|pending|submitted|revise/.test(st) ? 'run' : 'off'; }
/* One status word per Owner, the same everywhere: a returned result counts even when the chain has not caught up */
/* Working light: green and pulsing while the Owner is working now (from the Hub's chain state), red and still otherwise */
function ownerBusy(k) { return /running|requested|working/.test(String(chainState(k) || '').toLowerCase()); }
function odot(k) { var on = ownerBusy(k); return '<i class="odot ' + (on ? 'on' : 'off') + '" role="img" aria-label="' + (on ? T('กำลังทำงาน') : T('ไม่ได้ทำงานอยู่')) + '"></i>'; }
var CHAIN_EN = { passed: 'Returned', complete: 'Returned', completed: 'Returned', pending: 'Queued', accepted: 'Accepted', submitted: 'Submitted', revise: 'Revise', revise_requested: 'Revise', ack: 'Seen', running: 'Running', working: 'Running', requested: 'Sent', waiting: 'Queued', queued: 'Queued', blocked: 'Need data', need_data: 'Need data', returned: 'Returned', done: 'Done', confirmed: 'Confirmed', stopped: 'Paused', error: 'Issue', failed: 'Issue', skipped: 'Skipped' };
function ownerMark(k) {
  var st = chainState(k), has = S.a && hasResult(sectionOf(k));
  if (/confirmed/.test(st)) return '✓ Confirmed';
  if (/running|requested|working/.test(st)) return has ? 'Re-running' : 'Running';
  if (has) return '✓ Returned';
  if (/error|fail/.test(st)) return '! Issue';
  if ((chainOf().need_data || []).some(function (n) { return n && n.owner === k; })) return 'Need data';
  return st ? (CHAIN_EN[String(st).toLowerCase()] || chainLabel(st)) : '';
}
/* The Hub writes '[Template: X] | Brief: ...' in front of a question. Show the template as a tag and the brief as the question. */
function parseQ(q) { q = kfText(q); var m = q.match(/^\s*\[Template:\s*([^\]]+)\]\s*\|?\s*(Brief:\s*)?/i); return m ? { tpl: m[1].trim(), text: q.slice(m[0].length).trim() } : { tpl: '', text: q.trim() }; }
var TIER_TH = { scan: 'Free scan', free: 'Free scan', quick: 'Quick Check', deep: 'Advisory', advisory: 'Advisory', paid: 'Advisory' };
function tierLabel(c) { return caseIsKF(c) ? T('งานKF') : (c && (c.tier_raw || TIER_TH[String(c.tier || '').toLowerCase()] || c.tier)) || ''; }
function saveDraftLocal() {
  S.dirty = true;
  clearTimeout(saveDraftLocal.t);
  saveDraftLocal.t = setTimeout(function () { DB.set('draft:' + S.c.case_id, { base: S.base, a: S.a, at: nowText() }); var n = $('#autosave'); if (n) n.textContent = T('ร่างเก็บในเครื่องแล้ว ') + nowText(); }, 500);
}
function screened() { return /^checked by Top: OK/.test(S.c.excluded_check || ''); }

var TABS = [['owners', 'Owners'], ['report', 'Report'], ['marq', 'Marq']];
/* Answer & close is only for free (Scan) and Quick cases. */
function caseIsQuick(c) { return !caseIsKF(c) && /scan|quick|free/i.test(String(c.tier || '') + ' ' + String(c.tier_raw || '')); }
function drawCase() {
  var c = S.c;
  // open on the first Owner that has a result to read, once per case
  if (S.selFor !== c.case_id) { S.selFor = c.case_id; var firstRes = OWNERS.filter(function (o) { return hasResult(sectionOf(o[0])); })[0]; if (firstRes) S.sel = firstRes[0]; }
  // old links and buttons: map the tabs that moved
  var moved = { chain: 'owners', judge: 'report', info: 'owners', files: 'owners', calq: 'owners', a2: 'owners' };
  if (S.tab === 'calq') S.sel = 'calq'; if (S.tab === 'a2') S.sel = 'valiq';
  if (S.tab === 'judge') S.rep = 'judge';
  if (moved[S.tab]) S.tab = moved[S.tab];
  if (S.tab === 'quick' && !caseIsQuick(c)) S.tab = 'owners';
  var kf = caseIsKF(c), tabs = TABS.filter(function (t) { return !kf || t[0] !== 'marq'; });   // Marq is the customer's record
  if (S.tab !== 'quick' && !tabs.some(function (t) { return t[0] === S.tab; })) S.tab = 'owners';
  var stale = (c.staleList || []).filter(Boolean), on = screened(), pq = parseQ(c.question), stopped = !!chainOf().stopped;
  /* the action row: under the question on a phone, in the page header on iPad and Mac */
  var acts = '<div class="act-row' + (caseIsQuick(c) ? ' q' : '') + '"><button class="sq main" id="handoff"' + (on && !acLocked(c) ? '' : ' disabled') + '>Hand off</button>' +
      (caseIsQuick(c) ? '<button class="sq ' + (S.tab === 'quick' ? 'on' : '') + '" id="go-quick">Answer &amp; close' + (inboxFor(c.case_id).length ? T('<i class="ib-dot" aria-label="มีข้อความใหม่จากลูกค้า"></i>') : '') + '</button>' : '') +
      T('<button class="sq more" id="chain-more" aria-label="คำสั่งอื่น">More</button></div>');
  var html = (c._stale ? T('<div class="banner warn">ออฟไลน์อยู่ แสดงข้อมูลเคสที่บันทึกไว้ล่าสุด งานที่ทำตอนนี้แอปจะส่งให้เองเมื่อต่ออินเทอร์เน็ตได้</div>') : '') +
    (S.a._oldDraft ? T('<div class="banner warn">เครื่องนี้มีร่างที่เขียนไว้ก่อนเคสถูกแก้จาก Hub หรือเครื่องอื่น <button class="btn" id="useold">Use old draft</button> <button class="btn" id="dropold">Discard old draft</button></div>') : '') +
    '<div class="q-box" id="qbox" role="button" tabindex="0" aria-expanded="false"><div class="q-t">' + (kf ? T('โจทย์') + '<span class="tpl">' + T('งานKF') + '</span>' : T('คำถามจากลูกค้า')) + (pq.tpl ? '<span class="tpl">' + esc(pq.tpl) + '</span>' : '') + '</div><div class="q-body">' + md(pq.text || T('(ไม่มีคำถาม)')) + (c.location_text ? T('<p class="small muted">ทำเล: ') + esc(c.location_text) + '</p>' : '') + '</div><div class="q-more">' + (LG ? 'Read all' : 'Tap to read all') + '</div></div>' +
    '<details class="info-box" id="infobox"><summary>Case info & files<span class="ib-meta">' + esc(tierLabel(c) || '-') + ' · ' + esc(statusText(c) || '-') + '</span></summary><div id="info-in"></div><div id="files-in"></div></details>' +
    (!on && !acLocked(c) ? T('<div class="banner warn"><b>ยังไม่ผ่าน Triage</b> ต้องผ่านก่อนจึงจะ Hand off ได้<div class="sq-row" style="grid-template-columns:1fr 1fr"><button class="sq main" id="tri-ok">Pass triage</button><button class="sq" id="tri-out">Exclude case</button></div></div>') : '') +
    (stale.length ? T('<div class="banner warn"><b>ผลบางส่วนอาจไม่ตรงกับข้อมูลล่าสุด</b><br>') + stale.map(function (x) { return esc(typeof x === 'string' ? x : (x.step || x.owner || '') + ' ' + (x.reason || '')); }).join('<br>') + '</div>' : '') +
    (stopped ? T('<div class="banner warn">รอบ Hand off นี้หยุดไว้อยู่ Owner ที่ยังไม่เริ่มจะไม่ถูกปลุก <button class="sq" id="ch-resume1" style="margin-top:8px;width:100%">Resume</button></div>') : '') +
    (LG ? '' : acts) +
    '<div class="tabs sections' + (tabs.length === 2 ? ' two' : '') + '" role="tablist">' + tabs.map(function (t) { return '<button role="tab" data-tab="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><div id="tab"></div>';
  var key = c.case_id + '/' + S.tab + '/' + S.rep, top1 = LG && S.drawn === key ? $('#view').scrollTop : 0; S.drawn = key;
  var nm = kf ? kfText(c.name) : c.name || '';
  view(c.case_id + (LG ? '' : ' ▾'), nm + (c.created_at ? ' · ' + c.created_at : ''), html, function () { location.hash = 'queue'; });
  if (TR && nm) $('#sub').innerHTML = (kf ? '<span>' + esc(nm) + '</span>' : nmHtml(nm)) + (c.created_at ? ' · ' + esc(c.created_at) : '');
  if (LG) $('#baract').innerHTML = acts;
  var tt = $('.titles'); if (!LG) { tt.classList.add('tap'); tt.setAttribute('role', 'button'); tt.setAttribute('tabindex', '0'); tt.setAttribute('aria-label', T('เปลี่ยนเคสหรือค้นหาเคส')); tt.onclick = pickCase;
  tt.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickCase(); } }; }
  Splash.done();
  var go = function (t) { S.tab = t; history.replaceState(null, '', '#case/' + encodeURIComponent(c.case_id) + '/' + S.tab); drawCase(); };
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-tab')); }; });
  var qb = $('#qbox'), qOpen = function () { var o = !qb.classList.contains('open'); qb.classList.toggle('open', o); qb.setAttribute('aria-expanded', o); qb.querySelector('.q-more').textContent = o ? (LG ? 'Show less' : 'Tap to collapse') : (LG ? 'Read all' : 'Tap to read all'); };
  qb.onclick = function (e) { if (e.target.closest('a')) return; qOpen(); };
  qb.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); qOpen(); } };
  if (qb.querySelector('.q-body').scrollHeight <= 84) { qb.classList.add('open', 'short'); }
  $('#infobox').ontoggle = function () { if (this.open && !$('#info-in').innerHTML) { renderInto($('#info-in'), tabInfo); renderInto($('#files-in'), tabFiles); } };
  $('#handoff').onclick = function () { handoffPlan(this); };
  if ($('#go-quick')) $('#go-quick').onclick = function () { go(S.tab === 'quick' ? 'owners' : 'quick'); };
  var importRes = function (b) {
    if (b) { b.disabled = true; b.textContent = 'Pulling…'; }
    API.call('adminImportHandoffs', c.case_id).then(function (r) { toast(T('ดึงผลแล้ว ') + nOf((r && r.imported) || 0, T('รายการ'))); openCase(c.case_id, S.tab); }, function (e) { if (b) { b.disabled = false; b.textContent = 'Pull Owner results'; } fail(e); });
  };
  var resume = function () { act(T('ทำต่อ ') + c.case_id, 'stratcomChainResume', { id: c.case_id }, T('ทำต่อแล้ว')); };
  if ($('#ch-resume1')) $('#ch-resume1').onclick = resume;
  $('#chain-more').onclick = function () {
    sheet('<h2>More actions</h2><div class="menu">' +
      '<button class="menu-i" id="m-import"><b>Pull Owner results</b><small>Bring results Owners have sent back into this case now</small></button>' +
      (stopped ? '<button class="menu-i" id="m-resume"><b>Resume</b><small>Wake the paused Owners to carry on</small></button>'
               : '<button class="menu-i" id="m-stop"><b>Pause Hand off</b><small>Owners not started yet stay asleep. Results so far are kept, and you can resume later</small></button>') +
      '</div><button class="btn wide" style="margin-top:10px;border:0" id="sh-close">Close</button>');
    $('#m-import').onclick = function () { importRes(this); };
    if ($('#m-stop')) $('#m-stop').onclick = function () { closeSheet(); act(T('หยุด chain ') + c.case_id, 'stratcomChainStop', { id: c.case_id }, T('หยุดไว้แล้ว')); };
    if ($('#m-resume')) $('#m-resume').onclick = function () { closeSheet(); resume(); };
  };
  if ($('#tri-ok')) $('#tri-ok').onclick = function () { act('Triage ' + c.case_id, 'stratcomSetExcludedCheck', { id: c.case_id, excludedCheck: 'checked by Top: OK' }, T('ผ่าน Triage แล้ว'), this); };
  if ($('#tri-out')) $('#tri-out').onclick = function () { confirmSheet(T('ตัดเคส ') + c.case_id + T(' ออก?'), T('เคสจะไม่ถูกส่งให้ Owner'), 'Exclude', function () { act(T('ตัดเคส ') + c.case_id, 'stratcomSetExcludedCheck', { id: c.case_id, excludedCheck: 'checked by Top: excluded' }, T('ตัดเคสออกแล้ว')); }); };
  if ($('#useold')) $('#useold').onclick = function () { S.a = mergeDecision(S.c.answer, S.a._oldDraft); saveDraftLocal(); drawCase(); };
  if ($('#dropold')) $('#dropold').onclick = function () { delete S.a._oldDraft; DB.del('draft:' + c.case_id); drawCase(); };
  ({ owners: tabOwners, report: tabReportArea, quick: tabQuick, marq: tabMarq })[S.tab]();
  if (top1) $('#view').scrollTop = top1;
}

/* Case picker: search every case by id, question or client, then open it */
function pickCase() {
  var draw = function () {
    sheet(T('<h2>เลือกเคส</h2><input id="pk-q" type="search" placeholder="ค้นหารหัสเคส คำถาม หรือชื่อลูกค้า" aria-label="ค้นหาเคส"><div id="pk-l" class="pk-list"></div><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Close</button>'));
    var list = function (t) {
      t = (t || '').toLowerCase();
      var rows = S.cases.filter(function (x) { return !t || (x.id + ' ' + (x.question || '') + ' ' + (TR ? TR.say('', parseQ(x.question).text) + ' ' : '') + (x.tier || '')).toLowerCase().indexOf(t) >= 0; }).sort(function (x, y) { return (caseState(x) === 'closed') - (caseState(y) === 'closed'); }).slice(0, 80);
      var row = function (x) {
        return '<button class="pk-row' + (S.c && x.id === S.c.case_id ? ' on' : '') + '" data-pk="' + esc(x.id) + '"><b>' + esc(x.id) + '</b><span>' + esc(TR ? parseQ(x.question).text : parseQ(x.question).text.slice(0, 120)) + '</span><small>' + esc(statusText(x)) + ' · ' + esc(tierLabel(x)) + ' · ' + esc(x.created || '') + '</small></button>';
      };
      $('#pk-l').innerHTML = rows.length ? QSTATES.map(function (q) {
        var part = rows.filter(function (x) { return caseState(x) === q[0]; });
        return part.length ? '<div class="pk-h">' + q[1] + ' ' + part.length + '</div>' + part.map(row).join('') : '';
      }).join('') : T('<p class="muted small">ไม่พบเคส</p>');
      $$('[data-pk]').forEach(function (b) { b.onclick = function () { closeSheet(); location.hash = 'case/' + encodeURIComponent(b.getAttribute('data-pk')); }; });
    };
    $('#pk-q').oninput = function () { list(this.value); };
    list('');
  };
  if (S.cases.length) return draw();
  API.call('stratcomBootstrap', null).then(function (b) { S.cases = ((b && b.caseList) || []).map(caseRow); draw(); }, function () { DB.get('boot').then(function (b) { S.cases = ((b && b.caseList) || []).map(caseRow); draw(); }); });
}

/* Report area: the overall judgement first, then the report itself */
function tabReportArea() {
  tabBox().innerHTML = '<div class="tabs sub" role="tablist"><button data-rep="judge" class="' + (S.rep !== 'pdf' ? 'on' : '') + '">1 Executive</button><button data-rep="pdf" class="' + (S.rep === 'pdf' ? 'on' : '') + '">2 Export</button></div><div id="rep-in"></div>';
  $$('[data-rep]').forEach(function (b) { b.onclick = function () { S.rep = b.getAttribute('data-rep'); tabReportArea(); }; });
  renderInto($('#rep-in'), S.rep === 'pdf' ? tabReport : tabJudge);
}

/* ---------- Hand off and the chain: the same stratcomChainPlan + stratcomHandOff as the Hub's Hand off button ---------- */
function needList() {
  var nd = chainOf().need_data, out = [];
  if (Array.isArray(nd)) nd.forEach(function (x) { if (typeof x === 'string') out.push({ key: x, label: x }); else if (x && (x.key || x.field)) out.push({ key: x.key || x.field, label: x.label || x.question || x.key || x.field, owner: x.owner }); });
  else if (nd && typeof nd === 'object') Object.keys(nd).forEach(function (o) { (Array.isArray(nd[o]) ? nd[o] : [nd[o]]).forEach(function (x) { if (typeof x === 'string') out.push({ key: x, label: x, owner: o }); else if (x) out.push({ key: x.key || x.field, label: x.label || x.key || x.field, owner: o }); }); });
  return out.filter(function (x) { return x.key; });
}
function lastHoOf(k) { var hs = S.hos.filter(function (h) { return String(h.target || '').toLowerCase() === k; }); return hs[hs.length - 1]; }
/* The selected Owner's place in the Hand off round: status, why, what it waits on, its last message, Confirm and Wake. */
function ownerChainHtml(k) {
  var ch = chainOf(), on = screened(), owners = ch.owners || [], st = chainState(k), inChain = owners.indexOf(k) >= 0, last = lastHoOf(k);
  var why = (ch.reasons || {})[k] || (ch.skipped || {})[k], dep = (ch.deps || {})[k];
  var label = inChain || st ? (CHAIN_EN[String(st).toLowerCase()] || chainLabel(st)) : 'Not in this round';
  var has = hasResult(sectionOf(k)), tone = has && stTone(st) !== 'bad' ? 'ok' : stTone(st);
  if (has && /running|requested|working/.test(st)) { label = 'Re-running'; tone = 'run'; }
  else if (has && !/confirmed/.test(st)) label = 'Returned';
  var more = (why ? '<div class="small">' + esc(typeof why === 'string' ? T(why) : JSON.stringify(why)) + '</div>' : '') +
    (dep && dep.length ? T('<div class="small muted">รอ ') + esc([].concat(dep).map(ownerName).join(', ')) + T(' ก่อน</div>') : '') +
    (last ? T('<div class="small muted" style="margin-top:6px">ส่งล่าสุด ') + esc(last.created_at) + ' · ' + esc(last.status) + (last.returned_at ? T(' · กลับ ') + esc(last.returned_at) : '') + (last.error ? '<br><span class="bad">' + esc(last.error) + '</span>' : '') + '</div>' + (last.ask ? T('<div class="rp-blk"><div class="rp-t">ข้อความล่าสุด</div>') + md(last.ask) + '</div>' : '') : '') +
    (inChain || st ? '<div class="sq-row" style="grid-template-columns:1fr 1fr"><button class="sq" data-confirm="' + k + '"' + (on ? '' : ' disabled') + '>Confirm result</button><button class="sq" data-wake="' + k + '"' + (on ? '' : ' disabled') + '>Wake again</button></div>' : '');
  var needHtml = askCardHtml(k);
  return needHtml + '<details class="ho-row ' + tone + '"><summary><span class="ho-name">' + esc(ownerName(k)) + ' status<small>' + esc(OWNERS.filter(function (o) { return o[0] === k; }).map(function (o) { return o[2]; })[0] || '') + '</small></span><span class="ho-st' + (/^(Returned|Confirmed)$/.test(label) ? ' got' : '') + '">' + esc(label) + '</span></summary><div class="ho-more">' + (more || T('<div class="small muted">ยังไม่ได้ส่ง ') + esc(ownerName(k)) + T(' ในรอบนี้</div>')) + '</div></details>';
}
function wireChainButtons() {
  var c = S.c;
  $$('[data-wake]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-wake'); act(T('ปลุก ') + ownerName(k) + ' ' + c.case_id, 'stratcomChainWake', { id: c.case_id, owner: k }, T('ปลุก ') + ownerName(k) + T(' แล้ว'), b); }; });
  $$('[data-confirm]').forEach(function (b) {
    b.onclick = function () {
      var k = b.getAttribute('data-confirm');
      textSheet(T('ยืนยันผล ') + ownerName(k), T('หมายเหตุ (ไม่ใส่ก็ได้)'), '', 'Confirm', function (t) { act(T('ยืนยันผล ') + ownerName(k) + ' ' + c.case_id, 'stratcomChainConfirm', { id: c.case_id, owner: k, note: t }, T('ยืนยันผลแล้ว')); });
    };
  });
  wireNeedCard();
}

/* Data an Owner asked for. The Hub can split one request at its commas and slashes ("740,000-1,046,000 บาท/ตร.ว." arrives
   as five pieces), so pieces are joined back before they are shown. One Save button stores every answer; Recalculate
   sends that Owner again (the same stratcomHandOff as the Hand off button), so it works with the data just added. */
function inputVal(v) { if (v && typeof v === 'object') v = v.v !== undefined ? v.v : v.value; return v === undefined || v === null ? '' : String(v); }
function needItems(k) {
  var out = [];
  // A request saved as plain text carries no Owner: take it from the chain note that raised it, else from the one Owner waiting on data
  var ch = chainOf(), byItem = {}, waiting = Object.keys(ch.state || {}).filter(function (o) { return /need_data|blocked/.test(stateText(ch.state[o])); });
  [].concat(ch.notes || []).forEach(function (nt) { if (nt && /need_data/.test(String(nt.kind || nt.gate || '')) && nt.owner) [].concat(nt.items || []).forEach(function (it) { byItem[String(typeof it === 'string' ? it : (it && (it.key || it.label)) || '')] = String(nt.owner).toLowerCase(); }); });
  var whose = function (n) { return String(n.owner || byItem[n.key] || byItem[n.label] || (waiting.length === 1 ? waiting[0] : '')).toLowerCase(); };
  // the Owner's latest request note keeps the whole list, also after the Hub drops answered items from need_data
  var mine = [].concat(ch.notes || []).filter(function (nt) { return nt && /need_data/.test(String(nt.kind || nt.gate || '')) && String(nt.owner || '').toLowerCase() === k; }).pop();
  var raw = mine ? [].concat(mine.items || []).map(function (it) { var t = String(typeof it === 'string' ? it : (it && (it.label || it.key)) || ''); return { key: t, label: t }; }) : [];
  needList().filter(function (n) { var o = whose(n); return (!o || o === k) && !raw.some(function (r) { return r.key === n.key; }); }).forEach(function (n) { raw.push(n); });
  raw.forEach(function (n) {
    var p = out[out.length - 1], l = String(n.label || n.key).trim();
    if (!l) return;
    if (p && /^\d/.test(l) && /\d$/.test(p.label)) { p.label += ',' + l; p.keys.push(n.key); }
    else if (p && l.length <= 6 && !/\s/.test(l) && /(บาท|\d)$/.test(p.label)) { p.label += '/' + l; p.keys.push(n.key); }
    else out.push({ key: n.key, label: l, keys: [n.key] });
  });
  var inputs = sc().inputs || {};
  out.forEach(function (n) {
    n.val = ''; n.at = '';
    // the Hub keeps an answer to a request under need_<hash> with the request text as q
    var ks = n.keys.concat([n.label]);
    Object.keys(inputs).filter(function (key) { return inputs[key] && ks.indexOf(String(inputs[key].q || '')) >= 0; }).concat(ks).forEach(function (key) { var v = inputVal(inputs[key]); if (v && !n.val) { n.val = v; n.at = (inputs[key] && inputs[key].at) || ''; } });
  });
  return out;
}
function needCardHtml(k) {
  var items = needItems(k); if (!items.length) return '';
  var open = items.filter(function (n) { return !n.val; }), done = items.filter(function (n) { return n.val; });
  var sec = sectionOf(k), back = String((sec && sec.returnedAt) || ''), lastAt = done.map(function (n) { return String(n.at); }).sort().pop() || '';
  // every item answered and the Owner already sent a result after the last answer: nothing left to do here
  if (!open.length && /^\d{4}-\d\d-\d\d/.test(back) && /^\d{4}-\d\d-\d\d/.test(lastAt) && back > lastAt) return '';
  var field = function (n) { return '<label class="f need-f">' + esc(n.label) + '<textarea rows="2" data-need="' + esc(n.label) + '" data-was="' + esc(n.val) + T('" placeholder="ใส่ข้อมูลหรือที่มา">') + esc(n.val) + '</textarea></label>'; };
  var name = esc(ownerName(k));
  return '<div class="card need-card" id="need-' + esc(k) + '" data-owner="' + esc(k) + '">' +
    '<div class="need-h"><b>' + (open.length ? name + T(' ขอข้อมูลเพิ่ม ') + open.length + T(' ข้อ') : T('ให้ข้อมูล ') + name + T(' ครบแล้ว')) + '</b>' +
    '<span class="small muted">' + (open.length ? T('ใส่เท่าที่มี แล้วกดบันทึกครั้งเดียว') : T('กดคำนวณใหม่เพื่อให้ ') + name + T(' ใช้ข้อมูลนี้')) + '</span></div>' +
    open.map(field).join('') +
    (done.length ? '<details class="need-done"' + (open.length ? '' : '') + '><summary>' + done.length + ' answered · tap to edit</summary>' + done.map(field).join('') + '</details>' : '') +
    '<div class="sq-row" style="grid-template-columns:1fr 1fr"><button class="sq" data-needsave="' + esc(k) + '">Save</button><button class="sq main" data-needrun="' + esc(k) + '"' + (screened() ? '' : ' disabled') + '>Recalculate</button></div></div>';
}
/* What an Owner asks Top for: data requests the Hub raised (need_data) and lines in the Owner's result that ask for
   data it could not get, such as Calq's missing plot depth for the 2H section. One red Reply opens a pop-up to answer. */
var ASK_RE = /(ขอ|ส่ง|ยืนยัน|ระบุ|หา).{0,60}(โฉนด|ผังรังวัด|ความลึก|หน้ากว้าง|เนื้อที่|รูปแปลง|ข้อมูล|ราคาซื้อขาย|IRR)|ไม่ทราบความลึก|ยังไม่มีรูปตัด|ยังไม่ส่งเพราะ|ต้องการข้อมูล/;
function textAsks(k) {
  var sec = sectionOf(k); if (!hasResult(sec)) return [];
  var lines = [].concat(sec.next_steps || []).map(String).filter(function (x) { return !isHand(x) && ASK_RE.test(x); });
  [].concat(sec.visuals || []).forEach(function (v) { if (v && v.note && /ยังไม่มีรูปตัด|ไม่ทราบความลึก|ยังไม่ส่งเพราะ/.test(String(v.note))) lines.push(String(v.note)); });
  var seen = {}; return lines.filter(function (x) { var t = x.trim(); if (!t || seen[t]) return false; seen[t] = 1; return true; }).slice(0, 4);
}
function replyQ(k) { return 'คำตอบถึง ' + ownerName(k); }
/* Top's last free-text reply to this Owner, read from the case inputs the Hub keeps (q starts with the reply label) */
function lastReply(k) {
  var inputs = sc().inputs || {}, q = replyQ(k), best = null;
  Object.keys(inputs).forEach(function (key) { var x = inputs[key]; if (x && String(x.q || '').indexOf(q) === 0 && (!best || String(x.at || '') >= String(best.at || ''))) best = x; });
  return best;
}
function askCardHtml(k) {
  var formal = needItems(k), open = formal.filter(function (n) { return !n.val; }), text = textAsks(k);
  if (!open.length && !text.length) return formal.length ? needCardHtml(k) : '';
  var sec = sectionOf(k), back = String((sec && sec.returnedAt) || ''), rp = lastReply(k), name = esc(ownerName(k));
  var replied = !open.length && rp && /^\d{4}-\d\d-\d\d/.test(String(rp.at || '')) && String(rp.at) > back;
  var asks = open.map(function (n) { return n.label; }).concat(text);
  return '<div class="card ask-card' + (replied ? ' done' : '') + '" data-owner="' + esc(k) + '">' +
    '<div class="ask-h"><b>' + (replied ? 'You replied to ' + name : name + ' needs more information') + '</b>' +
    '<span class="small muted">' + (replied ? T('ส่งคำตอบแล้ว ') + esc(rp.at) + T(' รอ ') + name + T(' คำนวณใหม่') : T('ตอบแล้ว ') + name + T(' จะคำนวณใหม่ด้วยข้อมูลที่คุณให้')) + '</span></div>' +
    (replied ? '' : '<ul class="ask-l">' + asks.slice(0, 3).map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>') +
    '<button class="sq ' + (replied ? '' : 'reply ') + 'wide-sq" data-reply="' + esc(k) + '"' + (screened() ? '' : ' disabled') + '>' + (replied ? 'Reply again' : 'Reply') + '</button></div>';
}
function replySheet(k) {
  var c = S.c, formal = needItems(k), text = textAsks(k), name = esc(ownerName(k));
  var field = function (n) { return '<label class="f need-f">' + esc(n.label) + '<textarea rows="2" data-need="' + esc(n.label) + '" data-was="' + esc(n.val) + '" placeholder="Type the data or where it comes from">' + esc(n.val) + '</textarea></label>'; };
  sheet('<div class="sh-head"><h2>Reply to ' + name + '</h2><button class="sh-x" id="sh-x" type="button" aria-label="Close">\u00d7</button></div>' +
    (text.length ? '<div class="step-t">' + name + ' asked</div><ul class="ask-l">' + text.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' : '') +
    (formal.length ? '<div class="step-t">Data requested</div><div id="need-' + esc(k) + '">' + formal.map(field).join('') + '</div>' : '') +
    T('<label class="f"><span class="step-t" style="display:block;margin-left:0">Your answer</span><textarea id="rp-text" rows="4" maxlength="2000" placeholder="เช่น ความลึกแปลงราว 140 ม. หน้ากว้าง 45 ม."></textarea></label>') +
    '<div class="sheet-foot"><div id="rp-err" class="banner warn" role="alert" hidden></div><button class="sq main wide-sq" id="rp-send">Recalculate</button><button class="btn wide" style="margin-top:6px;border:0" id="sh-close">Cancel</button></div>');
  $('#sh-x').onclick = closeSheet;
  var showErr = function (t) { var e = $('#rp-err'); e.textContent = t; e.hidden = false; };
  var tx = $('#rp-text'); if (tx && !formal.length) setTimeout(function () { try { tx.focus(); } catch (e) {} }, 50);
  $('#rp-send').onclick = function () {
    var b = this, ans = $('#rp-text').value.trim(), nf = needChanges(k).length;
    if (!ans && !nf) return showErr(T('พิมพ์คำตอบก่อน แล้วกดส่ง'));
    b.disabled = true; b.textContent = 'Sending…'; $('#rp-err').hidden = true;
    var q = replyQ(k) + (text.length ? ': ' + text.join(' / ') : '');
    saveNeed(k).then(function () {
      if (!ans) return null;
      return doWork(T('คำตอบถึง ') + ownerName(k) + ' ' + c.case_id, 'stratcomChainSaveInput', { id: c.case_id, key: 'need', need: q.slice(0, 480), value: ans }).then(function (r) {
        var res = r && r.result; if (res && res.case_id) applyCase(res); else if (res && res.caseData && res.caseData.case_id) applyCase(res.caseData);
        else { var st = sc(); st.inputs = st.inputs || {}; st.inputs['need_local:reply_' + k] = { v: ans, at: '', q: q }; }
        return r;
      });
    }).then(function (r) {
      if (r && r.queued) { closeSheet(); return null; }
      return doWork(T('คำนวณใหม่ ') + ownerName(k) + ' ' + c.case_id, 'stratcomHandOff', { id: c.case_id, owners: [k] }).then(function (r2) {
        if (r2.conflict) { b.disabled = false; b.textContent = 'Recalculate'; showErr(T('เคสนี้ถูกแก้จากที่อื่น คำตอบบันทึกแล้วแต่ยังไม่ได้สั่งคำนวณใหม่ ลองปิดแล้วเปิดใหม่')); return; }
        closeSheet();
        if (r2.queued) return;
        var res = r2.result; if (res && res.case_id) applyCase(res); else if (res && res.caseData && res.caseData.case_id) applyCase(res.caseData);
        toast(T('ส่งคำตอบแล้ว ') + ownerName(k) + T(' กำลังคำนวณใหม่')); drawCase();
        API.call('adminListHandoffs', c.case_id).then(function (h) { S.hos = Array.isArray(h) ? h : ((h && h.handoffs) || []); if (S.tab === 'owners') drawCase(); }, function () {});
      });
    }).catch(function (e) { b.disabled = false; b.textContent = 'Recalculate'; showErr(T('ส่งไม่สำเร็จ: ') + ((e && e.message) || T('เกิดข้อผิดพลาด')) + T(' ลองกดส่งอีกครั้ง')); });
  };
}
function needChanges(k) {
  var box = $('#need-' + k); if (!box) return [];
  return $$('[data-need]', box).map(function (t) { return { key: t.getAttribute('data-need'), v: t.value.trim(), was: t.getAttribute('data-was') || '' }; })
    .filter(function (x) { return x.v && x.v !== x.was; });
}
function saveNeed(k, btn) {
  var c = S.c, ch = needChanges(k);
  if (!ch.length) return Promise.resolve(0);
  if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
  return ch.reduce(function (pr, x) {
    return pr.then(function () { return doWork(T('ข้อมูลเพิ่ม ') + ownerName(k) + ' ' + c.case_id, 'stratcomChainSaveInput', { id: c.case_id, key: 'need', need: x.key, value: x.v }); })
      .then(function (r) { var res = r && r.result; if (res && res.case_id) applyCase(res); else if (res && res.caseData && res.caseData.case_id) applyCase(res.caseData); else { var st = sc(); st.inputs = st.inputs || {}; st.inputs['need_local:' + x.key] = { v: x.v, at: '', q: x.key }; } });
  }, Promise.resolve()).then(function () { if (btn) btn.disabled = false; return ch.length; }, function (e) { if (btn) { btn.disabled = false; btn.textContent = 'Save'; } throw e; });
}
function wireNeedCard() {
  var c = S.c;
  $$('[data-reply]').forEach(function (b) { b.onclick = function () { replySheet(b.getAttribute('data-reply')); }; });
  $$('[data-needsave]').forEach(function (b) {
    b.onclick = function () {
      var k = b.getAttribute('data-needsave');
      if (!needChanges(k).length) return toast(T('ยังไม่มีข้อมูลใหม่ให้บันทึก'));
      saveNeed(k, b).then(function (n) { toast(T('บันทึกแล้ว ') + n + T(' ข้อ กดคำนวณใหม่เมื่อพร้อม')); drawCase(); }, fail);
    };
  });
  $$('[data-needrun]').forEach(function (b) {
    b.onclick = function () {
      var k = b.getAttribute('data-needrun'), pending = needChanges(k).length, has = needItems(k).some(function (n) { return n.val; });
      if (!pending && !has) return toast(T('ใส่ข้อมูลอย่างน้อย 1 ข้อก่อน'));
      confirmSheet(T('ให้ ') + ownerName(k) + T(' คำนวณใหม่?'), (pending ? T('ระบบจะบันทึกข้อมูลที่เพิ่งใส่ก่อน แล้ว') : '') + T('ส่งงานให้ ') + ownerName(k) + T(' ทำใหม่ด้วยข้อมูลที่คุณเพิ่ม ผลใหม่จะขึ้นที่นี่เมื่อส่งกลับ ใช้โควตาเหมือนกด Hand off'), T('คำนวณใหม่'), function () {
        saveNeed(k).then(function () {
          return act(T('คำนวณใหม่ ') + ownerName(k) + ' ' + c.case_id, 'stratcomHandOff', { id: c.case_id, owners: [k] }, T('ส่ง ') + ownerName(k) + T(' คำนวณใหม่แล้ว'));
        }).then(function () {
          API.call('adminListHandoffs', c.case_id).then(function (h) { S.hos = Array.isArray(h) ? h : ((h && h.handoffs) || []); if (S.tab === 'owners') drawCase(); }, function () {});
        }, fail);
      });
    };
  });
}

/* Owner keys from a plan, whatever shape it comes in: 'Calq', 'calq' or { owner: 'calq' } */
function ownerKeys(x) { return [].concat(x || []).map(function (o) { return String(typeof o === 'string' ? o : (o && (o.owner || o.key || o.p || o.name)) || '').toLowerCase(); }).filter(Boolean); }
/* The Hand off pop-up: opens at once, fills in when the plan comes back, stays open while sending and closes itself once the Hub has taken the Hand off. */
function hoHead() { return '<div class="sh-head"><h2>Hand off</h2><button class="sh-x" id="sh-x" type="button" aria-label="Close">×</button></div>'; }
function hoBindX() { var x = $('#sh-x'); if (x) x.onclick = closeSheet; }
function handoffPlan(btn, only) {
  var c = S.c; btn.disabled = true; btn.textContent = 'Planning…';
  sheet(hoHead() + '<div class="sh-load" id="hp-wait" role="status"><i class="spin" aria-hidden="true"></i>Choosing Owners for ' + esc(c.case_id) + '…</div>'); hoBindX();
  var open = function (p, err) {
    btn.disabled = false; btn.textContent = 'Hand off';
    if (!$('#hp-wait') || S.c !== c) return;
    p = (p && (p.plan || p)) || {};
    var ch = p.chain || {}, pick = ownerKeys(p.owners || ch.owners), ready = ownerKeys(p.ready), wake = ownerKeys(p.wake);
    var reasons = p.reasons || ch.reasons || {}, skipped = p.skipped || ch.skipped || {};
    var all = ownerKeys(p.all); OWNERS.forEach(function (o) { if (all.indexOf(o[0]) < 0) all.push(o[0]); });
    var why = function (k) { var r = reasons[k] || reasons[ownerName(k)] || skipped[k] || ''; return typeof r === 'string' ? T(r) : JSON.stringify(r); };
    var dep = p.deps || ch.deps || {};
    var busy = function (k) { return /running|requested|working/.test(String(stateText((ch.state || chainOf().state || {})[k]) || chainState(k))); };
    var isOn = function (k) { return only ? k === only : pick.indexOf(k) >= 0 && !hasResult(sectionOf(k)) && !busy(k); };
    var line = function (k) {
      if (hasResult(sectionOf(k))) return '<small><span class="got">Returned</span> · tick to run again</small>';
      if (busy(k)) return T('<small>กำลังทำอยู่ ติ๊กเมื่อต้องการสั่งใหม่</small>');
      var d = [].concat(dep[k] || []).filter(function (x) { return !hasResult(sectionOf(String(x).toLowerCase())); });
      if (d.length) return T('<small>เริ่มหลัง ') + esc(d.map(ownerName).join(', ')) + T(' ส่งผล</small>');
      if (pick.indexOf(k) >= 0 || ready.indexOf(k) >= 0) return T('<small class="ok">เริ่มได้ทันที</small>');
      return T('<small>ระบบไม่ได้แนะนำสำหรับโจทย์นี้</small>');
    };
    sheet(hoHead() + (err ? T('<div class="banner warn">ระบบวางแผนให้ไม่ได้ (') + esc(err) + T(') เลือก Owner เองได้เลย</div>') : '') +
      '<div class="row between step-h"><div class="step-t">1 Choose Owners</div><button class="linkbtn" id="hp-all">Select all</button></div>' +
      '<div class="pick-list">' + all.map(function (k) { var d = OWNERS.filter(function (o) { return o[0] === k; })[0], w = why(k);
        return '<label class="pick2"><input type="checkbox" data-hp="' + esc(k) + '"' + (isOn(k) ? ' checked' : '') + '><span class="box" aria-hidden="true"></span><span class="txt"><b>' + odot(k) + esc(ownerName(k)) + '</b> <small>' + esc(d ? d[2] : '') + '</small>' +
          line(k) + (w ? '<small class="why">' + esc(w) + '</small>' : '') + '</span></label>'; }).join('') + '</div>' +
      T('<div class="step-t">2 Attach files (optional)</div><p class="small muted">รูปหน้างาน โฉนด ผังเมือง ไฟล์ละไม่เกิน 10 MB</p>') +
      '<label class="sq file-btn">+ Attach files<input type="file" id="hp-files" multiple hidden></label><div id="hp-list" class="small"></div>' +
      '<div class="sheet-foot"><div id="hp-err" class="banner warn" role="alert" hidden></div><button class="sq main wide-sq" id="hp-send">Send Hand off</button><button class="btn wide" style="margin-top:6px;border:0" id="sh-close">Cancel</button></div>');
    hoBindX();
    var count = function () { var n = $$('[data-hp]:checked').length, b = $('#hp-send'); b.textContent = n ? 'Send to ' + n + (n === 1 ? ' Owner' : ' Owners') : 'Choose an Owner first'; b.disabled = !n; $('#hp-all').textContent = n === $$('[data-hp]').length ? 'Clear all' : 'Select all'; };
    $$('[data-hp]').forEach(function (x) { x.onchange = count; }); count();
    $('#hp-all').onclick = function () { var all1 = $$('[data-hp]:checked').length === $$('[data-hp]').length; $$('[data-hp]').forEach(function (x) { x.checked = !all1; }); count(); };
    var files = [];
    $('#hp-files').onchange = function () {
      Array.prototype.forEach.call(this.files, function (f) { if (f.size > 10 * 1024 * 1024) toast(f.name + T(' ใหญ่เกิน 10 MB')); else files.push(f); });
      this.value = '';
      $('#hp-list').innerHTML = files.map(function (f, i) { return '<div class="file-i"><span>' + esc(f.name) + '</span><button class="linkbtn" data-rmf="' + i + '">Remove</button></div>'; }).join('');
      $$('[data-rmf]').forEach(function (b) { b.onclick = function () { files.splice(Number(b.getAttribute('data-rmf')), 1); $('#hp-files').onchange.call({ files: [], value: '' }); }; });
    };
    var showErr = function (t) { var e = $('#hp-err'); if (!e) return toast(t); e.textContent = t; e.hidden = false; };
    $('#sheet').onkeydown = function (e) { var sb = $('#hp-send'); if (e.key === 'Enter' && sb && !/TEXTAREA|BUTTON/.test(e.target.tagName) && !sb.disabled) { e.preventDefault(); sb.click(); } };
    $('#hp-send').onclick = function () {
      var ks = $$('[data-hp]:checked').map(function (x) { return x.getAttribute('data-hp'); });
      if (!ks.length) return toast(T('เลือก Owner ก่อน'));
      var b = this; b.disabled = true; $('#hp-err').hidden = true;
      var label = function () { return files.length ? T('อัปโหลด ') + files.length + T(' ไฟล์และส่ง Hand off ให้ ') + ks.length + T(' Owner แล้ว') : T('ส่ง Hand off ให้ ') + ks.length + T(' Owner แล้ว'); };
      var upload = files.reduce(function (pr, f, i) {
        return pr.then(function () {
          b.textContent = 'Uploading ' + (i + 1) + '/' + files.length + '…';
          return new Promise(function (res, rej) { var rd = new FileReader(); rd.onload = function () { res(String(rd.result).split(',')[1]); }; rd.onerror = rej; rd.readAsDataURL(f); })
            .then(function (data) { return API.call('adminUploadFile', { id: c.case_id, kind: 'work', file: { name: f.name, type: f.type, data: data } }); });
        });
      }, Promise.resolve());
      upload.then(function () {
        b.textContent = 'Sending…';
        return doWork('Hand off ' + c.case_id, 'stratcomHandOff', { id: c.case_id, owners: ks }).then(function (r) {
          if (r.conflict) { b.disabled = false; count(); showErr(T('เคสนี้ถูกแก้จากที่อื่น ยังไม่ได้ส่ง Hand off ลองปิดแล้วเปิดใหม่')); return; }
          closeSheet();
          if (r.queued) return;
          var res = r.result;
          if (res && res.case_id) applyCase(res); else if (res && res.caseData && res.caseData.case_id) applyCase(res.caseData);
          toast(label()); drawCase();
          API.call('adminListHandoffs', c.case_id).then(function (h) { S.hos = Array.isArray(h) ? h : ((h && h.handoffs) || []); if (S.tab === 'owners') drawCase(); }, function () {});
        }, function (e) { b.disabled = false; count(); showErr(T('ส่งไม่สำเร็จ: ') + ((e && e.message) || T('เกิดข้อผิดพลาด')) + T(' ยังไม่ได้ส่ง ลองกดส่งอีกครั้ง')); });
      }, function () { b.disabled = false; count(); showErr(T('อัปโหลดไฟล์ไม่สำเร็จ ยังไม่ได้ส่ง Hand off ลองกดส่งอีกครั้ง')); });
    };
  };
  API.call('stratcomChainPlan', { id: c.case_id }).then(function (p) { open(p); }, function (e) { open({}, (e && e.message) || T('เกิดข้อผิดพลาด')); });
}

/* ---------- Owner: result, Owner Desk (accept, revise, instruct, ack) and the owner's DE ---------- */
function tabOwners() {
  var k = S.sel, s = sectionOf(k);
  var tabs = '<div class="tabs owners" role="tablist">' + OWNERS.map(function (o) { var mk = ownerMark(o[0]); return '<button role="tab" data-sel="' + o[0] + '" class="' + (o[0] === k ? 'on' : '') + '"><span class="on-name">' + odot(o[0]) + o[1] + '</span>' + (mk ? '<small' + (/Returned|Confirmed/.test(mk) ? ' class="got"' : '') + '>' + mk + '</small>' : '') + '</button>'; }).join('') + '</div>';
  var body, after = '';   // iPad and Mac: the result at the left; your message to the Owner, the ticks and the tools beside it
  if (!hasResult(s)) {
    var st0 = chainState(k);
    body = '<div class="empty"><b>' + esc(ownerName(k)) + T(' ยังไม่มีผล</b><p class="small muted">') + (st0 ? T('สถานะตอนนี้: ') + esc(chainLabel(st0)) + T(' ผลจะขึ้นที่นี่เมื่อ ') + esc(ownerName(k)) + T(' ส่งกลับ') : T('ยังไม่ได้ส่งงานให้ ') + esc(ownerName(k)) + T(' ในเคสนี้')) + '</p>' +
      (st0 ? '' : '<button class="sq main wide-sq" id="ho-one"' + (screened() ? '' : ' disabled') + '>Hand off to ' + esc(ownerName(k)) + '</button>') + '</div>';
  } else {
    body = ownerResultHtml(s, k);
    after = ownerMsgHtml(k) +
      '<div class="row" style="margin-top:8px"><label class="check"><input type="checkbox" id="rv"' + (s.reviewed ? ' checked' : '') + T('> ตรวจแล้ว</label><label class="check"><input type="checkbox" id="inc"') + (s.include !== false ? ' checked' : '') + T('> ใส่ในรายงาน</label></div>') +
      '<button class="sq wide-sq" style="margin-top:10px" id="save-one"' + (S.dirty ? '' : ' hidden') + '>Save</button>';
  }
  var extra = k === 'calq' ? '<details class="info-box" id="ox"><summary>Calq inputs (HABU + feasibility)</summary><div id="ox-in"></div></details>'
            : k === 'valiq' ? '<details class="info-box" id="ox"><summary>Valiq A2: comparables</summary><div id="ox-in"></div></details>' : '';
  var chain = ownerChainHtml(k), tools =
    '<details class="info-box" id="otools"><summary>' + esc(ownerName(k)) + T(' tools<span class="ib-meta">Owner Desk · DE</span></summary><div><div id="desk"><p class="muted small">กำลังโหลด Owner Desk…</p></div>') + deHtml(k) + '</div></details>';
  tabBox().innerHTML = LG ? tabs + '<div class="ow"><div class="ow-t">' + chain + '</div><div class="ow-a"><div class="card">' + body + '</div>' + extra + '</div><div class="ow-b">' + (after ? '<div class="card">' + after + '</div>' : '') + tools + '</div></div>'
    : tabs + chain + '<div class="card">' + body + after + '</div>' + extra + tools;
  if ($('#ho-one')) $('#ho-one').onclick = function () { handoffPlan($('#handoff') || this, k); };
  wireChainButtons(); if (hasResult(s)) wireOwnerTabs(k);
  if ($('#ox')) $('#ox').ontoggle = function () { if (this.open && !$('#ox-in').innerHTML) renderInto($('#ox-in'), k === 'calq' ? tabCalq : tabA2); };
  $$('[data-sel]').forEach(function (b) { b.onclick = function () { S.sel = b.getAttribute('data-sel'); tabOwners(); }; });
  if (s && $('#rv')) {
    var showSave = function () { var b = $('#save-one'); if (b) b.hidden = false; };
    $('#rv').onchange = function () { s.reviewed = this.checked; saveDraftLocal(); showSave(); };
    $('#inc').onchange = function () { s.include = this.checked; saveDraftLocal(); showSave(); };
    $('#save-one').onclick = function () { saveAnswer(); };
  }
  wireOwnerMsg(k);
  wireDE(k);
  if (S.desk && S.desk.caseId === S.c.case_id) drawDesk(k);
  else API.call('stratcomOwnerGetCaseDesk', S.c.case_id).then(function (d) { S.desk = d; if (S.tab === 'owners' && S.sel === k) drawDesk(k); }, function (e) { var el = $('#desk'); if (el) el.innerHTML = '<p class="bad small">' + esc(e.message || T('โหลด Owner Desk ไม่ได้')) + '</p>'; });
}
/* Your judgement on one Owner's result. Once it is in the system it shows like a sent message, with your
   photo and name, and Edit and Delete. Edit and Delete save straight to the case (stratcomSaveDecision). */
var EXPERT = { name: 'เอกราช ตั้งสุขเกษมสันติ์', photo: 'icons/expert.jpg' };
function savedSec(k) { return ((S.c && S.c.answer && S.c.answer.sections) || []).filter(function (x) { return secKey(x) === k; })[0] || {}; }
function judgeTime(v) {
  var d = v ? new Date(v) : null; if (!d || isNaN(d)) return '';
  var p = function (n) { return ('0' + n).slice(-2); };
  return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
/* Messages to one Owner (Top, 25 Dec): extra data or an instruction for that Owner, saved to the case inputs the
   Owner reads, with Recalculate to run it again. They are a conversation with the Owner and stay out of the
   report and the PDF. Each message gets its own label with the time, so earlier ones are kept. */
function msgQ(k) { return 'ข้อความถึง ' + ownerName(k); }
function ownerMsgs(k) {
  var inputs = sc().inputs || {}, a = msgQ(k), b = replyQ(k);
  return Object.keys(inputs).map(function (key) { return inputs[key]; }).filter(function (x) { var q = String((x && x.q) || ''); return x && (q.indexOf(a) === 0 || q.indexOf(b) === 0) && inputVal(x); })
    .sort(function (x, y) { return String(x.at || '') < String(y.at || '') ? -1 : String(x.at || '') > String(y.at || '') ? 1 : 0; });
}
function ownerMsgHtml(k) {
  var name = esc(ownerName(k)), list = ownerMsgs(k).slice(-5), key = S.c.case_id + ':' + k;
  return '<h2><label for="om-text">Message to ' + name + T('</label></h2><p class="small muted">ส่งข้อมูลเพิ่มหรือขอให้ ') + name + T(' คิดใหม่ ข้อความนี้ไม่ออกไปในรายงาน</p>') +
    (list.length ? '<div class="om-list">' + list.map(function (m) {
      return '<div class="om-i"><div class="om-meta">' + esc(m.at ? m.at : T('ยังไม่ซิงค์')) + '</div><div class="om-t">' + esc(inputVal(m)) + '</div></div>'; }).join('') + '</div>' : '') +
    T('<textarea id="om-text" rows="3" maxlength="2000" placeholder="เช่น ความลึกแปลง 140 ม. ให้คิดใหม่แบบอาคารเดียว">') + esc((S.omDraft || {})[key] || '') + '</textarea>' +
    '<div id="om-err" class="banner warn" role="alert" hidden></div>' +
    '<div class="row om-act"><button class="btn grow" id="om-save">Send only</button><button class="btn primary grow" id="om-run"' + (screened() ? '' : ' disabled') + '>Recalculate</button></div>';
}
function wireOwnerMsg(k) {
  var t = $('#om-text'); if (!t) return;
  var key = S.c.case_id + ':' + k; S.omDraft = S.omDraft || {};
  t.oninput = function () { S.omDraft[key] = this.value; };
  var go = function (run, b) {
    var c = S.c, txt = t.value.trim(), err = $('#om-err'), label = b.textContent;
    err.hidden = true;
    if (!txt) { err.textContent = T('พิมพ์ข้อความก่อน แล้วกดส่ง'); err.hidden = false; t.focus(); return; }
    var reset = function (m) { b.disabled = false; b.textContent = label; if (m) { err.textContent = m; err.hidden = false; } };
    b.disabled = true; b.textContent = 'Sending…';
    var q = msgQ(k) + ' · ' + new Date().toISOString().slice(0, 16).replace('T', ' ');
    doWork(msgQ(k) + ' ' + c.case_id, 'stratcomChainSaveInput', { id: c.case_id, key: 'need', need: q, value: txt }).then(function (r) {
      var res = r && r.result; if (res && res.case_id) applyCase(res); else if (res && res.caseData && res.caseData.case_id) applyCase(res.caseData);
      else { var st = sc(); st.inputs = st.inputs || {}; st.inputs['need_local:' + q] = { v: txt, at: '', q: q }; }
      delete S.omDraft[key];
      if (r && r.queued) { toast(T('ออฟไลน์อยู่ เก็บข้อความไว้ส่งเมื่อออนไลน์')); drawCase(); return null; }
      if (!run) { toast(T('ส่งข้อความถึง ') + ownerName(k) + T(' แล้ว ใช้ในรอบคำนวณถัดไป')); drawCase(); return null; }
      return doWork(T('คำนวณใหม่ ') + ownerName(k) + ' ' + c.case_id, 'stratcomHandOff', { id: c.case_id, owners: [k] }).then(function (r2) {
        if (r2.conflict) { drawCase(); toast(T('บันทึกข้อความแล้ว แต่เคสถูกแก้จากที่อื่น ยังไม่ได้สั่งคำนวณใหม่')); return; }
        if (r2.queued) { drawCase(); return; }
        var res2 = r2.result; if (res2 && res2.case_id) applyCase(res2); else if (res2 && res2.caseData && res2.caseData.case_id) applyCase(res2.caseData);
        toast(T('ส่งแล้ว ') + ownerName(k) + T(' กำลังคำนวณใหม่')); drawCase();
        API.call('adminListHandoffs', c.case_id).then(function (h) { S.hos = Array.isArray(h) ? h : ((h && h.handoffs) || []); if (S.tab === 'owners') drawCase(); }, function () {});
      });
    }).catch(function (e) { reset(T('ส่งไม่สำเร็จ: ') + ((e && e.message) || T('เกิดข้อผิดพลาด')) + T(' ลองอีกครั้ง')); });
  };
  $('#om-save').onclick = function () { go(false, this); };
  $('#om-run').onclick = function () { go(true, this); };
}
/* Your Judgement on the whole case, on the Executive summary page only. Once saved it shows like a sent message,
   with your photo and name, and Edit and Delete. It goes into the report as the adviser's judgement. */
function ojText(a) { return [].concat((a && a.judgement) || []).map(String).filter(function (x) { return x.trim(); }).join('\n'); }
function ojSaved() { var t = ojText(S.a).trim(); return !!t && t === ojText(S.c && S.c.answer).trim(); }
function ojComposing() { return S.ojEdit === S.c.case_id || !ojText(S.a).trim(); }
function ojHtml() {
  var head = T('<h2><label for="oj-text">Judgement ของคุณ</label></h2>');
  if (ojComposing()) {
    var editing = !!ojText(S.c && S.c.answer).trim();
    return head + '<p class="small muted">' + (caseIsKF(S.c) ? T('ความเห็นและการตัดสินของคุณต่อทั้งงาน อยู่ใน PDF โดยไม่มีรูปและชื่อของคุณ') : T('ความเห็นและการตัดสินของคุณต่อทั้งเคส ออกไปในรายงานพร้อมรูปและชื่อของคุณ')) + T('</p><div class="jmsg-compose"><textarea id="oj-text" rows="5" placeholder="เห็นด้วยกับข้อสรุปไหม เงื่อนไขที่ต้องมี และสิ่งที่ต้องตรวจต่อ">') + esc(ojText(S.a)) + '</textarea>' +
      '<div class="row" style="margin-top:8px">' + (editing ? '<button class="btn grow" id="oj-cancel">Cancel</button>' : '') +
      '<button class="btn primary grow" id="oj-send">' + (editing ? 'Save changes' : 'Send') + '</button></div></div>';
  }
  var saved = ojSaved(), at = judgeTime(S.a.judgementAt);
  return head + T('<div class="jmsg" role="group" aria-label="Judgement ของ ') + esc(EXPERT.name) + '">' +
    '<div class="jmsg-text">' + esc(ojText(S.a)) + '</div>' +
    '<div class="jmsg-foot"><div class="jmsg-who"><img class="jmsg-ph" src="' + EXPERT.photo + '" alt="" width="36" height="36"><div class="jmsg-id"><b>' + esc(EXPERT.name) + '</b>' +
      '<small>' + (saved ? 'Sent' + (at ? ' · ' + esc(at) : '') : 'Not sent yet') + '</small></div></div>' +
      '<div class="jmsg-act"><button class="jlink" id="oj-edit">Edit</button><button class="jlink danger" id="oj-del">Delete</button></div></div>' +
    (saved ? '' : '<button class="btn primary wide" id="oj-send">Send</button>') + '</div>';
}
/* Judgement in English and Chinese (Top 2026-12-26): a report in another language carries Top's Judgement only once he has
   checked its translation. The server drafts it by machine on an export or on Translate (answer.judgementTr[lang]);
   it holds for the Thai text it was checked against. */
var TR_LANGS = { en: 'English', zh: '中文' };
function jEnTh(a) { return [].concat((a && a.judgement) || []).map(function (x) { return String(x).trim(); }).filter(Boolean).join('\n'); }
function jTr(a, l) { return (a && a.judgementTr && a.judgementTr[l]) || null; }
function jTrState(a, l) { var th = jEnTh(a), t = jTr(a, l); if (!th) return ''; if (!t || !t.text) return 'none'; if (String(t['for'] || '') !== th) return 'stale'; return t.ok ? 'ok' : 'draft'; }
function jTrLangs(c) { var a = (c && c.answer) || {}; if (!jEnTh(a)) return []; return Object.keys(TR_LANGS).filter(function (l) { return c.report_lang === l || !!jTr(a, l); }); }
function ojEnHtml() {
  var c = S.c, a = (c && c.answer) || {};
  if (!ojSaved()) return '';
  return jTrLangs(c).map(function (l) {
    var st = jTrState(a, l), t = jTr(a, l) || {}, name = TR_LANGS[l], at = t.at ? ' · ' + esc(t.at) : '';
    var note = { none: T('ยังไม่ได้แปล รายงานภาษา') + (l === 'zh' ? T('จีน') : T('อังกฤษ')) + T('จะใช้คำแปลที่คุณตรวจแล้วเท่านั้น'), draft: T('แปลด้วยเครื่อง รอคุณตรวจก่อนถึงลูกค้า แก้คำได้ในกล่องนี้'), stale: T('Judgement ภาษาไทยเปลี่ยนหลังแปล กด Translate again หรือแก้ให้ตรงแล้วกด Checked'), ok: T('ตรวจแล้ว') + at + T(' ใช้ในรายงานภาษา') + (l === 'zh' ? T('จีน') : T('อังกฤษ')) }[st];
    return '<h2><label for="oj-tr-' + l + '">Judgement in ' + name + '</label></h2>' + (st === 'ok' ? '<p class="small muted">' + note + '</p>' : '<div class="banner warn small" style="margin-bottom:8px">' + note + '</div>') +
      (st === 'none' ? '<button class="btn wide" data-trgo="' + l + '">Translate</button>' :
        '<textarea id="oj-tr-' + l + '" rows="5" lang="' + (l === 'zh' ? 'zh-Hans' : 'en') + '">' + esc(t.text || '') + '</textarea>' +
        '<div class="row" style="margin-top:8px"><button class="btn grow" data-trgo="' + l + '">Translate again</button><button class="btn primary grow" data-trok="' + l + '">' + (st === 'ok' ? 'Save changes' : 'Checked') + '</button></div>');
  }).join('');
}
function wireOJEn() {
  var c = S.c, id = c && c.case_id, done = function (r, msg) { if (r && r.ok === false) return toast(r.error || T('ทำไม่สำเร็จ')); if (r && r.caseData && r.caseData.case_id) applyCase(r.caseData); toast(msg); judgeAgain(); };
  $$('[data-trgo]').forEach(function (b) { b.onclick = function () {
    var l = b.getAttribute('data-trgo'), label = b.textContent; b.disabled = true; b.textContent = 'Translating…';
    API.call('stratcomJudgeTrDraft', { id: id, lang: l }).then(function (r) { done(r, T('แปลแล้ว ตรวจคำก่อนกด Checked')); }, function (e) { b.disabled = false; b.textContent = label; fail(e); });
  }; });
  $$('[data-trok]').forEach(function (b) { b.onclick = function () {
    var l = b.getAttribute('data-trok'), t = String(($('#oj-tr-' + l) || {}).value || '').trim();
    if (!t) return toast(T('ใส่คำแปลก่อน'));
    b.disabled = true;
    API.call('stratcomSaveJudgeTr', { id: id, lang: l, text: t, forTh: jEnTh(c.answer) }).then(function (r) { done(r, T('บันทึก Judgement ') + TR_LANGS[l] + T(' แล้ว')); }, function (e) { b.disabled = false; fail(e); });
  }; });
}
function ojSet(v) { S.a.judgement = String(v || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
function ojSend(keepEmpty) {
  if (!keepEmpty && !ojText(S.a).trim()) return toast(T('พิมพ์ Judgement ก่อน'));
  if (ojText(S.a).trim() && !ojSaved()) S.a.judgementAt = new Date().toISOString();
  S.ojEdit = null; clearTimeout(saveDraftLocal.t);   // a draft timer firing after the save would bring the old text back
  return saveAnswer();
}
function wireOJ() {
  var t = $('#oj-text');
  if (t) t.oninput = function () { ojSet(this.value); S.ojEdit = S.c.case_id; saveDraftLocal(); };
  if ($('#oj-send')) $('#oj-send').onclick = function () { if (t) ojSet(t.value); ojSend(); };
  if ($('#oj-cancel')) $('#oj-cancel').onclick = function () { var o = (S.c && S.c.answer) || {}; S.a.judgement = clone(o.judgement || []); S.a.judgementAt = o.judgementAt || ''; S.ojEdit = null;
    if (decisionPrint(S.a) === S.base) { clearTimeout(saveDraftLocal.t); DB.del('draft:' + S.c.case_id); S.dirty = false; } else saveDraftLocal();
    judgeAgain(); };
  if ($('#oj-edit')) $('#oj-edit').onclick = function () { S.ojEdit = S.c.case_id; judgeAgain(); var x = $('#oj-text'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } };
  if ($('#oj-del')) $('#oj-del').onclick = function () {
    confirmSheet(T('ลบ Judgement ของคุณ?'), T('ข้อความนี้จะถูกลบออกจากเคสและไม่ไปอยู่ในรายงาน'), 'Delete', function () { S.a.judgement = []; S.a.judgementAt = ''; ojSend(true); });
  };
}
/* The Owners' key conclusions in one place, the points only the summary can settle, and a draft built from them */
function digestSecs() { return OWNERS.map(function (o) { return { k: o[0], s: sectionOf(o[0]) }; }).filter(function (x) { return hasResult(x.s) && x.s.include !== false && !x.s.hide; }); }
function verdictShort(v) { return String(v || '').split('·')[0].trim(); }
function digestHtml() {
  var secs = digestSecs();
  if (!secs.length) return T('<div class="empty"><b>ยังไม่มีผลจาก Owner</b><p class="small muted">กด Hand off แล้วสรุปของแต่ละ Owner จะมารวมที่นี่</p></div>');
  return '<div class="dg-list">' + secs.map(function (x) {
    var s = x.s, v = verdictShort(s.verdict), figs = [].concat(s.figures || []).filter(function (f) { return f && !f.off && f.show !== false && (f.k || f.v); }).slice(0, 3);
    return '<button class="dg" data-dg="' + x.k + '"><div class="dg-h"><b class="dg-n">' + esc(ownerName(x.k)) + '</b><span class="dg-more">Open ›</span></div>' + (v ? '<div class="dg-v">' + mdInline(esc(v)) + '</div>' : '') +
      (ownerQ(s) ? '<div class="dg-q">' + mdInline(esc(ownerQ(s))) + '</div>' : '') +
      (s.headline || s.hc ? '<div class="dg-hl">' + mdInline(esc(s.headline || s.hc)) + '</div>' : '') +
      (figs.length ? '<div class="dg-f">' + figs.map(function (f) { return '<div><span>' + mdInline(esc(f.k || '')) + '</span><b>' + mdInline(esc(f.v !== undefined ? f.v : '')) + '</b></div>'; }).join('') + '</div>' : '') +
      '</button>';
  }).join('') + '</div>';
}
function decideItems() {
  var out = [];
  digestSecs().forEach(function (x) {
    [].concat(x.s.next_steps || []).forEach(function (l) { if (!isHand(l)) return; var m = String(l).match(HAND_RE); if (m && /สรุปผลรวม|summary/i.test(m[1] || '')) out.push({ k: x.k, t: String(l).replace(HAND_RE, '').trim() }); });
    [].concat(x.s.red_flags || []).forEach(function (l) { if (/ตัวเลขขัดกับ/.test(String(l))) out.push({ k: x.k, t: String(l).trim() }); });
  });
  return out;
}
function decideHtml(items) {
  if (!items.length) return '';
  return T('<h2>ประเด็นที่ต้องตัดสิน <span class="muted small">(') + items.length + ')</span></h2><div class="card dc">' + items.map(function (i) {
    return '<div class="dc-i"><b class="dc-n">' + esc(ownerName(i.k)) + '</b><span>' + mdInline(esc(i.t)) + '</span></div>'; }).join('') + '</div>';
}
function draftLines() {
  var lines = digestSecs().map(function (x) { var v = verdictShort(x.s.verdict), h = String(x.s.headline || x.s.hc || '').replace(/\s+/g, ' ').trim(); return h || v ? '- ' + ownerName(x.k) + ': ' + (v ? v + ' · ' : '') + h : ''; }).filter(Boolean);
  var d = decideItems();
  if (d.length) lines.push('ต้องตัดสิน: ' + d.map(function (i) { return ownerName(i.k) + ' ' + i.t; }).join(' / '));
  return lines;
}
/* Exec drafts itself: once every Owner in the chain has returned, the Owner lines of the Executive summary are written
   (and rewritten after a recalculation). Lines Top writes himself, his verdict and his Judgement are never touched.
   Owner lines are the ones that start "- <Owner>:" or "ต้องตัดสิน:". */
var AUTO_RE = new RegExp('^\\s*(-\\s*(' + OWNERS.map(function (o) { return o[1]; }).join('|') + ')\\s*:|ต้องตัดสิน\\s*:)');
function isAutoLine(l) { return AUTO_RE.test(String(l)); }
/* Owner names are internal (Top 2026-12-25): written analysis reads with each Owner's function name.
   The summary is stored with the Owner names, because those are how the drafted lines are found here and on the server;
   only the drafted lines are shown with function names, and turned back when saved. Lines Top typed are left as he typed them. */
var ROLE = { nitiq: 'ผลวิเคราะห์ทางกฎหมาย', calq: 'ผลคำนวณการพัฒนาอาคารสูงสุด', rooq: 'ผลวิเคราะห์กลยุทธ์ตลาดและคู่แข่ง', valiq: 'ผลวิเคราะห์ราคากลางเชิงชี้นำ', finq: 'ผลวิเคราะห์ด้านการเงิน', stratcom: 'ทีมที่ปรึกษา' };
var ROLE_NAMES = OWNERS.map(function (o) { return ROLE[o[0]]; }).concat([ROLE.stratcom]);
function roleText(t) { return String(t || '').replace(/\b(Nitiq|Calq|Rooq|Valiq|Valq|Finq|Stratcom)\b/gi, function (m) { var k = m.toLowerCase(); return ROLE[k === 'valq' ? 'valiq' : k] || m; }); }
function unRoleText(t) { return String(t || '').replace(new RegExp(ROLE_NAMES.join('|'), 'g'), function (m) { var k = Object.keys(ROLE).filter(function (x) { return ROLE[x] === m; })[0]; return k === 'stratcom' ? 'Stratcom' : ownerName(k); }); }
var ROLE_AUTO_RE = new RegExp('^\\s*(-\\s*(' + OWNERS.map(function (o) { return ROLE[o[0]]; }).join('|') + ')\\s*:|ต้องตัดสิน\\s*:)');
function execShow(t) { return String(t || '').split('\n').map(function (l) { return isAutoLine(l) ? roleText(l) : l; }).join('\n'); }
function execStore(t) { return String(t || '').split('\n').map(function (l) { return ROLE_AUTO_RE.test(l) ? unRoleText(l) : l; }).join('\n'); }
function chainDone() {
  var ch = chainOf(), ks = [].concat(ch.owners || []).map(function (k) { return String(k).toLowerCase(); });
  if (!ks.length) return false;
  return ks.every(function (k) {
    var st = chainState(k).toLowerCase();
    if (/running|requested|working|waiting|queued|pending|blocked|need_data|submitted|revise/.test(st)) return false;
    return hasResult(sectionOf(k)) || /skipped|stopped/.test(st);
  });
}
function mergeAuto(text, next) {
  var lines = String(text || '').split('\n'), out = [], placed = false;
  lines.forEach(function (l) { if (isAutoLine(l)) { if (!placed) { out = out.concat(next); placed = true; } } else out.push(l); });
  if (!placed) out = next.concat(out.join('\n').trim() ? [''].concat(out) : []);
  return out.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\s+|\s+$/g, '');
}
function setExecText(v) {
  var a = S.a, mirror = JSON.stringify(summaryLines(a.bottomLine)), ex = JSON.stringify((a.exec || []).filter(function (x) { return String(x).trim(); }));
  if (ex === '[]' || ex === mirror) a.exec = summaryLines(v);   // keep a separate executive summary from the Hub as it is
  a.bottomLine = v;
}
function autoExec() {
  if (!S.c || !S.a || S.a.approved || !chainDone()) return;
  var next = draftLines(); if (!next.length) return;
  var cur = String(S.a.bottomLine || ''), merged = mergeAuto(cur, next);
  if (merged === cur.replace(/^\s+|\s+$/g, '')) return;
  var first = !cur.split('\n').some(isAutoLine);
  setExecText(merged);
  if (S.tab === 'report' && S.rep !== 'pdf') judgeAgain();
  if (S.dirty) { saveDraftLocal(); return toast((first ? 'Executive summary drafted' : 'Executive summary: Owner lines updated') + ' · tap Save'); }
  var id = S.c.case_id;
  doWork('Executive summary ' + id, 'stratcomSaveDecision', { id: id, casePatch: {} }, { base: S.base, mine: cleanAnswer(S.a), force: false }).then(function (r) {
    if (!r || r.queued) return;
    if (r.conflict) { saveDraftLocal(); return; }
    if (r.result && r.result.case_id && S.c && S.c.case_id === id) { applyCase(r.result); drawCase(); }
    toast(first ? 'Executive summary drafted from the Owners' : 'Executive summary: Owner lines updated');
  }, function () { saveDraftLocal(); });
}
function drawDesk(k) {
  var el = $('#desk'); if (!el) return;
  var d = S.desk || {}, o = (d.owners || []).filter(function (x) { return x.owner === k; })[0] || {}, l = o.latest, cid = S.c.case_id;
  var cmds = (d.commands || []).filter(function (x) { return x.owner === k; });
  el.innerHTML = T('<div class="small muted" style="margin:6px 0">Owner Desk: งานที่ Owner ส่งเข้ามาให้ตรวจ รับผล ขอแก้ หรือส่งคำสั่ง</div><div class="card">') +
    '<div class="row between"><b>' + esc(ownerName(k)) + '</b><span class="badge">' + esc(o.chip_status ? chainLabel(o.chip_status) : T('ยังไม่ส่งงาน')) + '</span></div>' +
    (l ? T('<div class="small muted" style="margin-top:6px">ฉบับที่ ') + esc(l.version) + T(' · ส่ง ') + esc(l.submitted_at) + (l.confidence ? T(' · ความเชื่อมั่น ') + esc(l.confidence) : '') + ' · ' + esc(chainLabel(l.status)) + '</div>' +
      (l.judgement ? '<div style="margin-top:6px"><b>' + esc(l.judgement) + '</b></div>' : '') + (l.detail_summary ? md(l.detail_summary) : '') +
      (l.top_note ? T('<div class="small">หมายเหตุของคุณ: ') + esc(l.top_note) + '</div>' : '') +
      T('<details class="full"><summary>งานที่ส่งเข้า Desk ฉบับเต็ม</summary>') + fullHtml(l) + '</details>' + (l.detail_url ? '<p class="small"><a href="' + esc(safeUrl(l.detail_url)) + T('" target="_blank" rel="noopener">เปิดรายละเอียด</a></p>') : '') +
      '<div class="row" style="margin-top:8px"><button class="btn primary" data-accept="' + esc(l.submission_id) + '">Accept result</button><button class="btn" data-revise="' + esc(l.submission_id) + '">Request revision</button></div>'
      : T('<p class="small muted">ยังไม่มีงานที่ส่งเข้า Desk</p>')) +
    '<button class="btn wide" style="margin-top:8px" id="ds-instr">Instruct ' + esc(ownerName(k)) + '</button></div>' +
    (cmds.length ? T('<h2>คำสั่งที่ส่งแล้ว</h2>') + cmds.map(function (m) { return '<div class="card"><div class="small muted">' + esc(m.sent_at) + ' · ' + esc(m.type) + ' · ' + esc(m.ack_status || T('รอรับทราบ')) + '</div>' + md(m.message) + (m.ack_note ? '<div class="small">' + esc(m.ack_note) + '</div>' : '') + (/ack|done/.test(m.ack_status || '') ? '' : '<button class="btn" style="margin-top:6px" data-ack="' + esc(m.command_id) + '">Mark as seen</button>') + '</div>'; }).join('') : '');
  $$('[data-accept]').forEach(function (b) { b.onclick = function () { textSheet(T('รับผล ') + ownerName(k), T('หมายเหตุ (ไม่ใส่ก็ได้)'), '', 'Accept', function (t) { act(T('รับผล ') + ownerName(k) + ' ' + cid, 'stratcomOwnerAccept', { submission_id: b.getAttribute('data-accept'), note: t }, T('รับผลแล้ว')); }); }; });
  $$('[data-revise]').forEach(function (b) { b.onclick = function () { textSheet(T('ขอให้ ') + ownerName(k) + T(' แก้'), T('ต้องแก้อะไร'), '', 'Request revision', function (t) { if (!t) return toast(T('ใส่สิ่งที่ต้องแก้ก่อน')); act(T('ขอแก้ ') + ownerName(k) + ' ' + cid, 'stratcomOwnerRequestRevision', { submission_id: b.getAttribute('data-revise'), instruction: t }, T('ส่งคำขอแก้แล้ว')); }); }; });
  $('#ds-instr').onclick = function () { textSheet(T('ส่งคำสั่งให้ ') + ownerName(k), T('คำสั่ง'), '', 'Send', function (t) { if (!t) return toast(T('ใส่คำสั่งก่อน')); act(T('คำสั่ง ') + ownerName(k) + ' ' + cid, 'stratcomOwnerSendInstruction', { owner: k, case_id: cid, message: t }, T('ส่งคำสั่งแล้ว')); }); };
  $$('[data-ack]').forEach(function (b) { b.onclick = function () { act(T('รับทราบคำสั่ง ') + cid, 'stratcomOwnerAck', { command_id: b.getAttribute('data-ack'), note: '' }, T('บันทึกแล้ว'), b); }; });
}
/* DE: the owner's parameters, your manual figures and judgement, saved or sent back to the owner */
function deOf(k) { return (sc().de || {})[k] || {}; }
function kvRows(prefix, obj) {
  var keys = Object.keys(obj || {});
  return '<div data-kv="' + prefix + '">' + keys.concat(['']).map(function (key, i) { var v = obj && key ? obj[key] : ''; return '<div class="grid2"><input data-' + prefix + 'k="' + i + '" value="' + esc(key) + T('" placeholder="ชื่อค่า" aria-label="ชื่อค่า"><input data-') + prefix + 'v="' + i + '" value="' + esc(typeof v === 'object' ? JSON.stringify(v) : v) + T('" placeholder="ค่า" aria-label="ค่า"></div>'); }).join('') + '</div>';
}
function readKv(prefix) {
  var out = {};
  $$('[data-' + prefix + 'k]').forEach(function (x) { var i = x.getAttribute('data-' + prefix + 'k'), key = x.value.trim(), v = $('[data-' + prefix + 'v="' + i + '"]').value.trim(); if (key) out[key] = v; });
  return out;
}
function deHtml(k) {
  var de = deOf(k);
  return T('<h2>DE ของ ') + esc(ownerName(k)) + T('</h2><div class="card"><p class="small muted">ค่าที่ Owner ใช้ ตัวเลขที่คุณกำหนดเอง และ judgement ของคุณ ส่งกลับให้ Owner คิดใหม่ได้</p>') +
    T('<b class="small">พารามิเตอร์</b>') + kvRows('dp', de.params) + T('<b class="small">ตัวเลขที่กำหนดเอง</b>') + kvRows('dm', de.manual_values || de.manual_figures) +
    T('<label class="f">Judgement ของคุณต่อ ') + esc(ownerName(k)) + '<textarea id="de-judge" rows="3">' + esc(de.judgement || '') + '</textarea></label>' +
    '<label class="check"><input type="checkbox" id="de-rv"' + (de.reviewed ? ' checked' : '') + T('> ตรวจแล้ว</label>') +
    '<div class="row" style="margin-top:8px"><button class="btn primary grow" id="de-save">Save DE</button><button class="btn grow" id="de-dispatch">Rerun ' + esc(ownerName(k)) + '</button><button class="btn grow" id="de-refresh">Refresh</button></div></div>';
}
function deArg(k) {
  var de = deOf(k), params = readKv('dp'), man = readKv('dm');
  var over = Object.keys(params).filter(function (x) { return !de.params || String(de.params[x]) !== String(params[x]); }).concat(de.overridden_keys || []);
  return { id: S.c.case_id, target: k, params: params, manual_figures: man, judgement: $('#de-judge').value, reviewed: $('#de-rv').checked, overridden_keys: over.filter(function (x, i) { return over.indexOf(x) === i; }) };
}
function wireDE(k) {
  var cid = S.c.case_id;
  $('#de-save').onclick = function () { act('DE ' + ownerName(k) + ' ' + cid, 'stratcomSaveDE', deArg(k), T('บันทึก DE แล้ว'), this); };
  $('#de-dispatch').onclick = function () { var arg = deArg(k); textSheet(T('ส่ง DE ให้ ') + ownerName(k) + T(' คิดใหม่'), T('คำสั่งเพิ่ม (ไม่ใส่ก็ได้)'), '', 'Send', function (t) { arg.ask = t; act(T('ส่ง DE ') + ownerName(k) + ' ' + cid, 'stratcomDispatchDE', arg, T('ส่งให้ ') + ownerName(k) + T(' แล้ว')); }); };
  $('#de-refresh').onclick = function () { act(T('ดึง DE ') + ownerName(k) + ' ' + cid, 'stratcomRefreshDE', { id: cid, target: k }, T('ดึงค่าล่าสุดแล้ว'), this); };
}
function list(title, arr, cls) { arr = (arr || []).filter(Boolean); return arr.length ? '<h2>' + title + '</h2><ul class="' + (cls || '') + '" style="margin:0;padding-left:20px">' + arr.map(function (x) { return '<li>' + esc(typeof x === 'string' ? x : x.t || x.k || JSON.stringify(x)) + '</li>'; }).join('') + '</ul>' : ''; }
/* ---------- Owner text: Markdown as the Owners write it (headings, bold, lists, tables), drawn safely ---------- */
function mdInline(t) {
  return t.replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/__([^_]+)__/g, '<b>$1</b>')
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,:;!?]|$)/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/(^|\s)(https:\/\/[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
}
function mdCells(line) { return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); }); }
function md(text) {
  var src = String(text === undefined || text === null ? '' : text).replace(/\r\n?/g, '\n');
  // an Owner answer flattened onto one line: put its tables and list items back on their own lines
  if (src.indexOf('\n') < 0 && /\|\s*-{3,}\s*\|/.test(src)) src = src.replace(/\|\s+\|/g, '|\n|').replace(/\s+(\|[^|\n]*\|\s*-{3,})/g, '\n$1').replace(/\s-\s(?=\*\*)/g, '\n- ');
  var L = esc(src).split('\n'), out = [], i = 0, para = [];
  function flush() { if (para.length) { out.push('<p>' + mdInline(para.join('<br>')) + '</p>'); para = []; } }
  while (i < L.length) {
    var ln = L[i], t = ln.trim(), m;
    if (!t) { flush(); i++; continue; }
    if (t.indexOf('|') >= 0 && i + 1 < L.length && /^\|?\s*:?-{3,}/.test(L[i + 1].trim())) {   // table
      var ncol = mdCells(L[i + 1]).length, lead = '';
      if (t.charAt(0) !== '|') {                       // text and the header ran together: split them
        var parts = t.split('|'); if (parts[parts.length - 1].trim() === '') parts.pop();
        lead = parts.slice(0, parts.length - ncol).join('|').trim(); t = '|' + parts.slice(parts.length - ncol).join('|') + '|';
      }
      if (lead) para.push(lead);
      flush(); var head = mdCells(t), rows = [], tail = ''; i += 2;
      while (i < L.length && /^\|/.test(L[i].trim())) {
        var cells = mdCells(L[i]); if (cells.length > ncol) { tail = cells.slice(ncol).join(' | ').trim(); cells = cells.slice(0, ncol); }
        rows.push(cells); i++; if (tail) break;
      }
      if (tail) { L.splice(i, 0, tail); }
      out.push('<div class="md-table"><table><thead><tr>' + head.map(function (c) { return '<th>' + mdInline(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (r) { return '<tr>' + head.map(function (_, j) { return '<td>' + mdInline(r[j] || '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>');
      continue;
    }
    if ((m = t.match(/^(#{1,6})\s+(.*)$/))) { flush(); var n = Math.min(4, m[1].length + 1); out.push('<h' + n + ' class="md-h">' + mdInline(m[2]) + '</h' + n + '>'); i++; continue; }
    if (/^(-{3,}|\*{3,})$/.test(t)) { flush(); out.push('<hr>'); i++; continue; }
    if (/^(&gt;)\s?/.test(t)) { flush(); var q = []; while (i < L.length && /^&gt;/.test(L[i].trim())) { q.push(L[i].trim().replace(/^&gt;\s?/, '')); i++; } out.push('<blockquote>' + mdInline(q.join('<br>')) + '</blockquote>'); continue; }
    if (/^([-*•]|\d+[.)])\s+/.test(t)) {
      flush(); var ol = /^\d/.test(t), items = [];
      while (i < L.length && /^([-*•]|\d+[.)])\s+/.test(L[i].trim())) { items.push(L[i].trim().replace(/^([-*•]|\d+[.)])\s+/, '')); i++; }
      out.push('<' + (ol ? 'ol' : 'ul') + ' class="md-list">' + items.map(function (x) { return '<li>' + mdInline(x) + '</li>'; }).join('') + '</' + (ol ? 'ol' : 'ul') + '>');
      continue;
    }
    para.push(t); i++;
  }
  flush();
  return '<div class="md">' + out.join('') + '</div>';
}

/* One Owner's answer, laid out like the Hub's result card: headline, verdict, figures with their sources,
   findings, warnings, assumptions, next steps, files and sources, then anything else the Owner sent. */
var SEC_SHOWN = { p: 1, step: 1, name: 1, headline: 1, verdict: 1, confidence: 1, figures: 1, findings: 1, red_flags: 1, assumptions: 1,
  next_steps: 1, sources: 1, files: 1, visuals: 1, returnedAt: 1, judge: 1, judgeAt: 1, reviewed: 1, include: 1, hide: 1, full_url: 1 };
function mdList(title, arr, cls) {
  arr = [].concat(arr || []).filter(function (x) { return x !== null && x !== undefined && x !== ''; });
  if (!arr.length) return '';
  return '<div class="rp-blk ' + (cls || '') + '"><div class="rp-t">' + esc(title) + '</div><ul class="md-list">' + arr.map(function (x) {
    return '<li>' + (typeof x === 'string' ? mdInline(esc(x)) : x && (x.t || x.text) ? mdInline(esc(x.t || x.text)) : fullHtml(x, 2)) + '</li>'; }).join('') + '</ul></div>';
}
function secHtml(s, k) {
  var figs = (s.figures || []).filter(function (f) { return f && !f.off && f.show !== false; });
  var files = [].concat(s.files || []).filter(Boolean), vis = [].concat(s.visuals || []).filter(Boolean);
  var rest = Object.keys(s).filter(function (x) { return !SEC_SHOWN[x] && s[x] !== '' && s[x] !== null && s[x] !== undefined && !(Array.isArray(s[x]) && !s[x].length); });
  return '<div class="rp">' +
    '<div class="row between"><span class="small muted">' + esc(ownerName(k)) + (s.returnedAt ? T(' · ส่งกลับ ') + esc(s.returnedAt) : '') + '</span>' +
      '<span>' + (s.verdict ? '<span class="badge">' + esc(s.verdict) + '</span> ' : '') + (s.confidence ? T('<span class="badge soft">ความเชื่อมั่น ') + esc(s.confidence) + '</span>' : '') + '</span></div>' +
    (s.headline ? '<div class="rp-hl">' + mdInline(esc(s.headline)) + '</div>' : '') +
    (figs.length ? T('<div class="rp-blk"><div class="rp-t">ตัวเลขสำคัญ</div><div class="md-table"><table class="rp-figs"><tbody>') + figs.map(function (f) {
      return '<tr><th>' + mdInline(esc(f.k || f.label || '')) + '</th><td><b>' + mdInline(esc(f.v !== undefined ? f.v : f.value)) + '</b>' + (f.v0 !== undefined && f.v0 !== f.v ? T('<div class="small muted">เดิม ') + esc(f.v0) + '</div>' : '') +
        (f.src ? '<div class="small muted">' + mdInline(esc(f.src)) + '</div>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div></div>' : '') +
    mdList(T('ข้อค้นพบ'), s.findings) + mdList(T('สัญญาณเตือน'), s.red_flags, 'bad') + mdList(T('สมมติฐาน'), s.assumptions) + mdList(T('ขั้นตอนถัดไป'), s.next_steps) +
    rest.map(function (x) { return '<div class="rp-blk"><div class="rp-t">' + esc(fullLabel(x)) + '</div>' + fullHtml(s[x], 1) + '</div>'; }).join('') +
    (vis.length ? T('<div class="rp-blk"><div class="rp-t">ภาพประกอบ</div>') + vis.map(function (v) { var u = typeof v === 'string' ? v : v.url || v.src; return /^https:\/\//.test(u || '') ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc((v && v.name) || T('เปิดภาพ')) + '</a>' : fullHtml(v, 2); }).join('<br>') + '</div>' : '') +
    (files.length ? T('<div class="rp-blk"><div class="rp-t">ไฟล์</div>') + files.map(function (f) { var u = typeof f === 'string' ? f : f.url; return '<div><a href="' + esc(safeUrl(u)) + '" target="_blank" rel="noopener">' + esc((f && f.name) || u) + '</a></div>'; }).join('') + '</div>' : '') +
    mdList(T('แหล่งที่มา'), s.sources, 'small') +
    (s.full_url ? '<p><a href="' + esc(safeUrl(s.full_url)) + T('" target="_blank" rel="noopener">เปิดผลฉบับเต็ม</a></p>') : '') +
  '</div>';
}

/* ---------- One Owner's full answer, in sub-tabs like the Hub: summary, findings, then what that Owner
   sends besides text (Rooq competitors and map, Calq 2H section and check tables, Valiq comparables),
   and sources. Everything the Owner returned is shown; nothing is cut. ---------- */
S.osub = S.osub || {};
var OWNER_KNOWN = { p: 1, step: 1, name: 1, request_id: 1, headline: 1, hc: 1, verdict: 1, confidence: 1, figures: 1, findings: 1, red_flags: 1,
  assumptions: 1, next_steps: 1, sources: 1, files: 1, visuals: 1, sec: 1, competitors: 1, extra: 1, returnedAt: 1, judge: 1, judgeAt: 1, reviewed: 1,
  include: 1, hide: 1, full_url: 1, off: 1, auto: 1 };
function offList(s, key) {
  var arr = [].concat(s[key] || []), off = (s.off && s.off[key]) || [];
  return arr.filter(function (x, i) { return off.indexOf(i) < 0 && x !== null && x !== undefined && String(typeof x === 'string' ? x : 1).trim() !== ''; });
}
function blockList(title, arr, cls) {
  if (!arr.length) return '';
  return '<div class="rp-blk ' + (cls || '') + '"><div class="rp-t">' + esc(title) + ' <span class="muted">(' + arr.length + ')</span></div><ul class="md-list">' + arr.map(liHtml).join('') + '</ul></div>';
}
/* Topic ownership (Top, 25 Dec): an Owner hands checked points to the next Owner with next_steps lines that start
   "ส่งต่อ <Owner>: ตรวจแล้ว ... ระวัง ...", and labels each finding with its topic ("ผังเมือง: ..."). These lines are
   shown apart from the Owner's own steps, and findings are grouped under their topic in the Owner's order. */
var HAND_RE = /^\s*ส่งต่อ\s*(Nitiq|Calq|Rooq|Valiq|Finq|สรุปผลรวม|summary)?\s*[:：]\s*/i;
var Q_RE = /^\s*คำถามที่ตอบ\s*[:：]\s*/;
function ownerQ(s) { var q = [].concat((s && s.assumptions) || []).filter(function (x) { return typeof x === 'string' && Q_RE.test(x); })[0]; return q ? q.replace(Q_RE, '').trim() : ''; }
function isHand(x) { return typeof x === 'string' && HAND_RE.test(x); }
function topicSplit(x) {
  if (typeof x !== 'string') return null;
  var m = x.match(/^\s*([^:：*\/\n]{2,32}?)\s*[:：]\s*([\s\S]+)$/);
  if (!m || /^https?$/i.test(m[1]) || /\d$/.test(m[1]) || m[1].split(/\s+/).length > 5) return null;
  return { t: m[1].trim(), x: m[2].trim() };
}
function liHtml(x) { return '<li>' + (typeof x === 'string' ? (x.indexOf('\n') >= 0 ? md(x) : mdInline(esc(x))) : x && (x.t || x.text) ? mdInline(esc(x.t || x.text)) : fullHtml(x, 2)) + '</li>'; }
function groupedList(title, arr, cls) {
  if (!arr.length) return '';
  var groups = [], by = {}, labelled = 0;
  arr.forEach(function (x) {
    var sp = topicSplit(x), t = sp ? sp.t : '';
    if (sp) labelled++;
    if (!(t in by)) { by[t] = { t: t, items: [] }; groups.push(by[t]); }
    by[t].items.push(sp ? sp.x : x);
  });
  if (!labelled) return blockList(title, arr, cls);
  return '<div class="rp-blk ' + (cls || '') + '"><div class="rp-t">' + esc(title) + ' <span class="muted">(' + arr.length + ')</span></div>' + groups.map(function (g) {
    return (g.t ? '<div class="tp-h">' + esc(g.t) + '</div>' : '') + '<ul class="md-list">' + g.items.map(liHtml).join('') + '</ul>'; }).join('') + '</div>';
}
function handBlock(arr) {
  arr = arr.filter(isHand);
  if (!arr.length) return '';
  return T('<div class="rp-blk hand"><div class="rp-t">ส่งต่อให้ Owner อื่น <span class="muted">(') + arr.length + ')</span></div>' + arr.map(function (x) {
    var m = x.match(HAND_RE), to = (m && m[1]) || '', body = x.replace(HAND_RE, '');
    var parts = body.split(/\s*(?=ระวัง)/), checked = parts[0].replace(/^ตรวจแล้ว\s*/, ''), watch = parts.slice(1).join(' ').replace(/^ระวัง\s*/, '');
    return T('<div class="hand-i"><div class="hand-to">ถึง ') + esc(to || T('Owner ถัดไป')) + '</div>' +
      (checked ? T('<div><span class="hand-k">ตรวจแล้ว</span> ') + mdInline(esc(checked)) + '</div>' : '') +
      (watch ? T('<div class="hand-w"><span class="hand-k">ระวัง</span> ') + mdInline(esc(watch)) + '</div>' : '') + '</div>';
  }).join('') + '</div>';
}
function figList(figs) {
  figs = figs.filter(function (f) { return f && !f.off && f.show !== false && (f.k || f.v || f.c); });
  if (!figs.length) return '';
  return T('<div class="rp-blk"><div class="rp-t">ตัวเลขสำคัญ <span class="muted">(') + figs.length + ')</span></div><div class="fig-list">' + figs.map(function (f) {
    var v = f.v !== undefined && f.v !== '' ? f.v : f.c;
    return '<div class="fig"><div class="fig-k">' + mdInline(esc(f.k || '')) + '</div><div class="fig-v">' + mdInline(esc(v)) + '</div>' +
      (f.v0 !== undefined && f.v0 !== f.v ? T('<div class="fig-s">เดิม ') + esc(f.v0) + '</div>' : '') +
      (f.src ? T('<div class="fig-s">ที่มา: ') + mdInline(esc(f.src)) + '</div>' : '') + '</div>';
  }).join('') + '</div></div>';
}
function tableHtml(cols, rows) {
  cols = cols || []; rows = rows || [];
  var n = Math.max(cols.length, rows.reduce(function (m, r) { return Math.max(m, (r || []).length); }, 0));
  return '<div class="md-table"><table>' + (cols.length ? '<thead><tr>' + cols.map(function (c) { return '<th>' + mdInline(esc(c)) + '</th>'; }).join('') + '</tr></thead>' : '') +
    '<tbody>' + rows.map(function (r) { r = [].concat(r || []); var cells = []; for (var i = 0; i < n; i++) cells.push('<td class="' + (/^(ผ่าน|pass)/i.test(String(r[i] || '')) ? 'ok' : /^(ไม่ผ่าน|fail)/i.test(String(r[i] || '')) ? 'bad' : '') + '">' + mdInline(esc(r[i] === undefined || r[i] === null ? '' : r[i])) + '</td>'); return '<tr>' + cells.join('') + '</tr>'; }).join('') + '</tbody></table></div>';
}
function visualsHtml(vis) {
  return vis.map(function (v) {
    if (v && (v.type === 'table' || v.rows)) return '<div class="rp-blk"><div class="rp-t">' + esc(v.title || T('ตาราง')) + '</div>' + (v.note ? '<div class="small muted" style="margin-bottom:4px">' + mdInline(esc(v.note)) + '</div>' : '') + tableHtml(v.cols, v.rows) + '</div>';
    var u = typeof v === 'string' ? v : v && (v.url || v.src || v.image);
    if (u && /^https:\/\//.test(u)) return '<div class="rp-blk"><div class="rp-t">' + esc((v && v.title) || T('ภาพประกอบ')) + '</div>' + (/\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(u) || /googleusercontent/.test(u) ? '<img class="rp-img" src="' + esc(u) + '" alt="' + esc((v && v.title) || T('ภาพประกอบ')) + '" loading="lazy">' : '<a href="' + esc(u) + T('" target="_blank" rel="noopener">เปิดภาพ</a>')) + '</div>';
    return '<div class="rp-blk">' + fullHtml(v, 1) + '</div>';
  }).join('');
}

/* Calq: the building section against the 2H line, drawn from sec { row, D, front, x, bd, rear, H, floors, hCap, h2front } */
function sec2hBlock(sec) {
  return T('<div class="rp-blk"><div class="rp-t">ภาพตัดอาคารเทียบเส้น 2H</div>') + sec2hSvg(sec) + T('<div class="s2-legend"><span class="lg-b"></span>อาคาร <span class="lg-2h"></span>เส้น 2H') + (sec.hCap && sec.hCap < 900 ? T(' <span class="lg-cap"></span>เพดานความสูง') : '') + '</div></div>';
}
function sec2hSvg(sec) {
  var num = function (v) { v = Number(v); return isFinite(v) ? v : 0; };
  var row = num(sec.row), D = num(sec.D), front = num(sec.front), bx = sec.x !== undefined ? num(sec.x) : num(sec.front), bd = num(sec.bd), rear = num(sec.rear), H = num(sec.H), hCap = num(sec.hCap), floors = num(sec.floors);
  if (!D || !H) return '';
  var cap = hCap && hCap < 900 ? hCap : 0;
  var top = Math.max(H, cap || 0, 2 * (row + front)) * 1.18, x0 = -row, x1 = D;
  var W = 360, Hh = 250, padL = 10, padR = 10, padT = 16, padB = 50;
  var sx = function (x) { return padL + (x - x0) / (x1 - x0) * (W - padL - padR); }, sy = function (y) { return Hh - padB - y / top * (Hh - padT - padB); };
  var bx0 = bx, bx1 = Math.min(D, bx + bd);
  var lineEnd = Math.min(x1, top / 2 - row);
  var t = function (x, y, s, cls, anchor) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" class="' + (cls || '') + '" text-anchor="' + (anchor || 'middle') + '">' + esc(s) + '</text>'; };
  var floorLines = '';
  if (floors > 1 && floors < 80) for (var i = 1; i < floors; i++) { var fy = sy(H / floors * i); floorLines += '<line x1="' + sx(bx0).toFixed(1) + '" x2="' + sx(bx1).toFixed(1) + '" y1="' + fy.toFixed(1) + '" y2="' + fy.toFixed(1) + '" class="s2-floor"/>'; }
  return '<svg class="s2h" viewBox="0 0 ' + W + ' ' + Hh + T('" role="img" aria-label="ภาพตัดอาคารเทียบเส้น 2H">') +
    '<rect x="' + sx(x0).toFixed(1) + '" y="' + sy(0).toFixed(1) + '" width="' + (sx(0) - sx(x0)).toFixed(1) + '" height="6" class="s2-road"/>' +
    '<line x1="' + sx(0).toFixed(1) + '" x2="' + sx(D).toFixed(1) + '" y1="' + sy(0).toFixed(1) + '" y2="' + sy(0).toFixed(1) + '" class="s2-ground"/>' +
    '<rect x="' + sx(bx0).toFixed(1) + '" y="' + sy(H).toFixed(1) + '" width="' + Math.max(2, sx(bx1) - sx(bx0)).toFixed(1) + '" height="' + (sy(0) - sy(H)).toFixed(1) + '" class="s2-bldg"/>' + floorLines +
    '<line x1="' + sx(x0).toFixed(1) + '" y1="' + sy(0).toFixed(1) + '" x2="' + sx(lineEnd).toFixed(1) + '" y2="' + sy(2 * (lineEnd + row)).toFixed(1) + '" class="s2-2h"/>' +
    (cap ? '<line x1="' + sx(0).toFixed(1) + '" x2="' + sx(D).toFixed(1) + '" y1="' + sy(cap).toFixed(1) + '" y2="' + sy(cap).toFixed(1) + '" class="s2-cap"/>' + t(sx(D) - 2, sy(cap) - 4, T('เพดาน ') + cap + T(' ม.'), 's2-tcap', 'end') : '') +
    t((sx(x0) + sx(0)) / 2, sy(0) + 16, T('ถนน ') + row) +
    t((sx(bx0) + sx(bx1)) / 2, sy(H) + 16, T('สูง ') + H + T(' ม.') + (floors ? ' · ' + floors + T(' ชั้น') : ''), 's2-tb') +
    t(sx(lineEnd) - 4, sy(2 * (lineEnd + row)) + 12, '2H', 's2-t2h', 'end') +
    '<line x1="' + sx(front).toFixed(1) + '" x2="' + sx(front).toFixed(1) + '" y1="' + sy(0).toFixed(1) + '" y2="' + (sy(0) - 14).toFixed(1) + '" class="s2-set"/>' +
    t(sx(bx0), sy(0) + 30, T('ถอยหน้า ') + bx + T(' ม.'), '', 'start') + t(sx(D), sy(0) + 30, T('ถอยหลัง ') + Math.round((D - bx1) * 10) / 10 + T(' ม.'), '', 'end') +
    t((sx(0) + sx(D)) / 2, Hh - 4, T('แปลงลึก ') + D + T(' ม. · อาคารลึก ') + Math.round(bd * 10) / 10 + T(' ม. · เขตทาง ') + row + T(' ม.'), 'muted') +
  '</svg>';
}

/* Rooq: competitors by distance (rings to scale, directions only for display) */
function compRings(comps) {
  var pts = comps.map(function (c) { return { c: c, d: parseFloat(String(c.distance_km || c.distance || '').replace(/[^0-9.]/g, '')) }; }).filter(function (p) { return isFinite(p.d); });
  if (!pts.length) return '';
  var maxD = Math.max.apply(null, pts.map(function (p) { return p.d; })), R = Math.max(0.5, Math.ceil(maxD * 2) / 2), W = 300, C = 150, r = 130;
  var rings = []; for (var k = R / 3; k <= R + 1e-9; k += R / 3) rings.push(k);
  return T('<svg class="rings" viewBox="0 0 300 300" role="img" aria-label="ระยะคู่แข่งจากแปลง">') +
    rings.map(function (k) { var rr = k / R * r; return '<circle cx="' + C + '" cy="' + C + '" r="' + rr.toFixed(1) + '" class="rg"/><text x="' + C + '" y="' + (C - rr - 3).toFixed(1) + '" class="rg-t" text-anchor="middle">' + (Math.round(k * 100) / 100) + T(' กม.</text>'); }).join('') +
    '<circle cx="' + C + '" cy="' + C + '" r="7" class="rg-site"/>' +
    pts.map(function (p, i) { var a = (i / pts.length) * 2 * Math.PI - Math.PI / 2, rr = p.d / R * r, x = C + rr * Math.cos(a), y = C + rr * Math.sin(a);
      return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="10" class="rg-c"/><text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" class="rg-n" text-anchor="middle">' + esc(p.c.no || i + 1) + '</text>'; }).join('') +
  T('</svg><div class="small muted">ระยะจากแปลงตามข้อมูล Rooq ทิศทางในภาพใช้แสดงเท่านั้น</div>');
}
function compCards(comps) {
  return '<div class="comp-list">' + comps.map(function (c, i) {
    var sold = parseFloat(String(c.sold_pct || '').replace(/[^0-9.]/g, ''));
    var extra = Object.keys(c).filter(function (k) { return ['no', 'name', 'distance_km', 'distance', 'price', 'sold_pct', 'src', 'lat', 'lng', 'lon', 'latitude', 'longitude', 'gps', 'latlng'].indexOf(k) < 0 && c[k] !== '' && c[k] !== null; });
    return '<div class="comp"><div class="comp-h"><span class="comp-no">' + esc(c.no || i + 1) + '</span><b>' + esc(c.name || '-') + '</b>' + (compLL(c) ? '' : T('<span class="nogps">ไม่มีพิกัด</span>')) + '</div>' +
      T('<div class="comp-g"><span>ระยะ<b>') + esc(c.distance_km || c.distance || '-') + T(' กม.</b></span><span>ราคา<b>') + esc(c.price || '-') + T('</b></span><span>ขายแล้ว<b>') + esc(c.sold_pct || '-') + '</b></span></div>' +
      (isFinite(sold) ? '<div class="comp-bar"><i style="width:' + Math.max(0, Math.min(100, sold)) + '%"></i></div>' : '') +
      extra.map(function (k) { return '<div class="small"><span class="muted">' + esc(fullLabel(k)) + ':</span> ' + esc(typeof c[k] === 'object' ? JSON.stringify(c[k]) : c[k]) + '</div>'; }).join('') +
      (c.src ? T('<div class="small muted">ที่มา: ') + esc(c.src) + '</div>' : '') + '</div>';
  }).join('') + '</div>';
}
function siteGeo() {
  var g = S.geo && S.geo.caseId === S.c.case_id ? S.geo : null; if (!g) return null;
  var p = g.point || g.geo || g.site || g, lat = Number(p.lat || p.latitude), lng = Number(p.lng || p.lon || p.longitude);
  return isFinite(lat) && isFinite(lng) && lat && lng ? { lat: lat, lng: lng } : null;
}
/* A plain tile map (no WebGL): 5 x 5 satellite tiles with road and place labels around the point, shown at scale, with an optional SVG drawn over the centre */
function tileMap(lat, lng, z, scale, h, overlay) {
  var n = Math.pow(2, z), xt = (lng + 180) / 360 * n, lr = lat * Math.PI / 180, yt = (1 - Math.log(Math.tan(lr) + 1 / Math.cos(lr)) / Math.PI) / 2 * n;
  var tx = Math.floor(xt), ty = Math.floor(yt), px = (xt - tx) * 256, py = (yt - ty) * 256, imgs = '';
  var ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
  for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) {
    var X = tx + dx, Y = ty + dy, pos = ' style="left:' + ((dx + 2) * 256) + 'px;top:' + ((dy + 2) * 256) + 'px"', zyx = z + '/' + Y + '/' + X;
    // satellite first; if the imagery server refuses, the street map takes its place so the map never goes blank
    imgs += '<img alt="" src="' + ESRI + 'World_Imagery/MapServer/tile/' + zyx + '" onerror="this.onerror=null;this.src=\'https://tile.openstreetmap.org/' + z + '/' + X + '/' + Y + '.png\'"' + pos + '>' +
      '<img alt="" class="tmap-lbl" src="' + ESRI + 'Reference/World_Transportation/MapServer/tile/' + zyx + '" onerror="this.remove()"' + pos + '>' +
      '<img alt="" class="tmap-lbl" src="' + ESRI + 'Reference/World_Boundaries_and_Places/MapServer/tile/' + zyx + '" onerror="this.remove()"' + pos + '>';
  }
  var ox = (512 + px).toFixed(1), oy = (512 + py).toFixed(1);
  return '<div class="tmap" style="height:' + h + T('px" role="img" aria-label="แผนที่รอบแปลง"><div class="tmap-l" style="width:1280px;height:1280px;left:calc(50% - ') + ox + 'px);top:calc(50% - ' + oy + 'px);transform:scale(' + scale + ');transform-origin:' + ox + 'px ' + oy + 'px">' + imgs + '</div>' +
    (overlay || '<span class="tmap-pin" aria-hidden="true"></span>') + '<span class="tmap-attr">Esri, Maxar, Earthstar Geographics</span></div>';
}
/* Competitors on a real map: rings drawn to true scale around the plot. Rooq gives distance only, so each competitor sits on its true distance, direction spread for reading. */
/* Coordinates a competitor may carry: lat/lng, latitude/longitude, or "lat,lng" */
function compLL(c) {
  var lat = Number(c.lat != null ? c.lat : c.latitude), lng = Number(c.lng != null ? c.lng : c.lon != null ? c.lon : c.longitude);
  if (!(isFinite(lat) && isFinite(lng) && lat && lng) && typeof (c.gps || c.latlng) === 'string') { var m = String(c.gps || c.latlng).split(/[ ,]+/); lat = Number(m[0]); lng = Number(m[1]); }
  return isFinite(lat) && isFinite(lng) && lat && lng && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat: lat, lng: lng } : null;
}
/* Coordinates for Rooq's competitors from the Hub's Rooq competitor set (BKK-Condo, the same set Rooq gets in its brief), matched by project name */
function normName(x) { return String(x || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9\u0E00-\u0E7F]+/g, ''); }
function compsLL(comps) {
  var r = S.rgeo && S.rgeo.caseId === S.c.case_id ? [].concat(S.rgeo.comps || []) : [];
  if (!r.length) return comps;
  return comps.map(function (c) {
    if (compLL(c)) return c;
    var n = normName(c.name); if (!n) return c;
    var m = r.filter(function (x) { return normName(x.name) === n; });
    if (m.length !== 1) m = r.filter(function (x) { var y = normName(x.name); return y && y.length > 3 && (y.indexOf(n) === 0 || n.indexOf(y) === 0); });
    if (m.length !== 1 || !compLL(m[0])) return c;
    var o = Object.assign({}, c); o.lat = m[0].lat; o.lng = m[0].lng; return o;
  });
}
function needRgeo() { return !(S.rgeo && S.rgeo.caseId === S.c.case_id); }
/* Competitors on a real map: rings to true scale around the plot; a pin only where the project's coordinates are known */
function compMap(comps) {
  var g = siteGeo(); if (!g) return '';
  var dist = function (c) { return parseFloat(String(c.distance_km || c.distance || '').replace(/[^0-9.]/g, '')); };
  var ds = comps.map(dist).filter(isFinite), withLL = comps.map(function (c, i) { return { c: c, i: i, ll: compLL(c) }; }).filter(function (x) { return x.ll; });
  if (!ds.length && !withLL.length) return '';
  var cosl = Math.cos(g.lat * Math.PI / 180), hav = function (a, b) { var dLa = (b.lat - a.lat) * Math.PI / 180, dLo = (b.lng - a.lng) * Math.PI / 180, h = Math.pow(Math.sin(dLa / 2), 2) + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.pow(Math.sin(dLo / 2), 2); return 12742 * Math.asin(Math.sqrt(h)); };
  var maxD = Math.max.apply(null, ds.concat(withLL.map(function (x) { return hav(g, x.ll); })).concat([0.1]));
  var R = Math.max(0.5, Math.ceil(maxD * 2) / 2);
  var zf = Math.log(105 * 156543.03 * cosl / (R * 1000)) / Math.LN2, z = Math.max(10, Math.min(17, Math.ceil(zf))), sc = Math.min(1, Math.pow(2, zf - z)), mpp = 156543.03 * cosl / Math.pow(2, z) / sc;
  var rpx = R * 1000 / mpp, W = Math.ceil(rpx * 2 + 40), C = W / 2, rings = [];
  for (var k = R / 2; k <= R + 1e-9; k += R / 2) rings.push(k);
  var wx = function (lng) { return (lng + 180) / 360 * 256 * Math.pow(2, z); }, wy = function (lat) { var r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 256 * Math.pow(2, z); };
  var svg = '<svg class="cmap" width="' + W + '" height="' + W + '" viewBox="0 0 ' + W + ' ' + W + '" aria-hidden="true">' +
    rings.map(function (k) { var rr = k * 1000 / mpp; return '<circle cx="' + C + '" cy="' + C + '" r="' + rr.toFixed(1) + '" class="cm-r"/><text x="' + C + '" y="' + (C + rr - 5).toFixed(1) + '" class="cm-t" text-anchor="middle">' + (Math.round(k * 100) / 100) + T(' กม.</text>'); }).join('') +
    withLL.map(function (x) { var px = C + (wx(x.ll.lng) - wx(g.lng)) * sc, py = C + (wy(x.ll.lat) - wy(g.lat)) * sc;
      return '<g class="cm-c"><circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="11"/><text x="' + px.toFixed(1) + '" y="' + (py + 4).toFixed(1) + '" text-anchor="middle">' + esc(x.c.no || x.i + 1) + '</text></g>'; }).join('') +
    '<circle cx="' + C + '" cy="' + C + '" r="8" class="cm-site"/></svg>';
  var note = withLL.length === comps.length ? T('ปักหมุดตามพิกัดจริงที่ Rooq ส่งมาครบ ') + comps.length + T(' โครงการ วงระยะวาดตามมาตราส่วนจริง')
    : withLL.length ? T('ปักหมุดตามพิกัดจริงได้ ') + withLL.length + T(' จาก ') + comps.length + T(' โครงการ โครงการที่ไม่มีพิกัดไม่ได้ปักบนแผนที่ ดูระยะได้ในรายการด้านล่าง')
    : T('Rooq ยังไม่ได้ส่งพิกัดของโครงการคู่แข่งมา จึงยังไม่ปักหมุด ดูระยะของแต่ละโครงการได้ในรายการด้านล่าง วงระยะวาดตามมาตราส่วนจริง');
  return tileMap(g.lat, g.lng, z, sc, Math.max(320, W + 60), svg) + '<div class="small muted">' + note + '</div>';
}
/* The plot's own facts from the case record, shown under the map. Only fields that hold a value. */
function sqwOf(v, u) {
  v = Number(String(v || '').replace(/,/g, '')); u = String(u || '').toLowerCase();
  if (!isFinite(v) || !v) return null;
  if (/sqm|ตร\.?ม|m2|sq\.?m/.test(u)) return v / 4;
  if (/rai|ไร่/.test(u) && !/sqw|ตร\.?ว|วา/.test(u)) return v * 400;
  return v;   // sqw, ตร.ว., วา, or no unit
}
function raiText(sqw) {
  var r = Math.floor(sqw / 400), n = Math.floor((sqw - r * 400) / 100), w = Math.round((sqw - r * 400 - n * 100) * 10) / 10;
  return r + '-' + n + '-' + w + T(' ไร่');
}
function landFacts() {
  var c = S.c || {}, rows = [], num = function (v) { var x = Number(String(v).replace(/,/g, '')); return isFinite(x) ? x.toLocaleString('en-US', { maximumFractionDigits: 1 }) : v; };
  var add = function (k, v) { if (v !== undefined && v !== null && String(v).trim() !== '') rows.push([k, String(v)]); };
  var sqw = sqwOf(c.size_value, c.size_unit);
  if (sqw) add(T('ขนาดที่ดิน'), raiText(sqw) + ' (' + num(sqw) + T(' ตร.ว. · ') + num(sqw * 4) + T(' ตร.ม.)'));
  else add(T('ขนาดที่ดิน'), [c.size_value, c.size_unit].filter(Boolean).join(' '));
  var inputs = sc().inputs || {}, deed = inputs.deed_type && (inputs.deed_type.v || inputs.deed_type);
  add(T('เอกสารสิทธิ์'), typeof deed === 'string' ? deed : '');
  add(T('ประเภททรัพย์'), { land: T('ที่ดิน'), condo: T('คอนโด'), house: T('บ้าน'), hotel: T('โรงแรม'), office: T('อาคารสำนักงาน'), retail: T('ค้าปลีก'), warehouse: T('คลังสินค้า') }[c.asset_type] || c.asset_type);
  if (c.location_text && !/^https?:\/\//.test(String(c.location_text).trim())) add(T('ทำเล'), c.location_text);
  add(T('ถนน'), c.road_name ? c.road_name + (c.road_width_m ? T(' · เขตทาง ') + num(c.road_width_m) + T(' ม.') : '') : (c.road_width_m ? T('เขตทาง ') + num(c.road_width_m) + T(' ม.') : ''));
  add(T('หน้ากว้าง'), c.frontage_m ? num(c.frontage_m) + T(' ม.') : '');
  add(T('ความลึกแปลง'), c.depth_m ? num(c.depth_m) + T(' ม.') : '');
  add(T('รูปแปลง'), c.plot_shape);
  add(T('ผังเมือง'), c.zone_text);
  add(T('ระยะถึงสถานี'), c.station_m ? num(c.station_m) + T(' ม.') : '');
  add(T('สิ่งปลูกสร้างเดิม'), c.existing_building);
  var pb = String(c.price_basis || c.price_type || '').trim(), PB = { per_sqw: T('บาท/ตร.ว.'), sqw: T('บาท/ตร.ว.'), per_sqm: T('บาท/ตร.ม.'), sqm: T('บาท/ตร.ม.'), per_rai: T('บาท/ไร่'), rai: T('บาท/ไร่'), total: T('บาท (ราคารวม)'), lump_sum: T('บาท (ราคารวม)') };
  pb = PB[pb.toLowerCase()] || pb;
  add(T('ราคาเสนอ'), c.price_value ? num(c.price_value) + ' ' + (/^(บาท|baht)/.test(pb) ? pb : T('บาท') + (pb ? ' (' + pb + ')' : '')) : '');
  var g = siteGeo(); if (g) add(T('พิกัด'), g.lat.toFixed(6) + ', ' + g.lng.toFixed(6));
  if (!rows.length) return T('<p class="small muted">เคสนี้ยังไม่มีข้อมูลแปลง</p>');
  return T('<div class="rp-blk"><div class="rp-t">ข้อมูลแปลงจากเคส</div><dl class="facts">') + rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl></div>';
}
function needGeo() { return !(S.geo && S.geo.caseId === S.c.case_id); }
function siteMapHtml() {
  var g = S.geo && S.geo.caseId === S.c.case_id ? S.geo : null;
  if (!g) return T('<p class="small muted" id="map-wait">กำลังหาพิกัดแปลง…</p>');
  var p = g.point || g.geo || g.site || g, lat = Number(p.lat || p.latitude), lng = Number(p.lng || p.lon || p.longitude);
  if (!(isFinite(lat) && isFinite(lng) && lat && lng)) return T('<p class="small muted">ยังไม่มีพิกัดของแปลงนี้</p>');
  return tileMap(lat, lng, 13, 0.9, 300, '') +
    '<a class="sq wide-sq map-go" href="https://www.google.com/maps?q=' + lat.toFixed(6) + ',' + lng.toFixed(6) + '" target="_blank" rel="noopener">Open in Google Maps</a>';
}
function valiqRange(r) {
  if (!r) return '';
  var cell = function (l, v) { return v === undefined || v === null || v === '' ? '' : '<span>' + esc(l) + '<b>' + esc(typeof v === 'number' ? v.toLocaleString() : v) + '</b></span>'; };
  return T('<div class="rp-blk"><div class="rp-t">ช่วงราคากลาง') + (r.unit ? ' (' + esc(r.unit) + ')' : '') + '</div><div class="comp-g big">' + cell(T('ล่าง'), r.low) + cell(T('กลาง'), r.mid) + cell(T('บน'), r.high) + '</div>' +
    '<div class="comp-g">' + cell(T('รวมล่าง'), r.total_low_thb) + cell(T('รวมกลาง'), r.total_mid_thb) + cell(T('รวมบน'), r.total_high_thb) + '</div>' +
    ['status', 'primary', 'cross_check', 'half_width_pct'].filter(function (k) { return r[k] !== undefined && r[k] !== null && r[k] !== ''; }).map(function (k) { return '<div class="small"><span class="muted">' + esc({ status: T('สถานะ'), primary: T('วิธีหลัก'), cross_check: T('ตรวจไขว้'), half_width_pct: T('ความกว้างครึ่งช่วง') }[k]) + ':</span> ' + esc(typeof r[k] === 'object' ? JSON.stringify(r[k]) : r[k]) + '</div>'; }).join('') + '</div>';
}
function ownerTabs(s, k) {
  var t = [['sum', 'Summary']];
  if (k === 'rooq') t.push(['map', 'Map']);
  if (offList(s, 'findings').length || offList(s, 'red_flags').length || offList(s, 'assumptions').length || offList(s, 'next_steps').length) t.push(['find', 'Findings']);
  if ((s.competitors || []).length) t.push(['comp', 'Competitors']);
  if ((s.sec && s.sec.H) || k === 'calq') t.push(['2h', '2H section']);
  if ((s.visuals || []).length) t.push(['tbl', 'Tables']);
  if (s.extra && ((s.extra.comparables || []).length || s.extra.range)) t.push(['cmp', 'Comparables']);
  var rest = Object.keys(s).filter(function (x) { return !OWNER_KNOWN[x] && s[x] !== '' && s[x] !== null && s[x] !== undefined && !(Array.isArray(s[x]) && !s[x].length); });
  if (rest.length) t.push(['more', 'More']);
  if (offList(s, 'sources').length || (s.files || []).length || s.full_url) t.push(['src', 'Sources']);
  return { tabs: t, rest: rest };
}
function ownerResultHtml(s, k) {
  var o = ownerTabs(s, k), cur = S.osub[k];
  if (!o.tabs.some(function (x) { return x[0] === cur; })) cur = 'sum';
  var body;
  if (cur === 'sum') body =
    '<div class="row between"><span class="small muted">' + esc(ownerName(k)) + (s.returnedAt ? T(' · ส่งกลับ ') + esc(s.returnedAt) : '') + '</span>' + (s.confidence ? T('<span class="badge soft">ความเชื่อมั่น ') + esc(s.confidence) + '</span>' : '') + '</div>' +
    (ownerQ(s) ? T('<div class="rp-q"><span>คำถามที่ตอบ</span>') + mdInline(esc(ownerQ(s))) + '</div>' : '') +
    (s.verdict ? '<div class="rp-verdict">' + mdInline(esc(s.verdict)) + '</div>' : '') +
    (s.headline || s.hc ? '<div class="rp-hl">' + mdInline(esc(s.headline || s.hc)) + '</div>' : '') +
    groupedList(T('สัญญาณเตือน'), offList(s, 'red_flags'), 'bad') + (s.sec && s.sec.H ? sec2hBlock(s.sec) : '') + figList([].concat(s.figures || []));
  else if (cur === 'find') body = groupedList(T('ข้อค้นพบ'), offList(s, 'findings')) + groupedList(T('สัญญาณเตือน'), offList(s, 'red_flags'), 'bad') + blockList(T('สมมติฐาน'), offList(s, 'assumptions').filter(function (x) { return !(typeof x === 'string' && Q_RE.test(x)); })) + blockList(T('ขั้นตอนถัดไป'), offList(s, 'next_steps').filter(function (x) { return !isHand(x); })) + handBlock(offList(s, 'next_steps'));
  else if (cur === 'comp') { var cs = compsLL([].concat(s.competitors || [])); body = (compMap(cs) || (needGeo() ? T('<p class="small muted" id="map-wait">กำลังโหลดแผนที่…</p>') : T('<p class="small muted">ยังไม่มีพิกัดแปลง จึงแสดงแผนที่ไม่ได้</p>'))) + compCards(cs); }
  else if (cur === 'map') body = T('<div class="rp-blk"><div class="rp-t">ตำแหน่งแปลง</div>') + siteMapHtml() + '</div>' + landFacts();
  else if (cur === '2h' && !(s.sec && s.sec.H)) {
    var why2h = [].concat(offList(s, 'next_steps'), offList(s, 'findings'), offList(s, 'assumptions'), offList(s, 'red_flags')).filter(function (x) { return /2H|รูปตัด|ภาพตัด/i.test(String(x)); })[0];
    var v2h = [].concat(s.visuals || []).filter(function (v) { return v && /2H|ความสูง|height/i.test(String(v.title || '') + ' ' + String(v.note || '')); });
    body = T('<div class="empty"><b>ยังไม่มีภาพตัด 2H จาก Calq</b><p class="small muted">Calq ไม่ได้ส่งข้อมูลภาพตัดมาในผลนี้ แอปจึงวาดไม่ได้</p>') + (why2h ? T('<div class="rp-blk"><div class="rp-t">Calq แจ้งไว้ว่า</div>') + md(String(why2h)) + '</div>' : '') + '</div>' + visualsHtml(v2h);
  }
  else if (cur === '2h') body = sec2hBlock(s.sec) +
    tableHtml([T('รายการ'), T('ค่า')], [[T('เขตทางถนน'), s.sec.row + T(' ม.')], [T('ความลึกแปลง'), s.sec.D + T(' ม.')], [T('ถอยร่นด้านหน้า'), s.sec.front + T(' ม.')], [T('ความลึกอาคาร'), (Math.round(Number(s.sec.bd) * 10) / 10) + T(' ม.')], [T('ถอยด้านหลัง'), (Math.round(Number(s.sec.rear) * 10) / 10) + T(' ม.')], [T('ความสูงอาคาร'), s.sec.H + T(' ม. · ') + s.sec.floors + T(' ชั้น')], [T('สูงได้ตาม 2H ที่แนวอาคาร'), s.sec.h2front + T(' ม.')], [T('เพดานความสูงอื่น'), s.sec.hCap && s.sec.hCap < 900 ? s.sec.hCap + T(' ม.') : T('ไม่มี')]]);
  else if (cur === 'tbl') body = visualsHtml([].concat(s.visuals || []));
  else if (cur === 'cmp') body = valiqRange(s.extra.range) + ((s.extra.comparables || []).length ? T('<div class="rp-blk"><div class="rp-t">แปลงเทียบเคียง <span class="muted">(') + s.extra.comparables.length + ')</span></div><div class="comp-list">' + s.extra.comparables.map(function (c, i) {
      return '<div class="comp"><div class="comp-h"><span class="comp-no">' + (i + 1) + '</span><b>' + esc(c.name || '-') + T('</b></div><div class="comp-g"><span>ราคา<b>') + esc(c.price_per_unit || '-') + T('</b></span><span>วันที่<b>') + esc(c.date || '-') + T('</b></span><span>ขนาด<b>') + esc(c.area || '-') + '</b></span></div>' +
        T('<div class="small"><span class="muted">ชนิด:</span> ') + esc(c.kind || '-') + T(' · <span class="muted">ปรับรวม:</span> ') + esc(c.gross_adj_pct || '-') + '</div>' + (c.src ? T('<div class="small muted">ที่มา: ') + esc(c.src) + '</div>' : '') + '</div>'; }).join('') + '</div></div>' : '') +
    Object.keys(s.extra).filter(function (x) { return x !== 'range' && x !== 'comparables'; }).map(function (x) { return '<div class="rp-blk"><div class="rp-t">' + esc(fullLabel(x)) + '</div>' + fullHtml(s.extra[x], 1) + '</div>'; }).join('');
  else if (cur === 'more') body = o.rest.map(function (x) { return '<div class="rp-blk"><div class="rp-t">' + esc(fullLabel(x)) + '</div>' + fullHtml(s[x], 1) + '</div>'; }).join('');
  else body = blockList(T('แหล่งที่มา'), offList(s, 'sources'), 'src') +
    ((s.files || []).length ? T('<div class="rp-blk"><div class="rp-t">ไฟล์</div>') + [].concat(s.files).map(function (f) { var u = typeof f === 'string' ? f : f.url; return '<div><a href="' + esc(safeUrl(u)) + '" target="_blank" rel="noopener">' + esc((f && f.name) || u) + '</a></div>'; }).join('') + '</div>' : '') +
    (s.full_url ? '<a class="sq wide-sq map-go" href="' + esc(safeUrl(s.full_url)) + T('" target="_blank" rel="noopener">เปิดไฟล์ผลเต็มของ ') + esc(ownerName(k)) + '</a>' : '');
  return '<div class="tabs osub" role="tablist">' + o.tabs.map(function (x) { return '<button role="tab" data-osub="' + x[0] + '" class="' + (x[0] === cur ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="rp">' + body + '</div>';
}
function wireOwnerTabs(k) {
  $$('[data-osub]').forEach(function (b) { b.onclick = function () { S.osub[k] = b.getAttribute('data-osub'); tabOwners(); }; });
  if (S.osub[k] === 'comp' && needRgeo()) {
    var cid = S.c.case_id, done = function (r) { S.rgeo = { caseId: cid, comps: (r && r.comps) || [] }; if (S.tab === 'owners' && S.sel === k && S.osub[k] === 'comp' && S.c.case_id === cid) tabOwners(); };
    S.rgeo = { caseId: cid, comps: [], loading: true };
    API.call('stratcomRooqCompsGeo', cid).then(function (r) { DB.set('rgeo:' + cid, r); done(r); }, function () { DB.get('rgeo:' + cid).then(done, function () { done(null); }); });
  }
  if ((S.osub[k] === 'map' || S.osub[k] === 'comp') && needGeo()) {
    API.call('stratcomGetCaseGeo', S.c.case_id).then(function (g) { S.geo = Object.assign({ caseId: S.c.case_id }, g || {}); if (S.tab === 'owners' && S.sel === k && /map|comp/.test(S.osub[k])) tabOwners(); }, function () { var w = $('#map-wait'); if (w) w.textContent = T('โหลดพิกัดไม่ได้'); });
  }
}

/* Full result: every field an Owner sent back, in full, whatever its shape. Nothing is cut or summarised. */
var FULL_LABEL = { headline: T('สรุป'), verdict: T('ข้อสรุป'), confidence: T('ความเชื่อมั่น'), figures: T('ตัวเลข'), findings: T('ข้อค้นพบ'), red_flags: T('สัญญาณเตือน'),
  assumptions: T('สมมติฐาน'), next_steps: T('ขั้นตอนถัดไป'), sources: T('แหล่งที่มา'), summary: T('สรุป'), detail: T('รายละเอียด'), details: T('รายละเอียด'),
  detail_summary: T('รายละเอียด'), judgement: T('ผลวิเคราะห์'), analysis: T('การวิเคราะห์'), method: T('วิธีคิด'), risks: T('ความเสี่ยง'), notes: T('หมายเหตุ'),
  submitted_at: T('ส่งเมื่อ'), version: T('ฉบับที่'), status: T('สถานะ'), p: 'Owner' };
var FULL_SKIP = { judge: 1, judgeAt: 1, reviewed: 1, include: 1, hide: 1 };
function fullLabel(k) { return FULL_LABEL[k] || String(k).replace(/_/g, ' '); }
function fullHtml(v, depth) {
  depth = depth || 0;
  if (v === null || v === undefined || v === '') return '<span class="muted">-</span>';
  if (typeof v === 'string') {
    if (/^https:\/\//.test(v) && v.indexOf(' ') < 0) return '<a href="' + esc(safeUrl(v)) + '" target="_blank" rel="noopener">' + esc(v) + '</a>';
    return md(v);
  }
  if (typeof v !== 'object') return '<span>' + esc(v) + '</span>';
  if (depth > 6) return '<div class="full-text">' + esc(JSON.stringify(v, null, 1)) + '</div>';
  if (Array.isArray(v)) {
    if (!v.length) return '<span class="muted">-</span>';
    return '<ol class="full-list">' + v.map(function (x) { return '<li>' + fullHtml(x, depth + 1) + '</li>'; }).join('') + '</ol>';
  }
  var keys = Object.keys(v).filter(function (k) { return !FULL_SKIP[k]; });
  if (!keys.length) return '<span class="muted">-</span>';
  return '<div class="full-obj">' + keys.map(function (k) {
    var x = v[k], simple = x === null || typeof x !== 'object';
    return simple && String(x === null || x === undefined ? '' : x).length < 60 && !/^https:/.test(String(x))
      ? '<div class="kv"><span>' + esc(fullLabel(k)) + '</span><span>' + esc(x === '' || x === null || x === undefined ? '-' : x) + '</span></div>'
      : '<div class="full-sec"><div class="full-k">' + esc(fullLabel(k)) + '</div>' + fullHtml(x, depth + 1) + '</div>';
  }).join('') + '</div>';
}
function hasResult(sec) { return !!sec && Object.keys(sec).some(function (k) { return !FULL_SKIP[k] && k !== 'p' && sec[k] !== '' && sec[k] !== null && sec[k] !== undefined && !(Array.isArray(sec[k]) && !sec[k].length); }); }
function safeUrl(u) { return /^(https:\/\/|blob:)/.test(String(u || '')) ? u : '#'; }
/* A Drive file link -> a page to review it and a link that saves it to the phone. */
function pdfUrls(u) {
  u = String(u || ''); if (!/^(https:\/\/|blob:)/.test(u)) return null;
  if (/^blob:/.test(u)) return { view: u, save: u };
  var m = u.match(/\/d\/([A-Za-z0-9_-]{20,})/) || u.match(/[?&]id=([A-Za-z0-9_-]{20,})/);
  if (!m || !/^https:\/\/(drive|docs)\.google\.com\//.test(u)) return { view: u, save: u };
  return { view: 'https://drive.google.com/file/d/' + m[1] + '/view', save: 'https://drive.google.com/uc?export=download&id=' + m[1] };
}
function pdfLinks(u, name) {
  var L = pdfUrls(u); if (!L) return '';
  return '<a href="' + esc(L.view) + T('" target="_blank" rel="noopener">เปิดดู</a> · <a href="') + esc(L.save) + '" download="' + esc(name || 'report.pdf') + T('" target="_blank" rel="noopener">บันทึกลงเครื่อง</a>');
}

/* ---------- Judgement ---------- */
/* Overall judgement: the verdict and one summary written in full. The summary also fills the executive
   summary the report needs, unless that was written separately in the Hub. */
function summaryLines(t) { return String(t || '').split(/\n+/).map(function (x) { return x.replace(/^\s*[-•*]\s*/, '').trim(); }).filter(Boolean); }
var SNIP_LABEL = { '[F]': 'Fact', '[A]': 'Assumption', '[J]': 'Judgement' };
/* Redraws the judgement inside the report area, so its sub-tabs and styles stay */
function judgeAgain() { var box = $('#rep-in'); if (box) renderInto(box, tabJudge); else tabJudge(); }
function tabJudge() {
  var a = S.a;
  var heads = draftLines(), dItems = decideItems();
  tabBox().innerHTML = (LG ? '<div class="ex"><div class="ex-a">' : '') + T('<h2>สรุปจากทุก Owner</h2>') + digestHtml() + decideHtml(dItems) + (LG ? '</div><div class="ex-b">' : '') +
    T('<h2>ผลการตัดสินใจ</h2><div class="sq-grid v3">') + VERDICTS.map(function (v) { return '<button class="sq' + (a.verdict === v ? ' on' : '') + '" data-v="' + esc(v) + '" aria-pressed="' + (a.verdict === v) + '">' + esc(v) + '</button>'; }).join('') + '</div>' +
    T('<h2><label for="bl">Executive summary</label></h2><p class="small muted">บทวิเคราะห์รวมจากทุก Owner: ข้อสรุป เหตุผล ความเสี่ยง และเงื่อนไข ขึ้นบรรทัดใหม่เมื่อเป็นอีกประเด็น</p>') +
    (heads.length ? '<p class="small muted" style="margin:0 0 6px">' + (chainDone() ? T('Executive เขียนบรรทัดของ Owner ให้เองและอัปเดตเมื่อ Owner คำนวณใหม่ บรรทัดที่คุณเขียนเองจะไม่ถูกแตะ') : T('Executive จะร่างบรรทัดของ Owner ให้เองเมื่อ Owner ทุกตัวส่งผลครบ')) + '</p><button class="sq ghost wide-sq" id="pull" style="margin-bottom:6px">Redraft from Owners</button>' : '') +
    '<textarea id="bl" rows="12">' + esc(execShow(a.bottomLine)) + '</textarea>' +
    '<div class="row" style="margin-top:8px">' + SNIPPETS.map(function (s, i) { return '<button class="chip dash" data-sn="' + i + '">' + esc(SNIP_LABEL[s.trim()] || s.trim()) + '</button>'; }).join('') + '</div>' +
    ojHtml() + ojEnHtml() +
    nextStepHtml(a) +
    T('<h2><label for="nt">บันทึกภายใน</label></h2><textarea id="nt" rows="3">') + esc(a.notes) + '</textarea>' +
    (LG ? '<p class="small muted"><span id="autosave">' : T('<p class="small muted">แตะไมค์บนคีย์บอร์ด Gboard เพื่อพูดแทนพิมพ์ · <span id="autosave">')) + (S.dirty ? T('มีร่างที่ยังไม่บันทึกเข้าระบบ') : '') + '</span></p>' +
    '<div class="sticky-foot sqf"><button class="sq grow" id="save">Save</button><button class="sq main grow" id="toreport">Go to report</button></div>' + (LG ? '</div></div>' : '');
  var setSummary = function (v) {
    v = execStore(v);
    var mirror = JSON.stringify(summaryLines(a.bottomLine)), ex = JSON.stringify((a.exec || []).filter(function (x) { return String(x).trim(); }));
    if (ex === '[]' || ex === mirror) a.exec = summaryLines(v);   // keep a separate executive summary from the Hub as it is
    a.bottomLine = v; saveDraftLocal();
  };
  $$('[data-v]').forEach(function (b) { b.onclick = function () { a.verdict = b.getAttribute('data-v'); saveDraftLocal(); $$('[data-v]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); }; });
  $('#bl').oninput = function () { setSummary(this.value); };
  $$('[data-dg]').forEach(function (b) { b.onclick = function () { S.tab = 'owners'; S.sel = b.getAttribute('data-dg'); drawCase(); }; });
  wireOJ(); wireOJEn();
  if ($('#pull')) $('#pull').onclick = function () { var t = $('#bl'), cur = execStore(t.value), v = mergeAuto(cur, heads); if (v === cur.trim()) return toast(T('บรรทัดของ Owner เป็นฉบับล่าสุดแล้ว')); t.value = execShow(v); setSummary(t.value); toast(T('อัปเดตบรรทัดของ Owner แล้ว แก้ต่อได้เลย')); };
  $$('[data-sn]').forEach(function (b) { b.onclick = function () { var t = $('#bl'); t.value = (t.value ? t.value + '\n' : '') + SNIPPETS[+b.getAttribute('data-sn')]; setSummary(t.value); t.focus(); }; });
  wireNextStep(a);
  $('#nt').oninput = function () { a.notes = this.value; saveDraftLocal(); };
  $('#save').onclick = saveAnswer;
  $('#toreport').onclick = function () { S.tab = 'report'; S.rep = 'pdf'; drawCase(); };
}
function editList(title, key) {
  var arr = S.a[key].length ? S.a[key] : [''];
  return '<h2>' + title + '</h2><div class="list-edit" data-list="' + key + '">' + arr.map(function (v, i) { return '<div class="li"><textarea rows="2" data-li="' + key + ':' + i + '" aria-label="' + esc(title) + T(' ข้อ ') + (i + 1) + '">' + esc(v) + '</textarea><button class="icon" data-del="' + key + ':' + i + T('" aria-label="ลบข้อ ') + (i + 1) + '">✕</button></div>'; }).join('') + '</div><button class="chip dash" data-add="' + key + '">+ Add item</button>';
}
function wireLists() {
  $$('[data-li]').forEach(function (t) { t.oninput = function () { var p = t.getAttribute('data-li').split(':'); while (S.a[p[0]].length <= +p[1]) S.a[p[0]].push(''); S.a[p[0]][+p[1]] = t.value; saveDraftLocal(); }; });
  $$('[data-del]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-del').split(':'); S.a[p[0]].splice(+p[1], 1); saveDraftLocal(); judgeAgain(); }; });
  $$('[data-add]').forEach(function (b) { b.onclick = function () { S.a[b.getAttribute('data-add')].push(''); saveDraftLocal(); judgeAgain(); }; });
}
function cleanAnswer(a) {
  a = clone(a); delete a._oldDraft;
  ['exec', 'judgement', 'risks', 'assumptions', 'checks'].forEach(function (k) { a[k] = a[k].filter(function (x) { return String(x).trim(); }); });
  a.facts = a.facts.filter(function (f) { return String(f.t).trim(); });
  return a;
}
/* stratcomSaveDecision, as the Hub's save, after checking nobody changed the judgement meanwhile.
   Only the judgement fields are laid over the latest answer, so Owner results that came in are kept. */
function saveAnswer(force) {
  var id = S.c.case_id;
  return doWork(T('บันทึก judgement ') + id, 'stratcomSaveDecision', { id: id, casePatch: {} }, { base: S.base, mine: cleanAnswer(S.a), force: force === true }).then(function (r) {
    if (r.queued) return;
    if (r.conflict) return conflictSheet();
    DB.del('draft:' + id); S.dirty = false;
    if (r.result && r.result.case_id) applyCase(r.result);
    toast(T('บันทึกเข้าระบบแล้ว ') + nowText());
    if (r.result && r.result.case_id) drawCase(); else openCase(id, S.tab);
  }, fail);
}
function conflictSheet() {
  sheet(T('<h2>เคสนี้ถูกแก้จากที่อื่น</h2><p>มีคนแก้ judgement ของ ') + esc(S.c.case_id) + T(' จากเว็บ Hub หรือเครื่องอื่นหลังจากคุณเปิดเคส</p>') +
    '<button class="btn primary wide" id="cf-mine">Save my version</button><button class="btn wide" style="margin-top:8px" id="cf-theirs">Open latest (keep my draft)</button><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Cancel</button>');
  $('#cf-mine').onclick = function () { closeSheet(); saveAnswer(true); };
  $('#cf-theirs').onclick = function () { closeSheet(); openCase(S.c.case_id, S.tab); };
}

/* ---------- Answer & close (Quick and Scan only, Top 25 Dec) ----------
   Top picks one of two ways for a Quick or Scan case: Hand off to the Owners, or answer with his Judgement and close.
   The Judgement here is the same one as on the Exec page. Answer & close asks the server for a preview first
   (stratcomAnswerClose with dryRun: who it goes to on LINE and the exact text), shows it in a confirm sheet, and
   only then sends. The server closes the case only after LINE accepts the push. Never queued offline. */
var AC_SIGN = '— ' + 'เอกราช ตั้งสุขเกษมสันติ์' + '\nMeBhumi Advisory';
function acMessage(c, text, paid) {
  return (paid ? 'คำตอบ Quick Check เคส ' : 'คำตอบเบื้องต้น เคส ') + c.case_id + '\n\n' + String(text || '').trim() + '\n\n' + AC_SIGN;
}
function acClosed(c) { var x = sc().answer_close || null; return x && x.sent_at ? x : null; }
/* Rounds (Top, 26 Dec): the first answer, then one more after each paid Quick Check. Each paid answer is one round;
   free replies are not. The server keeps them in stratcom.rounds; a case from before that has only answer_close. */
function acRounds(c) {
  var st = sc(); if (Array.isArray(st.rounds) && st.rounds.length) return st.rounds;
  var x = acClosed(c); if (!x) return [];
  var out = [{ kind: 'free', at: x.sent_at, message: x.message }];
  if (x.paid_sent_at) out.push({ kind: 'quick', at: x.paid_sent_at, message: x.paid_message, price: (acOffer(c) || {}).price });
  return out;
}
function acPaidOpen(c) {
  var o = acOffer(c); if (!acClosed(c) || !o || o.service !== 'quick' || String(c.payment_status || '') !== 'paid') return false;
  return !acRounds(c).some(function (r) { return r.kind === 'quick' && new Date(r.at) >= new Date(o.sent_at); });
}
function acPaidAdvisory(c) { var o = acOffer(c); return !!o && o.service === 'advisory' && String(c.payment_status || '') === 'paid'; }
function acLocked(c) { return !!acClosed(c) && !acPaidOpen(c) && !acPaidAdvisory(c); }
function acRoundsHtml(c) {
  var n = 0, list = acRounds(c).map(function (r) { return { r: r, name: r.kind === 'quick' ? 'Quick Check · round ' + (++n) + (r.price ? ' · ' + Number(r.price).toLocaleString('en-US') + T(' บาท') : '') : 'Free answer' }; });
  return list.reverse().map(function (x) {
    return '<div class="ac-done"><div class="ac-k">' + esc(x.name) + T('</div><div class="small muted">ส่งทาง LINE ') + esc(judgeTime(x.r.at) || x.r.at) + '</div></div><div class="ac-bubble">' + esc(x.r.message || '') + '</div>';
  }).join('');
}
function tabQuick() {
  var c = S.c, done = acClosed(c), paidOpen = acPaidOpen(c), ops = sc().opinions || [];
  var hist = ops.length ? T('<h2>ความเห็นที่เคยส่ง</h2>') + ops.slice().reverse().map(function (o) { return '<div class="card small"><div class="muted">' + esc(o.at || o.sent_at || '') + '</div><div style="white-space:pre-line">' + esc(o.opinion || o.text || (typeof o === 'string' ? o : '')) + '</div></div>'; }).join('') : '';
  var sentHtml = done ? T('<h2>คำตอบที่ส่งแล้ว</h2>') + acRoundsHtml(c) : '';
  if (done && !paidOpen) {
    var offerAfter = !acPaidAdvisory(c);
    tabBox().innerHTML = LG ? '<div class="ex"><div class="ex-a"><div id="ibc"></div>' + sentHtml + hist + '</div><div class="ex-b">' + acOfferHtml(c) + '</div></div>' : '<div id="ibc"></div>' + acOfferHtml(c) + sentHtml + hist;
    if (offerAfter) wireOffer(c);
    inboxCase(c);
    return;
  }
  var rd = S.rdText || (S.rdText = {}), t = paidOpen ? (rd[c.case_id] || '') : ojText(S.a);   // a paid round starts empty, not with the last answer
  var waitPay = !!(acOffer(c) && acOffer(c).sent_at) || /awaiting_slip|slip_uploaded|^paid$/.test(String(c.payment_status || ''));
  tabBox().innerHTML = (LG ? '<div class="ex"><div class="ex-a">' : '') + '<div id="ibc"></div>' + (waitPay ? acOfferHtml(c) : '') + '<p class="small muted"' + (waitPay ? ' style="margin-top:14px"' : '') + '>' + (paidOpen ? T('ลูกค้าจ่าย Quick Check แล้ว ส่งคำตอบรอบนี้ทาง LINE ได้ 1 ครั้ง') : T('ตอบลูกค้าด้วย Judgement ของคุณแล้วจบเคส ไม่ต้องส่ง Owner คำตอบไปถึงลูกค้าทาง LINE ทันทีที่กดยืนยัน')) + '</p>' +
    T('<label class="f" for="ac-text">Judgement ของคุณ</label><textarea id="ac-text" rows="7" maxlength="4000" placeholder="คำตอบถึงลูกค้า เช่น ข้อสรุป เงื่อนไข และสิ่งที่ควรตรวจต่อ">') + esc(t) + '</textarea>' +
    '<p class="small muted" style="margin:4px 0 0">' + (paidOpen ? '' : T('ข้อความเดียวกับ Judgement ในหน้า Executive ')) + T('ระบบเติมหัวข้อเคสและชื่อคุณให้</p>') +
    '<div id="ac-err" class="banner warn" role="alert" hidden style="margin-top:10px"></div>' +
    '<button class="sq main wide-sq" id="ac-go" style="margin-top:12px;width:100%">Send on LINE & close</button>' +
    (LG ? '</div><div class="ex-b">' : '') + (waitPay ? '' : acOfferHtml(c)) + (paidOpen ? sentHtml : '') + hist + (LG ? '</div></div>' : '');
  inboxCase(c);
  var ta = $('#ac-text'), err = $('#ac-err');
  ta.oninput = function () { if (paidOpen) { rd[c.case_id] = this.value; return; } ojSet(this.value); S.ojEdit = c.case_id; saveDraftLocal(); };
  var showErr = function (m) { err.textContent = m; err.hidden = false; };
  $('#ac-go').onclick = function () {
    var b = this, text = ta.value.trim(); err.hidden = true;
    if (!text) { showErr(T('พิมพ์ Judgement ก่อน แล้วกดส่ง')); ta.focus(); return; }
    if (!navigator.onLine && !DEMO) { showErr(T('ต้องต่ออินเทอร์เน็ตก่อน คำตอบถึงลูกค้าจะไม่เก็บไว้ส่งทีหลัง')); return; }
    var msg = acMessage(c, text, paidOpen);
    b.disabled = true; b.textContent = 'Checking…';
    API.call('stratcomAnswerClose', { id: c.case_id, message: msg, judgement: text, dryRun: true }).then(function (p) {
      b.disabled = false; b.textContent = 'Send on LINE & close';
      p = p || {};
      if (!p.ok) { showErr(p.error || T('ยังส่งทาง LINE ไม่ได้ เคสยังเปิดอยู่')); return; }
      acConfirm(c, msg, text, p);
    }, function (e) {
      b.disabled = false; b.textContent = 'Send on LINE & close';
      var m = (e && e.message) || '';
      showErr(/unknown|not allowed|ไม่รู้จัก|no such/i.test(m) ? T('ระบบหลังบ้านยังไม่รองรับการส่ง LINE จากหน้านี้ เคสยังเปิดอยู่ ไม่มีอะไรส่งออกไป') : T('เช็กผู้รับไม่สำเร็จ: ') + (m || T('เกิดข้อผิดพลาด')) + T(' ยังไม่ได้ส่ง'));
    });
  };
  wireOffer(c);
}
/* Offer Quick Check (Top, 25 Dec): instead of silently marking the case as paid work, send the customer an offer on
   LINE with the price and PromptPay from Config. The case waits for the slip; Top presses Mark paid when it is in. */
function acOffer(c) { return sc().upgrade_offer || null; }
function acOfferHtml(c) {
  var pay = String(c.payment_status || ''), off = acOffer(c);
  if (acLocked(c) && !/awaiting_slip|slip_uploaded/.test(pay)) return '<div class="ac-pay"><div class="ac-k ih">' + ico('tag') + T('<span>Next question</span></div><div class="small muted" id="of-next">ถ้าคำถามใหม่เป็นงาน ตั้งราคาแล้วส่งข้อเสนอให้ลูกค้าทาง LINE</div>') +
    '<button class="btn wide" style="margin-top:8px" id="of-go">Set price</button></div>';
  if (pay === 'paid') return '<div class="ac-pay"><div class="ac-k ih">' + ico('paid') + '<span>Paid' + (off && off.service === 'advisory' ? ' · Full Advisory' : off ? ' · Quick Check' : '') + T('</span></div><div class="small muted">ลูกค้าจ่ายแล้ว เลือก Hand off หรือตอบได้เลย</div></div>');
  if ((off && off.sent_at) || /awaiting_slip|slip_uploaded/.test(pay)) return '<div class="ac-pay"><div class="ac-k ih">' + ico('send') + '<span>' + (off && off.sent_at ? 'Offer sent · ' + (off.service === 'advisory' ? 'Full Advisory' : 'Quick Check') + ' · waiting for payment' : 'Waiting for payment') + '</span></div><div class="small muted">' +
    (off && off.sent_at ? esc(judgeTime(off.sent_at) || off.sent_at) + (off.price ? ' · ' + esc(Number(off.price).toLocaleString('en-US')) + T(' บาท') : '') : T('ลูกค้าเลือกงานจ่ายเงินตอนส่งเคส')) + (pay === 'slip_uploaded' ? T(' · ลูกค้าแนบสลิปแล้ว') : '') + '</div>' +
    '<div id="of-err" class="banner warn" role="alert" hidden style="margin:8px 0 0"></div><div class="row" style="margin-top:8px"><button class="btn grow" id="of-again">' + (off && off.sent_at ? 'Send again' : 'Send offer') + '</button><button class="btn primary grow" id="of-paid">Mark paid</button></div></div>';
  return '<div class="ac-pay"><div class="ac-k ih">' + ico('tag') + T('<span>Paid work</span></div><div class="small muted">เสนอ Quick Check (ตอบทางแชทแบบเร่งด่วน) หรือ Full Advisory พร้อมราคาและ PromptPay ให้ลูกค้าทาง LINE เคสจะรอจนลูกค้าจ่าย</div>') +
    '<div id="of-err" class="banner warn" role="alert" hidden style="margin:8px 0 0"></div><button class="btn wide" style="margin-top:8px" id="of-go">Offer paid work</button></div>';
}
function wireOffer(c) {
  if ($('#of-go')) $('#of-go').onclick = function () { offerChoose(c); };
  if ($('#of-again')) $('#of-again').onclick = function () { offerChoose(c); };
  if ($('#of-paid')) $('#of-paid').onclick = function () {
    var off = acOffer(c);
    sheet(shHead('paid', T('ลูกค้าจ่ายแล้ว?')) +
      (off && off.sent_at ? '<div class="ac-to"><div><span>' + ico(off.service === 'advisory' ? 'advisory' : 'quick') + T('งาน</span><b>') + (off.service === 'advisory' ? 'Full Advisory' : 'Quick Check') + '</b></div>' + (off.price ? '<div><span>' + ico('tag') + T('ยอดที่เสนอ</span><b>') + esc(Number(off.price).toLocaleString('en-US')) + T(' บาท</b></div>') : '') + '</div>' : '') +
      T('<p class="small muted">กดเมื่อตรวจสลิปและยอดเงินแล้ว เคสจะเป็นงานจ่ายเงินตามที่เสนอ ระบบไม่ส่งข้อความหาลูกค้า</p>') +
      '<div class="sheet-foot"><button class="sq main wide-sq" id="mp-ok">Mark paid</button><button class="btn wide quiet" id="sh-close">Cancel</button></div>');
    $('#sh-x').onclick = closeSheet;
    $('#mp-ok').onclick = function () { closeSheet(); act(T('จ่ายแล้ว ') + c.case_id, 'stratcomMarkPaid', { id: c.case_id }, T('บันทึกว่าจ่ายแล้ว')); };
  };
}
/* Line icons for the paid-work flow (Top, 26 Dec: tidy sheet with line icons). One stroke weight, gold, currentColor. */
var ICO = {
  quick: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M13 7.5l-3 4h3l-2 3.5"/>',
  advisory: '<path d="M4 20h16"/><path d="M6 20V8l6-4 6 4v12"/><path d="M10 20v-5h4v5"/><path d="M9 10h1M14 10h1"/>',
  send: '<path d="M3 11l18-7-7 18-2.5-7.5z"/><path d="M11.5 13.5L21 4"/>',
  paid: '<path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5z"/><path d="M9 12l2 2 4-4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  file: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h5M10 16h5"/>',
  block: '<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  again: '<path d="M20 11a8 8 0 1 0-2.3 6.2"/><path d="M20 5v6h-6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
};
function ico(k, cls) { return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICO[k] || '') + '</svg>'; }
function shHead(icon, title) { return '<div class="sh-head"><h2 class="ih">' + ico(icon) + '<span>' + title + '</span></h2><button class="sh-x" id="sh-x" type="button" aria-label="Close">\u00d7</button></div>'; }
/* Which paid work to offer: Quick Check (price from Config) or Full Advisory (Top types the price for this case). */
var OFFER_SVC = [['quick', 'Quick Check', T('ผู้เชี่ยวชาญตอบด่วนทางแชท')],
  ['advisory', 'Full Advisory', T('ที่ปรึกษาเต็มรูปแบบ นัดคุยได้')]];
function bahtFmt(v) { var n = String(v || '').replace(/[^0-9]/g, '').replace(/^0+/, ''); return n ? Number(n).toLocaleString('en-US') : ''; }
/* g: the customer message being priced (from the inbox), shown on top and marked as handled when the offer is sent. */
function offerChoose(c, g) {
  var key = c.case_id + '|' + (g ? g.msgs.map(function (m) { return m.id; }).join() : '') + '|' + (c.payment_status || '');
  if (S.ofKey !== key) { S.ofKey = key; S.ofAmts = {}; if (g) S.ofSvc = 'quick'; }   // a price typed for one question never carries over to another
  /* Each option has its own price for this case (Top, 26 Dec): Quick Check starts at the Config default (20 บาท), Full Advisory starts empty. */
  var cur = S.ofSvc || 'quick', amts = S.ofAmts || (S.ofAmts = {}), lab = { quick: 'Quick Check', advisory: 'Full Advisory' };
  sheet(shHead(g ? 'tag' : 'send', g ? 'Set price' : 'Offer paid work') + (g ? inboxQuote(g) : '') +
    '<div id="ofs-block" class="of-block" role="alert" hidden></div>' +
    T('<div class="of-list" role="radiogroup" aria-label="เลือกงานที่จะเสนอ">') + OFFER_SVC.map(function (o) {
      return '<label class="of-opt"><input class="sr" type="radio" name="of-svc" value="' + o[0] + '"' + (o[0] === cur ? ' checked' : '') + '>' +
        '<span class="of-ic">' + ico(o[0]) + '</span><span class="of-tx"><b>' + o[1] + '</b><small>' + esc(o[2]) + '</small></span>' +
        '<span class="of-pr" id="of-pr-' + o[0] + '"></span></label>'; }).join('') + '</div>' +
    '<div class="of-amt" id="of-amt-l"><label for="of-amt" id="of-amt-t"></label>' +
    T('<div class="of-amt-box"><input id="of-amt" type="text" inputmode="numeric" autocomplete="off" placeholder="0"><span>บาท</span></div><div class="of-amt-hint small muted" id="of-amt-h"></div></div>') +
    '<div class="sheet-foot"><div id="ofs-err" class="banner warn" role="alert" hidden></div><button class="sq main wide-sq" id="ofs-go">Preview offer</button><button class="btn wide quiet" id="sh-close">Cancel</button></div>');
  $('#sh-x').onclick = closeSheet;
  var svc = function () { var r = document.querySelector('input[name="of-svc"]:checked'); return r ? r.value : 'quick'; };
  var num = function (v) { return Number(String(v || '').replace(/[^0-9]/g, '')); };
  var cfgQuick = 0, round = 0;
  var paint = function () {
    ['quick', 'advisory'].forEach(function (k) { var v = num(amts[k]); $('#of-pr-' + k).innerHTML = v > 0 ? esc(v.toLocaleString('en-US')) + T(' บาท') : T('<span class="muted">ใส่ราคาเอง</span>'); });
    var k = svc(); $('#of-amt-t').textContent = T('ราคา ') + lab[k] + T(' ของเคสนี้');
    $('#of-amt-h').textContent = k === 'quick' && cfgQuick ? (round ? T('รอบที่ ') + round + T(' ของเคสนี้ ') : '') + T('ตั้งต้น ') + cfgQuick.toLocaleString('en-US') + T(' บาท แก้ได้ทุกครั้ง') : '';
  };
  var load = function () { $('#of-amt').value = bahtFmt(amts[svc()]); paint(); };
  $$('input[name="of-svc"]').forEach(function (r) { r.onchange = function () { S.ofSvc = svc(); $('#ofs-err').hidden = true; load(); $('#of-amt').focus(); }; });
  $('#of-amt').oninput = function () { var f = bahtFmt(this.value); this.value = f; amts[svc()] = f.replace(/,/g, ''); paint(); };
  load();
  /* Check up front whether this case can get an offer at all (no LINE customer, Config not filled, already paid).
     The same check returns Quick Check's default price from Config. */
  var go = $('#ofs-go'), blocked = false;
  if (navigator.onLine || DEMO) API.call('stratcomUpgradeOffer', { id: c.case_id, service: 'quick', dryRun: true }).then(function (p) {
    p = p || {}; if (!$('#ofs-block')) return;
    if (p.price > 0) { cfgQuick = Number(p.default_price || p.price); round = Number(p.round) || 0; if (!num(amts.quick)) { amts.quick = String(cfgQuick); if (svc() === 'quick') $('#of-amt').value = bahtFmt(amts.quick); } paint(); }
    if (!p.ok && !p.missing) { blocked = true; var b0 = $('#ofs-block'); b0.innerHTML = ico('block') + T('<div><b>ส่งข้อเสนอเคสนี้ไม่ได้</b><span>') + esc(p.error || T('ระบบไม่ยอมส่งข้อเสนอของเคสนี้')) + '</span></div>'; b0.hidden = false; go.disabled = true; }
  }, function () {});
  go.onclick = function () {
    var b = this, e1 = $('#ofs-err'), k = svc(), amt = num($('#of-amt').value); e1.hidden = true;
    var show = function (m) { e1.textContent = m; e1.hidden = false; };
    if (blocked) return;
    if (!(amt > 0)) { show(T('ใส่ราคา ') + lab[k] + T(' ของเคสนี้ก่อน')); $('#of-amt').focus(); return; }
    if (!navigator.onLine && !DEMO) return show(T('ต้องต่ออินเทอร์เน็ตก่อน ข้อเสนอถึงลูกค้าจะไม่เก็บไว้ส่งทีหลัง'));
    b.disabled = true; b.textContent = 'Checking…';
    API.call('stratcomUpgradeOffer', { id: c.case_id, service: k, amount: amt, dryRun: true }).then(function (p) {
      b.disabled = false; b.textContent = 'Preview offer'; p = p || {};
      if (!p.ok) return show(p.error || T('ยังส่งข้อเสนอไม่ได้'));
      if (Number(p.price) !== amt) return show(T('ระบบหลังบ้านยังใช้ราคา ') + Number(p.price || 0).toLocaleString('en-US') + T(' บาท ไม่ตรงกับที่คุณใส่ ยังไม่ได้ส่ง'));
      offerConfirm(c, p, k, amt, g);
    }, function (e) { b.disabled = false; b.textContent = 'Preview offer'; var m = (e && e.message) || ''; show(/unknown|not allowed|no such/i.test(m) ? T('ระบบหลังบ้านยังไม่รองรับการส่งข้อเสนอ ไม่มีอะไรส่งออกไป') : T('เช็กไม่สำเร็จ: ') + (m || T('เกิดข้อผิดพลาด')) + T(' ยังไม่ได้ส่ง')); });
  };
}
function offerConfirm(c, p, k, amt, g) {
  var who = p.to_name || c.name || T('ลูกค้า'), line = p.to_line_name ? 'LINE: ' + p.to_line_name : 'LINE';
  sheet(shHead('send', 'Send the offer to ' + nmHtml(who) + '?') +
    (p.test ? T('<div class="banner warn"><b>Test mode</b> ข้อความจะไปที่ LINE ของคุณเอง ไม่ถึงลูกค้า</div>') : '') +
    (p.sent_before ? T('<div class="banner warn">เคยส่งข้อเสนอไปแล้วเมื่อ ') + esc(judgeTime(p.sent_before) || p.sent_before) + '</div>' : '') +
    '<div class="ac-to"><div><span>' + ico('user') + T('ถึง</span><b>') + nmHtml(who) + '</b></div><div><span>' + ico('chat') + T('ช่องทาง</span><b>') + esc(line) + '</b></div><div><span>' + ico(k === 'advisory' ? 'advisory' : 'quick') + T('งาน</span><b>') + esc(p.service_name || (k === 'advisory' ? 'Full Advisory' : 'Quick Check')) + '</b></div><div><span>' + ico('tag') + T('ราคา</span><b>') + esc(Number(p.price).toLocaleString('en-US')) + T(' บาท</b></div></div>') +
    exactHtml(p.message || '') +
    T('<p class="small muted">เคสจะรอจนคุณกด Mark paid แล้วจึงเป็นงาน ') + esc(k === 'advisory' ? 'Full Advisory' : 'Quick Check') + '</p>' +
    '<div class="sheet-foot"><div id="ofc-err" class="banner warn" role="alert" hidden></div><button class="sq main wide-sq" id="ofc-ok">Send offer</button><button class="btn wide quiet" id="sh-close">Cancel</button></div>');
  $('#sh-x').onclick = closeSheet;
  $('#ofc-ok').onclick = function () {
    var b = this, e1 = $('#ofc-err'); e1.hidden = true; b.disabled = true; b.textContent = 'Sending…';
    API.call('stratcomUpgradeOffer', { id: c.case_id, service: k, amount: amt, message: p.message, expectTo: p.to_key, msgIds: g ? g.msgs.map(function (m) { return m.id; }) : [] }).then(function (r) {
      r = r || {};
      if (!r.ok || !r.sent) { b.disabled = false; b.textContent = 'Send offer'; e1.textContent = (r.error || T('LINE ไม่รับข้อความ')) + T(' · ยังไม่ได้ส่ง'); e1.hidden = false; return; }
      closeSheet();
      S.ofKey = '';
      toast(r.test ? T('ส่งข้อเสนอเข้า LINE ของคุณแล้ว (ทดสอบ)') : T('ส่งข้อเสนอถึง ') + who + T(' ทาง LINE แล้ว'));
      if (g && !r.test) inboxDrop(g);
      if (!inboxOnCase(c.case_id)) { inboxDraw(); return; }
      if (r.caseData && r.caseData.case_id) applyCase(r.caseData);
      drawCase();
    }, function (e) { b.disabled = false; b.textContent = 'Send offer'; e1.textContent = T('ส่งไม่สำเร็จ: ') + ((e && e.message) || T('เกิดข้อผิดพลาด')); e1.hidden = false; });
  };
}
/* ---------- Customer messages (Top, 26 Dec) ----------
   A Quick or Scan customer writes on LINE: only Top is told, here. Nothing goes to the customer by itself. For each message
   Top picks Reply free (negotiation, scheduling, clearing something up; not counted) or Set price (an offer, one round).
   The round price and the days since the last paid answer are hints, never a block. */
function inboxItems() { return S.inbox || []; }
function inboxFor(id) { return inboxItems().filter(function (g) { return g.case_id === id; }); }
function inboxKey(g) { return g.case_id + '|' + g.msgs[0].id; }
function inboxOnCase(id) { return /^#case\//.test(location.hash) && !!S.c && S.c.case_id === id; }
function inboxDrop(g) { var ids = g.msgs.map(function (m) { return m.id; }); S.inbox = inboxItems().filter(function (x) { return !x.msgs.some(function (m) { return ids.indexOf(m.id) >= 0; }); }); inboxBadge(); }
function inboxBadge() { var el = $('#ibcount'), n = inboxItems().length; if (el) { el.textContent = n || ''; el.setAttribute('aria-label', n ? n + T(' ข้อความรอคุณ') : ''); } }
function inboxLoad() {
  if (!navigator.onLine && !DEMO) return Promise.resolve();
  return API.call('stratcomInbox', {}).then(function (r) {
    if (!r || !r.ok) return;
    S.inbox = r.items || []; inboxBadge(); inboxDraw();
  }, function () {});   // a server without this function yet: the app works as before
}
function inboxMsg(m) {
  if (m.type === 'text') return esc(m.text);
  return '<span class="muted">' + ({ image: T('ลูกค้าส่งรูป เปิดดูใน LINE'), file: T('ลูกค้าส่งไฟล์ ') + esc(m.text) + T(' เปิดดูใน LINE'), location: T('ลูกค้าส่งตำแหน่ง ') + esc(m.text), audio: T('ลูกค้าส่งข้อความเสียง เปิดฟังใน LINE'), video: T('ลูกค้าส่งวิดีโอ เปิดดูใน LINE') }[m.type] || T('ลูกค้าส่งข้อความชนิดอื่น เปิดดูใน LINE')) + '</span>';
}
function inboxQuote(g) { return '<div class="ib-quote"><div class="small muted">' + (g.name || g.line_name ? nmHtml(g.name || g.line_name) : T('ลูกค้า')) + ' · ' + esc(judgeTime(g.last_at)) + '</div>' + g.msgs.map(function (m) { return '<p>' + inboxMsg(m) + '</p>'; }).join('') + '</div>'; }
function inboxHint(g) {
  var i = g.info || {}, h = [], pic = g.msgs.some(function (m) { return m.type === 'image' || m.type === 'file'; });
  if (i.waiting) h.push(pic ? T('รอชำระเงินอยู่ รูปนี้อาจเป็นสลิป เปิดเคสแล้วกด Mark paid') : T('ส่งข้อเสนอแล้ว รอลูกค้าชำระเงิน'));
  else if (i.open_paid) h.push(T('ลูกค้าจ่ายรอบนี้แล้ว รอคำตอบจากคุณ'));
  else if (i.can_offer) h.push(T('ถ้าเป็นงาน: รอบที่ ') + i.round + T(' ตั้งต้น ') + Number(i.price).toLocaleString('en-US') + T(' บาท'));
  if (i.followup && i.followup.until && !i.waiting && !i.open_paid) h.push(i.followup.open ? T('ยังไม่เกิน ') + i.followup.days + T(' วันจากคำตอบล่าสุด') : T('เกิน ') + i.followup.days + T(' วันจากคำตอบล่าสุดแล้ว'));
  if (i.suggest_advisory && i.can_offer && !i.waiting) h.push(T('ตอบในเคสนี้แล้ว ') + i.answered + T(' ครั้ง ลองชวน Full Advisory'));
  return h;
}
function inboxCard(g, inCase) {
  var i = g.info || {}, k = esc(inboxKey(g));
  return '<div class="ib-card" data-ib="' + k + '">' +
    '<div class="ib-top">' + ico('chat') + (inCase ? T('<b>ข้อความใหม่จากลูกค้า</b>') : '<button class="ib-name" data-ib-open="' + esc(g.case_id) + '"><b>' + (g.name || g.line_name ? nmHtml(g.name || g.line_name) : T('ลูกค้า')) + '</b><small>' + esc(g.case_id) + '</small></button>') + '<span class="small muted">' + esc(judgeTime(g.last_at)) + '</span></div>' +
    '<div class="ib-text">' + g.msgs.map(function (m) { return '<p>' + inboxMsg(m) + '</p>'; }).join('') + '</div>' +
    '<div class="ib-hint small muted">' + inboxHint(g).map(esc).join('<br>') + '</div>' +
    '<div class="ib-acts"><button class="sq" data-ib-free="' + k + '">Reply free</button>' +
      (i.can_offer === false ? '<button class="sq main" data-ib-open="' + esc(g.case_id) + '">Answer</button>'
        : i.waiting ? '<button class="sq main" data-ib-open="' + esc(g.case_id) + '">Check payment</button>'
        : '<button class="sq main" data-ib-price="' + k + '">Set price</button>') + '</div>' +
    '<button class="btn wide quiet ib-done" data-ib-done="' + k + '">Already handled</button></div>';
}
function inboxWire(root) {
  var find = function (k) { return inboxItems().filter(function (g) { return inboxKey(g) === k; })[0]; };
  $$('[data-ib-open]', root).forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-ib-open'); if (inboxOnCase(id)) { var t = $('#ac-text') || $('#of-paid'); if (t) { t.scrollIntoView({ block: 'center' }); t.focus(); } return; } location.hash = 'case/' + encodeURIComponent(id) + '/quick'; }; });
  $$('[data-ib-free]', root).forEach(function (b) { b.onclick = function () { var g = find(b.getAttribute('data-ib-free')); if (g) replyFree(g); }; });
  $$('[data-ib-price]', root).forEach(function (b) { b.onclick = function () { var g = find(b.getAttribute('data-ib-price')); if (g) offerChoose(inboxOnCase(g.case_id) ? S.c : { case_id: g.case_id, name: g.name, payment_status: '' }, g); }; });
  $$('[data-ib-done]', root).forEach(function (b) { b.onclick = function () {
    var g = find(b.getAttribute('data-ib-done')); if (!g) return; b.disabled = true;
    API.call('stratcomInboxDone', { id: g.case_id, msgIds: g.msgs.map(function (m) { return m.id; }) }).then(function () { inboxDrop(g); inboxAfter(g.case_id); toast(T('เอาออกจากรายการแล้ว ไม่ได้ส่งอะไรถึงลูกค้า')); }, function (e) { b.disabled = false; fail(e); });
  }; });
}
function inboxAfter(id) { if (inboxOnCase(id)) drawCase(); else inboxDraw(); }
function inboxDraw() {
  var el = $('#ibx'); if (!el) return; var it = inboxItems();
  el.innerHTML = it.length ? T('<h2>ข้อความจากลูกค้า <span class="muted small">') + it.length + T(' รอคุณ</span></h2>') + it.map(function (g) { return inboxCard(g); }).join('') : '';
  inboxWire(el);
}
/* Inside a case: its messages, hints for the next answer, and the free replies so far. */
function inboxCase(c) {
  var draw = function (r) {
    var el = $('#ibc'); if (!el || !S.c || S.c.case_id !== c.case_id) return;
    var i = (r && r.info) || {}, own = inboxFor(c.case_id), f = i.free || {}, h = own.map(function (g) { return inboxCard(g, true); }).join('');
    if (f.used && !acClosed(c)) h += T('<div class="banner warn"><b>ลูกค้าคนนี้ใช้สิทธิ์ฟรีไปแล้ว</b><br>เคส ') + esc(f.last_case) + T(' เปิดฟรีได้อีกตั้งแต่ ') + esc(judgeTime(f.next_at).slice(0, 10)) + T(' คุณจะตอบฟรีอีกก็ได้<button class="sq" id="ib-fu" style="margin-top:8px;width:100%">Tell the customer</button></div>');
    if (r && r.replies && r.replies.length) h += '<details class="ib-hist"><summary>Free replies · ' + r.replies.length + '</summary>' + r.replies.slice().reverse().map(function (x) { return '<div class="ib-quote"><div class="small muted">' + esc(judgeTime(x.at)) + '</div><p>' + inboxMsg({ type: x.type, text: x.asked }) + '</p><p class="ib-ans">' + esc(x.reply) + '</p></div>'; }).join('') + '</details>';
    el.innerHTML = h; inboxWire(el);
    if ($('#ib-fu')) $('#ib-fu').onclick = function () { replyFree(own[0] || { case_id: c.case_id, name: c.name, msgs: [], info: i }, i.texts.free_used); };
    if ($('#of-next') && i.round) $('#of-next').textContent = T('ถ้าคำถามใหม่เป็นงาน ตั้งราคาแล้วส่งข้อเสนอให้ลูกค้าทาง LINE รอบที่ ') + i.round + T(' ตั้งต้น ') + Number(i.price).toLocaleString('en-US') + T(' บาท') + (i.suggest_advisory ? T(' หรือเสนอ Full Advisory เพราะตอบไปแล้ว ') + i.answered + T(' ครั้ง') : '');
  };
  draw(null);
  if (!navigator.onLine && !DEMO) return;
  API.call('stratcomInbox', { id: c.case_id }).then(function (r) {
    if (!r || !r.ok) return;
    S.inbox = inboxItems().filter(function (g) { return g.case_id !== c.case_id; }).concat(r.items || []); inboxBadge(); draw(r);
  }, function () {});
}
function replyFree(g, preset) {
  var who = g.name || g.line_name || T('ลูกค้า'), store = S.rfText || (S.rfText = {}), k = g.case_id + '|' + (g.msgs[0] ? g.msgs[0].id : ''), tx = (g.info && g.info.texts) || {};
  var pre = [['Insert Full Advisory text', tx.advisory], ['Insert free-limit text', tx.free_used]].filter(function (x) { return x[1]; });
  sheet(shHead('chat', 'Reply free') + (g.msgs.length ? inboxQuote(g) : '') +
    T('<div id="rf-test" class="banner warn" hidden><b>Test mode</b> ข้อความจะไปที่ LINE ของคุณเอง ไม่ถึงลูกค้า</div>') +
    T('<label class="f" for="rf-text"><span>ข้อความถึง ') + nmHtml(who) + T('</span></label><textarea id="rf-text" rows="5" maxlength="4000" placeholder="เช่น ตอบเรื่องราคา นัดเวลา หรืออธิบายคำตอบให้ชัดขึ้น">') + esc(preset || store[k] || '') + '</textarea>' +
    (pre.length ? '<div class="ib-pre">' + pre.map(function (x, n) { return '<button class="btn" data-pre="' + n + '">' + x[0] + '</button>'; }).join('') + '</div>' : '') +
    T('<p class="small muted">ไม่คิดเงินและไม่นับรอบ กดแล้วส่งถึงลูกค้าทาง LINE ทันที ตามข้อความด้านบนทุกคำ</p>') +
    '<div class="sheet-foot"><div id="rf-err" class="banner warn" role="alert" hidden></div><button class="sq main wide-sq" id="rf-go">Send free reply</button><button class="btn wide quiet" id="sh-close">Cancel</button></div>');
  $('#sh-x').onclick = closeSheet;
  var ta = $('#rf-text'), e1 = $('#rf-err'), go = $('#rf-go'), show = function (m) { e1.textContent = m; e1.hidden = false; };
  ta.oninput = function () { store[k] = this.value; e1.hidden = true; };
  $$('[data-pre]').forEach(function (b) { b.onclick = function () { ta.value = pre[+b.getAttribute('data-pre')][1]; store[k] = ta.value; ta.focus(); }; });
  API.call('stratcomLineReply', { id: g.case_id, message: '-', dryRun: true }).then(function (p) { if (!$('#rf-go')) return; if (p && !p.ok) { show(p.error); go.disabled = true; } else if (p && p.test) $('#rf-test').hidden = false; }, function () {});
  var idle = function () { go.disabled = false; go.textContent = 'Send free reply'; };
  go.onclick = function () {
    var text = ta.value.trim(); e1.hidden = true;
    if (!text) { show(T('พิมพ์ข้อความก่อน')); ta.focus(); return; }
    if (!navigator.onLine && !DEMO) return show(T('ต้องต่ออินเทอร์เน็ตก่อน ข้อความถึงลูกค้าจะไม่เก็บไว้ส่งทีหลัง'));
    go.disabled = true; go.textContent = 'Sending…';
    API.call('stratcomLineReply', { id: g.case_id, message: text, dryRun: true }).then(function (p) {
      p = p || {};
      if (!p.ok) { idle(); return show(p.error || T('ยังส่งไม่ได้')); }
      if (p.message !== text) { idle(); ta.value = p.message; store[k] = p.message; return show(T('เปลี่ยนชื่อที่ใช้ภายในเป็นชื่อที่ลูกค้าเข้าใจแล้ว อ่านอีกครั้งแล้วกดส่ง')); }
      return API.call('stratcomLineReply', { id: g.case_id, message: p.message, expectTo: p.to_key, msgIds: g.msgs.map(function (m) { return m.id; }) }).then(function (r) {
        r = r || {};
        if (r.handled) { closeSheet(); inboxDrop(g); inboxAfter(g.case_id); toast(r.error); return; }
        if (!r.ok || !r.sent) { idle(); return show((r.error || T('LINE ไม่รับข้อความ')) + T(' · ยังไม่ได้ส่ง')); }
        closeSheet(); delete store[k]; if (!r.test) inboxDrop(g);
        toast(r.test ? T('ส่งเข้า LINE ของคุณแล้ว (ทดสอบ)') : T('ส่งถึง ') + who + T(' แล้ว ไม่นับรอบ')); inboxAfter(g.case_id);
      });
    }).catch(function (e) { idle(); show(T('ส่งไม่สำเร็จ: ') + ((e && e.message) || T('เกิดข้อผิดพลาด')) + T(' เปิด LINE ดูก่อนส่งซ้ำ')); });
  };
}
/* New messages show without reopening: once a minute while the app is on screen, and when it comes back to the front. */
function inboxWatch() {
  var tick = function () { if ((DEMO || AUTH.session) && document.visibilityState === 'visible' && $('#sheet').hidden) inboxLoad(); };
  setInterval(tick, 60000); document.addEventListener('visibilitychange', tick);
}
/* The last look before the answer goes out: who gets it on LINE and the exact text. */
function acConfirm(c, msg, text, p) {
  if (p && typeof p.message === 'string' && p.message.trim()) msg = p.message; // the server's final text (function names in place of Owner names) is what Top approves and what is sent
  var who = p.to_name || c.name || T('ลูกค้า'), line = p.to_line_name ? 'LINE: ' + p.to_line_name : 'LINE';
  sheet(shHead('send', 'Send to ' + nmHtml(who) + ' on LINE?') +
    (p.test ? T('<div class="banner warn"><b>Test mode</b> ข้อความจะไปที่ LINE ของคุณเอง ไม่ถึงลูกค้า และเคสยังไม่ปิด</div>') : '') +
    '<div class="ac-to"><div><span>' + ico('user') + T('ถึง</span><b>') + nmHtml(who) + '</b></div><div><span>' + ico('chat') + T('ช่องทาง</span><b>') + esc(line) + '</b></div><div><span>' + ico('file') + T('เคส</span><b>') + esc(c.case_id) + '</b></div></div>' +
    exactHtml(msg) +
    T('<p class="small muted">เมื่อ LINE รับข้อความแล้ว เคสจะปิดเป็น "ผลพร้อมแล้ว" ส่งแล้วยกเลิกไม่ได้</p>') +
    '<div class="sheet-foot"><div id="acf-err" class="banner warn" role="alert" hidden></div><button class="sq main wide-sq" id="acf-ok">Send & close case</button><button class="btn wide quiet" id="sh-close">Cancel</button></div>');
  $('#sh-x').onclick = closeSheet;
  $('#acf-ok').onclick = function () {
    var b = this, e1 = $('#acf-err'); e1.hidden = true; b.disabled = true; b.textContent = 'Sending…';
    API.call('stratcomAnswerClose', { id: c.case_id, message: msg, judgement: text, expectTo: p.to_key || '' }).then(function (r) {
      r = r || {};
      if (!r.ok || !r.sent) { b.disabled = false; b.textContent = 'Send & close case'; e1.textContent = (r.error || T('LINE ไม่รับข้อความ')) + T(' · ยังไม่ได้ส่ง เคสยังเปิดอยู่'); e1.hidden = false; return; }
      closeSheet();
      S.ojEdit = null; if (S.rdText) delete S.rdText[c.case_id]; clearTimeout(saveDraftLocal.t); DB.del('draft:' + c.case_id); S.dirty = false;
      if (r.caseData && r.caseData.case_id) applyCase(r.caseData);
      toast(r.test ? T('ส่งเข้า LINE ของคุณแล้ว (ทดสอบ) เคสยังเปิดอยู่') : T('ส่งถึง ') + who + T(' ทาง LINE แล้ว ปิดเคสแล้ว'));
      drawCase();
    }, function (e) { b.disabled = false; b.textContent = 'Send & close case'; e1.textContent = T('ส่งไม่สำเร็จ: ') + ((e && e.message) || T('เกิดข้อผิดพลาด')) + T(' · เคสยังเปิดอยู่'); e1.hidden = false; });
  };
}

/* ---------- Report: preview, QA, draft PDF, approve, release ---------- */
function tabReport() {
  var a = S.a, c = S.c, deep = c.tier !== 'scan', qa = S.qa[c.case_id] || (S.qa[c.case_id] = {});
  var unrev = a.sections.filter(function (s) { return secKey(s) !== 'sloq' && s.include !== false && !s.hide && !s.reviewed; });
  var execOk = a.exec.some(function (x) { return String(x).trim(); }) || !!String(a.bottomLine || '').trim();
  var blockers = [], kf = caseIsKF(c), shut = c.status === 'result_ready';
  if (!screened()) blockers.push(T('ยังไม่ผ่าน Triage'));
  if (deep && !execOk) blockers.push(T('ยังไม่ได้เขียนบทสรุป'));
  if (deep && unrev.length) blockers.push(T('ยังไม่ได้ติ๊ก "ตรวจแล้ว" ที่ผลของ ') + unrev.map(function (s) { return ownerName(secKey(s)); }).join(', ') + T(' (ในหน้า Owners)'));
  if (S.dirty) blockers.push(T('มีร่างที่ยังไม่บันทึกเข้าระบบ'));
  if (TR_LANGS[c.report_lang] && jEnTh(c.answer) && jTrState(c.answer, c.report_lang) !== 'ok') blockers.push(T('Judgement ภาษา') + (c.report_lang === 'zh' ? T('จีน') : T('อังกฤษ')) + T('ยังไม่ได้ตรวจ (หน้า Executive)'));
  tabBox().innerHTML = (LG ? '<div class="ex rp2"><div class="ex-a">' : '') + T('<div class="card report"><div class="small muted">ร่างรายงาน ') + esc(c.case_id) + '</div><div style="font-size:22px;font-weight:700">' + esc(a.verdict || T('ยังไม่เลือกผลการตัดสินใจ')) + '</div>' +
    (JSON.stringify(summaryLines(a.bottomLine)) === JSON.stringify((a.exec || []).filter(function (x) { return String(x).trim(); })) ? '' : '<div style="white-space:pre-line">' + esc(roleText(a.bottomLine)) + '</div>') + list(T('บทสรุป'), (a.exec || []).map(function (x) { return typeof x === 'string' ? roleText(x) : x; })) + (ojText(a).trim() ? '<h3>Judgement</h3><div class="jmsg rp-j"><div class="jmsg-text">' + esc(ojText(a)) + '</div>' + (kf ? '' : '<div class="jmsg-foot"><div class="jmsg-who"><img class="jmsg-ph" src="' + EXPERT.photo + '" alt="" width="36" height="36"><div class="jmsg-id"><b>' + esc(EXPERT.name) + '</b>' + (EXPERT.title ? '<small>' + esc(EXPERT.title) + '</small>' : '') + '</div></div></div>') + '</div>' : '') + list(T('ความเสี่ยง'), a.risks) +
    a.sections.filter(function (s) { return s.include !== false && !s.hide && s.headline; }).map(function (s) { return '<h3>' + esc(ROLE[secKey(s)] || ownerName(secKey(s))) + '</h3><div>' + esc(roleText(s.headline)) + '</div>'; }).join('') + '</div>' +
    (LG ? '</div><div class="ex-b">' : '') +
    (SHOW_QA ? T('<h2>ตรวจ QA ก่อนอนุมัติ</h2>') + QA.map(function (q, i) { return '<label class="check"><input type="checkbox" data-qa="' + i + '"' + (qa[i] ? ' checked' : '') + '> ' + esc(q) + '</label>'; }).join('') : '') +
    (blockers.length && !kf ? T('<div class="banner warn" style="margin-top:12px"><b>ยังปล่อยผลไม่ได้:</b><br>') + blockers.map(esc).join('<br>') + '</div>' : '') +
    '<div style="margin-top:12px">' + pickHtml('pdf-lang', [['th', T('ไทย')], ['en', 'English'], ['zh', '中文']], TR_LANGS[c.report_lang] ? c.report_lang : 'th', T('ภาษา PDF')) + '</div><div class="row"><button class="btn grow" id="pdf">Export PDF</button>' + (kf ? '' : '<button class="btn grow" id="appr">' + (a.approved ? 'Unapprove' : 'Approve') + '</button>') + '</div>' +
    (kf ? (S.dirty ? '<div class="banner warn" style="margin-top:12px">' + T('มีร่างที่ยังไม่บันทึกเข้าระบบ') + '</div>' : '') + '<p class="small muted">' + T('งานKF ใช้ภายใน ระบบไม่ส่งถึงลูกค้า และ PDF ไม่มีโลโก้ ชื่อ หรือลายเซ็น MeBhumi') + '</p><button class="btn' + (shut ? '' : ' gold') + ' wide" style="margin-top:8px" id="kf-shut">' + (shut ? 'Reopen job' : 'Close job') + '</button>'
    : T('<label class="check" style="margin-top:8px"><input type="checkbox" id="rel-notify" checked> แจ้งลูกค้าเมื่อปล่อยผล</label>') +
    '<button class="btn gold wide" style="margin-top:8px" id="rel"' + (blockers.length || !a.approved ? ' disabled' : '') + '>Release to client</button>') +
    (c.result_url ? T('<p class="small">ผลที่ปล่อยแล้ว: ') + pdfLinks(c.result_url, T('ผล_') + c.case_id + '.pdf') + '</p>' : '') + '<p class="small" id="pdfout"></p>' + (LG ? '</div></div>' : '');
  $$('[data-qa]').forEach(function (x) { x.onchange = function () { qa[x.getAttribute('data-qa')] = x.checked; }; });
  wirePick(tabBox());
  $('#pdf').onclick = function () {
    var b = this, lang = $('#pdf-lang').value;
    /* open the viewer tab now, inside the tap, so the phone does not block it; it shows the PDF once it is made */
    /* the Home Screen app on iPad and iPhone cannot fill a tab later, so there the PDF opens from the button in the pop-up */
    var win = null, home = navigator.standalone === true; try { win = home ? null : window.open('', '_blank'); if (win) win.document.write(T('<p style="font:16px sans-serif;padding:24px">กำลังสร้าง PDF ') + esc(c.case_id) + '…</p>'); } catch (e) { win = null; }
    b.disabled = true; b.textContent = 'Building…';
    API.call('stratcomGenerateDraftPdf', { id: c.case_id, lang: lang }).then(function (r) {
      b.disabled = false; b.textContent = 'Export PDF';
      var u = typeof r === 'string' ? r : (r && (r.url || r.fileUrl || r.pdfUrl)) || '', name = (r && r.fileName) || ('DRAFT_' + c.case_id + '_' + lang + '.pdf'), L = pdfUrls(u);
      if (!L) { if (win) win.close(); $('#pdfout').textContent = T('สร้างแล้ว ') + name + T(' อยู่ในโฟลเดอร์ Drive ของเคส'); return; }
      if (win) win.location.href = L.view; else if (!home) window.open(L.view, '_blank');
      $('#pdfout').innerHTML = esc(name) + '<br>' + pdfLinks(u, name);
      sheet(T('<h2>PDF พร้อมแล้ว</h2><p class="small muted">') + esc(name) + '</p><a class="btn primary wide" href="' + esc(L.view) + T('" target="_blank" rel="noopener">เปิดดู PDF</a><a class="btn wide" style="margin-top:8px" href="') + esc(L.save) + '" download="' + esc(name) + T('" target="_blank" rel="noopener">บันทึกลงเครื่อง</a><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Close</button>'));
    }, function (e) { if (win) win.close(); b.disabled = false; b.textContent = 'Export PDF'; fail(e); });
  };
  if (kf) {
    $('#kf-shut').onclick = function () {
      var b = this, old = b.textContent; b.disabled = true; b.textContent = 'Saving…';
      doWork((shut ? T('เปิดงานKF อีกครั้ง ') : T('ปิดงานKF ')) + c.case_id, 'adminUpdateCase', { id: c.case_id, patch: { status: shut ? 'in_analysis' : 'result_ready' } }).then(function (r) {
        if (r.queued) { b.disabled = false; b.textContent = old; return; }
        toast(shut ? T('เปิดงานอีกครั้งแล้ว') : T('ปิดงานแล้ว')); openCase(c.case_id, 'report');
      }, function (e) { b.disabled = false; b.textContent = old; fail(e); });
    };
    return;
  }
  $('#appr').onclick = function () { a.approved = !a.approved; saveDraftLocal(); saveAnswer(); };
  $('#rel').onclick = function () {
    var n = $('#rel-notify').checked;
    confirmSheet(T('ปล่อยผล ') + c.case_id + T(' ให้ลูกค้า?'), T('ระบบจะลงชื่อคุณ สร้าง PDF ผล') + (n ? T(' และแจ้งลูกค้า') : T(' โดยไม่แจ้งลูกค้า')) + T(' แก้ภายหลังต้องแจ้งลูกค้าใหม่'), 'Release', function () {
      API.call('stratcomReleaseResult', { id: c.case_id, notifyClient: n }).then(function (r) { if (r && r.caseData && r.caseData.case_id) applyCase(r.caseData); toast(T('ปล่อยผลแล้ว')); drawCase(); }, fail);
    });
  };
}

/* ---------- Case info: status, route, payment, language, map ---------- */
function tabInfo() {
  var c = S.c;
  var pairs = function (map) { return Object.keys(map).map(function (k) { return [k, map[k]]; }); };
  var kf = caseIsKF(c), kst = [['received', STATUS.received], ['in_analysis', STATUS.in_analysis], ['result_ready', T('ปิดงานแล้ว')]];
  var kv = kf ? [[T('ชื่องาน'), kfText(c.name)], [T('ประเภททรัพย์'), kfAsset(c.asset_type)], [T('ทำเล'), c.location_text], [T('ขนาด'), c.size_value ? c.size_value + ' ' + kfUnit(c.size_unit) : ''], [T('หน้ากว้าง'), c.frontage_m ? c.frontage_m + T(' ม.') : ''], [T('ผังเมือง'), c.zone_text], [T('แพ็กเกจ'), T('งานKF')]]
    : [[T('ชื่อลูกค้า'), c.name], [T('อีเมล'), c.email], [T('ประเภททรัพย์'), c.asset_type], [T('ทำเล'), c.location_text], [T('ขนาด'), c.size_value ? c.size_value + ' ' + c.size_unit : ''], [T('หน้ากว้าง'), c.frontage_m ? c.frontage_m + T(' ม.') : ''], [T('ราคา'), c.price_value], [T('แพ็กเกจ'), c.tier_raw || c.tier], ['Triage', c.excluded_check]];
  tabBox().innerHTML = '<div class="card">' + kv.filter(function (x) { return x[1]; }).map(function (x) { return '<div class="kv"><span>' + esc(x[0]) + '</span><span>' + (x[1] === c.name && !kf ? nmHtml(x[1]) : esc(x[1])) + '</span></div>'; }).join('') + T('<div id="geo-box" class="small muted" style="margin-top:8px">กำลังหาพิกัด…</div></div>') +
    pickHtml('st', kf ? kst : pairs(STATUS), c.status, T('สถานะ')) +
    (kf ? '' : pickHtml('rt', nextOpts(c), c.route_to || '', T('เส้นทางบริการ'), c.route_to && ROUTES[c.route_to] ? T('ค่าเดิม: ') + ROUTES[c.route_to] + T(' (ยังเก็บไว้ จนกว่าจะเลือกใหม่)') : '') +
    pickHtml('py', pairs(PAY), c.payment_status || 'n/a', T('การชำระเงิน'))) +
    pickHtml('lg', [['th', T('ไทย')], ['en', 'English'], ['zh', '中文']], c.report_lang || 'th', T('ภาษารายงาน')) +
    '<button class="btn primary wide" id="upd">Save case info</button>' +
    (screened() ? '<button class="btn wide" style="margin-top:8px" id="tri-redo">Exclude this case</button>' : '');
  wirePick(tabBox());
  $('#upd').onclick = function () {
    var patch = { status: $('#st').value, report_lang: $('#lg').value };
    if (!kf) { patch.route_to = $('#rt').value; patch.payment_status = $('#py').value; }
    doWork(T('ข้อมูลเคส ') + c.case_id, 'adminUpdateCase', { id: c.case_id, patch: patch }).then(function (r) { if (!r.queued) { toast(T('บันทึกแล้ว')); openCase(c.case_id, 'info'); } }, fail);
  };
  if ($('#tri-redo')) $('#tri-redo').onclick = function () { confirmSheet(T('ตัดเคส ') + c.case_id + T(' ออก?'), T('เคสจะไม่ถูกส่งให้ Owner'), 'Exclude', function () { act(T('ตัดเคส ') + c.case_id, 'stratcomSetExcludedCheck', { id: c.case_id, excludedCheck: 'checked by Top: excluded' }, T('ตัดเคสออกแล้ว')); }); };
  API.call('stratcomGetCaseGeo', c.case_id).then(function (g) {
    var el = $('#geo-box'); if (!el) return;
    var p = (g && (g.point || g.geo || g.site)) || g || {};
    var lat = Number(p.lat || p.latitude), lng = Number(p.lng || p.lon || p.longitude);
    el.innerHTML = isFinite(lat) && isFinite(lng) && lat && lng ? '<a id="geo" href="https://www.google.com/maps?q=' + lat + ',' + lng + T('" target="_blank" rel="noopener">เปิดแผนที่ ') + lat.toFixed(5) + ', ' + lng.toFixed(5) + '</a>' : T('ยังไม่มีพิกัดของเคสนี้');
  }, function () { var el = $('#geo-box'); if (el) el.textContent = T('โหลดพิกัดไม่ได้'); });
}

/* ---------- Marq: the client's record and activity log ---------- */
function tabMarq() {
  var c = S.c;
  tabBox().innerHTML = T('<label class="f">อีเมลลูกค้า<input id="mq-email" type="email" value="') + esc(c.email || '') + '"></label><button class="btn wide" id="mq-go">Search Marq</button><div id="mq-out"></div><a class="mq-all" href="#marq">Search all clients in Marq ›</a>' +
    T('<h2>บันทึกกิจกรรม</h2>') + pickHtml('mq-type', MQ_TYPES, 'Call', T('ประเภท')) +
    T('<label class="f">สรุป<textarea id="mq-sum" rows="3"></textarea></label><div class="grid2"><label class="f">สิ่งที่ต้องทำต่อ<input id="mq-next"></label><label class="f">วันที่ต้องทำ<input id="mq-nextd" type="date"></label></div>') +
    '<button class="btn primary wide" id="mq-save">Log activity</button>';
  var person = '';
  $('#mq-go').onclick = function () {
    var b = this, em = $('#mq-email').value.trim(); if (!em) return toast(T('ใส่อีเมลก่อน'));
    b.disabled = true; b.textContent = 'Searching…';
    API.call('stratcomMarqSearchByEmail', em).then(function (r) {
      b.disabled = false; b.textContent = 'Search Marq'; r = r || {};
      var ppl = r.rows || r.people || r.persons || r.contacts || r.results || r.items || [], acts = r.activities || r.recent || [];
      if (ppl[0]) person = ppl[0].person_id || ppl[0].id || '';
      $('#mq-out').innerHTML = T('<p class="small muted">พบ ') + esc(nOf(r.total !== undefined ? r.total : ppl.length, T('รายการ'))) + '</p>' + ppl.map(function (p) { var pid = p.person_id || p.id || ''; return '<button class="card mq-row" data-person="' + esc(pid) + '"' + (pid ? '' : ' disabled') + '><div class="mq-n"><b>' + nmHtml(p.name || p.display_name || p.email) + '</b><span class="mq-go" aria-hidden="true">›</span></div><div class="small muted">' + esc(pid) + ' · ' + esc(p.company || p.org || p.stage || '') + '</div><div class="small mq-hint">Tap for phone, email and Book in SLOQ</div></button>'; }).join('') +
        (acts.length ? T('<h2>กิจกรรมล่าสุด</h2>') + acts.slice(0, 10).map(function (x) { return '<div class="card small"><div class="muted">' + esc(x.date || x.at || '') + ' · ' + esc(x.type || '') + '</div>' + esc(x.summary || '') + '</div>'; }).join('') : '');
      $$('#mq-out [data-person]').forEach(function (x) { x.onclick = function () { location.hash = 'marq/' + encodeURIComponent(x.getAttribute('data-person')); }; });
    }, function (e) { b.disabled = false; b.textContent = 'Search Marq'; fail(e); });
  };
  wirePick(tabBox());
  $('#mq-save').onclick = function () {
    var s = $('#mq-sum').value.trim(); if (!s) return toast(T('ใส่สรุปก่อน'));
    var d = new Date(), today = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    var b = this;
    doWork('Marq ' + c.case_id, 'stratcomMarqSaveActivity', { person_id: person, email: $('#mq-email').value.trim(), case_id: c.case_id, type: $('#mq-type').value, summary: s, next_action: $('#mq-next').value.trim(), next_action_date: $('#mq-nextd').value, date: today }).then(function (r) {
      if (r.queued) return; toast(T('บันทึกกิจกรรมแล้ว')); $('#mq-sum').value = ''; $('#mq-next').value = ''; if (person || $('#mq-email').value) $('#mq-go').click();
    }, fail);
  };
}

/* ---------- Marq: search the client database (Marq_DB People), call or email, book in SLOQ ----------
   Contacts come from the server only while the app is open; nothing about a client is kept on the phone. */
var MQ = { q: '', pri: '', st: '', res: null, key: '', err: null, old: false, stale: false, top: 0, pb: '' };
function mqMissing(e) { return !!e && (e.code === 'not_allowed' || /not.?allowed|unknown function|ไม่รู้จัก/i.test(String(e.message || ''))); }
function mqDigits(s) { return String(s || '').replace(/\D/g, ''); }
function mqToday() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
var MQ_STATUS = { 'New': 'New', 'To verify': 'To verify', 'Verified': 'Verified', 'Contacted': 'Contacted', 'Engaged': 'Engaged', 'Client': 'Client', 'Do not contact': 'Do not contact' };
function mqTags(p) {
  var t = [];
  if (p.priority) t.push('<span class="mq-p p' + esc(p.priority) + '">' + esc(p.priority) + '</span>');
  if (p.status) t.push('<span class="mq-st' + (p.status === 'Do not contact' ? ' no' : '') + '">' + esc(MQ_STATUS[p.status] || p.status) + '</span>');
  if (p.next) t.push('<span class="mq-nx' + (String(p.next) <= mqToday() ? ' due' : '') + T('">ติดตาม ') + esc(p.next) + '</span>');
  return t.join('');
}
/* Clients is seen through a "lens": the general score, a campaign, or an analysis that has not been started yet.
   The lens, tier, filter, search and place in the list stay when the person moves between Clients, Campaigns and a client. */
function showMarq() {
  if (!CP.on) { view('Marq', '', '<p class="muted">กำลังโหลด…</p>'); var go0 = cpHere(); return cpLoad().then(function () { if (go0()) showMarq(); }); }
  var here = cpHere(), top = MQ.top || 0, tag = {};
  view('Marq', 'ค้นหาลูกค้า ติดต่อ และนัดผ่าน SLOQ', cpSwitch(0) + '<div id="mq-lb"></div><form id="mq-f" class="mq-search" role="search" autocomplete="off"><input id="mq-q" type="search" enterkeyhint="search" placeholder="ชื่อ บริษัท เบอร์โทร หรืออีเมล" aria-label="ค้นหาลูกค้า" value="' + esc(MQ.q) + '"><button class="btn primary" id="mq-go">Search</button></form>' +
    '<div class="tabs mq-tr" id="mq-tr" role="group" aria-label="กรองตามลำดับความสำคัญ"></div><div id="mq-st"></div><div id="mq-list"></div>');
  Splash.done();
  var key = function () { return [CP.lens, CP.lens === 'pre' ? CP.draft.v : '', MQ.pri, MQ.st, MQ.q].join('|'); };
  /* how: '' new list, 'more' next page, 'quiet' the same rows again after a contact was logged */
  var go = function (how) {
    if (!CP.lens && !MQ.q && !MQ.pri) { MQ.res = null; MQ.err = null; draw(); return; }
    var b = $('#mq-go'), my = tag = {}, k = key(), old = MQ.res, n = old ? old.rows.length : 0, off = how === 'more' ? n : 0;
    if (!how) { MQ.res = null; MQ.top = 0; bar(); b.disabled = true; b.textContent = 'Searching…'; $('#mq-list').innerHTML = '<p class="muted small">กำลังค้นหา…</p>'; }
    var ask = CP.lens ? cpApi('list', Object.assign(CP.lens === 'pre' ? { pre: CP.draft.args } : { id: CP.lens }, { tier: MQ.pri, state: MQ.st, q: MQ.q, offset: off, limit: how === 'quiet' ? Math.max(30, n) : 30 }))
      : API.call('stratcomMarqSearch', { q: MQ.q, priority: MQ.pri, offset: off });
    ask.then(function (r) {
      r = r || {}; var rows = r.rows || [];
      ok({ total: r.total || rows.length, rows: how === 'more' ? old.rows.concat(rows) : rows, inside: r.inside, n: r.n, st: r.st }, false);
    }, function (e) {
      if (!CP.lens && mqMissing(e) && /@/.test(MQ.q)) {   // the server is still the older one: only an exact email search exists there
        return API.call('stratcomMarqSearchByEmail', MQ.q).then(function (r) {
          var ppl = (r && (r.rows || r.people || r.results)) || [];
          ok({ total: ppl.length, rows: ppl.map(function (p) { return { id: p.id || p.person_id, name: p.name || p.email, company: p.company || '', position: p.position || '', priority: p.priority, status: p.status || p.stage || '', next: p.next }; }) }, true);
        }, bad);
      }
      bad(e);
    });
    function ok(res, isOld) { if (tag !== my || !here()) return; MQ.res = res; MQ.key = k; MQ.err = null; MQ.old = isOld; MQ.stale = false; done(); }
    function bad(e) { if (tag !== my || !here()) return; if (how) { fail(e); draw(); return; } MQ.err = e; MQ.res = null; done(); }
    function done() { b.disabled = false; b.textContent = 'Search'; draw(); }
  };
  /* Tier tabs and contact filters, with the number of people behind each one. */
  function bar() {
    var r = MQ.res || {}, n = CP.lens && r.n, all = n ? n.A + n.B + n.C : 0;
    $('#mq-tr').innerHTML = [['', 'ทั้งหมด'], ['A', 'A'], ['B', 'B'], ['C', 'C']].map(function (x) { return '<button class="' + (MQ.pri === x[0] ? 'on' : '') + '" aria-pressed="' + (MQ.pri === x[0]) + '" data-pri="' + x[0] + '">' + x[1] + (CP.lens ? '<small>' + (n ? cpN(x[0] ? n[x[0]] : all) : '…') + '</small>' : '') + '</button>'; }).join('');
    $$('[data-pri]').forEach(function (b) { b.onclick = function () { MQ.pri = b.getAttribute('data-pri'); MQ.q = $('#mq-q').value.trim(); cpSave(); bar(); go(''); }; });
    $('#mq-st').innerHTML = CP.lens && CP.lens !== 'pre' ? '<div class="cp-ch" role="group" aria-label="กรองตามผลการติดต่อ">' + CP_ST.map(function (x) { return '<button class="chip' + (MQ.st === x[0] ? ' on' : '') + '" aria-pressed="' + (MQ.st === x[0]) + '" data-st="' + x[0] + '">' + x[1] + (r.st ? ' ' + cpN(r.st[x[0]]) : '') + '</button>'; }).join('') + '</div>' : '';
    $$('[data-st]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-st'); MQ.st = MQ.st === v ? '' : v; MQ.q = $('#mq-q').value.trim(); cpSave(); bar(); go(''); }; });
  }
  function lens() {
    var el = $('#mq-lb'); if (!el) return;
    var o = [['', 'คะแนนลูกค้าทั่วไป']].concat(CP.draft ? [['pre', 'ผลวิเคราะห์ที่ยังไม่เริ่มงาน: ' + CP.draft.args.goal]] : []).concat((CP.camps || []).filter(function (c) { return c.status !== 'Closed' || c.id === CP.lens; }).map(function (c) { return [c.id, c.name]; }));
    if (CP.lens && !o.some(function (x) { return x[0] === CP.lens; })) o.push([CP.lens, CP.lname || CP.lens]);
    var cur = o.filter(function (x) { return x[0] === CP.lens; })[0];
    el.innerHTML = '<div class="pk mq-lens' + (CP.lens ? ' on' : '') + '"><div class="pk-t" id="mq-lens-t">ดูลำดับ A, B, C ตาม</div><input type="hidden" id="mq-lens" value="' + esc(CP.lens) + '"><div class="pk-list" data-pk="mq-lens"><button type="button" class="pk-cur" aria-expanded="false" aria-labelledby="mq-lens-t mq-lens-v"><span id="mq-lens-v">' + esc(cur[1]) + '</span>' + ico('down') + '</button><div class="pk-opts" role="listbox" aria-labelledby="mq-lens-t" hidden>' +
      o.map(function (x) { var y = x[0] === CP.lens; return '<button type="button" class="pk-o' + (y ? ' on' : '') + '" role="option" aria-selected="' + y + '" data-pv="' + esc(x[0]) + '"><span>' + esc(x[1]) + '</span>' + ico('check') + '</button>'; }).join('') + '</div></div>' +
      (CP.lens === 'pre' ? '<a class="mq-all" href="#marq/campaigns/new">กลับไปเริ่มงานนี้ ›</a>' : '') + '</div>';
    wirePick(el);
    $('#mq-lens').onchange = function () { var v = this.value; if (v === CP.lens) return; cpLens(v, (o.filter(function (x) { return x[0] === v; })[0] || [])[1]); MQ.q = $('#mq-q').value.trim(); lens(); bar(); go(''); };
  }
  function draw() {
    var el = $('#mq-list'); if (!el) return; bar();
    if (MQ.err) {
      el.innerHTML = mqMissing(MQ.err) ? '<div class="banner warn"><b>ยังค้นจากชื่อหรือเบอร์โทรไม่ได้</b><br>ระบบหลังบ้าน (Stratcom App API) ยังไม่ได้อัปเดตให้ค้นฐานลูกค้า ตอนนี้ค้นด้วยอีเมลแบบเต็มได้อย่างเดียว</div>'
        : '<p class="bad small">' + esc(MQ.err.message || 'ค้นหาไม่สำเร็จ') + '</p>';
      return;
    }
    if (!MQ.res) { el.innerHTML = '<p class="muted small mq-hint">พิมพ์ชื่อ นามสกุล บริษัท เบอร์โทร (อย่างน้อย 4 ตัว) หรืออีเมล แล้วกด Search<br>หรือแตะ A, B, C เพื่อดูรายชื่อที่คะแนนสูงสุด</p>'; return; }
    var rows = MQ.res.rows, t = Number(MQ.res.total || 0), out = CP.lens && MQ.res.inside < t ? t - MQ.res.inside : 0;
    el.innerHTML = '<p class="small muted">พบ ' + cpN(t) + ' คน' + (out ? ' อยู่ในงานนี้ ' + cpN(MQ.res.inside) + ' คน' : CP.lens ? ' เรียงจากคนที่ควรติดต่อก่อน' : '') + (rows.length < t ? ' แสดง ' + cpN(rows.length) + ' คนแรก' : '') + '</p>' +
      (MQ.old ? '<div class="banner warn small">ผลจากการค้นด้วยอีเมล เบอร์โทรจะแสดงเมื่ออัปเดตระบบหลังบ้านแล้ว</div>' : '') +
      (rows.length ? rows.map(function (p) {
        if (CP.lens && p.tier) return cpRow(p, 'data-person');
        return '<button class="card mq-row" data-person="' + esc(p.id) + '"><div class="mq-n"><b>' + esc(p.name || '(ไม่มีชื่อ)') + '</b><span class="mq-go" aria-hidden="true">›</span></div>' +
          ((p.position || p.company) ? '<div class="small muted">' + esc([p.position, p.company].filter(Boolean).join(' · ')) + '</div>' : '') +
          (CP.lens ? '<div class="small muted">ไม่อยู่ในรายชื่อของงานนี้ · คะแนนทั่วไป ' + esc(p.priority) + (p.status === 'Do not contact' ? ' · ห้ามติดต่อ' : '') + '</div>' : '<div class="mq-tags">' + mqTags(p) + '</div>') + '</button>';
      }).join('') : '<p class="muted small">' + (MQ.q ? 'ไม่พบลูกค้าที่ตรงกับคำค้น ลองพิมพ์ให้สั้นลง หรือค้นด้วยชื่อบริษัท' : 'ยังไม่มีใครอยู่ในตัวกรองนี้') + '</p>') +
      (rows.length < t ? '<button class="btn wide" id="mq-more">Show more</button>' : '');
    $$('[data-person]').forEach(function (b) { b.onclick = function () {
      var id = encodeURIComponent(b.getAttribute('data-person')); MQ.pb = ''; MQ.top = $('#view').scrollTop;
      if (CP.lens && CP.lens !== 'pre') { CP.from = 'clients'; cpGo(CP.lens + '/' + id); } else location.hash = 'marq/' + id;
    }; });
    if ($('#mq-more')) $('#mq-more').onclick = function () { this.disabled = true; this.textContent = 'Loading…'; go('more'); };
  }
  $('#mq-f').onsubmit = function (e) { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); MQ.q = $('#mq-q').value.trim(); cpSave(); go(''); };
  lens(); bar();
  if (MQ.res && MQ.key === key()) { draw(); $('#view').scrollTop = top; MQ.top = top; if (MQ.stale) go('quiet'); } else go('');
  $('#view').onscroll = function () { if (here() && $('#mq-list')) MQ.top = this.scrollTop; };
  if (!CP.camps) cpApi('boot').then(function (r) { CP.topics = r.topics; CP.camps = r.campaigns; if (here() && $('#mq-lens') && $('.mq-lens .pk-opts').hidden) lens(); }, function () {});
}

function mqName(p) { return p.name || [p.title, p.first_name, p.last_name].filter(Boolean).join(' ').trim() || p.email || p.person_id; }
/* Back from a profile: to the campaign screen it was opened from, else to the Clients list as it was left. */
function mqBack() { var h = MQ.pb || 'marq'; return function () { MQ.pb = ''; location.hash = h; }; }
function showMarqPerson(id) {
  var here = cpHere(), back = mqBack();
  view('Marq', id, '<p class="muted">กำลังเปิดข้อมูลลูกค้า…</p>', back);
  Splash.done();
  cpApi('person', { id: id }).catch(function (e) { if (mqMissing(e)) return API.call('stratcomMarqPerson', id); throw e; }).then(function (r) {
    if (!here()) return;
    drawPerson(r || {});
  }, function (e) {
    if (!here()) return;
    view('Marq', id, mqMissing(e) ? '<div class="banner warn"><b>ยังเปิดข้อมูลติดต่อไม่ได้</b><br>ระบบหลังบ้าน (Stratcom App API) ยังไม่ได้อัปเดตให้เปิดข้อมูลลูกค้า</div>' : '<p class="bad">' + esc(e.message || 'เปิดข้อมูลลูกค้าไม่ได้') + '</p>', back);
  });
}
function drawPerson(r) {
  var p = r.person || {}, name = mqName(p), stop = p.status === 'Do not contact';
  var phones = String(p.mobile || '').split(/[,;\/]+/).map(function (s) { return s.trim(); }).filter(function (s) { return mqDigits(s).length >= 6; });
  var office = String(p.office_tel || '').split(/[,;\/]+/).map(function (s) { return s.trim(); }).filter(function (s) { return mqDigits(s).length >= 6; });
  var emails = String(p.email || '').split(/[,;\s]+/).filter(function (s) { return /@/.test(s); });
  var tel = function (s) { return 'tel:' + s.replace(/[^\d+]/g, ''); };
  var contact = (stop ? '' : phones.map(function (s) { return '<a class="mq-c" href="' + esc(tel(s)) + '"><span>มือถือ</span><b>' + esc(s) + '</b><i>Call</i></a>'; }).join('') +
      office.map(function (s) { return '<a class="mq-c" href="' + esc(tel(s)) + '"><span>ที่ทำงาน</span><b>' + esc(s) + '</b><i>Call</i></a>'; }).join('') +
      emails.map(function (s) { return '<a class="mq-c" href="mailto:' + esc(s) + '"><span>อีเมล</span><b>' + esc(s) + '</b><i>Email</i></a>'; }).join(''));
  var acts = (r.activities || []).slice(0, 8), mates = (r.colleagues || []).slice(0, 6), att = (r.attendances || []);
  var html = '<div class="mq-head"><h2 class="mq-name">' + esc(name) + '</h2>' +
      ((p.position || p.company) ? '<div class="muted">' + esc([p.position, p.company].filter(Boolean).join(' · ')) + '</div>' : '') +
      '<div class="mq-tags">' + ((r.camps || []).length ? '<span>คะแนนทั่วไป ' + esc(p.priority) + '</span>' + mqTags({ status: p.status, next: p.next_action_date }) : mqTags({ priority: p.priority, status: p.status, next: p.next_action_date })) + '</div></div>' +
    (stop ? '<div class="banner warn"><b>ลูกค้าขอไม่ให้ติดต่อ</b><br>ซ่อนเบอร์โทรและการนัดไว้</div>' : '') +
    (contact ? '<div class="mq-contact">' + contact + '</div>' : (stop ? '' : '<p class="muted small">ไม่มีเบอร์โทรหรืออีเมลในฐานข้อมูล</p>')) +
    (p.contactable && p.contactable !== 'Y' && !stop ? '<p class="small muted">ข้อมูลติดต่อยังไม่ได้ยืนยัน (contactable: ' + esc(p.contactable) + ')</p>' : '') +
    '<div class="sq-row mq-acts">' + (stop ? '' : '<button class="sq main" id="mq-book">Book in SLOQ</button>') + '<button class="sq" id="mq-log">Log activity</button></div>' +
    ((r.camps || []).length ? '<h2>Campaigns</h2>' + r.camps.map(function (c) {
      return '<button class="card mq-row" data-camp="' + esc(c.id) + '"><div class="mq-n"><span class="mq-p p' + esc(c.tier) + ' cp-bd">' + esc(c.tier) + '</span><b>' + esc(c.name) + '</b><span class="mq-go" aria-hidden="true">›</span></div><div class="cp-why">' + esc(c.reason) + '</div><div class="small muted">' + esc((c.last ? c.last + ' · ติดต่อแล้ว ' + c.tries + ' ครั้ง' : 'ยังไม่ติดต่อ') + (c.nx ? ' · ติดตาม ' + cpDate(c.nx) : '') + (c.status === 'Closed' ? ' · ปิดแล้ว' : '')) + '</div></button>';
    }).join('') : '') +
    '<h2>Profile</h2><div class="card">' +
      [['กลุ่ม', p.segment], ['คะแนน', p.total_score], ['RE162', p.re162_batches || p.last_re162_batch], ['งานที่เคยมา', p.n_events], ['ยืนยันข้อมูลล่าสุด', p.last_verified_at], ['รหัส', p.person_id]]
        .filter(function (x) { return x[1] !== undefined && x[1] !== null && String(x[1]) !== ''; }).map(function (x) { return '<div class="kv"><span>' + esc(x[0]) + '</span><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>' +
    (p.notes ? '<h2>Notes</h2><div class="card small" style="white-space:pre-line">' + esc(p.notes) + '</div>' : '') +
    '<h2>Activity</h2>' + (acts.length ? acts.map(function (a) { return '<div class="card small mq-act"><div class="muted">' + esc(a.date || '') + ' · ' + esc(a.type || '') + (a.campaignName ? ' · ' + esc(a.campaignName) : '') + '</div>' + esc(a.summary || '') + (a.next_action ? '<div class="muted">ต่อไป: ' + esc(a.next_action) + (a.next_action_date ? ' (' + esc(a.next_action_date) + ')' : '') + '</div>' : '') + '</div>'; }).join('') : '<p class="muted small">ยังไม่มีกิจกรรม</p>') +
    (att.length ? '<h2>Events</h2><p class="small">' + att.slice(0, 12).map(function (a) { return esc(a.event); }).join(' · ') + '</p>' : '') +
    (mates.length ? '<h2>Same company</h2>' + mates.map(function (m) { return '<button class="card mq-row" data-person="' + esc(m.id) + '"><div class="mq-n"><b>' + esc(m.name) + '</b><span class="mq-go" aria-hidden="true">›</span></div><div class="small muted">' + esc(m.position || '') + '</div></button>'; }).join('') : '');
  view('Marq', 'Client · ' + (p.person_id || ''), html, mqBack());
  $$('[data-camp]').forEach(function (b) { b.onclick = function () { CP.from = 'clients'; MQ.pb = ''; cpGo(b.getAttribute('data-camp') + '/' + encodeURIComponent(p.person_id)); }; });
  $$('[data-person]').forEach(function (b) { b.onclick = function () { location.hash = 'marq/' + encodeURIComponent(b.getAttribute('data-person')); }; });
  if ($('#mq-book')) $('#mq-book').onclick = function () { bookSloq(p, name); };
  $('#mq-log').onclick = function () { mqLogSheet(p, name, {}); };
}
/* Pickers in the app's own style instead of the phone's pop-up list (26 Dec). A hidden input keeps the id, so code that
   reads $('#id').value is unchanged, and it keeps the stored value even when that value is not among the choices shown.
   Up to three choices, or five one-word ones: a row of buttons (gold when chosen). Longer lists: a button that opens the list in place. */
function pickHtml(id, opts, v, title, note) {
  var cur = opts.filter(function (x) { return x[0] === v; })[0], n = opts.length;
  var head = '<div class="pk-t" id="' + id + '-t">' + esc(title) + '</div>', hid = '<input type="hidden" id="' + id + '" value="' + esc(v == null ? '' : v) + '">';
  var old = (!cur && v && note) ? '<div class="small muted pk-old">' + esc(note) + '</div>' : '';
  if (n <= 3 || (n <= 5 && opts.every(function (x) { return String(x[1]).length <= 6; }))) return '<div class="pk">' + head + hid + '<div class="sq-grid v3 pk-row" role="radiogroup" aria-labelledby="' + id + '-t" data-pk="' + id + '" style="grid-template-columns:repeat(' + n + ',minmax(0,1fr))">' +
    opts.map(function (x) { var on = x[0] === v; return '<button type="button" class="sq' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-pv="' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>' + old + '</div>';
  return '<div class="pk">' + head + hid + '<div class="pk-list" data-pk="' + id + '"><button type="button" class="pk-cur" aria-expanded="false" aria-labelledby="' + id + '-t ' + id + '-v"><span id="' + id + '-v">' + esc(cur ? cur[1] : T('เลือก')) + '</span>' + ico('down') + '</button>' +
    '<div class="pk-opts" role="listbox" aria-labelledby="' + id + '-t" hidden>' + opts.map(function (x) { var on = x[0] === v; return '<button type="button" class="pk-o' + (on ? ' on' : '') + '" role="option" aria-selected="' + on + '" data-pv="' + esc(x[0]) + '"><span>' + esc(x[1]) + '</span>' + ico('check') + '</button>'; }).join('') + '</div></div>' + old + '</div>';
}
function wirePick(root) {
  $$('[data-pk]', root).forEach(function (g) {
    var id = g.getAttribute('data-pk'), inp = document.getElementById(id), list = g.classList.contains('pk-list'), cur = $('.pk-cur', g), box = $('.pk-opts', g);
    if (cur) cur.onclick = function () { var open = box.hidden; box.hidden = !open; cur.setAttribute('aria-expanded', open); };
    $$('[data-pv]', g).forEach(function (b) { b.onclick = function () {
      inp.value = b.getAttribute('data-pv');
      $$('[data-pv]', g).forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute(list ? 'aria-selected' : 'aria-checked', on); });
      if (list) { document.getElementById(id + '-v').textContent = b.textContent; box.hidden = true; cur.setAttribute('aria-expanded', 'false'); cur.focus(); }
      var old = $('.pk-old', g.parentNode); if (old) old.hidden = true;
      inp.dispatchEvent(new Event('change'));
    }; });
  });
}
/* Next step on the Executive page (Top, 26 Dec): buttons in the app's style, not the phone's pop-up list, and only the
   choices that fit the case, each leading to its real next step. The stored values are the old ones (answer_only,
   sloq_call, quick_check, advisory, decline); an old case holding a value not offered here shows nothing selected.
   Paid Full Advisory: answer only (the report, Go to report below) / follow-up talk (SLOQ).
   Paid Quick Check: answer only (Answer & close) / offer Full Advisory (Offer paid work) / follow-up talk (SLOQ).
   Unpaid Quick Check: offer the price (Offer paid work) / decline.
   Free Scan: answer only (Answer & close) / offer paid work (Offer paid work) / decline.
   Backtest and test cases: nothing that would contact a customer. */
function caseIsTest(c) { return /BACKTEST|\[TEST\]|^MB-TEST/i.test(String(c.case_id || '') + ' ' + String(c.question || '') + ' ' + String(c.name || '')); }
function nextOpts(c) {
  if (caseIsKF(c)) return [['answer_only', T('ตอบอย่างเดียว')]];
  var k = caseKind(c), paid = String(c.payment_status || '') === 'paid', o;
  if (k === 'scan') o = [['answer_only', T('ตอบอย่างเดียว')], ['quick_check', T('เสนองานเสียเงิน')], ['decline', T('ไม่รับ')]];
  else if (k === 'quick') o = paid ? [['answer_only', T('ตอบอย่างเดียว')], ['advisory', T('เสนอ Full Advisory')], ['sloq_call', T('นัดคุยต่อ')]] : [['quick_check', T('เสนอราคา')], ['decline', T('ไม่รับ')]];
  else o = [['answer_only', T('ตอบอย่างเดียว')], ['sloq_call', T('นัดคุยต่อ')]];
  if (caseIsTest(c)) o = o.filter(function (x) { return x[0] === 'answer_only' || x[0] === 'decline'; });
  return o;
}
function nextGo(c, v) {
  if (v === 'sloq_call') return { label: 'Book in SLOQ', icon: 'chat', fn: function () { bookSloqCase(c); } };
  if (v === 'quick_check' || v === 'advisory') return { label: 'Offer paid work', icon: 'send', fn: function () { S.ofSvc = v === 'advisory' ? 'advisory' : 'quick'; offerChoose(c); } };
  if (v === 'answer_only') return caseIsQuick(c) && !caseIsTest(c) ? { label: 'Open Answer & close', icon: 'send', fn: function () { S.tab = 'quick'; history.replaceState(null, '', '#case/' + encodeURIComponent(c.case_id) + '/quick'); drawCase(); } }
    : null; // a paid Full Advisory answer goes out through the report: the Go to report button below
  return null;
}
function nextStepHtml(a) {
  if (caseIsKF(S.c)) return '';   // the next steps are what a customer is offered
  var o = nextOpts(S.c);
  return T('<h2 id="nx-h">ขั้นตอนถัดไป</h2><div class="sq-grid v3 nx" role="radiogroup" aria-labelledby="nx-h" style="grid-template-columns:repeat(') + o.length + ',minmax(0,1fr))">' +
    o.map(function (x) { var on = a.nextStep === x[0]; return '<button class="sq' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-nx="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div id="nx-go"></div>';
}
function wireNextStep(a) {
  if (caseIsKF(S.c)) return;
  var c = S.c, paint = function () {
    $$('[data-nx]').forEach(function (x) { var on = x.getAttribute('data-nx') === a.nextStep; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
    var g = nextOpts(c).some(function (x) { return x[0] === a.nextStep; }) ? nextGo(c, a.nextStep) : null, box = $('#nx-go');
    box.innerHTML = g ? '<button class="btn wide nx-act" id="nx-act">' + ico(g.icon) + '<span>' + esc(g.label) + '</span></button>' : '';
    if (g) $('#nx-act').onclick = function () { if (S.dirty) saveDraftLocal(); g.fn(); };
  };
  $$('[data-nx]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-nx'); a.nextStep = a.nextStep === v ? '' : v; saveDraftLocal(); paint(); }; }); // tap again to clear
  paint();
}
/* SLOQ for a case's client: the same filled-in "create meeting" form as Marq, without the Marq log (the client may not be in Marq_DB). */
function bookSloqCase(c) {
  if (!CFG.sloqUrl) return toast(T('ยังไม่ได้ตั้งลิงก์ SLOQ'));
  var name = String(c.name || 'ลูกค้า').trim(), em = String(c.email || '').split(/[\s,;]+/).filter(function (x) { return /@/.test(x); })[0] || '';
  var guest = '*' + name + (em ? ' – ' + em : '');
  sheet(shHead('chat', T('นัดคุยต่อใน SLOQ')) + T('<label class="f">ชื่อนัด<input id="bk-t" maxlength="80" value="') + esc(('MeBhumi Advisory × ' + name + ' · ' + c.case_id).slice(0, 80)) + '"></label>' +
    T('<label class="f">สถานที่หรือหมายเหตุ<input id="bk-n" maxlength="80" placeholder="เช่น Zoom หรือ ออฟฟิศลูกค้า"></label>') +
    T('<div class="mq-guest"><span class="small muted">ผู้เข้าร่วมที่ใส่ให้ใน SLOQ (ต้องเข้าร่วม)</span><div><b>') + esc(name) + '</b>' + (em ? '<br>' + esc(em) : '') + '</div></div>' +
    T('<p class="small muted">SLOQ เปิดหน้าสร้างนัดที่กรอกไว้แล้ว เลือกวันและช่วงเวลา แล้วกดสร้างนัดใน SLOQ</p>') +
    '<div class="sheet-foot"><button class="sq main wide-sq" id="bk-go">Open SLOQ</button><button class="btn wide quiet" id="sh-close">Cancel</button></div>');
  $('#sh-x').onclick = closeSheet;
  $('#bk-go').onclick = function () {
    var t = $('#bk-t').value.trim() || ('MeBhumi Advisory × ' + name), n = $('#bk-n').value.trim();
    window.open(sloqLink(t, n, guest), '_blank', 'noopener'); closeSheet();
  };
}
/* SLOQ (the meeting-time app) opens its "create meeting" form already filled in. The details travel after # in the
   link, which the browser keeps to itself: they never reach a server or its logs. */
function sloqLink(title, note, guest) {
  var u = CFG.sloqUrl || ''; if (!u) return '';
  var enc = function (s) { return encodeURIComponent(String(s || '')); };
  return u.split('#')[0] + '#new&t=' + enc(title) + '&n=' + enc(note) + '&p=' + enc(guest);
}
function bookSloq(p, name) {
  if (!CFG.sloqUrl) return toast('ยังไม่ได้ตั้งลิงก์ SLOQ');
  var em = String(p.email || '').split(/[,;\s]+/).filter(function (s) { return /@/.test(s); })[0] || '';
  var both = [p.position, p.company].filter(Boolean).join(' '), role = both.length <= 40 ? both : (p.position || p.company || '').slice(0, 40);
  var guest = '*' + name + (role ? ' – ' + role : '') + (em ? ' – ' + em : '');
  sheet('<h2>Book in SLOQ</h2><label class="f">ชื่อนัด<input id="bk-t" maxlength="80" value="' + esc(('MeBhumi Advisory × ' + (p.company || name)).slice(0, 80)) + '"></label>' +
    '<label class="f">สถานที่หรือหมายเหตุ<input id="bk-n" maxlength="80" placeholder="เช่น Zoom หรือ ออฟฟิศลูกค้า"></label>' +
    '<div class="mq-guest"><span class="small muted">ผู้เข้าร่วมที่ใส่ให้ใน SLOQ (ต้องเข้าร่วม)</span><div><b>' + esc(name) + '</b>' + (role ? '<br>' + esc(role) : '') + (em ? '<br>' + esc(em) : '') + '</div>' + (em ? '' : '<div class="small bad">ไม่มีอีเมล ลูกค้าจะไม่ได้รับคำเชิญปฏิทิน ใส่เพิ่มใน SLOQ ได้</div>') + '</div>' +
    '<p class="small muted">SLOQ เปิดหน้าสร้างนัดที่กรอกไว้แล้ว เลือกวันและช่วงเวลา แล้วกดสร้างนัด ระบบยังไม่ส่งอะไรถึงลูกค้าจนกว่าคุณจะส่งลิงก์หรือล็อกเวลาเอง</p>' +
    '<button class="btn gold wide" id="bk-go">Open SLOQ</button><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Cancel</button>');
  $('#bk-go').onclick = function () {
    var t = $('#bk-t').value.trim() || ('MeBhumi Advisory × ' + name), n = $('#bk-n').value.trim();
    window.open(sloqLink(t, n, guest), '_blank', 'noopener');
    try { navigator.clipboard.writeText(guest); } catch (e) {}
    mqLogSheet(p, name, { type: 'Meeting', summary: 'นัดประชุมผ่าน SLOQ: ' + t + (n ? ' (' + n + ')' : ''), next: 'ล็อกเวลาใน SLOQ', title: 'บันทึกนัดนี้ใน Marq?', intro: 'SLOQ เปิดในแท็บใหม่แล้ว เมื่อสร้างนัดเสร็จ กลับมาบันทึกไว้ในประวัติลูกค้าได้ที่นี่', ok: 'Log meeting', skip: 'Skip' });
  };
}
function mqLogSheet(p, name, o) {
  var types = MQ_TYPES;
  sheet('<h2>' + esc(o.title || 'Log activity') + '</h2>' + (o.intro ? '<p class="small">' + esc(o.intro) + '</p>' : '<p class="small muted">' + esc(name) + '</p>') +
    pickHtml('lg-type', types, o.type || 'Call', 'ประเภท') +
    '<label class="f">สรุป<textarea id="lg-sum" rows="3" maxlength="1000">' + esc(o.summary || '') + '</textarea></label>' +
    '<div class="grid2"><label class="f">สิ่งที่ต้องทำต่อ<input id="lg-next" maxlength="300" value="' + esc(o.next || '') + '"></label><label class="f">วันที่ต้องทำ<input id="lg-date" type="date"></label></div>' +
    '<button class="btn primary wide" id="lg-ok">' + esc(o.ok || 'Log activity') + '</button><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">' + esc(o.skip || 'Cancel') + '</button>');
  wirePick($('#sheet') || document);
  $('#lg-ok').onclick = function () {
    var s = $('#lg-sum').value.trim(); if (!s) return toast('ใส่สรุปก่อน');
    var b = this; b.disabled = true; b.textContent = 'Saving…';
    doWork('Marq ' + (p.person_id || name), 'stratcomMarqSaveActivity', { person_id: p.person_id || '', email: String(p.email || '').split(/[,;\s]+/)[0] || '', case_id: '', type: $('#lg-type').value, summary: s, next_action: $('#lg-next').value.trim(), next_action_date: $('#lg-date').value, date: mqToday() }).then(function (r) {
      closeSheet(); if (r.queued) return;
      toast('บันทึกกิจกรรมแล้ว'); if (location.hash === '#marq/' + encodeURIComponent(p.person_id)) showMarqPerson(p.person_id);
    }, function (e) { b.disabled = false; b.textContent = o.ok || 'Log activity'; fail(e); });
  };
}

/* ---------- Marq Campaigns: type a goal, get the A/B/C list for it, call, log, take payment, export ----------
   Everything goes through one server function, stratcomMarqCampaign({op}). Client data stays in memory only;
   contact results and payments go through doWork, so they wait on the device (the count beside Live) when the phone is offline. */
var CP = { tab: 'today', per: 10, rng: 'day', rv: 'log', c: null, topics: [], camps: null, pre: null, form: null, on: false, lens: '', lname: '', draft: null, from: '' };
var CP_ST = [['new', 'ยังไม่ติดต่อ'], ['due', 'ต้องติดตาม'], ['int', 'สนใจ'], ['na', 'ไม่รับสาย'], ['reg', 'ลงทะเบียน']];
/* What is kept on the phone: which campaign is in use, the filters, and the goal of an analysis not started yet. No client data. */
function cpLoad() {
  return DB.get('marq_lens').catch(function () {}).then(function (x) {
    if (CP.on) return; CP.on = true; if (!x) return;
    CP.draft = x.draft || null; CP.form = CP.form || (CP.draft && CP.draft.form) || null; CP.lens = x.lens === 'pre' && !CP.draft ? '' : x.lens || ''; CP.lname = x.lname || ''; MQ.pri = x.pri || ''; MQ.st = x.st || '';
  });
}
function cpSave() { DB.set('marq_lens', { lens: CP.lens, lname: CP.lname, draft: CP.draft, pri: MQ.pri, st: MQ.st }).catch(function () {}); }
function cpLens(id, name) { if (id !== CP.lens) { MQ.st = ''; MQ.top = 0; } CP.lens = id; CP.lname = name || ''; cpSave(); }
function cpHome() { return 'marq/campaigns' + (CP.lens === 'pre' ? '/new' : CP.lens ? '/' + CP.lens : ''); }
/* From the counts of a campaign or an analysis to the same people on the Clients page. */
function cpClients(id, name, tier) { cpLens(id, name); MQ.pri = tier; MQ.st = ''; MQ.q = ''; MQ.top = 0; cpSave(); location.hash = 'marq'; }
function cpTiles(T, fn) { return '<div class="cp-kp">' + ['A', 'B', 'C'].map(function (k) { return '<button data-tier="' + k + '" aria-label="ดูรายชื่อ Priority ' + k + ' ในหน้า Clients">Priority ' + k + '<b>' + cpN(T[k].n) + '</b>' + fn(T[k]) + '<i>ดูรายชื่อ ›</i></button>'; }).join('') + '</div>'; }
var CP_RES = [['reg', 'ลงทะเบียนแล้ว'], ['int', 'สนใจ ขอคิดก่อน'], ['info', 'ขอข้อมูลเพิ่ม'], ['na', 'ไม่รับสาย'], ['no', 'ไม่สะดวกรอบนี้'], ['bad', 'เบอร์ผิดหรือย้ายงาน'], ['dnc', 'ห้ามติดต่อ']];
var CP_WHY = [['วันไม่ว่าง', 'วันไม่ว่าง'], ['ราคา', 'ราคา'], ['หัวข้อไม่ตรง', 'หัวข้อไม่ตรง'], ['เพิ่งฟังไป', 'เพิ่งฟังไป'], ['ส่งคนอื่นมาแทน', 'ส่งคนอื่นมาแทน']];
var CP_CH = [['Call', 'โทร'], ['LINE', 'LINE'], ['Email', 'อีเมล'], ['Meeting', 'พบตัว']];
var CP_PAY = [['awaiting_slip', 'รอสลิป'], ['slip_uploaded', 'ส่งสลิปแล้ว รอตรวจ'], ['paid', 'ชำระแล้ว'], ['refunded', 'คืนเงินแล้ว'], ['n/a', 'ไม่มีค่าใช้จ่าย']];
function cpApi(op, a) { return API.call('stratcomMarqCampaign', Object.assign({ op: op }, a || {})); }
function cpUid() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
function cpGo(h) { location.hash = 'marq/campaigns' + (h ? '/' + h : ''); }
function cpPlus(s, n) { var d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function cpWork(s) { while ([0, 6].indexOf(new Date(s + 'T00:00:00Z').getUTCDay()) > -1) s = cpPlus(s, 1); return s; }
function cpDate(s) { return s ? new Date(String(s).slice(0, 10) + 'T00:00:00Z').toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : ''; }
function cpN(n) { return Number(n || 0).toLocaleString('en-US'); }
function cpSwitch(on) { return '<nav class="cp-sw" aria-label="Marq"><a href="#marq"' + (on ? '' : ' aria-current="page"') + '>Clients</a><a href="#' + (on ? 'marq/campaigns' : cpHome()) + '"' + (on ? ' aria-current="page"' : '') + '>Campaigns</a></nav>'; }
/* A slow answer must not draw over a screen the person has already left. */
function cpHere() { var h = location.hash; return function () { return location.hash === h; }; }
function cpErr(e, again) {
  var old = mqMissing(e);
  $('#cp').innerHTML = old ? '<div class="banner warn"><b>ยังใช้ Campaigns ไม่ได้</b><br>ระบบหลังบ้านของ Stratcom ยังไม่ได้ติดตั้งส่วนนี้</div>' : '<p class="bad">' + esc((e && e.message) || 'โหลดไม่สำเร็จ') + '</p><button class="btn wide" id="cp-again">Try again</button>';
  if (!old) $('#cp-again').onclick = again;
}
function cpRow(p, at) {
  return '<button class="card mq-row" ' + (typeof at === 'string' ? at : 'data-cp') + '="' + esc(p.id) + '"><div class="mq-n">' + (p.tier ? '<span class="mq-p p' + esc(p.tier) + ' cp-bd">' + esc(p.tier) + '</span>' : '') + '<b>' + esc(p.name) + '</b><span class="mq-go" aria-hidden="true">›</span></div>' +
    ((p.position || p.company) ? '<div class="small muted">' + esc([p.position, p.company].filter(Boolean).join(' · ')) + '</div>' : '') +
    (p.reason ? '<div class="cp-why">' + esc(p.reason) + (p.ct ? '' : ' · ไม่มีช่องทางติดต่อ') + '</div>' : '') +
    (p.last ? '<div class="small muted"><b>' + esc(p.last) + '</b>' + ' · ติดต่อแล้ว ' + p.tries + ' ครั้ง' + (p.nx ? ' · ติดตาม ' + esc(cpDate(p.nx)) : '') + '</div>' : '') + '</button>';
}
function cpWire(id) { $$('[data-cp]').forEach(function (b) { b.onclick = function () { cpGo(id + '/' + encodeURIComponent(b.getAttribute('data-cp'))); }; }); }

function showCamps(id, person) {
  if (!CP.on) { var go0 = cpHere(); return cpLoad().then(function () { if (go0()) showCamps(id, person); }); }
  if (id === 'new') return cpNew();
  if (id && person) return cpPerson(id, person);
  if (id) return cpOpen(id);
  view('Marq', 'Campaigns', cpSwitch(1) + '<div id="cp"><p class="muted">กำลังโหลด…</p></div>'); Splash.done();
  var here = cpHere();
  cpApi('boot').then(function (r) {
    CP.topics = r.topics; CP.camps = r.campaigns; if (!here()) return;
    $('#cp').innerHTML = (CP.draft ? '<button class="card mq-row" id="cp-dr"><div class="mq-n"><b>' + esc(CP.draft.args.goal) + '</b><span class="mq-go" aria-hidden="true">›</span></div><div class="cp-why">ผลวิเคราะห์ที่ยังไม่เริ่มงาน แตะเพื่อทำต่อ</div></button>' : '') + '<button class="btn gold wide" id="cp-new" style="margin-bottom:14px">New campaign</button>' + (r.campaigns.length ? r.campaigns.map(function (c) {
      return '<button class="card mq-row" data-c="' + esc(c.id) + '"><div class="mq-n"><b>' + esc(c.name) + '</b><span class="mq-go" aria-hidden="true">›</span></div><div class="small muted">' + esc(c.topicName) + (c.date ? ' · ' + esc(cpDate(c.date)) : '') + (c.status === 'Closed' ? ' · ปิดแล้ว' : '') + '</div><div class="small">A ' + cpN(c.a) + ' · B ' + cpN(c.b) + ' · C ' + cpN(c.c) + '</div></button>';
    }).join('') : '<p class="muted">ยังไม่มีงาน กด New campaign แล้วพิมพ์เป้าหมาย ระบบจะเลือกให้ว่าควรติดต่อใครก่อน</p>');
    $('#cp-new').onclick = function () { CP.form = CP.pre = null; cpGo('new'); };
    if ($('#cp-dr')) $('#cp-dr').onclick = function () { CP.form = CP.draft.form; if (CP.pre && CP.pre.goal !== CP.draft.args.goal) CP.pre = null; cpGo('new'); };
    $$('[data-c]').forEach(function (b) { b.onclick = function () { CP.tab = 'today'; cpGo(b.getAttribute('data-c')); }; });
  }, function (e) { if (here()) cpErr(e, function () { showCamps(); }); });
}

/* New campaign: goal, what Marq understood (can be corrected), the counts, then start.
   A goal on a topic never held before goes to Gemini, which proposes the topic, the close topics and the groups; all of it can be edited. */
function cpNew() {
  CP.form = CP.form || { goal: '', uid: cpUid() }; var f = CP.form, here = cpHere(), r = CP.pre, busy = '';
  view('Marq', 'New campaign', cpSwitch(1) + '<div id="cp"></div>', function () { cpGo(''); }); Splash.done();
  var words = function (id) { return $('#' + id).value.split(',').map(function (x) { return x.trim(); }).filter(Boolean); };
  var on = function (k) { return $$('[data-' + k + '].on').map(function (b) { return b.getAttribute('data-' + k); }); };
  var read = function () {
    if ($('#cp-goal')) f.goal = $('#cp-goal').value.trim(); if ($('#cp-name')) f.name = $('#cp-name').value.trim();
    if ($('#cp-topic')) { f.topic = $('#cp-topic').value; f.date = $('#cp-date').value; f.seats = $('#cp-seats').value; f.fee = $('#cp-fee').value; }
    if ($('#cp-dn')) f.def = { key: r.def.key, source: r.def.source, reason: r.def.reason, name: $('#cp-dn').value.trim(), near: on('nr'), segs: on('sg'), words: words('cp-dw'), biz: words('cp-db'), once: $('#cp-do').value === '1' };
  };
  var args = function () { return { goal: f.goal, topic: f.def ? undefined : f.topic, date: f.date, seats: f.seats, fee: f.fee, def: f.def || undefined }; };
  var wait = function (t) { busy = t; if (here()) draw(); }, stop = function (e) { busy = ''; if (!here()) return; if (mqMissing(e)) return cpErr(e); draw(); fail(e); };
  /* The result is kept even when the person has gone to look at Clients meanwhile. */
  var show = function (x) { busy = ''; r = x; f.def = x.def || null; f.topic = x.topic; f.date = x.date; f.seats = x.seats; if (CP.form && CP.form !== f) return; CP.pre = x; if (x.tiers) { CP.draft = { v: cpUid(), args: args(), form: f }; cpLens('pre'); } if (here()) draw(); };
  var again = function () { read(); if (f.def && !f.def.name) return toast('ใส่ชื่อหัวข้อก่อน'); wait('กำลังคัดรายชื่อ…'); cpApi('preview', args()).then(show, stop); };
  /* fresh date and seats are read from the goal by the server; the topic comes from Gemini. */
  var ai = function (x) {
    wait('Gemini กำลังวิเคราะห์หัวข้อ…');
    cpApi('topic', { goal: f.goal }).then(function (t) { f.def = t.def; f.aiErr = t.error; return cpApi('preview', { goal: f.goal, date: x ? x.date : f.date, seats: x ? x.seats : f.seats, fee: f.fee, def: t.def }); }).then(show, stop);
  };
  var analyse = function () {
    read(); if (!f.goal) return toast('พิมพ์เป้าหมายของงานก่อน');
    f.uid = cpUid(); f.def = null; f.aiErr = ''; f.name = ''; wait('กำลังวิเคราะห์…');
    cpApi('preview', { goal: f.goal, fee: f.fee }).then(function (x) { if (x.topic) return show(x); r = x; f.date = x.date; f.seats = x.seats; ai(x); }, stop);
  };
  var chips = function (k, list, sel) { return '<div class="cp-ch">' + list.map(function (x) { var y = sel.indexOf(x[0]) > -1; return '<button type="button" class="chip' + (y ? ' on' : '') + '" aria-pressed="' + y + '" data-' + k + '="' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>'; };
  var defHtml = function (d) {
    var nm = function (l, ks) { return l.filter(function (x) { return ks.indexOf(x[0]) > -1; }).map(function (x) { return x[1]; }).join(', '); };
    return '<div class="cp-pay"><h2 style="margin-top:0">' + (d.key ? 'หัวข้อที่คุณเพิ่มไว้' : 'หัวข้อใหม่') + '</h2>' +
      (f.aiErr ? '<p class="bad small">' + esc(f.aiErr) + ' เลือกกลุ่มเองด้านล่างได้</p>' : d.source === 'ai' && d.reason ? '<div class="cp-say"><b>Gemini แนะนำ</b><br>' + esc(d.reason) + '</div>' : '') +
      '<label class="f">ชื่อหัวข้อ<input id="cp-dn" maxlength="80" value="' + esc(d.name) + '"></label>' +
      '<p class="small"><span class="muted">หัวข้อใกล้เคียงที่เคยจัด:</span> ' + esc(nm(r.topics, d.near) || 'ไม่มี') + '<br><span class="muted">กลุ่มลูกค้าที่ตรง:</span> ' + esc(nm(r.segments, d.segs) || 'ไม่มี') + (d.biz.length ? '<br><span class="muted">คำในชื่อบริษัทหรือตำแหน่ง:</span> ' + esc(d.biz.join(', ')) : '') + '</p>' +
      '<details id="cp-dd"' + (f.open || f.aiErr ? ' open' : '') + '><summary>แก้เกณฑ์</summary><div class="cp-l">หัวข้อใกล้เคียงที่เคยจัด</div>' + chips('nr', r.topics.filter(function (x) { return x[0] !== d.key; }), d.near) + '<div class="cp-l">กลุ่มลูกค้าที่ตรง</div>' + chips('sg', r.segments, d.segs) +
      '<label class="f">คำที่อยู่ในชื่องานเดิม คั่นด้วยจุลภาค<input id="cp-dw" value="' + esc(d.words.join(', ')) + '"></label><label class="f">คำในชื่อบริษัทหรือตำแหน่ง คั่นด้วยจุลภาค<input id="cp-db" value="' + esc(d.biz.join(', ')) + '"></label>' +
      (d.dropped && d.dropped.length ? '<p class="small muted">ตัดคำที่สั้นหรือกว้างเกินไป: ' + esc(d.dropped.join(', ')) + '</p>' : '') + pickHtml('cp-do', [['0', 'มาซ้ำได้'], ['1', 'เรียนครั้งเดียว']], d.once ? '1' : '0', 'ลักษณะงาน') + '<button class="btn wide" id="cp-re">Update list</button></details></div>';
  };
  var draw = function () {
    var T = r && r.tiers, d = r && r.def;
    var top = $('#view').scrollTop;
    $('#cp').innerHTML = '<label class="f">เป้าหมายของงาน<textarea id="cp-goal" rows="3" maxlength="300" placeholder="พิมพ์ได้ทุกหัวข้อ เช่น สัมมนาบ้านพักผู้สูงอายุ 20 มกราคม 2570 รับ 60 คน">' + esc(f.goal) + '</textarea></label><button class="btn primary wide" id="cp-an"' + (busy ? ' disabled' : '') + '>' + (busy ? esc(busy) : 'Analyse') + '</button>' +
      (r && !busy && (T || d) ? '<h2>Marq เข้าใจว่า</h2>' + (d && !d.key ? '' : pickHtml('cp-topic', r.topics, r.topic, 'หัวข้อ')) + (d ? '' : '<button class="cp-undo" id="cp-ai">ไม่ใช่หัวข้อนี้ ให้ Gemini วิเคราะห์เป็นหัวข้อใหม่</button>') + (d ? defHtml(d) : '') +
        (d && !d.key ? '<input type="hidden" id="cp-topic" value="">' + '<button class="cp-undo" id="cp-old">เลือกจากหัวข้อที่เคยจัดแทน</button>' : '') +
        '<div class="grid2"><label class="f">วันงาน<input id="cp-date" type="date" value="' + esc(r.date) + '"></label><label class="f">ที่นั่ง<input id="cp-seats" type="number" inputmode="numeric" min="1" value="' + esc(r.seats) + '" placeholder="ไม่ระบุ"></label></div>' +
        '<label class="f">ค่าเข้าร่วมต่อคน (บาท)<input id="cp-fee" type="number" inputmode="numeric" min="0" value="' + esc(r.fee) + '" placeholder="เว้นว่างถ้าไม่เก็บเงิน"></label>' + '<p class="small muted" id="cp-days"></p>' : '') +
      (T && !busy ? '<h2>ควรติดต่อใคร</h2>' + cpTiles(T, function (t) { return 'มีมือถือ ' + cpN(t.mob); }) +
        (d ? '<p class="small muted">' + (r.events ? 'พบงานเดิมที่ตรงหัวข้อนี้ ' + r.events + ' งาน' : 'ไม่เคยจัดหัวข้อนี้ จึงคัดจากหัวข้อใกล้เคียงและกลุ่มลูกค้า') + '</p>' : '') +
        (r.past ? '<p class="small muted">กันศิษย์เก่าที่เรียนแล้วออก ' + cpN(r.past) + ' คน</p>' : '') + (r.tight ? '<p class="small muted">คนเคยมาหัวข้อนี้มีมาก A จึงนับเฉพาะคนที่มา 2 งานขึ้นไป</p>' : '') +
        '<p class="small muted" id="cp-need"></p>' +
        ['A', 'B', 'C'].filter(function (k) { return T[k].n; }).slice(0, 1).map(function (k) { return '<h2>5 คนแรกของ ' + k + '</h2>' + T[k].top.map(function (p) { return cpRow(p).replace('<button', '<div').replace(/<\/button>$/, '</div>').replace(/<span class="mq-go".*?<\/span>/, ''); }).join(''); }).join('') +
        (T.A.n + T.B.n + T.C.n ? '<label class="f">ชื่องาน<input id="cp-name" maxlength="80" value="' + esc(f.name || r.goal.slice(0, 80)) + '"></label><button class="btn gold wide" id="cp-start">Start campaign</button>' + (d ? '<p class="small muted">หัวข้อนี้จะถูกบันทึกไว้ใช้กับงานหน้า</p>' : '') : '<p class="bad">ยังไม่มีใครเข้าเกณฑ์ เพิ่มหัวข้อใกล้เคียงหรือกลุ่มลูกค้าใน "แก้เกณฑ์"</p>') : '');
    wirePick($('#cp')); $('#view').scrollTop = top;
    $('#cp-an').onclick = analyse; $('#cp-goal').onchange = read; if ($('#cp-name')) $('#cp-name').onchange = function () { read(); cpSave(); };
    $$('[data-tier]').forEach(function (b) { b.onclick = function () { read(); cpClients('pre', '', b.getAttribute('data-tier')); }; });
    if ($('#cp-topic')) $('#cp-topic').onchange = function () { f.def = null; read(); f.def = null; f.topic = this.value; wait('กำลังคัดรายชื่อ…'); cpApi('preview', args()).then(show, stop); };
    /* These do not change who is on the list, so nothing is redrawn and the keyboard stays open. */
    var hints = function () {
      read(); r.date = f.date; r.seats = f.seats; r.fee = f.fee; if (f.def) r.def = Object.assign({}, r.def, { name: f.def.name });
      var days = f.date ? Math.round((new Date(f.date) - new Date(r.today)) / 864e5) : null, two = T ? T.A.mob + T.B.mob : 0, e = $('#cp-days');
      e.textContent = days === null ? '' : days < 0 ? 'วันงานผ่านไปแล้ว' : 'เหลือ ' + days + ' วัน'; e.classList.toggle('bad', days !== null && days < 0);
      if ($('#cp-need')) $('#cp-need').textContent = f.seats && two ? 'ต้องมีคนตอบรับ ' + Math.ceil(f.seats / two * 100) + '% ของ A และ B ที่มีมือถือ จึงจะครบ ' + cpN(f.seats) + ' ที่นั่ง' : '';
      if ($('#cp-start')) $('#cp-start').disabled = days !== null && days < 0; if (CP.draft) cpSave();
    };
    ['cp-date', 'cp-seats', 'cp-fee', 'cp-dn'].forEach(function (i) { var e = $('#' + i); if (e) e.onchange = hints; }); if ($('#cp-days')) hints();
    if ($('#cp-ai')) $('#cp-ai').onclick = function () { read(); ai(); };
    if ($('#cp-old')) $('#cp-old').onclick = function () { read(); f.def = null; f.topic = r.topics[0][0]; wait('กำลังคัดรายชื่อ…'); cpApi('preview', args()).then(function (x) { show(x); var c = $('[data-pk=cp-topic] .pk-cur'); if (c) c.click(); }, stop); };
    if ($('#cp-dd')) { $('#cp-dd').ontoggle = function () { f.open = this.open; }; $$('[data-nr],[data-sg]').forEach(function (b) { b.onclick = function () { var y = !b.classList.contains('on'); b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); }; }); $('#cp-re').onclick = function () { f.aiErr = ''; f.open = false; again(); }; }
    if ($('#cp-start')) $('#cp-start').onclick = function () {
      read(); var b = this; b.disabled = true; b.textContent = 'Saving…';
      cpApi('create', Object.assign(args(), { name: f.name, uid: f.uid })).then(function (c) { CP.form = CP.pre = CP.draft = CP.camps = null; CP.tab = 'today'; cpLens(c.id, c.name); toast('เริ่มงานแล้ว'); if (here()) cpGo(c.id); }, function (e) { b.disabled = false; b.textContent = 'Start campaign'; fail(e); });
    };
  };
  if (!r && CP.draft && CP.draft.form === f) { wait('กำลังเปิดผลวิเคราะห์เดิม…'); cpApi('preview', CP.draft.args).then(function (x) { var v = CP.draft && CP.draft.v; show(x); if (v && CP.draft) CP.draft.v = v; }, stop); } else draw();
}

function cpOpen(id) {
  var here = cpHere(); CP.from = '';
  view('Marq', 'Campaigns', cpSwitch(1) + '<div id="cp"><p class="muted">กำลังโหลด…</p></div>', function () { cpGo(''); }); Splash.done();
  cpApi('open', { id: id }).then(function (c) {
    if (!here()) return; CP.c = c; cpLens(id, c.name); $('#title').textContent = c.name;
    var left = c.date ? Math.round((new Date(c.date) - new Date(c.today)) / 864e5) : null;
    $('#cp').innerHTML = '<div class="cp-meta">' + esc(c.topicName) + (c.date ? ' · ' + esc(cpDate(c.date)) + (left >= 0 ? ' เหลือ ' + left + ' วัน' : ' ผ่านไปแล้ว') : '') + ' · ลงทะเบียน ' + cpN(c.reg) + (c.seats ? '/' + cpN(c.seats) : '') + (c.status === 'Closed' ? ' · ปิดแล้ว' : '') + ' <button class="cp-undo" id="cp-edit">แก้ไข</button></div>' +
      cpTiles(c.tiers, function (t) { return 'ติดต่อแล้ว ' + cpN(t.done); }) + '<div class="tabs sub" role="tablist">' + [['today', 'โทรวันนี้'], ['sum', 'รายงาน']].map(function (x) { return '<button role="tab" data-t="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div id="cp-b"></div>';
    $$('[data-t]').forEach(function (b) { b.onclick = function () { CP.tab = b.getAttribute('data-t'); body(); }; });
    $$('[data-tier]').forEach(function (b) { b.onclick = function () { cpClients(id, c.name, b.getAttribute('data-tier')); }; });
    $('#cp-edit').onclick = function () { cpEdit(c); };
    body();
  }, function (e) { if (here()) cpErr(e, function () { cpOpen(id); }); });
  function body() {
    $$('[data-t]').forEach(function (b) { var on = b.getAttribute('data-t') === CP.tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    ({ today: today, sum: sum })[CP.tab]();
  }
  /* Draws only if this tab is still the one on screen. */
  function load(tab, op, a, fn) {
    var tag = CP.tag = {}, el = $('#cp-b'); el.innerHTML = '<p class="muted small">กำลังโหลด…</p>';
    cpApi(op, a).then(function (r) { if (here() && CP.tag === tag && CP.tab === tab) fn(r, el); }, function (e) { if (here() && CP.tag === tag) el.innerHTML = '<p class="bad">' + esc(e.message || 'โหลดไม่สำเร็จ') + '</p>'; });
  }
  function today() {
    load('today', 'today', { id: id, per: CP.per }, function (r, el) {
      el.innerHTML = pickHtml('cp-per', [5, 10, 15, 20, 30].map(function (n) { return [String(n), String(n)]; }), String(CP.per), 'จำนวนคนที่จะติดต่อต่อวัน') + '<p class="small muted">วันนี้ติดต่อแล้ว ' + r.done + ' คน</p>' +
        '<h2>ถึงกำหนดติดตาม ' + r.due.length + ' คน</h2>' + (r.due.map(cpRow).join('') || '<p class="small muted">ยังไม่มี</p>') +
        '<h2>รายใหม่ ' + r.nw.length + ' คน</h2>' + (r.nw.map(cpRow).join('') || '<p class="small muted">' + (r.left ? 'ครบจำนวนของวันนี้แล้ว' : 'ติดต่อ A และ B ที่มีมือถือครบแล้ว แตะ Priority C ด้านบนเพื่อดูกลุ่ม C') + '</p>');
      wirePick(el); cpWire(id); $('#cp-per').onchange = function () { CP.per = Number(this.value); today(); };
    });
  }
  function sum() {
    load('sum', 'report', { id: id, range: CP.rng }, function (r, el) {
      var k = r.k, c = CP.c;
      el.innerHTML = pickHtml('cp-rng', [['day', 'วันนี้'], ['all', 'ทั้งงาน']], CP.rng, 'ช่วงรายงาน') + '<div class="cp-kp">' + [[k.ppl, 'ติดต่อแล้ว'], [k.ok, 'ติดต่อได้'], [k.no, 'ติดต่อไม่ได้'], [k.reg, 'ลงทะเบียน'], [k.paid, 'ชำระแล้ว'], [k.wait, 'รอเงิน']].map(function (x) { return '<div><b>' + cpN(x[0]) + '</b>' + x[1] + '</div>'; }).join('') + '</div><p class="small muted">ยอดที่ยืนยันแล้ว ' + cpN(k.amt) + ' บาท</p>' +
        '<button class="btn gold wide" id="cp-x"' + (k.calls || k.paid || k.wait ? '' : ' disabled') + '>Export Excel</button><div id="cp-xs" role="status"></div><div style="height:14px"></div>' + pickHtml('cp-rv', [['log', 'การติดต่อ'], ['pay', 'การชำระเงิน']], CP.rv, 'รายการ') + '<div id="cp-rl"></div>';
      wirePick(el); $('#cp-rng').onchange = function () { CP.rng = this.value; sum(); }; $('#cp-rv').onchange = function () { CP.rv = this.value; sub(); };
      $('#cp-x').onclick = function () {
        var b = this; b.disabled = true; b.textContent = 'กำลังสร้างไฟล์…'; $('#cp-xs').innerHTML = '';
        cpApi('export', { id: id, range: CP.rng }).then(function (f) {
          b.disabled = false; b.textContent = 'Export Excel'; if (!$('#cp-xs')) return; var u = cpFile(f);
          $('#cp-xs').innerHTML = '<p class="small ok" style="margin:8px 0">สร้างไฟล์แล้ว เก็บสำเนาไว้ใน Drive ของงานนี้</p><div class="grid2"><a class="btn" href="' + esc(u) + '" download="' + esc(f.name) + '">Download</a>' + (/^https:/.test(f.url) ? '<a class="btn" href="' + esc(f.url) + '" target="_blank" rel="noopener">Open in Drive</a>' : '') + '</div>';
        }, function (e) { b.disabled = false; b.textContent = 'Export Excel'; fail(e); });
      };
      var sub = function () {
        var l = $('#cp-rl');
        if (CP.rv === 'log') {
          l.innerHTML = r.logs.map(function (x) { return '<div class="card small"><b>' + esc(x.name) + '</b><div class="muted">' + esc(cpDate(x.day)) + ' ' + esc(x.time) + ' · ' + esc(x.ch) + ' · ' + esc(x.res) + (x.why ? ' · ' + esc(x.why) : '') + '</div>' + (x.note ? esc(x.note) : '') + '<button class="cp-undo" data-void="' + esc(x.act) + '">ยกเลิกรายการนี้</button></div>'; }).join('') + (r.total > r.logs.length ? '<p class="small muted">แสดง 100 รายการล่าสุดจาก ' + cpN(r.total) + ' ไฟล์ Excel มีครบทุกรายการ</p>' : '') || '<p class="muted small">ยังไม่มีผลการติดต่อในช่วงนี้</p>';
          $$('[data-void]').forEach(function (b) { b.onclick = function () { cpVoid(b.getAttribute('data-void'), sum); }; }); return;
        }
        l.innerHTML = '<form class="mq-search" id="cp-pf" role="search"><input id="cp-pq" type="search" enterkeyhint="search" placeholder="ชื่อ รหัส เลขอ้างอิง หรือยอด ทุกงาน" aria-label="ค้นหาการชำระเงิน"><button class="btn primary">Search</button></form><div id="cp-pl"></div>';
        var get = function (q) {
          var p = $('#cp-pl'); p.innerHTML = '<p class="muted small">กำลังโหลด…</p>';
          cpApi('payments', { id: id, q: q }).then(function (z) {
            if (!p.isConnected) return;
            p.innerHTML = z.rows.map(function (o) { return '<button class="card mq-row" data-pp="' + esc(o.campaign + '/' + o.person) + '"><div class="mq-n"><b>' + esc(o.name) + '</b><span class="mq-go" aria-hidden="true">›</span></div><div class="cp-why">' + esc(o.label) + (o.amount ? ' · ' + cpN(o.amount) + ' บาท' : '') + '</div><div class="small muted">' + esc([o.campaign === id ? '' : o.campaignName, o.date && 'โอน ' + cpDate(o.date), o.ref && 'อ้างอิง ' + o.ref, o.slip].filter(Boolean).join(' · ')) + '</div></button>'; }).join('') || '<p class="muted small">' + (q ? 'ไม่พบรายการที่ตรงกัน' : 'ยังไม่มีรายการ เมื่อบันทึกว่าลงทะเบียนแล้ว รายการจะขึ้นที่นี่') + '</p>';
            $$('[data-pp]').forEach(function (b) { b.onclick = function () { cpGo(b.getAttribute('data-pp')); }; });
          }, function (e) { if (p.isConnected) p.innerHTML = '<p class="bad small">' + esc(e.message) + '</p>'; });
        };
        $('#cp-pf').onsubmit = function (e) { e.preventDefault(); get($('#cp-pq').value.trim()); }; get('');
      };
      sub();
    });
  }
}
function cpFile(f) { var b = atob(f.data), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); if (cpFile.u) URL.revokeObjectURL(cpFile.u); return cpFile.u = URL.createObjectURL(new Blob([a], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })); }
function cpVoid(act, done) {
  sheet('<h2>ยกเลิกรายการนี้?</h2><p class="small">ใช้เมื่อแตะผิด ระบบจะคืนสถานะลูกค้าและนับรายงานใหม่ รายการเดิมยังอยู่ในชีตโดยมีหมายเหตุว่ายกเลิก</p><button class="btn danger wide" id="cp-vo">Void</button><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Cancel</button>');
  $('#cp-vo').onclick = function () { this.disabled = true; doWork('ยกเลิกบันทึก ' + act, 'stratcomMarqCampaign', { op: 'void', activity: act }).then(function (r) { closeSheet(); MQ.stale = true; CP.c = null; if (r.queued) return; toast((r.result && r.result.warn) || 'ยกเลิกแล้ว'); done(); }, function (e) { closeSheet(); fail(e); }); };
}
function cpEdit(c) {
  sheet('<h2>แก้ไขงาน</h2><label class="f">ชื่องาน<input id="ce-n" maxlength="80" value="' + esc(c.name) + '"></label><div class="grid2"><label class="f">วันงาน<input id="ce-d" type="date" value="' + esc(c.date) + '"></label><label class="f">ที่นั่ง<input id="ce-s" type="number" inputmode="numeric" min="1" value="' + esc(c.seats) + '"></label></div><label class="f">ค่าเข้าร่วมต่อคน (บาท)<input id="ce-f" type="number" inputmode="numeric" min="0" value="' + esc(c.fee) + '"></label><p class="small muted">ค่าเข้าร่วมใหม่ใช้กับคนที่ลงทะเบียนหลังจากนี้</p>' + pickHtml('ce-st', [['Active', 'เปิดอยู่'], ['Closed', 'ปิดแล้ว']], c.status, 'สถานะ') + '<button class="btn primary wide" id="ce-ok">Save</button><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Cancel</button>');
  wirePick($('#sheet'));
  $('#ce-ok').onclick = function () { var b = this; b.disabled = true; cpApi('update', { id: c.id, patch: { name: $('#ce-n').value, date: $('#ce-d').value, seats: $('#ce-s').value, fee: $('#ce-f').value, status: $('#ce-st').value } }).then(function () { closeSheet(); CP.camps = null; toast('บันทึกแล้ว'); cpOpen(c.id); }, function (e) { b.disabled = false; fail(e); }); };
}

/* One client inside a campaign: call, tap the result, go to the next one. */
function cpPerson(id, pid) {
  var here = cpHere(), out = function () { if (CP.from === 'clients') location.hash = 'marq'; else cpGo(id); }; pid = decodeURIComponent(pid);
  view('Marq', pid, '<div id="cp"><p class="muted">กำลังเปิดข้อมูลลูกค้า…</p></div>', out); Splash.done();
  var getC = CP.c && CP.c.id === id ? Promise.resolve(CP.c) : cpApi('open', { id: id }).then(function (c) { return CP.c = c; });
  Promise.all([getC, cpApi('person', { id: pid, campaign: id })]).then(function (z) { if (here()) draw(z[0], z[1]); }, function (e) { if (here()) cpErr(e, function () { cpPerson(id, pid); }); });
  function draw(c, r) {
    var p = r.person, t = r.target, stop = p.status === 'Do not contact', res = '', today = mqToday(), uid = cpUid();
    var nums = [[p.mobile, 'มือถือ'], [p.office_tel, 'ที่ทำงาน']].map(function (x) { return String(x[0] || '').split(/[,;\/]+/).map(function (s) { return s.trim(); }).filter(function (s) { return mqDigits(s).length >= 6; }).map(function (s) { return '<a class="mq-c" href="tel:' + esc(s.replace(/[^\d+]/g, '')) + '"><span>' + x[1] + '</span><b>' + esc(s) + '</b><i>Call</i></a>'; }).join(''); }).join('') +
      String(p.email || '').split(/[,;\s]+/).filter(function (s) { return /@/.test(s); }).map(function (s) { return '<a class="mq-c" href="mailto:' + esc(s) + '"><span>อีเมล</span><b>' + esc(s) + '</b><i>Email</i></a>'; }).join('');
    $('#sub').textContent = c.name;
    $('#cp').innerHTML = '<div class="mq-head"><h2 class="mq-name">' + esc(p.name) + '</h2>' + ((p.position || p.company) ? '<div class="muted">' + esc([p.position, p.company].filter(Boolean).join(' · ')) + '</div>' : '') +
      (t ? '<div class="mq-tags"><span class="mq-p p' + esc(t.tier) + '">' + esc(t.tier) + ' ของงานนี้</span><span>ทั่วไป ' + esc(p.priority) + '</span>' + (t.reg ? '<span>ลงทะเบียนแล้ว</span>' : '') + '</div><div class="cp-why" style="margin-top:6px">' + esc(t.reason) + '</div>' : '') + '</div>' +
      (stop ? '<div class="banner warn"><b>ลูกค้าขอไม่ให้ติดต่อ</b><br>ซ่อนเบอร์โทรและอีเมลไว้ ถ้าแตะผิด ยกเลิกบันทึกได้ในประวัติด้านล่าง</div>' : (nums ? '<div class="mq-contact">' + nums + '</div>' : '<p class="muted small">ไม่มีเบอร์โทรหรืออีเมลในฐานข้อมูล</p>') +
        (t ? '<h2>เปิดบทสนทนา</h2><div class="cp-say">' + esc(r.opener) + '</div><h2>ผลการติดต่อ</h2>' + pickHtml('cp-ch', CP_CH, 'Call', 'ช่องทาง') + '<div class="cp-res" role="radiogroup" aria-label="ผลการติดต่อ">' + CP_RES.map(function (x) { return '<button class="sq" role="radio" aria-checked="false" data-r="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div id="cp-wy" hidden>' + pickHtml('cp-why', CP_WHY, 'วันไม่ว่าง', 'เหตุผล') + '</div>' +
          '<label class="f" id="cp-nl">นัดติดตาม<input id="cp-nx" type="date"></label><p class="small muted" id="cp-h"></p><label class="f">บันทึกเพิ่ม (ไม่บังคับ)<textarea id="cp-nt" rows="2" maxlength="1000"></textarea></label><button class="btn gold wide" id="cp-sv">Save & next</button>'
          : '<div class="banner">ลูกค้าคนนี้ยังไม่อยู่ในงานนี้</div><button class="btn gold wide" id="cp-add">Add to campaign</button>')) +
      (r.payment ? payHtml(r.payment) : '') +
      '<h2>ประวัติการติดต่อ</h2>' + (r.activities.map(function (a) { return '<div class="card small mq-act"><div class="muted">' + esc(cpDate(a.at)) + ' ' + esc(a.at.slice(11) === '00:00' ? '' : a.at.slice(11)) + ' · ' + esc(a.type) + (a.campaignName ? ' · ' + esc(a.campaignName) : '') + '</div>' + esc(a.summary) + (a.next_action_date ? '<div class="muted">ติดตาม ' + esc(cpDate(a.next_action_date)) + '</div>' : '') + (a.campaign === id ? '<button class="cp-undo" data-void="' + esc(a.id) + '">ยกเลิกรายการนี้</button>' : '') + '</div>'; }).join('') || '<p class="muted small">ยังไม่เคยติดต่อ</p>') +
      '<h2>งานที่เคยลงทะเบียน</h2>' + (r.attendances.map(function (a) { return '<div class="small" style="margin-bottom:6px">' + esc(a.event) + (a.date ? '<div class="muted">' + esc(cpDate(a.date.length > 7 ? a.date : a.date + '-01')) + '</div>' : '') + '</div>'; }).join('') || '<p class="muted small">ไม่มี</p>') +
      '<div class="cp-foot"><a class="btn wide" id="cp-pf" href="#marq/' + encodeURIComponent(p.person_id) + '">Open client profile</a></div>';
    wirePick($('#cp')); if (r.payment) payWire(c, p, r.payment);
    $('#cp-pf').onclick = function () { MQ.pb = location.hash.slice(1); };
    $$('[data-void]').forEach(function (b) { b.onclick = function () { cpVoid(b.getAttribute('data-void'), function () { cpPerson(id, pid); }); }; });
    if ($('#cp-add')) $('#cp-add').onclick = function () { var b = this; b.disabled = true; cpApi('add', { id: id, person: pid }).then(function () { MQ.stale = true; CP.c = null; if (here()) cpPerson(id, pid); }, function (e) { b.disabled = false; fail(e); }); };
    $$('[data-r]').forEach(function (b) { b.onclick = function () {
      res = b.getAttribute('data-r'); $$('[data-r]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
      $('#cp-wy').hidden = res !== 'no'; $('#cp-nl').hidden = /^(no|bad|dnc)$/.test(res);
      var ev = c.date ? cpPlus(c.date, -3) : ''; if (ev && ev < today) ev = c.date >= today ? today : '';
      var s = { reg: [ev, ev ? 'เตือนให้ยืนยันก่อนงาน 3 วัน' : ''], int: [cpWork(cpPlus(today, 2)), 'นัดติดตามอีก 2 วัน'], info: [cpWork(cpPlus(today, 1)), 'ติดตามพรุ่งนี้ว่าได้รับข้อมูลแล้ว'], na: r.na >= 2 ? ['', 'ไม่รับสายครบ 3 ครั้ง เปลี่ยนไปส่ง LINE หรืออีเมล'] : [cpWork(cpPlus(today, 1)), 'โทรใหม่วันทำการถัดไป'], no: ['', 'หยุดตามงานนี้ ยังอยู่ในฐานสำหรับงานหน้า'], bad: ['', 'เปลี่ยนสถานะเป็น To verify'], dnc: ['', 'ตัดออกจากทุกงานและซ่อนเบอร์'] }[res];
      $('#cp-nx').value = s[0]; $('#cp-h').textContent = s[1];
    }; });
    if ($('#cp-sv')) $('#cp-sv').onclick = function () {
      if (!res) return toast('แตะผลการติดต่อก่อน');
      var b = this, d = new Date(); b.disabled = true; b.textContent = 'Saving…';
      doWork(p.name + ' · ' + c.name, 'stratcomMarqCampaign', { op: 'log', campaign: id, person: pid, result: res, channel: $('#cp-ch').value, why: $('#cp-why').value, note: $('#cp-nt').value.trim(), next: $('#cp-nx').value, at: today + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), uid: uid }).then(function (o) {
        MQ.stale = true; CP.c = null; if (!here()) return; if (o.queued) return out();
        var x = o.result || {}; if (x.warn) toast(x.warn);
        if (res === 'reg' && x.payment && x.payment.status === 'awaiting_slip') { toast('ลงทะเบียนแล้ว บันทึกการชำระเงินต่อได้เลย'); return cpPerson(id, pid); }
        if (CP.from === 'clients') {   // the next person on the list the client was opened from
          var l = (MQ.res && MQ.res.rows) || [], at = l.map(function (y) { return y.id; }).indexOf(pid), nx = at < 0 ? null : l.slice(at + 1).filter(function (y) { return y.tier; })[0];
          if (!x.warn) toast(nx ? 'บันทึกแล้ว คนถัดไปในรายชื่อ' : 'บันทึกแล้ว'); if (nx) return cpGo(id + '/' + encodeURIComponent(nx.id)); return out();
        }
        cpApi('today', { id: id, per: CP.per }).then(function (q) { if (!here()) return; var n = q.due.concat(q.nw).filter(function (y) { return y.id !== pid; })[0]; if (!x.warn) toast(n ? 'บันทึกแล้ว คนถัดไป' : 'บันทึกแล้ว ครบของวันนี้'); cpGo(id + (n ? '/' + encodeURIComponent(n.id) : '')); }, function () { cpGo(id); });
      }, function (e) { b.disabled = false; b.textContent = 'Save & next'; fail(e); });
    };
  }
  function payHtml(o) {
    return '<div class="cp-pay"><h2 style="margin-top:0">การชำระเงิน</h2>' + pickHtml('cy-st', CP_PAY, o.status, 'สถานะ') + '<div class="grid2"><label class="f">ยอด (บาท)<input id="cy-a" type="number" inputmode="decimal" min="0" value="' + esc(o.amount) + '"></label><label class="f">วันที่โอน<input id="cy-d" type="date" value="' + esc(o.date) + '"></label></div><label class="f">เลขอ้างอิงในสลิป<input id="cy-r" maxlength="60" value="' + esc(o.ref) + '"></label><label class="f">หลักฐาน (รูปหรือ PDF)<input id="cy-f" type="file" accept="image/*,application/pdf"></label>' +
      (o.slip ? '<p class="small">' + (/^(https|blob):/.test(o.url) ? '<a href="' + esc(o.url) + '" target="_blank" rel="noopener">' + esc(o.slip) + '</a>' : esc(o.slip)) + '</p>' : '') + (o.confirmed ? '<p class="small muted">ยืนยันเงินเข้า ' + esc(cpDate(o.confirmed)) + '</p>' : '<p class="small muted">เลือก "ชำระแล้ว" เมื่อเช็กว่าเงินเข้าบัญชีจริง</p>') + '<p class="bad small" id="cy-e" role="alert"></p><button class="btn primary wide" id="cy-s">Save payment</button></div>';
  }
  function payWire(c, p, o) {
    var uid = cpUid(), set = function (v) { var b = $$('[data-pk=cy-st] [data-pv]').filter(function (x) { return x.getAttribute('data-pv') === v; })[0]; if (b) b.click(); };
    $('#cy-f').onchange = function () { if (!this.files[0]) return; if (/^(awaiting_slip|n\/a)$/.test($('#cy-st').value)) set('slip_uploaded'); if (!$('#cy-d').value) $('#cy-d').value = mqToday(); };
    $('#cy-s').onclick = function () {
      var b = this, f = $('#cy-f').files[0], v = $('#cy-st').value, er = function (t) { $('#cy-e').textContent = t; b.disabled = false; b.textContent = 'Save payment'; };
      if (v === 'slip_uploaded' && !f && !o.slip) return er('แนบสลิปก่อน'); if (v === 'paid' && (!(Number($('#cy-a').value) > 0) || !$('#cy-d').value)) return er('ใส่ยอดและวันที่โอนก่อน'); if (v === 'paid' && !f && !o.slip && !$('#cy-r').value.trim()) return er('แนบหลักฐานหรือใส่เลขอ้างอิงก่อน');
      er(''); b.disabled = true; b.textContent = f ? 'Uploading…' : 'Saving…';
      (f ? cpSlip(f) : Promise.resolve(null)).then(function (s) {
        return doWork('ชำระเงิน ' + p.name, 'stratcomMarqCampaign', { op: 'pay', campaign: id, person: pid, status: v, amount: $('#cy-a').value, date: $('#cy-d').value, ref: $('#cy-r').value.trim(), slip: s, uid: uid });
      }).then(function (r) { MQ.stale = true; if (r.queued) return here() && out(); toast(v === 'paid' ? 'ยืนยันเงินเข้าแล้ว' : 'บันทึกการชำระเงินแล้ว'); if (here()) cpPerson(id, pid); }).catch(function (e) { if (here()) er((e && e.message) || 'บันทึกไม่สำเร็จ'); });
    };
  }
}
/* Slip as base64. Large photos are made smaller first; PDFs go as they are. */
function cpSlip(f) {
  var read = function (b) { return new Promise(function (res, rej) { var rd = new FileReader(); rd.onload = function () { res({ name: f.name, type: b.type, data: String(rd.result).split(',')[1] }); }; rd.onerror = function () { rej(new Error('อ่านไฟล์ไม่ได้')); }; rd.readAsDataURL(b); }); };
  if (!/^image\//.test(f.type) || f.size < 1.5e6) return f.size > 8e6 ? Promise.reject(new Error('ไฟล์ใหญ่เกิน 8 MB')) : read(f);
  return createImageBitmap(f).then(function (im) {
    var k = Math.min(1, 2000 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
    return new Promise(function (res) { cv.toBlob(res, 'image/jpeg', 0.85); });
  }).then(function (b) { return read(b || f); }, function () { return f.size > 8e6 ? Promise.reject(new Error('ไฟล์ใหญ่เกิน 8 MB')) : read(f); });
}

/* ---------- Calq inputs ---------- */
function tabCalq() {
  var v = S.c.calqInputs || {};
  tabBox().innerHTML = T('<p class="small muted">ข้อมูลที่ตรวจก่อนส่ง Calq (HABU + feasibility) ช่องว่างจะไม่ถูกบันทึก</p><div class="grid2">') +
    CALQ_FIELDS.map(function (k) { return '<label class="f">' + esc(k) + '<input data-cq="' + k + '" value="' + esc(v[k] || '') + '"></label>'; }).join('') + '</div><button class="btn primary wide" id="cq-save">Save Calq inputs</button>';
  $('#cq-save').onclick = function () {
    var out = {}; $$('[data-cq]').forEach(function (x) { if (x.value.trim()) out[x.getAttribute('data-cq')] = x.value.trim(); });
    doWork('Calq inputs ' + S.c.case_id, 'adminSaveCalqInputs', { id: S.c.case_id, inputs: out }).then(function (r) { if (!r.queued) { S.c.calqInputs = out; toast(T('บันทึกข้อมูลส่ง Calq แล้ว')); } }, fail);
  };
}

/* Valiq A2 desk, same server functions as the Hub's A2 button */
function tabA2() {
  var box = tabBox();
  box.innerHTML = T('<p class="muted">กำลังโหลด A2…</p>');
  API.call('stratcomA2DeskGet', S.c.case_id).then(function (r) {
    var subj = {}, comps = [];
    (r.rows || []).forEach(function (x) { if (x.row_type === 'subject') subj = x; else if (x.row_type === 'comp') comps.push(x); });
    var pre = r.prefill || {};
    if (!(r.rows || []).length) subj = { area_sqw: pre.area_sqw, frontage_m: pre.frontage_m, road_width_m: pre.road_width_m, shape: pre.shape, zoning_colour: pre.zoning_colour };
    while (comps.length < 3) comps.push({});
    var field = function (d, val, pfx) {
      var id = pfx + d[0], inp;
      if (d[2] === 'road' || d[2] === 'kind') inp = '<select id="' + id + '">' + A2_OPTS[d[2]].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (val || '') ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
      else { var v = String(val || ''); if (d[2] === 'month' && /^\d{4}-\d{2}-\d{2}/.test(v)) v = v.slice(0, 7); inp = '<input id="' + id + '" type="' + (d[2] === 'number' ? 'number" step="any' : d[2]) + '" value="' + esc(v) + '">'; }
      return '<label class="f">' + d[1] + inp + '</label>';
    };
    var compHtml = function (c, i) { return '<div class="card a2c" data-i="' + i + T('"><b>แปลงเปรียบเทียบ ') + (i + 1) + '</b><div class="grid2">' + A2_COMP.map(function (d) { return field(d, c[d[0]], 'a2c' + i + '_'); }).join('') + T('</div><label class="f">เหตุผลของค่าปรับที่ตั้งแต่ 10% หรือผิดปกติ<textarea id="a2c') + i + '_reasons" rows="2">' + esc(c.reasons) + '</textarea></label></div>'; };
    box.innerHTML = '<div class="banner" id="a2msg">' + esc(a2Msg(r.status)) + '</div>' + (pre.location_text ? T('<p class="small muted">ลูกค้าแจ้ง: ') + esc(pre.location_text) + '</p>' : '') +
      T('<h2>แปลงที่ประเมิน</h2><div class="grid2">') + A2_SUBJ.map(function (d) { return field(d, subj[d[0]], 'a2s_'); }).join('') + '</div>' +
      T('<h2>แปลงเปรียบเทียบ (อย่างน้อย 3 แปลง ช่องที่ไม่ปรับใส่ 0)</h2><div id="a2comps">') + comps.map(compHtml).join('') + '</div>' +
      '<div class="row"><button class="btn grow" id="a2add">Add comparable</button><button class="btn primary grow" id="a2save">Save and check</button></div>';
    $('#a2add').onclick = function () { var n = $$('.a2c').length; $('#a2comps').insertAdjacentHTML('beforeend', compHtml({}, n)); };
    $('#a2save').onclick = function () {
      var val = function (id) { var e = document.getElementById(id); return e ? String(e.value).trim() : ''; };
      var p = { case_id: S.c.case_id, subject: {}, comps: [] };
      A2_SUBJ.forEach(function (d) { p.subject[d[0]] = val('a2s_' + d[0]); });
      $$('.a2c').forEach(function (el, i) { var c = { comp_id: String(i + 1), reasons: val('a2c' + i + '_reasons') }; A2_COMP.forEach(function (d) { c[d[0]] = val('a2c' + i + '_' + d[0]); }); p.comps.push(c); });
      var b = this; b.disabled = true; b.textContent = 'Saving…';
      doWork('Valiq A2 ' + S.c.case_id, 'stratcomA2DeskSave', p).then(function (res) {
        b.disabled = false; b.textContent = 'Save and check';
        if (res.result) { $('#a2msg').textContent = a2Msg(res.result.status); toast(T('บันทึก A2 แล้ว')); }
      }, function (e) { b.disabled = false; b.textContent = 'Save and check'; fail(e); });
    };
  }, function (e) { box.innerHTML = '<p class="bad">' + esc(e.message || T('โหลด A2 ไม่ได้')) + '</p>'; });
}
function a2Msg(s) {
  if (!s || s.code === 'NONE') return T('ยังไม่มีข้อมูล A2 ของเคสนี้ ถ้าส่ง Valiq ตอนนี้ Valiq จะใช้วิธีเดิม');
  if (s.code === 'INCOMPLETE') return T('ยังส่ง Valiq แบบ A2 ไม่ได้ ขาด: ') + (s.errors || []).join(', ');
  var t = T('ครบแล้ว ค่าเฉลี่ยหลังปรับ ') + Number(s.value_per_sqw).toLocaleString() + T(' บ./ตร.ว. (กระจาย ') + Math.round((s.cv || 0) * 100) + '%)';
  if (s.flags && s.flags.length) t += T(' · ข้อสังเกต: ') + s.flags.join(', ');
  return t;
}

/* Files: work files and an uploaded result PDF */
function tabFiles() {
  var c = S.c;
  tabBox().innerHTML = T('<h2>ไฟล์ทำงาน</h2>') + ((c.fileList || []).length ? c.fileList.map(function (f) { return '<p><a href="' + esc(safeUrl(f.url)) + '" target="_blank" rel="noopener">' + esc(f.name) + '</a></p>'; }).join('') : T('<p class="muted">ยังไม่มี</p>')) +
    (c.files ? T('<h2>ไฟล์จากลูกค้า</h2>') + String(c.files).split(/[\s,]+/).filter(function (u) { return /^https:\/\//.test(u); }).map(function (u, i) { return '<p><a href="' + esc(u) + T('" target="_blank" rel="noopener">ไฟล์ ') + (i + 1) + '</a></p>'; }).join('') : '') +
    T('<h2>อัปโหลด</h2><label class="f">ไฟล์ทำงาน (รูปถ่ายหน้างาน เอกสาร)<input type="file" id="fw"></label>') + (caseIsKF(c) ? '' : T('<label class="f">PDF ผลที่ทำเอง (แทน PDF ที่ระบบสร้าง)<input type="file" id="fr" accept="application/pdf"></label>'));   // a result file gets a public link
  var up = function (inp, kind) {
    inp.onchange = function () {
      var f = inp.files[0]; if (!f) return;
      if (f.size > 10 * 1024 * 1024) return toast(T('ไฟล์ใหญ่เกิน 10 MB'));
      var rd = new FileReader();
      rd.onload = function () {
        toast(T('กำลังอัปโหลด…'));
        API.call('adminUploadFile', { id: c.case_id, kind: kind, file: { name: f.name, type: f.type, data: String(rd.result).split(',')[1] } }).then(function () { toast(T('อัปโหลดแล้ว')); openCase(c.case_id, 'files'); }, fail);
      };
      rd.readAsDataURL(f);
    };
  };
  up($('#fw'), 'work'); if ($('#fr')) up($('#fr'), 'result');
}

/* ---------- work that waits to be sent ----------
   Actions taken offline go out by themselves. The light beside Live shows a count only while something waits, red when one needs a choice. */
function pendBadge(l) {
  var b = $('#pend'), clash = l.filter(function (x) { return x.conflict; }).length; if (!b) return;
  b.hidden = !l.length; b.classList.toggle('bad', !!clash);
  b.textContent = clash ? clash + ' ' + T('ต้องเลือก') : l.length + ' ' + T('รอส่ง');
  b.onclick = pendSheet;
}
function pendSheet() {
  return Outbox.list().then(function (l) {
    if (!l.length) { closeSheet(); return toast(T('ส่งครบแล้ว')); }
    sheet('<h2>' + T('งานที่รอส่ง') + '</h2><p class="muted small">' + T('บันทึกไว้ตอนออฟไลน์ แอปส่งให้เองเมื่อต่ออินเทอร์เน็ตได้') + '</p>' +
      l.map(function (x) { return '<div class="card"><div style="font-weight:600">' + esc(x.label) + '</div><div class="small muted">' + T('บันทึกตอน ') + esc(x.at) + (x.error ? ' · <span class="bad">' + esc(x.error) + '</span>' : '') + '</div>' +
        (x.conflict ? '<div class="banner warn" style="margin:8px 0">' + T('ระหว่างนั้นมีการแก้เคสนี้จาก Hub หรือเครื่องอื่น เลือกว่าจะใช้ฉบับไหน') + '</div><div class="row"><button class="btn" data-force="' + x.qid + '">Send my version</button><button class="btn danger" data-drop="' + x.qid + '">Discard mine</button></div>' : '<button class="btn danger" style="margin-top:8px" data-drop="' + x.qid + '">Remove</button>') + '</div>'; }).join('') +
      '<div class="sheet-foot"><button class="btn primary wide" id="flush">Send now</button><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Close</button></div>');
    $$('[data-drop]').forEach(function (b) { b.onclick = function () { Outbox.remove(b.getAttribute('data-drop')).then(pendSheet); }; });
    $$('[data-force]').forEach(function (b) { b.onclick = function () { var x = l.filter(function (y) { return y.qid === b.getAttribute('data-force'); })[0]; x.force = true; b.disabled = true; sendItem(x).then(function () { return Outbox.remove(x.qid); }).then(pendSheet, function (e) { b.disabled = false; fail(e); }); }; });
    $('#flush').onclick = function () { if (!navigator.onLine) return toast(T('ยังต่ออินเทอร์เน็ตไม่ได้')); this.disabled = true; Outbox.flush().then(pendSheet); };
  });
}

/* ---------- Upskill ----------
   Two ways to order, and the server says which one is on (UP.d.on):
   off: tick skills, copy one order, paste it to Claude. The page says that nothing has started.
   on : tick skills that can be ordered, press Upskill. The page then shows only what the server's rows say, never what a press hoped for.
   Skills, reasons, runs and reports come from the server behind the sign-in and are never written in this public file. See README. */
var UP = { d: null, id: '', tab: '', q: '', sel: {}, shut: {}, h: {}, key: '', scroll: 0, mode: 'update', focus: '', copied: null, full: {}, picks: {}, seen: {}, hide: '', walk: null };
var UP_GROUPS = [['home', T('ที่อยู่อาศัยและที่ดิน')], ['income', T('อสังหาฯ เชิงพาณิชย์')], ['own', T('คลังข้อมูลของคุณ')], ['law', T('กฎหมายและเกณฑ์')], ['value', T('ประเมินมูลค่าและการเงิน')], ['work', T('ขั้นตอนทำงาน')], ['style', T('ภาษาและรูปแบบ')], ['', T('หมวดอื่น')]];
var UP_URL = new RegExp('^https://[^\\s"<>\\x27]+$'), UP_FILE = new RegExp('^https://(docs|drive)\\.google\\.com/[^\\s"<>\\x27]+$');   // only links of this shape are ever made clickable
var UP_LIVE = /^(queued|sent|working|approved|building)$/;
var UP_STEPS = [T('ส่งแล้ว'), T('หาของใหม่'), T('คุณอนุมัติ'), T('สร้างและทดสอบ'), T('เริ่มใช้')];
function upT(o, k) { return (LANG === 'en' && o[k + '_en']) || o[k] || ''; }
function upL(o, k) { var l = (LANG === 'en' && o[k + '_en']) || o[k]; return Array.isArray(l) ? l : []; }
function up2(v) { var p = String(v || '').split(' | '); return (LANG === 'en' && p[1]) || p[0]; }   // Claude writes short lines as "ไทย | English"
function upSkill(id) { return UP.d.skills.filter(function (s) { return s.id === id; })[0]; }
function upRuns() { return UP.d.runs || []; }
function upRun(id) { return upRuns().filter(function (r) { return r.skill === id; })[0]; }
function upWide() { return LG && innerWidth >= 1000; }
function upOff() { return !DEMO && (!navigator.onLine || NET_DOWN); }
function upN(n) { return nOf(n, T('สกิล')); }
function upGroup(s) { return UP_GROUPS.some(function (g) { return g[0] === s.group; }) ? s.group : ''; }
function upDate(v) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(v || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'th-TH-u-ca-gregory', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
function upWhen(v) { return !v ? '' : v.slice(0, 10) === String(UP.d.now || '').slice(0, 10) ? v.slice(11, 16) : upDate(v) + ' ' + v.slice(11, 16); }
function upCan(s) { return s.lock !== 'open' && (!UP.d.on || !s.lock); }                          // a box to tick only where an order would be taken
function upLive(r) { return !!r && UP_LIVE.test(r.state) && !r.stuck && !(r.state === 'approved' && r.wake === 'hold'); }
function upMine(r) { return !!r && (r.state === 'review' || r.state === 'yours' || r.stuck === true); }
function upPicked() { return UP.d.skills.filter(function (s) { return UP.sel[s.id] && upCan(s); }); }
function upTake(d) {
  if (!d || !Array.isArray(d.skills)) throw { code: 'error', message: T('รายการสกิลที่ได้มาอ่านไม่ออก') };
  UP.d = d; Object.keys(UP.sel).forEach(function (id) { var s = upSkill(id); if (!s || !upCan(s)) delete UP.sel[id]; });
  if (!DEMO) DB.set('upskill', d);
  upBadge(); return d;
}
function upLoad() { return API.call('stratcomUpskillSkills', null).then(upTake); }
function upBadge() { var n = UP.d ? upRuns().filter(upMine).length : 0, el = $('#upcount'); if (el) { el.textContent = n || ''; if (n) el.setAttribute('aria-label', n + T(' สกิลรอคุณ')); else el.removeAttribute('aria-label'); } }
/* At start: the count beside Upskill, only on a device that has seen orders before. */
function upWatch() { if (DEMO) return; DB.get('upskill').then(function (v) { if (!v || !v.skills || UP.d) return; UP.d = v; upBadge(); if (v.on || (v.runs || []).length) upLoad().catch(function () {}); }).catch(function () {}); }
function upPoll() {
  clearTimeout(upPoll.t);
  if (scrNow() !== 'upskill' || !UP.d || !upRuns().some(upLive)) return;
  upPoll.t = setTimeout(function () { if (document.visibilityState !== 'visible' || upOff() || !$('#sheet').hidden) return upPoll(); upLoad().then(function () { UP.err = ''; drawUpskill(); }, function (e) { UP.err = (e && e.message) || ''; drawUpskill(); }); }, DEMO ? 1500 : 20000);
}
function showUpskill(id) {
  UP.id = id || ''; UP.key = ''; if (!id || !UP.walk || UP.walk.indexOf(id) < 0) UP.walk = null;
  if (!UP.d) view('Upskill', '', '<div class="up-sk" aria-label="' + T('กำลังโหลด…') + '" role="status">' + new Array(7).join('<i></i>') + '</div>');
  (DEMO || UP.kept ? Promise.resolve() : Promise.all([DB.get('upskill'), DB.get('upskill-review')]).then(function (v) { UP.kept = 1; if (v[0] && v[0].skills && !UP.d) UP.d = v[0]; if (v[1]) { UP.picks = v[1].picks || {}; UP.seen = v[1].seen || {}; UP.hide = v[1].hide || ''; } })).then(function () {
    if (UP.d) { Splash.done(); drawUpskill(); } return upLoad();
  }).then(function () { UP.err = ''; Splash.done(); drawUpskill(); }, function (e) {
    Splash.done(); if (scrNow() !== 'upskill') return; UP.err = (e && e.message) || T('ทำไม่สำเร็จ'); if (UP.d) return drawUpskill();
    view('Upskill', '', '<div class="empty"><b>' + T('เปิดรายการสกิลไม่ได้') + '</b><p class="muted">' + esc(UP.err) + '</p><button class="btn" id="up-again">Try again</button></div>');
    $('#up-again').onclick = function () { showUpskill(id); };
  });
}
/* ---- what a run and a skill can say about themselves ---- */
function upState(r) {
  if (!r) return null;
  var late = r.stuck && r.state !== 'paused' && r.wake !== 'hold';
  if (late) return ['bad', r.state === 'sent' || r.state === 'approved' ? T('Claude ยังไม่รับคำสั่ง') : T('Claude เงียบไปนาน อาจหยุดแล้ว')];
  if (r.stop_asked && /^(working|building)$/.test(r.state)) return ['wait', T('กำลังหยุด')];
  return { queued: ['wait', T('รอคิว')], sent: ['wait', T('ส่งแล้ว รอ Claude รับ')], working: ['run', up2(r.step) || (r.mode === 'check' ? T('Claude กำลังเช็ก') : T('Claude กำลังหาของใหม่'))],
    review: ['you', T('รอคุณอนุมัติ')], approved: r.wake === 'hold' ? r.stuck ? ['you', T('พร้อมสร้างแล้ว รอคุณสั่งทำต่อ')] : ['wait', T('อนุมัติแล้ว ขั้นสร้างยังไม่เปิด')] : ['wait', T('อนุมัติแล้ว รอ Claude เริ่มสร้าง')],
    building: ['run', up2(r.step) || T('Claude กำลังสร้างและทดสอบ')], yours: r.failed ? ['bad', T('ทดสอบไม่ผ่าน ยังใช้ไม่ได้')] : ['you', r.kind === 'register' ? T('ทดสอบผ่านแล้ว รอคุณเริ่มใช้') : r.kind === 'save' ? T('เหลือคุณกด Save') : T('เหลือคุณอัปโหลด')],
    paused: ['you', T('พักไว้เพราะถึงขีดจำกัดการใช้งาน')], found: ['new', T('มีของใหม่')], none: ['ok', T('ไม่มีของใหม่')], done: ['ok', T('ใช้ฉบับใหม่แล้ว')], undone: ['wait', T('กลับไปใช้ฉบับก่อนหน้าแล้ว')],
    error: ['bad', T('ทำไม่สำเร็จ')], stopped: ['wait', T('หยุดไว้')], discarded: ['wait', T('ทิ้งผลรอบนี้แล้ว')] }[r.state] || ['wait', r.state];
}
function upLock(s) { return { pending: T('ฉบับก่อนหน้ายังรอคุณติดตั้ง'), file: T('ต้องมีไฟล์จากคุณก่อน'), none: T('ไม่มีข้อมูลใหม่ให้ค้น'), closed: T('ยังไม่เปิดให้สั่งจากแอป') }[s.lock] || ''; }
function upCounts(n) { return n ? [[T('เพิ่มใหม่'), n.add], [T('เปลี่ยนค่า'), n.change], [T('ขัดกัน'), n.conflict]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join(' · ') : ''; }
/* Orders with their runs, the newest first. */
function upOrders() {
  var by = {}, out = [];
  upRuns().forEach(function (r) { if (!by[r.order_id]) out.push(by[r.order_id] = { id: r.order_id, runs: [] }); by[r.order_id].runs.push(r); });
  out.forEach(function (o) { o.runs.sort(function (a, b) { return a.seq - b.seq; }); });
  return out.sort(function (a, b) { return a.id < b.id ? 1 : -1; });
}
/* ---- the list ---- */
function upTabs() {
  var sk = UP.d.skills, mine = upRuns().filter(upMine).length;
  return UP.d.on ? [['can', T('สั่งได้ตอนนี้'), sk.filter(upCan).length], ['all', T('ทุกสกิล'), sk.length], ['mine', T('รอคุณ'), mine]]
    : [['all', T('ทุกสกิล'), sk.length], ['pick', T('ควรอัปก่อน'), sk.filter(function (s) { return s.rank; }).length]].concat(mine ? [['mine', T('รอคุณ'), mine]] : []).filter(function (x) { return x[2]; });
}
function upShown() {
  var q = UP.q.trim().toLowerCase(), l = UP.d.skills, byRank = function (x, y) { return (x.rank || 99) - (y.rank || 99); };
  if (UP.tab === 'mine') return l.filter(function (s) { return upMine(upRun(s.id)); });
  if (UP.tab === 'can') return l.filter(upCan).sort(byRank);
  if (UP.tab === 'pick') return l.filter(function (s) { return s.rank; }).sort(byRank);
  return !q ? l : l.filter(function (s) { return [s.id, s.name, s.name_en, s.why, s.why_en].join(' ').toLowerCase().indexOf(q) >= 0; });
}
function upBox(l, attr, label) {
  l = l.filter(upCan); var n = l.filter(function (s) { return UP.sel[s.id]; }).length;
  return l.length ? '<label class="up-ck"><input type="checkbox" ' + attr + ' aria-label="' + esc(label) + '"' + (n === l.length ? ' checked' : '') + (n && n < l.length ? ' data-mix="1"' : '') + '></label>' : '';
}
function upRowHtml(s, sel) {
  var r = upRun(s.id), st = upState(r), on = UP.sel[s.id] && upCan(s), old = r && /^(none|done|undone|stopped|discarded)$/.test(r.state), say = function (c, t) { return t ? '<span class="up-s ' + c + '">' + esc(t) + '</span>' : ''; };
  var txt = '<b>' + esc(s.id) + '</b><span class="up-n">' + esc(upT(s, 'name')) + '</span>' + (st && !old ? '' : s.why ? '<span class="up-w">' + esc(upT(s, 'why')) + '</span>' : '') +
    (st ? say(st[0], st[1] + (old && r.state_at ? ' · ' + upWhen(r.state_at) : r.state === 'review' && upCounts(r.n) ? ' · ' + upCounts(r.n) : r.state === 'error' && r.error ? ': ' + up2(r.error) : '')) : '') +
    (s.note ? say('', upT(s, 'note')) : '') + (UP.d.on ? (s.lock && s.lock !== 'open' && !(s.lock === 'pending' && s.note) ? say('wait', upLock(s)) : '') : s.need === 'file' ? say('wait', T('ต้องแนบไฟล์จากคุณ')) : '');
  var box = UP.tab === 'mine' ? '' : upCan(s) ? '<label class="up-ck"><input type="checkbox" data-ck="' + esc(s.id) + '" aria-label="' + T('เลือก ') + esc(s.id) + '"' + (on ? ' checked' : '') + '></label>' : '';
  return '<div class="up-row' + (box ? '' : ' nock') + (s.id === sel ? ' on' : '') + (on ? ' tick' : '') + '">' + box + '<button class="up-open" data-a="open|' + esc(s.id) + '"' + (s.id === sel ? ' aria-current="true"' : '') + '>' + txt + '<i class="up-go" aria-hidden="true">›</i></button></div>';
}
function upTopHtml() {
  var h = '';
  if (UP.err || upOff()) h += '<div class="banner warn" role="status">' + (UP.d.on ? T('อ่านสถานะล่าสุดไม่ได้ กำลังแสดงข้อมูลเมื่อ ') + esc(upWhen(UP.d.now)) : T('อ่านรายการล่าสุดไม่ได้ กำลังแสดงรายการที่เก็บไว้ในเครื่อง ยังเลือกและคัดลอกคำสั่งได้')) + (navigator.onLine ? ' <button class="btn" data-a="again">Try again</button>' : '') + '</div>';
  return h + upOrdersHtml() + upWayHtml();
}
/* Progress of the order at work, then what came out of the last one until he dismisses it. */
function upOrdersHtml() {
  var l = upOrders(), h = '';
  l.forEach(function (o) {
    var live = o.runs.filter(function (r) { return upLive(r) || (r.stuck && r.wake !== 'hold'); }); if (!live.length) return;
    var bad = live.filter(function (r) { return r.stuck; })[0], now = bad || live.filter(function (r) { return /^(working|building)$/.test(r.state); })[0] || live[0], st = upState(now), done = o.runs.length - live.length, n = o.runs.length;
    var what = now.state === 'paused' ? T('งานที่ทำไปแล้วไม่หาย กดทำต่อได้เมื่อใช้งานได้อีกครั้ง') : bad ? T('สกิลทุกตัวยังเป็นฉบับเดิม') : now.state === 'sent' || now.state === 'approved' ? T('ยังไม่มีอะไรเริ่มทำ ปิดแอปได้') : T('ปิดแอปได้ งานทำต่อเอง');
    h += '<div class="up-batch' + (bad && now.state !== 'paused' ? ' late' : '') + '" role="status"><div class="row between"><b class="' + (st[0] === 'bad' ? 'bad' : st[0] === 'run' ? 'up-dot' : '') + '">' + esc(now.skill) + ': ' + esc(st[1]) + '</b>' + (n > 1 ? '<span class="small muted">' + done + ' / ' + n + '</span>' : '') + '</div>' + (n > 1 ? '<div class="up-bar"><i style="width:' + Math.round(100 * done / n) + '%"></i></div>' : '') +
      '<div class="row between up-late"><span class="small">' + what + '</span><span class="row">' + (bad ? '<button class="btn" data-a="resend|' + esc(o.id) + '">' + (now.state === 'paused' ? 'Continue' : 'Send again') + '</button>' : '') + (live.some(function (r) { return /^(queued|sent|working|paused)$/.test(r.state) && !r.stop_asked; }) ? '<button class="btn" data-a="stop|' + esc(o.id) + '">Stop</button>' : '') + '</span></div></div>';
  });
  var last = l[0];
  if (last && !h && UP.hide !== last.id && last.runs.some(function (r) { return !/^(stopped|discarded)$/.test(r.state); })) {
    var c = {}, seen = []; last.runs.forEach(function (r) { var t = upState(r)[1]; if (!c[t]) { c[t] = 0; seen.push(t); } c[t]++; });
    var rev = last.runs.filter(function (r) { return r.state === 'review' || r.state === 'yours'; });
    h = '<div class="up-batch"><div class="row between"><b>' + T('ผลรอบล่าสุด') + '</b><button class="linkbtn" data-a="hide|' + esc(last.id) + '">Dismiss</button></div><div class="up-res">' + (last.runs.length === 1 ? '<span>' + esc(last.runs[0].skill) + ': <b>' + esc(seen[0]) + '</b></span>' : seen.map(function (t) { return '<span><b>' + c[t] + '</b> ' + esc(t) + '</span>'; }).join('')) + '</div>' + (rev.length ? '<button class="btn gold" data-a="walk">Review ' + rev.length + '</button>' : '') + '</div>';
  }
  return h;
}
/* While the page can only copy, say so where he looks before and after pressing, not only inside the pop-up. */
function upChat(cls, attr) { return '<a class="btn ' + cls + '" target="_blank" rel="noopener" href="' + esc(UP.d.chat || 'https://claude.ai/messages') + '"' + (attr || '') + '>Open Claude</a>'; }
function upWayHtml() {
  var c = UP.copied; if (!UP.d.skills.length) return '';
  return c ? '<div class="banner warn up-way" role="status"><b>' + T('คัดลอกคำสั่งแล้ว แต่ยังไม่มีงานเริ่ม') + '</b><span>' + esc(upN(c.n)) + ' · ' + esc(c.at) + '<br>' + T('วางในแชต upskill แล้วกดส่ง งานจึงเริ่ม ผลจะอยู่ในแชตนั้น') + '</span><span class="row">' + upChat('gold') + '<button class="btn" data-a="sent">I have sent it</button></span></div>'
    : UP.d.on ? '' : '<div class="banner warn up-way"><b>' + T('หน้านี้ยังเริ่มงานเองไม่ได้') + '</b><span>' + T('คัดลอกคำสั่ง แล้ววางในแชต upskill และกดส่ง งานจึงเริ่ม') + '</span></div>';
}
function upTabsHtml() {
  var l = upTabs(); if (!UP.d.skills.length || l.length < 2) return '';
  return '<div class="tabs sub up-tabs n' + l.length + '" role="tablist">' + l.map(function (x) { var on = UP.tab === x[0]; return '<button role="tab" data-a="tab|' + x[0] + '" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '">' + x[1] + ' <span class="up-c1">' + x[2] + '</span></button>'; }).join('') + '</div>';
}
function upHeadHtml() {
  var l = upShown().filter(upCan); if (!l.length || UP.tab === 'mine') return '';
  return '<div class="up-head">' + upBox(l, 'data-ckall="1"', T('เลือกทั้งหมด')) + '<span>' + (UP.tab === 'all' && UP.q.trim() ? T('เลือกที่ค้นเจอ') : UP.d.on && UP.tab === 'all' ? T('เลือกทุกตัวที่สั่งได้') : T('เลือกทั้งหมด')) + ' <span class="muted">' + l.length + '</span></span></div>';
}
function upListHtml(sel) {
  var l = upShown(), box = function (x) { return '<div class="up-l">' + x.map(function (s) { return upRowHtml(s, sel); }).join('') + '</div>'; };
  if (!UP.d.skills.length) return '<div class="empty"><b>' + T('ยังไม่มีสกิลในรายการ') + '</b></div>';
  if (UP.tab === 'mine') return l.length ? box(l) : '<div class="empty"><b>' + T('ไม่มีอะไรรอคุณ') + '</b><p class="muted">' + T('ผลที่ต้องให้คุณอนุมัติจะมาอยู่ที่นี่') + '</p></div>';
  if (UP.tab === 'can' && !l.length) return '<div class="empty"><b>' + T('ตอนนี้ไม่มีสกิลที่สั่งได้') + '</b><p class="muted">' + T('ตัวที่มีคำสั่งค้างอยู่ต้องจบก่อน ตัวอื่นจะเปิดทีละกลุ่ม') + '</p><button class="btn" data-a="tab|all">See all</button></div>';
  if (UP.tab !== 'all') return box(l);
  if (!l.length) return '<div class="empty"><b>' + T('ไม่พบสกิลที่ค้นหา') + '</b><button class="btn" data-a="noq">Clear search</button></div>';
  return '<div class="up-gs">' + UP_GROUPS.map(function (g) {
    var x = l.filter(function (s) { return upGroup(s) === g[0]; }), shut = UP.shut[g[0]] && !UP.q.trim(), n = x.filter(function (s) { return UP.sel[s.id]; }).length, b = upBox(x, 'data-ckg="' + g[0] + '"', T('เลือกทั้งหมวด ') + g[1]); if (!x.length) return '';
    return '<section class="up-g"><div class="up-gh' + (b ? '' : ' nock') + '">' + b + '<h2><button data-a="fold|' + g[0] + '" aria-expanded="' + !shut + '">' + esc(g[1]) + ' <span class="muted small">' + x.length + (shut && n ? ' · ' + T('เลือก ') + n : '') + '</span><i aria-hidden="true">' + (shut ? '+' : '−') + '</i></button></h2></div>' + (shut ? '' : box(x)) + '</section>';
  }).join('') + '</div>';
}
function upBarHtml() {
  var n = upPicked().length, d = UP.d; if (!d.skills.length || (UP.walk && upWide())) return '';
  if (UP.tab === 'mine') { var w = upWalkIds().length; return w ? '<button class="sq main" data-a="walk">Review ' + w + '</button>' : ''; }
  if (d.on && !d.skills.some(upCan)) return '';
  var shown = upShown(), out = upPicked().filter(function (s) { return shown.indexOf(s) < 0; }).length, over = d.on ? n - (d.max || 3) : 0, off = d.on && upOff();
  return '<div class="row between up-say" aria-live="polite"><span>' + (n ? '<b>' + T('เลือกแล้ว ') + n + '</b>' + (over > 0 ? ' <span class="bad">· ' + T('สั่งได้ครั้งละไม่เกิน ') + d.max + '</span>' : out ? ' <span class="muted">· ' + T('ไม่ได้อยู่ในรายการนี้ ') + out + '</span>' : '') : '<span class="muted">' + T('ติ๊กสกิลที่ต้องการ') + '</span>') + '</span>' + (n ? '<button class="linkbtn" data-a="clear">Clear</button>' : '') + '</div>' +
    '<button class="sq main" data-a="order"' + (n && over <= 0 && !off ? '' : ' disabled') + '>' + (off ? 'Offline' : d.on ? 'Upskill' + (n ? ' · ' + n : '') : 'Write order' + (n ? ' · ' + n : '')) + '</button>';
}
/* ---- a run on the skill's own page ---- */
function upFull(r) {   // the report comes on its own call, once per version of it
  var k = [r.run_id, r.report_no, r.state, r.version].join('|'), f = UP.full[k];
  if (!f) { f = UP.full[k] = { wait: 1 }; API.call('stratcomUpskillRun', { run_id: r.run_id }).then(function (o) { UP.full[k] = o; drawUpskill(); }, function (e) { UP.full[k] = { err: (e && e.message) || T('ทำไม่สำเร็จ') }; drawUpskill(); }); }
  return f;
}
function upItems(f) { return ((f.report || {}).items || []).filter(function (x) { return x && x.id; }); }
/* What he chose, or the suggestion where his order of sources settles it. */
function upPicks(r, f) { var p = UP.picks[r.run_id + '|' + r.report_no] = UP.picks[r.run_id + '|' + r.report_no] || {}; upItems(f).forEach(function (x) { if ((x.options || []).length && p[x.id] === undefined) p[x.id] = x.must_choose ? '' : x.suggest || ''; }); return p; }
function upMiss(r, f) { var p = upPicks(r, f); return upItems(f).filter(function (x) { return (x.options || []).length && !p[x.id]; }).length; }
function upKeep() { if (!DEMO) DB.set('upskill-review', { picks: UP.picks, seen: UP.seen, hide: UP.hide }); }
function upSrcHtml(x) {
  var l = (x.src || []).map(function (s) { var n = esc(s.name || T('ไม่ระบุชื่อแหล่ง')), u = UP_URL.test(s.url || '') ? s.url : ''; return (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + n + '</a>' : n) + ' · ' + (upDate(s.date) || T('ไม่ระบุวันที่')) + (s.rank ? ' · ' + T('แหล่งลำดับ ') + esc(s.rank) : ''); });
  return l.length ? '<div class="small muted up-src">' + l.join('<br>') + '</div>' : '';
}
/* Old and new values. "Name 112; Name 64" on both sides with the same names becomes a table, any other long list becomes lines. */
function upValHtml(x) {
  var o = up2(x.old), n = up2(x.new), cut = function (v) { return v.split(/;\s+/).filter(String); }, a = cut(o), b = cut(n), one = function (t) { return /^(.+?)\s+([\d,.]+%?)(?:\s+\((.+)\))?$/.exec(t); };
  if (!o && !n) return '';
  if (a.length < 2 && b.length < 2) return '<div class="up-ch">' + (o ? (x.options || []).length ? '<span class="was">' + esc(o) + '</span> → ' : '<s>' + esc(o) + '</s> ' : '') + (n ? '<span>' + esc(n) + '</span>' : '') + '</div>';
  var pa = a.map(one), pb = b.map(one), val = function (m) { return esc(m[2]) + (m[3] ? '<small>' + esc(m[3]) + '</small>' : ''); };
  if (a.length === b.length && pa.every(function (m, i) { return m && pb[i] && m[1] === pb[i][1]; }))
    return '<table class="up-tb"><thead><tr><th scope="col">' + T('โครงการหรือรายการ') + '</th><th scope="col">' + T('ค่าเดิม') + '</th><th scope="col">' + T('ค่าใหม่') + '</th></tr></thead><tbody>' + pa.map(function (m, i) { return '<tr><th scope="row">' + esc(m[1]) + '</th><td>' + val(m) + '</td><td><b>' + val(pb[i]) + '</b></td></tr>'; }).join('') + '</tbody></table>';
  var list = function (t, l) { return l.length ? (o && n ? '<div class="small muted">' + t + '</div>' : '') + '<ul class="full-list up-ls">' + l.map(function (v) { return '<li>' + esc(v) + '</li>'; }).join('') + '</ul>' : ''; };
  return list(T('ค่าเดิม'), a) + list(T('ค่าใหม่'), b);
}
function upItemHtml(x, p, live) {
  var opt = x.options || [], why = upT(x, 'why');
  return '<div class="up-c"><b>' + esc(upT(x, 'title')) + '</b>' + upValHtml(x) + (opt.length ? '<div class="up-opts" role="radiogroup" aria-label="' + esc(upT(x, 'title')) + '">' + opt.map(function (o) { var on = p[x.id] === o.id, s = (x.src || [])[o.src]; return '<button class="up-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '"' + (live ? '' : ' disabled') + ' data-a="pick|' + esc(x.id) + '|' + esc(o.id) + '"><b>' + esc(up2(o.text)) + '</b>' + (s ? '<span class="small muted">' + esc(s.name || '') + (s.date ? ' · ' + esc(upDate(s.date)) : '') + '</span>' : '') + (!x.must_choose && x.suggest === o.id ? '<span class="small up-sug">' + T('แนะนำตามลำดับแหล่งของคุณ') + '</span>' : '') + '</button>'; }).join('') + '</div>' + (p[x.id] || !live ? '' : '<div class="small bad up-need">' + T('ข้อนี้คุณต้องเลือกเอง') + '</div>')
    : '') + (why ? '<div class="small">' + esc(why) + '</div>' : '') + upSrcHtml(x) + '</div>';
}
function upReportHtml(r) {
  var f = upFull(r); if (f.wait) return '<p class="muted" role="status">' + T('กำลังเปิดรายงาน…') + '</p>';
  if (f.err || f.unreadable || !f.report) return '<div class="banner warn">' + esc(f.err || T('อ่านรายงานนี้ไม่ออก')) + ' <button class="btn" data-a="refull">Try again</button></div>';
  var rep = f.report, p = upPicks(r, f), l = upItems(f), live = r.state === 'review', left = live ? upMiss(r, f) : 0, not = rep.not_checked || [], also = (rep.impact || []).filter(function (i) { return i !== r.skill; }), n = 0;
  var part = function (id, t, x, open) { n += x.length; return x.length ? '<details class="info-box" data-d="' + id + '"' + (open ? ' open' : '') + '><summary>' + t + ' ' + x.length + '</summary><div>' + x.map(function (y) { return upItemHtml(y, live ? p : f.picks || {}, live); }).join('') + '</div></details>' : ''; }, of = function (k) { return l.filter(function (x) { return x.kind === k && !(x.options || []).length; }); };
  var pick = l.filter(function (x) { return (x.options || []).length; });
  return (upT(rep, 'summary') ? '<p class="up-why">' + esc(upT(rep, 'summary')) + '</p>' : '') + (not.length ? '<div class="banner warn"><b>' + T('สิ่งที่ยังไม่ได้ตรวจ') + '</b><ul class="full-list">' + not.map(function (x) { return '<li>' + esc(up2(x)) + '</li>'; }).join('') + '</ul></div>' : '') +
    (f.base && f.base.installed === false ? '<div class="banner warn">' + T('เทียบกับฉบับที่คุณอนุมัติแล้วแต่ยังไม่ได้ติดตั้ง') + (f.base.version ? ': ' + esc(f.base.version) : '') + '</div>' : '') +
    (pick.length ? '<h3 class="up-h3">' + (live ? T('ค่าที่ต้องเลือก') : T('ขัดกัน')) + ' ' + pick.length + (left ? ' <span class="small bad">' + T('เหลืออีก ') + left + '</span>' : '') + '</h3>' + pick.map(function (x) { return upItemHtml(x, live ? p : f.picks || {}, live); }).join('') : '') +
    part('c', T('เปลี่ยนค่า'), of('change').concat(of('conflict')), true) + part('a', T('เพิ่มใหม่'), of('add'), true) + part('s', T('พบแต่ไม่ใช้'), of('skip'), false) +
    (also.length ? '<p class="small muted">' + T('สกิลที่ควรตรวจตาม: ') + esc(also.join(', ')) + '</p>' : '') + (UP_FILE.test(rep.full_url || '') ? '<p><a href="' + esc(rep.full_url) + '" target="_blank" rel="noopener noreferrer">' + T('เปิดรายงานฉบับเต็ม') + '</a></p>' : '');
}
function upYoursHtml(r) {
  var f = upFull(r), x = f.finish || {}, file = UP_FILE.test(x.file_url || '') ? x.file_url : '';
  if (f.wait) return '<p class="muted" role="status">' + T('กำลังเปิดรายงาน…') + '</p>';
  if (f.err) return '<div class="banner warn">' + esc(f.err) + ' <button class="btn" data-a="refull">Try again</button></div>';
  return '<div class="kv"><span>' + T('ฉบับใหม่') + '</span><span>' + esc(x.version || '-') + '</span></div>' + (x.prev ? '<div class="kv"><span>' + T('ฉบับที่ใช้อยู่') + '</span><span>' + esc(x.prev) + '</span></div>' : '') + (x.tests ? '<div class="kv"><span>' + T('ผลทดสอบ') + '</span><span>' + esc(up2(x.tests)) + '</span></div>' : '') +
    (r.failed ? '<div class="banner warn">' + T('ฉบับนี้ยังไม่ผ่านการทดสอบทุกข้อ สกิลยังใช้ชุดเดิม ทิ้งผลรอบนี้แล้วสั่งใหม่ได้') + '</div>' : r.kind === 'register' ? '<p>' + T('ข้อมูลชุดใหม่ผ่านการทดสอบแล้ว สกิลยังใช้ชุดเดิมจนกว่าคุณกดปุ่มด้านล่าง และย้อนกลับได้') + '</p>'
      : '<ol class="up-feed">' + (r.kind === 'save' ? '<li>' + T('เปิดแชต upskill ใน Claude แล้วกด Save บนการ์ดสกิล') + '</li>' : '<li>' + (file ? '<a href="' + esc(file) + '" target="_blank" rel="noopener noreferrer">' + T('เปิดไฟล์สกิลใหม่') + '</a>' : T('เปิดแชต upskill เพื่อรับไฟล์สกิลใหม่')) + '</li><li>' + T('อัปโหลดทับตัวเดิมใน Claude') + '</li>') + '<li>' + T('กลับมากดปุ่มด้านล่าง') + '</li></ol>' + upChat(''));
}
function upRunHtml(r) {
  var st = upState(r), i = { queued: 0, sent: r.report_no ? 1 : 0, working: 1, review: 2, approved: 3, building: 3, yours: 4 }[r.state], h = '', prog = i !== undefined && r.mode !== 'check', btn = [];
  h = '<section class="up-box b-' + st[0] + '"><div class="up-bh"><b>' + esc(st[1]) + '</b><span class="small muted">' + esc(upWhen(r.state_at)) + '</span></div>' + (prog ? '<ol class="up-prog">' + UP_STEPS.map(function (x, k) { return '<li class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"' + (k === i ? ' aria-current="step"' : '') + '>' + esc(x) + '</li>'; }).join('') + '</ol>' : '');
  if (r.focus) h += '<p class="small"><span class="muted">' + T('เน้น: ') + '</span>' + esc(r.focus) + '</p>';
  if (r.note && /^(sent|working)$/.test(r.state)) h += '<p class="small"><span class="muted">' + T('คุณขอให้แก้: ') + '</span>' + esc(r.note) + '</p>';
  if (r.state === 'error' && r.error) h += '<p>' + esc(up2(r.error)) + '</p>';
  if (r.state === 'approved' && r.wake === 'hold') h += '<p class="small">' + (r.stuck ? T('ผลที่คุณอนุมัติเก็บไว้แล้ว กดทำต่อเพื่อให้ Claude สร้างฉบับใหม่') : T('ผลที่คุณอนุมัติเก็บไว้แล้ว ขั้นสร้างของสกิลนี้ยังไม่พร้อม จะขึ้นที่แท็บ รอคุณ เมื่อทำต่อได้')) + '</p>';
  if (/^(queued|sent|working|approved|building|paused|error|stopped)$/.test(r.state)) h += '<p class="small muted">' + T('สกิลยังเป็นฉบับเดิม ใช้งานได้ตามปกติ') + '</p>';
  if (r.stuck) btn.push('<button class="btn gold" data-a="resend1">' + (r.state === 'paused' || r.wake === 'hold' ? 'Continue' : 'Send again') + '</button>');
  if (/^(queued|sent|working|approved|building|paused)$/.test(r.state) && !(r.stop_asked && !r.stuck)) btn.push('<button class="btn" data-a="stop1">Stop</button>');
  if (r.state === 'done' && r.used_how === 'register' && r.prev) btn.push('<button class="btn" data-a="undo1">Go back to ' + esc(r.prev) + '</button>');
  if (btn.length) h += '<div class="row">' + btn.join('') + '</div>';
  return h + (r.state === 'review' || r.state === 'found' || (r.state === 'none' && r.summary) ? upReportHtml(r) : r.state === 'yours' ? upYoursHtml(r) : '') + '</section>';
}
function upRunFoot(r, off) {
  if (r.state === 'review') { var f = upFull(r); return '<button class="sq ghost" data-a="drop1"' + off + '>Discard</button><button class="sq ghost" data-a="back1"' + off + '>Send back</button><button class="sq main grow" data-a="ok1"' + (f.report ? off : ' disabled') + '>Approve</button>'; }
  if (r.state === 'yours') return '<button class="sq ghost' + (r.failed ? ' grow' : '') + '" data-a="drop1"' + off + '>Discard</button>' + (r.failed ? '' : '<button class="sq main grow" data-a="use1"' + (upFull(r).finish ? off : ' disabled') + '>' + (r.kind === 'register' ? 'Use this version' : r.kind === 'save' ? 'I saved it' : 'I uploaded it') + '</button>');
  return '';
}
/* ---- one skill ---- */
function upDetailHtml(s) {
  var kv = function (k, v) { return v ? '<div class="kv"><span>' + k + '</span><span>' + esc(v) + '</span></div>' : ''; }, gaps = upL(s, 'gaps'), feed = upL(s, 'feed'), on = !!UP.sel[s.id], r = upRun(s.id), off = upOff() ? ' disabled' : '', q = UP.walk, at = q ? q.indexOf(s.id) : -1, foot = r ? upRunFoot(r, off) : '', d = UP.d;
  var lock = d.on && s.lock && s.lock !== 'open' ? '<div class="banner"><b>' + esc(upLock(s)) + '</b>' + (upT(s, 'closed_why') ? '<br>' + esc(upT(s, 'closed_why')) : s.lock === 'file' && upT(s, 'need_text') ? '<br>' + esc(upT(s, 'need_text')) : s.lock === 'closed' ? '<br>' + T('ระหว่างนี้คัดลอกคำสั่งไปวางในแชตกับ Claude ได้') : '') + '</div>' : '';
  if (!foot && !(r && (upLive(r) || upMine(r) || (d.on && s.lock === 'open')))) foot = d.on && !upCan(s) ? '<button class="sq ghost grow" data-a="copy1">Write order for chat</button>'
    : '<button class="sq ghost" data-a="flip">' + (on ? 'Remove from selection' : 'Select') + '</button><button class="sq ' + (upWide() ? 'ghost' : 'main') + ' grow" data-a="one"' + (d.on ? off : '') + '>' + (d.on ? 'Upskill' : 'Write order') + (upWide() ? ': ' + esc(s.id) : '') + '</button>';
  return (at >= 0 ? '<div class="up-walk"><b>' + T('ตรวจทีละตัว ') + (at + 1) + ' / ' + q.length + '</b><span class="row"><button class="btn" data-a="walkend">Close</button>' + (at + 1 < q.length ? '<button class="btn" data-a="walknext">Next</button>' : '') + '</span></div>' : '') +
    (upWide() ? '<div class="up-h"><h1>' + esc(s.id) + '</h1><p>' + esc(upT(s, 'name')) + '</p></div>' : LG && at < 0 ? '<button class="linkbtn up-b" data-a="list">‹ Upskill</button>' : '') +
    (r ? upRunHtml(r) : '') + (s.note ? '<div class="banner">' + esc(upT(s, 'note')) + '</div>' : '') + (s.lock === 'pending' && s.note ? '' : lock) + (s.inbox ? '<div class="banner">' + T('ไฟล์ที่พบ: ') + esc(s.inbox.name) + ' · ' + esc(upWhen(s.inbox.at)) + '</div>' : '') + (s.need_text && !(d.on && lock) ? '<div class="banner warn">' + esc(upT(s, 'need_text')) + '</div>' : '') +
    (s.why ? '<h2>' + T('ทำไมควรอัป') + '</h2><p class="up-why">' + esc(upT(s, 'why')) + '</p>' : '') +
    (gaps.length ? '<div class="up-gap"><b>' + T('จุดที่เคสของคุณเคยขาด') + (s.gap_n ? ' ' + s.gap_n + ' ' + T('ครั้ง') : '') + '</b><ul class="full-list">' + gaps.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div>' : '') +
    (feed.length ? '<h2>' + T('แหล่งที่ควรค้น ตามลำดับ') + '</h2><ol class="up-feed">' + feed.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ol>' : '') +
    '<h2>' + T('ข้อมูลสกิล') + '</h2>' + kv(T('ความรู้ตอนนี้'), upT(s, 'asof') || T('ไม่ทราบ')) + kv(T('คุณตัดสิน'), upT(s, 'you')) + kv(T('สกิลที่ต้องตรวจตาม'), upL(s, 'after').join(', ')) + kv(T('อ่านข้อมูลนี้เมื่อ'), upDate(s.read_on) || T('ไม่ทราบ')) +
    (foot ? '<div class="up-foot">' + foot + '</div>' : '');
}
/* ---- drawing: only the parts that changed, so typing, scrolling and focus stay where they are ---- */
function upPut(id, html) {
  var el = $('#' + id); if (!el || UP.h[id] === html) return;
  var a = document.activeElement, k = a && el.contains(a) ? ['data-ck', 'data-ckg', 'data-ckall', 'data-a'].map(function (n) { return a.hasAttribute(n) ? [n, a.getAttribute(n)] : null; }).filter(Boolean)[0] : null;
  var was = {}; $$('details[data-d]', el).forEach(function (x) { was[x.getAttribute('data-d')] = x.open; });
  el.innerHTML = UP.h[id] = html; el.hidden = !html;
  if (UP.det === UP.id || upWide()) $$('details[data-d]', el).forEach(function (x) { var o = was[x.getAttribute('data-d')]; if (o !== undefined) x.open = o; });
  $$('[data-mix]', el).forEach(function (x) { x.indeterminate = true; });
  if (k) { var t = $$('[' + k[0] + ']', el).filter(function (x) { return x.getAttribute(k[0]) === k[1]; })[0]; if (t) t.focus({ preventScroll: true }); }
}
function drawUpskill() {
  var d = UP.d; if (!d || scrNow() !== 'upskill') return;
  var tabs = upTabs().map(function (x) { return x[0]; }); if (tabs.indexOf(UP.tab) < 0) UP.tab = tabs[0] || 'all';
  var wide = upWide(), s = UP.id && upSkill(UP.id); if (!s && wide) s = upShown()[0] || d.skills[0];
  var last = d.skills.map(function (x) { return x.read_on || ''; }).sort().pop(), mine = upRuns().filter(upMine).length;
  var key = wide ? 'w' : s ? 'd' + s.id : 'l', sub = upN(d.skills.length) + (mine ? ' · ' + T('รอคุณ ') + mine : last ? ' · ' + T('ข้อมูล ณ ') + upDate(last) : '');
  if (UP.key !== key) {
    var smp = d.sample ? '<p class="up-smp small">' + esc(upT(d, 'sample')) + '</p>' : '';
    var list = '<div class="up-a"><div id="up-top"></div><div id="up-tabs"></div><div id="up-qb"><input type="search" id="up-q" placeholder="' + T('ค้นหาสกิล') + '" aria-label="' + T('ค้นหาสกิล') + '" autocomplete="off" value="' + esc(UP.q) + '"></div><div id="up-head"></div><div id="up-list"></div><div id="up-bar"></div></div>', det = '<div class="up-d"><div id="up-det"></div></div>';
    view(wide || !s ? 'Upskill' : s.id, wide || !s ? sub : upT(s, 'name'), smp + (wide ? '<div class="up2">' + list + det + '</div>' : s ? det : list), !wide && s ? function () { location.hash = 'upskill'; } : null);
    UP.key = key; UP.h = {}; UP.det = '';
    var root = wide ? $('.up2') : $('.up-a') || $('.up-d'); root.addEventListener('click', upClick); root.addEventListener('change', upTick);
    if ($('#up-q')) $('#up-q').oninput = function () { UP.q = this.value; drawUpskill(); };
  } else if (wide || !s) $('#sub').textContent = sub;
  if (wide || !s) {
    upPut('up-top', upTopHtml()); upPut('up-tabs', upTabsHtml()); $('#up-qb').hidden = UP.tab !== 'all' || !d.skills.length;
    upPut('up-head', upHeadHtml()); upPut('up-list', upListHtml(wide && s ? s.id : '')); upPut('up-bar', upBarHtml());
  }
  if (s) { upPut('up-det', upDetailHtml(s)); if (UP.det !== s.id) { UP.det = s.id; ($('.up2 .up-d') || $('#view')).scrollTop = 0; } }
  var bar = $('.up2 #up-bar') || $('.up-foot') || $('#up-bar'); document.documentElement.style.setProperty('--upb', (bar ? bar.offsetHeight : 0) + 'px');   // messages stay clear of the buttons
  if (!s && !wide && UP.scroll) { $('#view').scrollTop = UP.scroll; UP.scroll = 0; }
  upPoll();
}
/* ---- acting ---- */
function upGo(id) { var h = id ? 'upskill/' + encodeURIComponent(id) : 'upskill'; if (location.hash === '#' + h) { UP.id = id || ''; return drawUpskill(); } if (id && !upWide() && $('.up-a')) UP.scroll = $('#view').scrollTop; location.hash = h; }
/* Nothing here is kept to be sent later: an order that leaves hours after the press would surprise him. */
function upCall(fn, arg, msg, b, then) {
  var bad = function (t) { if (b && b.isConnected) { b.disabled = false; b.removeAttribute('aria-busy'); } var e = !$('#sheet').hidden && $('#up-err'); if (e) { e.textContent = t; e.hidden = false; e.scrollIntoView({ block: 'nearest' }); } else toast(t); };
  if (upOff()) return bad(T('ออฟไลน์อยู่ ยังไม่ได้ส่งอะไร ลองใหม่เมื่อกลับมาออนไลน์'));
  if (b) { b.disabled = true; b.setAttribute('aria-busy', 'true'); }
  return API.call(fn, arg).then(upTake).then(function () { UP.err = ''; if (!$('#sheet').hidden) closeSheet(); if (msg) toast(msg); if (then) then(); drawUpskill(); }, function (e) {
    var lost = e && e.code === 'network'; bad(lost ? T('ไม่แน่ใจว่าคำสั่งถึงระบบหรือไม่ ดูสถานะก่อนกดซ้ำ') : (e && e.message) || T('ทำไม่สำเร็จ'));
    upLoad().then(drawUpskill, function () {});       // show what the server really has
  });
}
function upTopOf() { var v = $('.up2 .up-a') || ($('.up-a') && $('#view')); if (v) v.scrollTop = 0; }
/* Results are read one after another: Approve, Send back and Discard move on to the next. */
function upWalkIds() { return upShownMine().map(function (s) { return s.id; }); }
function upShownMine() { return UP.d.skills.filter(function (s) { var r = upRun(s.id); return r && (r.state === 'review' || r.state === 'yours'); }); }
function upNext(id) {
  var q = UP.walk, rest = q ? q.slice(q.indexOf(id) + 1).filter(function (x) { var r = upRun(x); return r && (r.state === 'review' || r.state === 'yours'); }) : [];
  if (rest.length) return upGo(rest[0]);
  if (q) { UP.walk = null; UP.tab = upTabs().some(function (x) { return x[0] === 'mine'; }) && upRuns().some(upMine) ? 'mine' : upTabs()[0][0]; upGo(''); }
}
function upTick(e) {
  if (e.target.type !== 'checkbox') return;
  var x = e.target, set = function (l) { l.filter(upCan).forEach(function (s) { if (x.checked) UP.sel[s.id] = 1; else delete UP.sel[s.id]; }); };
  if (x.hasAttribute('data-ck')) {
    var id = x.getAttribute('data-ck'), all = $$('#up-list [data-ck]').map(function (b) { return b.getAttribute('data-ck'); }), a = all.indexOf(UP.lastCk), b = all.indexOf(id);
    set((UP.shift && a >= 0 && a !== b ? all.slice(Math.min(a, b), Math.max(a, b) + 1) : [id]).map(upSkill)); UP.lastCk = id;
  } else if (x.hasAttribute('data-ckg')) set(upShown().filter(function (s) { return upGroup(s) === x.getAttribute('data-ckg'); }));
  else if (x.hasAttribute('data-ckall')) set(upShown());
  UP.shift = false; UP.h['up-list'] = UP.h['up-head'] = ''; drawUpskill();
}
function upClick(e) {
  if (e.target.closest('[data-ck]')) { UP.shift = e.shiftKey; return; }
  var b = e.target.closest('[data-a]'); if (!b || b.disabled) return; $('#toast').innerHTML = '';
  var p = b.getAttribute('data-a').split('|'), a = p[0], arg = p[1], s = UP.id && upSkill(UP.id) || (upWide() ? upSkill(UP.det) : null), r = s && upRun(s.id), f;
  if (a === 'open' || a === 'list') { UP.walk = null; return upGo(arg); }
  if (a === 'tab') { UP.tab = arg; UP.lastCk = ''; return drawUpskill(); }
  if (a === 'fold') { UP.shut[arg] = !UP.shut[arg]; return drawUpskill(); }
  if (a === 'again') { b.disabled = true; return showUpskill(UP.id); }
  if (a === 'noq') { UP.q = ''; $('#up-q').value = ''; $('#up-q').focus(); return drawUpskill(); }
  if (a === 'sent') { UP.copied = null; return drawUpskill(); }
  if (a === 'clear') { UP.sel = {}; return drawUpskill(); }
  if (a === 'hide') { UP.hide = arg; upKeep(); return drawUpskill(); }
  if (a === 'order') return UP.d.on ? upSendSheet(upPicked()) : upOrderSheet(upPicked());
  if (a === 'resend') return upCall('stratcomUpskillWake', { order_id: arg }, T('ส่งคำสั่งอีกครั้งแล้ว'), b);
  if (a === 'stop') return upStopSheet({ order_id: arg }, upRuns().filter(function (x) { return x.order_id === arg && /^(queued|sent|working|paused)$/.test(x.state); }));
  if (a === 'walk') { UP.walk = upWalkIds(); UP.tab = 'mine'; return upGo(UP.walk[0]); }
  if (a === 'walkend') { UP.walk = null; return upGo(''); }
  if (!s) return;
  if (a === 'walknext') return upNext(s.id);
  if (a === 'one') return UP.d.on ? upSendSheet([s]) : upOrderSheet([s]);
  if (a === 'copy1') return upOrderSheet([s]);
  if (a === 'flip') { if (UP.sel[s.id]) delete UP.sel[s.id]; else UP.sel[s.id] = 1; UP.h['up-list'] = UP.h['up-head'] = ''; return drawUpskill(); }
  if (!r) return;
  if (a === 'refull') { Object.keys(UP.full).forEach(function (k) { if (k.indexOf(r.run_id + '|') === 0) delete UP.full[k]; }); return drawUpskill(); }
  if (a === 'resend1') return upCall('stratcomUpskillWake', { run_id: r.run_id }, T('ส่งคำสั่งอีกครั้งแล้ว'), b);
  if (a === 'stop1') return upStopSheet({ run_id: r.run_id }, [r]);
  if (a === 'pick') { f = upFull(r); upPicks(r, f)[arg] = p[2]; upKeep(); return drawUpskill(); }
  f = upFull(r);
  if (a === 'ok1') {
    if (upMiss(r, f)) { var w = $('.up-need'); if (w) w.closest('.up-c').scrollIntoView({ block: 'center' }); return toast(T('เลือกค่าให้ครบก่อน เหลืออีก ') + upMiss(r, f)); }
    return upCall('stratcomUpskillDecide', { decision: 'approve', items: [{ run_id: r.run_id, report_no: r.report_no, picks: upPicks(r, f) }] }, T('อนุมัติแล้ว ') + s.id, b, function () { upNext(s.id); });
  }
  if (a === 'back1') {
    sheet('<h2>' + T('ส่งกลับให้ Claude แก้') + '</h2><label class="f">' + T('อยากให้แก้อะไร') + '<textarea id="up-note" rows="4" maxlength="1000"></textarea></label><p class="bad" id="up-err" role="alert" hidden></p><button class="btn primary wide" id="up-go" disabled>Send back</button><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Cancel</button>');
    $('#up-note').oninput = function () { $('#up-go').disabled = !this.value.trim(); }; $('#up-note').focus();
    $('#up-go').onclick = function () { upCall('stratcomUpskillDecide', { decision: 'revise', note: $('#up-note').value.trim(), items: [{ run_id: r.run_id, report_no: r.report_no }] }, T('ส่งกลับแล้ว'), this, function () { upNext(s.id); }); }; return;
  }
  if (a === 'drop1') return confirmSheet(T('ทิ้งผลรอบนี้?'), s.id + ': ' + T('สกิลจะยังเป็นฉบับเดิม'), 'Discard', function () { upCall('stratcomUpskillDecide', { decision: 'discard', items: [{ run_id: r.run_id, report_no: r.report_no }] }, T('ทิ้งผลรอบนี้แล้ว'), null, function () { upNext(s.id); }); });
  if (a === 'use1') return r.kind === 'register' ? upCall('stratcomUpskillUse', { run_id: r.run_id, version: (f.finish || {}).version }, T('ใช้ฉบับใหม่แล้ว'), b, function () { upNext(s.id); }) : upCall('stratcomUpskillInstalled', { run_id: r.run_id }, T('บันทึกแล้วว่าคุณติดตั้งฉบับใหม่'), b, function () { upNext(s.id); });
  if (a === 'undo1') return confirmSheet(T('กลับไปใช้ฉบับก่อนหน้า?'), s.id + ': ' + r.version + ' → ' + r.prev, 'Go back', function () { upCall('stratcomUpskillBack', { run_id: r.run_id, version: r.prev }, T('กลับไปใช้ฉบับก่อนหน้าแล้ว')); });
}
function upStopSheet(arg, l) {
  var go = function () { upCall('stratcomUpskillStop', arg, T('ส่งคำสั่งหยุดแล้ว')); };
  return l.length > 1 || l.some(function (r) { return /^(working|building|approved)$/.test(r.state); }) ? confirmSheet(T('หยุดงานนี้?'), l.map(function (r) { return r.skill; }).join(', ') + ': ' + T('งานที่ค้างอยู่จะไม่ถูกเก็บ สกิลยังเป็นฉบับเดิม ผลที่เสร็จแล้วยังอยู่'), 'Stop', go) : go();
}
/* Two ways to look, one text to steer it. Shared by the order that is sent and the one that is copied. */
function upAskHtml(gaps) {
  return '<p class="up-lab" id="up-ml">' + T('ให้ Claude ทำอะไร') + '</p><div class="up-pick" role="radiogroup" aria-labelledby="up-ml">' + [['update', T('หาของใหม่และเสนอสิ่งที่ควรแก้'), T('รอคุณอนุมัติก่อนแก้สกิลเสมอ')], ['check', T('เช็กอย่างเดียว'), T('บอกว่ามีของใหม่ไหม ไม่แก้สกิล')]].map(function (m) { return '<label><input type="radio" name="up-m" value="' + m[0] + '"' + (UP.mode === m[0] ? ' checked' : '') + '><span><b>' + m[1] + '</b><small>' + m[2] + '</small></span></label>'; }).join('') + '</div>%F' +
    '<label class="f">' + T('อยากให้เน้นเรื่องไหน (ไม่ใส่ก็ได้)') + '<textarea id="up-focus" rows="2" maxlength="500" placeholder="' + T('เช่น ประกาศที่ออกปีนี้') + '">' + esc(UP.focus) + '</textarea></label>' +
    (gaps.length ? '<div class="up-chips">' + gaps.map(function (g) { return '<button class="chip dash" data-gap="' + esc(g) + '">+ ' + esc(g) + '</button>'; }).join('') + '</div>' : '');
}
function upAskWire(draw) {
  var f = $('#up-focus');
  $$('[name=up-m]').forEach(function (x) { x.onchange = function () { UP.mode = x.value; draw(); }; });
  $$('[data-gap]').forEach(function (x) { x.onclick = function () { f.value = (f.value.trim() ? f.value.trim() + '\n' : '') + x.getAttribute('data-gap'); UP.focus = f.value; x.hidden = true; draw(); }; });
  f.oninput = function () { UP.focus = f.value; draw(); }; draw();
}
function upAskFor(l) { var key = l.map(function (s) { return s.id; }).join(); if (UP.forIds !== key) { UP.forIds = key; UP.focus = ''; } $('#toast').innerHTML = ''; }   // a focus typed for other skills must not slip into this order
/* Before an order goes out: which skills, what happens, and that nothing changes without him. */
function upSendSheet(l) {
  var one = l.length === 1 ? l[0] : null, d = UP.d, rounds = Math.ceil(l.length / (d.round || 3)); upAskFor(l);
  sheet('<h2>' + (one ? 'Upskill ' + esc(one.id) : 'Upskill ' + upN(l.length)) + '</h2>' + (one ? '' : '<p class="up-names">' + l.map(function (s) { return '<span>' + esc(s.id) + '</span>'; }).join('') + '</p>') + upAskHtml(one ? upL(one, 'gaps') : []).replace('%F', '') +
    '<ul class="full-list small up-what"><li id="up-w1"></li>' + (rounds > 1 ? '<li>' + T('ทำทีละรอบ จำนวนรอบ: ') + rounds + '</li>' : '') + '<li>' + T('ใช้โควตา Claude ของคุณ กด Stop ได้ทุกเมื่อ') + '</li></ul>' +
    '<div class="sheet-foot"><p class="bad" id="up-err" role="alert" hidden></p><button class="btn primary wide" id="up-go"></button><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Cancel</button></div>');
  upAskWire(function () { $('#up-go').textContent = UP.mode === 'check' ? 'Start check' : 'Start upskill'; $('#up-w1').textContent = UP.mode === 'check' ? T('Claude เช็กแล้วรายงานผล สกิลไม่ถูกแก้') : T('ตัวที่ไม่มีของใหม่จะจบแค่นั้น ตัวที่มีจะหยุดรอคุณอนุมัติ ฉบับเดิมไม่ถูกแก้จนกว่าคุณกดเริ่มใช้'); });
  $('#up-go').onclick = function () { upCall('stratcomUpskillOrder', { skills: l.map(function (s) { return s.id; }), mode: UP.mode, focus: UP.focus.trim() }, T('ส่งคำสั่งแล้ว ') + upN(l.length), this, function () { l.forEach(function (s) { delete UP.sel[s.id]; }); UP.focus = ''; upTopOf(); }); };
}
/* The order has to make sense to a Claude that has seen nothing else. */
function upOrder(l, mode, focus) {
  var upd = mode === 'update', li = l.map(function (s, i) {
    var x = [s.need === 'file' ? T('ตัวนี้ต้องใช้ไฟล์จากผม ถ้ายังไม่ได้รับให้ถามก่อน') : '', upT(s, 'order_note')].filter(Boolean).join(' ');
    return (i + 1) + '. ' + s.id + (upT(s, 'name') ? ' (' + upT(s, 'name') + ')' : '') + (x ? ': ' + x : '');
  });
  return [(upd ? T('คำสั่งจากหน้า Upskill ในแอป Stratcom: อัปสกิล ') : T('คำสั่งจากหน้า Upskill ในแอป Stratcom: เช็กสกิล ')) + upN(l.length), '',
    upd ? T('หาข้อมูลใหม่ให้สกิลของผมในรายการนี้ ทีละตัวตามลำดับ เทียบกับฉบับที่ติดตั้งอยู่ แล้วสรุปว่ามีอะไรเพิ่ม เปลี่ยน หรือขัดกัน พร้อมแหล่งที่มาและวันที่ของข้อมูล จากนั้นหยุดรอผมอนุมัติ ห้ามแก้หรือติดตั้งสกิลก่อนผมอนุมัติ')
      : T('เช็กสกิลของผมในรายการนี้ ทีละตัวตามลำดับ ว่ามีข้อมูลใหม่กว่าฉบับที่ติดตั้งอยู่ไหม บอกผลทุกตัวพร้อมแหล่งที่มาและวันที่ของข้อมูล รอบนี้แค่เช็ก ห้ามแก้ สร้าง หรือติดตั้งสกิล'), '']
    .concat(li, focus ? ['', T('เน้น: ') + focus] : [], ['', T('ทำเฉพาะสกิลในรายการนี้ ค้นเฉพาะข้อมูลไทย ยกเว้นสกิลที่เนื้อหาเป็นต่างประเทศอยู่แล้ว ใช้ลำดับแหล่งข้อมูลที่ผมตั้งไว้ ตัวไหนไม่มีของใหม่ให้บอกแล้วข้ามไป')]).join('\n');
}
function upOrderSheet(l) {
  var one = l.length === 1 ? l[0] : null, file = l.filter(function (s) { return s.need === 'file'; }); upAskFor(l);
  sheet('<h2>' + T('คำสั่งสำหรับ ') + (one ? esc(one.id) : upN(l.length)) + '</h2><ol class="up-steps" id="up-steps"></ol>' +
    upAskHtml(one ? upL(one, 'gaps') : []).replace('%F', function () { return file.length ? '<div class="banner warn">' + T('แนบไฟล์ของคุณไปพร้อมคำสั่งด้วย: ') + esc(file.map(function (s) { return s.id; }).join(', ')) + '</div>' : ''; }) +
    '<label class="f">' + T('ข้อความที่จะคัดลอก') + '<textarea id="up-text" rows="4" readonly></textarea></label>' +
    '<div class="sheet-foot"><p id="up-said" role="status" hidden></p><button class="btn primary wide" id="up-copy">Copy order</button>' + upChat('gold wide', ' id="up-open" hidden') + '<button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Close</button></div>');
  var t = $('#up-text'), said = $('#up-said'), b = $('#up-copy');
  var steps = function (done) {
    $('#up-steps').innerHTML = [T('คัดลอกคำสั่งนี้'), T('เปิดแชต upskill ใน Claude'), T('วางแล้วกดส่ง งานจึงเริ่ม')].map(function (x, i) { var ok = done && !i; return '<li' + (ok ? ' class="ok"' : '') + '><i aria-hidden="true">' + (ok ? '✓' : i + 1) + '</i>' + x + '</li>'; }).join('');
  };
  upAskWire(function () { t.value = upOrder(l, UP.mode, UP.focus.trim()); said.hidden = true; b.textContent = 'Copy order'; b.className = 'btn primary wide'; $('#up-open').hidden = true; steps(false); });
  b.onclick = function () {
    var ok = function () { said.className = ''; said.innerHTML = '<b>' + T('คัดลอกแล้ว แต่ยังไม่มีงานเริ่ม') + '</b><br>' + T('เปิดแชต upskill วางข้อความ แล้วกดส่ง'); steps(true); UP.copied = { n: l.length, at: new Date().toLocaleTimeString(LANG === 'en' ? 'en-GB' : 'th-TH', { hour: '2-digit', minute: '2-digit' }) }; drawUpskill(); b.textContent = 'Copy again'; b.className = 'btn wide'; $('#up-open').hidden = false; said.hidden = false; };
    var bad = function () { t.focus(); t.select(); var done = false; try { done = document.execCommand('copy'); } catch (e) { /* the text stays selected */ } if (done) return ok(); said.className = 'bad'; said.textContent = T('เครื่องนี้ไม่ให้แอปคัดลอก ข้อความถูกเลือกไว้แล้ว ให้กดคัดลอกเอง'); said.hidden = false; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(ok, bad); else bad();
  };
}

/* ---------- settings ---------- */
function showSettings() {
  Splash.done();
  view('Settings', '', langHtml() + '<section id="mail" class="card ml" aria-labelledby="ml-t"></section>' + T('<div class="card"><div class="kv"><span>บัญชี</span><span>') + esc(AUTH.email || (DEMO ? T('โหมดตัวอย่าง') : '-')) + T('</span></div><div class="kv"><span>รหัสเครื่องนี้</span><span style="word-break:break-all">') + esc(AUTH.device) + T('</span></div><div class="kv"><span>สถานะเครื่อง</span><span>') + (AUTH.approved ? T('อนุมัติแล้ว') : T('รออนุมัติ')) + T('</span></div><div class="kv"><span>เชื่อมต่อ</span><span>') + (DEMO ? T('ข้อมูลตัวอย่างในเครื่อง') : 'Stratcom App API') + '</span></div></div>' +
    '<button class="btn wide" id="copyid">Copy device ID</button>' + (DEMO ? '' : '<button class="btn wide" style="margin-top:8px" id="signout">Sign out</button>') + '<button class="btn wide danger" style="margin-top:8px" id="clear">Clear local data</button>' +
    (DEMO ? '' : T('<p class="small muted" style="margin-top:12px">เครื่องนี้จำการลงชื่อไว้ เปิดแอปครั้งต่อไปไม่ต้องลงชื่อใหม่ ถ้าไม่ได้ใช้ 30 วันจะให้ลงชื่ออีกครั้ง</p>')) +
    T('<p class="small muted" style="margin-top:16px">ทุกปุ่มในแอปทำงานผ่านระบบเดียวกับ Hub งานที่ทำในแอปจึงขึ้นใน Hub เหมือนทำที่ Hub เอง</p>') + (LG && matchMedia('(pointer:fine)').matches ? keysHtml() : ''));
  wireLang(); mailOpen();
  $('#copyid').onclick = function () { navigator.clipboard.writeText(AUTH.device).then(function () { toast(T('คัดลอกแล้ว')); }, function () { toast(T('คัดลอกไม่ได้')); }); };
  if ($('#signout')) $('#signout').onclick = function () { confirmSheet(T('ออกจากระบบ?'), T('เปิดแอปครั้งต่อไปต้องลงชื่อด้วย Google อีกครั้ง'), 'Sign out', function () {
    var done = function () { DB.set('session', '').then(function () { if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect(); location.reload(); }); };
    API.call('appSignOut', null).then(done, done);
  }); };
  $('#clear').onclick = function () { confirmSheet(T('ล้างข้อมูลในเครื่อง?'), T('ร่างที่ยังไม่บันทึกเข้าระบบ และงานที่รอส่ง จะหายไปจากเครื่องนี้'), 'Clear', function () { indexedDB.deleteDatabase(DEMO ? 'stratcom-demo' : 'stratcom'); location.reload(); }); };
}

/* E-mail notifications: one switch per kind of e-mail Stratcom sends to Top. The kinds, their texts and their state come from the server
   (StratcomMail.gs), which also asks the same switches before it sends, so one press holds for every device and for the timed e-mails.
   A switch moves only when the server has answered. Nothing is kept to be sent later. */
var ML = { d: null, at: '', busy: '', err: '', bad: null, load: false };
function mailOff() { return !DEMO && (!navigator.onLine || NET_DOWN); }
function mailTake(d) {
  if (!d || !Array.isArray(d.items)) throw { message: T('คำตอบจากระบบไม่ครบ') };
  ML.d = d; ML.err = ''; ML.at = new Date().toLocaleDateString(LANG === 'en' ? 'en-GB' : 'th-TH', { day: 'numeric', month: 'short' }) + ' ' + nowText();
  if (!DEMO) DB.set('mail', { d: d, at: ML.at });
}
function mailRead() {
  if (ML.load) return; ML.load = true; mailDraw();
  API.call('stratcomMailPrefs', null).then(function (d) { mailTake(d); ML.bad = null; }).catch(function (e) { ML.err = up2(e && e.message) || T('เกิดข้อผิดพลาด'); }).then(function () { ML.load = false; mailDraw(); });
}
function mailOpen() {
  ML.bad = null; mailDraw();
  (DEMO || ML.d ? Promise.resolve() : DB.get('mail').then(function (v) { if (v && v.d && !ML.d) { ML.d = v.d; ML.at = v.at; } }, function () {})).then(mailRead);
}
function mailDraw() {
  var el = $('#mail'); if (!el) return;
  var L = function (x, k) { return esc((LANG === 'en' && x[k + '_en']) || x[k] || ''); }, a = document.activeElement, foc = a && a.getAttribute('data-ml');
  var stale = !!ML.err || mailOff(), h = '<h2 id="ml-t">' + T('แจ้งเตือนทางอีเมล') + '</h2>';
  if (ML.d) h += '<p class="small muted">' + T('มีผลกับทุกเครื่องที่ใช้แอปนี้ อีเมลที่ส่งถึงลูกค้าไม่เกี่ยวกับปุ่มเหล่านี้') + '</p>';
  else if (ML.load || !stale) h += '<p class="small muted" role="status">' + T('กำลังอ่านค่าจากระบบ…') + '</p>';
  if (stale && !ML.load) h += '<div class="banner warn" role="status">' + (mailOff() ? T('ออฟไลน์อยู่ เปิดหรือปิดได้เมื่อต่ออินเทอร์เน็ต') : T('อ่านค่าล่าสุดจากระบบไม่ได้: ') + esc(ML.err)) +
    (ML.d ? '<br>' + T('ค่าที่เห็นอ่านไว้เมื่อ ') + esc(ML.at) : '') + '<br><button type="button" class="btn ml-re" id="ml-re">Try again</button></div>';
  if (ML.d) h += ML.d.items.map(function (x) {
    var id = esc(x.id), b = ML.busy === x.id;
    return '<button type="button" class="ml-r" role="switch" aria-checked="' + !!x.on + '" aria-labelledby="ml-l-' + id + '" aria-describedby="ml-n-' + id + '" data-ml="' + id + '"' + (stale || ML.busy || ML.load ? ' aria-disabled="true"' : '') + (b ? ' aria-busy="true"' : '') + '>' +
      '<span class="ml-x"><b id="ml-l-' + id + '">' + L(x, 'name') + '</b><small id="ml-n-' + id + '">' + L(x, 'note') + '</small></span>' +
      '<span class="ml-s" aria-hidden="true">' + (b ? 'Saving…' : x.on ? 'On' : 'Off') + '</span><i class="ml-k" aria-hidden="true"></i></button>' +
      (ML.bad && ML.bad.id === x.id ? '<p class="bad small ml-b" role="alert">' + esc(ML.bad.text) + '</p>' : '');
  }).join('');
  el.innerHTML = h; el.classList.toggle('stale', stale);
  if ($('#ml-re')) $('#ml-re').onclick = mailRead;
  $$('[data-ml]', el).forEach(function (b) { b.onclick = function () { if (!b.getAttribute('aria-disabled')) mailSet(b.getAttribute('data-ml')); else if (mailOff()) toast(T('ไม่มีอินเทอร์เน็ต')); }; });
  if (foc) $$('[data-ml]', el).forEach(function (b) { if (b.getAttribute('data-ml') === foc) b.focus({ preventScroll: true }); });
}
function mailSet(id) {
  var of = function () { return ML.d.items.filter(function (y) { return y.id === id; })[0]; }, x = of(); if (!x || ML.busy) return;
  var want = !x.on; ML.busy = id; ML.bad = null; mailDraw();
  API.call('stratcomMailSet', { id: id, on: want }).then(mailTake).catch(function (e) {
    /* The answer can get lost after the server has saved: read the real state before saying anything. */
    var why = up2(e && e.message) || T('เกิดข้อผิดพลาด');
    return API.call('stratcomMailPrefs', null).then(mailTake).then(function () {
      var now = of(); if (!now || !!now.on !== want) ML.bad = { id: id, text: T('บันทึกไม่สำเร็จ ยังเป็นค่าเดิม: ') + why };
    }).catch(function () { ML.err = why; ML.bad = { id: id, text: T('ไม่แน่ใจว่าบันทึกแล้วหรือยัง กด Try again เพื่ออ่านค่าจริง') }; });
  }).then(function () { ML.busy = ''; mailDraw(); });
}

/* ---------- bottom sheet ---------- */
function sheet(html) { var s = $('#sheet'); s.innerHTML = '<div class="in" role="dialog" aria-modal="true">' + html + '</div>'; s.hidden = false; var c = $('#sh-close'); if (c) c.onclick = closeSheet; s.onclick = function (e) { if (e.target === s) closeSheet(); };
  if (LG) { if (!sheet.from) sheet.from = document.activeElement; var d = $('.in', s); d.tabIndex = -1; if (!d.contains(document.activeElement)) d.focus({ preventScroll: true }); } }
function closeSheet() { var s = $('#sheet'); s.hidden = true; s.innerHTML = ''; var b = sheet.from; sheet.from = null; if (b && b.isConnected && b.focus) b.focus({ preventScroll: true }); }
function confirmSheet(title, body, okLabel, fn) {
  sheet('<h2>' + esc(title) + '</h2><p>' + esc(body) + '</p><button class="btn primary wide" id="cf-ok">' + esc(okLabel) + '</button><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Cancel</button>');
  $('#cf-ok').onclick = function () { closeSheet(); fn(); };
}
function textSheet(title, label, value, okLabel, fn) {
  sheet('<h2>' + esc(title) + '</h2><label class="f">' + esc(label) + '<textarea id="ds-text" rows="4" maxlength="2000">' + esc(value) + '</textarea></label><button class="btn primary wide" id="ds-ok">' + esc(okLabel) + '</button><button class="btn wide" style="margin-top:8px;border:0" id="sh-close">Cancel</button>');
  $('#ds-ok').onclick = function () { var t = $('#ds-text').value.trim(); closeSheet(); fn(t); };
}

/* ---------- New KF job (Top, 1 Jan 2027) ----------
   One sheet for phone, iPad and Mac. What was typed stays when the sheet is closed by accident. The form has one key, so pressing again after a lost
   answer never makes a second job. Nothing here is sent to a customer, and nothing is kept to be sent later. */
var KF_ASSETS = [['land', T('ที่ดินเปล่า')], ['condo', T('คอนโด')], ['house', T('บ้าน')], ['shophouse', T('อาคารพาณิชย์')], ['office', T('สำนักงาน')], ['retail', T('ค้าปลีก')], ['hotel', T('โรงแรม')], ['warehouse', T('โกดังหรือโรงงาน')], ['mixed', T('มิกซ์ยูส')], ['lease', T('พื้นที่เช่า')]];
var KF_UNITS = [['rai', T('ไร่')], ['sqw', T('ตร.ว.')], ['sqm', T('ตร.ม.')]];
function kfAsset(v) { var x = KF_ASSETS.filter(function (a) { return a[0] === v; })[0]; return x ? x[1] : v; }
function kfUnit(v) { var x = KF_UNITS.filter(function (a) { return a[0] === v; })[0]; return x ? x[1] : v; }
function kfKey() { var a = new Uint8Array(16); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
function kfSheet() {
  var d = S.kfDraft || (S.kfDraft = { key: kfKey(), asset: 'land', unit: 'rai', lang: 'th', files: [] }), busy = false;
  var inp = function (k, label, more) { return '<label class="f">' + label + '<input data-kf="' + k + '" value="' + esc(d[k] || '') + '" ' + (more || '') + '></label>'; }, num = 'type="text" inputmode="decimal" maxlength="12"';
  sheet(shHead('file', T('งานKF ใหม่')) + '<p class="small muted">' + T('ใช้ภายใน ไม่ส่งลูกค้าในนาม MeBhumi ใช้ชื่อย่อได้ ไม่ต้องใส่ชื่อลูกค้า') + '</p>' +
    inp('name', T('ชื่องาน'), 'maxlength="80" placeholder="' + T('เช่น ที่ดินบางนา 4 ไร่') + '"') +
    '<label class="f">' + T('โจทย์') + '<textarea data-kf="brief" rows="5" maxlength="6000" placeholder="' + T('อยากรู้อะไร ต้องตัดสินใจเรื่องไหน และข้อมูลที่มี') + '">' + esc(d.brief || '') + '</textarea></label>' +
    pickHtml('kf-asset', KF_ASSETS, d.asset, T('ประเภททรัพย์')) +
    inp('location', T('ทำเล'), 'maxlength="300" placeholder="' + T('ถนน ตำบล อำเภอ จังหวัด') + '"') +
    inp('pin', T('ลิงก์ Google Maps หรือพิกัด'), 'maxlength="1500" autocapitalize="off" placeholder="13.6612, 100.6891"') +
    inp('size', T('ขนาด'), num) + pickHtml('kf-unit', KF_UNITS, d.unit, T('หน่วย')) +
    '<details class="info-box"' + (d.more ? ' open' : '') + ' id="kf-more"><summary>More details</summary><div><div class="grid2">' + inp('frontage', T('หน้ากว้าง (ม.)'), num) + inp('depth', T('ความลึก (ม.)'), num) + inp('road', T('ความกว้างถนน (ม.)'), num) + inp('zone', T('ผังเมือง'), 'maxlength="40"') + '</div>' + inp('price', T('ราคา บ./ตร.ว.'), num) + '</div></details>' +
    pickHtml('kf-lang', [['th', T('ไทย')], ['en', 'English'], ['zh', '中文']], d.lang, T('ภาษารายงาน')) +
    '<label class="f">' + T('ไฟล์แนบ (ไฟล์ละไม่เกิน 10 MB)') + '<input type="file" id="kf-files" multiple></label><div id="kf-fl"></div>' +
    '<div class="sheet-foot"><div id="kf-err" class="banner warn" role="alert" hidden></div><button class="sq main wide-sq" id="kf-go">Create job</button><button class="btn wide quiet" id="sh-close">Cancel</button></div>');
  var box = $('#sheet'), err = function (t, el) { var e = $('#kf-err'); if (!e) return; e.textContent = t; e.hidden = !t; if (t && el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center' }); } };
  $('#sh-x').onclick = closeSheet; wirePick(box);
  $$('[data-kf]', box).forEach(function (x) { x.oninput = function () { d[x.getAttribute('data-kf')] = x.value; err(''); }; });
  ['asset', 'unit', 'lang'].forEach(function (k) { $('#kf-' + k).addEventListener('change', function () { d[k] = this.value; }); });
  $('#kf-more').ontoggle = function () { d.more = this.open; };
  var draw = function () {
    $('#kf-fl').innerHTML = d.files.map(function (f, i) { return '<div class="kf-f"><span>' + esc(f.name) + '</span><button type="button" class="jlink danger" data-kfx="' + i + '" aria-label="Remove ' + esc(f.name) + '">Remove</button></div>'; }).join('');
    $$('[data-kfx]', box).forEach(function (b) { b.onclick = function () { if (busy) return; d.files.splice(+b.getAttribute('data-kfx'), 1); draw(); }; });
  };
  $('#kf-files').onchange = function () {
    var big = [];
    [].forEach.call(this.files, function (f) { if (f.size > 10 * 1024 * 1024) big.push(f.name); else if (!d.files.some(function (y) { return y.name === f.name && y.size === f.size; })) d.files.push(f); });
    this.value = ''; draw(); err(big.length ? T('ไฟล์ใหญ่เกิน 10 MB ไม่ได้แนบ: ') + big.join(', ') : '');
  };
  draw();
  $('#kf-go').onclick = function () {
    var b = this, f = function (k) { return $('[data-kf="' + k + '"]', box); }, numOf = function (k) { return String(d[k] || '').replace(/[,\s]/g, ''); };
    if (!String(d.name || '').trim()) return err(T('ใส่ชื่องานก่อน'), f('name'));
    if (!String(d.brief || '').trim()) return err(T('ใส่โจทย์ก่อน'), f('brief'));
    var wrong = ['size', 'frontage', 'depth', 'road', 'price'].filter(function (k) { return numOf(k) && !(Number(numOf(k)) > 0); })[0];
    if (wrong) { if (wrong !== 'size') $('#kf-more').open = true; return err(T('ช่องนี้ใส่เป็นตัวเลข'), f(wrong)); }
    if (!navigator.onLine && !DEMO) return err(T('ต้องต่ออินเทอร์เน็ตก่อน สิ่งที่พิมพ์ยังอยู่ในฟอร์มนี้'));
    busy = true; err(''); b.disabled = true; b.textContent = 'Creating…';
    var arg = { key: d.key, name: d.name.trim(), brief: d.brief.trim(), asset: d.asset, location: d.location || '', pin: d.pin || '', size: numOf('size'), unit: d.unit, frontage: numOf('frontage'), depth: numOf('depth'), road: numOf('road'), zone: d.zone || '', price: numOf('price'), lang: d.lang };
    API.call('stratcomKfCreate', arg).then(function (r) {
      if (!r || !r.ok) throw { message: up2(r && r.error) || T('สร้างงานไม่สำเร็จ') };
      return kfUpload(r.id, d.files, function (i) { if (b.isConnected) b.textContent = 'Uploading ' + (i + 1) + ' of ' + d.files.length + '…'; }).then(function (lost) {
        var mine = b.isConnected, noPin = arg.pin && !r.geo;
        S.kfDraft = null; S.qtab = 'kf'; S.qstate = 'open'; S.boot = null; if (mine) closeSheet();
        if (mine) location.hash = 'case/' + encodeURIComponent(r.id); else if (LG || scrNow() === 'queue') loadQueue();
        if (lost.length || noPin) { sheet('<h2>' + esc(T('สร้างงานแล้ว ') + r.id) + '</h2><p>' + esc((lost.length ? T('ไฟล์ที่ส่งไม่สำเร็จ: ') + lost.join(', ') + T(' แนบใหม่ได้ที่ Case info & files ') : '') + (noPin ? T('อ่านพิกัดจากลิงก์ไม่ได้ ใส่พิกัดเป็นตัวเลขในข้อความถึง Owner ได้') : '')) + '</p><button class="btn primary wide" id="sh-close">OK</button>'); }
        else toast(T('สร้างงานแล้ว ') + r.id);
      });
    }).catch(function (e) {
      var m = up2(e && e.message); m = e && /not_allowed|missing/.test(String(e.code)) ? T('ระบบหลังบ้านยังไม่เปิดใช้งานKF') : m || T('สร้างงานไม่สำเร็จ');
      busy = false; if (!b.isConnected) return toast(m);
      b.disabled = false; b.textContent = 'Create job'; err(m);
    });
  };
}
/* Files go up one at a time, after the job exists. Answers the names that did not get there. */
function kfUpload(id, files, step) {
  var lost = [];
  return files.slice().reduce(function (p, f, i) {
    return p.then(function () {
      step(i);
      return new Promise(function (ok, no) { var rd = new FileReader(); rd.onload = function () { ok(String(rd.result).split(',')[1] || ''); }; rd.onerror = no; rd.readAsDataURL(f); })
        .then(function (data) { return API.call('adminUploadFile', { id: id, kind: 'work', file: { name: f.name, type: f.type, data: data } }); }).catch(function () { lost.push(f.name); });
    });
  }, Promise.resolve()).then(function () { return lost; });
}

/* ---------- layout: one app, two shapes ----------
   Phone (window under 740 px): one page at a time, menu at the bottom. iPad and Mac: menu at the left, case list beside the case (large.css).
   Same functions, same calls. index.html sets the class "lg" before the first paint and on every resize; LG follows it. */
var LG = document.documentElement.classList.contains('lg');
function scrNow() { return document.documentElement.getAttribute('data-scr') || ''; }
function setScr(s) { var h = document.documentElement; h.setAttribute('data-scr', s); h.classList.remove('peek'); }
function caseOpen(id) { var p = location.hash.slice(1).split('/'); return p[0] === 'case' && !!p[1] && (id === undefined || decodeURIComponent(p[1]) === String(id)); }
/* A case that was opened or changed: its row in the list follows at once. */
function syncRow(c, moved) {
  var r = S.cases.filter(function (x) { return x.id === c.case_id; })[0];
  if (r) { r.status = c.status; r.payment = c.payment_status; r.screened = c.excluded_check; r.tier = c.tier; r.tier_raw = c.tier_raw; }
  if (LG && S.repaint) S.repaint(moved);
}
/* iPad and Mac, no case chosen: everything that waits for Top, whatever its type. */
function drawHome() {
  var card = function (c) {
    var q = parseQ(c.question);
    return '<button class="card qrow" data-home="' + esc(c.id) + '"><div class="row between small muted"><span>' + esc(c.id) + '</span><span>' + esc(tierLabel(c)) + '</span></div><div class="qrow-q">' + esc(q.text || T('(ไม่มีคำถาม)')) + '</div><div class="small muted">' + esc(c.created) + '</div></button>';
  };
  var sec = function (name, l) { return l.length ? '<h2>' + name + ' <span class="muted small">' + nOf(l.length, T('เคส')) + '</span></h2>' + '<div class="home-g">' + l.map(card).join('') + '</div>' : ''; };
  var tri = S.cases.filter(function (c) { return caseGroup(c) === 'triage'; }), pay = S.cases.filter(caseWaitPay);
  $('#view').innerHTML = '<div id="ibx"></div>' + sec(T('รอผ่าน Triage'), tri) + sec(T('ตอบแล้ว รอชำระเงิน'), pay) + (S.home ? '<div class="home-d">' + S.home + '</div>' : '') +
    '<div class="home-e" id="home-e"' + (tri.length || pay.length || S.home ? ' hidden' : '') + '><b>' + T('ไม่มีเรื่องรอคุณตอนนี้') + '</b><p class="muted">' + T('เลือกเคสจากรายการเพื่อทำงานต่อ') + '</p></div>';
  $$('[data-home]').forEach(function (b) { b.onclick = function () { location.hash = 'case/' + encodeURIComponent(b.getAttribute('data-home')); }; });
}
/* Language: a button on the phone's top bar, a switch in the iPad and Mac menu, and both in Settings. */
function langHtml() { return '<div class="pk"><div class="pk-t" id="lang-t">' + (LANG === 'en' ? 'Language' : 'ภาษา · Language') + '</div><div class="sq-grid v3 pk-row" role="radiogroup" aria-labelledby="lang-t" style="grid-template-columns:1fr 1fr">' + [['th', 'ไทย'], ['en', 'English']].map(function (x) { return '<button type="button" class="sq' + (LANG === x[0] ? ' on' : '') + '" role="radio" aria-checked="' + (LANG === x[0]) + '" data-lang="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>'; }
function wireLang() { $$('[data-lang]').forEach(function (b) { b.onclick = function () { setLang(b.getAttribute('data-lang')); }; }); }
/* The choice is kept on this device and the app opens again on the same page. What was typed and not yet saved comes along. */
function setLang(l) {
  if (l !== 'en') l = 'th'; if (l === LANG) return;
  try { localStorage.setItem('mb-lang', l); sessionStorage.setItem('st-keep', JSON.stringify({ om: S.omDraft || {}, rd: S.rdText || {} })); } catch (e) {}
  clearTimeout(saveDraftLocal.t);
  (S.dirty && S.c ? DB.set('draft:' + S.c.case_id, { base: S.base, a: S.a, at: nowText() }) : Promise.resolve()).then(function () { location.reload(); }, function () { location.reload(); });
}
window.stratcomLang = setLang;   // for a language switch inside the Marq screens
/* Marq inside Stratcom on iPad and Mac: the frame fills the window behind Stratcom's menu, so Marq lays itself out for the real screen,
   and Marq's own menu shows inside Stratcom's. Nothing in ../marq/ is changed: its buttons are read and pressed from here. */
var MQ_W = [104, 188];   // width of the menu under 1100 px and from 1100 px, the same as in large.css and in Marq
function marqDoc() { var f = $('#marqapp'); try { return f && f.contentDocument && f.contentDocument.body ? f.contentDocument : null; } catch (e) { return null; } }
function marqDress() {
  var d = marqDoc(); if (!d) return;
  if (!d.getElementById('st-lg')) {
    var st = d.createElement('style'), css = function (w) { return '.st-lg.in #app{flex-direction:row;padding-left:' + w + 'px}.st-lg.in nav{display:none}.st-lg.in #toast{left:' + (w + 16) + 'px}.st-lg.in #cover{padding-left:calc(' + w + 'px + 5vw)}.st-lg.in .list,.st-lg.in .pane{padding-top:24px}'; };
    if (TR) TR.watch(d, { area: 'marq', names: '.nm,h1.md,label.row.li .x>b', skip: '.say,[data-a^="lang|"]', host: function () { var n = $('#mq-note'); if (!n) { n = document.createElement('div'); n.id = 'mq-note'; } if (LG ? n.parentNode !== $('.n-foot') : n.nextSibling !== $('#marqapp')) { if (LG) $('.n-foot').prepend(n); else $('#marqapp').before(n); } return n; } });
    st.id = 'st-lg'; st.textContent = '@media(min-width:1100px){' + css(MQ_W[1]) + '}@media(min-width:760px) and (max-width:1099px){' + css(MQ_W[0]) + '}'; d.head.appendChild(st);
    var wait = 0; new MutationObserver(function () { if (!wait) wait = requestAnimationFrame(function () { wait = 0; marqMenu(); }); }).observe(d.body, { childList: true, subtree: true });
  }
  d.documentElement.classList.toggle('st-lg', LG); marqMenu();
}
function marqMenu() {
  var m = $('#mqnav'), d = LG && scrNow() === 'marq' ? marqDoc() : null, small = innerWidth < 760;
  var l = d && !small ? $$('nav .it[data-a^="go|"]', d) : [];
  var h = l.map(function (b) { var t = $('span', b), n = $('i', b); return '<button data-mq="' + esc(b.getAttribute('data-a')) + '"' + (b.getAttribute('aria-current') ? ' aria-current="page"' : '') + '><span>' + esc(t ? t.textContent : b.textContent) + '</span>' + (n ? '<i>' + esc(n.textContent) + '</i>' : '') + '</button>'; }).join('');
  if (m.was !== h) { m.innerHTML = m.was = h; $$('button', m).forEach(function (b) { b.onclick = function () { var x = marqDoc(), t = x && $$('nav .it', x).filter(function (y) { return y.getAttribute('data-a') === b.getAttribute('data-mq'); })[0]; if (t) t.click(); }; }); }
  m.hidden = !h;
}
/* Keyboard on Mac, or a keyboard on iPad */
function keysHtml() {
  var mac = /Mac/.test(navigator.userAgent), k = function (a, t) { return '<div class="kv"><span>' + t + '</span><span>' + a + '</span></div>'; };
  return '<h2>' + T('แป้นลัด') + '</h2><div class="card">' + k('/', T('ค้นหาเคส')) + k('↑ ↓', T('เลื่อนไปเคสก่อนหน้าหรือถัดไปในรายการ')) + k((mac ? '⌘' : 'Ctrl') + ' S', T('บันทึกงานในเคส')) + k('Esc', T('ปิดหน้าต่างที่เปิดอยู่')) + '</div>';
}
function onKey(e) {
  if (!LG) return;
  var t = e.target, typing = /INPUT|TEXTAREA|SELECT/.test(t.tagName), open = !$('#sheet').hidden;
  if (e.key === 'Escape') { if (open) { e.preventDefault(); closeSheet(); } else if (document.documentElement.classList.contains('peek')) document.documentElement.classList.remove('peek'); else if (t.id === 'q' && t.value) { t.value = ''; t.oninput(); } return; }
  if (open) {   // Tab stays inside the pop-up
    if (e.key !== 'Tab') return;
    var l = $$('button:not([disabled]),a[href],input:not([type=hidden]),textarea,select', $('#sheet')).filter(function (x) { return x.offsetParent; }), i = l.indexOf(document.activeElement);
    if (l.length && (e.shiftKey ? i <= 0 : i === l.length - 1)) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); }
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's' && caseOpen()) {
    e.preventDefault(); if (S.dirty && S.c) { clearTimeout(saveDraftLocal.t); saveAnswer(); } else toast(T('ไม่มีอะไรค้างบันทึก')); return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '/' && !typing && scrNow() === 'upskill' && $('#up-q')) { e.preventDefault(); UP.tab = 'all'; drawUpskill(); $('#up-q').focus(); return; }
  if (e.key === '/' && !typing && $('#q') && /^(queue|case)$/.test(scrNow())) { e.preventDefault(); showList(true); $('#q').focus(); $('#q').select(); return; }
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && $('#cases').contains(t) && !(t.id === 'q' && e.key === 'ArrowUp')) {
    var rows = $$('#ql [data-open]').filter(function (b) { return !b.hidden; }), at = rows.indexOf(t.closest('[data-open]')), to = rows[at < 0 ? 0 : at + (e.key === 'ArrowDown' ? 1 : -1)];
    e.preventDefault(); if (to) { to.focus(); clearTimeout(onKey.t); onKey.t = setTimeout(function () { to.click(); }, 260); }
  }
}
/* Drawing the list again keeps the keyboard where it was: in the search box, or on the same case. */
function listFocus() {
  var a = document.activeElement; if (!a || !$('#cases').contains(a)) return null;
  var id = a.getAttribute('data-open'), q = a.id === 'q', at = q ? a.selectionStart : 0;
  return !id && !q ? null : function () { var e = q ? $('#q') : $$('#ql [data-open]').filter(function (b) { return b.getAttribute('data-open') === id; })[0]; if (e) { e.focus({ preventScroll: true }); if (q) try { e.setSelectionRange(at, at); } catch (x) {} } };
}
/* The case list: always there on a wide window until Top hides it; on a narrow one it slides over the case. */
function showList(on) {
  var h = document.documentElement;
  if (innerWidth < 1000) { if (scrNow() === 'case') h.classList.toggle('peek', on); return; }
  h.classList.toggle('nolist', !on); try { localStorage.setItem('st-list', on ? '1' : '0'); } catch (e) {}
}
function startLayout() {
  var h = document.documentElement;
  try { if (localStorage.getItem('st-list') === '0') h.classList.add('nolist'); var k = JSON.parse(sessionStorage.getItem('st-keep') || 'null'); if (k) { S.omDraft = k.om; S.rdText = k.rd; sessionStorage.removeItem('st-keep'); } } catch (e) {}
  var place = function () { var to = LG ? $('#n-net') : $('#bar'); to.appendChild($('#pend')); to.appendChild($('#net')); };
  place();
  $('#ltog').onclick = function () { showList(innerWidth < 1000 ? !h.classList.contains('peek') : h.classList.contains('nolist')); };
  $('#view').addEventListener('pointerdown', function () { h.classList.remove('peek'); });
  $('#lang').textContent = LANG === 'en' ? 'ไทย' : 'EN'; $('#lang').setAttribute('aria-label', LANG === 'en' ? 'เปลี่ยนเป็นภาษาไทย' : 'Switch to English');
  $('#lang').onclick = function () { setLang(LANG === 'en' ? 'th' : 'en'); };
  $$('#n-lang button').forEach(function (b) { var on = b.getAttribute('data-l') === LANG; b.setAttribute('aria-pressed', on); b.onclick = function () { setLang(b.getAttribute('data-l')); }; });
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', function () {
    var now = h.classList.contains('lg'); marqDress(); if (now === LG && scrNow() === 'upskill') return drawUpskill(); if (now === LG) return;
    LG = now; place(); marqDress(); S.drawn = '';
    if (!S.cases.length && !AUTH.approved) return;       // still at the sign-in page
    if (!LG) $('#cases').innerHTML = ''; S.boot = null;  // the list is drawn again in its new place
    if (scrNow() !== 'marq' && scrNow() !== 'sign') { if (caseOpen() && S.c) { if (LG) loadQueue(); drawCase(); } else route(); }
  });
}


/* ---------- start ---------- */
/* Connection light: a small pulsing green dot when online; a red dot with the word when offline */
/* Live = green pulse; Offline = red pulse. Offline when the phone says so, or when a call to the server just failed for lack of a network. */
var NET_DOWN = false;
function setNet(ev) {
  if (TR && navigator.onLine && !NET_DOWN) TR.back();
  if (ev && ev.type === 'online') NET_DOWN = false;
  var on = navigator.onLine && !NET_DOWN, n = $('#net'), lbl = DEMO ? 'Demo' : on ? 'Live' : 'Offline';
  if (!n) return;
  n.className = 'net ' + (DEMO ? 'demo' : on ? 'on' : 'off');
  n.innerHTML = '<i aria-hidden="true"></i><span>' + lbl + '</span>';
  n.setAttribute('role', 'status'); n.setAttribute('aria-label', T('สถานะ: ') + (DEMO ? T('ตัวอย่าง') : on ? T('ออนไลน์') : T('ออฟไลน์'))); n.title = lbl;
  if (on) Outbox.flush();
  if (scrNow() === 'upskill' && UP.d) { drawUpskill(); if (ev && ev.type === 'online') upLoad().then(function () { UP.err = ''; drawUpskill(); }, function () {}); }
  if (scrNow() === 'settings') { if (ev && ev.type === 'online') mailRead(); else mailDraw(); }
}
function start() {
  if (TR) TR.start({ call: function (fn, a) { return API.call(fn, a); }, db: DB, offline: function () { return !DEMO && (!navigator.onLine || NET_DOWN); }, caseId: function () { return S.c && caseOpen(S.c.case_id) ? S.c.case_id : ''; },
    todo: function () { return S.c && S.c.answer ? [].concat.apply([], (S.c.answer.sections || []).map(function (x) { return [].concat(x.next_steps || []); })) : []; },
    fixed: window.STRATCOM_EN_FIXED, roles: window.STRATCOM_EN_ROLES, words: window.STRATCOM_EN });
  startLayout();
  inboxWatch();
  window.addEventListener('online', setNet); window.addEventListener('offline', setNet);
  window.addEventListener('hashchange', route);
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    /* Updates install by themselves: the app checks for a new version each time it opens or comes back
       to the front, and reloads once when one arrives. No reinstall is ever needed. */
    var hadSw = !!navigator.serviceWorker.controller, reloading = false;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') reg.update().catch(function () {}); });
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadSw || reloading) return;                  // first install: nothing to refresh
      var busy = document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName);
      if (busy) { toast(T('มีแอปฉบับใหม่ ปิดแอปแล้วเปิดใหม่เพื่อใช้ฉบับนี้')); return; }   // never reload over typing
      reloading = true; location.reload();
    });
  }
  setNet(); Outbox.badge(); upWatch();
  setTimeout(Splash.done, 8000);   // never keep the cover up if something hangs
  deviceId().then(function (d) {
    AUTH.device = d;
    if (DEMO) return;
    return Promise.all([DB.get('session'), DB.get('email')]).then(function (v) {
      AUTH.session = v[0] || ''; AUTH.email = v[1] || '';
      if (AUTH.session) { Splash.say('Opening your queue…'); return hello(); }   // remembered: no Google sign-in
      return signIn().then(hello);
    }).then(function (h) {
      if (!h.approved) return waitApproval();
    });
  }).then(function () { opened(); if (!location.hash) location.hash = 'queue'; else route(); Outbox.flush(); if (location.hash.indexOf('#settings') === 0) Splash.done(); }, function (e) {
    opened(); signFail(e);
  });
}

/* ---------- demo mode: sample cases in memory, same function names and return shapes as the Hub ---------- */
var Demo = (function () {
  var KEYS = OWNERS.map(function (o) { return o[0]; });
  var cases = [
    { case_id: 'MB-SAMPLE-01', created_at: '2026-12-24 08:10', name: 'ลูกค้าตัวอย่าง A', email: 'sample-a@example.com', asset_type: 'land', tier: 'quick', tier_raw: 'Quick Check', status: 'in_analysis', excluded_check: 'checked by Top: OK (2026-12-24 08:20)', question: 'ที่ดิน 4 ไร่ ถนนบางนา-ตราด ควรซื้อที่ราคา 120,000 บ./ตร.ว. ไหม', location_text: 'ถนนบางนา-ตราด กม.8 (ตัวอย่าง)', size_value: '4', size_unit: 'rai', frontage_m: '40', depth_m: '160', road_name: 'ถนนบางนา-ตราด (ตัวอย่าง)', road_width_m: '60', zone_text: 'ย.5 (ส้ม)', station_m: '2500', price_value: '120000', price_basis: 'บาท/ตร.ว.', route_to: 'quick_check', payment_status: 'paid', report_lang: 'th', calqInputs: { land_sqw: '1600', frontage_m: '40', road1_row_m: '16', zone_current: '5' }, fileList: [], staleList: [],
      answer: { verdict: 'Go with Conditions', bottomLine: 'ซื้อได้ถ้าต่อราคาลงไม่เกิน 112,000 บ./ตร.ว.', exec: [''], judgement: [], risks: [], assumptions: [], checks: [], facts: [], nextStep: 'quick_check', notes: '', approved: false,
        sections: [
          { p: 'nitiq', headline: 'โฉนดพร้อมโอน ผังสีส้ม ย.5 ทำที่อยู่อาศัยได้', verdict: 'Clear with Conditions', confidence: '85%', figures: [{ k: 'ผังเมือง', v: 'ย.5 FAR 3:1', src: 'HABU' }, { k: 'เขตทางหน้าแปลง', v: '16 ม.', src: 'Bkk.Road' }], red_flags: ['ตรวจแนวเวนคืนถนนตัดใหม่ก่อนวางมัดจำ'], findings: ['ไม่พบภาระจำยอมในข้อมูลที่ให้มา'], reviewed: true, include: true, judge: '' },
          { p: 'calq', headline: 'สร้างพื้นที่อาคารรวมได้ราว 19,200 ตร.ม.', verdict: 'ทำได้', confidence: '80%', figures: [{ k: 'พื้นที่อาคารรวมสูงสุด', v: '19,200 ตร.ม.' }, { k: 'ค่าก่อสร้าง', v: 'ราว 18,500 บ./ตร.ม.' }], red_flags: ['เกิน 80 ห้องต้องทำ EIA'], next_steps: ['ขอผังรังวัด รูปตัด 2H ยังไม่ส่งเพราะไม่ทราบความลึกแปลง (ตัวอย่าง)'], visuals: [{ type: 'table', title: 'ตรวจความสูง', note: '2H ตัวอย่าง', cols: ['รายการ', 'ค่า (ม.)', 'ผล'], rows: [['อาคารที่เสนอ', '28', 'ผ่าน'], ['เพดาน 2H', '44', 'เกณฑ์']] }], reviewed: false, include: true, judge: '' },
          { p: 'rooq', headline: 'คู่แข่ง 8 โครงการในรัศมี 1.5 กม. (ตัวอย่าง)', confidence: '50%', figures: [{ k: 'ราคาเฉลี่ย', v: '95,000 บ./ตร.ม.' }], competitors: [{ name: 'โครงการตัวอย่าง 1', distance_km: '0.41', price: '86,000', sold_pct: '15%', src: 'ตัวอย่าง' }, { name: 'โครงการตัวอย่าง 2', distance_km: '0.46', price: '115,000', sold_pct: '100%', src: 'ตัวอย่าง' }, { name: 'โครงการตัวอย่าง 3', distance_km: '0.87', price: '212,000', sold_pct: '100%', src: 'ตัวอย่าง' }, { name: 'โครงการตัวอย่าง 4', distance_km: '0.99', price: '153,000', sold_pct: '100%', src: 'ตัวอย่าง' }, { name: 'โครงการตัวอย่าง 5', distance_km: '1.01', price: '169,000', sold_pct: '36%', src: 'ตัวอย่าง' }, { name: 'โครงการตัวอย่าง 6', distance_km: '1.05', price: '156,000', sold_pct: '71%', src: 'ตัวอย่าง' }, { name: 'โครงการตัวอย่าง 7', distance_km: '1.23', price: '152,000', sold_pct: '93%', src: 'ตัวอย่าง' }, { name: 'โครงการตัวอย่าง 8', distance_km: '1.44', price: '138,000', sold_pct: '68%', src: 'ตัวอย่าง' }], reviewed: false, include: true, judge: '' },
          { p: 'valiq', headline: 'ช่วงราคากลาง 105,000 ถึง 118,000 บ./ตร.ว.', verdict: 'ต่ำกว่าราคาเสนอ', confidence: '75%', figures: [{ k: 'ค่ากลาง', v: '112,000 บ./ตร.ว.' }], red_flags: ['ราคาเสนอขายสูงกว่าค่ากลาง 7%'], reviewed: false, include: true, judge: '' }],
        stratcom: { inputs: {}, qf: {}, opinions: [], de: { calq: { params: { far: '3', eff_pct: '70' }, manual_values: {}, overridden_keys: [], judgement: '' } },
          chain: { owners: ['nitiq', 'calq', 'valiq', 'finq'], state: { nitiq: 'confirmed', calq: 'returned', valiq: 'returned', finq: 'waiting' }, deps: { finq: ['calq', 'valiq'] }, reasons: { finq: 'รอผล Calq และ Valiq ก่อนคิดผลตอบแทน' }, need_data: [] } } },
      handoffs: [{ request_id: 'MB-SAMPLE-01-nitiq-1', target: 'nitiq', status: 'done', created_at: '2026-12-24 08:21', returned_at: '2026-12-24 08:40' }, { request_id: 'MB-SAMPLE-01-calq-1', target: 'calq', status: 'done', created_at: '2026-12-24 08:41', returned_at: '2026-12-24 09:05' }] },
    { case_id: 'MB-SAMPLE-03', created_at: '2026-12-23 15:40', name: 'ลูกค้าตัวอย่าง C', email: 'sample-c@example.com', asset_type: 'land', tier: 'deep', tier_raw: 'Rapid Site Screening', status: 'in_analysis', excluded_check: 'checked by Top: OK (2026-12-23 16:00)', payment_status: 'paid', report_lang: 'th',
      question: '[Template: Rapid Site Screening] | Brief: ที่ดินตัวอย่าง 2-0-0 ไร่ (800 ตร.ว.) ซอยสุขุมวิทตัวอย่าง เขตทาง 8 ม. ห่าง BTS 600 ม. ผังสีน้ำตาล ย.8 FAR 8 OSR 4% เจ้าของเสนอขาย 1,200,000 บ./ตร.ว. ต้องการรู้ว่าทำคอนโดระดับบนได้ไหม ราคาที่ดินสูงสุดที่ควรจ่าย และคู่แข่งรอบ 1 กม. (ข้อมูลสมมติทั้งหมด เพื่อทดสอบหน้าจอ) พิกัด 13.7300000000001/100.5600000000002',
      location_text: 'ซอยสุขุมวิทตัวอย่าง (ข้อมูลสมมติ)', size_value: '2', size_unit: 'rai', frontage_m: '30', price_value: '1200000', route_to: 'advisory', fileList: [{ name: 'โฉนดตัวอย่าง.pdf', url: 'https://example.com/sample-deed.pdf' }], staleList: [],
      answer: { verdict: '', bottomLine: '', exec: [], judgement: [], risks: [], assumptions: [], checks: [], facts: [], nextStep: '', notes: '', approved: false,
        sections: [
          { p: 'Calq', request_id: 'MB-SAMPLE-03-calq-1', headline: 'ย.8 FAR 8 สร้างได้ราว 25,600 ตร.ม. สูงได้ 22.9 ม. เพราะเขตทาง 8 ม. ไม่ผ่านเกณฑ์อาคารสูง', confidence: '82%', returnedAt: '2026-12-23 17:10',
            figures: [{ k: 'ที่ดิน', v: '800 ตร.ว. = 3,200 ตร.ม.', src: 'โจทย์ (สมมติ)' }, { k: 'GFA สูงสุดตาม FAR', v: '25,600 ตร.ม.', src: 'HABU: 8 × 3,200' }, { k: 'GFA ที่ใช้ได้จริง', v: '9,999 ตร.ม.', src: 'HABU: ไม่ผ่านเงื่อนไขอาคารใหญ่พิเศษ (เขตทาง 8 ม. < 10 ม.)' }, { k: 'ความสูงสูงสุด', v: '22.9 ม. · 7 ชั้น', src: 'กฎ.33 ข้อ 2' }, { k: 'ราคาที่ดินสูงสุด (GP 25%)', v: '≈ 520,000 บ./ตร.ว.', src: 'QuickFeas (สมมติ)' }],
            findings: ['ขีดความสามารถอาคาร: เขตทาง 8 ม. ทำให้สร้างอาคารสูงไม่ได้ จึงใช้ FAR ได้ไม่ถึงครึ่ง', 'ขีดความสามารถอาคาร: แบบเดียวที่ผ่านคืออาคาร 7 ชั้นเต็มแปลง', 'Residual: ราคาเสนอ 1.2 ล้าน/ตร.ว. สูงกว่าราคาที่ดินที่รับได้ตาม Residual มาก', 'ผังเมือง: ย.8 FAR 8 แต่ซอย 8 ม. จำกัดอาคารไม่เกิน 10,000 ตร.ม. (รายละเอียดดูที่ Nitiq)'], red_flags: ['ขีดความสามารถอาคาร: ถ้ารังวัดแล้วลึกไม่ถึง 100 ม. พื้นที่ขายลดลง', 'Residual: ราคาขายต่ำกว่า 230,000 บ./ตร.ม. ราคาที่ดินที่รับได้ต่ำกว่า 450,000'], next_steps: ['ส่งต่อ Rooq: ตรวจแล้ว ได้ราว 180 ยูนิต ขนาดเฉลี่ย 45 ตร.ม. ระวัง ราคาที่ใช้คิด 230,000 ยังเป็นค่าสมมติ', 'ส่งต่อ Finq: ตรวจแล้ว GFA 9,999 ตร.ม. พื้นที่ขาย 6,800 ตร.ม. ค่าก่อสร้าง 330 ล้านบาท ระวัง อาคารเดียวทำเฟสไม่ได้', 'ขอผังรังวัดเพื่อยืนยันความลึกแปลง (ตัวอย่าง)'], assumptions: ['คำถามที่ตอบ: แปลงนี้สร้างคอนโดได้ใหญ่สุดเท่าไร และแบบนั้นรองรับราคาที่ดินได้เท่าไร', 'ชั้นละ 3.2 ม.', 'ถอยร่นหน้า 6 ม.'], sources: ['HABU', 'QuickFeas', 'https://example.com/a-very-long-source-link-that-should-wrap-inside-the-card-without-pushing-the-screen-sideways/2026/12/23'],
            visuals: [{ type: 'table', title: 'Calq 1 · ตรวจข้อกฎหมายรายข้อ', note: 'คัดกรองจากเอกสาร (ตัวอย่าง)', cols: ['ข้อกำหนด', 'กฎหมาย', 'เกณฑ์', 'แปลงนี้', 'ผล'], rows: [['ถนนสำหรับอาคารสูง', 'กฎ.33 ข้อ 2', 'เขตทาง ≥ 10 ม.', '8 ม.', 'ไม่ผ่าน'], ['FAR', 'ผังเมืองรวม', '≤ 8 : 1', '3.1 : 1', 'ผ่าน'], ['OSR', 'ผังเมืองรวม', '≥ 4%', '18%', 'ผ่าน'], ['เส้น 2H', 'กฎ.55 ข้อ 44', 'สูง ≤ 2 × (เขตทาง + ถอย)', '22.9 ≤ 28', 'ผ่าน']] }],
            sec: { row: 8, D: 100, front: 6, x: 6, bd: 70, rear: 24, H: 22.9, floors: 7, hCap: 22.99, h2front: 28 }, reviewed: false, include: true, judge: '' },
          { p: 'rooq', request_id: 'MB-SAMPLE-03-rooq-1', headline: 'คอนโดระดับบนในรัศมี 1 กม. ขายช้า ราคาเฉลี่ย 210,000 บ./ตร.ม.', verdict: 'Moderate market', confidence: '60%', returnedAt: '2026-12-23 17:30',
            figures: [{ k: 'ราคาเฉลี่ยคู่แข่ง', v: '210,000 บ./ตร.ม.', src: 'BKK-Condo (สมมติ)' }, { k: 'อัตราขายเฉลี่ย', v: '2.4 ยูนิต/เดือน/โครงการ', src: 'BKK-Condo (สมมติ)' }],
            findings: ['**สรุป:** ราคาที่ตลาดรองรับ 190,000-230,000 บ./ตร.ม.\n\n| โครงการ | ราคา | ขายแล้ว |\n|---|---|---|\n| ตัวอย่าง A | 205,000 | 70% |\n| ตัวอย่าง B | 232,000 | 41% |'],
            red_flags: ['ซัพพลาย: เหลือขาย 2,100 ยูนิตในรัศมี 1 กม.'], next_steps: ['ส่งต่อ Valiq: ตรวจแล้ว ราคาขายจริงลงวันที่ 3 โครงการ ใช้เทียบ Residual ได้ ระวัง โครงการ B ยังเป็นราคาเสนอ', 'ส่งต่อ Finq: ตรวจแล้ว ราคาฐาน 210,000 อัตราขาย 2.4 ยูนิต/เดือน ระวัง ขายหมดใช้เกิน 6 ปี'], sources: ['BKK-Condo (สมมติ)'],
            competitors: [{ no: '1', name: 'คอนโดตัวอย่าง A', distance_km: '0.15', price: '205,000', sold_pct: '70%', src: 'BKK-Condo (สมมติ)' }, { no: '2', name: 'คอนโดตัวอย่าง B', distance_km: '0.42', price: '232,000', sold_pct: '41%', src: 'BKK-Condo (สมมติ)' }, { no: '3', name: 'คอนโดตัวอย่าง C ชื่อยาวมากเพื่อทดสอบการตัดบรรทัด', distance_km: '0.80', price: 'ไม่มีข้อมูล', sold_pct: '95%', src: 'BKK-Condo (สมมติ)' }],
            reviewed: false, include: true, judge: '' },
          { p: 'valiq', request_id: 'MB-SAMPLE-03-valiq-1', headline: 'ช่วงราคากลาง 480,000 ถึง 560,000 บ./ตร.ว.', verdict: 'ต่ำกว่าราคาเสนอมาก', confidence: '70%', returnedAt: '2026-12-23 18:00',
            figures: [{ k: 'ค่ากลาง', v: '520,000 บ./ตร.ว.', src: 'Valiq (สมมติ)' }], red_flags: ['ราคาเสนอสูงกว่าค่ากลาง 131%', 'ตัวเลขขัดกับ Calq: Residual ของเรา 480,000 เทียบ 520,000 บ./ตร.ว.'], next_steps: ['ส่งต่อ สรุปผลรวม: ตรวจแล้ว ค่ากลาง 520,000 อิงราคาเสนอขายล้วน ระวัง ยังไม่มีราคาซื้อขายจริงในซอย'],
            extra: { range: { low: 480000, mid: 520000, high: 560000, unit: 'บ./ตร.ว.', total_low_thb: 384000000, total_mid_thb: 416000000, total_high_thb: 448000000, status: 'ok', primary: 'Residual + Comparison', half_width_pct: '7.7%' },
              comparables: [{ name: 'แปลงตัวอย่าง 1', kind: 'TRANSACTED', price_per_unit: '540,000 บ./ตร.ว.', date: 'มี.ค. 2568', area: '600 ตร.ว.', gross_adj_pct: '8%', src: 'Land-Price (สมมติ)' }, { name: 'แปลงตัวอย่าง 2', kind: 'ASKING', price_per_unit: '650,000 บ./ตร.ว.', date: 'ส.ค. 2569', area: '1,100 ตร.ว.', gross_adj_pct: '15%', src: 'Land-Price (สมมติ)' }] },
            reviewed: false, include: true, judge: '' }],
        stratcom: { inputs: {}, qf: {}, opinions: [], de: {},
          chain: { owners: ['nitiq', 'calq', 'rooq', 'valiq', 'finq'], state: { nitiq: 'need_data', calq: 'passed', rooq: 'passed', valiq: 'passed', finq: 'waiting' }, deps: { valiq: ['calq', 'rooq'], finq: ['calq', 'rooq', 'valiq'] }, reasons: { nitiq: 'ทุกเคสตรวจเอกสารสิทธิ์ก่อน', calq: 'มีที่ดินพร้อมขนาด คำนวณพื้นที่สร้างได้', rooq: 'ถามเรื่องตลาดและคู่แข่ง', valiq: 'ถามราคาที่ดิน', finq: 'ถามราคาที่ดินสูงสุดที่ควรจ่าย' },
            // as the Hub stores it: one request split at its commas and slash, with the Owner only in the note
            need_data: ['สำเนาโฉนดทั้ง 2 ฉบับหน้า-หลัง', 'ภาระจำยอมหรือทางเข้าออกของแปลง', 'ราคาประเมินราชการที่ใช้ 85', '000 บาท', 'ตร.ว.'],
            notes: [{ owner: 'nitiq', gate: 'need_data', kind: 'need_data', reason_th: 'Nitiq ยังสรุปเอกสารสิทธิ์ไม่ได้ (ตัวอย่าง)', items: ['สำเนาโฉนดทั้ง 2 ฉบับหน้า-หลัง', 'ภาระจำยอมหรือทางเข้าออกของแปลง', 'ราคาประเมินราชการที่ใช้ 85', '000 บาท', 'ตร.ว.'] }] } } },
      handoffs: [{ request_id: 'MB-SAMPLE-03-calq-1', target: 'calq', status: 'done', created_at: '2026-12-23 16:05', returned_at: '2026-12-23 17:10', ask: 'คำนวณพื้นที่สร้างได้และราคาที่ดินสูงสุด' }] },
    { case_id: 'MB-SAMPLE-02', created_at: '2026-12-24 07:02', name: 'ลูกค้าตัวอย่าง B', email: 'sample-b@example.com', asset_type: 'condo', tier: 'scan', tier_raw: 'Free scan', status: 'received', excluded_check: '', payment_status: 'n/a', question: 'คอนโด 1 ห้อง สุขุมวิท 22 ควรตั้งราคาขายเท่าไร', location_text: 'สุขุมวิท 22 (ตัวอย่าง)', answer: null, handoffs: [], calqInputs: null, fileList: [], staleList: [] },
    { case_id: 'MB-KF-SAMPLE-1', case_type: 'kf', created_at: '2027-01-01 09:00', name: '[งานKF] ที่ดินตัวอย่างริมถนน 5 ไร่', email: '', asset_type: 'land', tier: 'advisory', tier_raw: '', status: 'in_analysis', excluded_check: 'checked by Top: OK (2027-01-01 09:00)', payment_status: 'n/a', report_lang: 'th', question: '[งานKF] ที่ดินตัวอย่าง 5 ไร่ ควรพัฒนาเป็นอะไร และรับราคาที่ดินได้สูงสุดเท่าไร (ข้อมูลสมมติ)', location_text: 'ถนนตัวอย่าง (สมมติ)', size_value: '5', size_unit: 'rai', frontage_m: '60', zone_text: '', route_to: '', fileList: [], staleList: [], calqInputs: null, handoffs: [],
      answer: { verdict: 'Hold', bottomLine: 'ยังไม่ควรซื้อจนกว่าจะรู้ราคาขายจริงในย่าน (ตัวอย่าง)', exec: ['ยังไม่ควรซื้อจนกว่าจะรู้ราคาขายจริงในย่าน (ตัวอย่าง)'], judgement: ['เห็นด้วย รอข้อมูลตลาดก่อน (ตัวอย่าง)'], risks: [], assumptions: [], checks: [], facts: [], nextStep: '', notes: '', approved: false,
        sections: [{ p: 'calq', headline: 'สร้างพื้นที่อาคารรวมได้ราว 19,200 ตร.ม.', verdict: 'ทำได้', confidence: '80%', returnedAt: '2027-01-01 09:20', figures: [{ k: 'พื้นที่อาคารรวมสูงสุด', v: '19,200 ตร.ม.' }], findings: [], reviewed: false, include: true, judge: '' }],
        stratcom: { inputs: {}, qf: {}, opinions: [], de: {}, chain: { owners: ['calq'], state: { calq: 'passed' }, deps: {}, reasons: {}, need_data: [] } } } }
  ];
  var KF_NO = 'งานKF ใช้ภายใน ระบบไม่ส่งถึงลูกค้า | KF job for internal use. The system does not send it to a customer', kfSim = (/[?&]kf=(\w+)/.exec(location.search) || [])[1] || '';
  var desks = {
    'MB-SAMPLE-01': { caseId: 'MB-SAMPLE-01', decision: { decision_id: 'D-SAMPLE-01', title: 'ซื้อที่ดินบางนา (ตัวอย่าง)', status: 'open', required_owners: ['nitiq', 'calq', 'valiq', 'finq'] },
      owners: [
        { owner: 'nitiq', chip_status: 'accepted', active: true, is_required: true, version_count: 1, latest: { submission_id: 'S-SAMPLE-N1', version: 1, submitted_at: '2026-12-24 08:40', judgement: 'โอนได้ มีเงื่อนไขเรื่องแนวเวนคืน', confidence: '85%', status: 'accepted', detail_summary: 'ตรวจโฉนดและผังเมืองแล้ว', top_note: '' } },
        { owner: 'calq', chip_status: 'submitted', active: true, is_required: true, version_count: 1, latest: { submission_id: 'S-SAMPLE-C1', version: 1, submitted_at: '2026-12-24 09:05', judgement: 'ทำคอนโด 8 ชั้นได้ พื้นที่รวมราว 19,200 ตร.ม.', confidence: '80%', status: 'submitted', detail_summary: 'FAR 3:1 ประสิทธิภาพ 70%' } },
        { owner: 'valiq', chip_status: 'submitted', active: true, is_required: true, version_count: 1, latest: { submission_id: 'S-SAMPLE-V1', version: 1, submitted_at: '2026-12-24 09:12', judgement: 'ค่ากลาง 112,000 บ./ตร.ว.', confidence: '75%', status: 'submitted' } },
        { owner: 'finq', chip_status: 'waiting', active: true, is_required: true, version_count: 0, latest: null }],
      commands: [], liveSections: [] }
  };
  var a2 = {}, marq = [], seq = 1;
  var people = [
    { person_id: 'P-DEMO-01', title: 'คุณ', first_name: 'ตัวอย่าง', last_name: 'หนึ่ง', position: 'กรรมการผู้จัดการ', company: 'บริษัท ตัวอย่างพัฒนา จำกัด', segment: 'Developer', mobile: '081-000-0001', email: 'demo1@example.com', office_tel: '02-000-0001', priority: 'A', status: 'Engaged', total_score: 86, next_action_date: '2026-12-20', contactable: 'Y', re162_batches: 'รุ่น 38', n_events: 3, last_verified_at: '2026-11-30', notes: 'สนใจที่ดินย่านบางนา (ข้อมูลสมมติ)', company_id: 'C-DEMO-1' },
    { person_id: 'P-DEMO-02', title: 'คุณ', first_name: 'สมมติ', last_name: 'สอง', position: 'ผู้จัดการฝ่ายพัฒนาธุรกิจ', company: 'บริษัท ตัวอย่างพัฒนา จำกัด', segment: 'Developer', mobile: '082-000-0002', email: 'demo2@example.com', office_tel: '', priority: 'B', status: 'Contacted', total_score: 64, next_action_date: '2027-01-08', contactable: 'Y', re162_batches: 'รุ่น 40', n_events: 1, company_id: 'C-DEMO-1' },
    { person_id: 'P-DEMO-03', title: 'คุณ', first_name: 'ทดลอง', last_name: 'สาม', position: 'เจ้าของที่ดิน', company: '', segment: 'Landowner', mobile: '083-000-0003', email: '', office_tel: '', priority: 'A', status: 'New', total_score: 78, next_action_date: '', contactable: 'Y', re162_batches: 'รุ่น 41', n_events: 2 },
    { person_id: 'P-DEMO-04', title: 'คุณ', first_name: 'ไม่ติดต่อ', last_name: 'สี่', position: 'นักลงทุน', company: 'กองทุนตัวอย่าง', segment: 'Investor', mobile: '084-000-0004', email: 'demo4@example.com', office_tel: '', priority: 'C', status: 'Do not contact', total_score: 30, next_action_date: '', contactable: 'N', n_events: 1 }
  ];
  function pName(p) { return [p.title, p.first_name, p.last_name].join(' ').trim(); }
  function pSlim(p) { return { id: p.person_id, name: pName(p), position: p.position, company: p.company, priority: p.priority, status: p.status, next: p.next_action_date, score: p.total_score }; }
  /* a tiny real PDF (ASCII text) so the demo can open and save something */
  function samplePdf(lines) {
    var text = 'BT /F1 16 Tf 56 780 Td 22 TL ' + lines.map(function (l) { return '(' + String(l).replace(/[^\x20-\x7e]/g, '?').replace(/[()\\]/g, '') + ') Tj T*'; }).join(' ') + ' ET';
    var objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
      '<< /Length ' + text.length + ' >>\nstream\n' + text + '\nendstream', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
    var out = '%PDF-1.4\n', offs = [];
    objs.forEach(function (o, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var x = out.length;
    out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + offs.map(function (n) { return ('000000000' + n).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF';
    try { return URL.createObjectURL(new Blob([out], { type: 'application/pdf' })); } catch (e) { return ''; }
  }
  function find(id) { var c = cases.filter(function (x) { return x.case_id === id; })[0]; if (!c) throw { code: 'error', message: 'Case not found' }; return c; }
  function dto(c) { var o = clone(c); delete o.handoffs; return o; }
  function st(c) { c.answer = c.answer || { verdict: '', bottomLine: '', exec: [], judgement: [], risks: [], assumptions: [], checks: [], facts: [], nextStep: '', notes: '', approved: false, sections: [] }; c.answer.stratcom = c.answer.stratcom || { inputs: {}, qf: {}, opinions: [], de: {}, chain: { owners: [], state: {}, need_data: [] } }; return c.answer.stratcom; }
  var demoReplies = [], demoInbox = [{ case_id: 'MB-SAMPLE-01', at: new Date(Date.now() - 6e5).toISOString(), last_at: new Date(Date.now() - 54e4).toISOString(), msgs: [{ id: 'd1', type: 'text', text: 'ขอเลื่อนคุยเป็นพรุ่งนี้ได้ไหมครับ (ตัวอย่าง)' }] }];
  function demoTake(p) { var ids = p.msgIds || [], hit = null; demoInbox = demoInbox.filter(function (g) { var h = g.msgs.some(function (m) { return ids.indexOf(m.id) >= 0; }); if (h) hit = g; return !h; }); return hit; }
  function demoInfo(c) { // short form of srState_ in StratcomRounds.gs
    var s = st(c), rs = s.rounds || [], q = rs.filter(function (r) { return r.kind === 'quick'; }), off = s.upgrade_offer, paid = c.payment_status === 'paid', adv = !!off && off.service === 'advisory';
    var done = !!off && q.some(function (r) { return r.at >= off.sent_at; }), open = paid && !adv && (off ? !done : c.tier === 'quick' && !q.length), last = rs[rs.length - 1], n = q.length + 1;
    return { round: n, price: [20, 50, 100][Math.min(n, 3) - 1], open_paid: open, waiting: !paid && !!off && !adv && !done, can_offer: !open && !(paid && adv), answered: rs.length, suggest_advisory: rs.length > 1 && !adv,
      followup: { days: 7, open: !!last && last.kind === 'quick', until: last && last.kind === 'quick' ? new Date(new Date(last.at).getTime() + 6048e5).toISOString() : '' }, free: {}, texts: { advisory: 'เคสนี้มีหลายประเด็นที่ควรดูร่วมกัน เราแนะนำ Full Advisory ซึ่งวิเคราะห์ทั้งเคส หากสนใจ เราจะแจ้งขอบเขตงานและราคาให้พิจารณาก่อนเริ่ม', free_used: '' } };
  }
  function mustScreen(c) { if (!/^checked by Top: OK/.test(c.excluded_check || '')) throw { code: 'error', message: 'ยังไม่ผ่าน Triage' }; }
  function deskOf(id) { if (!desks[id]) desks[id] = { caseId: id, decision: { decision_id: '', title: '', status: 'none', required_owners: [] }, owners: KEYS.map(function (k) { return { owner: k, chip_status: 'waiting', latest: null }; }), commands: [], liveSections: [] }; return desks[id]; }
  function deskBySub(sid) { var out = null; Object.keys(desks).forEach(function (k) { desks[k].owners.forEach(function (o) { if (o.latest && o.latest.submission_id === sid) out = { d: desks[k], o: o }; }); }); if (!out) throw { code: 'error', message: 'Submission not found' }; return out; }
  function cmd(d, owner, type, msg) { d.commands.push({ command_id: 'CMD-' + (seq++), owner: owner, case_id: d.caseId, type: type, message: msg, sent_at: nowText(), sent_by: 'Top', channel: 'app', ack_status: '', ack_at: '', ack_note: '' }); }
  function ho(c, k, ask) { c.handoffs.push({ request_id: c.case_id + '-' + k + '-' + (seq++), target: k, status: 'requested', created_at: nowText(), ask: ask || '' }); }
  /* Upskill with made-up skills. ?up=on shows orders sent from the app (time moves them along), up=late what went wrong, up=trial results while the page still copies; empty and err the other states. */
  var upSim = (/[?&]up=(\w+)/.exec(location.search) || [])[1] || '', upR = null, upNo = 1;
  function upNow() { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 16).replace('T', ' '); }
  function upSkills() {
    if (window.UPSKILL_SAMPLE) return window.UPSKILL_SAMPLE.skills;
    var out = [], size = { home: 5, income: 5, own: 2, law: 3, value: 7, work: 3, style: 6 };
    Object.keys(size).forEach(function (g) { for (var i = 1; i <= size[g]; i++) out.push({ id: g + '-' + i, group: g, name: 'สกิลตัวอย่าง ' + i, name_en: 'Sample skill ' + i, why: 'ข้อมูลตัวอย่างหยุดที่ปีก่อน', why_en: 'Sample data stops last year', rank: i === 1 && g !== 'own' ? out.length + 1 : 0, gap_n: i === 1 ? 2 : 0, gaps: i === 1 ? ['ราคาปีล่าสุด'] : [], gaps_en: i === 1 ? ['Latest prices'] : [], feed: ['รายงานผู้พัฒนา', 'ฐานข้อมูลของคุณ'], feed_en: ['Developer reports', 'Your own database'], asof: '2026', you: 'ค่าที่ขัดกัน', you_en: 'Conflicting values', after: [], need: g === 'own' ? 'file' : '', need_text: g === 'own' ? 'ต้องใช้ไฟล์จากคุณ' : '', need_text_en: g === 'own' ? 'Needs a file from you' : '', read_on: '2026-12-30' }); });
    return out;
  }
  function upNew(id, state, more) { var r = Object.assign({ run_id: 'UP-' + id + '-' + upNo, order_id: 'UPO-' + (1e6 + upNo), seq: 1, round: 1, skill: id, mode: 'update', state: state, state_at: upNow(), ordered_at: upNow(), wake: 'auto', idle: 0, stuck: false, t: Date.now() }, more || {}); upNo++; upR = upR.filter(function (x) { return x.skill !== id; }); upR.push(r); return r; }
  function upReview(r) { r.state = 'review'; r.report_no = String(Number(r.report_no || 0) + 1); r.n = { add: 1, change: 1, conflict: 2, skip: 1, must: 1 }; }
  function upReport() { var s = function (n, k) { return { name: n, date: '2026-11-30', rank: k, url: 'https://example.com/' }; }; return { summary: 'พบรายงานใหม่หนึ่งฉบับ (ตัวอย่าง)', summary_en: 'One new report found (sample)', not_checked: ['เว็บตัวอย่างเปิดไม่ได้ | A sample site did not open'], impact: ['value-1'], items: [
    { id: 'i1', kind: 'conflict', title: 'อัตราขาย โครงการ A', title_en: 'Sales rate, project A', options: [{ id: 'a', text: '71%', src: 0 }, { id: 'b', text: '64%', src: 1 }], suggest: 'b', src: [s('ฐานข้อมูลเดิม', 3), s('รายงานผู้พัฒนา', 1)] }, { id: 'i2', kind: 'conflict', title: 'ราคาเฉลี่ย โครงการ B', title_en: 'Average price, project B', must_choose: true, options: [{ id: 'a', text: '128,000 บาท/ตร.ม.', src: 0 }, { id: 'b', text: '135,000 บาท/ตร.ม.', src: 1 }], src: [s('แหล่ง 1', 3), s('แหล่ง 2', 3)] },
    { id: 'i3', kind: 'change', title: 'จำนวนหน่วย โครงการ C', title_en: 'Units, project C', old: '412', 'new': '428', why: 'ผู้พัฒนาแก้ตัวเลข', why_en: 'The developer corrected it', src: [s('รายงานผู้พัฒนา', 1)] }, { id: 'i4', kind: 'add', title: 'โครงการ D', title_en: 'Project D', 'new': 'เปิดขาย ต.ค. 2026 จำนวน 300 หน่วย', src: [s('รายงานผู้พัฒนา', 1)] }, { id: 'i5', kind: 'skip', title: 'บทความไม่มีวันที่', title_en: 'An undated article', why: 'ไม่ระบุวันที่ของข้อมูล', why_en: 'No date for the data', src: [{ name: 'เว็บข่าว' }] }] }; }
  function upList() {
    if (upSim === 'err') throw { code: 'error', message: 'เซิร์ฟเวอร์ไม่ตอบ (ตัวอย่าง) | The server did not answer (sample)' };
    var on = upSim === 'on' || upSim === 'late', sk = upSim === 'empty' ? [] : clone(upSkills());
    if (!upR) { upR = [];
      if (upSim === 'on') { upNew('law-1', 'done', { kind: 'register', version: 'v2', prev: 'v1', used_how: 'register' }); upNew('income-1', 'yours', { kind: 'register', version: 'v2', prev: 'v1' }); upReview(upNew('home-1', 'review')); }
      if (upSim === 'late') { upNew('law-1', 'error', { error: 'เปิดแหล่งข้อมูลไม่ได้ | The source did not open' }); upNew('income-1', 'paused', { stuck: true }); upNew('home-1', 'sent', { stuck: true, wake: 'manual' }); }
      if (upSim === 'trial') upReview(upNew('home-1', 'review')); }
    upR.forEach(function (r) { var d = Date.now() - r.t; if (r.stuck) return;
      if (r.stop_asked) { r.state = 'stopped'; r.stop_asked = ''; } else if (r.state === 'sent' && d > 1200) { r.state = 'working'; r.step = 'กำลังอ่านรายงานผู้พัฒนา | Reading developer reports'; } else if (r.state === 'working' && d > 4000) { if (r.mode === 'check') { r.state = 'none'; } else upReview(r); } else if (r.state === 'approved' && d > 1200) { r.state = 'building'; r.step = ''; } else if (r.state === 'building' && d > 4000) { r.state = 'yours'; r.kind = 'register'; r.version = 'v2'; r.prev = 'v1'; } });
    sk.forEach(function (s) { var r = upR.filter(function (x) { return x.skill === s.id; })[0]; s.lock = r && !/^(done|undone|none|found|error|stopped|discarded)$/.test(r.state) ? 'open' : !on ? 'closed' : s.id === 'value-1' ? 'pending' : s.group === 'own' ? 'file' : s.group === 'style' ? 'none' : /^(home|income|law)$/.test(s.group) ? '' : 'closed'; });
    return { sample: 'ข้อมูลตัวอย่าง', sample_en: 'Sample data', skills: sk, on: on, max: 3, round: 3, now: upNow(), runs: clone(upR), chat: 'https://claude.ai/messages' };
  }
  function upAt(id) { var r = upR.filter(function (x) { return x.run_id === id; })[0]; if (!r) throw { code: 'error', message: 'ไม่พบรายการนี้' }; r.t = Date.now(); r.state_at = upNow(); return r; }
  /* ?demo=1&mail=err: the settings cannot be read. &mail=bad: a press is not saved. */
  var mlSim = (location.search.match(/[?&]mail=(err|bad)\b/) || [])[1], mlD = [
    { id: 'daily', on: true, name: 'สรุปงานประจำวัน', name_en: 'Daily work summary', note: 'ทุกเช้าวันทำงาน', note_en: 'Every working morning' },
    { id: 'case', on: true, name: 'เคสใหม่เข้ามา', name_en: 'A new case came in', note: 'ถ้าปิด จะเห็นเคสใหม่ในหน้า Queue เท่านั้น', note_en: 'When off, new cases show only on the Queue page' },
    { id: 'result', on: false, name: 'ได้ผลครบ รอคุณตัดสินใจ', name_en: 'All results in, waiting for your decision', note: 'หนึ่งฉบับต่อเคส', note_en: 'One e-mail per case' }];
  var mlErr = function (k) { if (mlSim === k) throw { code: 'error', message: LANG === 'en' ? 'sample error' : 'ตัวอย่างข้อผิดพลาด' }; };
  var fns = {
    stratcomMailPrefs: function () { mlErr('err'); return { items: clone(mlD) }; },
    stratcomMailSet: function (q) { mlErr('bad'); mlD.forEach(function (x) { if (x.id === q.id) x.on = q.on; }); return { items: clone(mlD) }; },
    stratcomUpskillSkills: upList,
    stratcomUpskillRun: function (p) { var r = clone(upAt(p.run_id)); r.report = upReport(); r.finish = { kind: r.kind || 'register', version: 'v2', prev: 'v1', tests: '12/12 ผ่าน | 12 of 12 passed', tests_failed: 0 }; return r; },
    stratcomUpskillOrder: function (p) { var o = 'UPO-' + (2e6 + upNo); p.skills.forEach(function (id, i) { upNew(id, 'sent', { order_id: o, seq: i + 1, mode: p.mode, focus: p.focus }); }); return upList(); },
    stratcomUpskillWake: function (p) { upR.forEach(function (r) { if (r.stuck && (r.run_id === p.run_id || r.order_id === p.order_id)) { upAt(r.run_id); r.stuck = false; r.state = 'sent'; } }); return upList(); },
    stratcomUpskillStop: function (p) { upR.forEach(function (r) { if ((r.run_id === p.run_id || r.order_id === p.order_id) && /^(sent|working|paused|approved|building)$/.test(r.state)) { r.stuck = false; r.state = 'stopped'; } }); return upList(); },
    stratcomUpskillDecide: function (p) { p.items.forEach(function (x) { var r = upAt(x.run_id); r.state = p.decision === 'approve' ? 'approved' : p.decision === 'revise' ? 'sent' : 'discarded'; r.note = p.note || ''; }); return upList(); },
    stratcomUpskillUse: function (p) { var r = upAt(p.run_id); r.state = 'done'; r.used_how = 'register'; return upList(); },
    stratcomUpskillBack: function (p) { upAt(p.run_id).state = 'undone'; return upList(); },
    stratcomUpskillInstalled: function (p) { upAt(p.run_id).state = 'done'; return upList(); },
    stratcomBootstrap: function () { return { caseList: cases.map(function (c) { return { id: c.case_id, created: c.created_at, question: c.question, tier: c.tier, tier_raw: c.tier_raw, status: c.status, payment: c.payment_status, screened: c.excluded_check }; }), selectedCaseId: null, selectedCase: null, serverTime: nowText(),
      intakeDrafts: [{ draft_id: 'DRAFT-SAMPLE-1', name: 'ผู้ติดต่อตัวอย่าง', updated: '2026-12-24 09:40', summary: 'ถามเรื่องที่ดินแปลงเล็กย่านลาดกระบัง ยังไม่ได้ส่งเป็นเคส (ตัวอย่าง)' }] }; },
    stratcomGetCase: function (id) { return dto(find(id)); },
    stratcomKfCreate: function (p) {
      if (kfSim === 'err') throw { code: 'error', message: 'เซิร์ฟเวอร์ไม่ตอบ (ตัวอย่าง) | The server did not answer (sample)' };
      var was = cases.filter(function (c) { return c.key === p.key; })[0]; if (was) return { ok: true, id: was.case_id, again: true, geo: true };
      var m = /(\d+\.\d+)\s*,\s*(\d+\.\d+)/.exec(p.pin || ''), id = 'MB-KF-SAMPLE-' + (cases.filter(caseIsKF).length + 1);
      cases.push({ key: p.key, case_id: id, case_type: 'kf', created_at: '2027-01-01 ' + nowText(), name: p.name, email: '', asset_type: p.asset, tier: 'advisory', tier_raw: '', status: 'received', excluded_check: 'checked by Top: OK (2027-01-01)', payment_status: 'n/a', report_lang: p.lang, question: p.brief, location_text: p.location, size_value: p.size, size_unit: p.size ? p.unit : '', frontage_m: p.frontage, zone_text: p.zone, route_to: '', answer: null, handoffs: [], calqInputs: null, fileList: [], staleList: [] });
      return { ok: true, id: id, again: false, geo: !!m };
    },
    adminListHandoffs: function (id) { return clone(find(id).handoffs); },
    stratcomSetExcludedCheck: function (p) { var c = find(p.id); c.excluded_check = p.excludedCheck + ' (' + nowText() + ')'; return dto(c); },
    stratcomUpgradeToPaid: function (p) { var c = find(p.id); c.tier = 'quick'; c.tier_raw = 'Quick Check'; c.payment_status = 'awaiting_slip'; return dto(c); },
    stratcomSendOpinion: function (p) { var c = find(p.id), s = st(c); s.opinions.push({ opinion: p.opinion, at: nowText() }); s.qf = p.qf || {}; if (c.status === 'received') c.status = 'in_analysis'; return dto(c); },
    stratcomAnswerClose: function (p) { var c = find(p.id), s = st(c); if (!String(p.message || '').trim()) throw { code: 'error', message: 'ไม่มีข้อความ' };
      var pv = { ok: true, test: false, to_name: c.name, to_line_name: c.name + ' (สมมติ)', to_key: 'U-demo' };
      if (p.dryRun) return pv;
      var i0 = demoInfo(c), at0 = new Date().toISOString();
      if (s.answer_close && !i0.open_paid) return { ok: false, error: 'เคสนี้ส่งคำตอบทาง LINE ไปแล้ว' };
      s.rounds = (s.rounds || []).concat([{ kind: i0.open_paid ? 'quick' : 'free', price: i0.open_paid ? (s.upgrade_offer || {}).price : '', at: at0, message: p.message }]);
      s.answer_close = s.answer_close || { sent_at: at0, message: p.message, to_name: c.name }; c.answer.judgement = String(p.judgement || '').split('\n').filter(Boolean); c.status = 'result_ready';
      return Object.assign({ sent: true, caseData: dto(c) }, pv); },
    stratcomUpgradeOffer: function (p) { var c = find(p.id), s = st(c), adv = p.service === 'advisory', i0 = demoInfo(c), price = Number(p.amount) > 0 ? Number(p.amount) : (adv ? 0 : i0.price);
      if (/BACKTEST/i.test(String(c.question || '') + String(c.name || '')) || /[?&]noline=1/.test(location.search)) return { ok: false, error: 'เคสนี้ไม่มี LINE ของลูกค้า (อาจมาจากเว็บหรืออีเมล) จึงส่งข้อเสนอทาง LINE ไม่ได้' };
      if (!(price > 0)) return { ok: false, missing: true, error: 'ยังส่งข้อเสนอไม่ได้ ต้องใส่ ราคา Full Advisory ของเคสนี้ ก่อน' };
      var msg = 'MeBhumi Advisory · เคส ' + c.case_id + '\n' + (adv ? 'เรื่องนี้ควรทำเป็นงาน Full Advisory: งานที่ปรึกษาเต็มรูปแบบตามสายบริการ พร้อมนัดคุย' : i0.round > 1 ? 'ขอบคุณสำหรับคำถามครับ คำถามนี้อยู่นอกเหนือจาก Quick Check รอบเดิม หากต้องการให้ผู้เชี่ยวชาญตอบ เปิดรอบใหม่ได้' : 'ถ้าต้องการคำตอบด่วน เราแนะนำ Quick Check: ผู้เชี่ยวชาญตอบคำถามของคุณทางแชทแบบเร่งด่วน เคสเป็นความลับ') + '\nค่าบริการ ' + price.toLocaleString('en-US') + ' บาท ชำระผ่าน PromptPay (ตัวอย่าง)\nส่งสลิปในแชตนี้ได้เลย เราเริ่มงานทันทีที่ยืนยันยอด';
      var pv = { ok: true, test: false, service: adv ? 'advisory' : 'quick', service_name: adv ? 'Full Advisory' : 'Quick Check', to_name: c.name, to_line_name: c.name + ' (สมมติ)', to_key: 'U-demo', price: price, round: i0.round, default_price: i0.price, message: msg, sent_before: i0.waiting ? s.upgrade_offer.sent_at : '' };
      if (p.dryRun) return pv; demoTake(p); s.upgrade_offer = { sent_at: new Date().toISOString(), service: pv.service, price: price, message: msg }; c.payment_status = 'awaiting_slip'; return Object.assign({ sent: true, caseData: dto(c) }, pv); },
    stratcomInbox: function (p) { var id = (p || {}).id, gs = demoInbox.filter(function (g) { return !id || g.case_id === id; }).map(function (g) { var c = find(g.case_id); return Object.assign(clone(g), { name: c.name, info: demoInfo(c) }); }); return { ok: true, items: gs, info: id ? demoInfo(find(id)) : null, replies: id ? demoReplies.filter(function (x) { return x.case_id === id; }) : [] }; },
    stratcomInboxDone: function (p) { demoTake(p); return { ok: true }; },
    stratcomLineReply: function (p) { var c = find(p.id), pv = { ok: true, test: false, message: p.message, to_name: c.name, to_key: 'U-demo' }; if (p.dryRun) return pv; var g = demoTake(p); demoReplies.push({ case_id: p.id, at: new Date().toISOString(), type: 'text', asked: g ? g.msgs.map(function (m) { return m.text; }).join(' ') : '', reply: p.message }); return Object.assign({ sent: true }, pv); },
    stratcomMarkPaid: function (p) { var c = find(p.id), o = st(c).upgrade_offer; c.payment_status = 'paid'; if (o) { c.tier = o.service === 'advisory' ? 'advisory' : 'quick'; c.tier_raw = o.service === 'advisory' ? 'Advisory' : 'Quick Check'; } return { ok: true, caseData: dto(c) }; },
    stratcomCloseCase: function (p) { var c = find(p.id), s = st(c); if (p.opinion) s.opinions.push({ opinion: p.opinion, at: nowText() }); s.qf = p.qf || {}; c.status = 'result_ready'; return dto(c); },
    stratcomSaveDecision: function (p) { var c = find(p.id); c.answer = clone(p.answer); if (c.status === 'received') c.status = 'in_analysis'; return dto(c); },
    stratcomJudgeTrDraft: function (p) { var c = find(p.id), a = c.answer; a.judgementTr = a.judgementTr || {}; a.judgementTr[p.lang] = { text: '(Sample machine translation, ' + p.lang + ') ' + jEnTh(a), 'for': jEnTh(a), ok: false, at: nowText() }; return { ok: true, caseData: dto(c) }; },
    stratcomSaveJudgeTr: function (p) { var c = find(p.id), a = c.answer; a.judgementTr = a.judgementTr || {}; a.judgementTr[p.lang] = { text: p.text, 'for': jEnTh(a), ok: true, at: nowText() }; return { ok: true, caseData: dto(c) }; },
    stratcomReleaseResult: function (p) { var c = find(p.id); if (!c.answer || !c.answer.approved) throw { code: 'error', message: 'ยังไม่ได้อนุมัติ' }; c.status = 'result_ready'; c.result_url = samplePdf(['MeBhumi Advisory - result', 'Case ' + p.id, 'SAMPLE (demo data)']); return { caseData: dto(c), releaseResult: { ok: true, notified: !!p.notifyClient } }; },
    stratcomGenerateDraftPdf: function (p) { var c = find(p.id); return { fileName: 'DRAFT_' + p.id + '_' + (p.lang || 'th') + '.pdf', url: samplePdf(['MeBhumi Advisory - Stratcom', 'SAMPLE DRAFT (demo data)', 'Case ' + p.id, 'Verdict: ' + ((c.answer && c.answer.verdict) || '-'), 'Generated ' + nowText()]), caseId: p.id, generatedAt: nowText() }; },
    stratcomChainPlan: function (p) { var c = find(p.id); mustScreen(c); var ch = st(c).chain; var want = KEYS.filter(function (k) { return !/confirmed|done/.test(ch.state[k] || ''); }); return { owners: want, ready: want.filter(function (k) { return k !== 'finq'; }), all: KEYS, wake: want.filter(function (k) { return ch.state[k]; }), chain: clone(ch) }; },
    stratcomHandOff: function (p) {
      var c = find(p.id); mustScreen(c); var s = st(c), ch = s.chain;
      (p.owners || []).forEach(function (k) { if (ch.owners.indexOf(k) < 0) ch.owners.push(k); ch.state[k] = k === 'finq' ? 'waiting' : 'running'; ho(c, k); });
      if ((p.owners || []).indexOf('finq') >= 0 && !s.inputs.target_irr) ch.need_data = [{ key: 'target_irr', label: 'IRR เป้าหมายของลูกค้า (%)', owner: 'finq' }];
      ch.stopped = false; if (c.status === 'received') c.status = 'in_analysis';
      return dto(c);
    },
    stratcomChainStop: function (p) { var c = find(p.id), ch = st(c).chain; ch.stopped = true; Object.keys(ch.state).forEach(function (k) { if (/running|waiting/.test(ch.state[k])) ch.state[k] = 'stopped'; }); ch.outcome = 'หยุดไว้ ' + nowText(); return dto(c); },
    stratcomChainResume: function (p) { var c = find(p.id), ch = st(c).chain; ch.stopped = false; Object.keys(ch.state).forEach(function (k) { if (ch.state[k] === 'stopped') ch.state[k] = 'running'; }); ch.outcome = ''; return dto(c); },
    stratcomChainWake: function (p) { var c = find(p.id), ch = st(c).chain; ch.state[p.owner] = 'running'; ch.wake = (ch.wake || []).concat([p.owner]); ho(c, p.owner, 'ปลุกอีกครั้ง'); return dto(c); },
    stratcomChainConfirm: function (p) { var c = find(p.id), ch = st(c).chain; ch.state[p.owner] = 'confirmed'; ch.notes = ch.notes || {}; ch.notes[p.owner] = p.note || ''; return dto(c); },
    stratcomChainSaveInput: function (p) { var c = find(p.id), s = st(c); if (p.need) s.inputs['need_' + p.need.length + '_' + Object.keys(s.inputs).length] = { v: p.value, at: '2026-12-24 18:00', q: p.need }; else s.inputs[p.key] = p.value; s.chain.need_data = (s.chain.need_data || []).filter(function (x) { return (x.key || x) !== p.key; }); return dto(c); },
    stratcomSaveDE: function (p) { var c = find(p.id), s = st(c); s.de[p.target] = { params: p.params, manual_values: p.manual_figures, overridden_keys: p.overridden_keys, judgement: p.judgement, reviewed: p.reviewed, saved_at: nowText() }; return dto(c); },
    stratcomDispatchDE: function (p) { var c = find(p.id), s = st(c); s.de[p.target] = { params: p.params, manual_values: p.manual_figures, overridden_keys: p.overridden_keys, judgement: p.judgement, reviewed: p.reviewed, dispatched_at: nowText() }; s.chain.state[p.target] = 'running'; ho(c, p.target, p.ask); return dto(c); },
    stratcomRefreshDE: function (p) { var c = find(p.id), s = st(c); s.de[p.target] = s.de[p.target] || { params: {}, manual_values: {} }; s.de[p.target].refreshed_at = nowText(); return dto(c); },
    stratcomOwnerGetCaseDesk: function (id) { find(id); return deskOf(id); },
    stratcomOwnerAccept: function (p) { var x = deskBySub(p.submission_id); x.o.latest.status = 'accepted'; x.o.chip_status = 'accepted'; x.o.latest.top_note = p.note || ''; return x.d; },
    stratcomOwnerRequestRevision: function (p) { var x = deskBySub(p.submission_id); x.o.latest.status = 'revision_requested'; x.o.chip_status = 'revision_requested'; cmd(x.d, x.o.owner, 'revision', p.instruction); return x.d; },
    stratcomOwnerSendInstruction: function (p) { var d = deskOf(p.case_id); cmd(d, p.owner, 'instruction', p.message); return d; },
    stratcomOwnerAck: function (p) { var out = null; Object.keys(desks).forEach(function (k) { desks[k].commands.forEach(function (m) { if (m.command_id === p.command_id) { m.ack_status = 'acked'; m.ack_at = nowText(); m.ack_note = p.note || ''; out = desks[k]; } }); }); if (!out) throw { code: 'error', message: 'Command not found' }; return out; },
    stratcomRooqCompsGeo: function (id) { find(id); return id === 'MB-SAMPLE-01' ? { caseId: id, comps: [{ name: 'โครงการตัวอย่าง 1', lat: 13.664390, lng: 100.690995, distance_km: 0.41 }, { name: 'โครงการตัวอย่าง 2', lat: 13.657317, lng: 100.687646, distance_km: 0.46 }, { name: 'โครงการตัวอย่าง 3', lat: 13.666224, lng: 100.682939, distance_km: 0.87 }, { name: 'โครงการตัวอย่าง 4', lat: 13.660425, lng: 100.698217, distance_km: 0.99 }, { name: 'โครงการตัวอย่าง 5', lat: 13.652674, lng: 100.692293, distance_km: 1.01 }, { name: 'โครงการตัวอย่าง 6', lat: 13.657974, lng: 100.679979, distance_km: 1.05 }, { name: 'โครงการตัวอย่าง 7', lat: 13.668302, lng: 100.680389, distance_km: 1.23 }] } : { caseId: id, comps: [] }; },
    stratcomGetCaseGeo: function (id) { find(id); return id === 'MB-SAMPLE-01' ? { caseId: id, lat: 13.6612, lng: 100.6891, source: 'ตัวอย่าง' } : id === 'MB-SAMPLE-03' ? { caseId: id, lat: 13.73, lng: 100.56, source: 'ตัวอย่าง' } : { caseId: id }; },
    stratcomMarqSearchByEmail: function (em) { var hit = cases.filter(function (c) { return c.email === em; })[0]; return { total: hit ? 1 : 0, people: hit ? [{ person_id: 'P-SAMPLE-' + hit.case_id.slice(-2), name: hit.name, email: em, stage: 'ลูกค้าตัวอย่าง' }] : [], activities: marq.filter(function (a) { return a.email === em; }) }; },
    stratcomMarqSaveActivity: function (p) { marq.unshift(clone(p)); return { ok: true }; },
    stratcomMarqSearch: function (a) { a = a || {}; var q = String(a.q || '').toLowerCase().trim(), d = q.replace(/\D/g, ''); var r = people.filter(function (p) { var hay = [p.first_name, p.last_name, p.company, p.position, p.email, p.person_id].join(' ').toLowerCase(); return (!q || hay.indexOf(q) >= 0 || (d.length >= 4 && (p.mobile + p.office_tel).replace(/\D/g, '').indexOf(d) >= 0)) && (!a.priority || p.priority === a.priority); }).sort(function (x, y) { return y.total_score - x.total_score; }); return { total: r.length, rows: r.slice(+a.offset || 0, (+a.offset || 0) + 30).map(pSlim) }; },
    stratcomMarqPerson: function (id) { var p = people.filter(function (x) { return x.person_id === id; })[0]; if (!p) throw { code: 'error', message: 'ไม่พบ ' + id }; var o = clone(p); o.name = pName(p); return { person: o, attendances: [{ event: 'RE162 ' + (p.re162_batches || ''), status: 'attended' }], activities: marq.filter(function (a) { return a.person_id === id; }).concat(id === 'P-DEMO-01' ? [{ date: '2026-12-10', type: 'Call', summary: 'คุยเรื่องที่ดินบางนา ขอให้ส่งข้อเสนอ Rapid Site Screening (สมมติ)', next_action: 'ส่งข้อเสนอ', next_action_date: '2026-12-20' }] : []), colleagues: p.company_id ? people.filter(function (x) { return x.company_id === p.company_id && x.person_id !== id; }).map(pSlim) : [] }; },
    adminImportHandoffs: function (id) { var c = find(id); return { imported: 0, handoffs: c.handoffs }; },
    adminUpdateCase: function (p) { var c = find(p.id), q = p.patch || {}; Object.keys(q).forEach(function (k) { c[k] = q[k]; }); return { ok: true }; },
    adminSaveCalqInputs: function (p) { find(p.id).calqInputs = p.inputs; return { ok: true }; },
    adminUploadFile: function (p) { find(p.id).fileList.push({ name: 'WORK_' + p.file.name, url: 'https://drive.google.com/' }); return { ok: true }; },
    stratcomA2DeskGet: function (id) { var c = find(id); return { case_id: id, rows: a2[id] || [], prefill: { area_sqw: c.size_unit === 'rai' ? String(c.size_value * 400) : '', location_text: c.location_text }, status: a2[id] ? { code: 'READY', value_per_sqw: 112000, cv: 0.06, flags: [] } : { code: 'NONE' } }; },
    stratcomA2DeskSave: function (p) { var rows = [Object.assign({ row_type: 'subject' }, p.subject)].concat(p.comps.filter(function (c) { return c.price_sqw; }).map(function (c) { return Object.assign({ row_type: 'comp' }, c); })); a2[p.case_id] = rows; return { ok: true, status: rows.length >= 4 ? { code: 'READY', value_per_sqw: 112000, cv: 0.06, flags: [] } : { code: 'INCOMPLETE', errors: ['ต้องมีแปลงเปรียบเทียบอย่างน้อย 3 แปลง'] } }; }
  };
  /* ?tr=err, limit, slow or none shows the other states of the English copy; demo-en.js holds the English of the made-up cases */
  var trSim = (location.search.match(/[?&]tr=(\w+)/) || [])[1], trLoad = null;
  fns.stratcomAppTr = function (p) {
    if (trSim === 'err') throw { code: 'error', message: 'Sample error' };
    var D = window.STRATCOM_DEMO_EN || {}, miss = [], f = function (pre) { return function (x) { var v = D[pre + x]; if (!v) miss.push(pre + x); return v || null; }; };
    var r = { ok: true, t: trSim === 'limit' ? p.t.map(function () { return null; }) : p.t.map(f('')), n: p.n.map(f('n|')), limit: trSim === 'limit' };
    (window.STRATCOM_DEMO_MISS = window.STRATCOM_DEMO_MISS || []).push.apply(window.STRATCOM_DEMO_MISS, miss); return r;
  };
  return { call: function (fn, arg) { if (fn === 'stratcomAppTr' && !window.STRATCOM_DEMO_EN) return (trLoad = trLoad || new Promise(function (ok) { var x = document.createElement('script'); x.src = 'demo-en.js'; x.onload = x.onerror = function () { window.STRATCOM_DEMO_EN = window.STRATCOM_DEMO_EN || {}; ok(); }; document.head.appendChild(x); })).then(function () { return Demo.call(fn, arg); });
    return new Promise(function (res, rej) { setTimeout(function () { try { if (!fns[fn]) throw { code: 'not_allowed', message: fn }; res(clone(fns[fn](clone(arg)))); } catch (e) { rej(e); } }, upSim === 'slow' ? 4000 : 120); }); } };
})();

start();
})();
