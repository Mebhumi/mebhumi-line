/* Marq by MeBhumi: the iPad app. All data stays in Google Drive; this page only shows what the server (MarqIpad.gs) sends to a signed-in, approved device.
   Built from src/*.js by build.sh. Do not edit app.js by hand. */
(function () {
'use strict';
var CFG = window.MARQ_CONFIG, $ = function (s) { return document.querySelector(s); }, ACT = {}, F = {}, VIEW = {};
var S = { scr: 'work', boot: null, cid: '', tier: '', st: 'q', rows: [], total: 0, pid: '', per: null, off: false, out: [], busy: '', pc: {} };
/* Two builds come from this source: app.js (Thai) and app.en.js. build.sh swaps every Thai string for the one in i18n/en.json, except between
   keep and end marks: those are stored in Marq_DB or sent to customers. tr() is for words that come from the server. */
var LANG = 'th', EN = LANG === 'en', RT = null, YR = EN ? 0 : 543;
function tr(s) {
  if (!EN || !s || !/[\u0e00-\u0e7f]/.test(s)) return s; if (RT.w[s] !== undefined) return RT.w[s];
  if (s.indexOf(' · ') > 0) return s.split(' · ').map(tr).join(' · ');
  for (var i = 0; i < RT.p.length; i++) { var m = s.match(new RegExp('^' + RT.p[i][0] + '$')); if (m) return RT.p[i][1].replace(/\$(\d)/g, function (x, k) { return tr(m[k] || ''); }); } return s;
}
ACT.lang = function (l) {
  if (l === LANG) return; if (S.out.length) return toast('ยังมีรายการรอส่ง ส่งให้ครบก่อนเปลี่ยนภาษา');
  try { localStorage.setItem('mb-lang', l); localStorage.setItem('mb-lang-new', '1'); } catch (e) { }
  (S.boot && navigator.onLine ? sendLang() : Promise.resolve()).then(function () { langTell(l); location.reload(); });
};
/* Inside Stratcom, its own screens change too. */
function langTell(l) { try { if (HOST && HOST.stratcomLang) HOST.stratcomLang(l); } catch (e) { } }
/* The choice made here, or in Stratcom, is saved with the account so other devices follow. */
function sendLang() { var l = LANG_NOW(); return call('lang', { lang: l }).then(function () { localStorage.removeItem('mb-lang-new'); localStorage.setItem('mb-lang-acct', l); }).catch(function () { }); }
function LANG_NOW() { try { return localStorage.getItem('mb-lang') === 'en' ? 'en' : 'th'; } catch (e) { return LANG; } }
function langChips() { return /*keep*/chip('ไทย', !EN, 'lang|th')/*end*/ + chip('English', EN, 'lang|en'); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function n(x) { return Number(x || 0).toLocaleString('en-US'); }
function num(x) { return String(x == null ? '' : x).replace(/[,\s]/g, ''); }
function uid() { var a = new Uint8Array(12); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
var MOT = /*keep*/['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']/*end*/, MO = EN ? 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ') : MOT;
/* th: always a Thai date, for a message to a customer. */
function dt(s, th) { s = String(s || ''); if (!/^\d{4}-\d\d/.test(s)) return s; var d = s.slice(8, 10); return (d ? +d + ' ' : '') + (th ? MOT : MO)[+s.slice(5, 7) - 1] + ' ' + (+s.slice(0, 4) + (th ? 543 : YR)) + (s.length > 10 && s.slice(11, 16) !== '00:00' ? ' ' + s.slice(11, 16) : ''); }
function iso(d) { return new Date(d.getTime() + 7 * 36e5).toISOString(); } /* Bangkok clock, wherever the iPad is set to */
function today() { return iso(new Date()).slice(0, 10); }
function now() { return iso(new Date()).slice(0, 16).replace('T', ' '); }
function plus(s, k) { var d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); }
function camp(id) { return (S.boot ? S.boot.campaigns : []).filter(function (c) { return c.id === id; })[0]; }
function openCamps() { return S.boot.campaigns.filter(function (c) { return c.status !== 'Closed'; }); }
function by(l, id) { return (l || []).filter(function (x) { return x.id === id; })[0]; }

/* ---------- this device's store ---------- */
var DB = (function () {
  var mem = {}, p = null;
  function run(op, k, v) {
    p = p || new Promise(function (res) { try { var r = indexedDB.open('marq-ipad', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); }; } catch (e) { res(null); } });
    return p.then(function (db) {
      if (!db) { if (op === 'get') return mem[k]; if (op === 'put') mem[k] = v; else mem = {}; return; }
      return new Promise(function (res, rej) {
        var t = db.transaction('kv', op === 'get' ? 'readonly' : 'readwrite'), s = t.objectStore('kv'), q = op === 'get' ? s.get(k) : op === 'put' ? s.put(v, k) : s.clear();
        t.oncomplete = function () { res(q.result); }; t.onerror = function () { rej(t.error); };
      });
    });
  }
  /* What is kept of the sample campaign has its own names, so it never mixes with real lists. */
  function nm(k) { return S.demo && !/^(device|session|demo)$/.test(k) ? 'x:' + k : k; }
  return { get: function (k) { return run('get', nm(k)); }, set: function (k, v) { return run('put', nm(k), v); }, wipe: function () { return run('clear').then(function () { return run('put', 'device', AUTH.device); }); } };
})();

/* ---------- server ---------- */
var AUTH = { device: '', session: '' };
function label() { var u = navigator.userAgent; return /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : 'อุปกรณ์'; }
function post(b) {
  b.device = AUTH.device; if (S.demo) b.demo = 1; if (AUTH.session && !b.token && !b.code) b.session = AUTH.session;
  /* text/plain: a simple request, no preflight, which Apps Script cannot answer */
  return fetch(CFG.apiUrl + '?api=marq', { method: 'POST', body: JSON.stringify(b), redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (r) { net(true); if (!r.ok) throw r.error; if (r.scope !== undefined && S.boot && !/^(boot|scope)$/.test(b.op) && r.scope !== S.boot.me.scope) { S.boot.me.scope = r.scope; setTimeout(rescope, 0); } return r.result; }, function () { net(false); throw { code: 'network', message: 'ติดต่อระบบไม่ได้ ลองใหม่เมื่อมีเน็ต' }; });
}
function call(op, arg) {
  if (!navigator.onLine) { net(false); return Promise.reject({ code: 'network', message: 'ออฟไลน์อยู่ ใช้ส่วนนี้ได้เมื่อมีเน็ต' }); }
  return post({ op: op, arg: arg || {} }).catch(function (e) {
    if (e.code === 'nodemo') { S.out = []; demoGo(false); }
    if (e.code === 'denied') { AUTH.session = ''; S.boot = null; S.out = []; DB.wipe(); login(e.message); }
    if (e.code === 'unauthorized') { AUTH.session = ''; DB.set('session', ''); login('หมดเวลาการเข้าใช้ ลงชื่อเข้าใช้อีกครั้ง'); }
    if (e.code === 'waiting') login('รอ Top อนุมัติเครื่องนี้ แล้วเปิดแอปใหม่');
    throw e;
  });
}
/* Whose customers are shown was changed, here or by Top on another device: every list and number is read again. */
function rescope() { S.ix = null; S.oa = null; S.pc = {}; S.pid = ''; S.per = null; S.open = false; S.sl = S.ds = S.pf = null; return boot(); }
ACT.scope = function (v, el) { var id = el && el.dataset ? el.dataset.i : S.boot.me.id; if (S.out.length) { toast('ยังมีรายการรอส่ง รอให้ส่งครบก่อน'); return draw(); } call('scope', { id: id, scope: v }).then(function () { toast(v ? 'แสดงเฉพาะลูกค้าของ ' + ownName(v) : 'แสดงลูกค้าทุกคน'); if (id === S.boot.me.id) return rescope(); return acct(); }).catch(fail); };
ACT.scopeAll = function () { ACT.scope(''); };
function ownName(o) { var x = (S.boot.owners || []).filter(function (x) { return x[0] === (o || '-'); })[0]; return x ? tr(x[1]) : ''; }
function net(ok) { var off = !ok || !navigator.onLine; if (off === S.off) return; S.off = off; drawNet(); if (!off) flush(); }

/* ---------- outbox: a contact result is kept here first, then sent, so nothing is lost if the network drops ---------- */
var sending = false;
function keepOut() { drawNet(); return DB.set('out', S.out); }
function flush() {
  if (sending || !navigator.onLine || !AUTH.session) return Promise.resolve();
  var it = S.out.filter(function (x) { return !x.err; })[0]; if (!it) return Promise.resolve();
  sending = true; it.sending = true;
  return call('log', it.arg).then(function (r) {
    S.out = S.out.filter(function (x) { return x !== it; }); if (S.last && S.last.uid === it.arg.uid) S.last.id = r.id;
    if (r.warn) toast(r.warn);
    if (it.undo) call('void', { activity: r.id }).then(function () { S.pc = {}; reload(); }).catch(fail);
    return keepOut().then(function () { sending = false; if (S.per && S.scr === 'work' && S.pid === it.arg.person && it.arg.result === 'reg') person(S.pid, true); return flush(); });
  }, function (e) {
    sending = false; it.sending = false;
    if (/^(network|unauthorized|busy|denied|waiting)$/.test(e.code)) return keepOut();
    it.err = e.message; toast('บันทึกของ ' + it.name + ' ส่งไม่สำเร็จ: ' + tr(e.message)); return keepOut().then(flush);
  });
}
setInterval(function () { if (S.out.length) flush(); }, 20000);

/* ---------- small pieces ---------- */
function toast(t, a, act) {
  t = tr(t); $('#toast').innerHTML = t ? '<div><span>' + esc(t) + '</span>' + (a ? '<button data-a="' + act + '">' + esc(a) + '</button>' : '') + '<button data-a="hush" aria-label="ปิด">×</button></div>' : '';
  clearTimeout(toast.t); toast.t = setTimeout(function () { $('#toast').innerHTML = ''; }, a ? 12000 : 5000);
}
ACT.hush = function () { toast(''); };
function fail(e) { S.busy = ''; draw(); if (e && e.message) toast(e.message); if (!e || !e.code) console.error(e); }
var MC = [['#C9A24B', '#8C6A24', '#FFF6DC', '#B3303A', 'เหรียญทอง'], ['#B9C0CC', '#6E7888', '#FFFFFF', '#5B6B85', 'เหรียญเงิน'], ['#B8763E', '#7A4A20', '#FFEBD8', '#8C3B2A', 'เหรียญทองแดง'], ['#EEF0F3', '#D3D8E0', '#FFFFFF', '#E3E7ED', 'ยังไม่มีเหรียญ']];
function medalOf(id) { var r = S.boot.medals[id]; return r ? (r[0] <= 10 ? 0 : r[0] <= 30 ? 1 : 2) : 3; }
function medal(id) {
  var r = S.boot.medals[id], m = MC[medalOf(id)];
  return '<svg class="medal" role="img" aria-label="' + m[4] + (r ? ' อันดับ ' + r[0] : '') + '" viewBox="0 0 24 28"><path d="M7 2h4l2 8H9zM13 2h4l-2 8h-4z" fill="' + m[3] + '"/><circle cx="12" cy="18" r="8.5" fill="' + m[0] + '" stroke="' + m[1] + '" stroke-width="1.5"/><path d="M12 13.4l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="' + m[2] + '"/></svg>';
}
function btn(t, a, c, x) { return '<button class="btn ' + (c || '') + '" data-a="' + esc(a) + '"' + (x || '') + '>' + esc(t) + '</button>'; }
function chip(t, on, a) { return '<button class="chip" aria-pressed="' + !!on + '" data-a="' + esc(a) + '">' + esc(t) + '</button>'; }
/* Chips that only set a form value: F[key] = value. */
function pick(key, l) { return l.map(function (x) { var v = Array.isArray(x) ? x : [x, tr(x)]; return chip(v[1], F[key] === v[0], 'set|' + key + '|' + v[0]); }).join(''); }
ACT.set = function (k, v) { F[k] = v; draw(); };
function inp(key, lab, o) { o = o || {}; return '<label class="f' + (o.c ? ' ' + o.c : '') + '">' + esc(lab) + '<input data-f="' + esc(key) + '" type="' + (o.t || 'text') + '"' + (o.m ? ' inputmode="' + o.m + '"' : '') + ' placeholder="' + esc(o.p || '') + '" value="' + esc(F[key]) + '" autocomplete="off"></label>'; }
function area(key, lab, p, rows) { return '<label class="f">' + esc(lab) + '<textarea data-f="' + key + '" rows="' + (rows || 3) + '" placeholder="' + esc(p || '') + '">' + esc(F[key]) + '</textarea></label>'; }
function campSel(val, act, all) { return '<select class="i b" aria-label="แคมเปญ" data-c="' + act + '">' + (all ? '<option value="">' + all + '</option>' : '') + S.boot.campaigns.map(function (c) { return '<option value="' + c.id + '"' + (c.id === val ? ' selected' : '') + '>' + esc(c.name) + (c.status === 'Closed' ? ' (ปิดแล้ว)' : '') + '</option>'; }).join('') + (act === 'camp' && S.boot.demo && !S.demo ? '<option value="demo">ตัวอย่าง · ' + esc(S.boot.demo) + '</option>' : '') + '</select>'; }
/* ---------- long lists: only the rows on screen exist, so 10,000 people scroll as fast as 10 ---------- */
var KEEP = {}, VL = null;
function small() { return innerWidth < 760; }
function rowH() { return small() ? 64 : 78; }
function vlist(row) { VL = { row: row, a: -1 }; return '<div class="vl" style="height:' + S.rows.length * rowH() + 'px"></div>'; }
function paint() {
  var e = $('.vl'); if (!e || !VL) return; var sc = e.parentNode, h = rowH(), top = sc.scrollTop - e.offsetTop, a = Math.max(0, Math.floor(top / h) - 8), z = Math.min(S.rows.length, a + Math.ceil((sc.clientHeight || innerHeight) / h) + 16); a -= a % 4;
  if (VL.a !== a || VL.z !== z) { VL.a = a; VL.z = z; e.innerHTML = '<div style="transform:translateY(' + a * h + 'px)">' + S.rows.slice(a, z).map(VL.row).join('') + '</div>'; }
  if (S.rows.length < S.total && z > S.rows.length - 30 && !S.busy && !S.more && sc.clientHeight) { S.more = true; if (S.scr === 'clients') search(true); else if (S.scr === 'work') list(true); }
}
/* More rows arrived: the list grows without being rebuilt, so scrolling does not stop. */
function grow() { S.more = false; var e = $('.vl'); if (!e) return; e.style.height = S.rows.length * rowH() + 'px'; VL.a = -1; paint(); var c = $('.cnt'); if (c) c.textContent = cntText(); }
function cntText() { return n(S.total) + ' ราย'; }
function toTop(k) { KEEP[k] = 0; var e = $('[data-s=' + k + ']'); if (e) e.scrollTop = 0; }
addEventListener('scroll', function (e) { if (e.target.dataset && $('.vl') && e.target === $('.vl').parentNode) paint(); }, true);
/* The phone's own back button or swipe goes from a person back to the list. */
addEventListener('popstate', function () { if (S.boot && S.open && small() && !(window.history.state && window.history.state.o)) ACT.shut(); });
function wait(t) { return '<div class="empty m" role="status">' + esc(t || 'กำลังโหลด…') + '</div>'; }
function back() { return '<button class="link bk" data-a="shut">‹ กลับไปรายชื่อ</button>'; }
ACT.shut = function () { S.open = false; if (S.one) { S.one = false; if (S.scr === 'clients') return search(); if (S.scr === 'work') return list(); } draw(); };
function tels(s) { return String(s || '').split(/[,;\/]/).map(function (x) { var d = x.replace(/[^\d+]/g, '').replace(/^\+66/, '0'); return /^66\d{8,9}$/.test(d) ? '0' + d.slice(2) : d; }).filter(function (x) { return x.length > 7; }); }
function fmt(x) { return /^0\d{9}$/.test(x) ? x.slice(0, 3) + '-' + x.slice(3, 6) + '-' + x.slice(6) : x; }
function telLinks(s) { return tels(s).map(function (x) { return '<a class="n" href="tel:' + x + '">' + esc(fmt(x)) + '</a>'; }).join(' , '); }
function lineShare(t) { try { navigator.clipboard.writeText(t).catch(function () { }); } catch (e) { } window.open('https://line.me/R/share?text=' + encodeURIComponent(t), '_blank', 'noopener'); }
function sloq(p, title) { var em = String(p.email || '').split(/[,;\s]+/)[0], both = [p.position, p.company].filter(Boolean).join(' ').slice(0, 40), e = encodeURIComponent; window.open(CFG.sloqUrl + '#new&t=' + e(title.slice(0, 80)) + '&n=&p=' + e('*' + p.name + (both ? ' – ' + both : '') + (em ? ' – ' + em : '')), '_blank', 'noopener'); }

/* ---------- frame ---------- */
var NAV = [['work', 'แคมเปญ'], ['clients', 'รายชื่อลูกค้า'], ['speak', 'วิทยากร'], ['dash', 'แดชบอร์ด'], ['perf', 'สรุปผล'], ['slips', 'ตรวจสลิป'], ['acct', 'บัญชีและสิทธิ์']], HOME = { own: 'acct', create: 'dash', msg: 'work', addp: 'clients', sync: 'clients' };
function draw() {
  if (!S.boot) return;
  var a = document.activeElement, id = a && a.dataset && (a.dataset.f || a.dataset.k), sel = null, cur = HOME[S.scr] || S.scr;
  try { sel = id && [a.selectionStart, a.selectionEnd]; } catch (e) { }
  KEEP = { cl: KEEP.cl, work: KEEP.work }; document.querySelectorAll('[data-s]').forEach(function (e) { if (e.clientHeight) KEEP[e.dataset.s] = e.scrollTop; });
  var body = VIEW[S.scr](), cnt = { work: S.due, slips: S.boot.waiting, speak: S.spk ? gaps().length : 0 };
  $('#app').innerHTML = '<nav aria-label="เมนูหลัก"><div class="brand"><img src="icons/symbol.png" alt=""><div>Marq<span>by MeBhumi</span></div></div>' +
    NAV.map(function (x) { return '<button class="it" data-a="go|' + x[0] + '"' + (cur === x[0] ? ' aria-current="page"' : '') + '><span>' + x[1] + '</span>' + (cnt[x[0]] ? '<i>' + cnt[x[0]] + '</i>' : '') + '</button>'; }).join('') +
    '<div class="sp"></div><button class="net" data-a="outbox"></button><div class="me"><b>' + esc(S.boot.me.name) + '</b><br><span style="color:#C6CDDA">' + esc(tr(S.boot.me.roleName)) + '</span></div></nav>' + (S.demo || S.boot.me.scope ? '<div class="mw">' : '') + (S.demo ? '<div class="demo"><b>ตัวอย่าง</b><span>' + (small() ? 'ข้อมูลสมมติ ลองกดได้' : 'ข้อมูลสมมติทั้งหมด แยกจากข้อมูลจริง ลองกดและบันทึกได้') + '</span><button data-a="demoOff">กลับไปข้อมูลจริง</button></div>' : '') + (S.boot.me.scope ? '<div class="demo own"><span>แสดงเฉพาะลูกค้าของ <b>' + esc(ownName(S.boot.me.scope)) + '</b> · ' + n(S.boot.people) + ' ราย</span><button data-a="scopeAll">ดูทุกคน</button></div>' : '') + '<main class="' + (S.open || body.indexOf('class="list"') < 0 ? 'open ' : '') + 'duo">' + body + '</main>' + (S.demo || S.boot.me.scope ? '</div>' : '');
  var cu = $('nav [aria-current]'), nv = $('nav'); if (cu && nv.scrollWidth > nv.clientWidth) nv.scrollLeft = cu.offsetLeft - nv.offsetLeft - (nv.clientWidth - cu.offsetWidth) / 2; /* phone: the current menu item stays in view */
  drawNet();
  document.querySelectorAll('.split').forEach(function (e) { e.dataset.s = 'split' + S.scr + S.pid + (S.sid || ''); });
  document.querySelectorAll('[data-s]').forEach(function (e) { if (KEEP[e.dataset.s]) e.scrollTop = KEEP[e.dataset.s]; }); if (VL) VL.a = -1; paint();
  document.querySelectorAll('.strip').forEach(function (e) { var c = e.querySelector('[aria-pressed=true]'); if (c) e.scrollLeft = c.offsetLeft - e.offsetLeft - (e.clientWidth - c.offsetWidth) / 2; });
  if (small() && S.open && !(window.history.state && window.history.state.o)) window.history.pushState({ o: 1 }, '');
  if (id) { var e2 = [].filter.call(document.querySelectorAll('[data-f],[data-k]'), function (e) { return (e.dataset.f || e.dataset.k) === id; })[0]; if (e2) { e2.focus({ preventScroll: true }); try { if (sel) e2.setSelectionRange(sel[0], sel[1]); } catch (e) { } } }
}
function drawNet() {
  var b = $('.net'); if (!b) return; var k = S.out.length, bad = S.out.filter(function (x) { return x.err; }).length; b.className = 'net' + (S.off ? ' off' : '');
  b.innerHTML = '<span class="dot" aria-hidden="true"></span><span><b>' + (S.off ? 'Offline' : 'Live') + '</b><small>' + (bad ? 'มี ' + bad + ' รายการต้องตรวจ' : k ? 'รอส่ง ' + k + ' รายการ' : S.off ? 'บันทึกได้ จะส่งให้เอง' : 'ข้อมูลล่าสุด') + '</small></span>';
}
ACT.go = function (s) { S.nt = false; S.lq = ''; S.scr = s; S.open = false; S.busy = ''; S.ed = false; toast(''); LOAD[s](); draw(); };
ACT.outbox = function () { S.scr = 'out'; draw(); };
VIEW.out = function () {
  return '<section class="pane" style="flex:1;max-width:760px"><h1>รายการรอส่ง</h1>' + (S.out.length ? S.out.map(function (x, i) { return '<div class="card row"><div class="x"><b>' + esc(x.name) + '</b><div class="m">' + esc(resName(x.arg.result)) + ' · ' + dt(x.arg.at) + '</div>' + (x.err ? '<div class="bad">' + esc(tr(x.err)) + '</div>' : '') + '</div>' + (x.err ? btn('ลองส่งอีกครั้ง', 'outTry|' + i) + btn('ลบทิ้ง', 'outDrop|' + i) : '') + '</div>'; }).join('') + '<div>' + btn('ส่งตอนนี้', 'outNow', 'pri') + '</div>' : '<p>ส่งครบแล้ว ไม่มีรายการค้างในเครื่องนี้</p>') + '<div class="row" style="flex-wrap:wrap">' + btn('โหลดข้อมูลใหม่จาก Marq_DB', 'fresh') + btn('ออกจากระบบ', 'signOut') + '</div></section>';
};
ACT.outNow = function () { flush().then(draw); };
ACT.outTry = function (i) { delete S.out[i].err; flush().then(draw); };
ACT.outDrop = function (i) { S.out.splice(i, 1); keepOut(); draw(); };
ACT.fresh = function () { toast('กำลังอ่านข้อมูลใหม่ทั้งหมด'); call('refresh').then(function () { S.pc = {}; S.ix = null; return boot(); }).then(function () { toast('ข้อมูลเป็นล่าสุดแล้ว'); }).catch(fail); };
ACT.signOut = function () { if (S.out.length) return toast('ยังมีรายการรอส่ง ส่งให้ครบก่อนออกจากระบบ'); call('signOut').catch(function () { }).then(DB.wipe).then(function () { location.reload(); }); };
var LOAD = { work: function () { list(); }, clients: function () { search(); }, speak: function () { spk(); }, dash: function () { dash(); }, perf: function () { perf(); }, slips: function () { slips(); }, acct: function () { acct(); } };
/* ---------- sample campaign: the whole app switches to the sample's own data and back ---------- */
function demoGo(on) { return DB.set('demo', on ? 1 : 0).then(function () { location.reload(); }); }
ACT.demoOn = function () { if (S.out.length) return toast('ยังมีรายการรอส่ง ส่งให้ครบก่อนเปิดตัวอย่าง'); demoGo(true); };
ACT.demoOff = function () { if (S.out.length) return toast('กำลังส่งรายการที่เพิ่งบันทึก รอสักครู่'); demoGo(false); };
ACT.demoMake = function () { if (S.busy === 'demo') return; S.busy = 'demo'; draw(); toast('กำลังสร้างแคมเปญตัวอย่าง ใช้เวลาประมาณ 1 นาที'); call('demoMake').then(function () { return demoGo(true); }).catch(fail); };
ACT.demoAsk = function () { S.dAsk = !S.dAsk; draw(); };
ACT.demoDrop = function () { S.busy = 'demo'; draw(); call('demoDrop').then(function () { S.out = []; return demoGo(false); }).catch(fail); };
function demoCard() {
  var b = S.boot, w = S.busy === 'demo'; if (!b.demoMay) return b.demo && !S.demo ? '<div>' + btn('ดูแคมเปญตัวอย่าง', 'demoOn') + '</div>' : '';
  return '<div class="card col"><h2 style="padding:0">แคมเปญตัวอย่าง</h2><p class="m">' + (b.demo ? esc(b.demo) + ' · ข้อมูลสมมติ อยู่คนละไฟล์กับ Marq_DB ลบทั้งชุดได้ในครั้งเดียว' : 'สร้างข้อมูลสมมติครบทุกหน้า แยกจากข้อมูลจริง') + '</p><div class="row" style="flex-wrap:wrap">' +
    (w ? btn('รอสักครู่…', 'hush', '', ' disabled') : !b.demo ? btn('สร้างแคมเปญตัวอย่าง', 'demoMake', 'pri') : S.dAsk ? btn('ยืนยันลบตัวอย่างทั้งชุด', 'demoDrop', 'pri') + btn('ไม่ลบ', 'demoAsk') : (S.demo ? '' : btn('เปิดดูตัวอย่าง', 'demoOn', 'pri')) + btn('ลบตัวอย่าง', 'demoAsk')) + '</div></div>';
}
function reload() { if (LOAD[S.scr]) LOAD[S.scr](); }
function upCamp(c) { S.boot.campaigns = S.boot.campaigns.map(function (x) { return x.id === c.id ? c : x; }); }
function setCid(id) { S.cid = id; DB.set('cid', id); }

/* ---------- campaign page: pick a campaign, work its list ---------- */
var ST = [['q', 'คิววันนี้'], ['', 'ทั้งหมด'], ['new', 'ยังไม่ติดต่อ'], ['due', 'ติดตาม'], ['int', 'สนใจ'], ['reg', 'ลงทะเบียน']], seq = 0;
function list(more) {
  if (!S.cid) { S.busy = ''; return draw(); }
  var t = ++seq, key = 'list:' + S.boot.me.scope + S.cid + S.tier + S.st, cid = S.cid; if (!more) { S.busy = 'list'; S.rows = []; S.more = false; toTop('work'); draw(); }
  var q = S.st === 'q' ? call('today', { id: cid, per: S.nq || 20 }).then(function (r) { S.due = r.due.length; r.due.forEach(function (x) { x.due = 1; }); var l = r.due.concat(r.nw).filter(function (x) { return !S.tier || x.tier === S.tier; }); return { rows: l, total: l.length }; })
    : call('list', { id: cid, tier: S.tier, state: S.st, offset: more ? S.rows.length : 0, limit: 100 });
  return q.then(function (r) { if (t !== seq) return; S.busy = ''; S.rows = more ? S.rows.concat(r.rows) : r.rows; S.total = r.total; if (more) return grow(); DB.set(key, { rows: r.rows, total: r.total }); first(); if (!more) ahead(); },
    function (e) { if (t !== seq || !S.boot) return; if (more) { setTimeout(function () { S.more = false; }, 4000); return fail(e); } return DB.get(key).then(function (c) { S.busy = ''; if (c) { S.rows = c.rows; S.total = c.total; first(); } else fail(e); }); });
}
/* The next few people are fetched ahead, so saving moves on at once and a short loss of network does not stop the work. */
function ahead() {
  if (S.scr !== 'work' || S.off) return; var i = S.rows.findIndex(function (r) { return r.id === S.pid; }), cid = S.cid, r = S.rows.slice(i + 1, i + 4).filter(function (x) { return !S.pc[cid + x.id]; })[0];
  if (r && !ahead.on) { ahead.on = true; call('person', { id: r.id, campaign: cid }).then(function (p) { S.pc[cid + r.id] = p; DB.set('p:' + cid + r.id, p); ahead.on = false; ahead(); }, function () { ahead.on = false; }); }
}
function first() {
  if (S.scr === 'work' && S.st === 'q') { var o = {}; S.out.forEach(function (x) { if (x.arg.campaign === S.cid) o[x.arg.person] = 1; }); S.rows = S.rows.filter(function (r) { return !o[r.id]; }); } /* a result still on its way to the server is not asked for again */
  if (!by(S.rows, S.pid) && !(S.open && S.pid)) { S.per = null; S.pid = ''; if (S.rows[0] && innerWidth > 759) return person(S.rows[0].id); }
  draw();
}
function person(id, quiet) {
  var cid = S.scr === 'clients' ? '' : S.cid, k = cid + id; S.pid = id;
  if (!quiet) { S.per = S.pc[k] || null; S.tel = false; S.slip = false; F.res = ''; F.ch = 'Call'; F.next = ''; F.note = ''; F.why = ''; }
  draw();
  return call('person', { id: id, campaign: cid }).then(function (r) { S.pc[k] = r; DB.set('p:' + k, r); ixSet(r.person); if (S.pid !== id) return; S.per = r; draw(); ahead(); },
    function (e) { return DB.get('p:' + k).then(function (c) { if (S.pid !== id) return; S.per = c || S.per || { err: e.message }; draw(); }); });
}
ACT.person = function (id) { S.open = true; person(id); };
ACT.tier = function (t) { S.tier = S.tier === t ? '' : t; list(); };
ACT.st = function (t) { S.st = t; list(); };
ACT.nq = function (v) { S.nq = +v; DB.set('nq', S.nq); list(); };
ACT.camp = function (id) { if (id === 'demo') { draw(); return ACT.demoOn(); } setCid(id); S.pid = ''; S.per = null; S.open = false; list(); };
var STN = { 'New': 'ยังไม่ติดต่อ', '': 'ยังไม่ติดต่อ', 'Contacted': 'ติดต่อแล้ว', 'To verify': 'ข้อมูลต้องตรวจ', 'Verified': 'ข้อมูลตรวจแล้ว', 'Do not contact': 'ห้ามติดต่อ' };
function prow(r, sub, st) { var t = r.tier === undefined ? r.priority : r.tier; return '<button class="pr" style="height:' + rowH() + 'px" data-a="person|' + r.id + '" aria-pressed="' + (S.pid === r.id) + '"><span class="tier ' + esc(t) + '">' + esc(t || '–') + '</span><span class="x"><span class="nm">' + medal(r.id) + '<span>' + esc(r.name) + '</span></span><span class="m">' + esc(sub) + '</span></span>' + (st === undefined ? '' : '<span class="sta' + (st === 'Do not contact' ? ' bad' : st && st !== 'New' ? ' on' : '') + '">' + esc(STN[st] || st) + '</span>') + '</button>'; }
function noCamp() { return '<div class="empty"><h1>ยังไม่มีแคมเปญ</h1><p>เปิดแคมเปญแรกโดยพิมพ์เป้าหมายของงาน ระบบจะคัดรายชื่อ A B C จากลูกค้า ' + n((S.boot.all || S.boot.people)) + ' รายให้</p>' + btn('+ เปิดแคมเปญใหม่', 'newCamp', 'gold') + (S.boot.demo && !S.demo ? '<p class="m" style="padding-top:12px">หรือดูหน้าจอที่มีข้อมูลครบก่อน</p>' + btn('ดูตัวอย่าง: ' + S.boot.demo, 'demoOn') : '') + '</div>'; }
VIEW.work = function () {
  if (!S.boot.campaigns.length) return noCamp();
  var abc = ['A', 'B', 'C'].map(function (t) { return chip('กลุ่ม ' + t, S.tier === t, 'tier|' + t); }).join(''), sts = ST.map(function (x) { return chip(x[1], S.st === x[0], 'st|' + x[0]); }).join(''), msg = btn('ส่งข้อความเป็นกลุ่ม', 'msg'),
    nq = S.st === 'q' ? '<label class="row m nq"><span class="x">รายใหม่ต่อวัน</span><select class="i" style="width:110px" data-c="nq">' + [5, 10, 15, 20, 30].map(function (k) { return '<option' + (k === (S.nq || 20) ? ' selected' : '') + ' value="' + k + '">' + k + ' คน</option>'; }).join('') + '</select></label>' : '', cnt = S.busy === 'list' ? '' : '<div class="m cnt">' + cntText() + '</div>';
  return '<section class="list" aria-label="รายชื่อ"><div class="hd"><h1>แคมเปญ</h1>' + campSel(S.cid, 'camp') + (small() ? (nq ? '<div class="row">' + cnt + '<div class="x">' + nq + '</div></div>' : cnt) : '<div class="g3">' + abc + '</div><div class="g3 st">' + sts + '</div>' + nq + msg + cnt) + '</div><div class="sc" data-s="work">' +
    (S.busy === 'list' ? wait('กำลังเปิดรายชื่อ…') : S.rows.length ? vlist(function (r) { return prow(r, (r.spk ? 'วิทยากรของงานนี้ · ' : '') + (r.reg ? 'ลงทะเบียนแล้ว' : r.last ? tr(r.last) + (r.nx ? ' · ติดตาม ' + dt(r.nx) : '') : tr(r.reason) || r.company)); })
      : '<p class="cs m">' + (S.st === 'q' ? 'คิววันนี้หมดแล้ว เลือก “ยังไม่ติดต่อ” เพื่อทำต่อ' : 'ไม่มีรายชื่อในกลุ่มนี้') + '</p>') + '</div>' + (small() ? '<div class="dock"><div class="strip">' + sts + '</div><div class="row">' + abc + btn('ส่งข้อความ', 'msg', 'x') + '</div></div>' : '') + '</section><div class="split mid">' + detail() + (S.per && !S.per.err && S.per.target ? logPane() : '') + bar() + '</div>';
};
/* Phone: the actions stay at the bottom, under the thumb. */
function bar() {
  if (!small() || !S.per || S.per.err) return ''; var p = S.per.person, no = p.status === 'Do not contact', t = tels(p.mobile)[0], log = S.scr === 'work' && S.per.target && !no;
  return '<div class="tbar"><button class="btn" data-a="shut" aria-label="กลับไปรายชื่อ">‹</button>' + (no ? '<span class="x bad b">ห้ามติดต่อ</span>' : btn('โทร', 'call', 'pri', t ? '' : ' disabled') + btn('LINE', 'line') + btn('นัด', 'sloq') + (log ? btn('บันทึกผล', 'toLog', 'gold') : S.scr === 'clients' ? btn('ทำต่อ', 'toLog') : '')) + '</div>';
}
ACT.toLog = function () { var e = $('.split .side'); if (e) e.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
function acts(p) {
  if (p.status === 'Do not contact') return '<div class="box red"><b>ลูกค้าขอไม่ให้ติดต่อ</b><br>ระบบซ่อนช่องทางติดต่อและไม่รับบันทึกใหม่</div>';
  var t = tels(p.mobile)[0] || '', any = t || p.email || p.line_id;
  return '<div class="col" style="gap:8px">' + (small() ? '' : '<div class="g3">' + btn('โทร', 'call', 'pri', t ? '' : ' disabled') + btn('LINE', 'line') + btn('นัดผ่าน SLOQ', 'sloq') + '</div>') + (!any ? '<div class="m">ยังไม่มีช่องทางติดต่อในฐานข้อมูล</div>' : S.tel ? '<div class="b">' + telLinks(p.mobile) + (p.email ? '<div style="overflow-wrap:anywhere">' + esc(p.email) + '</div>' : '') + (p.line_id ? '<div>LINE: ' + esc(p.line_id) + '</div>' : '') + '</div>' : '<button class="link" data-a="reveal">' + (t ? '••• ••• ' + t.slice(-4) : 'มีอีเมลหรือ LINE') + ' · แตะเพื่อดูช่องทางติดต่อ</button>') + '</div>';
}
function detail() {
  var r = S.per; if (!S.pid) return '<section class="pane mid">' + back() + '<p class="m">เลือกรายชื่อเพื่อดูรายละเอียด</p></section>';
  if (!r) return '<section class="pane mid">' + back() + wait('กำลังเปิดข้อมูลลูกค้า…') + '</section>';
  if (r.err) return '<section class="pane mid">' + back() + '<div class="box red">' + esc(tr(r.err)) + '</div></section>';
  var p = r.person, t = r.target, md = S.boot.medals[p.person_id], work = S.scr === 'work', here = work && S.cid;
  return '<section class="pane mid" aria-label="รายละเอียดลูกค้า" data-s="det' + S.pid + '">' + back() + '<div><h1 class="md">' + medal(p.person_id) + '<span>' + esc(p.name) + '</span></h1><div class="m">' + esc([p.position, p.company].filter(Boolean).join(' · ')) + '</div>' + (md ? '<div class="b">' + MC[medalOf(p.person_id)][4] + ' อันดับ ' + md[0] + ' · มา ' + md[1] + ' งาน</div>' : '') + '</div>' + acts(p) +
    (t && t.spk ? '<div class="box cream b">ตอบรับเป็นวิทยากรของงานนี้แล้ว ไม่ต้องขายที่นั่ง</div>' : '') +
    (t ? '<div class="box cream">' + (t.tier ? '<b>กลุ่ม ' + esc(t.tier) + '</b> · ' : '') + esc(tr(t.reason)) + (r.opener ? '<p style="padding-top:6px">“' + esc(r.opener) + '”</p>' : '') + '</div>' : work ? '<div class="box">คนนี้ยังไม่อยู่ในแคมเปญนี้<div style="padding-top:8px">' + btn('เพิ่มเข้าแคมเปญนี้', 'addTo|' + S.cid, 'pri') + '</div></div>' : '') + (work && r.payment ? payBox(r.payment) : '') +
    (!work ? '<div><h2>แคมเปญของคนนี้</h2>' + (r.camps.map(function (c) { return '<div class="li row"><span class="x"><b>' + esc(c.name) + '</b><span class="m" style="display:block">กลุ่ม ' + esc(c.tier || '–') + ' · ' + esc(c.reg ? 'ลงทะเบียนแล้ว' : tr(c.last) || 'ยังไม่ติดต่อ') + '</span></span>' + (c.status !== 'Closed' ? btn('ไปติดต่อ', 'workOn|' + c.id) : '<span class="m">ปิดแล้ว</span>') + '</div>'; }).join('') || '<p class="m">ยังไม่อยู่ในแคมเปญใด</p>') + '</div>' : '') +
    '<div><h2>ประวัติการติดต่อ</h2>' + (r.activities.map(function (a) { return '<div class="li"><b>' + esc(tr(a.summary)) + '</b><div class="m">' + dt(a.at) + (a.campaignName && a.campaign !== here ? ' · ' + esc(a.campaignName) : '') + (a.next_action_date ? ' · ติดตาม ' + dt(a.next_action_date) : '') + '</div></div>'; }).join('') || '<p class="m">ยังไม่เคยบันทึก</p>') + '</div>' +
    '<div><h2>งานที่เคยลงทะเบียน ' + r.attendances.length + ' งาน</h2>' + r.attendances.map(function (a) { return '<div class="li">' + esc(a.event) + (a.date ? ' <span class="m">' + dt(a.date) + '</span>' : '') + '</div>'; }).join('') + '</div>' + facts(p, r) + (p.notes ? '<div><h2>หมายเหตุ</h2><p>' + esc(p.notes) + '</p></div>' : '') + '</section>';
}
function facts(p, r) {
  var l = [['เกรดและคะแนน', [p.priority, p.total_score].filter(function (x) { return x !== '' && x != null; }).join(' · ')], ['กลุ่มลูกค้า', tr(S.boot.segs && S.boot.segs[p.segment]) || p.segment], ['รุ่น RE162', p.re162_batches || p.last_re162_batch], ['สถานะ', STN[p.status || ''] || p.status], ['ยืนยันข้อมูลล่าสุด', dt(p.last_verified_at)], ['รหัส', p.person_id]].filter(function (x) { return x[1]; });
  return '<div><h2>ข้อมูลลูกค้า</h2>' + (S.boot.owners ? '<div class="li row"><span class="m x">ผู้รับผิดชอบ</span>' + (/^(owner|full)$/.test(S.boot.me.role) ? '<select class="i" style="width:auto" aria-label="ผู้รับผิดชอบ" data-c="own1">' + S.boot.owners.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (p.owner || '-') ? ' selected' : '') + '>' + esc(tr(o[1])) + '</option>'; }).join('') + '</select>' : '<span>' + esc(ownName(p.owner)) + '</span>') + '</div>' : '') + l.map(function (x) { return '<div class="li row"><span class="m x">' + x[0] + '</span><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>' +
    ((r.colleagues || []).length ? '<div><h2>คนอื่นในบริษัทเดียวกัน</h2>' + r.colleagues.map(function (c) { return '<button class="pr" style="padding-left:0;padding-right:0;min-height:56px" data-a="cust|' + esc(c.id) + '|' + esc(c.name) + '"><span class="x"><span class="nm">' + medal(c.id) + '<span>' + esc(c.name) + '</span></span><span class="m">' + esc(c.position) + '</span></span></button>'; }).join('') + '</div>' : '');
}
ACT.own1 = function (o) {
  var id = S.pid, s = {}; s[o] = [id]; call('owners', { set: s }).then(function (r) { S.ix = null; S.oa = null; S.pc = {}; if (r.owners) S.boot.owners = r.owners; toast('เปลี่ยนผู้รับผิดชอบเป็น ' + ownName(o) + ' แล้ว'); if (S.pid === id) person(id, true); if (S.boot.me.scope && S.boot.me.scope !== o) boot(); }).catch(fail);
};
/* Opens one customer's own page, from a colleague, a speaker or a Stratcom case. */
function cust(id, nm) {
  S.scr = 'clients'; S.cq = ''; S.cp = ''; S.cs = ''; S.open = true; S.busy = ''; S.nt = false; seq++; S.per = null; var i = -1;
  if (S.ix) { S.rows = local(); S.total = S.rows.length; i = S.rows.findIndex(function (r) { return r.id === id; }); }
  if (i < 0) { S.one = true; S.rows = [{ id: id, name: nm || id, priority: '' }]; S.total = 1; } else { S.one = false; KEEP.cl = Math.max(0, i - 2) * rowH(); var e = $('[data-s=cl]'); if (e) e.scrollTop = KEEP.cl; }
  person(id).then(function () { if (S.pid === id && S.per && S.per.person && S.rows.length === 1) { S.rows[0].name = S.per.person.name; S.rows[0].priority = S.per.person.priority; draw(); } });
}
ACT.cust = function (id, nm) { cust(id, nm); };
/* An activity outside any campaign. */
function noteBox() {
  if (S.per.person.status === 'Do not contact') return ''; if (!S.nt) return btn('บันทึกกิจกรรมทั่วไป', 'ntOn');
  return '<h2>บันทึกกิจกรรมทั่วไป</h2><p class="m">ไม่ผูกกับแคมเปญ และไม่นับในยอดแคมเปญ</p><div class="g2">' + pick('nty', [['Call', 'โทร'], ['LINE', 'LINE'], ['Email', 'อีเมล'], ['Meeting', 'นัดคุย']]) + '</div>' + area('nts', 'สรุป', 'คุยเรื่องอะไร ได้ข้อสรุปอะไร') + inp('ntd', 'สิ่งที่ต้องทำต่อ') + inp('ntn', 'วันที่ต้องทำ', { t: 'date' }) + '<div class="row">' + btn(S.busy === 'nt' ? 'กำลังบันทึก…' : 'บันทึก', 'ntSave', 'pri', S.busy === 'nt' ? ' disabled' : '') + btn('ยกเลิก', 'ntOff') + '</div>';
}
ACT.ntOn = function () { S.nt = true; S.ntu = uid(); F.nty = 'Call'; F.nts = F.ntd = F.ntn = ''; draw(); };
ACT.ntOff = function () { S.nt = false; draw(); };
ACT.ntSave = function () { if (!F.nts.trim()) return toast('ใส่สรุปก่อน'); var id = S.pid; S.busy = 'nt'; draw(); call('note', { uid: S.ntu, person: id, type: F.nty, summary: F.nts, todo: F.ntd, next: F.ntn }).then(function () { S.busy = ''; S.nt = false; S.pc = {}; toast('บันทึกกิจกรรมแล้ว'); if (S.pid === id) person(id, true); }).catch(fail); };
function resName(k) { return tr((S.boot.results.filter(function (x) { return x[0] === k; })[0] || ['', k])[1]); }
function logPane() {
  var p = S.per.person; if (p.status === 'Do not contact') return ''; var d = today(), nx = [[plus(d, 1), 'พรุ่งนี้'], [plus(d, 3), '3 วัน'], [plus(d, 7), '7 วัน']], ask = F.res && !/^(no|bad|dnc)$/.test(F.res);
  return '<section class="pane side" aria-label="บันทึกผล" data-s="log"><h2>ผลการติดต่อ</h2><div class="g2">' + S.boot.results.map(function (x) { return chip(tr(x[1]), F.res === x[0], 'res|' + x[0]); }).join('') + '</div><h2>ช่องทางที่ใช้</h2><div class="g2">' + pick('ch', [['Call', 'โทร'], ['LINE', 'LINE'], ['Email', 'อีเมล'], ['Meeting', 'นัดคุย']]) + '</div>' +
    (F.res === 'reg' ? '<h2>ตัดสินใจเพราะช่องทางไหน</h2><div class="g2">' + pick('why', S.boot.channels) + '</div>' : F.res === 'no' ? '<h2>เหตุผล</h2><div class="g2">' + pick('why', /*keep*/['ราคา', 'วันไม่ตรง', 'หัวข้อไม่ตรง', 'อื่น ๆ']/*end*/) + '</div>' : '') +
    (ask ? '<h2>ติดตามอีกครั้ง</h2><div class="g2">' + pick('next', nx.concat([['', 'ไม่ต้อง']])) + '</div>' + inp('next', 'หรือเลือกวัน', { t: 'date' }) : '') + area('note', 'โน้ต', 'สิ่งที่ควรรู้ก่อนคุยครั้งหน้า') + btn(F.res ? 'บันทึกแล้วไปรายถัดไป' : 'แตะผลการติดต่อก่อน', 'save', 'pri big', F.res ? '' : ' disabled') + (F.res === 'dnc' ? '<p class="bad">มีผลกับทุกแคมเปญ และซ่อนช่องทางติดต่อของคนนี้</p>' : '') + '</section>';
}
ACT.res = function (k) { var d = today(); F.res = k; F.why = ''; F.next = k === 'na' ? plus(d, 1) : /^(int|info|sent)$/.test(k) || (k === 'reg' && camp(S.cid).fee > 0) ? plus(d, 3) : ''; if (k === 'sent' && F.ch === 'Call') F.ch = 'LINE'; draw(); };
function queue(o, name) { var a = Object.assign({ uid: uid(), at: now(), campaign: S.cid, channel: 'Call' }, o); S.out.push({ name: name, arg: a }); S.last = { uid: a.uid, person: a.person }; Object.keys(S.pc).forEach(function (k) { if (k.slice(-a.person.length) === a.person) delete S.pc[k]; }); keepOut(); flush(); }
ACT.save = function () {
  if (!F.res || !S.per) return; if (F.next && F.next < today()) return toast('วันติดตามผ่านไปแล้ว');
  var id = S.pid, nm = S.per.person.name, r = F.res, i = S.rows.findIndex(function (x) { return x.id === id; }), row = S.rows[i], nxt = i < 0 ? S.rows[0] : S.rows[i + 1] || S.rows[i - 1];
  queue({ person: id, result: r, channel: F.ch, why: F.why, next: F.next, note: F.note }, nm);
  if (row) { row.last = (S.boot.results.filter(function (x) { return x[0] === r; })[0] || ['', r])[1]; row.nx = F.next; row.reg = r === 'reg' || (row.reg && r !== 'no' && r !== 'dnc'); if (row.due && S.due) { S.due--; row.due = 0; } if (S.st === 'q') S.rows.splice(i, 1); }
  toast('บันทึก ' + nm + ' แล้ว' + (S.off ? ' จะส่งเมื่อมีเน็ต' : ''), 'เลิกทำ', 'undo');
  if (r === 'reg' && camp(S.cid).fee > 0) { F.res = ''; F.note = ''; return draw(); } /* stay: the slip comes next */
  if (nxt) person(nxt.id); else { S.pid = ''; S.per = null; S.open = false; draw(); }
};
ACT.undo = function () {
  var l = S.last; if (!l) return; toast(''); S.last = null; var it = S.out.filter(function (x) { return x.arg.uid === l.uid; })[0], redo = function () { toast('เลิกทำแล้ว'); reload(); if (S.scr === 'work') person(l.person); };
  if (it && !it.sending) { S.out = S.out.filter(function (x) { return x !== it; }); keepOut(); redo(); }
  else if (it) { it.undo = true; toast('เลิกทำแล้ว'); }
  else call('void', { activity: l.id }).then(function (r) { S.pc = {}; redo(); if (r.warn) toast(r.warn); }).catch(fail);
};
ACT.reveal = function () { S.tel = true; draw(); call('reveal', { id: S.pid }).catch(function () { }); };
ACT.call = function () { var t = tels(S.per.person.mobile)[0]; F.ch = 'Call'; ACT.reveal(); location.href = 'tel:' + t; };
ACT.line = function () { F.ch = 'LINE'; draw(); lineShare(S.scr === 'work' ? S.per.opener || '' : ''); };
ACT.sloq = function () { F.ch = 'Meeting'; draw(); sloq(S.per.person, 'MeBhumi Advisory × ' + (S.per.person.company || S.per.person.name)); toast(S.scr === 'work' ? 'สร้างนัดใน SLOQ แล้วกลับมาบันทึกผลที่นี่' : 'เปิด SLOQ พร้อมชื่อลูกค้าแล้ว'); };
/* Open one person inside a campaign, whichever list we came from. */
function workOn(cid, id, name) { setCid(cid); S.scr = 'work'; S.st = ''; S.tier = ''; S.open = true; S.busy = ''; seq++; S.one = true; S.rows = [{ id: id, name: name, reason: '', tier: '' }]; S.total = 1; S.per = null; return person(id); }
ACT.workOn = function (c) { workOn(c, S.pid, S.per.person.name); };
ACT.addTo = function (c) { var id = S.pid, nm = S.per.person.name; call('add', { id: c, person: id }).then(function () { S.pc = {}; toast('เพิ่มเข้าแคมเปญแล้ว'); workOn(c, id, nm); }).catch(fail); };

/* ---------- slips: one slip belongs to one person in one campaign ---------- */
function money(p) { return p.amount ? n(p.amount) + ' บาท' : 'ยังไม่ใส่ยอด'; }
function payBox(p) {
  if (p.status === 'n/a') return '<div class="box"><b>ลงทะเบียนแล้ว</b> งานนี้ไม่มีค่าใช้จ่าย</div>';
  if (p.status === 'paid') return '<div class="box"><b class="ok">ชำระแล้ว</b> ' + money(p) + ' · ยืนยัน ' + dt(p.confirmed) + '</div>';
  return '<div class="box col"><div><b>' + esc(tr(p.label)) + '</b> · ' + money(p) + '</div>' + (p.status === 'refunded' ? '' : S.slip ? '<div class="g2">' + inp('amt', 'ยอดโอน (บาท)', { m: 'decimal' }) + inp('pd', 'วันที่โอน', { t: 'date' }) + '</div>' + inp('ref', 'เลขอ้างอิงในสลิป') + '<label class="btn">' + (S.slipF ? 'เลือกแล้ว: ' + esc(S.slipF.name) : 'เลือกรูปสลิปหรือ PDF') + '<input type="file" accept="image/*,application/pdf" data-c="slipF" hidden></label><div class="row">' + btn(S.busy === 'slip' ? 'กำลังส่ง…' : 'ส่งไปหน้าตรวจสลิป', 'slipSend', 'pri', S.busy === 'slip' ? ' disabled' : '') + btn('ยกเลิก', 'slipOff') + '</div>' : '<div>' + btn(p.slip ? 'แนบสลิปเพิ่ม' : 'แนบสลิป', 'slipOn', 'pri') + '</div>') + '</div>';
}
ACT.slipOn = function () { var p = S.per.payment; S.slip = true; S.slipF = null; F.amt = p.amount || ''; F.pd = p.date || today(); F.ref = p.ref || ''; draw(); };
ACT.slipOff = function () { S.slip = false; draw(); };
ACT.slipF = function (v, el) { S.slipF = el.files[0]; draw(); };
function file64(f, max) {
  return new Promise(function (res, rej) {
    if (!f) return rej({ code: 'x', message: 'เลือกไฟล์ก่อน' });
    var rd = function (b) { var r = new FileReader(); r.onload = function () { res(r.result.split(',')[1]); }; r.onerror = function () { rej({ code: 'x', message: 'อ่านไฟล์ไม่ได้' }); }; r.readAsDataURL(b); };
    if (!/^image\//.test(f.type)) return f.size > 8e6 ? rej({ code: 'x', message: 'ไฟล์ใหญ่เกิน 8 MB' }) : rd(f);
    var i = new Image(), u = URL.createObjectURL(f); i.onerror = function () { rd(f); };
    i.onload = function () { var k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { rd(b || f); }, 'image/jpeg', 0.85); };
    i.src = u;
  });
}
ACT.slipSend = function () {
  var id = S.pid, cid = S.cid; file64(S.slipF, 2000).then(function (d) { S.busy = 'slip'; draw(); return call('pay', { campaign: cid, person: id, status: 'slip_uploaded', amount: num(F.amt), date: F.pd, ref: F.ref, slip: { data: d }, uid: uid() }); })
    .then(function () { S.busy = ''; S.slip = false; S.boot.waiting++; S.sid = ''; S.sf = 'slip_uploaded'; toast('ส่งไปหน้าตรวจสลิปแล้ว', 'ไปตรวจ', 'go|slips'); if (S.pid === id) person(id, true); }).catch(fail);
};
S.sf = 'slip_uploaded'; S.slc = '';
function slips() { S.sl = null; S.sid = ''; draw(); call('slips', { id: S.slc }).then(function (r) { S.sl = r.rows; if (!S.slc) S.boot.waiting = r.rows.filter(function (x) { return x.status === 'slip_uploaded'; }).length; draw(); }).catch(function (e) { S.sl = []; fail(e); }); }
VIEW.slips = function () {
  if (!S.sl) return wait('กำลังเปิดรายการเงิน…');
  var q = (S.lq || '').toLowerCase().replace(/,/g, '').trim(), l = S.sl.filter(function (x) { return q ? [x.name, x.person, x.ref, x.amount, x.campaignName].join(' ').toLowerCase().indexOf(q) > -1 : x.status === S.sf; }), c = by(l, S.sid) || l[0], cnt = function (k) { return S.sl.filter(function (x) { return x.status === k; }).length; };
  if (c && c.id !== S.sid) { S.sid = c.id; fillPay(c); }
  return '<section class="list"><div class="hd"><h1>ตรวจสลิป</h1>' + campSel(S.slc, 'slc', 'ทุกแคมเปญ') + '<input class="i" type="search" data-k="lq" aria-label="ค้นหาการชำระเงิน" placeholder="ชื่อ เลขอ้างอิง หรือยอดเงิน" value="' + esc(S.lq) + '"><div class="g2">' + [['slip_uploaded', 'รอตรวจ'], ['awaiting_slip', 'รอสลิป'], ['paid', 'ชำระแล้ว'], ['refunded', 'คืนเงิน']].map(function (x) { return chip(x[1] + ' ' + cnt(x[0]), !q && S.sf === x[0], 'sf|' + x[0]); }).join('') + '</div></div><div class="sc" data-s="sl">' + (l.map(function (x) { return '<button class="pr" data-a="slip|' + x.id + '" aria-pressed="' + (c === x) + '"><span class="x"><b>' + esc(x.name) + '</b><span class="m" style="display:block">' + esc(x.campaignName) + '</span><span class="m" style="display:block">' + money(x) + (x.date ? ' · โอน ' + dt(x.date) : '') + '</span></span></button>'; }).join('') || '<p class="cs m">' + (q ? 'ไม่พบรายการที่ตรงกัน' : 'ไม่มีรายการในช่องนี้') + '</p>') + '</div></section>' +
    '<section class="pane mid"><div class="col" style="max-width:680px">' + back() + (c ? slipCard(c) : '<p class="m">ไม่มีรายการให้ตรวจ</p>') + '</div></section>';
};
function fillPay(c) { F.amt = c.amount || ''; F.pd = c.date || ''; F.ref = c.ref || ''; }
function cmp(c) { var a = Number(num(F.amt)) || 0, d = a - (c.fee || 0), bad = c.fee && a && d; return '<div id="cmp" class="box ' + (bad ? 'red' : '') + '">' + (!c.fee ? 'งานนี้ยังไม่ได้ใส่ราคา' : !a ? 'ราคางาน ' + n(c.fee) + ' บาท' : !d ? 'ยอดตรงกับราคางาน ' + n(c.fee) + ' บาท' : '<b>ยอด' + (d < 0 ? 'ขาด ' : 'เกิน ') + n(Math.abs(d)) + ' บาท</b> จากราคางาน ' + n(c.fee) + ' บาท') + '</div>'; }
function slipCard(c) {
  var end = c.status === 'paid' || c.status === 'refunded';
  return '<div><h1>' + esc(c.name) + '</h1><div class="m">' + esc(c.campaignName) + ' · ลงทะเบียน ' + dt(c.reg) + '</div></div>' + (c.url ? '<a class="btn" href="' + esc(c.url) + '" target="_blank" rel="noopener">เปิดสลิปใน Google Drive</a>' : '<div class="box cream">ยังไม่มีสลิป แนบได้จากหน้าลูกค้าในแคมเปญ</div>') +
    '<div class="g2">' + inp('amt', 'ยอดโอน (บาท)', { m: 'decimal' }) + inp('pd', 'วันที่โอน', { t: 'date' }) + '</div>' + inp('ref', 'เลขอ้างอิง') + cmp(c) +
    '<div class="row" style="flex-wrap:wrap">' + (c.status === 'paid' ? btn('คืนเงินแล้ว', 'payTo|refunded') : c.status === 'refunded' ? '' : btn('ยืนยันว่าเงินเข้าแล้ว', 'payTo|paid', 'pri big') + (c.status === 'slip_uploaded' ? btn('ส่งกลับไปตามลูกค้า', 'payTo|awaiting_slip', 'big') : '')) + btn('ไปหน้าลูกค้า', 'payPerson', end ? '' : 'big') + '</div>' + (!end ? '<p class="m">ตรวจในบัญชีธนาคารว่าเงินเข้าจริงก่อนกดยืนยัน</p>' : c.confirmed ? '<p class="m">ยืนยันเมื่อ ' + dt(c.confirmed) + '</p>' : '');
}
ACT.slip = function (id) { S.sid = id; S.open = true; fillPay(by(S.sl, id)); draw(); };
ACT.sf = function (k) { S.sf = k; S.lq = ''; S.sid = ''; draw(); };
ACT.slc = function (v) { S.slc = v; slips(); };
ACT.payTo = function (st) { call('pay', { id: S.sid, status: st, amount: num(F.amt), date: F.pd, ref: F.ref, uid: uid() }).then(function () { toast(st === 'paid' ? 'ยืนยันรับเงินแล้ว' : st === 'refunded' ? 'บันทึกคืนเงินแล้ว' : 'ส่งกลับแล้ว อยู่ในช่องรอสลิป'); S.pc = {}; S.open = false; slips(); }).catch(fail); };
ACT.payPerson = function () { var c = by(S.sl, S.sid); workOn(c.campaign, c.person, c.name); };

/* ---------- customers ---------- */
/* The whole list (names, companies, grades; no contact details) is read once and kept in memory only, so search and filters answer at once.
   Until it arrives, and for a phone number or email, the server searches instead. */
function loadIx() {
  if (S.ixBusy || (S.ix && Date.now() - S.ix.t < 6e5)) return; S.ixBusy = true; var d = !!S.demo;
  call('names').then(function (r) {
    S.ixBusy = false; if (d !== !!S.demo) return; var had = S.ix, l = r.rows.map(function (x) { var o = { id: x[0], name: x[1], position: x[2], company: r.co[x[3]], priority: x[4], status: x[5], ct: x[6], own: x[7] }; o.h = (o.name + ' ' + o.company + ' ' + o.position + ' ' + o.id).toLowerCase(); return o; });
    S.ix = { t: Date.now(), l: l, by: {} }; l.forEach(function (o) { S.ix.by[o.id] = o; }); if (S.scr === 'clients' && !S.one && !had) search(false, true);
  }, function () { S.ixBusy = false; });
}
function ixSet(p) { var o = S.ix && S.ix.by[p.person_id]; if (o) { o.status = p.status || ''; } }
function remote() { var q = (S.cq || '').trim(); return /@/.test(q) || (/^[\d\s()+.-]+$/.test(q) && q.replace(/\D/g, '').length > 3); }
function local() {
  var w = (S.cq || '').toLowerCase().split(/\s+/).filter(Boolean), l = S.ix.l.filter(function (o) { return (!S.cp || o.priority === S.cp) && (!S.cs || (S.cs === 'tel' ? o.ct & 1 && o.status !== 'Do not contact' : (o.status || 'New') === S.cs)) && w.every(function (x) { return o.h.indexOf(x) > -1; }); });
  if (S.cn === 'name') { if (!S.ix.nm) { S.ix.nm = 1; var c = new Intl.Collator('th'); S.ix.l.slice().sort(function (a, b) { return c.compare(a.name, b.name); }).forEach(function (o, i) { o.o = i; }); } l.sort(function (a, b) { return a.o - b.o; }); }
  /* The list comes from the server with the most events first, so people without a medal keep that order after the 50 medals. */
  else if (S.cn !== 'freq') { var M = S.boot.medals, md = [], no = []; l.forEach(function (o) { (M[o.id] ? md : no).push(o); }); l = md.sort(function (a, b) { return M[a.id][0] - M[b.id][0]; }).concat(no); }
  return l;
}
function search(more, same) {
  loadIx(); var t = ++seq, r = S.ix && !remote() && !more; if (!more && !same) toTop('cl');
  if (r) { S.busy = ''; S.more = false; S.one = false; S.rows = local(); S.total = S.rows.length; return first(); }
  if (!more) { S.busy = 'list'; S.rows = []; S.more = false; S.one = false; draw(); }
  call('search', { q: S.cq || '', priority: S.cp || '', offset: more ? S.rows.length : 0 }).then(function (r) { if (t !== seq) return; S.busy = ''; S.rows = more ? S.rows.concat(r.rows) : r.rows; S.total = r.total; if (more) grow(); else first(); }).catch(function (e) { if (t === seq) { S.more = false; fail(e); } });
}
var typing; function later(f, ms) { clearTimeout(typing); typing = setTimeout(f, ms || 450); }
VIEW.clients = function () {
  var ok = S.per && !S.per.err, free = ok ? openCamps().filter(function (c) { return !by(S.per.camps, c.id); }) : [], sm = small(),
    add = '<button class="btn gold" data-a="addp" aria-label="+ เพิ่มลูกค้าใหม่">' + (sm ? '+ เพิ่ม' : '+ เพิ่มลูกค้าใหม่') + '</button>', box = '<input class="i" type="search" enterkeyhint="search" autocomplete="off" data-k="cq" aria-label="ค้นหาลูกค้า" placeholder="ชื่อ บริษัท ตำแหน่ง หรือเบอร์" value="' + esc(S.cq) + '">',
    abc = ['A', 'B', 'C'].map(function (t) { return chip('เกรด ' + t, S.cp === t, 'cp|' + t); }).join(''), opt = function (l, v) { return l.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === (v || '') ? ' selected' : '') + '>' + x[1] + '</option>'; }).join(''); },
    sel = S.ix && !remote() ? '<div class="g2"><select class="i" aria-label="สถานะ" data-c="cs">' + opt([['', 'ทุกสถานะ'], ['tel', 'มีเบอร์โทร'], ['New', STN.New], ['Contacted', STN.Contacted], ['To verify', STN['To verify']], ['Do not contact', STN['Do not contact']]], S.cs) + '</select><select class="i" aria-label="เรียงตาม" data-c="cn">' + opt([['', 'ตามเหรียญ'], ['freq', 'มางานบ่อย'], ['name', 'ชื่อ ก–ฮ']], S.cn) + '</select></div>' : '',
    cnt = '<div class="m cnt">' + (S.busy === 'list' ? 'กำลังค้นหา…' : cntText()) + '</div>';
  return '<section class="list"><div class="hd"><h1>รายชื่อลูกค้า</h1>' + (sm ? '<div class="row"><div class="x">' + box + '</div>' + add + '</div>' : add + box + '<div class="g3">' + abc + '</div>' + sel) + cnt + '</div><div class="sc" data-s="cl">' + (S.busy === 'list' ? wait() : S.rows.length ? vlist(function (r) { return prow(r, [r.position, r.company].filter(Boolean).join(' · '), r.status); }) : '<p class="cs m">ไม่พบรายชื่อที่ตรง ลองคำสั้นลง หรือเอาตัวกรองออก</p>') + '</div>' + (sm ? '<div class="dock">' + sel + '<div class="row">' + btn('ค้นหา', 'find', 'pri x') + abc + '</div></div>' : '') + '</section><div class="split mid">' + detail() +
    (ok ? '<section class="pane side"><h2>ทำอะไรต่อ</h2>' + (free.map(function (c) { return btn('เพิ่มเข้า ' + c.name, 'addTo|' + c.id); }).join('') || (openCamps().length ? '' : btn('เปิดแคมเปญแรก', 'newCamp', 'gold'))) + (S.per.speaker ? btn('ดูในหน้าวิทยากร', 'toSpk|' + S.per.speaker) : btn('ตั้งเป็นวิทยากร', 'mkSpk')) + btn('ส่งรายชื่อไป iPhone', 'sync') + noteBox() + '</section>' : '') + bar() + '</div>';
};
ACT.find = function () { var e = $('[data-k=cq]'); e.focus(); e.select(); };
ACT.cs = function (v) { S.cs = v; search(); };
ACT.cn = function (v) { S.cn = v; search(); };
ACT.cp = function (t) { S.cp = S.cp === t ? '' : t; search(); };
ACT.mkSpk = function () { var id = S.pid, nm = S.per.person.name; S.scr = 'speak'; S.sv = 'list'; ACT.sAdd(); F.spid = id; F.sname = nm; spk(); };
ACT.toSpk = function (id) { S.scr = 'speak'; S.sv = 'list'; S.sp = id; S.sAdd = false; S.open = true; spk(); };

