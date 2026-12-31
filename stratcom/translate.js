/* The English reading copy of case content (Top, 31 Dec 2026: "พอผมสลับเป็นภาษาอังกฤษ เนื้อหาทั้งหมด ควรต้องเป็นภาษาอังกฤษ").
   lang.js holds the app's own words. Everything else on a screen (questions, Owner results, summaries, messages, names, errors) is
   Thai text from the server. In English this file watches the screen and swaps each Thai piece for its English, whatever drew it, so
   app.js needs nothing special for a new screen. Rules:
   - Only what is SHOWN changes. Data, drafts and every edit box keep the Thai; an edit box with Thai in it shows its English with a
     button that opens the Thai itself. Nothing that is saved or sent ever comes from a translation.
   - data-nt on an element keeps its text as it is (the exact message a customer gets). class "nm" marks a person's name.
   - English comes from stratcomAppTr on the server (same engine and terms as the English PDF; figures checked there) and is kept on
     this device, so a text is translated once. No Thai words of a case belong in this file or in lang.js: the repository is public. */
window.StratcomTr = (function () {
  'use strict';
  var TH = /[\u0E01-\u0E3A\u0E40-\u0E5B]/, ZONE = /(^|[^\u0E00-\u0E7F.])[ยพอกศ]\.\s?\d+(?:\.\d+)?(?:\s?-\s?\d+)?/g;   // zoning codes such as ย.10 stay, as in the PDF
  var URL_ = /https?:\/\/[^\s|<>"]+/g;   // and so do web addresses
  function thai(s) { return TH.test(s) && TH.test(s.replace(URL_, '').replace(ZONE, '$1')); }
  var O = null, ON = false, SHOW = true, MEM = {}, READY = {}, FIX = {}, CHK = {}, ROLE = {}, LEAD = /^[-•*]\s+/;
  var WAIT = {}, WARM = {}, BUSY = 0, FLY = {}, FAILED = {}, STATE = '', FULL = {}, MAX = 3, HOLD = 7000;
  var STORE = 'tr2:';   // the device's own copy; raise the number to have every device ask again after the server's translations were made anew
  var REC = new WeakMap(), ATT = new WeakMap(), ROOTS = [];
  var ATTRS = ['placeholder', 'title', 'alt', 'aria-label'], SKIP = 'script,style,textarea,[data-nt],#lang,#n-lang,[data-lang],.tr-note';

  /* ---------- what is known ---------- */
  function mem(c) { return MEM[c] || (MEM[c] = {}); }
  function known(c, k) { var a = MEM[c]; return (CHK[c] && CHK[c][k]) || FIX[k] || (a && a[k]) || (c && MEM[''] && MEM[''][k]) || null; }
  /* One text run: lines are looked up one by one, so a long note keeps its line breaks. Answers the English, or null and the lines missing. */
  /* "Top แจ้งเจ้าของว่า..." under Next steps is still to be done, yet comes back as "Top informed ...": asked as "ให้ Top แจ้ง...", it stays a thing to do. */
  var WHO = /^(Top|Nitiq|Calq|Rooq|Valiq|Finq|Stratcom|ทนาย|สถาปนิก|วิศวกร|ผู้ประสานงาน|ผู้ประเมิน|ที่ปรึกษา|ทีม|เจ้าของ)/;
  var DO = /^(ยื่น|ขอ(?!ให้|จาก)|ส่ง(?!ต่อ)|แจ้ง|ตรวจ(?!แล้ว)|ยืนยัน|สั่ง|นัด|เตรียม|จ้าง|สำรวจ|ทดสอบ|เก็บ|หา|คำนวณ|รัน|เทียบ|ปรับ)/;
  function todo(k) { return (WHO.test(k) || DO.test(k)) && O.todo && O.todo().some(function (l) { l = String(l).trim(); return l === k || l.slice(-k.length) === k || l.slice(0, k.length) === k; }) ? (WHO.test(k) ? 'ให้ ' : 'ต้อง') + k : k; }
  function norm(k) { k = todo(k); Object.keys(ROLE).forEach(function (r) { if (k.indexOf(r) >= 0) k = k.split(r).join(ROLE[r]); }); return k; }   // as the English PDF does before it translates
  function lookup(c, raw, name, miss) {
    if (name) { var n = raw.trim(), v = known(c, 'n|' + n); if (!v) miss.push('n|' + n); return v ? raw.replace(n, function () { return v; }) : null; }
    var ok = true, out = raw.split('\n').map(function (l) {   // the app's own label in front (Source: ...) is not part of the text
      if (!thai(l)) return l;
      var k = l.trim(), b = k.match(LEAD), head = b ? b[0] : '', key = norm(k.slice(head.length)), v = thai(key) ? known(c, key) : key;
      if (!v) { ok = false; miss.push(key); return l; }
      return l.slice(0, l.indexOf(k)) + head + v + l.slice(l.indexOf(k) + k.length);
    }).join('\n');
    return ok ? out : null;
  }
  function ctxOf(el, root) {
    if (root.area) return root.area;
    if (!el.closest('#view,#sheet') || el.closest('.pk-list')) return '';
    return O.caseId() || '';
  }
  function isName(el, root) { return !!el.closest(root.names || '.nm'); }

  /* ---------- text on the screen ---------- */
  function node(t, root) {
    var p = t.parentNode, raw = t.nodeValue, r = REC.get(t); if (!p || !p.closest) return;
    if (r && (raw === r.en || raw === r.raw)) raw = r.raw; else r = null;
    if (!thai(raw)) return;
    if (p.closest(root.skip ? SKIP + ',' + root.skip : SKIP)) return;
    if (!SHOW) { if (t.nodeValue !== raw) t.nodeValue = raw; note(p, root); return; }
    if (p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.value);   // a menu keeps sending the word it was made with
    var c = ctxOf(p, root), miss = [], en = lookup(c, raw, isName(p, root), miss);
    if (en !== null) { r = r || { raw: raw }; r.en = en; REC.set(t, r); if (t.nodeValue !== en) t.nodeValue = en; unhold(p); note(p, root); return; }
    ask(c, miss); note(p, root);
    if (!STATE && !FAILED[c + '\n' + miss[0]]) hold(p);
  }
  function attrs(el, root) {
    ATTRS.forEach(function (a) {
      var v = el.getAttribute(a); if (!v) return;
      var m = ATT.get(el) || {}, r = m[a]; if (r && (v === r.en || v === r.raw)) v = r.raw; else r = null;
      if (!thai(v) || el.closest('[data-nt],#lang,#n-lang,[data-lang]')) return;
      if (!SHOW) { if (el.getAttribute(a) !== v) el.setAttribute(a, v); return; }
      var miss = [], c = ctxOf(el, root), en = lookup(c, v, false, miss);
      if (en === null) return ask(c, miss);
      m[a] = { raw: v, en: en }; ATT.set(el, m); if (el.getAttribute(a) !== en) el.setAttribute(a, en);
    });
  }
  function walk(el, root) {
    if (el.nodeType === 3) return node(el, root);
    if (el.nodeType !== 1 && el.nodeType !== 9) return;
    var d = el.ownerDocument || el, w = d.createTreeWalker(el, 5), n = w.currentNode, l = [];
    while (n) { l.push(n); n = w.nextNode(); }
    l.forEach(function (x) { if (x.nodeType === 3) node(x, root); else if (x.nodeType === 1) { attrs(x, root); if (/^(TEXTAREA|INPUT)$/.test(x.tagName)) box(x, root); } });
  }
  /* A piece that is on its way shows as a soft bar, not as Thai that turns into English. After a while the Thai shows. */
  function hold(p) {
    if (p.closest('svg,#toast,option,button.sq,.tr-w')) return;
    p.classList.add('tr-w'); setTimeout(function () { p.classList.remove('tr-w'); }, HOLD);
  }
  function unhold(p) { if (p.classList && p.classList.contains('tr-w')) p.classList.remove('tr-w'); }

  /* ---------- edit boxes: the Thai is what is saved, the English is only for reading ---------- */
  function box(el, root, below) {
    if (el.tagName === 'INPUT' && el.type !== 'text') return;
    if (el._trOpen || el.closest('[data-nt]') || el.readOnly) return;
    var c = el._tr, v = el.value, one = el.tagName === 'INPUT', d = el.ownerDocument;
    if (c && !c.isConnected) c = el._tr = null;
    if (!SHOW || !thai(v)) { if (c) { c.remove(); el._tr = null; } el.classList.remove('tr-hid'); return; }
    if (c) return;
    if (d.activeElement === el) { if (one) { el._trOpen = 1; return; } below = true; }   // he is writing in it now
    c = el._tr = d.createElement('div'); c.className = 'tr-ed' + (one ? ' one' : ''); c._v = v;
    c.innerHTML = '<div class="tr-rd"></div><button type="button" class="tr-eb">' + (one ? 'Edit' : 'Edit Thai text') + '</button>';
    c.firstChild.textContent = v; c.lastChild.setAttribute('aria-label', 'Edit the Thai text'); el.after(c); if (below) return opened(el, c);
    el.classList.add('tr-hid');
    c.lastChild.onclick = function (e) { e.preventDefault(); opened(el, c); el.focus(); };
  }
  function opened(el, c) {   // the box itself, with its English under it (a one-line box shows only itself)
    el.classList.remove('tr-hid'); if (el.tagName === 'INPUT') { el._trOpen = 1; el._tr = null; c.remove(); return; }
    c.classList.add('open'); c.lastChild.remove();
    if (!el._trOn) { el._trOn = 1; el.addEventListener('input', function () { if (el._tr) el._tr.classList.add('old'); }); el.addEventListener('change', function () { fresh(el); }); }
  }
  function fresh(el) {
    var c = el._tr; if (!c || !c.isConnected) return; var v = el.value;
    if (c._v !== v) { c._v = v; c.firstChild.textContent = v; } c.hidden = !thai(v); c.classList.remove('old');
  }
  /* A press can fill a box by itself (Redraft, Insert text), and a new text gets its English once he leaves the box. */
  function follow(e) {
    if (!ON || !SHOW) return; var d = e.currentTarget;
    setTimeout(function () { ROOTS.forEach(function (r) { if (r.doc !== d) return; [].forEach.call(d.querySelectorAll('textarea'), function (t) { if (t._tr && t._tr.isConnected) fresh(t); else if (d.activeElement !== t || e.target !== t) box(t, r, true); }); }); }, 0);
  }

  /* ---------- asking the server ---------- */
  function ask(c, keys, warm) {
    var q = warm ? WARM : WAIT; keys.forEach(function (k) { if (FAILED[c + '\n' + k] || FLY[c + '\n' + k] || FLY['\n' + k] || known(c, k)) return; (q[c] = q[c] || {})[k] = 1; if (!warm && WARM[c]) delete WARM[c][k]; });
    clearTimeout(ask.t); ask.t = setTimeout(pump, 30);
  }
  function open(c) {   // what this device already has for the case
    if (!READY[c]) READY[c] = O.db.get(STORE + c).then(function (v) { if (v && v.m) MEM[c] = Object.assign({}, v.m, MEM[c]); }, function () {}).then(function () { READY[c].ok = 1; redo(); });
    return READY[c];
  }
  function take(q) {
    var c = Object.keys(q).filter(function (x) { return READY[x] && READY[x].ok && Object.keys(q[x]).some(function (k) { return !known(x, k); }); })[0]; if (c === undefined) return null;
    var l = [], size = 0; Object.keys(q[c]).some(function (k) { if (known(c, k)) { delete q[c][k]; return false; } if (l.length >= 60 || (l.length && size + k.length > 9000)) return true; l.push(k); size += k.length; delete q[c][k]; return false; });
    return l.length ? { c: c, l: l } : null;
  }
  function pump() {
    if (!ON || !SHOW) return;
    [WAIT, WARM].forEach(function (q) { Object.keys(q).forEach(function (c) { if (!READY[c]) open(c).then(pump); }); });
    if (O.offline()) { if (Object.keys(WAIT).some(function (c) { return Object.keys(WAIT[c]).length; })) set('off'); return; }
    if (STATE === 'off') set('');
    if (STATE) return;
    while (BUSY < MAX) { var j = take(WAIT) || (BUSY < 1 && take(WARM)); if (!j) break; send(j); }
  }
  function send(j) {
    BUSY++; var c = j.c, first = !FULL[c]; FULL[c] = 1; j.l.forEach(function (k) { FLY[c + '\n' + k] = 1; });
    var t = j.l.filter(function (k) { return k.indexOf('n|') !== 0; }), n = j.l.filter(function (k) { return k.indexOf('n|') === 0; });
    var area = c === 'marq' ? 'marq' : 'app';
    var over = false, end = function () { if (!over) { over = true; BUSY--; j.l.forEach(function (k) { delete FLY[c + '\n' + k]; }); } };
    O.call('stratcomAppTr', { id: c === 'marq' ? '' : c, area: area, all: first, t: t, n: n.map(function (k) { return k.slice(2); }) }).then(function (r) {
      end(); if (!r || !r.ok) throw { code: 'error' };
      var m = mem(c); if (r.m) Object.assign(m, r.m);
      var put = function (ks, vs) { ks.forEach(function (k, i) { if (vs && vs[i]) m[k] = vs[i]; else FAILED[c + '\n' + k] = 1; }); };
      put(t, r.t); put(n, r.n); keep(c); if (r.limit) set('limit'); redo(); pump(); ROOTS.forEach(drawNote);
    }).catch(function (e) {
      end(); if (first) FULL[c] = 0;
      j.l.forEach(function (k) { (WAIT[c] = WAIT[c] || {})[k] = 1; });   // asked again when he presses Try again or is back online
      set(O.offline() || (e && e.code === 'network') ? 'off' : 'err');
    });
  }
  function keep(c) { clearTimeout(keep[c]); keep[c] = setTimeout(function () { var m = mem(c), ks = Object.keys(m); if (ks.length > 5000) ks.slice(0, ks.length - 4000).forEach(function (k) { delete m[k]; }); O.db.set(STORE + c, { m: m }); }, 400); }
  function redo() { clearTimeout(redo.t); redo.t = setTimeout(function () { ROOTS.forEach(function (r) { if (r.doc.body) walk(r.doc.body, r); }); }, 0); }
  function again() { set(''); FAILED = {}; redo(); clearTimeout(ask.t); ask.t = setTimeout(pump, 60); }

  /* ---------- one small line on the page: this is a machine translation, and the way to the Thai ---------- */
  function set(s) { if (STATE === s) return; STATE = s; if (s) ROOTS.forEach(function (r) { [].forEach.call(r.doc.querySelectorAll('.tr-w'), function (x) { x.classList.remove('tr-w'); }); }); ROOTS.forEach(drawNote); }
  function note(p, root) {
    var home = root.host ? root.host() : document.getElementById('view'); if (!home || (root.line && root.line.parentNode === home) || (!root.host && !p.closest('#view,#cases,#sub'))) return;
    var e = root.line = document.createElement('div'); e.className = 'tr-note'; e.setAttribute('role', 'status'); home.insertBefore(e, home.firstChild); drawNote(root);
  }
  function drawNote(root) {
    var e = root.line; if (!e) return;
    var here = root.area || (O.caseId() || ''), part = Object.keys(FAILED).some(function (k) { var c = k.split('\n')[0]; return c === here || !c; });   // a text of this page the server could not put into English
    var s = !SHOW ? ['Thai original', 'Show English'] : { '': ['Machine translation, not yet checked', 'Show Thai'], off: ['Offline. New text shows in Thai until you are back online', 'Show Thai'],
      err: ['Could not translate everything. The rest shows in Thai', 'Try again'], limit: ['Today’s translation limit is used up. New text shows in Thai until tomorrow', 'Show Thai'] }[STATE];
    if (part && SHOW && !STATE) s = ['Some text could not be translated and shows in Thai', 'Show Thai', 'Try again'];
    var h = '<span>' + s[0] + '</span><span class="tr-bs">' + (s[2] ? '<button type="button" data-again>' + s[2] + '</button>' : '') + '<button type="button">' + s[1] + '</button></span>'; if (e._h === h) return; e._h = h; e.innerHTML = h;
    e.lastChild.lastChild.onclick = function () { if (STATE === 'err' && SHOW) return again(); show(!SHOW); }; var a = e.querySelector('[data-again]'); if (a) a.onclick = again;
  }
  function show(on) { SHOW = on; ROOTS.forEach(function (r) { [].forEach.call(r.doc.querySelectorAll('.tr-w'), function (x) { x.classList.remove('tr-w'); }); walk(r.doc.body, r); drawNote(r); }); if (on) pump(); }

  var CSS = '.tr-w,.tr-w *{color:transparent!important;text-decoration-color:transparent!important}.tr-w{background-image:linear-gradient(#8a94a633,#8a94a633);background-size:100% .8em;background-position:0 50%;background-repeat:no-repeat;border-radius:4px;animation:trw 1.2s ease-in-out infinite alternate}@keyframes trw{to{opacity:.55}}@media(prefers-reduced-motion:reduce){.tr-w{animation:none}}' +
    '.tr-note{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13px;line-height:1.4;color:#5B6577;color:light-dark(#5B6577,#9AA4B5);margin:0 0 10px}.tr-bs{flex:none;display:flex;gap:6px}.tr-note button{flex:none;min-height:44px;margin:-10px 0;padding:0 0 0 8px;border:0;background:none;color:inherit;font:inherit;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '.tr-hid{display:none!important}.tr-ed{border:1px solid #D9DCE3;border-color:light-dark(#D9DCE3,#253048);border-radius:10px;padding:10px 12px;font-size:16px;line-height:1.5;overflow-wrap:anywhere;text-align:left}.tr-rd{white-space:pre-line}.tr-eb{display:block;min-height:44px;margin:2px 0 -8px;padding:0;border:0;background:none;color:inherit;font:inherit;font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '.tr-ed.one{display:flex;align-items:center;gap:8px;padding:0 12px;min-height:46px}.tr-ed.one .tr-rd{flex:1;min-width:0}.tr-ed.one .tr-eb{flex:none;margin:0}.tr-ed.open{border-style:dashed;margin-top:6px;font-size:14px}.tr-ed.old .tr-rd{opacity:.45}';
  /* ---------- for app.js ---------- */
  function watch(doc, o) {
    var root = Object.assign({ doc: doc }, o || {}); ROOTS = ROOTS.filter(function (r) { return r.doc !== doc && (r.doc === document || r.doc.defaultView); }); ROOTS.push(root);
    var st = doc.createElement('style'); st.textContent = CSS; doc.head.appendChild(st); open(root.area || '');
    new doc.defaultView.MutationObserver(function (l) {
      if (!ON) return;
      l.forEach(function (m) {
        if (m.type === 'childList') [].forEach.call(m.addedNodes, function (n) { if (n.isConnected && !(n.nodeType === 1 && n.className === 'tr-note')) walk(n, root); });
        else if (m.type === 'characterData') { if (m.target.isConnected) node(m.target, root); }
        else attrs(m.target, root);
      });
    }).observe(doc.body, { childList: true, characterData: true, attributes: true, attributeFilter: ATTRS, subtree: true });
    doc.addEventListener('click', follow); walk(doc.body, root);
  }
  return {
    /* o: { call, db, offline(), caseId() } */
    start: function (o) { O = o; ON = true; Object.assign(FIX, o.fixed || {}); ROLE = o.roles || {};
      var l = Object.keys(o.words || {}).map(function (k) { return o.words[k]; }).filter(function (v) { return /^[A-Z][A-Za-z ]{1,24}: $/.test(v); }).map(function (v) { return v.trim(); }).concat(['LINE:']);
      LEAD = new RegExp('^(?:[-•*]\\s+|(?:' + l.join('|') + ')\\s+)'); watch(document); addEventListener('online', function () { if (STATE === 'off') again(); }); },
    back: function () { if (ON && STATE === 'off') again(); },
    watch: function (doc, o) { if (ON) watch(doc, o); },
    ready: function (id) { return ON ? open(id) : null; },
    /* right after a screen is drawn, before app.js measures it */
    now: function (el) { if (ON && el) ROOTS.forEach(function (r) { if (r.doc === el.ownerDocument) walk(el, r); }); },
    /* pages not open yet: their text is fetched quietly so they open in English */
    warm: function (id, html) {
      if (!ON || !SHOW || O.offline()) return;
      open(id).then(function () { var d = new DOMParser().parseFromString('<body>' + html, 'text/html'), w = d.createTreeWalker(d.body, 4), miss = []; while (w.nextNode()) if (thai(w.currentNode.nodeValue)) lookup(id, w.currentNode.nodeValue, false, miss); if (miss.length) ask(id, miss, true); });
    },
    /* a translation Top has checked himself (his Judgement) comes before the machine's */
    checked: function (id, th, en) { var a = String(th || '').split('\n'), b = String(en || '').split('\n'); if (!ON || a.length !== b.length) return; a.forEach(function (x, i) { x = x.trim(); if (x && b[i].trim() && thai(x)) (CHK[id] = CHK[id] || {})[x] = b[i].trim(); }); },
    /* the English of a text when it is known (for searching), else the text */
    say: function (id, s) { var v = ON ? lookup(id, String(s || ''), false, []) : null; return v === null ? String(s || '') : v; },
    on: function () { return ON; }, thai: thai,
    _: function () { return { busy: BUSY, wait: WAIT, warm: WARM, failed: FAILED, state: STATE, mem: MEM }; }
  };
})();
