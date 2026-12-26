/* ---- Input, storage, start ---- */
function autoGrow() { var t = $('txt'); t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 120) + 'px'; $('send').disabled = !t.value.trim(); }
$('txt').oninput = autoGrow;
$('txt').onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(this.value); } };
$('send').onclick = function () { send($('txt').value); };
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function uid() {
  // Same device key as the old form (Index.html saves JSON under "mb.uid"), so "เคสของฉัน" lists chat cases too.
  var k = 'mb.uid', v = null;
  try { v = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) {}
  if (!/^web-[a-z0-9]{8,40}$/.test(v || '')) { v = ST.uid || ('web-' + Array.from(crypto.getRandomValues(new Uint8Array(12))).map(function (b) { return (b % 36).toString(36); }).join('')); try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  return (ST.uid = v);
}
function lineLs() { try { var s = JSON.parse(localStorage.getItem('mb.ls') || 'null'); return s && s.ls ? String(s.ls) : ''; } catch (e) { return ''; } }
function save() {
  if (ST.quiet) return;
  try { var s = Object.assign({}, ST, { files: [], slip: null, form: {}, qEl: null, busy: false, sending: false }); localStorage.setItem('mb_chat', JSON.stringify(s)); } catch (e) {}
  draftSync();
}
var draftT = null;
/* 2026-12-23: send the unfinished chat to Stratcom as a draft (debounced, best effort, never blocks the chat). */
function draftSync() {
  try {
    if (ST.phase === 'sent' || ST.sending || !(ST.hist || []).some(function (m) { return m && m.r === 'u'; })) return;
    clearTimeout(draftT);
    draftT = setTimeout(function () {
      if (ST.phase === 'sent' || ST.sending) return;
      try { google.script.run.withFailureHandler(function () {}).intakeChatDraft({ uid: uid(), ls: lineLs(), lang: ST.lang, mode: ST.mode, slots: ST.slots, transcript: ST.hist }); } catch (e) {}
    }, 2500);
  } catch (e) {}
}
/* A new case on the same page. (A page reload inside Apps Script can come back blank.) */
function reset() {
  if (ST.busy || ST.sending) return;
  clearTimeout(draftT); try { localStorage.removeItem('mb_chat'); } catch (e) {}
  ST = { lang: ST.lang, mode: ST.mode0 || ST.mode, mode0: ST.mode0, tier0: ST.tier0, uid: ST.uid, slots: {}, hist: [], ask: 'question', phase: 'chat', files: [], slip: null, pin: null, one: '', old: null, more: false, form: {}, busy: false };
  MP.auto = ''; $('log').innerHTML = ''; $('txt').value = ''; autoGrow(); hello();
}
function hello() {
  ST.ask = 'question'; $('inputBar').classList.remove('hidden');
  bubble('a', tx('สวัสดีครับ ผมเป็นผู้ช่วยรับเรื่องของ MeBhumi Advisory\nถามแค่ 4 ข้อก็ส่งเคสได้ อยากให้ช่วยดูเรื่องอะไรครับ เช่น "ที่ดิน 2 ไร่ แถวบางนา ควรซื้อไหม"', 'Hi, I am the intake assistant of MeBhumi Advisory.\nFour quick answers and you can send your case. What would you like us to look at? e.g. "2 rai of land near Bang Na, should I buy?"'));
  if (ST.mode === 'gemini') card('<div class="note" style="margin:0">' + tx('แชทนี้ใช้ Google Gemini ช่วยอ่านข้อความ ไม่ต้องใส่ชื่อ เบอร์ หรือเลขบัตรในแชท ระบบจะขอช่องทางติดต่อตอนท้าย', 'This chat uses Google Gemini to read your messages. Do not type your name, phone or ID here; we ask for contact details at the end.') + '</div>');
  setChips(true); progress();
}
/* Opens where the client left off: in the questions or at the summary. */
function resume(old) {
  ST.quiet = true;
  ['slots', 'pin', 'lang', 'seen', 'more'].forEach(function (k) { if (old[k] !== undefined) ST[k] = old[k]; });
  if (old.phase === 'chat' && old.old) Object.keys(old.old).forEach(function (k) { if (!has(k)) ST.slots[k] = old.old[k]; });
  applyLang(); (old.hist || []).forEach(function (m) { bubble(m.r, m.t); });
  var lost = (old.hist || []).some(function (m) { return m.r === 'u' && /^📎 /.test(m.t); }), last = ST.hist[ST.hist.length - 1], next = needUnit() ? 'unit' : CRIT.filter(function (k) { return !has(k); })[0];
  var c = card('<div class="note" style="margin:0">' + tx('เคสนี้ยังไม่ได้ส่ง ทำต่อจากเดิมได้เลย', 'This case has not been sent. Carry on where you left off.') + (lost ? ' ' + tx('ไฟล์ที่แนบไว้ต้องแนบใหม่', 'Please attach your files again.') : '') + '</div><button type="button" class="link">' + tx('เริ่มเคสใหม่แทน', 'Start a new case instead') + '</button>', 'w');
  c.querySelector('button').onclick = reset;
  if (!next) { ST.quiet = false; ST.phase = 'summary'; resumeSummary(c); return; }
  if (last && last.r === 'a' && old.ask === next && old.phase === 'chat') { ST.ask = next; setChips(true); progress(); ST.quiet = false; }
  else { ST.quiet = false; askStep(next, ''); }
}
function resumeSummary(c) { ST.seen = true; ST.ask = ''; setChips(false); $('inputBar').classList.add('hidden'); drawSummary(); $('log').insertBefore(c, $('sumCard')); scrollTo_(c); save(); }
function start(cfg) {
  ST.mode = ST.mode0 = cfg && cfg.ai ? 'gemini' : 'script';
  var old = null; try { old = JSON.parse(localStorage.getItem('mb_chat') || 'null'); } catch (e) {}
  var began = old && Array.isArray(old.hist) && old.hist.some(function (m) { return m && m.r === 'u'; });
  if (began && (old.phase === 'chat' || old.phase === 'summary')) return resume(old);
  applyLang();
  if (old && old.phase === 'sent' && old.caseId) card('<div class="note" style="margin:0">' + tx('เคสก่อนหน้าส่งแล้ว เลขที่ ', 'Your last case was sent: ') + '<b>' + esc(old.caseId) + '</b>' + tx(' แชทนี้เป็นเคสใหม่', '. This chat is a new case.') + '</div>');
  hello();
}
function setLang(l) {
  if (ST.lang === l || ST.busy || ST.sending) return;
  ST.lang = l; applyLang();
  if (ST.phase === 'summary') { drawSummary(); scrollTo_($('sumCard')); }
  else if (ST.phase === 'chat') { if (!ST.hist.some(function (m) { return m.r === 'u'; }) && ST.hist.length) { $('log').innerHTML = ''; ST.hist = []; hello(); } else setChips(true); }
  save();
}
$('lth').onclick = function () { setLang('th'); };
$('len').onclick = function () { setLang('en'); };
ST.lang = /[?&]lang=en/.test(location.search) ? 'en' : 'th';
applyLang(); $('send').disabled = true;
