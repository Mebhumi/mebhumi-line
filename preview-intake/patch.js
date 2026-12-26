/* Install: applyShortIntake(IntakeChat.html text, parts) and applyIntakeGs(Intake.gs text). Throws unless each anchor occurs once. */
function applyShortIntake(v, P) {
  function at(a) { var n = v.split(a).length - 1; if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 60)); return v.indexOf(a); }
  function one(a, b) { var i = at(a); v = v.slice(0, i) + b + v.slice(i + a.length); }
  function span(a, z, b) { var i = at(a), j = at(z); if (j < i) throw new Error('order ' + a.slice(0, 40)); v = v.slice(0, i) + b + v.slice(j); }
  one('.hidden{display:none!important}\n</style>', P.css + '.hidden{display:none!important}\n</style>');
  one('  <div class="prog"><span id="progTxt"></span><div class="bar"><i id="progBar"></i></div></div>\n', P.bar);
  span('/* ===== MeBhumi chat intake (staged 2026-12-16) ===== */', '/* ---- Map pin picker (2026-12-26) ----', P.a + '\n');
  span('/* ---- Input, storage, start ---- */', '/* LINE (2026-12-16): the LIFF bridge', P.b);
  return v;
}
function applyIntakeGs(v) {
  var a = "size: tf.size || g('size'), unit: tf.size ? tf.unit : g('unit'),", n = v.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x size line');
  // sizeRead: the page already read rai-ngan-wah itself, and the client may have edited it since (2026-12-26)
  return v.replace(a, function () { return "size: (p.sizeRead && g('size')) || tf.size || g('size'), unit: p.sizeRead && g('size') ? g('unit') : tf.size ? tf.unit : g('unit'), // sizeRead (2026-12-26): the page read rai-ngan-wah itself and the client may have edited it since"; });
}
