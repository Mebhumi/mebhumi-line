/* Marq by MeBhumi: the iPad app. All data stays in Google Drive; this page only shows what the server (MarqIpad.gs) sends to a signed-in, approved device.
   Built from src/*.js by build.sh. Do not edit app.js by hand. */
(function () {
'use strict';
var CFG = window.MARQ_CONFIG, $ = function (s) { return document.querySelector(s); }, ACT = {}, F = {}, VIEW = {};
var S = { scr: 'work', boot: null, cid: '', tier: '', st: 'q', rows: [], total: 0, pid: '', per: null, off: false, out: [], busy: '', pc: {} };
/* Two builds come from this source: app.js (Thai) and app.en.js. build.sh swaps every Thai string for the one in i18n/en.json, except between
   keep and end marks: those are stored in Marq_DB or sent to customers. tr() is for words that come from the server. */
var LANG = 'en', EN = LANG === 'en', RT = {"w":{"ดาว":"Dao","ทัช":"Touch","ทิพย์":"Tip","ไม่ระบุ":"Unassigned","ทุกคน":"Everyone","เจ้าของระบบ":"Owner","สิทธิ์เต็ม":"Full access","ทีมติดต่อ":"Contact team","การเงิน":"Finance","ผู้ชมรายงาน":"Report viewer","โทร":"Call","อีเมล":"Email","นัดคุย":"Meeting","พบตัว":"Meeting","เพื่อนแนะนำ":"Referral","อื่น ๆ":"Other","อื่นๆ":"Other","รอตอบ":"Waiting for an answer","ขอรายละเอียดเพิ่ม":"Asked for details","ตอบรับ":"Accepted","ไม่สะดวก":"Not available","บรรยายแล้ว":"Talk done","ราคา":"Price","วันไม่ตรง":"Date does not suit","หัวข้อไม่ตรง":"Topic does not suit","นามบัตร":"Business card","งานสัมมนา":"Seminar","ลูกค้าติดต่อมา":"They contacted us","สุภาพ เป็นมืออาชีพ":"Polite, professional","กันเอง อบอุ่น":"Friendly, warm","สั้น กระชับ":"Short","ลงทะเบียนแล้ว":"Registered","สนใจ ขอคิดก่อน":"Interested, thinking","ขอข้อมูลเพิ่ม":"Asked for more info","ไม่รับสาย":"No answer","ไม่สะดวกรอบนี้":"Not this time","เบอร์ผิดหรือย้ายงาน":"Wrong number or moved","ห้ามติดต่อ":"Do not contact","ส่งข้อความแล้ว รอตอบ":"Message sent, waiting","ไม่มีค่าใช้จ่าย":"Free","รอสลิป":"Awaiting slip","ส่งสลิปแล้ว รอตรวจ":"Slip sent, to check","ชำระแล้ว":"Paid","คืนเงินแล้ว":"Refunded","ยกเลิก":"Cancelled","ผู้พัฒนาอสังหาฯ":"Property developers","การเงินและธนาคาร":"Finance and banking","ที่ปรึกษา นายหน้า ผู้ประเมิน":"Advisers, brokers, valuers","ก่อสร้างและวิศวกรรม":"Construction and engineering","ออกแบบและสถาปัตย์":"Design and architecture","โรงแรมและค้าปลีก":"Hotels and retail","อุตสาหกรรมและการค้า":"Industry and trading","สุขภาพ":"Healthcare","ภาครัฐและรัฐวิสาหกิจ":"Government and state enterprises","ธุรกิจอื่น":"Other businesses","ราคาที่ดิน":"Land prices","ภาพรวมตลาดอสังหาฯ (Information Report)":"Property market overview (Information Report)","ผู้ซื้อต่างชาติและกฎหมาย":"Foreign buyers and the law","คอร์ส RE162 นักพัฒนาอสังหาฯ":"RE162 course, property developers","คอร์ส RE131 นายหน้า":"RE131 course, brokers","ตลาดนัดและตลาดสด":"Flea and fresh markets","สัมมนาฟรีคนหนุ่มสาว":"Free seminar for young people","รางวัล FIABCI-Thai Prix":"FIABCI-Thai Prix awards","ประเมินค่าทรัพย์สิน":"Property valuation","กฎหมายอสังหาฯ":"Property law","วิเคราะห์ความเป็นไปได้ทางการเงิน":"Financial feasibility","ภาษีและบัญชีอสังหาฯ":"Property tax and accounting","นิติบุคคลบ้านจัดสรรและอาคารชุด":"Housing estate and condominium juristic persons","การตลาดอสังหาฯ":"Property marketing","หอพักและอะพาร์ตเมนต์":"Dormitories and apartments","โรงแรมและโฮสเทล":"Hotels and hostels","บริหารงานก่อสร้าง":"Construction management","การขายฝาก":"Sale with right of redemption","ทรัพย์บังคับคดี":"Foreclosed property","ปล่อยเช่าอสังหาฯ":"Renting out property","ตรงกลุ่มเป้าหมาย ยังไม่เคยมาหัวข้อนี้":"Right customer group, never came to this topic","เคยมางานหัวข้อใกล้เคียง":"Came to a related topic","เข้าร่วมนอกเกณฑ์":"Joined outside the rules","เพิ่มเอง":"Added by hand","เบอร์ตรงกัน":"Same phone number","อีเมลตรงกัน":"Same email","ชื่อตรงกัน":"Same name","ปฏิเสธการเข้าใช้":"Sign-in refused","บัญชีถูกระงับ":"Account suspended","ไม่อยู่ในรายชื่อ":"Not on the list","เข้าใช้":"Signed in","เข้าใช้ผ่าน Stratcom":"Signed in through Stratcom","เข้าใช้ด้วยรหัสย้ายเครื่อง":"Signed in with a device code","เปิดเบอร์":"Opened a phone number","ส่งรายชื่อไป iPhone":"Sent contacts to iPhone","เพิ่มบัญชี":"Added an account","ระงับบัญชี":"Suspended an account","แก้บัญชี":"Changed an account","ถอนเครื่อง":"Removed a device","อนุมัติเครื่อง":"Approved a device","สร้างแคมเปญตัวอย่าง":"Built the sample campaign","ลบแคมเปญตัวอย่าง":"Deleted the sample campaign","เลือกลูกค้าที่แสดง":"Changed the customers shown","อุปกรณ์":"Device","ยังไม่ได้ติดตั้งระบบบัญชี":"Accounts are not set up yet","ลงชื่อเข้าใช้ใหม่":"Please sign in again","ไม่รู้จักเครื่องนี้":"This device is not known","ไม่พบบัญชีเจ้าของ":"The owner’s account was not found","เครื่องนี้ถูกถอนแล้ว ลงชื่อเข้าใช้ด้วย Google อีกครั้ง":"This device was removed. Sign in with Google again","บัญชีนี้ขอรหัสไม่ได้":"This account cannot get a code","ลองผิดหลายครั้งเกินไป รอ 1 ชั่วโมง":"Too many wrong tries. Wait 1 hour","รหัสไม่ถูกต้องหรือหมดอายุ ขอรหัสใหม่":"The code is wrong or has expired. Get a new one","บัญชีนี้ถูกระงับ":"This account is suspended","รอ Top อนุมัติเครื่องนี้":"Waiting for Top to approve this device","แอปยังไม่เปิดให้ทีมใช้ ติดต่อ Top":"The app is not open to the team yet. Contact Top","ระบบขัดข้อง ลองใหม่อีกครั้ง":"Something went wrong. Try again","ลิงก์ต้องขึ้นต้นด้วย https://":"The link must start with https://","ไม่มีรหัสรายการ":"The record has no ID","ช่องทางไม่ถูกต้อง":"The channel is not valid","ใส่สรุปก่อน":"Add a summary first","ลูกค้าขอไม่ให้ติดต่อ":"This customer asked not to be contacted","ช่วงวันที่ไม่ถูกต้อง":"The date range is not valid","ไม่พบงานนี้":"This campaign was not found","ยังไม่มีข้อมูลในช่วงนี้":"There is no data in this period","อีเมลไม่ถูกต้อง":"The email is not valid","เบอร์โทรไม่ครบ":"The phone number is incomplete","ใส่ชื่อก่อน":"Enter the name first","ใส่เบอร์ อีเมล หรือ LINE อย่างน้อยหนึ่งอย่าง":"Enter at least a phone number, an email or a LINE ID","เลือกที่มาของรายชื่อก่อน":"Choose where the contact came from first","รูปใหญ่เกิน 8 MB":"The photo is larger than 8 MB","ยังไม่ได้เปิดตัวอ่านรูปของ Google Drive":"Google Drive photo reading is not switched on","อ่านรูปไม่ได้ ลองถ่ายใหม่หรือพิมพ์เอง":"Could not read the photo. Take it again or type it","ไม่มีรายชื่อที่ส่งได้":"There is nobody to send","Gemini ตอบไม่ได้":"Gemini did not answer.","Gemini ใช้งานเต็มโควตา":"Gemini has reached its daily limit.","ยังไม่ได้ตั้งค่า Gemini":"Gemini is not set up.","ไม่พบข้อมูล":"Not found","ใส่หัวข้อที่ถนัดก่อน":"Enter the topics they know first","ใส่หัวข้อบรรยายก่อน":"Enter the talk topic first","เลือกคำตอบของวิทยากรก่อน":"Choose the speaker’s answer first","หัวข้อนี้บรรยายเสร็จแล้ว":"This talk is already done","คนนี้ขอไม่ให้ติดต่อ":"This person asked not to be contacted","คะแนนต้องเป็น 1–5":"The score must be 1–5","ใส่ปี พ.ศ. ของงาน":"Enter the year of the event","ใส่หัวข้อที่บรรยาย":"Enter the talk topic","วิทยากรต้องตอบรับก่อน":"The speaker must accept first","เฉพาะ Top เท่านั้น":"Only Top can do this","เลือกบทบาทก่อน":"Choose a role first","มีบัญชีนี้อยู่แล้ว":"This account already exists","ไม่พบบัญชี":"Account not found","แก้บัญชีเจ้าของไม่ได้":"The owner’s account cannot be changed","บทบาทไม่ถูกต้อง":"The role is not valid","สถานะไม่ถูกต้อง":"The status is not valid","ไม่พบเครื่อง":"Device not found","ออกจากตัวอย่างก่อน":"Leave the sample first","แคมเปญตัวอย่างถูกลบแล้ว":"The sample campaign was deleted","บัญชีนี้จัดการแคมเปญตัวอย่างไม่ได้":"This account cannot manage the sample campaign","กำลังสร้างตัวอย่างอยู่ รอสักครู่":"The sample is being built. One moment","ผู้รับผิดชอบไม่ถูกต้อง":"The owner is not valid","ภาษาไม่ถูกต้อง":"The language is not valid","เลือกลูกค้าก่อน":"Choose customers first","วันที่ไม่ถูกต้อง":"The date is not valid","เปิดข้อมูลลูกค้าไม่ได้ ลองใหม่อีกครั้ง":"Could not open the customer. Try again","ใส่ชื่อหัวข้อก่อน":"Enter the topic name first","พิมพ์เป้าหมายของงานก่อน":"Enter the goal of the event first","เลือกหัวข้อของงานก่อน":"Choose the event topic first","หัวข้อไม่ถูกต้อง":"The topic is not valid","วันงานผ่านไปแล้ว":"The event date has passed","ไม่มีรายชื่อที่เข้าเกณฑ์ของงานนี้":"Nobody fits this event","ใส่ชื่องานก่อน":"Enter the campaign name first","รายนี้มีการชำระเงินแล้ว ตรวจว่าต้องคืนเงินหรือไม่":"This person has already paid. Check whether a refund is needed","แตะผลการติดต่อก่อน":"Tap a contact result first","ลูกค้าคนนี้ยังไม่อยู่ในงานนี้":"This customer is not in this campaign yet","ไม่พบบันทึกนี้":"This record was not found","หลักฐานต้องเป็นรูปหรือ PDF":"The proof must be an image or a PDF","สถานะการชำระเงินไม่ถูกต้อง":"The payment status is not valid","ไฟล์ใหญ่เกิน 8 MB":"The file is larger than 8 MB","ลูกค้ายังไม่ได้ลงทะเบียนงานนี้":"The customer has not registered for this event yet","แนบสลิปก่อน":"Attach the slip first","ใส่ยอดและวันที่โอนก่อน":"Enter the amount and transfer date first","แนบหลักฐานหรือใส่เลขอ้างอิงก่อน":"Attach proof or enter a reference first","ไม่ระบุช่องทาง":"No channel"},"p":[["บัญชี (.+) ยังไม่ได้รับสิทธิ์ ติดต่อ Top","The account $1 has no access. Contact Top"],["ไม่รู้จักคำสั่ง (.*)","Unknown command $1"],["เคยลงทะเบียนงานหัวข้อนี้ (\\d+) ครั้ง","Registered for this topic $1 times"],["มาประจำ (\\d+) งาน รวมหัวข้อใกล้เคียง","Regular, $1 events, some on related topics"],["มาประจำ (\\d+) งาน แต่คนละหัวข้อ","Regular, $1 events on other topics"],["ทำงานด้าน \"(.+)\"","works in \"$1\""],["บริษัทหรือตำแหน่งตรงกับ \"(.+)\"","Company or position matches \"$1\""],["ไม่พบลูกค้า (.*)","Customer $1 was not found"],["ติดตามงาน (.+)","Follow up on $1"],["เลขอ้างอิงนี้ใช้แล้วกับ (.+) ตรวจว่าเป็นสลิปซ้ำหรือไม่","This reference was already used with $1. Check whether the slip is a duplicate"],["(จำนวนคนมางาน|ค่าใช้จ่าย|ค่าวิทยากร|จำนวนผู้ฟัง|จำนวนที่นั่ง|ค่าเข้าร่วม|ยอดเงิน) ?ไม่ถูกต้อง","This number is not valid"],["Gemini ตอบไม่ได้ (.*)","Gemini did not answer. $1"],["(\\d+) ราย","$1 people"],["(Call|LINE|โทร|อีเมล|นัดคุย|พบตัว): (.+)","$1: $2"],["(ลงทะเบียนแล้ว|สนใจ ขอคิดก่อน|ขอข้อมูลเพิ่ม|ไม่รับสาย|ไม่สะดวกรอบนี้|เบอร์ผิดหรือย้ายงาน|ห้ามติดต่อ|ส่งข้อความแล้ว รอตอบ) \\(([^()]+)\\)((?:: .*)?)","$1 ($2)$3"],["(ลงทะเบียนแล้ว|สนใจ ขอคิดก่อน|ขอข้อมูลเพิ่ม|ไม่รับสาย|ไม่สะดวกรอบนี้|เบอร์ผิดหรือย้ายงาน|ห้ามติดต่อ|ส่งข้อความแล้ว รอตอบ)(: .*)","$1$2"]]}, YR = EN ? 0 : 543;
function tr(s) {
  if (!EN || !s || !/[\u0e00-\u0e7f]/.test(s)) return s; if (RT.w[s] !== undefined) return RT.w[s];
  if (s.indexOf(' · ') > 0) return s.split(' · ').map(tr).join(' · ');
  for (var i = 0; i < RT.p.length; i++) { var m = s.match(new RegExp('^' + RT.p[i][0] + '$')); if (m) return RT.p[i][1].replace(/\$(\d)/g, function (x, k) { return tr(m[k] || ''); }); } return s;
}
ACT.lang = function (l) {
  if (l === LANG) return; if (S.out.length) return toast("Some records are still waiting to be sent. Let them finish before changing the language");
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
function label() { var u = navigator.userAgent; return /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : "Device"; }
function post(b) {
  b.device = AUTH.device; if (S.demo) b.demo = 1; if (AUTH.session && !b.token && !b.code) b.session = AUTH.session;
  /* text/plain: a simple request, no preflight, which Apps Script cannot answer */
  return fetch(CFG.apiUrl + '?api=marq', { method: 'POST', body: JSON.stringify(b), redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (r) { net(true); if (!r.ok) throw r.error; if (r.scope !== undefined && S.boot && !/^(boot|scope)$/.test(b.op) && r.scope !== S.boot.me.scope) { S.boot.me.scope = r.scope; setTimeout(rescope, 0); } return r.result; }, function () { net(false); throw { code: 'network', message: "Cannot reach the system. Try again when you are online" }; });
}
function call(op, arg) {
  if (!navigator.onLine) { net(false); return Promise.reject({ code: 'network', message: "You are offline. This part needs the internet" }); }
  return post({ op: op, arg: arg || {} }).catch(function (e) {
    if (e.code === 'nodemo') { S.out = []; demoGo(false); }
    if (e.code === 'denied') { AUTH.session = ''; S.boot = null; S.out = []; DB.wipe(); login(e.message); }
    if (e.code === 'unauthorized') { AUTH.session = ''; DB.set('session', ''); login("Your session has ended. Sign in again"); }
    if (e.code === 'waiting') login("Waiting for Top to approve this device. Open the app again after that");
    throw e;
  });
}
/* Whose customers are shown was changed, here or by Top on another device: every list and number is read again. */
function rescope() { S.ix = null; S.oa = null; S.pc = {}; S.pid = ''; S.per = null; S.open = false; S.sl = S.ds = S.pf = null; return boot(); }
ACT.scope = function (v, el) { var id = el && el.dataset ? el.dataset.i : S.boot.me.id; if (S.out.length) { toast("Some records are still being sent. Please wait until they are done"); return draw(); } call('scope', { id: id, scope: v }).then(function () { toast(v ? "Showing only customers of " + ownName(v) : "Showing all customers"); if (id === S.boot.me.id) return rescope(); return acct(); }).catch(fail); };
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
    it.err = e.message; toast("The record of " + it.name + " was not sent: " + tr(e.message)); return keepOut().then(flush);
  });
}
setInterval(function () { if (S.out.length) flush(); }, 20000);

/* ---------- small pieces ---------- */
function toast(t, a, act) {
  t = tr(t); $('#toast').innerHTML = t ? '<div><span>' + esc(t) + '</span>' + (a ? '<button data-a="' + act + '">' + esc(a) + '</button>' : '') + "<button data-a=\"hush\" aria-label=\"Close\">×</button></div>" : '';
  clearTimeout(toast.t); toast.t = setTimeout(function () { $('#toast').innerHTML = ''; }, a ? 12000 : 5000);
}
ACT.hush = function () { toast(''); };
function fail(e) { S.busy = ''; draw(); if (e && e.message) toast(e.message); if (!e || !e.code) console.error(e); }
var MC = [['#C9A24B', '#8C6A24', '#FFF6DC', '#B3303A', "Gold medal"], ['#B9C0CC', '#6E7888', '#FFFFFF', '#5B6B85', "Silver medal"], ['#B8763E', '#7A4A20', '#FFEBD8', '#8C3B2A', "Bronze medal"], ['#EEF0F3', '#D3D8E0', '#FFFFFF', '#E3E7ED', "No medal yet"]];
function medalOf(id) { var r = S.boot.medals[id]; return r ? (r[0] <= 10 ? 0 : r[0] <= 30 ? 1 : 2) : 3; }
function medal(id) {
  var r = S.boot.medals[id], m = MC[medalOf(id)];
  return '<svg class="medal" role="img" aria-label="' + m[4] + (r ? " rank " + r[0] : '') + '" viewBox="0 0 24 28"><path d="M7 2h4l2 8H9zM13 2h4l-2 8h-4z" fill="' + m[3] + '"/><circle cx="12" cy="18" r="8.5" fill="' + m[0] + '" stroke="' + m[1] + '" stroke-width="1.5"/><path d="M12 13.4l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="' + m[2] + '"/></svg>';
}
function btn(t, a, c, x) { return '<button class="btn ' + (c || '') + '" data-a="' + esc(a) + '"' + (x || '') + '>' + esc(t) + '</button>'; }
function chip(t, on, a) { return '<button class="chip" aria-pressed="' + !!on + '" data-a="' + esc(a) + '">' + esc(t) + '</button>'; }
/* Chips that only set a form value: F[key] = value. */
function pick(key, l) { return l.map(function (x) { var v = Array.isArray(x) ? x : [x, tr(x)]; return chip(v[1], F[key] === v[0], 'set|' + key + '|' + v[0]); }).join(''); }
ACT.set = function (k, v) { F[k] = v; draw(); };
function inp(key, lab, o) { o = o || {}; return '<label class="f' + (o.c ? ' ' + o.c : '') + '">' + esc(lab) + '<input data-f="' + esc(key) + '" type="' + (o.t || 'text') + '"' + (o.m ? ' inputmode="' + o.m + '"' : '') + ' placeholder="' + esc(o.p || '') + '" value="' + esc(F[key]) + '" autocomplete="off"></label>'; }
function area(key, lab, p, rows) { return '<label class="f">' + esc(lab) + '<textarea data-f="' + key + '" rows="' + (rows || 3) + '" placeholder="' + esc(p || '') + '">' + esc(F[key]) + '</textarea></label>'; }
function campSel(val, act, all) { return "<select class=\"i b\" aria-label=\"Campaigns\" data-c=\"" + act + '">' + (all ? '<option value="">' + all + '</option>' : '') + S.boot.campaigns.map(function (c) { return '<option value="' + c.id + '"' + (c.id === val ? ' selected' : '') + '>' + esc(c.name) + (c.status === 'Closed' ? " (closed)" : '') + '</option>'; }).join('') + (act === 'camp' && S.boot.demo && !S.demo ? "<option value=\"demo\">Sample · " + esc(S.boot.demo) + '</option>' : '') + '</select>'; }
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
function cntText() { return n(S.total) + " people"; }
function toTop(k) { KEEP[k] = 0; var e = $('[data-s=' + k + ']'); if (e) e.scrollTop = 0; }
addEventListener('scroll', function (e) { if (e.target.dataset && $('.vl') && e.target === $('.vl').parentNode) paint(); }, true);
/* The phone's own back button or swipe goes from a person back to the list. */
addEventListener('popstate', function () { if (S.boot && S.open && small() && !(window.history.state && window.history.state.o)) ACT.shut(); });
function wait(t) { return '<div class="empty m" role="status">' + esc(t || "Loading…") + '</div>'; }
function back() { return "<button class=\"link bk\" data-a=\"shut\">‹ Back to the list</button>"; }
ACT.shut = function () { S.open = false; if (S.one) { S.one = false; if (S.scr === 'clients') return search(); if (S.scr === 'work') return list(); } draw(); };
function tels(s) { return String(s || '').split(/[,;\/]/).map(function (x) { var d = x.replace(/[^\d+]/g, '').replace(/^\+66/, '0'); return /^66\d{8,9}$/.test(d) ? '0' + d.slice(2) : d; }).filter(function (x) { return x.length > 7; }); }
function fmt(x) { return /^0\d{9}$/.test(x) ? x.slice(0, 3) + '-' + x.slice(3, 6) + '-' + x.slice(6) : x; }
function telLinks(s) { return tels(s).map(function (x) { return '<a class="n" href="tel:' + x + '">' + esc(fmt(x)) + '</a>'; }).join(' , '); }
function lineShare(t) { try { navigator.clipboard.writeText(t).catch(function () { }); } catch (e) { } window.open('https://line.me/R/share?text=' + encodeURIComponent(t), '_blank', 'noopener'); }
function sloq(p, title) { var em = String(p.email || '').split(/[,;\s]+/)[0], both = [p.position, p.company].filter(Boolean).join(' ').slice(0, 40), e = encodeURIComponent; window.open(CFG.sloqUrl + '#new&t=' + e(title.slice(0, 80)) + '&n=&p=' + e('*' + p.name + (both ? ' – ' + both : '') + (em ? ' – ' + em : '')), '_blank', 'noopener'); }

/* ---------- frame ---------- */
var NAV = [['work', "Campaigns"], ['clients', "Customers"], ['speak', "Speakers"], ['dash', "Dashboard"], ['perf', "Results"], ['slips', "Check slips"], ['acct', "Accounts"]], HOME = { own: 'acct', create: 'dash', msg: 'work', addp: 'clients', sync: 'clients' };
function draw() {
  if (!S.boot) return;
  var a = document.activeElement, id = a && a.dataset && (a.dataset.f || a.dataset.k), sel = null, cur = HOME[S.scr] || S.scr;
  try { sel = id && [a.selectionStart, a.selectionEnd]; } catch (e) { }
  KEEP = { cl: KEEP.cl, work: KEEP.work }; document.querySelectorAll('[data-s]').forEach(function (e) { if (e.clientHeight) KEEP[e.dataset.s] = e.scrollTop; });
  var body = VIEW[S.scr](), cnt = { work: S.due, slips: S.boot.waiting, speak: S.spk ? gaps().length : 0 };
  $('#app').innerHTML = "<nav aria-label=\"Main menu\"><div class=\"brand\"><img src=\"icons/symbol.png\" alt=\"\"><div>Marq<span>by MeBhumi</span></div></div>" +
    NAV.map(function (x) { return '<button class="it" data-a="go|' + x[0] + '"' + (cur === x[0] ? ' aria-current="page"' : '') + '><span>' + x[1] + '</span>' + (cnt[x[0]] ? '<i>' + cnt[x[0]] + '</i>' : '') + '</button>'; }).join('') +
    '<div class="sp"></div><button class="net" data-a="outbox"></button><div class="me"><b>' + esc(S.boot.me.name) + '</b><br><span style="color:#C6CDDA">' + esc(tr(S.boot.me.roleName)) + '</span></div></nav>' + (S.demo || S.boot.me.scope ? '<div class="mw">' : '') + (S.demo ? "<div class=\"demo\"><b>Sample</b><span>" + (small() ? "Made-up data. Try it out" : "All made-up data, separate from the real data. Feel free to tap and save") + "</span><button data-a=\"demoOff\">Back to real data</button></div>" : '') + (S.boot.me.scope ? "<div class=\"demo own\"><span>Showing only customers of <b>" + esc(ownName(S.boot.me.scope)) + '</b> · ' + n(S.boot.people) + " people</span><button data-a=\"scopeAll\">Show all</button></div>" : '') + '<main class="' + (S.open || body.indexOf('class="list"') < 0 ? 'open ' : '') + 'duo">' + body + '</main>' + (S.demo || S.boot.me.scope ? '</div>' : '');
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
  b.innerHTML = '<span class="dot" aria-hidden="true"></span><span><b>' + (S.off ? 'Offline' : 'Live') + '</b><small>' + (bad ? "" + bad + " items to check" : k ? "Waiting to send " + k + " items" : S.off ? "You can keep saving. It will be sent later" : "Up to date") + '</small></span>';
}
ACT.go = function (s) { S.nt = false; S.lq = ''; S.scr = s; S.open = false; S.busy = ''; S.ed = false; toast(''); LOAD[s](); draw(); };
ACT.outbox = function () { S.scr = 'out'; draw(); };
VIEW.out = function () {
  return "<section class=\"pane\" style=\"flex:1;max-width:760px\"><h1>Waiting to be sent</h1>" + (S.out.length ? S.out.map(function (x, i) { return '<div class="card row"><div class="x"><b>' + esc(x.name) + '</b><div class="m">' + esc(resName(x.arg.result)) + ' · ' + dt(x.arg.at) + '</div>' + (x.err ? '<div class="bad">' + esc(tr(x.err)) + '</div>' : '') + '</div>' + (x.err ? btn("Try sending again", 'outTry|' + i) + btn("Discard", 'outDrop|' + i) : '') + '</div>'; }).join('') + '<div>' + btn("Send now", 'outNow', 'pri') + '</div>' : "<p>Everything has been sent. Nothing is waiting on this device</p>") + '<div class="row" style="flex-wrap:wrap">' + btn("Reload data from Marq_DB", 'fresh') + btn("Sign out", 'signOut') + '</div></section>';
};
ACT.outNow = function () { flush().then(draw); };
ACT.outTry = function (i) { delete S.out[i].err; flush().then(draw); };
ACT.outDrop = function (i) { S.out.splice(i, 1); keepOut(); draw(); };
ACT.fresh = function () { toast("Reading all data again"); call('refresh').then(function () { S.pc = {}; S.ix = null; return boot(); }).then(function () { toast("The data is up to date"); }).catch(fail); };
ACT.signOut = function () { if (S.out.length) return toast("Some records are still waiting to be sent. Send them before signing out"); call('signOut').catch(function () { }).then(DB.wipe).then(function () { location.reload(); }); };
var LOAD = { work: function () { list(); }, clients: function () { search(); }, speak: function () { spk(); }, dash: function () { dash(); }, perf: function () { perf(); }, slips: function () { slips(); }, acct: function () { acct(); } };
/* ---------- sample campaign: the whole app switches to the sample's own data and back ---------- */
function demoGo(on) { return DB.set('demo', on ? 1 : 0).then(function () { location.reload(); }); }
ACT.demoOn = function () { if (S.out.length) return toast("Some records are still waiting to be sent. Send them before opening the sample"); demoGo(true); };
ACT.demoOff = function () { if (S.out.length) return toast("Sending what you just saved. One moment"); demoGo(false); };
ACT.demoMake = function () { if (S.busy === 'demo') return; S.busy = 'demo'; draw(); toast("Building the sample campaign. This takes about 1 minute"); call('demoMake').then(function () { return demoGo(true); }).catch(fail); };
ACT.demoAsk = function () { S.dAsk = !S.dAsk; draw(); };
ACT.demoDrop = function () { S.busy = 'demo'; draw(); call('demoDrop').then(function () { S.out = []; return demoGo(false); }).catch(fail); };
function demoCard() {
  var b = S.boot, w = S.busy === 'demo'; if (!b.demoMay) return b.demo && !S.demo ? '<div>' + btn("See the sample campaign", 'demoOn') + '</div>' : '';
  return "<div class=\"card col\"><h2 style=\"padding:0\">Sample campaign</h2><p class=\"m\">" + (b.demo ? esc(b.demo) + " · made-up data in its own file, separate from Marq_DB. The whole set can be deleted at once" : "Builds made-up data for every page, separate from the real data") + '</p><div class="row" style="flex-wrap:wrap">' +
    (w ? btn("One moment…", 'hush', '', ' disabled') : !b.demo ? btn("Build the sample campaign", 'demoMake', 'pri') : S.dAsk ? btn("Yes, delete the whole sample", 'demoDrop', 'pri') + btn("Keep it", 'demoAsk') : (S.demo ? '' : btn("Open the sample", 'demoOn', 'pri')) + btn("Delete the sample", 'demoAsk')) + '</div></div>';
}
function reload() { if (LOAD[S.scr]) LOAD[S.scr](); }
function upCamp(c) { S.boot.campaigns = S.boot.campaigns.map(function (x) { return x.id === c.id ? c : x; }); }
function setCid(id) { S.cid = id; DB.set('cid', id); }

/* ---------- campaign page: pick a campaign, work its list ---------- */
var ST = [['q', "Today"], ['', "All"], ['new', "Not contacted"], ['due', "Follow up"], ['int', "Interested"], ['reg', "Registered"]], seq = 0;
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
var STN = { 'New': "Not contacted", '': "Not contacted", 'Contacted': "Contacted", 'To verify': "Needs checking", 'Verified': "Checked", 'Do not contact': "Do not contact" };
function prow(r, sub, st) { var t = r.tier === undefined ? r.priority : r.tier; return '<button class="pr" style="height:' + rowH() + 'px" data-a="person|' + r.id + '" aria-pressed="' + (S.pid === r.id) + '"><span class="tier ' + esc(t) + '">' + esc(t || '–') + '</span><span class="x"><span class="nm">' + medal(r.id) + '<span>' + esc(r.name) + '</span></span><span class="m">' + esc(sub) + '</span></span>' + (st === undefined ? '' : '<span class="sta' + (st === 'Do not contact' ? ' bad' : st && st !== 'New' ? ' on' : '') + '">' + esc(STN[st] || st) + '</span>') + '</button>'; }
function noCamp() { return "<div class=\"empty\"><h1>No campaigns yet</h1><p>Open the first campaign by typing the goal of the event. Marq then sorts A, B and C lists from your " + n((S.boot.all || S.boot.people)) + " customers</p>" + btn("+ New campaign", 'newCamp', 'gold') + (S.boot.demo && !S.demo ? "<p class=\"m\" style=\"padding-top:12px\">Or look at screens with full data first</p>" + btn("See the sample: " + S.boot.demo, 'demoOn') : '') + '</div>'; }
VIEW.work = function () {
  if (!S.boot.campaigns.length) return noCamp();
  var abc = ['A', 'B', 'C'].map(function (t) { return chip("Group " + t, S.tier === t, 'tier|' + t); }).join(''), sts = ST.map(function (x) { return chip(x[1], S.st === x[0], 'st|' + x[0]); }).join(''), msg = btn("Message a group", 'msg'),
    nq = S.st === 'q' ? "<label class=\"row m nq\"><span class=\"x\">New people per day</span><select class=\"i\" style=\"width:110px\" data-c=\"nq\">" + [5, 10, 15, 20, 30].map(function (k) { return '<option' + (k === (S.nq || 20) ? ' selected' : '') + ' value="' + k + '">' + k + " people</option>"; }).join('') + '</select></label>' : '', cnt = S.busy === 'list' ? '' : '<div class="m cnt">' + cntText() + '</div>';
  return "<section class=\"list\" aria-label=\"List\"><div class=\"hd\"><h1>Campaigns</h1>" + campSel(S.cid, 'camp') + (small() ? (nq ? '<div class="row">' + cnt + '<div class="x">' + nq + '</div></div>' : cnt) : '<div class="g3">' + abc + '</div><div class="g3 st">' + sts + '</div>' + nq + msg + cnt) + '</div><div class="sc" data-s="work">' +
    (S.busy === 'list' ? wait("Opening the list…") : S.rows.length ? vlist(function (r) { return prow(r, (r.spk ? "Speaker at this event · " : '') + (r.reg ? "Registered" : r.last ? tr(r.last) + (r.nx ? " · follow up " + dt(r.nx) : '') : tr(r.reason) || r.company)); })
      : '<p class="cs m">' + (S.st === 'q' ? "Today’s queue is done. Choose “Not contacted” to keep going" : "Nobody in this group") + '</p>') + '</div>' + (small() ? '<div class="dock"><div class="strip">' + sts + '</div><div class="row">' + abc + btn("Message", 'msg', 'x') + '</div></div>' : '') + '</section><div class="split mid">' + detail() + (S.per && !S.per.err && S.per.target ? logPane() : '') + bar() + '</div>';
};
/* Phone: the actions stay at the bottom, under the thumb. */
function bar() {
  if (!small() || !S.per || S.per.err) return ''; var p = S.per.person, no = p.status === 'Do not contact', t = tels(p.mobile)[0], log = S.scr === 'work' && S.per.target && !no;
  return "<div class=\"tbar\"><button class=\"btn\" data-a=\"shut\" aria-label=\"Back to the list\">‹</button>" + (no ? "<span class=\"x bad b\">Do not contact</span>" : btn("Call", 'call', 'pri', t ? '' : ' disabled') + btn('LINE', 'line') + btn("Meet", 'sloq') + (log ? btn("Log result", 'toLog', 'gold') : S.scr === 'clients' ? btn("Next", 'toLog') : '')) + '</div>';
}
ACT.toLog = function () { var e = $('.split .side'); if (e) e.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
function acts(p) {
  if (p.status === 'Do not contact') return "<div class=\"box red\"><b>This customer asked not to be contacted</b><br>Contact details are hidden and no new records can be added</div>";
  var t = tels(p.mobile)[0] || '', any = t || p.email || p.line_id;
  return '<div class="col" style="gap:8px">' + (small() ? '' : '<div class="g3">' + btn("Call", 'call', 'pri', t ? '' : ' disabled') + btn('LINE', 'line') + btn("Book in SLOQ", 'sloq') + '</div>') + (!any ? "<div class=\"m\">No contact details in the database yet</div>" : S.tel ? '<div class="b">' + telLinks(p.mobile) + (p.email ? '<div style="overflow-wrap:anywhere">' + esc(p.email) + '</div>' : '') + (p.line_id ? '<div>LINE: ' + esc(p.line_id) + '</div>' : '') + '</div>' : '<button class="link" data-a="reveal">' + (t ? '••• ••• ' + t.slice(-4) : "Has email or LINE") + " · tap to see contact details</button>") + '</div>';
}
function detail() {
  var r = S.per; if (!S.pid) return '<section class="pane mid">' + back() + "<p class=\"m\">Choose a person to see the details</p></section>";
  if (!r) return '<section class="pane mid">' + back() + wait("Opening the customer…") + '</section>';
  if (r.err) return '<section class="pane mid">' + back() + '<div class="box red">' + esc(tr(r.err)) + '</div></section>';
  var p = r.person, t = r.target, md = S.boot.medals[p.person_id], work = S.scr === 'work', here = work && S.cid;
  return "<section class=\"pane mid\" aria-label=\"Customer details\" data-s=\"det" + S.pid + '">' + back() + '<div><h1 class="md">' + medal(p.person_id) + '<span>' + esc(p.name) + '</span></h1><div class="m">' + esc([p.position, p.company].filter(Boolean).join(' · ')) + '</div>' + (md ? '<div class="b">' + MC[medalOf(p.person_id)][4] + " rank " + md[0] + " · attended " + md[1] + " events</div>" : '') + '</div>' + acts(p) +
    (t && t.spk ? "<div class=\"box cream b\">Has agreed to speak at this event. No need to sell a seat</div>" : '') +
    (t ? '<div class="box cream">' + (t.tier ? "<b>Group " + esc(t.tier) + '</b> · ' : '') + esc(tr(t.reason)) + (r.opener ? '<p style="padding-top:6px">“' + esc(r.opener) + '”</p>' : '') + '</div>' : work ? "<div class=\"box\">This person is not in this campaign yet<div style=\"padding-top:8px\">" + btn("Add to this campaign", 'addTo|' + S.cid, 'pri') + '</div></div>' : '') + (work && r.payment ? payBox(r.payment) : '') +
    (!work ? "<div><h2>This person’s campaigns</h2>" + (r.camps.map(function (c) { return '<div class="li row"><span class="x"><b>' + esc(c.name) + "</b><span class=\"m\" style=\"display:block\">Group " + esc(c.tier || '–') + ' · ' + esc(c.reg ? "Registered" : tr(c.last) || "Not contacted") + '</span></span>' + (c.status !== 'Closed' ? btn("Contact", 'workOn|' + c.id) : "<span class=\"m\">Closed</span>") + '</div>'; }).join('') || "<p class=\"m\">Not in any campaign yet</p>") + '</div>' : '') +
    "<div><h2>Contact history</h2>" + (r.activities.map(function (a) { return '<div class="li"><b>' + esc(tr(a.summary)) + '</b><div class="m">' + dt(a.at) + (a.campaignName && a.campaign !== here ? ' · ' + esc(a.campaignName) : '') + (a.next_action_date ? " · follow up " + dt(a.next_action_date) : '') + '</div></div>'; }).join('') || "<p class=\"m\">Nothing recorded yet</p>") + '</div>' +
    "<div><h2>Events registered for: " + r.attendances.length + " events</h2>" + r.attendances.map(function (a) { return '<div class="li">' + esc(a.event) + (a.date ? ' <span class="m">' + dt(a.date) + '</span>' : '') + '</div>'; }).join('') + '</div>' + facts(p, r) + (p.notes ? "<div><h2>Notes</h2><p>" + esc(p.notes) + '</p></div>' : '') + '</section>';
}
function facts(p, r) {
  var l = [["Grade and score", [p.priority, p.total_score].filter(function (x) { return x !== '' && x != null; }).join(' · ')], ["Customer group", tr(S.boot.segs && S.boot.segs[p.segment]) || p.segment], ["RE162 class", p.re162_batches || p.last_re162_batch], ["Status", STN[p.status || ''] || p.status], ["Last verified", dt(p.last_verified_at)], ["ID", p.person_id]].filter(function (x) { return x[1]; });
  return "<div><h2>Customer data</h2>" + (S.boot.owners ? "<div class=\"li row\"><span class=\"m x\">Owner</span>" + (/^(owner|full)$/.test(S.boot.me.role) ? "<select class=\"i\" style=\"width:auto\" aria-label=\"Owner\" data-c=\"own1\">" + S.boot.owners.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (p.owner || '-') ? ' selected' : '') + '>' + esc(tr(o[1])) + '</option>'; }).join('') + '</select>' : '<span>' + esc(ownName(p.owner)) + '</span>') + '</div>' : '') + l.map(function (x) { return '<div class="li row"><span class="m x">' + x[0] + '</span><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>' +
    ((r.colleagues || []).length ? "<div><h2>Others at the same company</h2>" + r.colleagues.map(function (c) { return '<button class="pr" style="padding-left:0;padding-right:0;min-height:56px" data-a="cust|' + esc(c.id) + '|' + esc(c.name) + '"><span class="x"><span class="nm">' + medal(c.id) + '<span>' + esc(c.name) + '</span></span><span class="m">' + esc(c.position) + '</span></span></button>'; }).join('') + '</div>' : '');
}
ACT.own1 = function (o) {
  var id = S.pid, s = {}; s[o] = [id]; call('owners', { set: s }).then(function (r) { S.ix = null; S.oa = null; S.pc = {}; if (r.owners) S.boot.owners = r.owners; toast("Owner is now " + ownName(o) + ""); if (S.pid === id) person(id, true); if (S.boot.me.scope && S.boot.me.scope !== o) boot(); }).catch(fail);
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
  if (S.per.person.status === 'Do not contact') return ''; if (!S.nt) return btn("Log a general activity", 'ntOn');
  return "<h2>Log a general activity</h2><p class=\"m\">Not tied to a campaign and not counted in campaign numbers</p><div class=\"g2\">" + pick('nty', [['Call', "Call"], ['LINE', 'LINE'], ['Email', "Email"], ['Meeting', "Meeting"]]) + '</div>' + area('nts', "Summary", "What was discussed and agreed") + inp('ntd', "Next step") + inp('ntn', "Due date", { t: 'date' }) + '<div class="row">' + btn(S.busy === 'nt' ? "Saving…" : "Save", 'ntSave', 'pri', S.busy === 'nt' ? ' disabled' : '') + btn("Cancel", 'ntOff') + '</div>';
}
ACT.ntOn = function () { S.nt = true; S.ntu = uid(); F.nty = 'Call'; F.nts = F.ntd = F.ntn = ''; draw(); };
ACT.ntOff = function () { S.nt = false; draw(); };
ACT.ntSave = function () { if (!F.nts.trim()) return toast("Add a summary first"); var id = S.pid; S.busy = 'nt'; draw(); call('note', { uid: S.ntu, person: id, type: F.nty, summary: F.nts, todo: F.ntd, next: F.ntn }).then(function () { S.busy = ''; S.nt = false; S.pc = {}; toast("Activity saved"); if (S.pid === id) person(id, true); }).catch(fail); };
function resName(k) { return tr((S.boot.results.filter(function (x) { return x[0] === k; })[0] || ['', k])[1]); }
function logPane() {
  var p = S.per.person; if (p.status === 'Do not contact') return ''; var d = today(), nx = [[plus(d, 1), "Tomorrow"], [plus(d, 3), "3 days"], [plus(d, 7), "7 days"]], ask = F.res && !/^(no|bad|dnc)$/.test(F.res);
  return "<section class=\"pane side\" aria-label=\"Log result\" data-s=\"log\"><h2>Contact result</h2><div class=\"g2\">" + S.boot.results.map(function (x) { return chip(tr(x[1]), F.res === x[0], 'res|' + x[0]); }).join('') + "</div><h2>Channel used</h2><div class=\"g2\">" + pick('ch', [['Call', "Call"], ['LINE', 'LINE'], ['Email', "Email"], ['Meeting', "Meeting"]]) + '</div>' +
    (F.res === 'reg' ? "<h2>Which channel made them decide</h2><div class=\"g2\">" + pick('why', S.boot.channels) + '</div>' : F.res === 'no' ? "<h2>Reason</h2><div class=\"g2\">" + pick('why', /*keep*/['ราคา', 'วันไม่ตรง', 'หัวข้อไม่ตรง', 'อื่น ๆ']/*end*/) + '</div>' : '') +
    (ask ? "<h2>Follow up again</h2><div class=\"g2\">" + pick('next', nx.concat([['', "Not needed"]])) + '</div>' + inp('next', "Or pick a date", { t: 'date' }) : '') + area('note', "Note", "What to know before the next conversation") + btn(F.res ? "Save and go to the next person" : "Tap a contact result first", 'save', 'pri big', F.res ? '' : ' disabled') + (F.res === 'dnc' ? "<p class=\"bad\">This applies to every campaign and hides this person’s contact details</p>" : '') + '</section>';
}
ACT.res = function (k) { var d = today(); F.res = k; F.why = ''; F.next = k === 'na' ? plus(d, 1) : /^(int|info|sent)$/.test(k) || (k === 'reg' && camp(S.cid).fee > 0) ? plus(d, 3) : ''; if (k === 'sent' && F.ch === 'Call') F.ch = 'LINE'; draw(); };
function queue(o, name) { var a = Object.assign({ uid: uid(), at: now(), campaign: S.cid, channel: 'Call' }, o); S.out.push({ name: name, arg: a }); S.last = { uid: a.uid, person: a.person }; Object.keys(S.pc).forEach(function (k) { if (k.slice(-a.person.length) === a.person) delete S.pc[k]; }); keepOut(); flush(); }
ACT.save = function () {
  if (!F.res || !S.per) return; if (F.next && F.next < today()) return toast("The follow-up date has passed");
  var id = S.pid, nm = S.per.person.name, r = F.res, i = S.rows.findIndex(function (x) { return x.id === id; }), row = S.rows[i], nxt = i < 0 ? S.rows[0] : S.rows[i + 1] || S.rows[i - 1];
  queue({ person: id, result: r, channel: F.ch, why: F.why, next: F.next, note: F.note }, nm);
  if (row) { row.last = (S.boot.results.filter(function (x) { return x[0] === r; })[0] || ['', r])[1]; row.nx = F.next; row.reg = r === 'reg' || (row.reg && r !== 'no' && r !== 'dnc'); if (row.due && S.due) { S.due--; row.due = 0; } if (S.st === 'q') S.rows.splice(i, 1); }
  toast("Saved " + nm + "" + (S.off ? " It will be sent when you are online" : ''), "Undo", 'undo');
  if (r === 'reg' && camp(S.cid).fee > 0) { F.res = ''; F.note = ''; return draw(); } /* stay: the slip comes next */
  if (nxt) person(nxt.id); else { S.pid = ''; S.per = null; S.open = false; draw(); }
};
ACT.undo = function () {
  var l = S.last; if (!l) return; toast(''); S.last = null; var it = S.out.filter(function (x) { return x.arg.uid === l.uid; })[0], redo = function () { toast("Undone"); reload(); if (S.scr === 'work') person(l.person); };
  if (it && !it.sending) { S.out = S.out.filter(function (x) { return x !== it; }); keepOut(); redo(); }
  else if (it) { it.undo = true; toast("Undone"); }
  else call('void', { activity: l.id }).then(function (r) { S.pc = {}; redo(); if (r.warn) toast(r.warn); }).catch(fail);
};
ACT.reveal = function () { S.tel = true; draw(); call('reveal', { id: S.pid }).catch(function () { }); };
ACT.call = function () { var t = tels(S.per.person.mobile)[0]; F.ch = 'Call'; ACT.reveal(); location.href = 'tel:' + t; };
ACT.line = function () { F.ch = 'LINE'; draw(); lineShare(S.scr === 'work' ? S.per.opener || '' : ''); };
ACT.sloq = function () { F.ch = 'Meeting'; draw(); sloq(S.per.person, 'MeBhumi Advisory × ' + (S.per.person.company || S.per.person.name)); toast(S.scr === 'work' ? "Create the meeting in SLOQ, then come back here to log the result" : "SLOQ opened with the customer’s name"); };
/* Open one person inside a campaign, whichever list we came from. */
function workOn(cid, id, name) { setCid(cid); S.scr = 'work'; S.st = ''; S.tier = ''; S.open = true; S.busy = ''; seq++; S.one = true; S.rows = [{ id: id, name: name, reason: '', tier: '' }]; S.total = 1; S.per = null; return person(id); }
ACT.workOn = function (c) { workOn(c, S.pid, S.per.person.name); };
ACT.addTo = function (c) { var id = S.pid, nm = S.per.person.name; call('add', { id: c, person: id }).then(function () { S.pc = {}; toast("Added to the campaign"); workOn(c, id, nm); }).catch(fail); };

/* ---------- slips: one slip belongs to one person in one campaign ---------- */
function money(p) { return p.amount ? n(p.amount) + " THB" : "No amount yet"; }
function payBox(p) {
  if (p.status === 'n/a') return "<div class=\"box\"><b>Registered</b> This event is free</div>";
  if (p.status === 'paid') return "<div class=\"box\"><b class=\"ok\">Paid</b> " + money(p) + " · confirmed " + dt(p.confirmed) + '</div>';
  return '<div class="box col"><div><b>' + esc(tr(p.label)) + '</b> · ' + money(p) + '</div>' + (p.status === 'refunded' ? '' : S.slip ? '<div class="g2">' + inp('amt', "Amount transferred (THB)", { m: 'decimal' }) + inp('pd', "Transfer date", { t: 'date' }) + '</div>' + inp('ref', "Reference on the slip") + '<label class="btn">' + (S.slipF ? "Chosen: " + esc(S.slipF.name) : "Choose a slip image or PDF") + '<input type="file" accept="image/*,application/pdf" data-c="slipF" hidden></label><div class="row">' + btn(S.busy === 'slip' ? "Sending…" : "Send to Check slips", 'slipSend', 'pri', S.busy === 'slip' ? ' disabled' : '') + btn("Cancel", 'slipOff') + '</div>' : '<div>' + btn(p.slip ? "Attach another slip" : "Attach slip", 'slipOn', 'pri') + '</div>') + '</div>';
}
ACT.slipOn = function () { var p = S.per.payment; S.slip = true; S.slipF = null; F.amt = p.amount || ''; F.pd = p.date || today(); F.ref = p.ref || ''; draw(); };
ACT.slipOff = function () { S.slip = false; draw(); };
ACT.slipF = function (v, el) { S.slipF = el.files[0]; draw(); };
function file64(f, max) {
  return new Promise(function (res, rej) {
    if (!f) return rej({ code: 'x', message: "Choose a file first" });
    var rd = function (b) { var r = new FileReader(); r.onload = function () { res(r.result.split(',')[1]); }; r.onerror = function () { rej({ code: 'x', message: "Cannot read the file" }); }; r.readAsDataURL(b); };
    if (!/^image\//.test(f.type)) return f.size > 8e6 ? rej({ code: 'x', message: "The file is larger than 8 MB" }) : rd(f);
    var i = new Image(), u = URL.createObjectURL(f); i.onerror = function () { rd(f); };
    i.onload = function () { var k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { rd(b || f); }, 'image/jpeg', 0.85); };
    i.src = u;
  });
}
ACT.slipSend = function () {
  var id = S.pid, cid = S.cid; file64(S.slipF, 2000).then(function (d) { S.busy = 'slip'; draw(); return call('pay', { campaign: cid, person: id, status: 'slip_uploaded', amount: num(F.amt), date: F.pd, ref: F.ref, slip: { data: d }, uid: uid() }); })
    .then(function () { S.busy = ''; S.slip = false; S.boot.waiting++; S.sid = ''; S.sf = 'slip_uploaded'; toast("Sent to Check slips", "Check it", 'go|slips'); if (S.pid === id) person(id, true); }).catch(fail);
};
S.sf = 'slip_uploaded'; S.slc = '';
function slips() { S.sl = null; S.sid = ''; draw(); call('slips', { id: S.slc }).then(function (r) { S.sl = r.rows; if (!S.slc) S.boot.waiting = r.rows.filter(function (x) { return x.status === 'slip_uploaded'; }).length; draw(); }).catch(function (e) { S.sl = []; fail(e); }); }
VIEW.slips = function () {
  if (!S.sl) return wait("Opening payments…");
  var q = (S.lq || '').toLowerCase().replace(/,/g, '').trim(), l = S.sl.filter(function (x) { return q ? [x.name, x.person, x.ref, x.amount, x.campaignName].join(' ').toLowerCase().indexOf(q) > -1 : x.status === S.sf; }), c = by(l, S.sid) || l[0], cnt = function (k) { return S.sl.filter(function (x) { return x.status === k; }).length; };
  if (c && c.id !== S.sid) { S.sid = c.id; fillPay(c); }
  return "<section class=\"list\"><div class=\"hd\"><h1>Check slips</h1>" + campSel(S.slc, 'slc', "All campaigns") + "<input class=\"i\" type=\"search\" data-k=\"lq\" aria-label=\"Search payments\" placeholder=\"Name, reference or amount\" value=\"" + esc(S.lq) + '"><div class="g2">' + [['slip_uploaded', "To check"], ['awaiting_slip', "Awaiting slip"], ['paid', "Paid"], ['refunded', "Refunded"]].map(function (x) { return chip(x[1] + ' ' + cnt(x[0]), !q && S.sf === x[0], 'sf|' + x[0]); }).join('') + '</div></div><div class="sc" data-s="sl">' + (l.map(function (x) { return '<button class="pr" data-a="slip|' + x.id + '" aria-pressed="' + (c === x) + '"><span class="x"><b>' + esc(x.name) + '</b><span class="m" style="display:block">' + esc(x.campaignName) + '</span><span class="m" style="display:block">' + money(x) + (x.date ? " · transferred " + dt(x.date) : '') + '</span></span></button>'; }).join('') || '<p class="cs m">' + (q ? "Nothing matches" : "Nothing here") + '</p>') + '</div></section>' +
    '<section class="pane mid"><div class="col" style="max-width:680px">' + back() + (c ? slipCard(c) : "<p class=\"m\">Nothing to check</p>") + '</div></section>';
};
function fillPay(c) { F.amt = c.amount || ''; F.pd = c.date || ''; F.ref = c.ref || ''; }
function cmp(c) { var a = Number(num(F.amt)) || 0, d = a - (c.fee || 0), bad = c.fee && a && d; return '<div id="cmp" class="box ' + (bad ? 'red' : '') + '">' + (!c.fee ? "This event has no price yet" : !a ? "Event price " + n(c.fee) + " THB" : !d ? "Matches the event price of " + n(c.fee) + " THB" : "<b>Amount is " + (d < 0 ? "short by " : "over by ") + n(Math.abs(d)) + " THB</b> against the event price of " + n(c.fee) + " THB") + '</div>'; }
function slipCard(c) {
  var end = c.status === 'paid' || c.status === 'refunded';
  return '<div><h1>' + esc(c.name) + '</h1><div class="m">' + esc(c.campaignName) + " · registered " + dt(c.reg) + '</div></div>' + (c.url ? '<a class="btn" href="' + esc(c.url) + "\" target=\"_blank\" rel=\"noopener\">Open the slip in Google Drive</a>" : "<div class=\"box cream\">No slip yet. Attach it from the customer page in the campaign</div>") +
    '<div class="g2">' + inp('amt', "Amount transferred (THB)", { m: 'decimal' }) + inp('pd', "Transfer date", { t: 'date' }) + '</div>' + inp('ref', "Reference") + cmp(c) +
    '<div class="row" style="flex-wrap:wrap">' + (c.status === 'paid' ? btn("Refunded", 'payTo|refunded') : c.status === 'refunded' ? '' : btn("Confirm the money has arrived", 'payTo|paid', 'pri big') + (c.status === 'slip_uploaded' ? btn("Send back to follow up", 'payTo|awaiting_slip', 'big') : '')) + btn("Go to the customer", 'payPerson', end ? '' : 'big') + '</div>' + (!end ? "<p class=\"m\">Check your bank account for the money before confirming</p>" : c.confirmed ? "<p class=\"m\">Confirmed on " + dt(c.confirmed) + '</p>' : '');
}
ACT.slip = function (id) { S.sid = id; S.open = true; fillPay(by(S.sl, id)); draw(); };
ACT.sf = function (k) { S.sf = k; S.lq = ''; S.sid = ''; draw(); };
ACT.slc = function (v) { S.slc = v; slips(); };
ACT.payTo = function (st) { call('pay', { id: S.sid, status: st, amount: num(F.amt), date: F.pd, ref: F.ref, uid: uid() }).then(function () { toast(st === 'paid' ? "Payment confirmed" : st === 'refunded' ? "Refund recorded" : "Sent back. It is now under Awaiting slip"); S.pc = {}; S.open = false; slips(); }).catch(fail); };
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
    add = "<button class=\"btn gold\" data-a=\"addp\" aria-label=\"+ New customer\">" + (sm ? "+ Add" : "+ New customer") + '</button>', box = "<input class=\"i\" type=\"search\" enterkeyhint=\"search\" autocomplete=\"off\" data-k=\"cq\" aria-label=\"Search customers\" placeholder=\"Name, company, position or phone\" value=\"" + esc(S.cq) + '">',
    abc = ['A', 'B', 'C'].map(function (t) { return chip("Grade " + t, S.cp === t, 'cp|' + t); }).join(''), opt = function (l, v) { return l.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === (v || '') ? ' selected' : '') + '>' + x[1] + '</option>'; }).join(''); },
    sel = S.ix && !remote() ? "<div class=\"g2\"><select class=\"i\" aria-label=\"Status\" data-c=\"cs\">" + opt([['', "Any status"], ['tel', "Has a phone number"], ['New', STN.New], ['Contacted', STN.Contacted], ['To verify', STN['To verify']], ['Do not contact', STN['Do not contact']]], S.cs) + "</select><select class=\"i\" aria-label=\"Sort by\" data-c=\"cn\">" + opt([['', "By medal"], ['freq', "Most events"], ['name', "Name A–Z"]], S.cn) + '</select></div>' : '',
    cnt = '<div class="m cnt">' + (S.busy === 'list' ? "Searching…" : cntText()) + '</div>';
  return "<section class=\"list\"><div class=\"hd\"><h1>Customers</h1>" + (sm ? '<div class="row"><div class="x">' + box + '</div>' + add + '</div>' : add + box + '<div class="g3">' + abc + '</div>' + sel) + cnt + '</div><div class="sc" data-s="cl">' + (S.busy === 'list' ? wait() : S.rows.length ? vlist(function (r) { return prow(r, [r.position, r.company].filter(Boolean).join(' · '), r.status); }) : "<p class=\"cs m\">No match. Try a shorter word or remove a filter</p>") + '</div>' + (sm ? '<div class="dock">' + sel + '<div class="row">' + btn("Search", 'find', 'pri x') + abc + '</div></div>' : '') + '</section><div class="split mid">' + detail() +
    (ok ? "<section class=\"pane side\"><h2>What next</h2>" + (free.map(function (c) { return btn("Add to " + c.name, 'addTo|' + c.id); }).join('') || (openCamps().length ? '' : btn("Open the first campaign", 'newCamp', 'gold'))) + (S.per.speaker ? btn("See on the Speakers page", 'toSpk|' + S.per.speaker) : btn("Make a speaker", 'mkSpk')) + btn("Send contacts to iPhone", 'sync') + noteBox() + '</section>' : '') + bar() + '</div>';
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
  return "<section class=\"pane\" style=\"flex:1\" data-s=\"addp\"><div class=\"row\"><h1 class=\"x\">New customer</h1>" + btn("Back", 'go|clients') + "</div><div class=\"row\" style=\"align-items:flex-start;gap:24px;flex-wrap:wrap\"><div class=\"col\" style=\"flex:1 1 300px\"><h2>1. Enter what you have</h2><label class=\"btn gold big\">Take or choose a business card photo<input type=\"file\" accept=\"image/*\" data-c=\"card\" hidden></label>" + (S.busy === 'ocr' ? "<div class=\"box\" role=\"status\">Reading the card…</div>" : '') + area('raw', "Or type, paste, or use “Scan Text” on the iPad", "e.g. Ms Somying Sample\nBusiness Development Manager\nSample Company Limited\n08x-xxx-xxxx", 8) + btn("Sort into the fields", 'sort', 'pri') + "<p class=\"m\">Photos are read by your own Google Drive. Customer data is never sent to Gemini</p></div>" +
    "<div class=\"col\" style=\"flex:1.3 1 360px\"><h2>2. Check and save</h2><div class=\"g2\">" + inp('title', "Title") + inp('first', EN ? 'First name' : "Name") + inp('last', "Last name") + inp('position', "Position") + inp('company', "Company") + inp('mobile', "Mobile", { m: 'tel' }) + inp('email', "Email", { m: 'email' }) + inp('line', 'LINE ID') + '</div>' + inp('note', "Note") + "<b>Where did this contact come from</b><div class=\"chips\">" + pick('src', /*keep*/['นามบัตร', 'งานสัมมนา', 'ลูกค้าติดต่อมา', 'เพื่อนแนะนำ', 'อื่น ๆ']/*end*/) + "</div><b>Owner</b><div class=\"chips\">" + pick('own', S.boot.owners.map(function (o) { return [o[0] === '-' ? '' : o[0], tr(o[1])]; })) + '</div>' +
    (s.same ? "<div class=\"box cream col\"><b>Looks like someone already in Marq</b>" + s.same.map(function (p) { return '<div class="row"><span class="x"><b>' + esc(p.name) + '</b><span class="m" style="display:block">' + esc([p.company, tr(p.why)].filter(Boolean).join(' · ')) + '</span></span>' + btn("Fill in this one", 'npSave|' + p.id) + '</div>'; }).join('') + '<div>' + btn("Not the same person, add new", 'npSave|new') + '</div></div>' : btn(S.busy === 'np' ? "Checking…" : "Check for duplicates and save", 'npCheck', 'pri big', S.busy === 'np' ? ' disabled' : '')) + '</div></div></section>';
};
function sortRaw() { var o = parse(F.raw); NP.forEach(function (k) { if (o[k]) F[k] = o[k]; }); S.np.same = null; draw(); toast(o.first ? "Sorted into the fields. Check before saving" : "Could not read the name. Please type it"); }
ACT.sort = function () { if (!F.raw.trim()) return toast("Enter some text first"); sortRaw(); };
ACT.card = function (v, el) { file64(el.files[0], 2200).then(function (d) { S.busy = 'ocr'; F.src = /*keep*/'นามบัตร'/*end*/; draw(); return call('ocr', { image: d }); }).then(function (r) { S.busy = ''; F.raw = r.text; sortRaw(); }).catch(fail); };
ACT.npCheck = function () {
  if (!F.first.trim()) return toast("Enter the name first"); if (!F.src) return toast("Choose where the contact came from first");
  S.busy = 'np'; draw(); call('same', { first: F.first, last: F.last, mobile: F.mobile, email: F.email }).then(function (r) { S.busy = ''; if (r.rows.length) { S.np.same = r.rows; draw(); } else ACT.npSave('new'); }).catch(fail);
};
ACT.npSave = function (into) {
  var a = { source: F.src, owner: F.own, uid: uid() }; NP.forEach(function (k) { a[k] = F[k]; }); if (into !== 'new') a.into = into; S.busy = 'np'; draw();
  call('newPerson', a).then(function (r) { S.busy = ''; S.scr = 'clients'; S.ix = null; S.cs = ''; S.cq = (F.first + ' ' + F.last).trim(); S.cp = ''; S.pid = r.id; S.open = true; search(); person(r.id); toast(r.created ? "Customer added" : "Filled " + (Array.isArray(r.updated) ? r.updated.length : r.updated || 0) + " fields. Values that differ are kept in the notes"); }).catch(fail);
};