/* ---------- new customer: typed or pasted text, or a photo of a business card, sorted into the form on this device ---------- */
function parse(t) {
  t = String(t || '').replace(/[๐-๙]/g, function (c) { return c.charCodeAt(0) - 3664; });
  var o = {}, L = t.split(/\n|\s*[,;|]\s+/).map(function (x) { return x.trim(); }).filter(Boolean), used = {};
  var em = t.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/); if (em) o.email = em[0].toLowerCase();
  var ph = (t.match(/(?:\+?66|0)[\d\t ().-]{7,13}\d/g) || []).map(function (x) { var d = x.replace(/\D/g, ''); return /^66/.test(d) ? '0' + d.slice(2).replace(/^0/, '') : d; }), mob = ph.filter(function (x) { return /^0[689]\d{8}$/.test(x); })[0]; if (mob || ph[0]) o.mobile = mob || ph[0];
  var li = t.match(/\bline(?: ?id)?\s*[:：]?\s*(@?[a-z0-9_.-]{3,30})/i); if (li && !/^(id|official)$/i.test(li[1])) o.line = li[1];
  L.forEach(function (x, i) { if (/@|https?:|www\.|\d{5,}|โทร|มือถือ|แฟกซ์|\btel\b|\bfax\b|\bmobile\b|^line\b/i.test(x)) used[i] = 1; });
  var take = function (k, re) { L.some(function (x, i) { if (used[i] || !re.test(x) || x.length > 90) return false; o[k] = x.replace(/^(บริษัท|ตำแหน่ง|company|position|title)\s*[:：]\s*/i, ''); used[i] = 1; return true; }); };
  take('company', /บริษัท|บจก|บมจ|หจก|ธนาคาร|มหาวิทยาลัย|\bco\.?, ?ltd|\bco\.? ltd|company|limited|\bgroup\b|\bplc\b|\binc\b|corporation/i);
  take('position', /กรรมการ|ผู้จัดการ|ประธาน|ผู้อำนวยการ|เจ้าของ|หัวหน้า|เจ้าหน้าที่|ที่ปรึกษา|วิศวกร|สถาปนิก|นักวิเคราะห์|ตำแหน่ง|manager|director|officer|president|\bceo\b|chief|founder|owner|head of|engineer|architect|consultant|analyst|executive/i);
  var nm = -1, T = /^(นางสาว|นาง|นาย|น\.ส\.|คุณ|ดร\.?|ผศ\.?|รศ\.?|mrs\.?|mr\.?|ms\.?|miss|dr\.?)\s*/i;
  L.forEach(function (x, i) { if (nm < 0 && !used[i] && (T.test(x) || /^ชื่อ/.test(x))) nm = i; });
  if (nm < 0) L.forEach(function (x, i) { var w = x.split(/\s+/).length; if (nm < 0 && !used[i] && x.length < 45 && !/\d/.test(x) && w > 1 && w < 5 && !/ถนน|แขวง|เขต|ตำบล|อำเภอ|road|street|bangkok|กรุงเทพ/i.test(x)) nm = i; });
  if (nm > -1) { var x = L[nm].replace(/^ชื่อ\s*[:：]?\s*/, ''), m = x.match(T); if (m) { o.title = m[1]; x = x.slice(m[0].length); } var w = x.split(/\s+/); o.first = w.shift() || ''; o.last = w.join(' '); }
  return o;
}
var NP = ['title', 'first', 'last', 'position', 'company', 'mobile', 'email', 'line', 'note'];
ACT.addp = function () { S.scr = 'addp'; S.np = {}; F.raw = ''; F.src = ''; F.own = S.boot.me.scope.replace('-', ''); NP.forEach(function (k) { F[k] = ''; }); draw(); };
VIEW.addp = function () {
  var s = S.np;
  return '<section class="pane" style="flex:1" data-s="addp"><div class="row"><h1 class="x">เพิ่มลูกค้าใหม่</h1>' + btn('กลับ', 'go|clients') + '</div><div class="row" style="align-items:flex-start;gap:24px;flex-wrap:wrap"><div class="col" style="flex:1 1 300px"><h2>1. ใส่ข้อมูลเท่าที่มี</h2><label class="btn gold big">ถ่ายหรือเลือกรูปนามบัตร<input type="file" accept="image/*" data-c="card" hidden></label>' + (S.busy === 'ocr' ? '<div class="box" role="status">กำลังอ่านนามบัตร…</div>' : '') + area('raw', 'หรือพิมพ์ วาง หรือใช้ “สแกนข้อความ” ของ iPad', 'เช่น คุณสมหญิง ตัวอย่าง\nผู้จัดการฝ่ายพัฒนาธุรกิจ\nบริษัท ตัวอย่าง จำกัด\n08x-xxx-xxxx', 8) + btn('จัดลงช่องให้', 'sort', 'pri') + '<p class="m">อ่านรูปด้วย Google Drive ของคุณ และไม่ส่งข้อมูลลูกค้าให้ Gemini</p></div>' +
    '<div class="col" style="flex:1.3 1 360px"><h2>2. ตรวจแล้วบันทึก</h2><div class="g2">' + inp('title', 'คำนำหน้า') + inp('first', EN ? 'First name' : 'ชื่อ') + inp('last', 'นามสกุล') + inp('position', 'ตำแหน่ง') + inp('company', 'บริษัท') + inp('mobile', 'มือถือ', { m: 'tel' }) + inp('email', 'อีเมล', { m: 'email' }) + inp('line', 'LINE ID') + '</div>' + inp('note', 'โน้ต') + '<b>ได้รายชื่อมาจากไหน</b><div class="chips">' + pick('src', /*keep*/['นามบัตร', 'งานสัมมนา', 'ลูกค้าติดต่อมา', 'เพื่อนแนะนำ', 'อื่น ๆ']/*end*/) + '</div><b>ผู้รับผิดชอบ</b><div class="chips">' + pick('own', S.boot.owners.map(function (o) { return [o[0] === '-' ? '' : o[0], tr(o[1])]; })) + '</div>' +
    (s.same ? '<div class="box cream col"><b>คล้ายกับรายที่มีอยู่แล้ว</b>' + s.same.map(function (p) { return '<div class="row"><span class="x"><b>' + esc(p.name) + '</b><span class="m" style="display:block">' + esc([p.company, tr(p.why)].filter(Boolean).join(' · ')) + '</span></span>' + btn('เติมรายนี้', 'npSave|' + p.id) + '</div>'; }).join('') + '<div>' + btn('ไม่ใช่คนเดียวกัน เพิ่มใหม่', 'npSave|new') + '</div></div>' : btn(S.busy === 'np' ? 'กำลังตรวจ…' : 'ตรวจรายซ้ำแล้วบันทึก', 'npCheck', 'pri big', S.busy === 'np' ? ' disabled' : '')) + '</div></div></section>';
};
function sortRaw() { var o = parse(F.raw); NP.forEach(function (k) { if (o[k]) F[k] = o[k]; }); S.np.same = null; draw(); toast(o.first ? 'จัดลงช่องแล้ว ตรวจก่อนบันทึก' : 'อ่านชื่อไม่ออก ใส่ชื่อเอง'); }
ACT.sort = function () { if (!F.raw.trim()) return toast('ใส่ข้อความก่อน'); sortRaw(); };
ACT.card = function (v, el) { file64(el.files[0], 2200).then(function (d) { S.busy = 'ocr'; F.src = /*keep*/'นามบัตร'/*end*/; draw(); return call('ocr', { image: d }); }).then(function (r) { S.busy = ''; F.raw = r.text; sortRaw(); }).catch(fail); };
ACT.npCheck = function () {
  if (!F.first.trim()) return toast('ใส่ชื่อก่อน'); if (!F.src) return toast('เลือกที่มาของรายชื่อก่อน');
  S.busy = 'np'; draw(); call('same', { first: F.first, last: F.last, mobile: F.mobile, email: F.email }).then(function (r) { S.busy = ''; if (r.rows.length) { S.np.same = r.rows; draw(); } else ACT.npSave('new'); }).catch(fail);
};
ACT.npSave = function (into) {
  var a = { source: F.src, owner: F.own, uid: uid() }; NP.forEach(function (k) { a[k] = F[k]; }); if (into !== 'new') a.into = into; S.busy = 'np'; draw();
  call('newPerson', a).then(function (r) { S.busy = ''; S.scr = 'clients'; S.ix = null; S.cs = ''; S.cq = (F.first + ' ' + F.last).trim(); S.cp = ''; S.pid = r.id; S.open = true; search(); person(r.id); toast(r.created ? 'เพิ่มลูกค้าแล้ว' : 'เติมข้อมูล ' + (Array.isArray(r.updated) ? r.updated.length : r.updated || 0) + ' ช่องแล้ว ค่าที่ต่างจากเดิมเก็บไว้ในหมายเหตุ'); }).catch(fail);
};

