/* ---- Map pin picker (2026-12-26) ----
   The map moves under a fixed pin, so it works without the phone's location permission (LINE's browser often refuses it).
   Map and search: OpenStreetMap (free, no key). Search runs only when the client asks; the place name is read once the map rests. */
var MP = { map: null, layer: null, open: false, hist: false, name: '', cache: {}, noGps: false };
var PIN_RE = /^📍 (-?\d+\.\d+), (-?\d+\.\d+)$/;
var PIN_SVG = '<svg viewBox="0 0 44 56" aria-hidden="true"><path d="M22 55S4 36 4 21a18 18 0 0 1 36 0c0 15-18 34-18 34z" fill="#0A1F3C" stroke="#fff" stroke-width="2.5"/><circle cx="22" cy="21" r="7" fill="#C9A24B"/></svg>';
var mpIcon = function (d) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
var mpLL = function (p) { return p.lat.toFixed(5) + ', ' + p.lng.toFixed(5); };
var pinLoc = function (p) { return (p.name ? tx('ใกล้ ', 'Near ') + p.name : tx('ตามหมุดแผนที่', 'At the map pin')).slice(0, 200); };

/* Pin card in the chat: a still map, the place, and a way to change it. */
function pinFill(d, lat, lng) {
  d.className = 'msg u pinmsg'; d.setAttribute('data-ll', lat + ',' + lng);
  var z = 16, W = 248, H = 124, n = Math.pow(2, z) * 256, s = Math.sin(lat * Math.PI / 180), h = '';
  var x0 = (lng + 180) / 360 * n - W / 2, y0 = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n - H / 2;
  for (var i = Math.floor(x0 / 256); i * 256 < x0 + W; i++) for (var j = Math.floor(y0 / 256); j * 256 < y0 + H; j++)
    h += '<img alt="" referrerpolicy="strict-origin-when-cross-origin" onerror="this.remove()" src="https://tile.openstreetmap.org/' + z + '/' + i + '/' + j + '.png" style="left:' + Math.round(i * 256 - x0) + 'px;top:' + Math.round(j * 256 - y0) + 'px">';
  var here = ST.pin && Math.abs(ST.pin.lat - lat) < 1e-5 && Math.abs(ST.pin.lng - lng) < 1e-5;
  d.innerHTML = '<div class="b"><div class="pinm">' + h + PIN_SVG + '<small>© OpenStreetMap</small></div><div class="pint">' +
    esc(here && ST.pin.name ? pinLoc(ST.pin) : tx('หมุดที่ตั้งแปลง', 'Plot location')) + '<span>' + lat.toFixed(5) + ', ' + lng.toFixed(5) + '</span></div>' +
    '<button type="button" class="pinx">' + tx('เปลี่ยนหมุด', 'Move pin') + '</button></div>';
  d.querySelector('.pinx').onclick = function () { if (ST.phase !== 'sent') mpOpen(); };
}
/* One pin per case: a new pin updates the card that is already there. */
function pinPut() {
  var t = '📍 ' + mpLL(ST.pin), i = ST.hist.length, c = document.querySelectorAll('.pinmsg'); c = c[c.length - 1];
  while (i-- > 0) if (ST.hist[i].r === 'u' && PIN_RE.test(ST.hist[i].t)) break;
  if (i >= 0 && c) { ST.hist[i].t = t; pinFill(c, ST.pin.lat, ST.pin.lng); save(); if (ST.phase === 'chat') c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
  if (ST.phase !== 'chat') { ST.hist.push({ r: 'u', t: t }); save(); return; }
  bubble('u', t);
}
function pinApply(p) {
  if (ST.busy) { setTimeout(function () { pinApply(p); }, 300); return; }
  var old = ST.pin, loc = ST.slots.location, first = !old;
  var auto = !has('location') || loc === SKIP || (old && old.auto && old.auto === loc);
  ST.pin = p;
  if (auto) ST.slots.location = p.auto = pinLoc(p);
  pinPut(); progress();
  if (ST.phase === 'summary') { pinRow(); return; }
  if (ST.phase !== 'chat') return;
  if (ST.ask === 'location') return askNext(ack());
  if (!first) return;
  if (ST.ask === 'question') bubble('a', tx('ได้ตำแหน่งแปลงแล้วครับ อยากให้ช่วยดูเรื่องอะไรของแปลงนี้', 'Got the plot location. What would you like us to look at for this plot?'));
  else bubble('a', tx('ได้ตำแหน่งแปลงแล้วครับ ตอบคำถามก่อนหน้าต่อได้เลย', 'Got the plot location. Please carry on with the last question.'));
}
/* Summary table: the pin line opens the map again. */
function pinRow() {
  var r = document.querySelector('tr[data-pin]'); if (!r) return;
  r.cells[1].innerHTML = ST.pin ? mpLL(ST.pin) : '<span class="miss">' + tx('ยังไม่ได้ปัก', 'Not set') + '</span>';
  r.cells[2].textContent = ST.pin ? tx('แก้', 'Edit') : tx('ปักหมุด', 'Set pin');
  r.onclick = mpOpen;
  var l = document.querySelector('tr[data-k="location"]'), v = fmt('location'); if (l && v) l.cells[1].textContent = v;
}

function mpLeaflet(cb) {
  if (window.L && L.map) return cb(true);
  var hosts = ['https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/', 'https://unpkg.com/leaflet@1.9.4/dist/'];
  (function go(i) {
    if (i >= hosts.length) return cb(false);
    var over = false, end = function (ok) { if (over) return; over = true; clearTimeout(t); if (ok && window.L && L.map) cb(true); else go(i + 1); }, t = setTimeout(end, 12000);
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.crossOrigin = 'anonymous'; l.integrity = 'sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H'; l.href = hosts[i] + 'leaflet.css';
    var s = document.createElement('script'); s.crossOrigin = 'anonymous'; s.integrity = 'sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH'; s.src = hosts[i] + 'leaflet.js';
    var n = 0, one = function () { if (++n === 2) end(true); };
    l.onload = one; s.onload = one; l.onerror = s.onerror = function () { end(false); };
    document.head.appendChild(l); document.head.appendChild(s);
  })(0);
}

function mpBuild() {
  var d = document.createElement('div'); d.id = 'mp'; d.className = 'hidden';
  d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = '<div class="mp-top"><button type="button" class="mp-x" id="mpX">' + mpIcon('<path d="M6 6l12 12M18 6L6 18"/>') + '</button><b id="mpH"></b></div>' +
    '<form class="mp-s" id="mpS"><label>' + mpIcon('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>') + '<input id="mpQ" type="search" enterkeyhint="search" autocomplete="off" maxlength="300"></label><button type="submit" id="mpGo"></button></form>' +
    '<div class="mp-w" id="mpW"><div id="mpMap"></div><div class="mp-d"></div><div class="mp-c">' + PIN_SVG + '</div>' +
    '<div class="mp-z"><button type="button" id="mpMe">' + mpIcon('<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="8"/><path d="M12 1.5V4M12 20v2.5M1.5 12H4M20 12h2.5"/>') + '</button>' +
    '<div><button type="button" id="mpIn">' + mpIcon('<path d="M12 5v14M5 12h14"/>') + '</button><button type="button" id="mpOut">' + mpIcon('<path d="M5 12h14"/>') + '</button></div></div>' +
    '<div class="mp-t" id="mpT" role="status" hidden></div><div class="mp-r" id="mpR" hidden></div><div class="mp-e" id="mpE"></div></div>' +
    '<div class="mp-f" id="mpF"><div class="mp-n" id="mpN" aria-live="polite"></div><div class="mp-l"><span id="mpC"></span><a id="mpSat" target="_blank" rel="noopener"></a></div><button type="button" class="btn p" id="mpOk"></button></div>';
  document.body.appendChild(d);
  $('mpX').onclick = mpClose;
  $('mpS').onsubmit = function (e) { e.preventDefault(); $('mpQ').blur(); mpSearch($('mpQ').value, false); };
  $('mpQ').onfocus = function () { this.select(); };
  $('mpQ').oninput = function () { $('mpR').hidden = true; };
  $('mpIn').onclick = function () { if (MP.map) MP.map.zoomIn(); };
  $('mpOut').onclick = function () { if (MP.map) MP.map.zoomOut(); };
  $('mpMe').onclick = mpMe;
  $('mpOk').onclick = function () {
    if (!MP.map) return;
    if (MP.map.getZoom() < 15) { MP.map.setZoom(16); return; }
    var c = MP.map.getCenter().wrap(); mpClose();
    pinApply({ lat: Number(c.lat.toFixed(6)), lng: Number(c.lng.toFixed(6)), name: MP.name });
  };
  document.addEventListener('keydown', function (e) { if (MP.open && e.key === 'Escape') mpClose(); });
  window.addEventListener('popstate', function () { if (MP.open) { MP.hist = false; mpClose(); } });
  window.addEventListener('resize', function () { if (MP.open && MP.map) MP.map.invalidateSize(); });
}
function mpText() {
  $('mp').setAttribute('aria-label', $('mpH').textContent = tx('ปักหมุดที่ตั้งแปลง', 'Pin the plot'));
  $('mpX').ariaLabel = tx('ปิดแผนที่', 'Close map'); $('mpGo').textContent = tx('ค้นหา', 'Search');
  $('mpQ').placeholder = tx('ถนน ซอย ย่าน หรือสถานที่', 'Road, soi, area or place'); $('mpQ').ariaLabel = $('mpQ').placeholder;
  $('mpMe').title = $('mpMe').ariaLabel = tx('ไปที่ตำแหน่งของฉัน', 'Go to my location');
  $('mpIn').ariaLabel = tx('ซูมเข้า', 'Zoom in'); $('mpOut').ariaLabel = tx('ซูมออก', 'Zoom out');
  $('mpSat').innerHTML = tx('ดูภาพดาวเทียม', 'Satellite view') + mpIcon('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>');
}
function mpOpen() {
  if (MP.open || (ST.phase !== 'chat' && ST.phase !== 'summary')) return;
  if (!$('mp')) mpBuild();
  MP.open = true; mpText(); $('txt').blur(); $('mpR').hidden = $('mpT').hidden = true;
  $('mp').classList.remove('hidden'); document.querySelector('.app').inert = true;
  try { history.pushState({ mp: 1 }, ''); MP.hist = true; } catch (e) { MP.hist = false; }   // the phone's Back button closes the map, not the chat
  $('mpMe').hidden = MP.noGps || !navigator.geolocation;
  try { navigator.permissions.query({ name: 'geolocation' }).then(function (p) { if (p.state === 'denied') $('mpMe').hidden = MP.noGps = true; }, function () {}); } catch (e) {}
  mpLoad();
}
function mpClose() {
  if (!MP.open) return;
  MP.open = false; clearTimeout(MP.tm);
  $('mp').classList.add('hidden'); document.querySelector('.app').inert = false; $('pin').focus({ preventScroll: true });
  if (MP.hist) { MP.hist = false; try { history.back(); } catch (e) {} }
}
function mpLoad() {
  var e = $('mpE'); $('mpOk').disabled = true; $('mpN').textContent = $('mpC').textContent = ''; $('mpSat').hidden = true;
  if (!MP.map) { $('mpS').hidden = $('mpF').hidden = true; e.hidden = false; e.innerHTML = '<i></i><div>' + tx('กำลังเปิดแผนที่…', 'Opening the map…') + '</div>'; }
  mpLeaflet(function (ok) {
    if (!MP.open) return;
    if (!ok) {
      e.hidden = false;
      e.innerHTML = '<div>' + tx('เปิดแผนที่ไม่ได้ เช็กอินเทอร์เน็ตแล้วลองใหม่', 'The map did not open. Check your connection and try again.') + '</div><button type="button" class="btn g">' + tx('ลองใหม่', 'Try again') + '</button><button type="button" class="btn txt">' + tx('พิมพ์ที่ตั้งแทน', 'Type the location instead') + '</button>';
      e.querySelector('.g').onclick = mpLoad; e.querySelector('.txt').onclick = function () { mpClose(); if (ST.phase === 'chat') $('txt').focus(); };
      return;
    }
    e.hidden = true; $('mpOk').disabled = false; $('mpS').hidden = $('mpF').hidden = false;
    if (!MP.map) mpInit(); else MP.map.invalidateSize();
    var loc = ST.slots.location, q = has('location') && loc !== SKIP && !/https?:/.test(loc) && !(ST.pin && ST.pin.auto) ? String(loc).slice(0, 100) : '';
    if (ST.pin) { MP.map.setView([ST.pin.lat, ST.pin.lng], 17, { animate: false }); $('mpQ').value = ''; }
    else if (q && q !== MP.auto) { MP.auto = q; $('mpQ').value = q; MP.map.setView([13.7563, 100.5018], 11, { animate: false }); mpSearch(q, true); }
    else if (!MP.map._loaded) MP.map.setView([13.7563, 100.5018], 11, { animate: false });
    mpShow();
  });
}
function mpInit() {
  var m = MP.map = L.map('mpMap', { zoomControl: false, attributionControl: true, minZoom: 5, maxZoom: 19, zoomSnap: 1, worldCopyJump: true });
  m.attributionControl.setPrefix(false);
  var good = 0, bad = 0;
  MP.layer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'strict-origin-when-cross-origin',
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>' })
    .on('tileload', function () { if (!good++ && bad) $('mpT').hidden = true; })
    .on('tileerror', function () { if (++bad >= 3 && !good) mpToast(tx('ภาพแผนที่ยังไม่ขึ้น เช็กอินเทอร์เน็ต แล้วเลื่อนแผนที่อีกครั้ง', 'Map images are not loading. Check your connection, then move the map again.'), true); }).addTo(m);
  m.on('movestart zoomstart', function () { $('mpW').classList.add('mp-mv'); $('mpR').hidden = true; });
  m.on('moveend zoomend', function () { $('mpW').classList.remove('mp-mv'); mpShow(); });
  m.on('click', function (e) { m.panTo(e.latlng); });
}
function mpToast(t, stay) { var e = $('mpT'); e.textContent = t; e.hidden = false; clearTimeout(MP.tt); if (!stay) MP.tt = setTimeout(function () { e.hidden = true; }, 6000); }

/* Foot of the map: what the pin is on now. */
function mpShow() {
  var c = MP.map.getCenter().wrap(), near = MP.map.getZoom() >= 15, k = c.lat.toFixed(4) + ',' + c.lng.toFixed(4), ck = ST.lang + k, b = $('mpOk');
  clearTimeout(MP.tm); MP.name = '';
  b.className = 'btn ' + (near ? 'p' : 'g'); b.textContent = near ? tx('ใช้ตำแหน่งนี้', 'Use this location') : tx('ซูมเข้าไปที่หมุด', 'Zoom in to the pin');
  $('mpC').textContent = near ? mpLL(c) : tx('ซูมจนเห็นถนนหน้าแปลง แล้วค่อยยืนยัน', 'Zoom in until you see the road by the plot.'); $('mpSat').hidden = !near;
  $('mpSat').href = 'https://www.google.com/maps/@?api=1&map_action=map&center=' + c.lat.toFixed(6) + ',' + c.lng.toFixed(6) + '&zoom=18&basemap=satellite';
  if (!near) { $('mpN').textContent = tx('เลื่อนแผนที่ให้หมุดอยู่บนแปลง หรือค้นหาด้านบน', 'Move the map until the pin sits on the plot, or search above.'); return; }
  if (MP.cache[ck] != null) return mpName(MP.cache[ck]);
  $('mpN').textContent = tx('กำลังดูชื่อที่ตั้ง…', 'Reading the place name…');
  MP.tm = setTimeout(function () {
    mpGet('reverse', { lat: c.lat.toFixed(6), lon: c.lng.toFixed(6), zoom: 17 }, function (r) {
      var a = r && r.address, out = [];
      if (a) Object.keys(a).forEach(function (f) { if (/^(road|village|quarter|suburb|subdistrict|town|municipality|city|city_district|district|county|province|state)$/.test(f) && !/^เทศบาล/.test(a[f]) && out.indexOf(a[f]) < 0) out.push(a[f]); });
      var n = out.join(tx(' ', ', ')); if (r) MP.cache[ck] = n;
      if (MP.open && MP.map.getCenter().wrap().lat.toFixed(4) + ',' + MP.map.getCenter().wrap().lng.toFixed(4) === k) mpName(n);
    });
  }, 1000);
}
function mpName(n) { MP.name = n; $('mpN').textContent = n ? tx('ใกล้ ', 'Near ') + n : tx('หมุดอยู่ตรงนี้ เลื่อนแผนที่เพื่อขยับได้', 'The pin is here. Move the map to adjust it.'); }

/* OpenStreetMap search (Nominatim): at most one call a second. */
function mpGet(path, q, cb) {
  var wait = Math.max(0, (MP.last || 0) + 1100 - Date.now()); MP.last = Date.now() + wait;
  q.format = 'jsonv2'; q['accept-language'] = ST.lang === 'en' ? 'en' : 'th';
  setTimeout(function () {
    var ab = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ab) ab.abort(); }, 10000);
    fetch('https://nominatim.openstreetmap.org/' + path + '?' + new URLSearchParams(q), { signal: ab ? ab.signal : undefined, referrerPolicy: 'strict-origin-when-cross-origin' })
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (j) { clearTimeout(t); cb(j); }, function () { clearTimeout(t); cb(null); });
  }, wait);
}
function mpGo(r) {
  $('mpR').hidden = true;
  var b = (r.boundingbox || []).map(Number);
  if (b.length === 4 && !b.some(isNaN)) MP.map.fitBounds([[b[0], b[2]], [b[1], b[3]]], { maxZoom: 17, animate: false });
  if (MP.map.getZoom() >= 15 || b.length !== 4) MP.map.setView([Number(r.lat), Number(r.lon)], Math.max(MP.map.getZoom(), 16), { animate: false });
}
function mpSearch(q, auto) {
  q = String(q || '').trim(); var R = $('mpR'); if (!q || !MP.map) return;
  var say = function (t) { R.innerHTML = '<p>' + esc(t) + '</p>'; R.hidden = false; };
  var m = q.match(/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/) || q.match(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/) || q.match(/[?&](?:q|query|ll|center|destination)=(-?\d{1,2}\.\d+)(?:,|%2C)\+?(-?\d{1,3}\.\d+)/i) || q.match(/^(-?\d{1,2}\.\d{2,})[,\s]+(-?\d{1,3}\.\d{2,})$/);
  if (m) { R.hidden = true; MP.map.setView([Number(m[1]), Number(m[2])], 17, { animate: false }); return; }
  if (/https?:\/\//i.test(q)) {
    if (ST.phase !== 'chat' || ST.pin) return say(tx('อ่านพิกัดจากลิงก์นี้ไม่ได้ ลองพิมพ์ชื่อถนนหรือย่านแทน', 'This link has no coordinates to read. Try a road or area name.'));
    say(tx('ลิงก์แบบนี้ส่งในแชทได้เลย ระบบจะอ่านพิกัดให้ตอนส่งเคส', 'Send this link in the chat. We read its location when you send the case.'));
    var b = document.createElement('button'); b.type = 'button'; b.className = 'go'; b.textContent = tx('ส่งลิงก์นี้ในแชท', 'Send this link in the chat');
    b.onclick = function () { mpClose(); $('mpQ').value = ''; send(q); }; R.appendChild(b); return;
  }
  if (!auto) say(tx('กำลังค้นหา…', 'Searching…'));
  var id = MP.sid = (MP.sid || 0) + 1, v = MP.map.getBounds();
  if (auto) q = q.replace(/^(อยู่|แถว|ใกล้|ย่าน|ตรง|แถบ|บริเวณ)+\s*/, '');
  var box = [v.getWest(), v.getNorth(), v.getEast(), v.getSouth()].map(function (x) { return x.toFixed(4); }).join(',');
  var ask = function (t, cb) { mpGet('search', { q: t, countrycodes: 'th', limit: 8, viewbox: box }, function (r) { if (id === MP.sid && MP.open) cb(r); }); };
  // One entry per place: a long road comes back in many pieces.
  var tidy = function (r) { var seen = {}; return r.filter(function (x) { var p = String(x.display_name || '').split(', '), k = (x.name || p[0]) + '|' + p.filter(function (s) { return /^(เขต|อำเภอ|จังหวัด|กรุงเทพ)|District|Province|Bangkok/.test(s); }).join('|'); return seen[k] ? false : (seen[k] = true); }); };
  ask(q, function (r) {
    // "สุขสวัสดิ์" alone finds shops; people mean the road or soi.
    if (r && r.length < 3 && /[ก-๙]/.test(q) && !/^(ถนน|ถ\.|ซอย|ซ\.|เขต|อำเภอ|จังหวัด|ตำบล|แขวง)/.test(q)) ask((/\d/.test(q) ? 'ซอย' : 'ถนน') + q, function (r2) { found(auto ? r.concat(r2 || []) : (r2 || []).concat(r)); });
    else found(r);
  });
  function found(r) {
    r = r && tidy(r);
    if (auto) { if (r && r[0]) { mpGo(r[0]); if (MP.map.getZoom() > 14) MP.map.setZoom(14, { animate: false }); } return; }   // stay wide: the client still has to find the plot
    if (!r) return say(tx('ค้นหาไม่ได้ตอนนี้ เลื่อนแผนที่ไปที่แปลงแทนได้', 'Search is not available right now. You can move the map to the plot instead.'));
    if (!r.length) return say(tx('ไม่พบที่นี่ในแผนที่ ลองชื่อถนน เขต หรือจังหวัด แล้วเลื่อนแผนที่ต่อ', 'No match. Try the road, district or province, then move the map.'));
    R.innerHTML = '';
    r.forEach(function (x) {
      var p = String(x.display_name || '').split(', '), b = document.createElement('button'); b.type = 'button';
      b.innerHTML = esc(x.name || p[0]) + '<small>' + esc(p.slice(1).filter(function (s) { return !/^\d{5}$/.test(s) && s !== 'ประเทศไทย' && s !== 'Thailand'; }).join(tx(' ', ', '))) + '</small>';
      b.onclick = function () { mpGo(x); }; R.appendChild(b);
    });
    R.scrollTop = 0; R.hidden = false;
  }
}
/* Extra: jump to where the phone is. Hidden once the phone or LINE refuses. */
function mpMe() {
  var b = $('mpMe'), over = false; if (b.classList.contains('on')) return; b.classList.add('on');
  var no = function (e) {
    if (over) return; over = true; b.classList.remove('on');
    if (!e || e.code === 1) b.hidden = MP.noGps = true;
    mpToast(e && e.code !== 1 ? tx('หาตำแหน่งไม่เจอ ลองอีกครั้ง หรือเลื่อนแผนที่แทน', 'Could not find your position. Try again, or move the map.') : tx('ที่นี่ใช้ตำแหน่งปัจจุบันไม่ได้ เลื่อนแผนที่หรือค้นหาแทนได้', 'Your current location is not available here. Move the map or search instead.'));
  };
  setTimeout(function () { no(); }, 25000);
  navigator.geolocation.getCurrentPosition(function (p) { if (over) return; over = true; b.classList.remove('on'); if (MP.open) MP.map.setView([p.coords.latitude, p.coords.longitude], 17, { animate: false }); }, no, { enableHighAccuracy: true, timeout: 12000 });
}
$('pin').onclick = mpOpen;