/* ---------- names to the iPhone: a .vcf file, free ---------- */
ACT.sync = function () { S.scr = 'sync'; S.syT = 'A'; S.syC = S.cid; loadSync(); };
function loadSync() { S.sy = null; draw(); (S.syC ? call('list', { id: S.syC, tier: S.syT, limit: 300 }) : call('search', { priority: S.syT, q: '' })).then(function (r) { S.sy = r.rows.filter(function (x) { return x.ct !== false; }).map(function (x) { return { id: x.id, name: x.name, sub: x.company, on: true }; }); draw(); }).catch(fail); }
function tick(l, act) { return l.map(function (x, i) { return '<label class="row li"><input type="checkbox" class="ck" data-c="' + act + '" data-i="' + i + '"' + (x.on ? ' checked' : '') + '><span class="x"><b>' + esc(x.name) + '</b><span class="m" style="display:block">' + esc(x.sub) + '</span></span></label>'; }).join('') || "<p class=\"m\">Nobody in this group</p>"; }
VIEW.sync = function () {
  var l = S.sy, k = l ? l.filter(function (x) { return x.on; }).length : 0;
  return "<section class=\"pane\" style=\"flex:1\" data-s=\"sy\"><div class=\"col\" style=\"max-width:820px\"><div class=\"row\"><h1 class=\"x\">Send contacts to iPhone</h1>" + btn("Back", 'go|clients') + "</div><p>Choose only the people you will call. The app makes a contacts file (.vcf) to AirDrop to your iPhone or open there</p><div class=\"row\" style=\"flex-wrap:wrap\"><div class=\"x\" style=\"min-width:200px\">" + campSel(S.syC, 'syC', "All customers") + '</div>' + ['A', 'B', 'C'].map(function (t) { return chip("Group " + t, S.syT === t, 'syT|' + t); }).join('') + '</div>' + (l ? '<div class="row">' + btn("Send " + n(k) + " List", 'syGo', 'pri big', k ? '' : ' disabled') + btn(k === l.length ? "Clear all" : "Select all", 'syAll') + "</div><p class=\"m\">At most 300 at a time. People marked Do not contact are skipped, and every export is logged</p><div>" + tick(l, 'syTick') + '</div>' : wait()) + '</div></section>';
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
function give(name, data, type) { S.file = new File([data], name, { type: type }); toast("The file is ready", "Open or send the file", 'share'); }
ACT.share = function () {
  var f = S.file, dl = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 6e4); };
  if (navigator.maxTouchPoints > 0 && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function (e) { if (e.name !== 'AbortError') dl(); }); else dl();
};
ACT.syGo = function () { call('contacts', { ids: S.sy.filter(function (x) { return x.on; }).map(function (x) { return x.id; }) }).then(function (r) { give('Marq-' + today() + '.vcf', vcf(r.rows), 'text/vcard'); }).catch(fail); };