/* ---------- names to the iPhone: a .vcf file, free ---------- */
ACT.sync = function () { S.scr = 'sync'; S.syT = 'A'; S.syC = S.cid; loadSync(); };
function loadSync() { S.sy = null; draw(); (S.syC ? call('list', { id: S.syC, tier: S.syT, limit: 300 }) : call('search', { priority: S.syT, q: '' })).then(function (r) { S.sy = r.rows.filter(function (x) { return x.ct !== false; }).map(function (x) { return { id: x.id, name: x.name, sub: x.company, on: true }; }); draw(); }).catch(fail); }
function tick(l, act) { return l.map(function (x, i) { return '<label class="row li"><input type="checkbox" class="ck" data-c="' + act + '" data-i="' + i + '"' + (x.on ? ' checked' : '') + '><span class="x"><b>' + esc(x.name) + '</b><span class="m" style="display:block">' + esc(x.sub) + '</span></span></label>'; }).join('') || '<p class="m">ไม่มีรายชื่อในกลุ่มนี้</p>'; }
VIEW.sync = function () {
  var l = S.sy, k = l ? l.filter(function (x) { return x.on; }).length : 0;
  return '<section class="pane" style="flex:1" data-s="sy"><div class="col" style="max-width:820px"><div class="row"><h1 class="x">ส่งรายชื่อไป iPhone</h1>' + btn('กลับ', 'go|clients') + '</div><p>เลือกเฉพาะคนที่จะโทร แอปสร้างไฟล์รายชื่อ (.vcf) แล้วส่งเข้า iPhone ด้วย AirDrop หรือเปิดไฟล์เพื่อเพิ่มลงรายชื่อ</p><div class="row" style="flex-wrap:wrap"><div class="x" style="min-width:200px">' + campSel(S.syC, 'syC', 'ลูกค้าทั้งหมด') + '</div>' + ['A', 'B', 'C'].map(function (t) { return chip('กลุ่ม ' + t, S.syT === t, 'syT|' + t); }).join('') + '</div>' + (l ? '<div class="row">' + btn('ส่ง ' + n(k) + ' รายชื่อ', 'syGo', 'pri big', k ? '' : ' disabled') + btn(k === l.length ? 'เอาออกทั้งหมด' : 'เลือกทั้งหมด', 'syAll') + '</div><p class="m">ครั้งละไม่เกิน 300 ราย ข้ามคนที่ห้ามติดต่อ และลงบันทึกทุกครั้ง</p><div>' + tick(l, 'syTick') + '</div>' : wait()) + '</div></section>';
};
ACT.syC = function (v) { S.syC = v; loadSync(); };
ACT.syT = function (v) { S.syT = v; loadSync(); };
function flip(l) { var on = !l.every(function (x) { return x.on; }); l.forEach(function (x) { x.on = on; }); draw(); }
ACT.syTick = function (v, el) { S.sy[el.dataset.i].on = el.checked; draw(); };
ACT.syAll = function () { flip(S.sy); };
function vcf(l) {
  var e = function (s) { return String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1'); };
  return l.map(function (p) {
    var w = String(p.name).trim().split(/\s+/), f = w.shift();
    return ['BEGIN:VCARD', 'VERSION:3.0', 'N:' + e(w.join(' ')) + ';' + e(f) + ';;;', 'FN:' + e(p.name), p.company ? 'ORG:' + e(p.company) : '', p.position ? 'TITLE:' + e(p.position) : ''].concat(tels(p.mobile).map(function (t) { return 'TEL;TYPE=CELL:' + t; }), p.email ? 'EMAIL:' + e(String(p.email).split(/[,;\s]+/)[0]) : '', 'NOTE:Marq by MeBhumi', 'END:VCARD').filter(Boolean).join('\r\n');
  }).join('\r\n') + '\r\n';
}
/* The iPad opens its share sheet only straight from a tap, so the file is made first and handed over on the next tap. */
function give(name, data, type) { S.file = new File([data], name, { type: type }); toast('ไฟล์พร้อมแล้ว', 'เปิดหรือส่งไฟล์', 'share'); }
ACT.share = function () {
  var f = S.file, dl = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 6e4); };
  if (navigator.maxTouchPoints > 0 && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function (e) { if (e.name !== 'AbortError') dl(); }); else dl();
};
ACT.syGo = function () { call('contacts', { ids: S.sy.filter(function (x) { return x.on; }).map(function (x) { return x.id; }) }).then(function (r) { give('Marq-' + today() + '.vcf', vcf(r.rows), 'text/vcard'); }).catch(fail); };

