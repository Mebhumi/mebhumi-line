/* node stratcom/tools/check-lang.js : lists Thai texts in app.js that have no English in lang.js, and new Thai texts that are not inside T(...). */
const fs = require('fs'), dir = __dirname + '/../', s = fs.readFileSync(dir + 'app.js', 'utf8');
global.window = {}; require(dir + 'lang.js'); const EN = window.STRATCOM_EN, end = s.indexOf('var Demo = (function');
/* Content on purpose, not interface: text that goes into a case, to a customer, or is matched against stored data. */
const KEEP = /SNIPPETS|function replyQ|function msgQ|lines\.push|var AUTO_RE|var ROLE\b|var ROLE_AUTO_RE|var EXPERT|function acMessage|function langHtml|'อุปกรณ์';$|var AC_SIGN|name: 'เอกราช|คำตอบเบื้องต้น|\$\('#lang'\)|String\(c\.name \|\| /;
const lines = s.slice(0, end).split('\n'), a = lines.findIndex(l => /^function showMarq\(/.test(l)), b = lines.findIndex(l => /^function pickHtml\(/.test(l)), c = lines.findIndex(l => /^function bookSloq\(/.test(l)), d = lines.findIndex(l => /^function tabCalq\(/.test(l));
let bad = 0, block = false;
lines.forEach((l, i) => {
  if ((i >= a && i < b) || (i >= c && i < d)) return;           // the old Marq screens, no longer shown
  if (block) { if (l.includes('*/')) block = false; return; }
  if (/^\s*\/\*/.test(l) && !l.includes('*/')) { block = true; return; }
  l = l.replace(/\/\*.*?\*\//g, '').replace(/(^|\s)\/\/ .*$/, ''); if (KEEP.test(l)) return;
  for (const m of l.matchAll(/(T\()?'((?:[^'\\]|\\.)*)'/g)) {
    if (!/[\u0e00-\u0e7f]/.test(m[2])) continue;
    if (!m[1]) { console.log('not in T():', i + 1, m[2].slice(0, 90)); bad++; continue; }
    for (const t of m[2].match(/[^<>"]*[\u0e00-\u0e7f][^<>"]*/g)) if (EN[t] === undefined) { console.log('no English:', i + 1, '[' + t + ']'); bad++; }
  }
});
console.log(bad ? bad + ' to fix' : 'All interface texts have Thai and English.'); process.exit(bad ? 1 : 0);