/* ---------- group message: three boxes, then one person at a time ---------- */
var TONE = /*keep*/['สุภาพ เป็นมืออาชีพ', 'กันเอง อบอุ่น', 'สั้น กระชับ']/*end*/;
ACT.msg = function () { S.scr = 'msg'; S.mt = S.tier || 'A'; S.mg = null; S.mi = -1; F.tone = F.tone || TONE[0]; F.m1 = F.m2 = F.m3 = ''; think(); people(); };
function think() { S.busy = 'msg'; draw(); call('message', { id: S.cid, tone: F.tone }).then(function (r) { S.busy = ''; S.mg = r; fillMsg(); draw(); if (r.error) toast(tr(r.error) + " The default message is used instead. You can edit it"); }).catch(fail); }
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
  if (S.mi >= 0) return '<section class="pane" style="flex:1"><div class="col" style="max-width:720px"><div class="row"><h1 class="x">' + (cur ? "Person " + (S.mi + 1) + " of " + on.length : "All sent") + '</h1>' + btn(cur ? "Stop sending" : "Back", cur ? 'mStop' : 'go|work') + '</div>' + (cur ? '<div><h2>' + esc(cur.name) + '</h2><div class="m">' + esc(cur.sub) + '</div></div><div class="box cream say">' + esc(full(cur.name)) + '</div>' + btn("1. Open LINE and choose this person", 'mLine', 'pri big') + '<div class="row">' + btn("2. Sent, go to the next person", 'mSent', 'gold') + btn("Skip", 'mSkip') + "</div><p class=\"m\">Tap “Sent” only after you have really sent it. Marq records it and sets a follow-up in 3 days</p>" : "<p>Each message is recorded in that person’s history</p>") + '</div></section>';
  var miss = [!c.date ? "date" : '', !c.place ? "place" : ''].filter(Boolean).join("and");
  return "<div class=\"split mid\"><section class=\"pane mid\" data-s=\"mg\"><div class=\"row\"><h1 class=\"x\">Message a group</h1>" + btn("Back", 'go|work') + '</div><div class="m">' + esc(c.name) + '</div><div class="chips">' + ['A', 'B', 'C'].map(function (t) { return chip("Group " + t, S.mt === t, 'mt|' + t); }).join('') + "</div><b>Tone</b><div class=\"chips\">" + TONE.map(function (t) { return chip(tr(t), F.tone === t, 'tone|' + t); }).join('') + '</div>' + (miss ? "<div class=\"box red row\"><span class=\"x\">This event has no" + miss + " yet. Add it before sending</span>" + btn("Add it now", 'edFrom') + '</div>' : '') + (S.busy === 'msg' ? wait("Writing the message…") : area('m1', "Invitation, group " + S.mt, '', 3) + area('m2', "Event details", '', 7) + area('m3', "Registration", '', 2) + '<div>' + btn("Write again", 'mAgain') + '</div>') + "</section><section class=\"pane side\" data-s=\"ml\"><h2>Choose who to send to</h2>" + (l ? btn("Start sending to " + n(on.length) + " people", 'mGo', 'pri big', on.length && !miss && F.m1 ? '' : ' disabled') + "<p class=\"m\">LINE messages go out one by one. The app opens each message with the name filled in. People already contacted are not ticked" + (S.mall > 300 ? " Showing the first 300 of " + n(S.mall) : '') + '</p>' + btn(on.length && on.length === l.length ? "Clear all" : "Select all", 'mAll') + '<div>' + tick(l, 'mTick') + '</div>' : wait()) + '</section></div>';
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
  return "<section class=\"pane\" style=\"flex:1\" data-s=\"cr\"><div class=\"col\" style=\"max-width:940px\"><div class=\"row\"><h1 class=\"x\">New campaign</h1>" + btn("Back", 'go|dash') + '</div>' + area('goal', "Goal of the event", "e.g. Land price seminar, 20 January 2027, 60 seats", 2) + '<div>' + btn(r ? "Analyse again" : "Analyse the target group", 'pv', r ? '' : 'pri big', S.busy === 'pv' ? ' disabled' : '') + '</div>' + (S.busy === 'pv' ? wait("Sorting all customers…") : !r ? '' :
    "<label class=\"f\">Topic used to sort the list<select data-c=\"pvT\">" + (S.ai ? '<option value="">' + esc(S.ai.name || "New topic") + " (new topic)</option>" : r.tiers ? '' : "<option value=\"\">Choose a topic</option>") + r.topics.map(function (t) { return '<option value="' + t[0] + '"' + (!ai && t[0] === r.topic ? ' selected' : '') + '>' + esc(tr(t[1])) + '</option>'; }).join('') + '</select></label>' + (ai && S.ai.reason ? '<div class="box">' + esc(S.ai.reason) + '</div>' : '') + (r.def ? defBox(r) : '') +
    (r.tiers ? '<div class="g3">' + ['A', 'B', 'C'].map(function (t) { var x = r.tiers[t]; return '<button class="card" data-a="plOn|' + t + '" aria-pressed="' + (S.pl && S.pl.t === t ? 'true' : 'false') + '"><div class="row"><span class="tier ' + t + '">' + t + '</span><b class="n" style="font-size:26px">' + n(x.n) + "</b></div><div class=\"m\">With phone: " + n(x.mob) + " people</div><div class=\"m\" style=\"padding-top:6px\">" + { A: "Call first. Came to this topic before", B: "Came to a related topic or to several events", C: "Right position and business, but never came" }[t] + "</div><div class=\"b\" style=\"padding-top:6px;text-decoration:underline\">See the names</div></button>"; }).join('') + '</div>' + preList() + (r.past ? "<p class=\"m\">People who already took this course, left out: " + n(r.past) + " people</p>" : '') : "<div class=\"box red\">Marq does not know the topic yet. Choose the closest one</div>") +
    (S.boot.me.scope ? "<div class=\"box\">A new campaign is sorted from all customers. Each account then sees only the customers it is set to show</div>" : '') + "<h2>Event details, can be added later</h2>" + campForm() + '<div>' + btn(S.busy === 'mk' ? "Opening the campaign…" : "Open the campaign and start with group A", 'mk', 'gold', r.tiers && S.busy !== 'mk' ? '' : ' disabled') + '</div>') + '</div></section>';
};
/* The people a new campaign would get, before it is opened. */
function preList() { var l = S.pl; return !l ? '' : "<div class=\"card\"><h2>Names in group " + l.t + '</h2>' + (l.rows ? l.rows.map(function (r) { return '<div class="li"><b>' + esc(r.name) + '</b><div class="m">' + esc([r.position, r.company].filter(Boolean).join(' · ')) + '</div><div class="m">' + esc(tr(r.reason)) + '</div></div>'; }).join('') + (l.rows.length < l.total ? btn("Show more (left " + n(l.total - l.rows.length) + ')', 'plMore') : '') : wait()) + '</div>'; }
function plGet() { var l = S.pl; call('list', { pre: Object.assign({ goal: F.goal, date: F.date }, S.pa), tier: l.t, offset: (l.rows || []).length, limit: 20 }).then(function (r) { if (S.pl !== l) return; l.rows = (l.rows || []).concat(r.rows); l.total = r.total; draw(); }).catch(fail); }
ACT.plOn = function (t) { if (S.pl && S.pl.t === t) { S.pl = null; return draw(); } S.pl = { t: t, rows: null, total: 0 }; draw(); plGet(); };
ACT.plMore = plGet;
/* Who a topic of Top's own should reach: near topics, customer groups, words. */
function defBox(r) {
  if (!S.df) return '<div>' + btn("Edit the sorting rules", 'dfOn') + '</div>'; var d = S.df, ch = function (k, l) { return '<div class="chips">' + l.map(function (x) { return chip(x[1], d[k].indexOf(x[0]) > -1, 'dfT|' + k + '|' + x[0]); }).join('') + '</div>'; };
  return "<div class=\"card col\"><h2>Sorting rules</h2>" + inp('dfn', "Topic name") + "<b>Related past topics</b>" + ch('near', r.topics.filter(function (x) { return x[0] !== d.key; })) + "<b>Matching customer groups</b>" + ch('segs', r.segments) + inp('dfw', "Words in past event names, separated by commas") + inp('dfb', "Words in company names or positions, separated by commas") + '<div class="g2">' + chip("Can come again", !d.once, 'dfO|0') + chip("Taken once only", !!d.once, 'dfO|1') + '</div><div class="row">' + btn("Sort again", 'dfGo', 'pri') + btn("Do not change", 'dfOff') + '</div></div>';
}
ACT.dfOn = function () { var d = S.pv.def; S.df = { key: d.key, near: d.near.slice(), segs: d.segs.slice(), once: d.once, reason: d.reason, source: d.source }; F.dfn = d.name; F.dfw = d.words.join(', '); F.dfb = d.biz.join(', '); draw(); };
ACT.dfOff = function () { S.df = false; draw(); };
ACT.dfT = function (k, v) { var l = S.df[k], i = l.indexOf(v); if (i < 0) l.push(v); else l.splice(i, 1); draw(); };
ACT.dfO = function (v) { S.df.once = +v; draw(); };
ACT.dfGo = function () { if (!F.dfn.trim()) return toast("Enter the topic name first"); var d = Object.assign({}, S.df, { name: F.dfn, words: F.dfw, biz: F.dfb }); if (S.ai) S.ai = Object.assign({}, S.ai, d); pre({ def: d }).then(function () { if (S.pv && S.pv.def && S.pv.def.dropped.length) toast("Left out words that are too broad: " + S.pv.def.dropped.join(', ')); }); };
function campForm() { return '<div class="g2">' + inp('cname', "Campaign name") + inp('date', "Event date", { t: 'date' }) + inp('time', "Time", { p: '09:00–16:00' }) + inp('place', "Place") + inp('cfee', "Fee (THB), leave empty if free", { m: 'numeric' }) + inp('seats', "Seats", { m: 'numeric' }) + inp('url', "Registration link", { t: 'url', p: 'https://' }) + '</div>'; }
function campVals() { return { name: F.cname, date: F.date, time: F.time, place: F.place, fee: num(F.cfee), seats: num(F.seats), url: F.url }; }
ACT.pv = function () { if (!F.goal.trim()) return toast("Enter the goal of the event first"); F.cname = F.date = F.seats = ''; S.ai = null; pre(); };
ACT.pvT = function (t) { pre(t ? { topic: t } : { def: S.ai }); };
ACT.mk = function () {
  if (S.busy) return; S.busy = 'mk'; draw(); call('create', Object.assign({ goal: F.goal, uid: S.cuid }, S.pa, campVals())).then(function (c) { S.busy = ''; if (!camp(c.id)) S.boot.campaigns.unshift(c); setCid(c.id); S.scr = 'work'; S.tier = 'A'; S.st = 'q'; S.pid = ''; S.per = null; list(); toast("The campaign is open. You can start with group A"); }).catch(fail);
};