/* ---------- group message: three boxes, then one person at a time ---------- */
var TONE = /*keep*/['สุภาพ เป็นมืออาชีพ', 'กันเอง อบอุ่น', 'สั้น กระชับ']/*end*/;
ACT.msg = function () { S.scr = 'msg'; S.mt = S.tier || 'A'; S.mg = null; S.mi = -1; F.tone = F.tone || TONE[0]; F.m1 = F.m2 = F.m3 = ''; think(); people(); };
function think() { S.busy = 'msg'; draw(); call('message', { id: S.cid, tone: F.tone }).then(function (r) { S.busy = ''; S.mg = r; fillMsg(); draw(); if (r.error) toast(tr(r.error) + ' ใช้ข้อความตั้งต้นแทน แก้เองได้'); }).catch(fail); }
function people() { S.ml = null; draw(); var t = S.mt, id = S.cid; call('list', { id: id, tier: t, limit: 300 }).then(function (r) { if (t !== S.mt || id !== S.cid) return; S.ml = r.rows.filter(function (x) { return !x.reg && !x.spk && x.ct !== false; }).map(function (x) { return { id: x.id, name: x.name, sub: [x.company, tr(x.last)].filter(Boolean).join(' · '), on: !x.last }; }); S.mall = r.total; draw(); }).catch(fail); }
/*keep*/
function fillMsg() {
  var c = camp(S.cid), m = S.mg; if (!m) return; F.m1 = m[S.mt.toLowerCase()] || '';
  F.m2 = [c.name, m.why, (m.points || []).map(function (x) { return '• ' + x; }).join('\n'), c.date ? 'วันที่ ' + dt(c.date, 1) + (c.time ? ' เวลา ' + c.time : '') : '', c.place ? 'สถานที่ ' + c.place : '', c.fee ? 'ค่าเข้าร่วม ' + n(c.fee) + ' บาท' : ''].filter(Boolean).join('\n');
  F.m3 = c.url ? 'ลงทะเบียนได้ที่ ' + c.url : 'สนใจตอบกลับข้อความนี้ได้เลยครับ ผมจะส่งขั้นตอนลงทะเบียนให้';
}
function full(name) { return ['สวัสดีครับ คุณ' + name.replace(/^(นางสาว|นาง|นาย|คุณ)\s*/, '').split(' ')[0], F.m1, F.m2, F.m3].filter(Boolean).join('\n\n'); }
/*end*/
VIEW.msg = function () {
  var c = camp(S.cid), l = S.ml, on = l ? l.filter(function (x) { return x.on; }) : [], cur = S.mi >= 0 && on[S.mi];
  if (S.mi >= 0) return '<section class="pane" style="flex:1"><div class="col" style="max-width:720px"><div class="row"><h1 class="x">' + (cur ? 'ส่งให้คนที่ ' + (S.mi + 1) + ' จาก ' + on.length : 'ส่งครบแล้ว') + '</h1>' + btn(cur ? 'หยุดส่ง' : 'กลับ', cur ? 'mStop' : 'go|work') + '</div>' + (cur ? '<div><h2>' + esc(cur.name) + '</h2><div class="m">' + esc(cur.sub) + '</div></div><div class="box cream say">' + esc(full(cur.name)) + '</div>' + btn('1. เปิด LINE แล้วเลือกคนนี้', 'mLine', 'pri big') + '<div class="row">' + btn('2. ส่งแล้ว ไปคนถัดไป', 'mSent', 'gold') + btn('ข้าม', 'mSkip') + '</div><p class="m">กด “ส่งแล้ว” หลังส่งจริงเท่านั้น ระบบจะบันทึกและตั้งวันติดตามอีก 3 วัน</p>' : '<p>บันทึกการส่งไว้ในประวัติของแต่ละคนแล้ว</p>') + '</div></section>';
  var miss = [!c.date ? 'วันจัดงาน' : '', !c.place ? 'สถานที่จัดงาน' : ''].filter(Boolean).join('และ');
  return '<div class="split mid"><section class="pane mid" data-s="mg"><div class="row"><h1 class="x">ส่งข้อความเป็นกลุ่ม</h1>' + btn('กลับ', 'go|work') + '</div><div class="m">' + esc(c.name) + '</div><div class="chips">' + ['A', 'B', 'C'].map(function (t) { return chip('กลุ่ม ' + t, S.mt === t, 'mt|' + t); }).join('') + '</div><b>น้ำเสียง</b><div class="chips">' + TONE.map(function (t) { return chip(tr(t), F.tone === t, 'tone|' + t); }).join('') + '</div>' + (miss ? '<div class="box red row"><span class="x">งานนี้ยังไม่มี' + miss + ' ใส่ก่อนจึงเริ่มส่งได้</span>' + btn('ใส่ตอนนี้', 'edFrom') + '</div>' : '') + (S.busy === 'msg' ? wait('กำลังคิดข้อความ…') : area('m1', 'คำชวน กลุ่ม ' + S.mt, '', 3) + area('m2', 'รายละเอียดงาน', '', 7) + area('m3', 'การลงทะเบียน', '', 2) + '<div>' + btn('คิดใหม่', 'mAgain') + '</div>') + '</section><section class="pane side" data-s="ml"><h2>เลือกคนที่จะส่ง</h2>' + (l ? btn('เริ่มส่งให้ ' + n(on.length) + ' คน', 'mGo', 'pri big', on.length && !miss && F.m1 ? '' : ' disabled') + '<p class="m">LINE ให้ส่งทีละคน แอปเปิดข้อความพร้อมชื่อให้ คนที่เคยติดต่อแล้วไม่ถูกติ๊กไว้ก่อน' + (S.mall > 300 ? ' แสดง 300 คนแรกจาก ' + n(S.mall) : '') + '</p>' + btn(on.length && on.length === l.length ? 'เอาออกทั้งหมด' : 'เลือกทั้งหมด', 'mAll') + '<div>' + tick(l, 'mTick') + '</div>' : wait()) + '</section></div>';
};
ACT.mt = function (t) { S.mt = t; fillMsg(); people(); };
ACT.tone = function (t) { F.tone = t; think(); };
ACT.mAgain = function () { think(); };
ACT.mTick = function (v, el) { S.ml[el.dataset.i].on = el.checked; draw(); };
ACT.mAll = function () { flip(S.ml); };
ACT.mGo = function () { S.mi = 0; draw(); };
ACT.mStop = function () { S.mi = -1; people(); };
ACT.mSkip = function () { S.mi++; draw(); };
function mCur() { return S.ml.filter(function (x) { return x.on; })[S.mi]; }
ACT.mLine = function () { lineShare(full(mCur().name)); };
ACT.mSent = function () { var p = mCur(); queue({ person: p.id, result: 'sent', channel: 'LINE', next: plus(today(), 3), note: '' }, p.name); S.mi++; draw(); };
ACT.edFrom = function () { S.scr = 'dash'; S.dv = 'camp'; S.open = true; dash().then(function () { ACT.ed(); }); };

