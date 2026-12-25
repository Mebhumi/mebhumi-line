/* applyPinPatch(text, css, js) -> patched IntakeChat.html. Every anchor must occur exactly once. */
function applyPinPatch(v, css, js) {
  function one(a, b) { var n = v.split(a).length - 1; if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 60)); var i = v.indexOf(a); v = v.slice(0, i) + b + v.slice(i + a.length); }
  one(".hidden{display:none!important}\n</style>", css + ".hidden{display:none!important}\n</style>");
  one("หรือกดปุ่มหมุด 📍 แปะตำแหน่ง หรือวางลิงก์ Google Maps ก็ได้", "หรือกดปุ่มหมุดเพื่อปักบนแผนที่ หรือวางลิงก์ Google Maps ก็ได้");
  one("or tap the 📍 pin button, or paste a Google Maps link.", "or tap the pin button to mark it on a map, or paste a Google Maps link.");
  one("  d.querySelector('.b').textContent = t;\n  $('log').appendChild(d)", "  d.querySelector('.b').textContent = t;\n  var pm = r === 'u' && String(t).match(PIN_RE); if (pm) pinFill(d, Number(pm[1]), Number(pm[2]));\n  $('log').appendChild(d)");
  one("  var c = $('chips'); c.innerHTML = '';\n", "  var c = $('chips'); c.innerHTML = '';\n  if (arguments.length > 1 && ST.ask === 'location' && ST.phase === 'chat') { var mb = document.createElement('button'); mb.className = 'chip pinchip'; mb.innerHTML = $('pin').innerHTML + tx('ปักหมุดบนแผนที่', 'Pin it on the map'); mb.onclick = mpOpen; c.appendChild(mb); }\n");
  one("tx('แปะตำแหน่งปัจจุบัน', 'Use my location');\n", "tx('ปักหมุดบนแผนที่', 'Pin it on the map');\n  document.querySelectorAll('.pinmsg').forEach(function (e) { var p = e.getAttribute('data-ll').split(','); pinFill(e, Number(p[0]), Number(p[1])); });\n");
  one("  var cur = ST.ask, found = extract(text), got = [];\n", "  var pin0 = ST.pin, cur = ST.ask, found = extract(text), got = [];\n  if (ST.pin && ST.pin !== pin0) pinPut();   // coordinates or a map link typed in the chat: show them on a map card\n");
  one("  if (ST.pin) rows += '<tr><td>' + tx('หมุดแผนที่', 'Map pin') + '</td><td>' + ST.pin.lat.toFixed(5) + ', ' + ST.pin.lng.toFixed(5) + '</td><td></td></tr>';\n", "  rows += '<tr data-pin=\"1\"><td>' + tx('หมุดแผนที่', 'Map pin') + '</td><td></td><td class=\"ed\"></td></tr>';\n");
  one("editSlot(tr.getAttribute('data-k')); }; });\n", "editSlot(tr.getAttribute('data-k')); }; });\n  pinRow();\n");
  one("c.remove(); $('inputBar').classList.add('hidden');\n", "c.remove(); $('inputBar').classList.add('hidden'); document.querySelectorAll('.pinx').forEach(function (e) { e.remove(); });\n");
  var a = v.indexOf("$('pin').onclick = function () {"), z = v.indexOf("/* ---- Input, storage, start ---- */");
  if (a < 0 || z < a || z - a > 1500 || v.indexOf("$('pin').onclick", a + 5) > -1) throw new Error('pin handler');
  return v.slice(0, a) + js + '\n' + v.slice(z);
}
if (typeof module !== 'undefined') module.exports = applyPinPatch;