/* ---------- dashboard ---------- */
S.dv = 'camp'; S.unit = 'day'; S.day = today(); S.dc = '';
function range() {
  var d = S.day, u = S.unit, y = +d.slice(0, 4), m = d.slice(0, 7), a, b;
  if (u === 'day') return [d, d, dt(d)];
  if (u === 'week') { a = plus(d, -((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7)); b = plus(a, 6); return [a, b, dt(a) + ' – ' + dt(b)]; }
  if (u === 'month') return [m + '-01', new Date(Date.UTC(y, +d.slice(5, 7), 0)).toISOString().slice(0, 10), dt(m)];
  return [y + '-01-01', y + '-12-31', "Year " + (y + YR)];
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
  var d = S.ds, tabs = '<div class="g2">' + chip("By campaign", S.dv === 'camp', 'dv|camp') + chip("By period", S.dv === 'time', 'dv|time') + '</div>', nw = btn("+ New campaign", 'newCamp', 'gold');
  if (S.dv === 'time') return "<section class=\"pane\" style=\"flex:1;min-width:0\" data-s=\"dt\"><div class=\"row dh\" style=\"flex-wrap:wrap\"><h1 class=\"x\">Dashboard</h1>" + tabs + nw + '</div>' + period() + '</section>';
  if (!S.boot.campaigns.length) return noCamp();
  return "<section class=\"list\"><div class=\"hd\"><h1>Dashboard</h1>" + nw + tabs + '</div><div class="sc" data-s="dl"><div class="cs">' + S.boot.campaigns.map(function (c) { return '<button class="cc" data-a="dc|' + c.id + '" aria-pressed="' + (c.id === S.cid) + '"><b>' + esc(c.name) + '</b><span class="m" style="display:block">' + (c.status === 'Closed' ? "Closed" : c.date ? dt(c.date) : "No date yet") + ' · ' + n(+c.a + +c.b + +c.c) + " people</span></button>"; }).join('') + (S.boot.demo && !S.demo ? '<button class="cc" data-a="demoOn"><b>' + esc(S.boot.demo) + "</b> <span class=\"tag\">Sample</span><span class=\"m\" style=\"display:block\">Made-up data, not part of the real numbers</span></button>" : '') + '</div></div></section><section class="pane mid" data-s="dd">' + back() + (!d ? wait() : d.err ? '<div class="box red">' + esc(tr(d.err)) + '</div>' : d.tiers ? (S.ed ? edit(d) : campDash(d)) : wait()) + '</section>';
};
function campDash(c) {
  var all = c.tiers.A.n + c.tiers.B.n + c.tiers.C.n, k = c.k;
  return '<div class="row" style="align-items:flex-start;flex-wrap:wrap"><div style="flex:1 1 300px;min-width:0"><h1>' + esc(c.name) + '</h1><div class="m">' + esc([c.date ? dt(c.date) : "No date yet", c.time, c.place || "No place yet", c.fee ? n(c.fee) + " THB" : "Free"].filter(Boolean).join(' · ')) + '</div></div>' + btn("Edit details", 'ed') + btn("Export Excel", 'xl|' + c.id) + '</div>' + kp([["Contacted", n(k.ppl), "of " + n(all) + " people"], ["Reached", n(k.ok), pc(k.ok, k.ppl) + " of contacted"], ["Registered", n(c.reg), c.seats ? "Target " + n(c.seats) + " seats" : ''], ["Paid", n(k.paid), n(k.amt) + " THB"]]) +
    "<div><h2>Open a group to keep working</h2><div class=\"g3\" style=\"padding-top:8px\">" + ['A', 'B', 'C'].map(function (t) { var x = c.tiers[t]; return '<button class="card" data-a="wk|' + t + '"><span class="row"><span class="tier ' + t + '">' + t + '</span><b class="n" style="font-size:26px">' + n(x.n) + '</b></span><span class="bar" style="display:block"><i style="width:' + (x.n ? x.done / x.n * 100 : 0) + "%\"></i></span><span class=\"m\">Contacted " + n(x.done) + " · left " + n(x.n - x.done) + '</span></button>'; }).join('') + '</div></div>' +
    '<div class="chips">' + btn("Follow up today " + n(c.due), 'wkS|due') + btn("Registered " + n(c.reg), 'wkS|reg') + btn("Awaiting payment " + n(k.wait), 'wkPay') + btn("Speakers", 'wkSpk') + btn("Message a group", 'msg') + "</div><div><h2>Progress (people)</h2>" + hb([["All", all], ["Contacted", k.ppl], ["Reached", k.ok], ["Registered", c.reg], ["Paid", k.paid]]) + '</div>';
}
function edit(c) { return "<div class=\"row\"><h1 class=\"x\">Edit campaign details</h1>" + btn("Cancel", 'edOff') + '</div>' + campForm() + '<div class="row">' + btn("Save", 'edSave', 'pri big') + btn(c.status === 'Closed' ? "Reopen this campaign" : "Close campaign", 'edClose') + '</div>'; }
ACT.ed = function () { var c = S.ds; if (!c || !c.tiers) return; S.ed = true; F.cname = c.name; F.date = c.date || ''; F.time = c.time || ''; F.place = c.place || ''; F.cfee = c.fee || ''; F.seats = c.seats || ''; F.url = c.url || ''; draw(); };
ACT.edOff = function () { S.ed = false; draw(); };
function upd(p, t) { return call('update', { id: S.cid, patch: p }).then(function (c) { upCamp(c); S.ed = false; S.pc = {}; toast(t); dash(); }).catch(fail); }
ACT.edSave = function () { upd(campVals(), "Saved"); };
ACT.edClose = function () { var o = S.ds.status !== 'Closed'; upd({ status: o ? 'Closed' : 'Active' }, o ? "Campaign closed. You can reopen it" : "Campaign opened"); };
ACT.dc = function (id) { setCid(id); S.pid = ''; S.ed = false; S.open = true; dash(); };
ACT.dv = function (v) { S.dv = v; S.ed = false; S.open = false; dash(); };
function goWork(t, s) { S.scr = 'work'; S.tier = t; S.st = s; S.open = false; S.pid = ''; S.per = null; list(); }
ACT.wk = function (t) { goWork(t, 'new'); };
ACT.wkS = function (s) { goWork('', s); };
ACT.wkPay = function () { S.slc = S.cid; S.sf = 'awaiting_slip'; S.scr = 'slips'; S.open = false; slips(); };
ACT.wkSpk = function () { S.scr = 'speak'; S.sv = 'invite'; S.tc = S.cid; S.tk = S.sp = ''; S.open = false; spk(); };
function period() {
  var r = range(), d = S.ds, u = S.unit, h = '<div class="row pick" style="flex-wrap:wrap"><div class="chips">' + [['day', "Day"], ['week', "Week"], ['month', "Month"], ['year', "Year"]].map(function (x) { return chip(x[1], u === x[0], 'unit|' + x[0]); }).join('') + '</div><div class="row step">' + btn('‹', 'mv|-1', '', " aria-label=\"Previous\"") + '<b class="x" style="min-width:120px;text-align:center">' + r[2] + '</b>' + btn('›', 'mv|1', '', " aria-label=\"Next\"") + '</div><div class="x" style="min-width:180px">' + campSel(S.dc, 'dcF', "All campaigns") + '</div>' + btn("Export Excel", 'xl') + '</div>';
  if (d && d.err) return h + '<div class="box red">' + esc(tr(d.err)) + '</div>'; if (!d || !d.buckets) return h + wait();
  var B = {}, ks = [], k = d.k, i, x; d.buckets.forEach(function (b) { B[b.key] = b; });
  if (u === 'year') for (i = 1; i < 13; i++) ks.push(r[0].slice(0, 5) + ('0' + i).slice(-2)); else for (x = r[0]; x <= r[1]; x = plus(x, 1)) ks.push(x);
  var mx = Math.max.apply(null, ks.map(function (k) { return (B[k] || {}).calls || 0; }).concat(1));
  return h + kp([["Contacted (people)", n(k.ppl), n(k.calls) + " times"], ["Reached", n(k.ok), pc(k.ok, k.ppl) + " of contacted"], ["Registered", n(k.reg), pc(k.reg, k.ok) + " of reached"], ["Payments confirmed", n(k.paid), n(k.amt) + " THB"], ["New customers", S.dc ? '–' : n(k.fresh), S.dc ? "Shown when all campaigns are selected" : ''], ["Follow-ups due", n(k.due), "up to today"]]) +
    (u !== 'day' ? "<div><h2>Contacts made. Tap a bar to look closer</h2><div class=\"vb\">" + ks.map(function (b) { var v = (B[b] || {}).calls || 0; return '<button data-a="dig|' + b + '" aria-label="' + dt(b) + ' ' + v + " times\" title=\"" + dt(b) + ': ' + v + " times\">" + (v && ks.length < 13 ? v : '') + '<i style="height:' + v / mx * 86 + '%"></i></button>'; }).join('') + '</div><div class="vx">' + ks.map(function (b, i) { return '<span>' + (u === 'year' ? MO[i] : ks.length > 7 ? (i % 5 ? '' : +b.slice(8)) : +b.slice(8) + ' ' + MO[+b.slice(5, 7) - 1]) + '</span>'; }).join('') + '</div></div>' : '') +
    (k.calls || k.paid ? "<div class=\"row\" style=\"align-items:flex-start;gap:28px;flex-wrap:wrap\"><div style=\"flex:1 1 280px\"><h2>Channel (times)</h2>" + hb(Object.keys(d.ch).map(function (c) { return [tr(c), d.ch[c]]; }).filter(function (c) { return c[1]; })) + "</div><div style=\"flex:1 1 280px\"><h2>Result (times)</h2>" + hb(Object.keys(d.res).map(function (c) { return [tr(c), d.res[c]]; }).filter(function (c) { return c[1]; }).sort(function (a, b) { return b[1] - a[1]; })) + '</div></div>' +
      (S.dc || !d.camps.length ? '' : tbl(["Campaigns", "Contacted", "Reached", "Registered", "Paid", "THB"], d.camps.map(function (c) { return { r: [esc(c.name), n(c.ppl), n(c.ok), n(c.reg), n(c.paid), n(c.amt)] }; }), 2)) +
      "<div><h2>Latest records in this period</h2>" + d.logs.map(function (l) { return '<div class="li row"><span class="x"><b>' + esc(l.name) + '</b> ' + esc(tr(l.res)) + '<span class="m" style="display:block">' + dt(l.at) + ' · ' + esc(tr(l.ch)) + ' · ' + esc(l.camp) + (l.by ? ' · ' + esc(l.by) : '') + (l.note ? ' · ' + esc(l.note) : '') + '</span></span>' + (S.vq === l.id ? btn("Yes, cancel it", 'vd|' + l.id, 'pri') : btn("Cancel", 'vq|' + l.id)) + '</div>'; }).join('') + '</div>' : "<p class=\"m\">Nothing recorded in this period</p>");
}
ACT.unit = function (u) { S.unit = u; dash(); };
ACT.dcF = function (v) { S.dc = v; dash(); };
ACT.vq = function (id) { S.vq = id; draw(); };
ACT.vd = function (id) { call('void', { activity: id }).then(function (r) { S.pc = {}; toast(r.warn || "The record was cancelled. The original stays in Marq_DB"); dash(); }).catch(fail); };
ACT.mv = function (k) {
  k = +k; var d = S.day, y = +d.slice(0, 4), m = +d.slice(5, 7) - 1;
  S.day = S.unit === 'day' ? plus(d, k) : S.unit === 'week' ? plus(d, 7 * k) : new Date(S.unit === 'year' ? Date.UTC(y + k, 0, 1) : Date.UTC(y, m + k, 1)).toISOString().slice(0, 10); dash();
};
ACT.dig = function (b) { S.unit = b.length === 7 ? 'month' : 'day'; S.day = b.length === 7 ? b + '-01' : b; dash(); };
ACT.xl = function (id) {
  var r = range(), a = typeof id === 'string' && id ? { id: id } : { from: r[0], to: r[1], id: S.dc }; toast("Making the Excel file");
  call('export', a).then(function (r) { var b = atob(r.data), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); give(r.name, u, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); }).catch(fail);
};