/* ---------- open a campaign ---------- */
ACT.newCamp = function () { S.scr = 'create'; S.pv = S.ai = null; S.open = false; ['goal', 'cname', 'date', 'time', 'place', 'seats', 'cfee', 'url'].forEach(function (k) { F[k] = ''; }); S.cuid = uid(); draw(); };
function pre(o) {
  S.busy = 'pv'; draw();
  return call('preview', Object.assign({ goal: F.goal }, o || {})).then(function (r) {
    if (!o && !r.topic && !r.def) return call('topic', { goal: F.goal }).then(function (t) { S.ai = t.def; if (t.error) toast(t.error); return t.def ? pre({ def: t.def }) : show(r, {}); });
    show(r, o || (r.topic ? { topic: r.topic } : {}));
  }).catch(fail);
}
function show(r, a) { S.busy = ''; S.pv = r; S.pa = a; S.pl = null; S.df = false; F.date = F.date || r.date || ''; F.seats = F.seats || r.seats || ''; F.cname = F.cname || nameOf(F.goal); draw(); }
/* The campaign name is read by customers, so the date and the seat target in the goal are left out of it. */
function nameOf(g) { return (g.replace(/(จำนวน|รับ|เป้า)?\s*[\d,]+\s*(คน|ที่นั่ง|ท่าน)/g, ' ').replace(/(วันที่\s*)?\d{1,2}\s*(ม\.?ค|ก\.?พ|มี\.?ค|เม\.?ย|พ\.?ค|มิ\.?ย|ก\.?ค|ส\.?ค|ก\.?ย|ต\.?ค|พ\.?ย|ธ\.?ค|มกรา|กุมภา|มีนา|เมษา|พฤษภา|มิถุนา|กรกฎา|สิงหา|กันยา|ตุลา|พฤศจิกา|ธันวา)[^\s\d]*\s*(พ\.ศ\.\s*)?(\d{4})?/g, ' ').replace(/\s+/g, ' ').trim() || g.trim()).slice(0, 80); }
VIEW.create = function () {
  var r = S.pv, ai = S.ai && S.pa && S.pa.def;
  return '<section class="pane" style="flex:1" data-s="cr"><div class="col" style="max-width:940px"><div class="row"><h1 class="x">เปิดแคมเปญใหม่</h1>' + btn('กลับ', 'go|dash') + '</div>' + area('goal', 'เป้าหมายของงาน', 'เช่น สัมมนาราคาที่ดิน 20 มกราคม 2570 รับ 60 คน', 2) + '<div>' + btn(r ? 'วิเคราะห์ใหม่' : 'วิเคราะห์กลุ่มเป้าหมาย', 'pv', r ? '' : 'pri big', S.busy === 'pv' ? ' disabled' : '') + '</div>' + (S.busy === 'pv' ? wait('กำลังคัดรายชื่อจากลูกค้าทั้งหมด…') : !r ? '' :
    '<label class="f">หัวข้อที่ใช้คัดรายชื่อ<select data-c="pvT">' + (S.ai ? '<option value="">' + esc(S.ai.name || 'หัวข้อใหม่') + ' (หัวข้อใหม่)</option>' : r.tiers ? '' : '<option value="">เลือกหัวข้อ</option>') + r.topics.map(function (t) { return '<option value="' + t[0] + '"' + (!ai && t[0] === r.topic ? ' selected' : '') + '>' + esc(tr(t[1])) + '</option>'; }).join('') + '</select></label>' + (ai && S.ai.reason ? '<div class="box">' + esc(S.ai.reason) + '</div>' : '') + (r.def ? defBox(r) : '') +
    (r.tiers ? '<div class="g3">' + ['A', 'B', 'C'].map(function (t) { var x = r.tiers[t]; return '<button class="card" data-a="plOn|' + t + '" aria-pressed="' + (S.pl && S.pl.t === t ? 'true' : 'false') + '"><div class="row"><span class="tier ' + t + '">' + t + '</span><b class="n" style="font-size:26px">' + n(x.n) + '</b></div><div class="m">มีเบอร์ ' + n(x.mob) + ' คน</div><div class="m" style="padding-top:6px">' + { A: 'ควรโทรก่อน เคยมาหัวข้อเดียวกัน', B: 'เคยมาหัวข้อใกล้เคียงหรือมาหลายงาน', C: 'ตำแหน่งและธุรกิจตรง แต่ยังไม่เคยมา' }[t] + '</div><div class="b" style="padding-top:6px;text-decoration:underline">ดูรายชื่อ</div></button>'; }).join('') + '</div>' + preList() + (r.past ? '<p class="m">ตัดคนที่เคยเรียนหลักสูตรนี้แล้วออก ' + n(r.past) + ' คน</p>' : '') : '<div class="box red">ยังไม่รู้หัวข้อของงาน เลือกหัวข้อที่ใกล้ที่สุด</div>') +
    (S.boot.me.scope ? '<div class="box">แคมเปญใหม่คัดจากลูกค้าทุกคน แล้วแต่ละบัญชีเห็นเฉพาะลูกค้าที่เลือกแสดงไว้</div>' : '') + '<h2>รายละเอียดงาน ใส่ทีหลังได้</h2>' + campForm() + '<div>' + btn(S.busy === 'mk' ? 'กำลังเปิดแคมเปญ…' : 'เปิดแคมเปญและเริ่มติดต่อกลุ่ม A', 'mk', 'gold', r.tiers && S.busy !== 'mk' ? '' : ' disabled') + '</div>') + '</div></section>';
};
/* The people a new campaign would get, before it is opened. */
function preList() { var l = S.pl; return !l ? '' : '<div class="card"><h2>รายชื่อกลุ่ม ' + l.t + '</h2>' + (l.rows ? l.rows.map(function (r) { return '<div class="li"><b>' + esc(r.name) + '</b><div class="m">' + esc([r.position, r.company].filter(Boolean).join(' · ')) + '</div><div class="m">' + esc(tr(r.reason)) + '</div></div>'; }).join('') + (l.rows.length < l.total ? btn('ดูเพิ่ม (เหลือ ' + n(l.total - l.rows.length) + ')', 'plMore') : '') : wait()) + '</div>'; }
function plGet() { var l = S.pl; call('list', { pre: Object.assign({ goal: F.goal, date: F.date }, S.pa), tier: l.t, offset: (l.rows || []).length, limit: 20 }).then(function (r) { if (S.pl !== l) return; l.rows = (l.rows || []).concat(r.rows); l.total = r.total; draw(); }).catch(fail); }
ACT.plOn = function (t) { if (S.pl && S.pl.t === t) { S.pl = null; return draw(); } S.pl = { t: t, rows: null, total: 0 }; draw(); plGet(); };
ACT.plMore = plGet;
/* Who a topic of Top's own should reach: near topics, customer groups, words. */
function defBox(r) {
  if (!S.df) return '<div>' + btn('แก้เกณฑ์คัดรายชื่อ', 'dfOn') + '</div>'; var d = S.df, ch = function (k, l) { return '<div class="chips">' + l.map(function (x) { return chip(x[1], d[k].indexOf(x[0]) > -1, 'dfT|' + k + '|' + x[0]); }).join('') + '</div>'; };
  return '<div class="card col"><h2>เกณฑ์คัดรายชื่อ</h2>' + inp('dfn', 'ชื่อหัวข้อ') + '<b>หัวข้อใกล้เคียงที่เคยจัด</b>' + ch('near', r.topics.filter(function (x) { return x[0] !== d.key; })) + '<b>กลุ่มลูกค้าที่ตรง</b>' + ch('segs', r.segments) + inp('dfw', 'คำที่อยู่ในชื่องานเดิม คั่นด้วยจุลภาค') + inp('dfb', 'คำในชื่อบริษัทหรือตำแหน่ง คั่นด้วยจุลภาค') + '<div class="g2">' + chip('มาซ้ำได้', !d.once, 'dfO|0') + chip('เรียนครั้งเดียว', !!d.once, 'dfO|1') + '</div><div class="row">' + btn('คัดรายชื่อใหม่', 'dfGo', 'pri') + btn('ไม่แก้', 'dfOff') + '</div></div>';
}
ACT.dfOn = function () { var d = S.pv.def; S.df = { key: d.key, near: d.near.slice(), segs: d.segs.slice(), once: d.once, reason: d.reason, source: d.source }; F.dfn = d.name; F.dfw = d.words.join(', '); F.dfb = d.biz.join(', '); draw(); };
ACT.dfOff = function () { S.df = false; draw(); };
ACT.dfT = function (k, v) { var l = S.df[k], i = l.indexOf(v); if (i < 0) l.push(v); else l.splice(i, 1); draw(); };
ACT.dfO = function (v) { S.df.once = +v; draw(); };
ACT.dfGo = function () { if (!F.dfn.trim()) return toast('ใส่ชื่อหัวข้อก่อน'); var d = Object.assign({}, S.df, { name: F.dfn, words: F.dfw, biz: F.dfb }); if (S.ai) S.ai = Object.assign({}, S.ai, d); pre({ def: d }).then(function () { if (S.pv && S.pv.def && S.pv.def.dropped.length) toast('ตัดคำที่กว้างเกินไป: ' + S.pv.def.dropped.join(', ')); }); };
function campForm() { return '<div class="g2">' + inp('cname', 'ชื่อแคมเปญ') + inp('date', 'วันงาน', { t: 'date' }) + inp('time', 'เวลา', { p: '09:00–16:00' }) + inp('place', 'สถานที่') + inp('cfee', 'ค่าเข้าร่วม (บาท) เว้นว่างถ้าฟรี', { m: 'numeric' }) + inp('seats', 'จำนวนที่นั่ง', { m: 'numeric' }) + inp('url', 'ลิงก์ลงทะเบียน', { t: 'url', p: 'https://' }) + '</div>'; }
function campVals() { return { name: F.cname, date: F.date, time: F.time, place: F.place, fee: num(F.cfee), seats: num(F.seats), url: F.url }; }
ACT.pv = function () { if (!F.goal.trim()) return toast('พิมพ์เป้าหมายของงานก่อน'); F.cname = F.date = F.seats = ''; S.ai = null; pre(); };
ACT.pvT = function (t) { pre(t ? { topic: t } : { def: S.ai }); };
ACT.mk = function () {
  if (S.busy) return; S.busy = 'mk'; draw(); call('create', Object.assign({ goal: F.goal, uid: S.cuid }, S.pa, campVals())).then(function (c) { S.busy = ''; if (!camp(c.id)) S.boot.campaigns.unshift(c); setCid(c.id); S.scr = 'work'; S.tier = 'A'; S.st = 'q'; S.pid = ''; S.per = null; list(); toast('เปิดแคมเปญแล้ว เริ่มติดต่อกลุ่ม A ได้เลย'); }).catch(fail);
};

