/* LINE (2026-12-16): the LIFF bridge opens ?page=chat&lc=<one-time code>[&tier=scan|quick|advisory][&lang=en].
   Swap the code for a session key (same lineRedeem as Index.html, saved under "mb.ls"), so the case is tied to the
   client's LINE account and they get LINE updates. Without ?lc the chat works as before. */
function lineBoot(q) {
  q = q || {};
  if (q.lang === 'en' || q.lang === 'th') ST.lang = q.lang;
  if (q.tier === 'scan' || q.tier === 'quick' || q.tier === 'advisory') ST.tier0 = q.tier;
  if (!/^lc[0-9a-f]{32}$/i.test(q.lc || '')) return;
  google.script.run.withSuccessHandler(function (r) {
    if (r && r.ls) { try { localStorage.setItem('mb.ls', JSON.stringify({ ls: r.ls, name: r.name || '', t: Date.now() })); } catch (e) {} }
  }).withFailureHandler(function () {}).lineRedeem({ code: q.lc, uid: uid() });
}
function boot() { google.script.run.withSuccessHandler(start).withFailureHandler(function () { start({ ai: false }); }).intakeChatConfig(); }
try { google.script.url.getLocation(function (l) { lineBoot((l && l.parameter) || {}); applyLang(); boot(); }); } catch (e) { boot(); }