/* ---------- evaluation ---------- */
var MIN = 30; /* fewer people contacted than this: no rate is shown */
function perf() { S.pf = null; draw(); call('perf').then(function (r) { S.pf = r; S.pfc = ''; draw(); }).catch(fail); }
VIEW.perf = function () {
  if (!S.pf) return wait("Working out the results…"); var L = S.pf.camps.slice(), ch = {}; if (!L.length) return noCamp();
  L.forEach(function (c) { c.rate = c.ppl ? c.reg / c.ppl * 100 : 0; Object.keys(c.ch).forEach(function (k) { var x = ch[k] = ch[k] || { ppl: 0, reg: 0, cost: 0 }; x.ppl += c.ch[k].ppl || 0; x.reg += c.ch[k].reg || 0; x.cost += c.ch[k].cost || 0; }); });
  L.sort(function (a, b) { return (b.ppl >= MIN) - (a.ppl >= MIN) || b.rate - a.rate; });
  var ok = L.filter(function (c) { return c.ppl >= MIN; }), CL = Object.keys(ch).map(function (k) { return Object.assign({ k: k, rate: ch[k].ppl ? ch[k].reg / ch[k].ppl * 100 : 0 }, ch[k]); }).filter(function (c) { return c.ppl || c.reg || c.cost; }).sort(function (a, b) { return (b.ppl >= MIN) - (a.ppl >= MIN) || b.rate - a.rate || b.reg - a.reg; }), bc = CL.filter(function (c) { return c.ppl >= MIN && c.reg; })[0];
  var cur = L.filter(function (c) { return c.camp.id === (S.pfc || S.cid); })[0] || L[0]; if (S.pfc !== cur.camp.id) { S.pfc = cur.camp.id; fillCost(cur); }
  var step = [["Reached", function (c) { return c.ok / c.ppl * 100; }, "Change the calling time or send a LINE message first"], ["Registered", function (c) { return c.reg / c.ok * 100; }, "Adjust the topic, the invitation or the price"], ["Paid", function (c) { return c.paid / c.reg * 100; }, "Follow up slips within 3 days"]];
  var W = step.map(function (s) { var v = s[1](cur), o = ok.filter(function (c) { return c !== cur; }).map(s[1]).filter(isFinite), a = o.length ? o.reduce(function (p, q) { return p + q; }, 0) / o.length : null; return { s: s, v: v, a: a, d: a == null || !isFinite(v) ? 0 : v - a }; }), low = W.slice().sort(function (a, b) { return a.d - b.d; })[0];
  var tb = ['A', 'B', 'C'].filter(function (t) { return cur.tiers[t] && cur.tiers[t].ppl && cur.tiers[t].reg; }).sort(function (a, b) { return cur.tiers[b].reg / cur.tiers[b].ppl - cur.tiers[a].reg / cur.tiers[a].ppl; })[0];
  var next = cur.ppl < MIN ? "Contact " + (MIN - cur.ppl) + " more people to get a result" : low.d < -3 ? low.s[2] + " because" + low.s[0] + "is lower than in other campaigns" : tb ? "Continue with group " + tb + ", because it registers the most per person contacted" : "Adjust the invitation, because nobody has registered yet";
  var own = !!S.boot.me.scope, cut = function (l, k) { return own ? l.filter(function (x, i) { return k.indexOf(i) < 0; }) : l; };
  var top = function (a, b, c) { return '<div class="box cream"><div class="m">' + a + '</div><b>' + esc(b) + '</b><div class="m">' + esc(c) + '</div></div>'; };
  return "<section class=\"pane\" style=\"flex:1;min-width:0\" data-s=\"pf\"><h1>Results</h1><div class=\"g3\">" + top("Best campaign", ok[0] ? ok[0].camp.name : "Not enough data yet", ok[0] ? "Registered " + ok[0].rate.toFixed(1) + " per 100 people contacted" : "Contact at least " + MIN + " people") + top("Best channel", bc ? tr(bc.k) : "Not enough data yet", bc ? "Registered " + bc.rate.toFixed(1) + " per 100 people" : "Contact at least " + MIN + " people per channel") + top("Do next", next, cur.camp.name) + '</div>' +
    "<div><h2>Compare campaigns</h2>" + tbl(cut(["Campaigns", "Contacted", "Reached", "Registered", "Paid", "Came", "Registered per 100 people", "Received", "Cost", "Net"], [5, 8, 9]), L.map(function (c) { return { hl: c === cur, r: cut(['<button class="link" data-a="pfc|' + c.camp.id + '">' + esc(c.camp.name) + '</button>', n(c.ppl), n(c.ok), n(c.reg), n(c.paid), c.camp.attended ? n(c.camp.attended) : '–', c.ppl < MIN ? '–' : c.rate.toFixed(1), n(c.amt), n(c.cost), n(c.amt - c.cost)], [5, 8, 9]) }; }), 2) + (own ? "<p class=\"m\">Costs and attendance belong to the whole campaign, so they are shown when you view all customers</p>" : '') + '</div>' +
    "<div><h2>Compare channels</h2>" + (CL.length ? tbl(cut(["Channel", "People contacted", "Registered", "Registered per 100 people", "Cost", "THB per registration"], [4, 5]), CL.map(function (c) { return { r: cut([esc(tr(c.k)), c.ppl ? n(c.ppl) : '–', n(c.reg), c.ppl < MIN ? '–' : c.rate.toFixed(1), n(c.cost), c.reg && c.cost ? n(Math.round(c.cost / c.reg)) : '–'], [4, 5]) }; }), 3) : "<p class=\"m\">No data yet</p>") + "<p class=\"m\">A registration is credited to the channel the customer said made them decide. Rates are hidden below " + MIN + " people contacted</p></div>" +
    '<div class="row" style="align-items:flex-start;gap:28px;flex-wrap:wrap"><div style="flex:1 1 300px"><h2>' + esc(cur.camp.name) + '</h2>' + W.map(function (w) { return '<div class="li row"><span class="x">' + w.s[0] + '</span><b class="n">' + (isFinite(w.v) ? w.v.toFixed(0) + '%' : '–') + '</b><span class="m" style="width:150px;text-align:right">' + (w.a == null ? "Nothing to compare yet" : "Other campaigns " + w.a.toFixed(0) + '%') + '</span></div>'; }).join('') + ['A', 'B', 'C'].map(function (t) { var x = cur.tiers[t] || {}; return "<div class=\"li row\"><span class=\"x\">Group " + t + '</span><b class="n">' + n(x.reg) + ' / ' + n(x.ppl) + "</b><span class=\"m\" style=\"width:150px;text-align:right\">registered / contacted</span></div>"; }).join('') + '</div>' +
    "<div class=\"col\" style=\"flex:1 1 300px\"><h2>Figures to enter yourself</h2><div class=\"g2\">" + inp('att', "People who came", { m: 'numeric' }) + S.pf.channels.map(function (k) { return inp('c:' + k, "Cost " + tr(k) + " (THB)", { m: 'numeric' }); }).join('') + '</div>' + (cur.spk ? "<p class=\"m\">Speaker fees of " + n(cur.spk) + " THB are already included</p>" : '') + btn("Save", 'costSave', 'pri') + '</div></div></section>';
};
function fillCost(c) { F.att = c.camp.attended || ''; S.pf.channels.forEach(function (k) { F['c:' + k] = (c.ch[k] || {}).cost || ''; }); }
ACT.pfc = function (id) { S.pfc = id; fillCost(S.pf.camps.filter(function (c) { return c.camp.id === id; })[0]); draw(); };
ACT.costSave = function () { var o = {}, id = S.pfc; S.pf.channels.forEach(function (k) { o[k] = num(F['c:' + k]) || '0'; }); call('cost', { id: id, costs: o }).then(function () { return call('update', { id: id, patch: { attended: num(F.att) } }); }).then(function (c) { upCamp(c); toast("Saved"); return call('perf'); }).then(function (r) { S.pf = r; draw(); }).catch(fail); };