/* ---------- dashboard ---------- */
S.dv = 'camp'; S.unit = 'day'; S.day = today(); S.dc = '';
function range() {
  var d = S.day, u = S.unit, y = +d.slice(0, 4), m = d.slice(0, 7), a, b;
  if (u === 'day') return [d, d, dt(d)];
  if (u === 'week') { a = plus(d, -((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7)); b = plus(a, 6); return [a, b, dt(a) + ' – ' + dt(b)]; }
  if (u === 'month') return [m + '-01', new Date(Date.UTC(y, +d.slice(5, 7), 0)).toISOString().slice(0, 10), dt(m)];
  return [y + '-01-01', y + '-12-31', 'ปี ' + (y + YR)];
}
function dash() {
  var t = ++seq, q; S.ds = null; S.vq = ''; draw();
  if (S.dv === 'camp') { if (!camp(S.cid)) return Promise.resolve(); q = call('open', { id: S.cid }); }
  else { var r = range(); q = call('dash', { from: r[0], to: r[1], id: S.dc, unit: S.unit === 'year' ? 'month' : 'day' }); }
  return q.then(function (x) { if (t !== seq) return; S.ds = x; draw(); }).catch(function (e) { S.dsE = e.message; if (t === seq) { S.ds = { err: e.message }; fail(e); } });
}
function kp(l) { return '<div class="kp">' + l.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + x[1] + '</b><span>' + (x[2] || '') + '</span></div>'; }).join('') + '</div>'; }
function hb(l) { var m = Math.max.apply(null, l.map(function (x) { return x[1]; }).concat(1)); return l.map(function (x) { return '<div class="hb"><span>' + esc(x[0]) + '</span><span><i style="width:' + Math.max(x[1] / m * 100, x[1] ? 1 : 0) + '%"></i></span><b>' + n(x[1]) + '</b></div>'; }).join(''); }
function pc(a, b) { return b ? Math.round(a / b * 100) + '%' : '–'; }
VIEW.dash = function () {
  var d = S.ds, tabs = '<div class="g2">' + chip('รายแคมเปญ', S.dv === 'camp', 'dv|camp') + chip('ตามช่วงเวลา', S.dv === 'time', 'dv|time') + '</div>', nw = btn('+ เปิดแคมเปญใหม่', 'newCamp', 'gold');
  if (S.dv === 'time') return '<section class="pane" style="flex:1;min-width:0" data-s="dt"><div class="row dh" style="flex-wrap:wrap"><h1 class="x">แดชบอร์ด</h1>' + tabs + nw + '</div>' + period() + '</section>';
  if (!S.boot.campaigns.length) return noCamp();
  return '<section class="list"><div class="hd"><h1>แดชบอร์ด</h1>' + nw + tabs + '</div><div class="sc" data-s="dl"><div class="cs">' + S.boot.campaigns.map(function (c) { return '<button class="cc" data-a="dc|' + c.id + '" aria-pressed="' + (c.id === S.cid) + '"><b>' + esc(c.name) + '</b><span class="m" style="display:block">' + (c.status === 'Closed' ? 'ปิดแล้ว' : c.date ? dt(c.date) : 'ยังไม่กำหนดวัน') + ' · ' + n(+c.a + +c.b + +c.c) + ' คน</span></button>'; }).join('') + (S.boot.demo && !S.demo ? '<button class="cc" data-a="demoOn"><b>' + esc(S.boot.demo) + '</b> <span class="tag">ตัวอย่าง</span><span class="m" style="display:block">ข้อมูลสมมติ ไม่รวมในตัวเลขจริง</span></button>' : '') + '</div></div></section><section class="pane mid" data-s="dd">' + back() + (!d ? wait() : d.err ? '<div class="box red">' + esc(tr(d.err)) + '</div>' : d.tiers ? (S.ed ? edit(d) : campDash(d)) : wait()) + '</section>';
};
function campDash(c) {
  var all = c.tiers.A.n + c.tiers.B.n + c.tiers.C.n, k = c.k;
  return '<div class="row" style="align-items:flex-start;flex-wrap:wrap"><div style="flex:1 1 300px;min-width:0"><h1>' + esc(c.name) + '</h1><div class="m">' + esc([c.date ? dt(c.date) : 'ยังไม่กำหนดวัน', c.time, c.place || 'ยังไม่ใส่สถานที่', c.fee ? n(c.fee) + ' บาท' : 'ฟรี'].filter(Boolean).join(' · ')) + '</div></div>' + btn('แก้รายละเอียด', 'ed') + btn('ส่งออก Excel', 'xl|' + c.id) + '</div>' + kp([['ติดต่อแล้ว', n(k.ppl), 'จาก ' + n(all) + ' คน'], ['ถึงตัว', n(k.ok), pc(k.ok, k.ppl) + ' ของที่ติดต่อ'], ['ลงทะเบียน', n(c.reg), c.seats ? 'เป้า ' + n(c.seats) + ' ที่นั่ง' : ''], ['ชำระแล้ว', n(k.paid), n(k.amt) + ' บาท']]) +
    '<div><h2>เปิดกลุ่มเพื่อทำงานต่อ</h2><div class="g3" style="padding-top:8px">' + ['A', 'B', 'C'].map(function (t) { var x = c.tiers[t]; return '<button class="card" data-a="wk|' + t + '"><span class="row"><span class="tier ' + t + '">' + t + '</span><b class="n" style="font-size:26px">' + n(x.n) + '</b></span><span class="bar" style="display:block"><i style="width:' + (x.n ? x.done / x.n * 100 : 0) + '%"></i></span><span class="m">ติดต่อแล้ว ' + n(x.done) + ' เหลือ ' + n(x.n - x.done) + '</span></button>'; }).join('') + '</div></div>' +
    '<div class="chips">' + btn('ติดตามวันนี้ ' + n(c.due), 'wkS|due') + btn('ผู้ลงทะเบียน ' + n(c.reg), 'wkS|reg') + btn('รอชำระ ' + n(k.wait), 'wkPay') + btn('วิทยากร', 'wkSpk') + btn('ส่งข้อความเป็นกลุ่ม', 'msg') + '</div><div><h2>ความคืบหน้า (คน)</h2>' + hb([['ทั้งหมด', all], ['ติดต่อแล้ว', k.ppl], ['ถึงตัว', k.ok], ['ลงทะเบียน', c.reg], ['ชำระแล้ว', k.paid]]) + '</div>';
}
function edit(c) { return '<div class="row"><h1 class="x">แก้รายละเอียดแคมเปญ</h1>' + btn('ยกเลิก', 'edOff') + '</div>' + campForm() + '<div class="row">' + btn('บันทึก', 'edSave', 'pri big') + btn(c.status === 'Closed' ? 'เปิดแคมเปญนี้อีกครั้ง' : 'ปิดแคมเปญ', 'edClose') + '</div>'; }
ACT.ed = function () { var c = S.ds; if (!c || !c.tiers) return; S.ed = true; F.cname = c.name; F.date = c.date || ''; F.time = c.time || ''; F.place = c.place || ''; F.cfee = c.fee || ''; F.seats = c.seats || ''; F.url = c.url || ''; draw(); };
ACT.edOff = function () { S.ed = false; draw(); };
function upd(p, t) { return call('update', { id: S.cid, patch: p }).then(function (c) { upCamp(c); S.ed = false; S.pc = {}; toast(t); dash(); }).catch(fail); }
ACT.edSave = function () { upd(campVals(), 'บันทึกแล้ว'); };
ACT.edClose = function () { var o = S.ds.status !== 'Closed'; upd({ status: o ? 'Closed' : 'Active' }, o ? 'ปิดแคมเปญแล้ว เปิดกลับได้' : 'เปิดแคมเปญแล้ว'); };
ACT.dc = function (id) { setCid(id); S.pid = ''; S.ed = false; S.open = true; dash(); };
ACT.dv = function (v) { S.dv = v; S.ed = false; S.open = false; dash(); };
function goWork(t, s) { S.scr = 'work'; S.tier = t; S.st = s; S.open = false; S.pid = ''; S.per = null; list(); }
ACT.wk = function (t) { goWork(t, 'new'); };
ACT.wkS = function (s) { goWork('', s); };
ACT.wkPay = function () { S.slc = S.cid; S.sf = 'awaiting_slip'; S.scr = 'slips'; S.open = false; slips(); };
ACT.wkSpk = function () { S.scr = 'speak'; S.sv = 'invite'; S.tc = S.cid; S.tk = S.sp = ''; S.open = false; spk(); };
function period() {
  var r = range(), d = S.ds, u = S.unit, h = '<div class="row pick" style="flex-wrap:wrap"><div class="chips">' + [['day', 'วัน'], ['week', 'สัปดาห์'], ['month', 'เดือน'], ['year', 'ปี']].map(function (x) { return chip(x[1], u === x[0], 'unit|' + x[0]); }).join('') + '</div><div class="row step">' + btn('‹', 'mv|-1', '', ' aria-label="ก่อนหน้า"') + '<b class="x" style="min-width:120px;text-align:center">' + r[2] + '</b>' + btn('›', 'mv|1', '', ' aria-label="ถัดไป"') + '</div><div class="x" style="min-width:180px">' + campSel(S.dc, 'dcF', 'ทุกแคมเปญ') + '</div>' + btn('ส่งออก Excel', 'xl') + '</div>';
  if (d && d.err) return h + '<div class="box red">' + esc(tr(d.err)) + '</div>'; if (!d || !d.buckets) return h + wait();
  var B = {}, ks = [], k = d.k, i, x; d.buckets.forEach(function (b) { B[b.key] = b; });
  if (u === 'year') for (i = 1; i < 13; i++) ks.push(r[0].slice(0, 5) + ('0' + i).slice(-2)); else for (x = r[0]; x <= r[1]; x = plus(x, 1)) ks.push(x);
  var mx = Math.max.apply(null, ks.map(function (k) { return (B[k] || {}).calls || 0; }).concat(1));
  return h + kp([['ติดต่อ (คน)', n(k.ppl), n(k.calls) + ' ครั้ง'], ['ถึงตัว', n(k.ok), pc(k.ok, k.ppl) + ' ของที่ติดต่อ'], ['ลงทะเบียน', n(k.reg), pc(k.reg, k.ok) + ' ของที่ถึงตัว'], ['ยืนยันรับเงิน', n(k.paid), n(k.amt) + ' บาท'], ['ลูกค้าใหม่', S.dc ? '–' : n(k.fresh), S.dc ? 'ดูได้เมื่อเลือกทุกแคมเปญ' : ''], ['ต้องติดตามแล้ว', n(k.due), 'ถึงวันนี้']]) +
    (u !== 'day' ? '<div><h2>จำนวนครั้งที่ติดต่อ แตะแท่งเพื่อเจาะดู</h2><div class="vb">' + ks.map(function (b) { var v = (B[b] || {}).calls || 0; return '<button data-a="dig|' + b + '" aria-label="' + dt(b) + ' ' + v + ' ครั้ง" title="' + dt(b) + ': ' + v + ' ครั้ง">' + (v && ks.length < 13 ? v : '') + '<i style="height:' + v / mx * 86 + '%"></i></button>'; }).join('') + '</div><div class="vx">' + ks.map(function (b, i) { return '<span>' + (u === 'year' ? MO[i] : ks.length > 7 ? (i % 5 ? '' : +b.slice(8)) : +b.slice(8) + ' ' + MO[+b.slice(5, 7) - 1]) + '</span>'; }).join('') + '</div></div>' : '') +
    (k.calls || k.paid ? '<div class="row" style="align-items:flex-start;gap:28px;flex-wrap:wrap"><div style="flex:1 1 280px"><h2>ช่องทาง (ครั้ง)</h2>' + hb(Object.keys(d.ch).map(function (c) { return [tr(c), d.ch[c]]; }).filter(function (c) { return c[1]; })) + '</div><div style="flex:1 1 280px"><h2>ผล (ครั้ง)</h2>' + hb(Object.keys(d.res).map(function (c) { return [tr(c), d.res[c]]; }).filter(function (c) { return c[1]; }).sort(function (a, b) { return b[1] - a[1]; })) + '</div></div>' +
      (S.dc || !d.camps.length ? '' : tbl(['แคมเปญ', 'ติดต่อ', 'ถึงตัว', 'ลงทะเบียน', 'ชำระ', 'บาท'], d.camps.map(function (c) { return { r: [esc(c.name), n(c.ppl), n(c.ok), n(c.reg), n(c.paid), n(c.amt)] }; }), 2)) +
      '<div><h2>บันทึกล่าสุดในช่วงนี้</h2>' + d.logs.map(function (l) { return '<div class="li row"><span class="x"><b>' + esc(l.name) + '</b> ' + esc(tr(l.res)) + '<span class="m" style="display:block">' + dt(l.at) + ' · ' + esc(tr(l.ch)) + ' · ' + esc(l.camp) + (l.by ? ' · ' + esc(l.by) : '') + (l.note ? ' · ' + esc(l.note) : '') + '</span></span>' + (S.vq === l.id ? btn('ยืนยันยกเลิก', 'vd|' + l.id, 'pri') : btn('ยกเลิก', 'vq|' + l.id)) + '</div>'; }).join('') + '</div>' : '<p class="m">ยังไม่มีบันทึกในช่วงนี้</p>');
}
ACT.unit = function (u) { S.unit = u; dash(); };
ACT.dcF = function (v) { S.dc = v; dash(); };
ACT.vq = function (id) { S.vq = id; draw(); };
ACT.vd = function (id) { call('void', { activity: id }).then(function (r) { S.pc = {}; toast(r.warn || 'ยกเลิกบันทึกแล้ว ประวัติเดิมยังอยู่ใน Marq_DB'); dash(); }).catch(fail); };
ACT.mv = function (k) {
  k = +k; var d = S.day, y = +d.slice(0, 4), m = +d.slice(5, 7) - 1;
  S.day = S.unit === 'day' ? plus(d, k) : S.unit === 'week' ? plus(d, 7 * k) : new Date(S.unit === 'year' ? Date.UTC(y + k, 0, 1) : Date.UTC(y, m + k, 1)).toISOString().slice(0, 10); dash();
};
ACT.dig = function (b) { S.unit = b.length === 7 ? 'month' : 'day'; S.day = b.length === 7 ? b + '-01' : b; dash(); };
ACT.xl = function (id) {
  var r = range(), a = typeof id === 'string' && id ? { id: id } : { from: r[0], to: r[1], id: S.dc }; toast('กำลังทำไฟล์ Excel');
  call('export', a).then(function (r) { var b = atob(r.data), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); give(r.name, u, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); }).catch(fail);
};

/* ---------- evaluation ---------- */
var MIN = 30; /* fewer people contacted than this: no rate is shown */
function perf() { S.pf = null; draw(); call('perf').then(function (r) { S.pf = r; S.pfc = ''; draw(); }).catch(fail); }
VIEW.perf = function () {
  if (!S.pf) return wait('กำลังประเมินผล…'); var L = S.pf.camps.slice(), ch = {}; if (!L.length) return noCamp();
  L.forEach(function (c) { c.rate = c.ppl ? c.reg / c.ppl * 100 : 0; Object.keys(c.ch).forEach(function (k) { var x = ch[k] = ch[k] || { ppl: 0, reg: 0, cost: 0 }; x.ppl += c.ch[k].ppl || 0; x.reg += c.ch[k].reg || 0; x.cost += c.ch[k].cost || 0; }); });
  L.sort(function (a, b) { return (b.ppl >= MIN) - (a.ppl >= MIN) || b.rate - a.rate; });
  var ok = L.filter(function (c) { return c.ppl >= MIN; }), CL = Object.keys(ch).map(function (k) { return Object.assign({ k: k, rate: ch[k].ppl ? ch[k].reg / ch[k].ppl * 100 : 0 }, ch[k]); }).filter(function (c) { return c.ppl || c.reg || c.cost; }).sort(function (a, b) { return (b.ppl >= MIN) - (a.ppl >= MIN) || b.rate - a.rate || b.reg - a.reg; }), bc = CL.filter(function (c) { return c.ppl >= MIN && c.reg; })[0];
  var cur = L.filter(function (c) { return c.camp.id === (S.pfc || S.cid); })[0] || L[0]; if (S.pfc !== cur.camp.id) { S.pfc = cur.camp.id; fillCost(cur); }
  var step = [['ถึงตัว', function (c) { return c.ok / c.ppl * 100; }, 'เปลี่ยนเวลาโทร หรือส่ง LINE นำก่อน'], ['ลงทะเบียน', function (c) { return c.reg / c.ok * 100; }, 'ปรับหัวข้อ คำชวน หรือราคา'], ['ชำระเงิน', function (c) { return c.paid / c.reg * 100; }, 'ตามสลิปภายใน 3 วัน']];
  var W = step.map(function (s) { var v = s[1](cur), o = ok.filter(function (c) { return c !== cur; }).map(s[1]).filter(isFinite), a = o.length ? o.reduce(function (p, q) { return p + q; }, 0) / o.length : null; return { s: s, v: v, a: a, d: a == null || !isFinite(v) ? 0 : v - a }; }), low = W.slice().sort(function (a, b) { return a.d - b.d; })[0];
  var tb = ['A', 'B', 'C'].filter(function (t) { return cur.tiers[t] && cur.tiers[t].ppl && cur.tiers[t].reg; }).sort(function (a, b) { return cur.tiers[b].reg / cur.tiers[b].ppl - cur.tiers[a].reg / cur.tiers[a].ppl; })[0];
  var next = cur.ppl < MIN ? 'ติดต่ออีก ' + (MIN - cur.ppl) + ' คน จึงสรุปผลได้' : low.d < -3 ? low.s[2] + ' เพราะขั้น' + low.s[0] + 'ต่ำกว่าแคมเปญอื่น' : tb ? 'ทำกลุ่ม ' + tb + ' ต่อ เพราะลงทะเบียนมากที่สุดเทียบกับจำนวนที่ติดต่อ' : 'ปรับคำชวน เพราะยังไม่มีคนลงทะเบียน';
  var own = !!S.boot.me.scope, cut = function (l, k) { return own ? l.filter(function (x, i) { return k.indexOf(i) < 0; }) : l; };
  var top = function (a, b, c) { return '<div class="box cream"><div class="m">' + a + '</div><b>' + esc(b) + '</b><div class="m">' + esc(c) + '</div></div>'; };
  return '<section class="pane" style="flex:1;min-width:0" data-s="pf"><h1>สรุปผล</h1><div class="g3">' + top('แคมเปญที่ได้ผลที่สุด', ok[0] ? ok[0].camp.name : 'ยังสรุปไม่ได้', ok[0] ? 'ลงทะเบียน ' + ok[0].rate.toFixed(1) + ' ต่อ 100 คนที่ติดต่อ' : 'ต้องติดต่ออย่างน้อย ' + MIN + ' คน') + top('ช่องทางที่ได้ผลที่สุด', bc ? tr(bc.k) : 'ยังสรุปไม่ได้', bc ? 'ลงทะเบียน ' + bc.rate.toFixed(1) + ' ต่อ 100 คน' : 'ต้องติดต่ออย่างน้อย ' + MIN + ' คนต่อช่องทาง') + top('ควรทำต่อ', next, cur.camp.name) + '</div>' +
    '<div><h2>เทียบแคมเปญ</h2>' + tbl(cut(['แคมเปญ', 'ติดต่อ', 'ถึงตัว', 'ลงทะเบียน', 'ชำระ', 'มางานจริง', 'ลงทะเบียนต่อ 100 คน', 'รับเงิน', 'ค่าใช้จ่าย', 'เหลือ'], [5, 8, 9]), L.map(function (c) { return { hl: c === cur, r: cut(['<button class="link" data-a="pfc|' + c.camp.id + '">' + esc(c.camp.name) + '</button>', n(c.ppl), n(c.ok), n(c.reg), n(c.paid), c.camp.attended ? n(c.camp.attended) : '–', c.ppl < MIN ? '–' : c.rate.toFixed(1), n(c.amt), n(c.cost), n(c.amt - c.cost)], [5, 8, 9]) }; }), 2) + (own ? '<p class="m">ค่าใช้จ่ายและจำนวนคนมางานเป็นของทั้งแคมเปญ จึงแสดงเมื่อเลือกดูลูกค้าทุกคน</p>' : '') + '</div>' +
    '<div><h2>เทียบช่องทาง</h2>' + (CL.length ? tbl(cut(['ช่องทาง', 'คนที่ติดต่อ', 'ลงทะเบียน', 'ลงทะเบียนต่อ 100 คน', 'ค่าใช้จ่าย', 'บาทต่อคนลงทะเบียน'], [4, 5]), CL.map(function (c) { return { r: cut([esc(tr(c.k)), c.ppl ? n(c.ppl) : '–', n(c.reg), c.ppl < MIN ? '–' : c.rate.toFixed(1), n(c.cost), c.reg && c.cost ? n(Math.round(c.cost / c.reg)) : '–'], [4, 5]) }; }), 3) : '<p class="m">ยังไม่มีข้อมูล</p>') + '<p class="m">นับลงทะเบียนให้ช่องทางที่ลูกค้าบอกว่าทำให้ตัดสินใจ ช่องที่ติดต่อไม่ถึง ' + MIN + ' คนยังไม่แสดงอัตรา</p></div>' +
    '<div class="row" style="align-items:flex-start;gap:28px;flex-wrap:wrap"><div style="flex:1 1 300px"><h2>' + esc(cur.camp.name) + '</h2>' + W.map(function (w) { return '<div class="li row"><span class="x">' + w.s[0] + '</span><b class="n">' + (isFinite(w.v) ? w.v.toFixed(0) + '%' : '–') + '</b><span class="m" style="width:150px;text-align:right">' + (w.a == null ? 'ยังไม่มีให้เทียบ' : 'แคมเปญอื่น ' + w.a.toFixed(0) + '%') + '</span></div>'; }).join('') + ['A', 'B', 'C'].map(function (t) { var x = cur.tiers[t] || {}; return '<div class="li row"><span class="x">กลุ่ม ' + t + '</span><b class="n">' + n(x.reg) + ' / ' + n(x.ppl) + '</b><span class="m" style="width:150px;text-align:right">ลงทะเบียน / ติดต่อ</span></div>'; }).join('') + '</div>' +
    '<div class="col" style="flex:1 1 300px"><h2>ข้อมูลที่ต้องใส่เอง</h2><div class="g2">' + inp('att', 'คนมางานจริง', { m: 'numeric' }) + S.pf.channels.map(function (k) { return inp('c:' + k, 'ค่าใช้จ่าย ' + tr(k) + ' (บาท)', { m: 'numeric' }); }).join('') + '</div>' + (cur.spk ? '<p class="m">รวมค่าวิทยากร ' + n(cur.spk) + ' บาทให้แล้ว</p>' : '') + btn('บันทึก', 'costSave', 'pri') + '</div></div></section>';
};
function fillCost(c) { F.att = c.camp.attended || ''; S.pf.channels.forEach(function (k) { F['c:' + k] = (c.ch[k] || {}).cost || ''; }); }
ACT.pfc = function (id) { S.pfc = id; fillCost(S.pf.camps.filter(function (c) { return c.camp.id === id; })[0]); draw(); };
ACT.costSave = function () { var o = {}, id = S.pfc; S.pf.channels.forEach(function (k) { o[k] = num(F['c:' + k]) || '0'; }); call('cost', { id: id, costs: o }).then(function () { return call('update', { id: id, patch: { attended: num(F.att) } }); }).then(function (c) { upCamp(c); toast('บันทึกแล้ว'); return call('perf'); }).then(function (r) { S.pf = r; draw(); }).catch(fail); };