/* ---------- speakers: a talk topic is worked like a campaign, on the inviting side ---------- */
var INV = /*keep*/['รอตอบ', 'ขอรายละเอียดเพิ่ม', 'ตอบรับ', 'ไม่สะดวก'], YES = { 'ตอบรับ': 1, 'บรรยายแล้ว': 1 }/*end*/, PREP = ["Time confirmed", "Speaker profile received", "Slides received", "Speaker fee paid"], FIT = ["Has spoken on this", "Knows this topic", "Knows other topics"];
var KW = /*keep*/['ที่ดิน', 'ขายฝาก', 'บังคับคดี', 'ประเมิน', 'เศรษฐกิจ', 'ตลาด', 'ลงทุน', 'โครงการ', 'กฎหมาย', 'ภาษี', 'เวลเนส', 'โรงแรม', 'สินเชื่อ', 'ก่อสร้าง', 'ออกแบบ', 'คลังสินค้า', 'คอนโด', 'บ้าน', 'เช่า', 'นายหน้า', 'การเงิน', 'ผังเมือง', 'GIS', 'AI']/*end*/; S.sv = 'invite'; S.tc = '';
function hits(a, b) { a = String(a).toLowerCase(); b = String(b).toLowerCase(); return KW.some(function (k) { k = k.toLowerCase(); return a.indexOf(k) > -1 && b.indexOf(k) > -1; }) || b.split(/[,\s]+/).some(function (w) { return w.length > 3 && a.indexOf(w) > -1; }); }
function talksOf(id) { return S.spk.talks.filter(function (t) { return t.sid === id; }).sort(function (a, b) { return b.y - a.y; }); }
function fit(title, s) { return talksOf(s.id).some(function (t) { return hits(title, t.title); }) ? 0 : hits(title, s.topics) ? 1 : 2; }
function invOf(t, s) { return S.spk.invites.filter(function (i) { return i.tid === t && i.sid === s; })[0]; }
function yes(t) { return S.spk.invites.filter(function (i) { return i.tid === t.id && YES[i.st]; }).length; }
function live(t) { var c = camp(t.cid); return !t.cid || (c && c.status !== 'Closed'); }
function gaps() { return S.spk.topics.filter(function (t) { return live(t) && yes(t) < t.need; }); } /* open topics still short of speakers */
function histS(id) { var l = talksOf(id), s = l.filter(function (t) { return +t.sc; }); return l.length ? "Spoke " + l.length + " times" + (s.length ? " · average score " + (s.reduce(function (a, t) { return a + +t.sc; }, 0) / s.length).toFixed(1) : '') : "No talks recorded yet"; }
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
  if (!S.spk) return wait("Opening speakers…");
  var D = S.spk, o = spkNow(), sp = o.s, t = o.t, tabs = "<h1>Speakers</h1><div class=\"g2\">" + chip("Invite to speak", S.sv === 'invite', 'sv|invite') + chip("List and history", S.sv === 'list', 'sv|list') + '</div>';
  if (S.sv === 'list') return '<section class="list"><div class="hd">' + tabs + btn("+ New speaker", 'sAdd', 'gold') + "<input class=\"i\" type=\"search\" data-k=\"sq\" aria-label=\"Search speakers\" placeholder=\"Name, company or topic\" value=\"" + esc(S.sq) + '"></div><div class="sc" data-s="sl2">' + (o.L.map(function (s) { return srow(s, s.topics, histS(s.id), sp); }).join('') || "<p class=\"cs m\">No speakers yet. Add one, or tap “Make a speaker” on a customer page</p>") + '</div></section><section class="pane mid" data-s="sd">' + back() + (S.sAdd ? sForm() : sp ? sHead(sp) + '<div class="row" style="align-items:flex-end">' + inp('topics:' + sp.id, "Topics they know, separated by commas", { c: 'x' }) + btn("Save", 'sTopics|' + sp.id) + '</div>' + history(sp, true) + "<div><h2>Invite to a talk</h2>" + (D.topics.filter(live).map(function (t) { var i = invOf(t.id, sp.id); return '<div class="li row"><span class="x"><b>' + esc(t.title) + '</b><span class="m" style="display:block">' + esc(i ? tr(i.st) : FIT[fit(t.title, sp)]) + '</span></span>' + btn("Open", 'sTo|' + t.id) + '</div>'; }).join('') || "<p class=\"m\">No open topics</p>") + '</div>' : "<p class=\"m\">Add the first speaker to start using this page</p>") + '</section>';
  if (t) S.tk = t.id; if (sp && t && S.ik !== t.id + sp.id) fillInv(t, sp);
  var top = '<section class="list"' + (innerWidth > 759 ? ' style="width:270px"' : '') + '><div class="hd">' + tabs + btn("+ New talk topic", 'tNew', 'gold') + campSel(S.tc, 'tc', "All campaigns") + '</div><div class="sc" data-s="tl"><div class="cs">' + (o.T.map(function (x) { var y = yes(x), w = D.invites.filter(function (i) { return i.tid === x.id && /^(รอตอบ|ขอ)/.test(i.st); }).length; return '<button class="cc" data-a="tk|' + x.id + '" aria-pressed="' + (x === t && !S.tn) + '"><b>' + esc(x.title) + '</b><span class="m" style="display:block">' + esc((camp(x.cid) || { name: "Not tied to a campaign" }).name) + '</span><span class="b ' + (y >= x.need ? 'ok' : 'warn') + '" style="font-size:14px">' + (y >= x.need ? "Full · " : '') + "Accepted " + y + " of " + x.need + " people" + (w ? " · waiting " + w : '') + '</span></button>'; }).join('') || "<p class=\"m\">No talk topics yet</p>") + '</div></div></section>';
  if (S.tn || !t) return top + '<section class="pane mid"><div class="col" style="max-width:720px">' + back() + (S.tn ? "<h1>New talk topic</h1>" + inp('ttitle', "Talk topic", { p: "e.g. How to value land" }) + "<b>Use in campaign</b><div class=\"chips\">" + pick('tcid', openCamps().map(function (c) { return [c.id, c.name]; }).concat([['', "Not tied to a campaign"]])) + '</div><div class="g2">' + inp('twhen', "Time slot", { p: "13:00–14:30, can be added later" }) + inp('tneed', "Speakers needed", { m: 'numeric' }) + '</div><div>' + btn("Open the topic and start inviting", 'tSave', 'pri big') + '</div>' : "<h1>Start inviting speakers</h1><p>Open a talk topic first. Marq then ranks the speakers who fit it</p><div>" + btn("+ New talk topic", 'tNew', 'gold') + '</div>') + '</div></section>';
  var head = '<div><h2>' + esc(t.title) + '</h2><div class="m">' + esc([(camp(t.cid) || {}).name, t.when, "Needs " + t.need + " people"].filter(Boolean).join(' · ')) + '</div></div>', cand = o.L.map(function (s) { var i = invOf(t.id, s.id); return srow(s, i ? tr(i.st) + (i.next ? " · follow up " + dt(i.next) : '') : "Not invited · " + FIT[fit(t.title, s)], histS(s.id), sp); }).join('') + '<div class="cs">' + btn("New speaker", 'sAdd') + '</div>', body = S.sAdd ? sForm() : sp ? sHead(sp, t) + invite(t, sp) + history(sp) : "<p class=\"m\">Add the first speaker to start inviting</p>";
  /* narrow screens: the candidates sit above the picked speaker instead of in a third column */
  if (innerWidth < 1100) return top + '<section class="pane mid" data-s="iv">' + back() + head + (S.sAdd ? '' : '<div class="card" style="padding:0;max-height:260px;overflow-y:auto" data-s="cand">' + cand + '</div>') + body + '</section>';
  return top + '<section class="list" style="width:270px;background:#fff"><div class="hd">' + head + '</div><div class="sc" data-s="cand">' + cand + '</div></section><section class="pane mid" data-s="iv">' + body + '</section>';
};
function srow(s, a, b, cur) { return '<button class="pr" data-a="sp|' + s.id + '" aria-pressed="' + (cur === s) + '"><span class="x"><span class="nm">' + (s.pid ? medal(s.pid) : '') + '<span>' + esc(s.name) + '</span></span><span style="display:block;font-size:14px">' + esc(a) + '</span><span class="m">' + esc(b) + '</span></span></button>'; }
function sHead(s, t) {
  var c = S.sc && S.sc.id === s.id && S.sc;
  return '<div><h1 class="md">' + (s.pid ? medal(s.pid) : '') + '<span>' + esc(s.name) + '</span></h1><div class="m">' + esc([s.position, s.company].filter(Boolean).join(' · ')) + '</div></div>' + (s.stop ? "<div class=\"box red\">This person asked not to be contacted</div>" : (t ? '<div class="box cream"><b>' + FIT[fit(t.title, s)] + '</b><p>“' + esc(invText(t, s)) + '”</p></div>' : '') + '<div class="g3">' + btn("Call", 'sCall', 'pri') + btn('LINE', 'sLine') + btn("Book in SLOQ", 'sSloq') + '</div>' + (c ? '<div class="b">' + (telLinks(c.mobile) || "No phone number") + (c.email ? ' · ' + esc(c.email) : '') + (c.line ? ' · LINE ' + esc(c.line) : '') + '</div>' : '')) + (s.pid ? "<div class=\"row box\"><span class=\"x\">Also a customer. Both share one history</span>" + btn("See customer data", 'sCust|' + s.pid) + '</div>' : '');
}
/*keep*/function invText(t, s) { var c = camp(t.cid); return 'เรียนเชิญ ' + s.name + ' บรรยายหัวข้อ “' + t.title + '”' + (c ? ' ในงาน ' + c.name + (c.date ? ' วันที่ ' + dt(c.date, 1) : '') : '') + (t.when ? ' เวลา ' + t.when : '') + ' จัดโดย MeBhumi Advisory ครับ'; }
/*end*/function fillInv(t, s) { var i = invOf(t.id, s.id) || {}; S.ik = t.id + s.id; F.ist = i.st || ''; F.inext = i.next || ''; F.ifee = i.fee || ''; F.inote = i.note || ''; S.prep = Object.assign({}, i.prep); S.dn = false; S.sc = null; }
function invite(t, s) {
  var i = invOf(t.id, s.id), d = today(); if (i && i.st === /*keep*/'บรรยายแล้ว'/*end*/) return "<div class=\"box b\">This talk is done. The result is in the history below</div>"; if (s.stop && !i) return '';
  return "<div class=\"col\"><h2>The speaker’s answer</h2><div class=\"g2\">" + pick('ist', INV) + '</div>' + (/^(รอตอบ|ขอ)/.test(F.ist) ? "<b>Follow up again</b><div class=\"g3\">" + pick('inext', [[plus(d, 1), "Tomorrow"], [plus(d, 3), "3 days"], [plus(d, 7), "7 days"]]) + '</div>' : F.ist === /*keep*/'ตอบรับ'/*end*/ ? "<b>Preparation</b><div class=\"g2\">" + PREP.map(function (x, k) { return chip((S.prep[k] ? '✓ ' : '') + x, S.prep[k], 'prep|' + k); }).join('') + '</div>' : '') + '<div class="g2">' + inp('ifee', "Speaker fee (THB)", { m: 'numeric' }) + inp('inote', "Note") + '</div><div class="row">' + btn("Save invitation", 'iSave', 'pri', F.ist ? '' : ' disabled') + (i && i.st === /*keep*/'ตอบรับ'/*end*/ && !S.dn ? btn("Talk is done", 'dn') : '') + '</div></div>' +
    (S.dn ? "<div class=\"box col\"><h2>Record the talk</h2>" + inp('dN', "Audience (people)", { m: 'numeric' }) + "<b>Score</b><div class=\"chips\">" + pick('dS', ['1', '2', '3', '4', '5']) + '</div>' + inp('dT', "What to remember for next time") + '<div class="row">' + btn("Add to history", 'dnSave', 'pri') + btn("Cancel", 'dnOff') + '</div></div>' : '') +
    (i && i.log.length ? "<div><h2>Invitation history for this topic</h2>" + i.log.map(function (x) { return '<div class="li"><b>' + esc(tr(x[0])) + '</b><div class="m">' + dt(x[1]) + '</div></div>'; }).join('') + '</div>' : '');
}
function history(s, add) {
  var l = talksOf(s.id);
  return "<div><div class=\"row\"><h2 class=\"x\">Speaking history</h2>" + (add && !S.hn ? btn("+ Add a past talk", 'hAdd') : '') + '</div><div class="m">' + histS(s.id) + '</div>' + (S.hn && add ? '<div class="box col"><div class="g2">' + inp('hT', "Talk topic") + inp('hE', "Event name") + inp('hY', "Year", { m: 'numeric' }) + inp('hN', "Audience (people)", { m: 'numeric' }) + "</div><b>Score, optional</b><div class=\"chips\">" + pick('hS', ['1', '2', '3', '4', '5']) + '</div><div class="row">' + btn("Save history", 'hSave', 'pri') + btn("Cancel", 'hOff') + '</div></div>' : '') +
    (l.length ? "<table><thead><tr><th>Topic and event</th><th>Audience</th><th>Score</th></tr></thead><tbody>" + l.map(function (t) { return '<tr><td><b>' + esc(t.title) + '</b><div class="m">' + esc([t.ev, "" + (+t.y - 543 + YR)].filter(Boolean).join(' · ')) + '</div>' + (t.note ? '<div style="font-size:14px">' + esc(t.note) + '</div>' : '') + '</td><td>' + (+t.n ? n(t.n) : '–') + '</td><td><b>' + (+t.sc || '–') + '</b></td></tr>'; }).join('') + '</tbody></table>' : '') + '</div>';
}
function sForm() { return "<h1>New speaker</h1>" + (F.spid ? "<div class=\"box\">Linked to customer <b>" + esc(F.sname) + "</b> . No duplicate is created</div>" : "<p class=\"m\">If this person is already a customer, tap “Make a speaker” on the customer page</p><div class=\"g2\">" + inp('sname', "First and last name") + inp('scomp', "Company or organisation") + inp('spos', "Position") + inp('smob', "Mobile", { m: 'tel' }) + inp('smail', "Email", { m: 'email' }) + inp('sline', 'LINE ID') + '</div>') + inp('stop', "Topics they know, separated by commas", { p: "e.g. land, law" }) + '<div class="row">' + btn("Save speaker", 'sSave', 'pri big') + btn("Cancel", 'sOff') + '</div>'; }
function did(t) { return function () { toast(t); return spk(); }; }
ACT.sv = function (v) { S.sv = v; S.sAdd = S.tn = S.hn = S.open = false; S.sc = null; draw(); };
ACT.tc = function (v) { S.tc = v; S.tk = S.sp = ''; draw(); };
ACT.tk = function (v) { S.tk = v; S.sp = ''; S.tn = S.sAdd = false; S.open = true; draw(); };
ACT.sp = function (id) { S.sp = id; S.sAdd = S.hn = false; S.sc = null; S.open = true; draw(); };
ACT.tNew = function () { S.tn = true; S.sAdd = false; S.open = true; F.ttitle = F.twhen = ''; F.tneed = '1'; F.tcid = S.tc || (openCamps()[0] || { id: '' }).id; draw(); };
ACT.tSave = function () { if (!F.ttitle.trim()) return toast("Enter the talk topic first"); call('spkTopic', { title: F.ttitle, cid: F.tcid, when: F.twhen, need: F.tneed, uid: uid() }).then(function (r) { S.tn = false; S.tk = r.id; S.sp = ''; if (S.tc && S.tc !== F.tcid) S.tc = ''; }).then(did("Topic opened. Start by inviting the person at the top")).catch(fail); };
ACT.sAdd = function () { S.sAdd = true; S.tn = false; S.open = true; ['spid', 'sname', 'scomp', 'spos', 'smob', 'smail', 'sline', 'stop'].forEach(function (k) { F[k] = ''; }); draw(); };
ACT.sOff = function () { S.sAdd = false; draw(); };
ACT.sSave = function () { if (!F.sname.trim()) return toast("Enter the name first"); call('spkSave', { pid: F.spid, name: F.sname, company: F.scomp, position: F.spos, mobile: F.smob, email: F.smail, line: F.sline, topics: F.stop, uid: uid() }).then(function (r) { S.sAdd = false; S.sp = r.id; S.pc = {}; }).then(did("Speaker saved")).catch(fail); };
ACT.sTopics = function (id) { call('spkSave', { id: id, topics: F['topics:' + id] }).then(did("Saved")).catch(fail); };
ACT.sTo = function (t) { S.sp = spkNow().s.id; S.sv = 'invite'; S.tk = t; S.tc = ''; S.open = true; draw(); };
ACT.sCust = function (id) { cust(id, spkNow().s.name); };
function contact(f) {
  var s = spkNow().s; if (!s.pid) { S.sc = s; draw(); return f(s); }
  call('person', { id: s.pid }).then(function (r) { var p = r.person; S.sc = { id: s.id, name: p.name, mobile: p.mobile, email: p.email, line: p.line_id, position: p.position, company: p.company }; draw(); call('reveal', { id: s.pid }).catch(function () { }); f(S.sc); }).catch(fail);
}
function waitInv() { if (S.sv === 'invite' && !F.ist) { F.ist = /*keep*/'รอตอบ'/*end*/; F.inext = plus(today(), 3); draw(); toast("After sending, tap Save invitation"); } }
ACT.sCall = function () { contact(function (c) { var t = tels(c.mobile)[0]; if (t) location.href = 'tel:' + t; else toast("There is no phone number for this person"); }); };
ACT.sLine = function () { var o = spkNow(); lineShare(o.t ? invText(o.t, o.s) : /*keep*/'สวัสดีครับ '/*end*/ + o.s.name); waitInv(); };
ACT.sSloq = function () { var s = spkNow().s; sloq(s, /*keep*/'เชิญบรรยาย × '/*end*/ + s.name); waitInv(); };
ACT.prep = function (k) { if (S.prep[k]) delete S.prep[k]; else S.prep[k] = 1; draw(); };
ACT.iSave = function () { var o = spkNow(); S.sp = o.s.id; call('spkInvite', { tid: o.t.id, sid: o.s.id, st: F.ist, next: /^(รอตอบ|ขอ)/.test(F.ist) ? F.inext : '', fee: num(F.ifee), note: F.inote, prep: S.prep, uid: uid() }).then(function () { S.ik = ''; S.pc = {}; }).then(did("Invitation saved")).catch(fail); };
ACT.dn = function () { S.dn = true; F.dN = F.dS = F.dT = ''; draw(); };
ACT.dnOff = function () { S.dn = false; draw(); };
ACT.dnSave = function () { if (!F.dS) return toast("Give a score first"); var o = spkNow(); S.sp = o.s.id; call('spkDone', { tid: o.t.id, sid: o.s.id, n: num(F.dN), sc: F.dS, note: F.dT, uid: uid() }).then(function () { S.dn = false; S.ik = ''; }).then(did("Added to the speaking history")).catch(fail); };
ACT.hAdd = function () { S.hn = true; F.hT = F.hE = F.hN = F.hS = ''; F.hY = String(+today().slice(0, 4) + YR); draw(); };
ACT.hOff = function () { S.hn = false; draw(); };
ACT.hSave = function () { if (!F.hT.trim()) return toast("Enter the talk topic first"); var id = spkNow().s.id; call('talkAdd', { sid: id, title: F.hT, ev: F.hE, y: String(+F.hY + 543 - YR), n: num(F.hN), sc: F.hS, uid: uid() }).then(function () { S.hn = false; S.sp = id; }).then(did("Past talk added")).catch(fail); };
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
  var a = S.ac; if (!a) return wait("Opening accounts…");
  var roles = Object.keys(a.roles).filter(function (k) { return k !== 'owner'; }).map(function (k) { return [k, tr(a.roles[k])]; });
  return "<div class=\"split mid\"><section class=\"pane mid\" data-s=\"ac\"><h1>Accounts</h1>" + (a.team || !a.admin ? '' : "<div class=\"box cream\">For now only Top and Full access accounts can sign in. Other roles can be prepared, but they cannot enter until the next phase opens</div>") +
    a.users.map(function (u) { return '<div class="card col"><div class="row uh" style="flex-wrap:wrap"><span class="x"><b>' + esc(u.name) + '</b> · ' + esc(tr(a.roles[u.role])) + '<span class="m" style="display:block;overflow-wrap:anywhere">' + esc(u.email) + "</span></span><label class=\"f us\">Show customers of<select data-c=\"scope\" data-i=\"" + u.id + '">' + [['', "Everyone", a.owners.reduce(function (k, o) { return k + o[2]; }, 0)]].concat(a.owners).map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (u.scope || '') ? ' selected' : '') + '>' + esc(tr(o[1])) + ' (' + n(o[2]) + ')</option>'; }).join('') + '</select></label>' + (!a.admin || u.role === 'owner' ? '' : u.status === 'active' ? btn("Suspend", 'uSet|' + u.id + '|suspended') : "<span class=\"bad\">Suspended</span>" + btn("Reactivate", 'uSet|' + u.id + '|active')) + '</div>' + u.devices.map(function (d) { return '<div class="row"><span class="x">' + esc(tr(d.label)) + (d.here ? " (this device)" : '') + "<span class=\"m\" style=\"display:block\">Last used " + dt(d.seen) + (d.status === 'waiting' ? " · waiting for approval" : '') + '</span></span>' + (d.status === 'waiting' ? btn("Approve", 'dSet|' + d.id + '|approved', 'pri') : '') + (d.here ? '' : btn("Remove device", 'dSet|' + d.id + '|removed')) + '</div>'; }).join('') + '</div>'; }).join('') +
    "<p class=\"m\">After you choose a name, every page and Excel file of that account shows only the customers that person follows up. You can go back to “Everyone” at any time" + (a.admin ? '' : " For other accounts, Top sets this") + '</p>' + ownCard(a) + demoCard() + (!a.admin ? '' : "<div><h2>Activity log</h2>" + a.log.map(function (l) { return '<div class="li"><b>' + esc(tr(l.action)) + '</b> ' + esc(tr(l.detail)) + '<div class="m">' + dt(l.at) + ' · ' + esc(l.user) + '</div></div>'; }).join('') + '</div>') + '</section>' +
    '<section class="pane side"><h2>' + /*keep*/'ภาษา / Language'/*end*/ + '</h2><div class="g2">' + langChips() + "</div><h2 style=\"padding-top:14px\">Use on another device</h2><p class=\"m\">Get a code, then enter it on the sign-in page of the other device or of the Home Screen icon</p>" + (S.code ? '<div class="box cream" style="font-size:26px;font-weight:700;letter-spacing:3px;text-align:center">' + S.code + "</div><p class=\"m\">Works once, within 5 minutes. Do not share it</p>" : '') + btn(S.code ? "Get a new code" : "Get a code", 'pair') + (!a.admin ? '' : "<h2 style=\"padding-top:14px\">Add a Gmail account</h2>" + inp('uname', "Name") + inp('umail', 'Gmail', { m: 'email' }) + "<b>Role</b><div class=\"g2\">" + pick('urole', roles) + '</div>' + btn("Add account", 'uAdd', 'pri big')) + '<div style="padding-top:14px">' + btn("Sign out on this device", 'signOut', 'w') + '</div></section></div>';
};
ACT.uAdd = function () { if (!F.urole) return toast("Choose a role first"); call('userAdd', { name: F.uname, email: F.umail, role: F.urole }).then(function () { F.uname = F.umail = F.urole = ''; toast("Account added"); acct(); }).catch(fail); };
ACT.uSet = function (id, st) { call('userSet', { id: id, status: st }).then(function () { toast(st === 'active' ? "Account reactivated" : "Suspended. It takes effect at once"); acct(); }).catch(fail); };
ACT.dSet = function (id, st) { call('deviceSet', { id: id, status: st }).then(function () { toast(st === 'removed' ? "Device removed" : "Approved"); acct(); }).catch(fail); };
ACT.pair = function () { call('pair').then(function (r) { S.code = r.code.slice(0, 4) + '-' + r.code.slice(4); draw(); clearTimeout(ACT.pair.t); ACT.pair.t = setTimeout(function () { S.code = ''; if (S.scr === 'acct') draw(); }, 3e5); }).catch(fail); };

/* ---------- who follows up whom ---------- */
function ownCard(a) {
  var t = a.owners.reduce(function (k, o) { return k + o[2]; }, 0);
  return "<div class=\"card col\"><h2>Who follows up customers</h2><div class=\"kp k4\">" + a.owners.map(function (o) { return '<div><span>' + esc(tr(o[1])) + '</span><b>' + n(o[2]) + '</b><span>' + pc(o[2], t) + '</span></div>'; }).join('') + '</div>' + (a.admin ? '<div>' + btn("Assign owners", 'own', 'pri') + '</div>' : '') + '</div>';
}
ACT.own = function () { S.scr = 'own'; S.of = '-'; S.og = ''; S.oq = ''; S.on = {}; S.ob = null; S.oa = null; draw(); ownLoad(); };
function ownLoad() {
  call('names', { all: 1 }).then(function (r) { S.oa = r.rows.map(function (x) { var c = r.co[x[3]]; return { id: x[0], name: x[1], company: c, priority: x[4], own: x[7] || '-', h: (x[1] + ' ' + c + ' ' + x[2] + ' ' + x[0]).toLowerCase() }; }); ownList(); draw(); }).catch(fail);
}
function ownList() { var w = S.oq.toLowerCase().split(/\s+/).filter(Boolean); S.rows = (S.oa || []).filter(function (o) { return (!S.of || o.own === S.of) && (!S.og || o.priority === S.og) && w.every(function (x) { return o.h.indexOf(x) > -1; }); }); S.total = S.rows.length; }
function ownOn() { return S.rows.filter(function (o) { return S.on[o.id]; }); }
VIEW.own = function () {
  if (!S.oa) return "<section class=\"pane\" style=\"flex:1\"><h1>Assign owners</h1>" + wait("Opening all names…") + '</section>';
  var on = ownOn().length, all = S.rows.length, O = S.boot.owners, sel = function (act, l, v, lab) { return '<select class="i" aria-label="' + lab + '" data-c="' + act + '">' + l.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>'; };
  return "<section class=\"list big\"><div class=\"hd\"><div class=\"row\"><h1 class=\"x\" style=\"display:block\">Assign owners</h1>" + btn("Back", 'go|acct') + "</div><input class=\"i\" type=\"search\" data-k=\"oq\" aria-label=\"Search customers\" placeholder=\"Name, company or position\" value=\"" + esc(S.oq) + '"><div class="g2">' + sel('of', [['', "Now: everyone"]].concat(O.map(function (o) { return [o[0], "Now: " + tr(o[1])]; })), S.of, "Current owner") + sel('og', [['', "Any grade"], ['A', "Grade A"], ['B', "Grade B"], ['C', "Grade C"]], S.og, "Grade") + "</div><div class=\"row\"><b class=\"x\">Selected " + n(on) + " of " + n(all) + " people</b>" + btn(on && on === all ? "Clear all" : "Select all", 'ownAll', '', all ? '' : ' disabled') + '</div></div><div class="sc" data-s="ow">' +
    (all ? vlist(function (r) { return '<label class="pr" style="height:' + rowH() + 'px"><input type="checkbox" class="ck" data-c="ownT" data-i="' + r.id + '"' + (S.on[r.id] ? ' checked' : '') + '><span class="x"><span class="nm"><span>' + esc(r.name) + '</span></span><span class="m">' + esc(r.company) + '</span></span><span class="sta">' + esc(r.priority) + '<br>' + esc(ownName(r.own)) + '</span></label>'; }) : "<p class=\"cs m\">No match. Try a shorter word or remove a filter</p>") + '</div><div class="dock on">' +
    (S.ob ? '<b>' + esc(ownSay(S.ob)) + '</b><div class="row">' + btn(S.busy === 'own' ? "Saving…" : "Confirm", 'ownGo', 'pri x', S.busy === 'own' ? ' disabled' : '') + btn("Cancel", 'ownNo') + '</div>'
      : "<span class=\"m\">Give the selected people to</span><div class=\"row\">" + O.map(function (o) { return btn(tr(o[1]), 'ownTo|' + o[0], 'x', on ? '' : ' disabled'); }).join('') + '</div>' + btn("Split evenly between the 3 people", 'ownTo|=', 'w', on > 2 ? '' : ' disabled')) + '</div></section>';
};
function ownSay(s) { return "Change to " + S.boot.owners.filter(function (o) { return s[o[0]]; }).map(function (o) { return tr(o[1]) + ' ' + n(s[o[0]].length) + " people"; }).join(' · '); }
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
  S.busy = 'own'; draw(); return call('owners', { set: set }).then(function (r) { S.busy = ''; S.ob = null; S.on = {}; S.ix = null; S.pc = {}; S.was = undo ? null : r.was; if (r.owners) S.boot.owners = r.owners; toast(t.replace('#', n(r.n)), undo || !r.n ? '' : "Undo", 'ownUndo'); ownLoad(); }).catch(fail);
}
ACT.ownGo = function () { if (S.ob && S.busy !== 'own') ownSend(S.ob, "Owner changed for # people"); };
ACT.ownUndo = function () { toast(''); if (S.was) ownSend(S.was, "Previous owners restored for # people", true); };