/* ---------- speakers: a talk topic is worked like a campaign, on the inviting side ---------- */
var INV = /*keep*/['รอตอบ', 'ขอรายละเอียดเพิ่ม', 'ตอบรับ', 'ไม่สะดวก'], YES = { 'ตอบรับ': 1, 'บรรยายแล้ว': 1 }/*end*/, PREP = ['ยืนยันเวลาแล้ว', 'ได้ประวัติวิทยากร', 'ได้สไลด์', 'จ่ายค่าวิทยากร'], FIT = ['เคยบรรยายเรื่องนี้', 'ถนัดเรื่องนี้', 'ถนัดเรื่องอื่น'];
var KW = /*keep*/['ที่ดิน', 'ขายฝาก', 'บังคับคดี', 'ประเมิน', 'เศรษฐกิจ', 'ตลาด', 'ลงทุน', 'โครงการ', 'กฎหมาย', 'ภาษี', 'เวลเนส', 'โรงแรม', 'สินเชื่อ', 'ก่อสร้าง', 'ออกแบบ', 'คลังสินค้า', 'คอนโด', 'บ้าน', 'เช่า', 'นายหน้า', 'การเงิน', 'ผังเมือง', 'GIS', 'AI']/*end*/; S.sv = 'invite'; S.tc = '';
function hits(a, b) { a = String(a).toLowerCase(); b = String(b).toLowerCase(); return KW.some(function (k) { k = k.toLowerCase(); return a.indexOf(k) > -1 && b.indexOf(k) > -1; }) || b.split(/[,\s]+/).some(function (w) { return w.length > 3 && a.indexOf(w) > -1; }); }
function talksOf(id) { return S.spk.talks.filter(function (t) { return t.sid === id; }).sort(function (a, b) { return b.y - a.y; }); }
function fit(title, s) { return talksOf(s.id).some(function (t) { return hits(title, t.title); }) ? 0 : hits(title, s.topics) ? 1 : 2; }
function invOf(t, s) { return S.spk.invites.filter(function (i) { return i.tid === t && i.sid === s; })[0]; }
function yes(t) { return S.spk.invites.filter(function (i) { return i.tid === t.id && YES[i.st]; }).length; }
function live(t) { var c = camp(t.cid); return !t.cid || (c && c.status !== 'Closed'); }
function gaps() { return S.spk.topics.filter(function (t) { return live(t) && yes(t) < t.need; }); } /* open topics still short of speakers */
function histS(id) { var l = talksOf(id), s = l.filter(function (t) { return +t.sc; }); return l.length ? 'บรรยาย ' + l.length + ' ครั้ง' + (s.length ? ' · คะแนนเฉลี่ย ' + (s.reduce(function (a, t) { return a + +t.sc; }, 0) / s.length).toFixed(1) : '') : 'ยังไม่มีประวัติบรรยาย'; }
function takeSpk(r) { S.spk = r; S.ik = ''; r.speakers.forEach(function (s) { F['topics:' + s.id] = s.topics; }); }
function spk() { draw(); return call('spk').then(function (r) { takeSpk(r); draw(); }).catch(function (e) { if (!S.spk) S.spk = { speakers: [], topics: [], invites: [], talks: [] }; fail(e); }); }
/* What the page shows now: the topic, the ranked speakers and the one picked. */
function spkNow() {
  var D = S.spk, o = {};
  if (S.sv === 'list') { var q = (S.sq || '').toLowerCase(); o.L = D.speakers.filter(function (s) { return !q || (s.name + s.company + s.topics + talksOf(s.id).map(function (t) { return t.title; }).join(' ')).toLowerCase().indexOf(q) > -1; }); }
  else {
    o.T = D.topics.filter(function (t) { return !S.tc || t.cid === S.tc; }); var t = o.t = by(o.T, S.tk) || o.T[0], R = function (s) { var i = invOf(t.id, s.id); return i ? (YES[i.st] ? 0 : i.st === /*keep*/'ไม่สะดวก'/*end*/ ? 9 : 1) : 2 + fit(t.title, s); };
    o.L = t ? D.speakers.slice().sort(function (a, b) { return R(a) - R(b); }) : [];
  }
  o.s = by(D.speakers, S.sp) || o.L[0]; return o;
}
VIEW.speak = function () {
  if (!S.spk) return wait('กำลังเปิดข้อมูลวิทยากร…');
  var D = S.spk, o = spkNow(), sp = o.s, t = o.t, tabs = '<h1>วิทยากร</h1><div class="g2">' + chip('เชิญบรรยาย', S.sv === 'invite', 'sv|invite') + chip('รายชื่อและประวัติ', S.sv === 'list', 'sv|list') + '</div>';
  if (S.sv === 'list') return '<section class="list"><div class="hd">' + tabs + btn('+ เพิ่มวิทยากร', 'sAdd', 'gold') + '<input class="i" type="search" data-k="sq" aria-label="ค้นหาวิทยากร" placeholder="ชื่อ บริษัท หรือหัวข้อ" value="' + esc(S.sq) + '"></div><div class="sc" data-s="sl2">' + (o.L.map(function (s) { return srow(s, s.topics, histS(s.id), sp); }).join('') || '<p class="cs m">ยังไม่มีวิทยากรในรายชื่อ เพิ่มเอง หรือกด “ตั้งเป็นวิทยากร” จากหน้าลูกค้า</p>') + '</div></section><section class="pane mid" data-s="sd">' + back() + (S.sAdd ? sForm() : sp ? sHead(sp) + '<div class="row" style="align-items:flex-end">' + inp('topics:' + sp.id, 'หัวข้อที่ถนัด คั่นด้วยจุลภาค', { c: 'x' }) + btn('บันทึก', 'sTopics|' + sp.id) + '</div>' + history(sp, true) + '<div><h2>เชิญไปบรรยาย</h2>' + (D.topics.filter(live).map(function (t) { var i = invOf(t.id, sp.id); return '<div class="li row"><span class="x"><b>' + esc(t.title) + '</b><span class="m" style="display:block">' + esc(i ? tr(i.st) : FIT[fit(t.title, sp)]) + '</span></span>' + btn('เปิด', 'sTo|' + t.id) + '</div>'; }).join('') || '<p class="m">ยังไม่มีหัวข้อที่เปิดอยู่</p>') + '</div>' : '<p class="m">เพิ่มวิทยากรคนแรกเพื่อเริ่มใช้หน้านี้</p>') + '</section>';
  if (t) S.tk = t.id; if (sp && t && S.ik !== t.id + sp.id) fillInv(t, sp);
  var top = '<section class="list"' + (innerWidth > 759 ? ' style="width:270px"' : '') + '><div class="hd">' + tabs + btn('+ เปิดหัวข้อบรรยาย', 'tNew', 'gold') + campSel(S.tc, 'tc', 'ทุกแคมเปญ') + '</div><div class="sc" data-s="tl"><div class="cs">' + (o.T.map(function (x) { var y = yes(x), w = D.invites.filter(function (i) { return i.tid === x.id && /^(รอตอบ|ขอ)/.test(i.st); }).length; return '<button class="cc" data-a="tk|' + x.id + '" aria-pressed="' + (x === t && !S.tn) + '"><b>' + esc(x.title) + '</b><span class="m" style="display:block">' + esc((camp(x.cid) || { name: 'ยังไม่ผูกแคมเปญ' }).name) + '</span><span class="b ' + (y >= x.need ? 'ok' : 'warn') + '" style="font-size:14px">' + (y >= x.need ? 'ครบแล้ว ' : '') + 'ตอบรับ ' + y + ' จาก ' + x.need + ' คน' + (w ? ' · รอตอบ ' + w : '') + '</span></button>'; }).join('') || '<p class="m">ยังไม่มีหัวข้อบรรยาย</p>') + '</div></div></section>';
  if (S.tn || !t) return top + '<section class="pane mid"><div class="col" style="max-width:720px">' + back() + (S.tn ? '<h1>เปิดหัวข้อบรรยาย</h1>' + inp('ttitle', 'หัวข้อบรรยาย', { p: 'เช่น วิธีประเมินราคาที่ดิน' }) + '<b>ใช้ในแคมเปญ</b><div class="chips">' + pick('tcid', openCamps().map(function (c) { return [c.id, c.name]; }).concat([['', 'ยังไม่ผูกแคมเปญ']])) + '</div><div class="g2">' + inp('twhen', 'ช่วงเวลา', { p: '13:00–14:30 ใส่ทีหลังได้' }) + inp('tneed', 'ต้องการวิทยากร (คน)', { m: 'numeric' }) + '</div><div>' + btn('เปิดหัวข้อและเริ่มเชิญ', 'tSave', 'pri big') + '</div>' : '<h1>เริ่มเชิญวิทยากร</h1><p>เปิดหัวข้อบรรยายก่อน แล้วระบบจะเรียงวิทยากรที่ตรงกับหัวข้อให้</p><div>' + btn('+ เปิดหัวข้อบรรยาย', 'tNew', 'gold') + '</div>') + '</div></section>';
  var head = '<div><h2>' + esc(t.title) + '</h2><div class="m">' + esc([(camp(t.cid) || {}).name, t.when, 'ต้องการ ' + t.need + ' คน'].filter(Boolean).join(' · ')) + '</div></div>', cand = o.L.map(function (s) { var i = invOf(t.id, s.id); return srow(s, i ? tr(i.st) + (i.next ? ' · ติดตาม ' + dt(i.next) : '') : 'ยังไม่เชิญ · ' + FIT[fit(t.title, s)], histS(s.id), sp); }).join('') + '<div class="cs">' + btn('เพิ่มวิทยากรใหม่', 'sAdd') + '</div>', body = S.sAdd ? sForm() : sp ? sHead(sp, t) + invite(t, sp) + history(sp) : '<p class="m">เพิ่มวิทยากรคนแรกเพื่อเริ่มเชิญ</p>';
  /* narrow screens: the candidates sit above the picked speaker instead of in a third column */
  if (innerWidth < 1100) return top + '<section class="pane mid" data-s="iv">' + back() + head + (S.sAdd ? '' : '<div class="card" style="padding:0;max-height:260px;overflow-y:auto" data-s="cand">' + cand + '</div>') + body + '</section>';
  return top + '<section class="list" style="width:270px;background:#fff"><div class="hd">' + head + '</div><div class="sc" data-s="cand">' + cand + '</div></section><section class="pane mid" data-s="iv">' + body + '</section>';
};
function srow(s, a, b, cur) { return '<button class="pr" data-a="sp|' + s.id + '" aria-pressed="' + (cur === s) + '"><span class="x"><span class="nm">' + (s.pid ? medal(s.pid) : '') + '<span>' + esc(s.name) + '</span></span><span style="display:block;font-size:14px">' + esc(a) + '</span><span class="m">' + esc(b) + '</span></span></button>'; }
function sHead(s, t) {
  var c = S.sc && S.sc.id === s.id && S.sc;
  return '<div><h1 class="md">' + (s.pid ? medal(s.pid) : '') + '<span>' + esc(s.name) + '</span></h1><div class="m">' + esc([s.position, s.company].filter(Boolean).join(' · ')) + '</div></div>' + (s.stop ? '<div class="box red">คนนี้ขอไม่ให้ติดต่อ</div>' : (t ? '<div class="box cream"><b>' + FIT[fit(t.title, s)] + '</b><p>“' + esc(invText(t, s)) + '”</p></div>' : '') + '<div class="g3">' + btn('โทร', 'sCall', 'pri') + btn('LINE', 'sLine') + btn('นัดผ่าน SLOQ', 'sSloq') + '</div>' + (c ? '<div class="b">' + (telLinks(c.mobile) || 'ไม่มีเบอร์') + (c.email ? ' · ' + esc(c.email) : '') + (c.line ? ' · LINE ' + esc(c.line) : '') + '</div>' : '')) + (s.pid ? '<div class="row box"><span class="x">เป็นลูกค้าของเราด้วย ใช้ประวัติชุดเดียวกัน</span>' + btn('ดูข้อมูลลูกค้า', 'sCust|' + s.pid) + '</div>' : '');
}
/*keep*/function invText(t, s) { var c = camp(t.cid); return 'เรียนเชิญ ' + s.name + ' บรรยายหัวข้อ “' + t.title + '”' + (c ? ' ในงาน ' + c.name + (c.date ? ' วันที่ ' + dt(c.date, 1) : '') : '') + (t.when ? ' เวลา ' + t.when : '') + ' จัดโดย MeBhumi Advisory ครับ'; }
/*end*/function fillInv(t, s) { var i = invOf(t.id, s.id) || {}; S.ik = t.id + s.id; F.ist = i.st || ''; F.inext = i.next || ''; F.ifee = i.fee || ''; F.inote = i.note || ''; S.prep = Object.assign({}, i.prep); S.dn = false; S.sc = null; }
function invite(t, s) {
  var i = invOf(t.id, s.id), d = today(); if (i && i.st === /*keep*/'บรรยายแล้ว'/*end*/) return '<div class="box b">บรรยายหัวข้อนี้เสร็จแล้ว ผลอยู่ในประวัติด้านล่าง</div>'; if (s.stop && !i) return '';
  return '<div class="col"><h2>คำตอบของวิทยากร</h2><div class="g2">' + pick('ist', INV) + '</div>' + (/^(รอตอบ|ขอ)/.test(F.ist) ? '<b>ติดตามอีกครั้ง</b><div class="g3">' + pick('inext', [[plus(d, 1), 'พรุ่งนี้'], [plus(d, 3), '3 วัน'], [plus(d, 7), '7 วัน']]) + '</div>' : F.ist === /*keep*/'ตอบรับ'/*end*/ ? '<b>เตรียมงาน</b><div class="g2">' + PREP.map(function (x, k) { return chip((S.prep[k] ? '✓ ' : '') + x, S.prep[k], 'prep|' + k); }).join('') + '</div>' : '') + '<div class="g2">' + inp('ifee', 'ค่าวิทยากร (บาท)', { m: 'numeric' }) + inp('inote', 'โน้ต') + '</div><div class="row">' + btn('บันทึกการเชิญ', 'iSave', 'pri', F.ist ? '' : ' disabled') + (i && i.st === /*keep*/'ตอบรับ'/*end*/ && !S.dn ? btn('บรรยายเสร็จแล้ว', 'dn') : '') + '</div></div>' +
    (S.dn ? '<div class="box col"><h2>บันทึกผลการบรรยาย</h2>' + inp('dN', 'จำนวนผู้ฟัง (คน)', { m: 'numeric' }) + '<b>คะแนน</b><div class="chips">' + pick('dS', ['1', '2', '3', '4', '5']) + '</div>' + inp('dT', 'สิ่งที่ควรจำไว้สำหรับครั้งหน้า') + '<div class="row">' + btn('เก็บเข้าประวัติ', 'dnSave', 'pri') + btn('ยกเลิก', 'dnOff') + '</div></div>' : '') +
    (i && i.log.length ? '<div><h2>ประวัติการเชิญหัวข้อนี้</h2>' + i.log.map(function (x) { return '<div class="li"><b>' + esc(tr(x[0])) + '</b><div class="m">' + dt(x[1]) + '</div></div>'; }).join('') + '</div>' : '');
}
function history(s, add) {
  var l = talksOf(s.id);
  return '<div><div class="row"><h2 class="x">ประวัติการบรรยาย</h2>' + (add && !S.hn ? btn('+ เพิ่มประวัติเก่า', 'hAdd') : '') + '</div><div class="m">' + histS(s.id) + '</div>' + (S.hn && add ? '<div class="box col"><div class="g2">' + inp('hT', 'หัวข้อที่บรรยาย') + inp('hE', 'ชื่องาน') + inp('hY', 'ปี พ.ศ.', { m: 'numeric' }) + inp('hN', 'ผู้ฟัง (คน)', { m: 'numeric' }) + '</div><b>คะแนน เว้นได้</b><div class="chips">' + pick('hS', ['1', '2', '3', '4', '5']) + '</div><div class="row">' + btn('บันทึกประวัติ', 'hSave', 'pri') + btn('ยกเลิก', 'hOff') + '</div></div>' : '') +
    (l.length ? '<table><thead><tr><th>หัวข้อและงาน</th><th>ผู้ฟัง</th><th>คะแนน</th></tr></thead><tbody>' + l.map(function (t) { return '<tr><td><b>' + esc(t.title) + '</b><div class="m">' + esc([t.ev, 'พ.ศ. ' + (+t.y - 543 + YR)].filter(Boolean).join(' · ')) + '</div>' + (t.note ? '<div style="font-size:14px">' + esc(t.note) + '</div>' : '') + '</td><td>' + (+t.n ? n(t.n) : '–') + '</td><td><b>' + (+t.sc || '–') + '</b></td></tr>'; }).join('') + '</tbody></table>' : '') + '</div>';
}
function sForm() { return '<h1>เพิ่มวิทยากร</h1>' + (F.spid ? '<div class="box">ผูกกับลูกค้า <b>' + esc(F.sname) + '</b> ไม่สร้างรายซ้ำ</div>' : '<p class="m">ถ้าเป็นลูกค้าอยู่แล้ว ให้กด “ตั้งเป็นวิทยากร” จากหน้ารายชื่อลูกค้า</p><div class="g2">' + inp('sname', 'ชื่อ นามสกุล') + inp('scomp', 'บริษัทหรือสังกัด') + inp('spos', 'ตำแหน่ง') + inp('smob', 'มือถือ', { m: 'tel' }) + inp('smail', 'อีเมล', { m: 'email' }) + inp('sline', 'LINE ID') + '</div>') + inp('stop', 'หัวข้อที่ถนัด คั่นด้วยจุลภาค', { p: 'เช่น ที่ดิน, กฎหมาย' }) + '<div class="row">' + btn('บันทึกวิทยากร', 'sSave', 'pri big') + btn('ยกเลิก', 'sOff') + '</div>'; }
function did(t) { return function () { toast(t); return spk(); }; }
ACT.sv = function (v) { S.sv = v; S.sAdd = S.tn = S.hn = S.open = false; S.sc = null; draw(); };
ACT.tc = function (v) { S.tc = v; S.tk = S.sp = ''; draw(); };
ACT.tk = function (v) { S.tk = v; S.sp = ''; S.tn = S.sAdd = false; S.open = true; draw(); };
ACT.sp = function (id) { S.sp = id; S.sAdd = S.hn = false; S.sc = null; S.open = true; draw(); };
ACT.tNew = function () { S.tn = true; S.sAdd = false; S.open = true; F.ttitle = F.twhen = ''; F.tneed = '1'; F.tcid = S.tc || (openCamps()[0] || { id: '' }).id; draw(); };
ACT.tSave = function () { if (!F.ttitle.trim()) return toast('ใส่หัวข้อบรรยายก่อน'); call('spkTopic', { title: F.ttitle, cid: F.tcid, when: F.twhen, need: F.tneed, uid: uid() }).then(function (r) { S.tn = false; S.tk = r.id; S.sp = ''; if (S.tc && S.tc !== F.tcid) S.tc = ''; }).then(did('เปิดหัวข้อแล้ว เริ่มเชิญคนบนสุดได้เลย')).catch(fail); };
ACT.sAdd = function () { S.sAdd = true; S.tn = false; S.open = true; ['spid', 'sname', 'scomp', 'spos', 'smob', 'smail', 'sline', 'stop'].forEach(function (k) { F[k] = ''; }); draw(); };
ACT.sOff = function () { S.sAdd = false; draw(); };
ACT.sSave = function () { if (!F.sname.trim()) return toast('ใส่ชื่อก่อน'); call('spkSave', { pid: F.spid, name: F.sname, company: F.scomp, position: F.spos, mobile: F.smob, email: F.smail, line: F.sline, topics: F.stop, uid: uid() }).then(function (r) { S.sAdd = false; S.sp = r.id; S.pc = {}; }).then(did('บันทึกวิทยากรแล้ว')).catch(fail); };
ACT.sTopics = function (id) { call('spkSave', { id: id, topics: F['topics:' + id] }).then(did('บันทึกแล้ว')).catch(fail); };
ACT.sTo = function (t) { S.sp = spkNow().s.id; S.sv = 'invite'; S.tk = t; S.tc = ''; S.open = true; draw(); };
ACT.sCust = function (id) { cust(id, spkNow().s.name); };
function contact(f) {
  var s = spkNow().s; if (!s.pid) { S.sc = s; draw(); return f(s); }
  call('person', { id: s.pid }).then(function (r) { var p = r.person; S.sc = { id: s.id, name: p.name, mobile: p.mobile, email: p.email, line: p.line_id, position: p.position, company: p.company }; draw(); call('reveal', { id: s.pid }).catch(function () { }); f(S.sc); }).catch(fail);
}
function waitInv() { if (S.sv === 'invite' && !F.ist) { F.ist = /*keep*/'รอตอบ'/*end*/; F.inext = plus(today(), 3); draw(); toast('ส่งแล้วกดบันทึกการเชิญ'); } }
ACT.sCall = function () { contact(function (c) { var t = tels(c.mobile)[0]; if (t) location.href = 'tel:' + t; else toast('ยังไม่มีเบอร์ของคนนี้'); }); };
ACT.sLine = function () { var o = spkNow(); lineShare(o.t ? invText(o.t, o.s) : /*keep*/'สวัสดีครับ '/*end*/ + o.s.name); waitInv(); };
ACT.sSloq = function () { var s = spkNow().s; sloq(s, /*keep*/'เชิญบรรยาย × '/*end*/ + s.name); waitInv(); };
ACT.prep = function (k) { if (S.prep[k]) delete S.prep[k]; else S.prep[k] = 1; draw(); };
ACT.iSave = function () { var o = spkNow(); S.sp = o.s.id; call('spkInvite', { tid: o.t.id, sid: o.s.id, st: F.ist, next: /^(รอตอบ|ขอ)/.test(F.ist) ? F.inext : '', fee: num(F.ifee), note: F.inote, prep: S.prep, uid: uid() }).then(function () { S.ik = ''; S.pc = {}; }).then(did('บันทึกการเชิญแล้ว')).catch(fail); };
ACT.dn = function () { S.dn = true; F.dN = F.dS = F.dT = ''; draw(); };
ACT.dnOff = function () { S.dn = false; draw(); };
ACT.dnSave = function () { if (!F.dS) return toast('ให้คะแนนก่อน'); var o = spkNow(); S.sp = o.s.id; call('spkDone', { tid: o.t.id, sid: o.s.id, n: num(F.dN), sc: F.dS, note: F.dT, uid: uid() }).then(function () { S.dn = false; S.ik = ''; }).then(did('เก็บเข้าประวัติการบรรยายแล้ว')).catch(fail); };
ACT.hAdd = function () { S.hn = true; F.hT = F.hE = F.hN = F.hS = ''; F.hY = String(+today().slice(0, 4) + YR); draw(); };
ACT.hOff = function () { S.hn = false; draw(); };
ACT.hSave = function () { if (!F.hT.trim()) return toast('ใส่หัวข้อที่บรรยายก่อน'); var id = spkNow().s.id; call('talkAdd', { sid: id, title: F.hT, ev: F.hE, y: String(+F.hY + 543 - YR), n: num(F.hN), sc: F.hS, uid: uid() }).then(function () { S.hn = false; S.sp = id; }).then(did('เพิ่มประวัติแล้ว')).catch(fail); };
/* A comparison table. On a phone the axes are swapped: each measure is a row, each campaign or channel a column, at most `k` columns at a time, so nothing scrolls sideways. */
function tbl(head, rows, k) {
  if (!small()) return '<div class="tw"><table><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (x) { return '<tr class="' + (x.hl ? 'hl' : '') + '">' + x.r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  if (k > 2 && rows.some(function (x) { return x.r.slice(1).some(function (c) { return String(c).length > 7; }); })) k = 2; /* long amounts need wider columns */
  var o = ''; k = Math.min(k, rows.length);
  for (var i = 0; i < rows.length; i += k) {
    var g = rows.slice(i, i + k); while (g.length < k) g.push({ r: [] });
    o += '<table class="flip c' + k + '"><thead><tr><td></td>' + g.map(function (x) { return '<th scope="col"' + (x.hl ? ' class="hl"' : '') + '>' + (x.r[0] || '') + '</th>'; }).join('') + '</tr></thead><tbody>' + head.slice(1).map(function (h, m) { return '<tr><th scope="row">' + h + '</th>' + g.map(function (x) { return '<td' + (x.hl ? ' class="hl"' : '') + '>' + (x.r[m + 1] || '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }
  return o;
}

/* ---------- accounts ---------- */
function acct() { draw(); return call('users').then(function (r) { S.ac = r; draw(); }).catch(fail); }
VIEW.acct = function () {
  var a = S.ac; if (!a) return wait('กำลังเปิดบัญชี…');
  var roles = Object.keys(a.roles).filter(function (k) { return k !== 'owner'; }).map(function (k) { return [k, tr(a.roles[k])]; });
  return '<div class="split mid"><section class="pane mid" data-s="ac"><h1>บัญชีและสิทธิ์</h1>' + (a.team || !a.admin ? '' : '<div class="box cream">ตอนนี้เข้าใช้ได้เฉพาะ Top และบัญชีสิทธิ์เต็ม บทบาทอื่นเพิ่มเตรียมไว้ก่อนได้ แต่ระบบจะยังไม่ให้เข้าจนกว่าจะเปิดช่วงถัดไป</div>') +
    a.users.map(function (u) { return '<div class="card col"><div class="row uh" style="flex-wrap:wrap"><span class="x"><b>' + esc(u.name) + '</b> · ' + esc(tr(a.roles[u.role])) + '<span class="m" style="display:block;overflow-wrap:anywhere">' + esc(u.email) + '</span></span><label class="f us">แสดงลูกค้าของ<select data-c="scope" data-i="' + u.id + '">' + [['', 'ทุกคน', a.owners.reduce(function (k, o) { return k + o[2]; }, 0)]].concat(a.owners).map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (u.scope || '') ? ' selected' : '') + '>' + esc(tr(o[1])) + ' (' + n(o[2]) + ')</option>'; }).join('') + '</select></label>' + (!a.admin || u.role === 'owner' ? '' : u.status === 'active' ? btn('ระงับ', 'uSet|' + u.id + '|suspended') : '<span class="bad">ระงับอยู่</span>' + btn('เปิดใช้', 'uSet|' + u.id + '|active')) + '</div>' + u.devices.map(function (d) { return '<div class="row"><span class="x">' + esc(tr(d.label)) + (d.here ? ' (เครื่องนี้)' : '') + '<span class="m" style="display:block">ใช้ล่าสุด ' + dt(d.seen) + (d.status === 'waiting' ? ' · รออนุมัติ' : '') + '</span></span>' + (d.status === 'waiting' ? btn('อนุมัติ', 'dSet|' + d.id + '|approved', 'pri') : '') + (d.here ? '' : btn('ถอนเครื่อง', 'dSet|' + d.id + '|removed')) + '</div>'; }).join('') + '</div>'; }).join('') +
    '<p class="m">เลือกชื่อแล้ว ทุกหน้าและไฟล์ Excel ของบัญชีนั้นแสดงเฉพาะลูกค้าที่คนนั้นรับผิดชอบ เปลี่ยนกลับเป็น “ทุกคน” ได้ตลอด' + (a.admin ? '' : ' บัญชีอื่น Top เป็นคนตั้ง') + '</p>' + ownCard(a) + demoCard() + (!a.admin ? '' : '<div><h2>บันทึกการใช้งาน</h2>' + a.log.map(function (l) { return '<div class="li"><b>' + esc(tr(l.action)) + '</b> ' + esc(tr(l.detail)) + '<div class="m">' + dt(l.at) + ' · ' + esc(l.user) + '</div></div>'; }).join('') + '</div>') + '</section>' +
    '<section class="pane side"><h2>' + /*keep*/'ภาษา / Language'/*end*/ + '</h2><div class="g2">' + langChips() + '</div><h2 style="padding-top:14px">เปิดใช้บนเครื่องอื่น</h2><p class="m">ขอรหัส แล้วใส่ในหน้าเข้าใช้ของอีกเครื่อง หรือของไอคอนบนหน้าจอโฮม</p>' + (S.code ? '<div class="box cream" style="font-size:26px;font-weight:700;letter-spacing:3px;text-align:center">' + S.code + '</div><p class="m">ใช้ได้ครั้งเดียว ภายใน 5 นาที อย่าส่งให้คนอื่น</p>' : '') + btn(S.code ? 'ขอรหัสใหม่' : 'ขอรหัส', 'pair') + (!a.admin ? '' : '<h2 style="padding-top:14px">เพิ่ม Gmail</h2>' + inp('uname', 'ชื่อ') + inp('umail', 'Gmail', { m: 'email' }) + '<b>บทบาท</b><div class="g2">' + pick('urole', roles) + '</div>' + btn('เพิ่มบัญชี', 'uAdd', 'pri big')) + '<div style="padding-top:14px">' + btn('ออกจากระบบเครื่องนี้', 'signOut', 'w') + '</div></section></div>';
};
ACT.uAdd = function () { if (!F.urole) return toast('เลือกบทบาทก่อน'); call('userAdd', { name: F.uname, email: F.umail, role: F.urole }).then(function () { F.uname = F.umail = F.urole = ''; toast('เพิ่มบัญชีแล้ว'); acct(); }).catch(fail); };
ACT.uSet = function (id, st) { call('userSet', { id: id, status: st }).then(function () { toast(st === 'active' ? 'เปิดใช้แล้ว' : 'ระงับแล้ว มีผลทันที'); acct(); }).catch(fail); };
ACT.dSet = function (id, st) { call('deviceSet', { id: id, status: st }).then(function () { toast(st === 'removed' ? 'ถอนเครื่องแล้ว' : 'อนุมัติแล้ว'); acct(); }).catch(fail); };
ACT.pair = function () { call('pair').then(function (r) { S.code = r.code.slice(0, 4) + '-' + r.code.slice(4); draw(); clearTimeout(ACT.pair.t); ACT.pair.t = setTimeout(function () { S.code = ''; if (S.scr === 'acct') draw(); }, 3e5); }).catch(fail); };

/* ---------- who follows up whom ---------- */
function ownCard(a) {
  var t = a.owners.reduce(function (k, o) { return k + o[2]; }, 0);
  return '<div class="card col"><h2>ผู้รับผิดชอบลูกค้า</h2><div class="kp k4">' + a.owners.map(function (o) { return '<div><span>' + esc(tr(o[1])) + '</span><b>' + n(o[2]) + '</b><span>' + pc(o[2], t) + '</span></div>'; }).join('') + '</div>' + (a.admin ? '<div>' + btn('กำหนดผู้รับผิดชอบ', 'own', 'pri') + '</div>' : '') + '</div>';
}
ACT.own = function () { S.scr = 'own'; S.of = '-'; S.og = ''; S.oq = ''; S.on = {}; S.ob = null; S.oa = null; draw(); ownLoad(); };
function ownLoad() {
  call('names', { all: 1 }).then(function (r) { S.oa = r.rows.map(function (x) { var c = r.co[x[3]]; return { id: x[0], name: x[1], company: c, priority: x[4], own: x[7] || '-', h: (x[1] + ' ' + c + ' ' + x[2] + ' ' + x[0]).toLowerCase() }; }); ownList(); draw(); }).catch(fail);
}
function ownList() { var w = S.oq.toLowerCase().split(/\s+/).filter(Boolean); S.rows = (S.oa || []).filter(function (o) { return (!S.of || o.own === S.of) && (!S.og || o.priority === S.og) && w.every(function (x) { return o.h.indexOf(x) > -1; }); }); S.total = S.rows.length; }
function ownOn() { return S.rows.filter(function (o) { return S.on[o.id]; }); }
VIEW.own = function () {
  if (!S.oa) return '<section class="pane" style="flex:1"><h1>กำหนดผู้รับผิดชอบ</h1>' + wait('กำลังเปิดรายชื่อทั้งหมด…') + '</section>';
  var on = ownOn().length, all = S.rows.length, O = S.boot.owners, sel = function (act, l, v, lab) { return '<select class="i" aria-label="' + lab + '" data-c="' + act + '">' + l.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>'; };
  return '<section class="list big"><div class="hd"><div class="row"><h1 class="x" style="display:block">กำหนดผู้รับผิดชอบ</h1>' + btn('กลับ', 'go|acct') + '</div><input class="i" type="search" data-k="oq" aria-label="ค้นหาลูกค้า" placeholder="ชื่อ บริษัท หรือตำแหน่ง" value="' + esc(S.oq) + '"><div class="g2">' + sel('of', [['', 'เจ้าของเดิม: ทุกคน']].concat(O.map(function (o) { return [o[0], 'เจ้าของเดิม: ' + tr(o[1])]; })), S.of, 'เจ้าของเดิม') + sel('og', [['', 'ทุกเกรด'], ['A', 'เกรด A'], ['B', 'เกรด B'], ['C', 'เกรด C']], S.og, 'เกรด') + '</div><div class="row"><b class="x">เลือก ' + n(on) + ' จาก ' + n(all) + ' ราย</b>' + btn(on && on === all ? 'เอาออกทั้งหมด' : 'เลือกทั้งหมด', 'ownAll', '', all ? '' : ' disabled') + '</div></div><div class="sc" data-s="ow">' +
    (all ? vlist(function (r) { return '<label class="pr" style="height:' + rowH() + 'px"><input type="checkbox" class="ck" data-c="ownT" data-i="' + r.id + '"' + (S.on[r.id] ? ' checked' : '') + '><span class="x"><span class="nm"><span>' + esc(r.name) + '</span></span><span class="m">' + esc(r.company) + '</span></span><span class="sta">' + esc(r.priority) + '<br>' + esc(ownName(r.own)) + '</span></label>'; }) : '<p class="cs m">ไม่พบรายชื่อที่ตรง ลองคำสั้นลง หรือเอาตัวกรองออก</p>') + '</div><div class="dock on">' +
    (S.ob ? '<b>' + esc(ownSay(S.ob)) + '</b><div class="row">' + btn(S.busy === 'own' ? 'กำลังบันทึก…' : 'ยืนยัน', 'ownGo', 'pri x', S.busy === 'own' ? ' disabled' : '') + btn('ยกเลิก', 'ownNo') + '</div>'
      : '<span class="m">ให้รายที่เลือกเป็นของ</span><div class="row">' + O.map(function (o) { return btn(tr(o[1]), 'ownTo|' + o[0], 'x', on ? '' : ' disabled'); }).join('') + '</div>' + btn('แบ่งเท่า ๆ กันให้ 3 คน', 'ownTo|=', 'w', on > 2 ? '' : ' disabled')) + '</div></section>';
};
function ownSay(s) { return 'เปลี่ยนเป็น ' + S.boot.owners.filter(function (o) { return s[o[0]]; }).map(function (o) { return tr(o[1]) + ' ' + n(s[o[0]].length) + ' ราย'; }).join(' · '); }
ACT.of = function (v) { S.of = v; S.on = {}; S.ob = null; ownList(); toTop('ow'); draw(); };
ACT.og = function (v) { S.og = v; S.on = {}; S.ob = null; ownList(); toTop('ow'); draw(); };
ACT.ownT = function (v, el) { if (el.checked) S.on[el.dataset.i] = 1; else delete S.on[el.dataset.i]; S.ob = null; draw(); };
ACT.ownAll = function () { var l = ownOn(), all = l.length === S.rows.length; S.on = {}; if (!all) S.rows.forEach(function (o) { S.on[o.id] = 1; }); S.ob = null; draw(); };
/* Even split: people of one company stay together, the biggest companies are dealt out first, each to whoever has the fewest so far. */
function split3(l) {
  var by = {}, out = { D: [], T: [], N: [] }; l.forEach(function (o) { var k = o.company || o.id; (by[k] = by[k] || []).push(o.id); });
  Object.keys(by).sort(function (a, b) { return by[b].length - by[a].length; }).forEach(function (k) { var g = by[k], big = g.length > l.length / 6; (big ? g.map(function (x) { return [x]; }) : [g]).forEach(function (p) { var t = ['D', 'T', 'N'].sort(function (a, b) { return out[a].length - out[b].length; })[0]; out[t] = out[t].concat(p); }); }); return out;
}
ACT.ownTo = function (o) { var l = ownOn(); if (!l.length) return; if (o === '=') S.ob = split3(l); else { S.ob = {}; S.ob[o] = l.map(function (x) { return x.id; }); } draw(); };
ACT.ownNo = function () { S.ob = null; draw(); };
function ownSend(set, t, undo) {
  S.busy = 'own'; draw(); return call('owners', { set: set }).then(function (r) { S.busy = ''; S.ob = null; S.on = {}; S.ix = null; S.pc = {}; S.was = undo ? null : r.was; if (r.owners) S.boot.owners = r.owners; toast(t.replace('#', n(r.n)), undo || !r.n ? '' : 'เลิกทำ', 'ownUndo'); ownLoad(); }).catch(fail);
}
ACT.ownGo = function () { if (S.ob && S.busy !== 'own') ownSend(S.ob, 'เปลี่ยนผู้รับผิดชอบแล้ว # ราย'); };
ACT.ownUndo = function () { toast(''); if (S.was) ownSend(S.was, 'คืนผู้รับผิดชอบเดิมแล้ว # ราย', true); };

/* ---------- sign-in ---------- */
/* Inside Stratcom's Marq tab: Stratcom's own sign-in is used, so there is no second one. */
var HOST = null; try { HOST = /[?&]in=stratcom/.test(location.search) && parent !== window && parent.marqEnter ? parent : null; } catch (e) { }
function login(msg) {
  if (HOST && !login.asked) { login.asked = true; return HOST.marqEnter(AUTH.device, label()).then(function (r) { AUTH.session = r.session; return DB.set('session', r.session).then(boot); }).then(function () { login.asked = false; }, function (e) { signPage((e && e.message) || msg); }); }
  signPage(msg);
}
function signPage(msg) {
  uncover(); S.boot = null; var home = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  $('#app').innerHTML = '<div class="login"><div class="l"><img src="icons/logo-full.png" alt="MeBhumi Advisory" width="180"><div><div class="cv-name">Marq <span>by MeBhumi</span></div><p class="tagline" style="padding-top:14px;font-size:20px">Decisions worth <b>the risk.</b></p></div></div><div class="r"><div class="chips" style="justify-content:flex-end">' + langChips() + '</div><h1>ลงชื่อเข้าใช้ด้วย Google</h1><p class="m">เข้าได้เฉพาะบัญชีที่ Top เพิ่มไว้</p>' + (msg ? '<div class="box red" role="alert">' + esc(tr(msg)) + '</div>' : '') + '<div id="gbtn" style="min-height:44px"></div><div class="col" style="padding-top:18px"><h2>' + (home ? 'หรือเข้าใช้ด้วยรหัสจากอีกเครื่อง' : 'มีรหัสย้ายเครื่อง') + '</h2><p class="m">ขอรหัสจากเครื่องที่เข้าใช้แล้ว ในหน้าบัญชีและสิทธิ์</p><div class="row"><input class="i" id="code" aria-label="รหัสย้ายเครื่อง" placeholder="ABCD-2345" autocapitalize="characters" autocomplete="one-time-code" style="max-width:220px;letter-spacing:2px"><button class="btn pri" data-a="codeIn">เข้าใช้</button></div></div></div></div>';
  new Promise(function (res, rej) { if (window.google && google.accounts) return res(); var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }).then(function () {
    google.accounts.id.initialize({ client_id: CFG.clientId, callback: function (r) { enter({ token: r.credential }); } });
    if ($('#gbtn')) google.accounts.id.renderButton($('#gbtn'), { theme: 'filled_blue', size: 'large', shape: 'pill', locale: LANG, width: 300 });
  }).catch(function () { if ($('#gbtn')) $('#gbtn').innerHTML = '<p class="bad">เปิดหน้าล็อกอินของ Google ไม่ได้ ตรวจอินเทอร์เน็ตแล้วเปิดแอปใหม่</p>'; });
}
function enter(b) { b.name = label(); toast('กำลังเข้าใช้'); return post(b).then(function (r) { AUTH.session = r.session; toast(''); return DB.set('session', r.session).then(boot); }).catch(function (e) { toast(''); login(e.message); }); }
ACT.codeIn = function () { var c = $('#code').value.trim(); if (c.replace(/[^a-z0-9]/gi, '').length < 8) return toast('ใส่รหัส 8 ตัว'); enter({ code: c }); };

/* ---------- events ---------- */
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[data-a]'); if (!b || b.disabled) return; var p = b.dataset.a.split('|'), f = ACT[p.shift()]; if (f) f.apply(null, p); });
document.addEventListener('change', function (e) { var c = e.target.dataset.c; if (c) ACT[c](e.target.value, e.target); else if (e.target.dataset.f === 'next') draw(); });
document.addEventListener('input', function (e) {
  var d = e.target.dataset; if (d.f) { F[d.f] = e.target.value; if (d.f === 'amt' && $('#cmp')) $('#cmp').outerHTML = cmp(by(S.sl, S.sid)); }
  if (d.k === 'cq') { S.cq = e.target.value; later(function () { if (S.scr === 'clients') search(); }, S.ix && !remote() ? 160 : 450); }
  if (d.k === 'lq') { S.lq = e.target.value; S.sid = ''; later(draw); }
  if (d.k === 'oq') { S.oq = e.target.value; later(function () { if (S.scr !== 'own') return; S.on = {}; S.ob = null; ownList(); toTop('ow'); draw(); }, 200); }
  if (d.k === 'sq') { S.sq = e.target.value; later(draw); }
});
/* Keyboard: 1–9 result, arrows next person, Cmd or Ctrl + Return save. */
document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && e.target.id === 'code') return ACT.codeIn();
  if (!S.boot || S.scr !== 'work' || !S.per || !S.per.target) return;
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); return ACT.save(); }
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  var r = S.boot.results[+e.key - 1]; if (r) return ACT.res(r[0]);
  var i = S.rows.findIndex(function (x) { return x.id === S.pid; }), t = e.key === 'ArrowDown' ? S.rows[i + 1] : e.key === 'ArrowUp' ? S.rows[i - 1] : null; if (t) { e.preventDefault(); person(t.id); }
});
addEventListener('online', function () { net(true); });
addEventListener('offline', function () { net(false); });
var wide; addEventListener('resize', function () { var w = innerWidth < 760 ? 0 : innerWidth < 1100 ? 1 : 2; if (w !== wide) { wide = w; draw(); } });
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { flush(); if (S.boot && S.boot.today !== today()) boot(); } });