/* ---------- sign-in ---------- */
/* Inside Stratcom's Marq tab: Stratcom's own sign-in is used, so there is no second one. */
var HOST = null; try { HOST = /[?&]in=stratcom/.test(location.search) && parent !== window && parent.marqEnter ? parent : null; } catch (e) { }
function login(msg) {
  if (HOST && !login.asked) { login.asked = true; return HOST.marqEnter(AUTH.device, label()).then(function (r) { AUTH.session = r.session; return DB.set('session', r.session).then(boot); }).then(function () { login.asked = false; }, function (e) { signPage((e && e.message) || msg); }); }
  signPage(msg);
}
function signPage(msg) {
  uncover(); S.boot = null; var home = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  $('#app').innerHTML = '<div class="login"><div class="l"><img src="icons/logo-full.png" alt="MeBhumi Advisory" width="180"><div><div class="cv-name">Marq <span>by MeBhumi</span></div><p class="tagline" style="padding-top:14px;font-size:20px">Decisions worth <b>the risk.</b></p></div></div><div class="r"><div class="chips" style="justify-content:flex-end">' + langChips() + "</div><h1>Sign in with Google</h1><p class=\"m\">Only accounts added by Top can enter</p>" + (msg ? '<div class="box red" role="alert">' + esc(tr(msg)) + '</div>' : '') + '<div id="gbtn" style="min-height:44px"></div><div class="col" style="padding-top:18px"><h2>' + (home ? "Or use a code from another device" : "Have a code from another device?") + "</h2><p class=\"m\">Get the code on a device that is already signed in, under Accounts</p><div class=\"row\"><input class=\"i\" id=\"code\" aria-label=\"Device code\" placeholder=\"ABCD-2345\" autocapitalize=\"characters\" autocomplete=\"one-time-code\" style=\"max-width:220px;letter-spacing:2px\"><button class=\"btn pri\" data-a=\"codeIn\">Enter</button></div></div></div></div>";
  new Promise(function (res, rej) { if (window.google && google.accounts) return res(); var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }).then(function () {
    google.accounts.id.initialize({ client_id: CFG.clientId, callback: function (r) { enter({ token: r.credential }); } });
    if ($('#gbtn')) google.accounts.id.renderButton($('#gbtn'), { theme: 'filled_blue', size: 'large', shape: 'pill', locale: LANG, width: 300 });
  }).catch(function () { if ($('#gbtn')) $('#gbtn').innerHTML = "<p class=\"bad\">Cannot open Google sign-in. Check the internet, then open the app again</p>"; });
}
function enter(b) { b.name = label(); toast("Signing in"); return post(b).then(function (r) { AUTH.session = r.session; toast(''); return DB.set('session', r.session).then(boot); }).catch(function (e) { toast(''); login(e.message); }); }
ACT.codeIn = function () { var c = $('#code').value.trim(); if (c.replace(/[^a-z0-9]/gi, '').length < 8) return toast("Enter the 8-character code"); enter({ code: c }); };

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
    function (e) { if (e.code !== 'network') { if (!$('.login')) login(e.message); return; } return DB.get('boot').then(function (b) { if (b) { use(b); toast("You are offline. Showing the latest data on this device"); } else login("The first opening needs the internet"); }); });
}
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  var had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (r) { document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') r.update().catch(function () { }); }); }).catch(function () { });
  navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) toast("There is a new version of the app", "Open it", 'renew'); });
}
ACT.renew = function () { location.reload(); };
DB.get('demo').then(function (d) { S.demo = !!d; return Promise.all([DB.get('device'), DB.get('session'), DB.get('out'), DB.get('cid'), DB.get('nq')]); }).then(function (v) {
  AUTH.device = v[0] || 'mq_' + uid() + uid(); if (!v[0]) DB.set('device', AUTH.device); AUTH.session = v[1] || ''; S.cid = v[3] || ''; S.off = !navigator.onLine; S.nq = v[4] || 20;
  S.out = (v[2] || []).map(function (x) { delete x.sending; return x; });
  if (!AUTH.session) return login(); $('#cv-say').textContent = "Preparing today’s list"; return boot();
});
window.MARQ_OPEN = function (id) { if (S.boot) cust(id); else S.want = id; };
window.MARQ_TEST = { tr: tr, parse: parse, vcf: vcf, tbl: tbl };
})();