/* ---------- start ---------- */
function uncover() { $('#cover').classList.add('go'); setTimeout(function () { $('#cover').hidden = true; }, 300); }
function langOk(b) {
  /* 'mb-lang-acct' = the account's language when last seen here. If this device now differs from it, the switch was pressed here or in Stratcom, so the account follows. */
  var me = b.me.lang, was, set; try { set = localStorage.getItem('mb-lang'); was = localStorage.getItem('mb-lang-acct'); if (localStorage.getItem('mb-lang-new') || (set && set !== was && set !== me)) { sendLang(); return true; } if (me) localStorage.setItem('mb-lang-acct', me); } catch (e) { return true; }
  if (!me || me === LANG || sessionStorage.getItem('mb-lang-try') === me) return true; /* once per opening, so a device that cannot keep the choice does not reload for ever */
  sessionStorage.setItem('mb-lang-try', me); localStorage.setItem('mb-lang', me); langTell(me); location.reload(); return false;
}
function use(b) { S.boot = b; if (!camp(S.cid)) S.cid = (openCamps()[0] || b.campaigns[0] || { id: '' }).id; S.day = today(); uncover(); draw(); reload(); if (S.want) { var w = S.want; S.want = ''; cust(w); } }
function boot() {
  return call('boot').then(function (b) { DB.set('boot', b); if (!langOk(b)) return; use(b); call('spk').then(function (r) { takeSpk(r); if (S.scr !== 'speak') draw(); }).catch(function () { }); flush(); },
    function (e) { if (e.code !== 'network') { if (!$('.login')) login(e.message); return; } return DB.get('boot').then(function (b) { if (b) { use(b); toast('ออฟไลน์อยู่ แสดงข้อมูลล่าสุดในเครื่อง'); } else login('เปิดครั้งแรกต้องมีอินเทอร์เน็ต'); }); });
}
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  var had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (r) { document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') r.update().catch(function () { }); }); }).catch(function () { });
  navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) toast('มีแอปรุ่นใหม่', 'เปิดรุ่นใหม่', 'renew'); });
}
ACT.renew = function () { location.reload(); };
DB.get('demo').then(function (d) { S.demo = !!d; return Promise.all([DB.get('device'), DB.get('session'), DB.get('out'), DB.get('cid'), DB.get('nq')]); }).then(function (v) {
  AUTH.device = v[0] || 'mq_' + uid() + uid(); if (!v[0]) DB.set('device', AUTH.device); AUTH.session = v[1] || ''; S.cid = v[3] || ''; S.off = !navigator.onLine; S.nq = v[4] || 20;
  S.out = (v[2] || []).map(function (x) { delete x.sending; return x; });
  if (!AUTH.session) return login(); $('#cv-say').textContent = 'กำลังเตรียมรายชื่อวันนี้'; return boot();
});
window.MARQ_OPEN = function (id) { if (S.boot) cust(id); else S.want = id; };
window.MARQ_TEST = { tr: tr, parse: parse, vcf: vcf, tbl: tbl };
})();
