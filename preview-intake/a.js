/* ===== MeBhumi chat intake (2026-12-16; short version 2026-12-26) =====
   Only 4 questions are required (question, asset, location, size). After them the client sees the summary and can send.
   The page decides what to ask and reads back only what it stored. Gemini never writes to the client: it only helps
   read a free-text message, and its reading is checked against the client's own words (aiMerge). */
var SKIP = '__skip';
var ST = { lang: 'th', mode: 'script', slots: {}, hist: [], ask: 'question', phase: 'chat', files: [], slip: null, pin: null, one: '', old: null, more: false, form: {}, busy: false };
var tx = function (th, en) { return ST.lang === 'en' ? en : th; };
var $ = function (id) { return document.getElementById(id); };
var comma = function (n) { var s = String(n); if (!/^\d+(\.\d+)?$/.test(s)) return s; var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); };

/* ---- Labels for values ---- */
var V = {
  asset: { land: ['ที่ดิน', 'Land'], house: ['บ้านเดี่ยว', 'House'], shophouse: ['อาคารพาณิชย์', 'Shophouse'], lease: ['พื้นที่เช่า', 'Leased space'], auction: ['ทรัพย์ประมูล', 'Auction property'], townhouse: ['ทาวน์เฮาส์', 'Townhouse'], condo: ['คอนโด', 'Condo'], apartment: ['อพาร์ตเมนต์', 'Apartment'], hotel: ['โรงแรม', 'Hotel'], office: ['สำนักงาน', 'Office'], retail: ['ค้าปลีก / ห้าง', 'Retail / mall'], warehouse: ['คลังสินค้า', 'Warehouse'], factory: ['โรงงาน', 'Factory'], building: ['อาคาร', 'Building'], 'mixed-use': ['มิกซ์ยูส', 'Mixed-use'], other: ['อื่น ๆ', 'Other'] },
  intent: { buy: ['ซื้อ', 'Buy'], sell: ['ขาย', 'Sell'], develop: ['พัฒนาโครงการ', 'Develop'], hold: ['ถือไว้ / ปล่อยเช่า', 'Hold / lease'], unsure: ['ยังไม่แน่ใจ', 'Not sure yet'] },
  unit: { rai: ['ไร่', 'rai'], sqw: ['ตร.ว.', 'sq.wah'], sqm: ['ตร.ม.', 'sq.m'] },
  price_basis: { total: ['ราคารวม', 'total'], per_sqw: ['ต่อ ตร.ว.', 'per sq.wah'] },
  price_type: { asking: ['ราคาตั้งขาย', 'Asking price'], offer: ['ราคาเสนอซื้อ', 'Offer received'], budget: ['งบประมาณ', 'Budget'], rent: ['ค่าเช่า', 'Rent'] },
  timeframe: { '1m': ['ภายใน 1 เดือน', 'Within 1 month'], '3m': ['ภายใน 3 เดือน', 'Within 3 months'], none: ['เกิน 3 เดือน / ไม่รีบ', 'Over 3 months / no rush'] },
  segment: { entry: ['ระดับเริ่มต้น', 'Entry'], mid: ['ระดับกลาง', 'Mid'], upper: ['ระดับกลาง-บน', 'Upper-mid'], luxury: ['ระดับหรู', 'Luxury'], unsure: ['ยังไม่แน่ใจ', 'Not sure'] },
  existing: { none: ['ที่ดินเปล่า', 'Vacant'], yes: ['มีอาคารอยู่', 'Has buildings'], unsure: ['ไม่แน่ใจ', 'Not sure'] },
  plot_shape: { rect: ['สี่เหลี่ยม', 'Rectangular'], corner: ['แปลงมุม', 'Corner plot'], flag: ['มีทางเข้าแคบ (รูปธง)', 'Flag plot'], irregular: ['รูปทรงอื่น', 'Irregular'], unsure: ['ไม่แน่ใจ', 'Not sure'] }
};
var lab = function (k, v) { var m = V[k] && V[k][v]; return m ? tx(m[0], m[1]) : v; };
var chipsOf = function (k, keys) { return (keys || Object.keys(V[k])).map(function (v) { return { v: v, t: lab(k, v) }; }); };

/* ---- What we ask. crit = required; the rest are offered in the summary and never stand before "Send case". ---- */
var INCOME = ['hotel', 'office', 'retail', 'warehouse', 'factory', 'apartment', 'building', 'mixed-use'];
var isLand = function (s) { return s.asset === 'land'; }, notCondo = function (s) { return s.asset !== 'condo'; };
var metres = function (list) { return function () { return list.map(function (n) { return { v: String(n), t: tx('ประมาณ ' + n + ' ม.', 'About ' + n + ' m') }; }); }; };
var STEPS = [
  { k: 'question', crit: 1, lbl: ['เรื่องที่อยากให้ช่วย', 'What you want to decide'], q: ['อยากให้ช่วยดูเรื่องอะไรครับ เช่น "ควรซื้อไหม" หรือ "ควรขายหรือปล่อยเช่า"', 'What would you like us to look at? e.g. "Should I buy?" or "Sell or lease it out?"'] },
  { k: 'asset', crit: 1, lbl: ['ประเภททรัพย์', 'Asset type'], q: ['เป็นทรัพย์ประเภทไหนครับ', 'What type of property is it?'], chips: function () { return chipsOf('asset', ['land', 'house', 'townhouse', 'condo', 'shophouse', 'apartment', 'hotel', 'office', 'retail', 'warehouse', 'factory', 'other']); } },
  { k: 'location', crit: 1, lbl: ['ที่ตั้ง', 'Location'], q: ['อยู่ที่ไหนครับ ปักหมุดบนแผนที่ พิมพ์ถนน ซอย เขต หรือวางลิงก์ Google Maps ก็ได้', 'Where is it? Pin it on the map, type the road, soi or district, or paste a Google Maps link.'] },
  { k: 'size', crit: 1, lbl: ['ขนาด', 'Size'], q: ['ขนาดประมาณเท่าไรครับ เช่น "5-1-10 ไร่" "200 ตร.ว." หรือ "120 ตร.ม."', 'Roughly how big? e.g. "2 rai 1 ngan 50 sq.wah" or "120 sq.m".'] },
  { k: 'unit', lbl: ['หน่วยของขนาด', 'Size unit'], q: ['ตัวเลขนี้เป็นหน่วยอะไรครับ', 'Which unit is that?'], chips: function () { return chipsOf('unit'); }, when: function () { return false; } },
  { k: 'intent', lbl: ['เป้าหมาย', 'Goal'], q: ['ตอนนี้คุณจะทำอะไรกับทรัพย์นี้ครับ', 'What do you plan to do with it?'], chips: function () { return chipsOf('intent'); } },
  { k: 'price', lbl: ['ราคา', 'Price'], q: ['มีราคาในใจหรือราคาที่คุยกันอยู่ไหมครับ เช่น "45 ล้าน" หรือ "150,000 บาท/ตร.ว."', 'Is there a price in play? e.g. "45 million" or "150,000 baht per sq.wah".'] },
  { k: 'price_type', lbl: ['ที่มาของราคา', 'Type of price'], q: ['ราคานี้เป็นราคาแบบไหนครับ', 'What kind of price is that?'], chips: function () { return chipsOf('price_type'); }, when: function (s) { return !!s.price && s.price !== SKIP; } },
  { k: 'road_name', lbl: ['ถนนที่ติด', 'Road it fronts'], q: ['ที่ดินติดถนนหรือซอยอะไรครับ', 'Which road or soi does it front?'], when: notCondo },
  { k: 'road_width', lbl: ['ความกว้างถนน', 'Road width'], q: ['ถนนหน้าที่ดินกว้างประมาณกี่เมตรครับ', 'About how wide is that road, in metres?'], chips: metres([4, 6, 8, 12]), when: notCondo },
  { k: 'frontage', lbl: ['หน้ากว้างที่ดิน', 'Plot frontage'], q: ['หน้ากว้างของที่ดินด้านที่ติดถนนกี่เมตรครับ', 'How many metres of the plot face the road?'], when: isLand },
  { k: 'depth', lbl: ['ความลึกที่ดิน', 'Plot depth'], q: ['ที่ดินลึกจากถนนเข้าไปประมาณกี่เมตรครับ', 'About how deep is the plot from the road, in metres?'], when: isLand },
  { k: 'plot_shape', lbl: ['รูปแปลง', 'Plot shape'], q: ['ที่ดินรูปทรงแบบไหนครับ', 'What shape is the plot?'], chips: function () { return chipsOf('plot_shape', ['rect', 'corner', 'flag', 'irregular']); }, when: isLand },
  { k: 'deed_type', lbl: ['เอกสารสิทธิ์', 'Title type'], q: ['เอกสารสิทธิ์เป็นแบบไหนครับ', 'What title document is it?'], chips: function () { return [{ v: 'โฉนด (น.ส.4)', t: tx('โฉนด (น.ส.4)', 'Chanote (Nor Sor 4)') }, { v: 'น.ส.3ก', t: tx('น.ส.3ก', 'Nor Sor 3 Gor') }, { v: 'น.ส.3', t: tx('น.ส.3', 'Nor Sor 3') }, { v: 'ส.ป.ก.', t: tx('ส.ป.ก.', 'Sor Por Kor') }, { v: 'อ.ช.2', t: tx('หนังสือกรรมสิทธิ์ห้องชุด', 'Condo title') }]; } },
  { k: 'zone', lbl: ['ผังเมือง', 'Zoning'], q: ['ทราบสีผังเมืองไหมครับ เช่น ย.5 หรือ พ.3', 'Do you know the zoning, e.g. Yor 5 or Por 3?'], when: notCondo },
  { k: 'existing', lbl: ['สภาพที่ดิน', 'Site condition'], q: ['ตอนนี้บนที่ดินมีอาคารอยู่ไหมครับ', 'Is there any building on the land now?'], chips: function () { return chipsOf('existing', ['none', 'yes']); }, when: isLand },
  { k: 'product', lbl: ['แนวคิดโครงการ', 'Project idea'], q: ['มีแนวคิดว่าจะทำโครงการแบบไหนครับ เช่น คอนโด บ้านจัดสรร โกดัง', 'Any idea what to build, e.g. condo, housing estate, warehouse?'], when: function (s) { return s.intent === 'develop' || (s.asset === 'land' && s.intent !== 'sell'); } },
  { k: 'segment', lbl: ['กลุ่มลูกค้าเป้าหมาย', 'Target buyers'], q: ['ตั้งใจขายหรือปล่อยเช่าให้ลูกค้าระดับไหนครับ', 'Which buyer or tenant level are you aiming at?'], chips: function () { return chipsOf('segment'); }, when: function (s) { return s.intent === 'develop'; } },
  { k: 'rent', lbl: ['รายได้ปัจจุบัน', 'Current income'], q: ['ตอนนี้มีรายได้ไหมครับ เช่น ค่าเช่าต่อเดือน อัตราเข้าพัก หรือผู้เช่าหลัก', 'Does it earn income now? e.g. monthly rent, occupancy or main tenants.'], when: function (s) { return INCOME.indexOf(s.asset) > -1; } },
  { k: 'timeframe', lbl: ['ต้องตัดสินใจเมื่อไร', 'Decision deadline'], q: ['ต้องตัดสินใจภายในเมื่อไรครับ', 'When do you need to decide?'], chips: function () { return chipsOf('timeframe'); } }
];
var STEP = {}; STEPS.forEach(function (s) { STEP[s.k] = s; });
var CRIT = STEPS.filter(function (s) { return s.crit; }).map(function (s) { return s.k; });
/* Order of the optional details in the summary: first what only the client can tell us. */
var OPT = ['rent', 'intent', 'price', 'price_type', 'road_name', 'frontage', 'deed_type', 'existing', 'road_width', 'product', 'segment', 'timeframe', 'zone', 'depth', 'plot_shape'];
var FOLLOW = { price: 'price_type', road_name: 'road_width' };
var has = function (k) { var v = ST.slots[k]; return v != null && v !== ''; };
var known = function (k) { return has(k) && ST.slots[k] !== SKIP; };
var needUnit = function () { return known('size') && !has('unit'); };
var ready = function () { return CRIT.every(has) && !needUnit(); };

/* ---- Pull facts out of free text (no AI) ---- */
var UNK = /^\s*(ผม|ฉัน)?\s*(ยัง)?(ไม่ทราบ|ไม่รู้|ไม่แน่ใจ|ไม่มีข้อมูล|จำไม่ได้|ขอข้าม|ข้าม|skip|not sure|don'?t know|do not know|no idea|unknown|unsure)/i;
var num = function (x) { return Number(String(x).replace(/,/g, '').replace(/\.+$/, '')); };
var r2 = function (x) { return String(Math.round(x * 100) / 100); };
function norm(t) {
  t = String(t || '').replace(/[๐-๙]/g, function (c) { return '๐๑๒๓๔๕๖๗๘๙'.indexOf(c); }).replace(/[–—−]/g, '-');
  var w = { 'หนึ่ง': 1, 'สอง': 2, 'สาม': 3, 'สี่': 4, 'ห้า': 5, 'หก': 6, 'เจ็ด': 7, 'แปด': 8, 'เก้า': 9, 'สิบ': 10 };
  return t.replace(/(หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า|สิบ)(?=\s*(ไร่|งาน|ล้าน|แสน))/g, function (m) { return w[m]; });
}
var WAH = '(?:ตร\\.?\\s?ว\\.?|ตารางวา|วา|sq\\.?\\s?wah|square\\s?wah|wah)', N = '(\\d[\\d,]*(?:\\.\\d+)?)';
var RE = {
  rnw: /(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/,
  rnwU: /(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*(?:ไร่|rai\b)/i,
  rnwC: /(?:ที่ดิน|เนื้อที่|ขนาด|พื้นที่|แปลง|land|area|size|plot)[^\d\n]{0,15}(\d+)\s*-\s*(\d)\s*-\s*(\d{1,2}(?:\.\d+)?)(?![\d-])/i,
  rai: new RegExp(N + '\\s*(?:ไร่|rai\\b)(\\s*ครึ่ง|\\s*and a half)?\\s*(?:' + N + '\\s*(?:งาน|ngan\\b))?\\s*(?:' + N + '\\s*' + WAH + ')?', 'i'),
  ngan: new RegExp(N + '\\s*(?:งาน|ngan\\b)\\s*(?:' + N + '\\s*' + WAH + ')?', 'i'),
  wah: new RegExp(N + '\\s*' + WAH, 'i'),
  sqm: new RegExp(N + '\\s*(?:ตร\\.?\\s?ม\\.?|ตารางเมตร|ตร\\.?\\s?เมตร|sq\\.?\\s?m\\b|sqm\\b|square\\s?met|m2\\b|m²)', 'i')
};
function readSize(s, cur) {
  var here = cur === 'size', m, ok = function (a) { return num(a[2]) < 4 && num(a[3]) < 100; }, rw = function (a) { return { size: r2(num(a[1]) * 400 + num(a[2]) * 100 + num(a[3])), unit: 'sqw' }; };
  // "5-1-10" is rai-ngan-wah: with the word ไร่, after a word for size, or as the answer to the size question
  if ((m = s.match(RE.rnwU)) || ((m = s.match(RE.rnwC)) && ok(m)) || (here && (m = s.match(RE.rnw)) && ok(m))) return rw(m);
  // a price per unit ("150,000 บาท/ตร.ว.") is not a size
  s = s.replace(/(\/|ต่อ|per)\s*(ตร\.?\s?ว\.?|ตารางวา|วา|ไร่|ตร\.?\s?ม\.?|ตารางเมตร|sq\.?\s?(wah|m)|rai)/gi, ' ').replace(/(ตร\.?\s?ว\.?|ตารางวา|วา|ไร่|ตร\.?\s?ม\.?)\s*ละ/g, ' ');
  if ((m = s.match(RE.rai))) { var half = m[2] ? 0.5 : 0; return m[3] || m[4] ? { size: r2((num(m[1]) + half) * 400 + (m[3] ? num(m[3]) * 100 : 0) + (m[4] ? num(m[4]) : 0)), unit: 'sqw' } : { size: r2(num(m[1]) + half), unit: 'rai' }; }
  if (/ครึ่ง\s*ไร่|half a rai/i.test(s)) return { size: '0.5', unit: 'rai' };
  if (/ไร่\s*ครึ่ง/.test(s)) return { size: '1.5', unit: 'rai' };
  if ((m = s.match(RE.ngan))) return { size: r2(num(m[1]) * 100 + (m[2] ? num(m[2]) : 0)), unit: 'sqw' };
  if ((m = s.match(RE.wah))) return { size: String(num(m[1])), unit: 'sqw' };
  if ((m = s.match(RE.sqm))) return { size: String(num(m[1])), unit: 'sqm' };
  return null;
}
function readPrice(s, cur) {
  var here = cur === 'price', X = { 'ล้าน': 1e6, million: 1e6, mil: 1e6, m: 1e6, 'แสน': 1e5, 'หมื่น': 1e4, 'พัน': 1e3, k: 1e3 }, U = '(ตร\\.?\\s?ว\\.?|ตารางวา|วา|sq\\.?\\s?wah|wah|ไร่|rai|ตร\\.?\\s?ม\\.?|ตารางเมตร|sq\\.?\\s?m|sqm|เดือน|month|ปี|year)';
  var re = new RegExp('(?:' + U + '\\s*ละ\\s*)?' + N + '\\s*(ล้าน|แสน|หมื่น|พัน|million|mil\\b' + (here ? '|m\\b|k\\b' : '') + ')?\\s*(บาท|baht|thb|฿)?\\s*(?:(?:\\/|ต่อ|per)\\s*' + U + ')?', 'gi'), m;
  while ((m = re.exec(s))) {
    var v = num(m[2]) * (X[String(m[3] || '').toLowerCase()] || 1), u = m[1] || m[5] || '';
    if (!(m[3] || m[4] || u || (here && v >= 1000)) || !v || (!m[3] && !m[4] && v < 100)) continue;
    var o = { price: r2(v), price_basis: 'total' };
    if (/เดือน|month/i.test(u)) o.price_type = 'rent';
    else if (/ว|wah/i.test(u)) o.price_basis = 'per_sqw';
    else if (/ไร่|rai/i.test(u)) { o.price = r2(v / 400); o.price_basis = 'per_sqw'; }
    else if (/ม|m/i.test(u)) { if (ST.slots.unit === 'sqm' && known('size')) o.price = r2(v * num(ST.slots.size)); else { o.price = r2(v * 4); o.price_basis = 'per_sqw'; } }
    if (/ตั้งขาย|เสนอขาย|ประกาศขาย|บอกขาย|asking/i.test(s)) o.price_type = 'asking';
    else if (/เสนอซื้อ|มีคนเสนอ|\boffer/i.test(s)) o.price_type = 'offer';
    else if (/งบ|budget/i.test(s)) o.price_type = 'budget';
    else if (/ค่าเช่า|\brent/i.test(s)) o.price_type = 'rent';
    return o;
  }
  return null;
}
var CUT = /ควร|ดีไหม|ดีมั้ย|อยาก|จะ|ขนาด|เนื้อที่|พื้นที่|ราคา|ประมาณ|ซื้อ|ขาย|พัฒนา|ให้เช่า|ปล่อยเช่า|กว้าง|เหมาะ|ครับ|ค่ะ|แปลง|ติดถนน|แขวง|เขต|อำเภอ|ตำบล|จังหวัด|\d+\s*(?:ไร่|งาน|ตร|ม\.|เมตร)|["'“”?()]/;
/* Province names people write without "จังหวัด". เลย ตาก น่าน แพร่ are left out: they are everyday words. */
var PROV = /กรุงเทพ(?:มหานคร|ฯ)?|สมุทรปราการ|นนทบุรี|ปทุมธานี|สมุทรสาคร|สมุทรสงคราม|นครปฐม|ชลบุรี|พัทยา|ระยอง|จันทบุรี|ตราด|ฉะเชิงเทรา|ปราจีนบุรี|สระแก้ว|นครนายก|อยุธยา|สระบุรี|ลพบุรี|สิงห์บุรี|อ่างทอง|ชัยนาท|สุพรรณบุรี|กาญจนบุรี|ราชบุรี|เพชรบุรี|ประจวบคีรีขันธ์|หัวหิน|นครสวรรค์|อุทัยธานี|กำแพงเพชร|สุโขทัย|พิษณุโลก|พิจิตร|เพชรบูรณ์|อุตรดิตถ์|เชียงใหม่|เชียงราย|ลำพูน|ลำปาง|พะเยา|แม่ฮ่องสอน|นครราชสีมา|โคราช|บุรีรัมย์|สุรินทร์|ศรีสะเกษ|อุบลราชธานี|ยโสธร|อำนาจเจริญ|ชัยภูมิ|ขอนแก่น|มหาสารคาม|ร้อยเอ็ด|กาฬสินธุ์|อุดรธานี|หนองคาย|หนองบัวลำภู|บึงกาฬ|สกลนคร|นครพนม|มุกดาหาร|ชุมพร|ระนอง|สุราษฎร์ธานี|เกาะสมุย|นครศรีธรรมราช|กระบี่|พังงา|ภูเก็ต|ตรัง|พัทลุง|สงขลา|หาดใหญ่|สตูล|ปัตตานี|ยะลา|นราธิวาส/;
function trimPlace(t) { var i = t.slice(2).search(CUT); return (i < 0 ? t : t.slice(0, i + 2)).replace(/[.,;:]+$/, '').trim(); }
/* Words that follow "ถนน/ซอย" in a sentence without being its name: "ปากซอยพอสมควร", "ถนนที่ผ่านหน้าแปลง" */
var NOROAD = 'กว้าง|หน้า|ใหญ่|ลาดยาง|คอนกรีต|ลูกรัง|สาย|เส้น|เล็ก|แคบ|ตัน|ลึก|ยาว|อะไร|ไหน|พอ(?=สมควร|ใช้|ได้|ดี)|ที่|นี้|นั้น|เดียว|ส่วน(?=ตัว|บุคคล|กลาง)|ย่อย|เข้า|ไป(?!ร)|มี(?!น)|และ|หรือ|แล้ว|เป็น|ได้|ไม่|ก็|เลย|กว่า|ประมาณ|รถ(?!ไฟ)|หลัก(?!สี่)|ๆ';
/* A number that belongs to the name ("พระราม 9", "ลาดพร้าว 71", "บางนา-ตราด กม.5"), not to a size, price or distance */
var NAMENO = '(?:\\s(?:กม\\.?\\s?\\d{1,3}(?:\\.\\d)?|\\d{1,3}(?:\\/\\d+)?(?![\\d.,\\-\\/]|\\s*(?:ไร่|งาน|วา|ตร|ม\\.|เมตร|ล้าน|แสน|บาท|แปลง|หลัง|ห้อง|ชั้น|คูหา|กม|กิโล|นาที|ปี|rai|sq|m))))?';
function readPlace(s) {
  var o = {}, m, p = '';
  if ((m = s.match(new RegExp('(?:ถนน|ถ\\.)\\s?(?!' + NOROAD + '|ซอย|\\d)([^\\s,]{2,}' + NAMENO + ')')))) o.road_name = 'ถนน' + trimPlace(m[1]);
  if ((m = s.match(new RegExp('(?:ซอย|ซ\\.)\\s?(?!' + NOROAD + ')([^\\s,]+' + NAMENO + ')')))) o.road_name = (o.road_name ? o.road_name + ' ' : '') + 'ซอย' + (/^\d/.test(m[1]) ? ' ' : '') + trimPlace(m[1]);
  if ((m = s.match(/(แขวง|ตำบล|ต\.)\s?([^\s,]{2,})/))) p += ' ' + (m[1] === 'แขวง' ? 'แขวง' : 'ต.') + trimPlace(m[2]);
  if ((m = s.match(/(เขต(?!ทาง)|อำเภอ|อ\.)\s?([^\s,]{2,})/))) p += ' ' + (m[1] === 'เขต' ? 'เขต' : 'อ.') + trimPlace(m[2]);
  if ((m = s.match(/(?:จังหวัด|จ\.)\s?([^\s,]{3,})/))) p += ' จ.' + trimPlace(m[1]);
  if (!p && (m = s.match(new RegExp('(แถว|ย่าน|บริเวณ|ใกล้|แถบ)\\s?((?:(?:BTS|MRT|ARL|สถานี)\\s?)?[^\\s,]{2,}' + NAMENO + ')', 'i'))) && !/^(นี้|นั้น|ๆ|กับ|รถไฟฟ้า|ทางด่วน|(BTS|MRT|ARL|สถานี)$|บ้านผม|บ้านฉัน)/i.test(m[2])) p = (m[1] === 'ใกล้' ? 'ใกล้ ' : '') + trimPlace(m[2]);
  if (!p && (m = s.match(/\b(?:near|in|at|around)\s+([A-Z][\w'-]*(?:\s+[A-Z][\w'-]*){0,3}(?:\s\d+(?=\s*(?:$|[.,;?]\s)))?)/))) p = m[1];
  if ((m = s.replace(/บางนา-ตราด/g, '').match(PROV)) && p.indexOf(m[0]) < 0 && String(o.road_name || '').indexOf(m[0]) < 0) p += ' ' + m[0];
  if (!p && !o.road_name && (m = s.match(/https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|(?:www\.|maps\.)?google\.[a-z.]+\/maps)\S*/))) p = m[0];
  p = /^http/.test(p.trim()) ? p.trim() : ((o.road_name || '') + ' ' + p).replace(/\s+/g, ' ').trim();
  if (p) o.location = p.slice(0, 200);
  return o;
}
function readPin(s) {
  var m = s.match(/(-?\d{1,2}\.\d{3,})\s*(?:,|%2C|\s)\s*\+?(-?\d{2,3}\.\d{3,})/i), a = m && Number(m[1]), b = m && Number(m[2]);
  return m && a >= 5 && a <= 21 && b >= 97 && b <= 106 ? { lat: a, lng: b } : null;
}
function extract(t, cur) {
  var s = ' ' + norm(t) + ' ', o = {}, m, x, add = function (r) { Object.keys(r || {}).forEach(function (k) { o[k] = r[k]; }); };
  // title deed first, then taken out of the text: "น.ส.4 จ." must not read as zone ส.4 or a province
  if (!/ไม่มี\s?โฉนด/.test(s)) {
    if (/น\.?\s?ส\.?\s?3\s?ก/.test(s)) o.deed_type = 'น.ส.3ก'; else if (/น\.?\s?ส\.?\s?3/.test(s)) o.deed_type = 'น.ส.3';
    else if (/ส\.?\s?ป\.?\s?ก/.test(s)) o.deed_type = 'ส.ป.ก.'; else if (/โฉนด|ครุฑแดง|น\.?\s?ส\.?\s?4|chanote/i.test(s)) o.deed_type = 'โฉนด (น.ส.4)';
  }
  s = s.replace(/น\.?\s?ส\.?\s?[34]\s?(จ\.?|ก\.?|ข\.?)?/g, ' ').replace(/ส\.?\s?ป\.?\s?ก\.?(\s?4-01)?/g, ' ').replace(/พ\.\s?ศ\.\s?\d+/g, ' ');
  add(readSize(s, cur)); add(readPrice(s, cur));
  if ((m = s.match(/(?:^|[^ก-๙.])(ย|พณ|พ|ก|ศ|อ|ส)\.\s?(\d{1,2}(?:-\d{1,2})?)(?![\d.])/))) o.zone = m[1] + '.' + m[2];
  else if ((m = s.match(/(ผังเมือง|โซน|ผัง|พื้นที่)?\s?สี(เหลือง|ส้ม|น้ำตาล|แดง|ม่วง|เขียว)(อ่อน|เข้ม)?/)) && (m[1] || cur === 'zone')) o.zone = 'สี' + m[2] + (m[3] || '');
  var M = '(?:ม\\.|เมตร|ม(?=[\\s,)/]|$)|m\\b|met)';
  if ((m = s.match(new RegExp('(?:หน้ากว้าง|หน้าแปลง|หน้าที่ดิน|frontage)[^\\d\\n]{0,40}?(\\d+(?:\\.\\d+)?)\\s*' + M, 'i')))) o.frontage = String(num(m[1]));
  if ((m = s.match(new RegExp('(?:เขตทาง|ถนนกว้าง|ซอยกว้าง|ความกว้างถนน|ถนนหน้า|right of way|\\bROW\\b|road width|wide road)[^\\d\\n]{0,30}?(\\d+(?:\\.\\d+)?)\\s*' + M, 'i')))) o.road_width = String(num(m[1]));
  // "ซอยอ่อนนุช 40 กว้าง 12 เมตร": the road and its width in one answer. "หน้ากว้าง" and "ที่ดินกว้าง" belong to the plot.
  if (!o.road_width && ((m = s.match(new RegExp((cur === 'road_name' ? '^' : '(?:ถนน|ซอย|ถ\\.|ซ\\.)') + '(?:(?!หน้ากว้าง|หน้าแปลง|ที่ดินกว้าง|แปลงกว้าง)[^\\n,]){0,60}?กว้าง\\s*(?:ประมาณ|ราว|ราวๆ|~)?\\s*(\\d+(?:\\.\\d+)?)\\s*' + M, 'i'))) || (cur === 'road_name' && (m = s.match(/(\d+(?:\.\d+)?)\s*(?:m|metres?|meters?)\.?\s*wide/i))))) o.road_width = String(num(m[1]));
  if ((m = s.match(new RegExp('(?:ลึก|depth|deep)[^\\d\\n]{0,20}?(\\d+(?:\\.\\d+)?)\\s*' + M, 'i')))) o.depth = String(num(m[1]));
  add(readPlace(s)); x = readPin(s); if (x) o.pin = x;
  var a = s.replace(/(อำเภอ|อ\.|ตำบล|ต\.|แถว)\s?บ้าน|บ้าน(ฉาง|โป่ง|แพ้ว|บึง|ค่าย|นา|หมี่|ไผ่|จัดสรร)|สิ่งปลูกสร้าง/g, ' ');
  // "สร้างคอนโดได้ไหม" is a project idea, not what is there now
  a = a.replace(/(สร้าง|ทำ|พัฒนา(?:เป็น)?|\bbuild(?:ing)?(?:\sa)?)\s?(คอนโด|โรงแรม|โกดัง|คลังสินค้า|โรงงาน|อพาร์ตเมนต์|หอพัก|บ้านจัดสรร|ทาวน์โฮม|ทาวน์เฮาส์|ออฟฟิศ|condo|hotel|warehouse|factory|apartments?|townhouses?)/i, function (z, y, w) { o.product = w; return y + ' '; });
  var A = [['land', /ที่ดิน|\bland\b|\bplot\b/i], ['condo', /คอนโด|ห้องชุด|\bcondo/i], ['townhouse', /ทาวน์|town\s?(house|home)/i], ['shophouse', /อาคารพาณิชย์|ตึกแถว|shop\s?house/i], ['warehouse', /โกดัง|คลังสินค้า|warehouse/i], ['house', /บ้าน|\bhouse\b|\bvilla\b/i], ['hotel', /โรงแรม|รีสอร์ท|รีสอร์ต|\bhotel|\bresort/i], ['office', /ออฟฟิศ|สำนักงาน|\boffice/i], ['factory', /โรงงาน|\bfactory/i], ['apartment', /อพาร์ต|อพาร์ท|หอพัก|\bapartment/i], ['retail', /ห้าง|ค้าปลีก|\bretail|\bmall\b/i], ['mixed-use', /มิกซ์ยูส|mixed.use/i]];
  for (var i = 0; i < A.length; i++) if (A[i][1].test(a)) { o.asset = A[i][0]; break; }
  if (!o.asset && /แปลง|ไร่|\brai\b/.test(a)) o.asset = 'land';
  var I = [['buy', /ควรซื้อ|จะซื้อ|อยากซื้อ|น่าซื้อ|ซื้อดีไหม|\bbuy/i], ['sell', /จะขาย|อยากขาย|ควรขาย|ขายได้|ขายดีไหม|\bsell/i], ['develop', /พัฒนา|ทำโครงการ|สร้าง(?!แล้ว)|develop|\bbuild\b/i], ['hold', /ปล่อยเช่า|ให้เช่า|ถือไว้|\blease\b|\bhold\b|rent it out/i]].filter(function (z) { return z[1].test(a); });
  if (I.length === 1) o.intent = I[0][0];   // two goals in one message ("ขายหรือให้เช่า") is the client's question, not a choice
  return o;
}

/* ---- Rendering ---- */
function bubble(r, t) {
  var d = document.createElement('div'); d.className = 'msg ' + r;
  d.innerHTML = (r === 'a' ? '<div class="who">M</div>' : '') + '<div class="b"></div>';
  d.querySelector('.b').textContent = t;
  var pm = r === 'u' && String(t).match(PIN_RE); if (pm) pinFill(d, Number(pm[1]), Number(pm[2]));
  $('log').appendChild(d); scrollEnd();
  ST.hist.push({ r: r, t: t }); save();
  return d;
}
function card(html, cls) { var d = document.createElement('div'); d.className = 'card ' + (cls || ''); d.innerHTML = html; $('log').appendChild(d); scrollEnd(); return d; }
var scrT = null;
function scrollEnd() { clearTimeout(scrT); scrT = setTimeout(function () { $('log').scrollTop = $('log').scrollHeight; }, 30); }
function scrollTo_(el) { clearTimeout(scrT); scrT = setTimeout(function () { if (el && el.isConnected) $('log').scrollTop = el.offsetTop - $('log').offsetTop - 8; }, 40); }
function typing(on) {
  var t = $('typing');
  if (on && !t) { t = document.createElement('div'); t.id = 'typing'; t.className = 'msg a typing'; t.innerHTML = '<div class="who">M</div><div class="b"><i></i><i></i><i></i></div>'; $('log').appendChild(t); scrollEnd(); }
  if (!on && t) t.remove();
}
function chip(t, fn, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = 'chip ' + (cls || ''); b.textContent = t; b.onclick = fn; return b; }
/* Quick answers for the question on screen. */
function setChips(on) {
  var c = $('chips'), s = STEP[ST.ask]; c.innerHTML = ''; c.scrollLeft = 0;
  if (!on || ST.phase !== 'chat' || !s) return;
  if (s.k === 'location') { var mb = chip('', mpOpen, 'pinchip'); mb.innerHTML = $('pin').innerHTML + tx('ปักหมุดบนแผนที่', 'Pin it on the map'); c.appendChild(mb); }
  (s.chips ? s.chips() : []).forEach(function (x) { c.appendChild(chip(x.t, function () { send(x.t, x.v); })); });
  if (s.k === 'size') c.appendChild(chip(tx('ไม่ทราบขนาด', 'Not sure of the size'), function () { send(this.textContent, SKIP); }, 'skip'));
  else if (!s.crit && s.k !== 'unit') c.appendChild(chip(tx('ไม่ทราบ', 'Not sure'), function () { send(this.textContent, SKIP); }, 'skip'));
}
/* Status bar: says "not sent" until the server has returned a case number. */
function progress() {
  var n = CRIT.filter(has).length, left = CRIT.length - n, b = $('stGo'), p = $('progTxt'), sent = ST.phase === 'sent', go = '';
  $('stBar').className = 'prog' + (sent ? ' sent' : '');
  $('stTxt').textContent = sent ? tx('ส่งเคสแล้ว', 'Case sent') : ST.sending ? tx('กำลังส่งเคส…', 'Sending your case…') : tx('ยังไม่ได้ส่งเคส', 'Case not sent yet');
  p.textContent = sent ? ST.caseId || '' : ST.sending ? '' : left ? tx('เหลืออีก ' + left + ' ข้อ', left + ' to go') : ST.phase === 'chat' && !ST.one ? tx('เหลือหน่วยของขนาด', 'Unit left') : '';
  if (!sent && !ST.sending && ready()) go = ST.phase === 'summary' ? tx('ไปส่งเคส', 'Go to send') : ST.one ? tx('กลับไปสรุป', 'Back to summary') : '';
  if (!sent && !go && ST.one && ST.old && ST.phase === 'chat') go = tx('กลับไปสรุป', 'Back to summary');   // editing a required line can be cancelled
  b.textContent = go; b.className = go ? '' : 'hidden'; p.className = go ? 'hidden' : '';
  $('progBar').style.width = Math.round(n / CRIT.length * 100) + '%';
}
$('stGo').onclick = function () {
  if (ST.busy) return;
  if (ST.phase === 'summary') { var c = $('sendCard'), go = $('go'); if (go && !go.disabled) { scrollEnd(); return; } scrollTo_(c); if (c && !$('cName').value.trim()) setTimeout(function () { $('cName').focus({ preventScroll: true }); }, 400); return; }
  if (ST.old) Object.keys(ST.old).forEach(function (k) { if (!has(k)) ST.slots[k] = ST.old[k]; });
  if (ST.qEl && ST.hist.length && ST.hist[ST.hist.length - 1].r === 'a') { ST.hist.pop(); ST.qEl.remove(); }   // cancelled: the unanswered question goes too
  showSummary('');
};
function applyLang() {
  document.documentElement.lang = ST.lang;
  document.querySelectorAll('[data-th]').forEach(function (e) { e.textContent = e.getAttribute('data-' + ST.lang); });
  $('lth').className = ST.lang === 'th' ? 'on' : ''; $('len').className = ST.lang === 'en' ? 'on' : '';
  $('txt').placeholder = tx('พิมพ์ตอบได้เลย…', 'Type your answer…');
  $('pin').title = $('pin').ariaLabel = tx('ปักหมุดบนแผนที่', 'Pin it on the map');
  document.querySelectorAll('.pinmsg').forEach(function (e) { var p = e.getAttribute('data-ll').split(','); pinFill(e, Number(p[0]), Number(p[1])); });
  $('att').title = $('att').ariaLabel = tx('แนบรูปหรือ PDF', 'Attach photo or PDF');
  progress();
}

/* ---- Conversation ---- */
function askStep(k, prefix) {
  var s = STEP[k]; ST.ask = k; ST.phase = 'chat'; $('inputBar').classList.remove('hidden');
  ST.qEl = bubble('a', (prefix ? prefix + '\n' : '') + tx(s.q[0], s.q[1]));
  setChips(true); progress(); save();
}
/* What comes after an answer. A slot that already has a value is never asked again. */
function askNext(prefix) {
  if (needUnit()) return askStep('unit', prefix);
  if (ST.one) {
    var f = FOLLOW[ST.ask];
    if (f && known(ST.ask) && !has(f)) return askStep(f, prefix);
    if (ready()) return showSummary(prefix);
  }
  for (var i = 0; i < CRIT.length; i++) if (!has(CRIT[i])) return askStep(CRIT[i], prefix);
  showSummary(prefix);
}
function ack() { return tx('รับทราบครับ', 'Got it.'); }
/* Read back the stored values with their own labels, so a road width is never called a frontage. */
function readBack(keys) {
  if (keys.indexOf('unit') > -1) keys = keys.concat('size');
  var t = keys.filter(function (k, i) { return STEP[k] && keys.indexOf(k) === i && k !== 'question' && k !== 'unit' && known(k); }).sort(function (a, b) { return STEPS.indexOf(STEP[a]) - STEPS.indexOf(STEP[b]); })
    .filter(function (k, i, a) { return !(k === 'road_name' && a.indexOf('location') > -1 && String(ST.slots.location).indexOf(ST.slots.road_name) === 0); })
    .map(function (k) { return tx(STEP[k].lbl[0], STEP[k].lbl[1]) + ' ' + fmt(k); });
  return t.length ? tx('จดไว้แล้วครับ: ', 'Noted: ') + t.join(' · ') : ack();
}
function send(text, value) {
  text = String(text || '').trim();
  if (!text || ST.busy || ST.phase !== 'chat') return;
  $('txt').value = ''; autoGrow();
  var cur = ST.ask, got = [];
  bubble('u', text); setChips(false);
  if (value !== undefined) { ST.slots[cur] = value; return after(cur, [cur], text); }
  var found = extract(text, cur), pin = found.pin; delete found.pin;
  if (cur === 'location' && !found.size && !pin) { var z = /^[\s\d.\-]+$/.test(norm(text)) && readSize(norm(text), 'size'); if (z) { found.size = z.size; found.unit = z.unit; } }
  if (pin && !(ST.pin && Math.abs(ST.pin.lat - pin.lat) < 1e-6 && Math.abs(ST.pin.lng - pin.lng) < 1e-6)) { ST.pin = pin; pinPut(); if (!has('location') && cur !== 'location' && (!found.location || /^http/.test(found.location))) ST.slots.location = pinLoc(pin); }
  if (answer(cur, text, found, pin)) got.push(cur);
  if (cur === 'price' && got.length && found.price_type) got.push('price_type');
  Object.keys(found).forEach(function (k) {
    if (has(k) || k === cur || k === 'unit' || k === 'price_basis' || k === 'question') return;
    if (k === 'price_type' && !known('price') && !found.price) return;
    ST.slots[k] = found[k]; got.push(k);
    if (k === 'size') ST.slots.unit = found.unit;
    if (k === 'price') ST.slots.price_basis = found.price_basis;
  });
  // A size given with its unit never leads to a question about the unit
  save(); progress();
  if (ST.mode === 'gemini' && (!has(cur) || (!ST.one && (cur === 'question' ? !ready() || text.length > 60 : !ready() && text.length > 60)))) return aiRead(text, cur, got);
  after(cur, got, text);
}
/* Reads the typed answer to the question on screen. Returns true when it was understood. */
function answer(k, text, f, pin) {
  var S = ST.slots, t = norm(text), m = t.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) || [], s = STEP[k], hit;
  var bye = UNK.test(text) && text.length < 40;
  if (k === 'question') { if (/^(สวัสดี|หวัดดี|ดี|hello|hi|hey|good (morning|afternoon|evening))\s*(ครับ|คับ|ค่ะ|คะ|ค่า|จ้า|there)?[\s!.,]*$/i.test(text)) return false; S.question = text.slice(0, 3000); return true; }
  if (k === 'location') {
    if (bye || (!pin && !/[^\d\s.,\-\/]/.test(t))) return false;   // figures alone ("5-1-10") are not a place
    S.location = pin && text.replace(/[-\d.,\s°]/g, '').length < 3 ? pinLoc(pin) : text.slice(0, 200); return true;
  }
  if (k === 'asset') { if (f.asset) { S.asset = f.asset; return true; } hit = byChip(s, text); if (hit) S.asset = hit; return !!hit; }
  if (k === 'size') {
    if (f.size) { S.size = f.size; S.unit = f.unit; return true; }
    if (bye) { S.size = SKIP; return true; }
    if (m.length === 1 && Number(m[0]) > 0) { S.size = m[0]; return true; }   // a bare number: the unit is asked next
    return false;
  }
  if (k === 'unit') { S.unit = /ไร่|rai/i.test(t) ? 'rai' : /ว|wah/i.test(t) ? 'sqw' : /ม|m/i.test(t) ? 'sqm' : ''; if (f.size) { S.size = f.size; S.unit = f.unit; } return !!S.unit; }
  if (bye || /^\s*(ไม่มี|ยังไม่มี|none|no)\s*(ครับ|ค่ะ|คะ)?\s*$/i.test(text) && !s.chips) { S[k] = SKIP; return true; }
  if (k === 'price') { if (f.price) { S.price = f.price; S.price_basis = f.price_basis; if (f.price_type) S.price_type = f.price_type; } return !!f.price; }
  if (k === 'road_width' || k === 'frontage' || k === 'depth') {
    if (m[0] && Number(m[0]) > 0) S[k] = String(Number(m[0]));
    if (k === 'frontage' && m.length === 2 && /\d\s*[x×*]\s*\d/i.test(t) && !f.depth) f.depth = String(Number(m[1]));   // "40 x 80"
    return has(k);
  }
  if (k === 'timeframe' && (hit = t.match(/(\d+)\s*(เดือน|month|สัปดาห์|อาทิตย์|week|วัน|day)/i))) { var mo = Number(hit[1]) * (/เดือน|month/i.test(hit[2]) ? 1 : /วัน|day/i.test(hit[2]) ? 1 / 30 : 1 / 4.3); S.timeframe = mo <= 1.05 ? '1m' : mo <= 3.1 ? '3m' : 'none'; return true; }
  if (k === 'existing') { S.existing = /ไม่มี|เปล่า|ว่าง|vacant|empty|^no\b/i.test(text) ? 'none' : /มี|บ้าน|อาคาร|ตึก|yes|building|house/i.test(text) ? 'yes' : ''; return !!S.existing; }
  if (k === 'plot_shape') { S.plot_shape = /มุม|corner/i.test(text) ? 'corner' : /ธง|คอขวด|flag/i.test(text) ? 'flag' : /เหลี่ยม|rect|square/i.test(text) && !/คางหมู|สาม/.test(text) ? 'rect' : /รูป|ทรง|คางหมู|สาม|เบี้ยว|irregular/i.test(text) ? 'irregular' : ''; return !!S.plot_shape; }
  if (k === 'deed_type' || k === 'zone') { S[k] = String(f[k] || text).slice(0, k === 'zone' ? 20 : 40); return true; }
  if (s.chips) { hit = f[k] || byChip(s, text); if (hit) S[k] = hit; return !!hit; }
  if (k === 'road_name' && f.road_width) text = text.replace(/[\s,(]*(กว้าง|เขตทาง)[^\d]{0,12}\d+(\.\d+)?\s*(เมตร|ม\.?|m\w*)?\)?/i, '').replace(/[\s,(]*\d+(\.\d+)?\s*m\w*\.?\s*wide\)?/i, '').trim() || text;
  if (k === 'road_name' && f.frontage) text = text.replace(/[\s,(]*(ที่ดิน)?\s?(หน้ากว้าง|หน้าแปลง|หน้าที่ดิน|frontage)[^]*$/i, '').trim() || text;
  S[k] = text.slice(0, k === 'rent' ? 160 : 120); return true;   // road name, project idea, income: the client's own words
}
function byChip(s, text) { var t = text.toLowerCase(), h = s.chips ? s.chips().filter(function (c) { var x = c.t.toLowerCase(); return t.indexOf(x) > -1 || (t.length > 2 && x.indexOf(t) > -1); })[0] : null; return h ? h.v : ''; }
function after(cur, got, text) {
  save(); progress();
  if (!has(cur)) {
    var s = STEP[cur], hi = cur === 'question';
    var asks = !hi && /\?|ไหม|มั้ย|เท่าไร|เท่าไหร่|ยังไง|อย่างไร|หรือเปล่า|รึเปล่า|ทำไม|เมื่อไร|เมื่อไหร่|^(what|how|when|why|can|do|is)\b/i.test(text);
    var more = got.length ? readBack(got) + '\n' : '';
    bubble('a', hi ? tx('สวัสดีครับ ', 'Hello. ') + tx(s.q[0], s.q[1])
      : more + (asks ? tx('คำถามนี้ผมบันทึกไว้ในแชทให้ทีมเห็นแล้วครับ ขอข้อมูลนี้ก่อนนะครับ ', 'I have kept that question in the chat for the team. First, ') : cur === 'location' ? '' : tx('ขอโทษครับ ผมอ่านไม่เข้าใจ ', 'Sorry, I did not catch that. '))
        + (cur === 'location' ? tx('บอกแค่จังหวัดหรือเขตก็ได้ครับ หรือปักหมุดคร่าว ๆ บนแผนที่', 'just the province or district is enough, or drop a rough pin on the map.') : tx(s.q[0], s.q[1])));
    setChips(true); progress(); return;
  }
  if (!ST.one && ready() && got.length > 3) return askNext('');   // a long first message: the summary itself is the read-back
  askNext(ST.slots[cur] === SKIP ? tx('ไม่เป็นไรครับ ทีมจะหาข้อมูลส่วนนี้ให้', 'No problem, the team will look that up.') : readBack(got));
}
/* Gemini reads one free-text message. Its own sentence and next question are not used. No answer in 9 s: carry on without it. */
function aiRead(text, cur, got) {
  ST.busy = true; typing(true);
  var over = false, done = function (r) {
    if (over) return; over = true; clearTimeout(timer); ST.busy = false; typing(false);
    if (!r || r.mode !== 'gemini') { if (r && (r.why === 'off' || r.why === 'quota')) ST.mode = 'script'; }
    else got = got.concat(aiMerge(r.slots, cur, text));
    after(cur, got, text);
  }, timer = setTimeout(function () { done({ mode: 'script', why: 'slow' }); }, 9000);
  try { google.script.run.withSuccessHandler(done).withFailureHandler(function () { done(null); }).intakeChatTurn({ uid: uid(), lang: ST.lang, read: 1, ask: cur, message: text }); } catch (e) { done(null); }
}
/* Takes from Gemini only empty slots that the client's own words support. */
function aiMerge(r, cur, text) {
  r = r || {}; var got = [], t = norm(text), flat = function (x) { return String(x).toLowerCase().replace(/\s+/g, ''); }, ft = flat(t);
  var said = function (v) { v = flat(v); if (v.length <= 4) return ft.indexOf(v) > -1; for (var i = 0; i + 4 <= v.length; i++) if (ft.indexOf(v.substr(i, 4)) > -1) return true; return false; };
  var put = function (k, ok) { if (r[k] && r[k] !== SKIP && !has(k) && ok) { ST.slots[k] = r[k]; got.push(k); return true; } };
  put('asset', cur === 'question' || cur === 'asset');
  put('location', said(r.location));
  // A long first message: Gemini's place wins over the word rules when every part of it is in the client's text
  var L0 = String(ST.slots.location || ''), L1 = String(r.location || '').trim();
  if (cur === 'question' && L1.length > 3 && L1 !== SKIP && has('location') && !/^http|เขต|แขวง|อ\.|ต\.|จ\./.test(L0) && flat(L0).indexOf(flat(L1)) < 0 && L1.split(/[\s,]+/).every(function (w) { return ft.indexOf(flat(w)) > -1; })) ST.slots.location = L1.slice(0, 200);
  if (r.size && r.unit && r.unit !== SKIP && /\d|ครึ่ง/.test(t) && /ไร่|งาน|วา|ตร\.?|เมตร|rai|ngan|wah|sq|m2/i.test(t) && put('size', true)) ST.slots.unit = r.unit;
  put('intent', cur === 'intent');
  if (cur === 'price' && /\d/.test(t) && put('price', true)) ST.slots.price_basis = r.price_basis === 'per_sqw' ? 'per_sqw' : 'total';
  ['price_type', 'segment', 'existing', 'plot_shape', 'timeframe'].forEach(function (k) { put(k, k === cur); });
  return got;
}

/* ---- Summary: the 4 answers, optional details, then contact and send ---- */
function fmtSize() {
  var v = Number(ST.slots.size), u = ST.slots.unit;
  if (!u) return comma(ST.slots.size);
  if (u !== 'sqw' || !(v >= 400)) return comma(ST.slots.size) + ' ' + lab('unit', u);
  var rai = Math.floor(v / 400), ng = Math.floor((v - rai * 400) / 100), w = r2(v - rai * 400 - ng * 100);
  return rai + '-' + ng + '-' + w + tx(' ไร่ (', ' rai (') + comma(ST.slots.size) + '\u00a0' + lab('unit', 'sqw') + ')';
}
function fmt(k) {
  var v = ST.slots[k];
  if (v === SKIP || v == null || v === '') return null;
  if (k === 'size') return fmtSize();
  if (k === 'price') return comma(v) + tx(' บาท', ' THB') + (ST.slots.price_basis === 'per_sqw' ? tx(' / ตร.ว.', ' / sq.wah') + (ST.slots.asset === 'land' ? ' (' + comma(r2(v * 400 / 1e6)) + tx(' ล้าน/ไร่)', ' million/rai)') : '') : '');
  if (k === 'road_width' || k === 'frontage' || k === 'depth') return comma(v) + tx(' ม.', ' m');
  if (k === 'location' && /^https?:/.test(v)) return tx('ตามลิงก์ Google Maps', 'From the Google Maps link');
  if (V[k]) return lab(k, v);
  return v;
}
function clearCards() { document.querySelectorAll('.card').forEach(function (e) { e.remove(); }); }
function showSummary(prefix) {
  var first = !ST.seen; ST.seen = true; ST.one = ''; ST.old = null; ST.phase = 'summary'; ST.ask = ''; setChips(false); $('inputBar').classList.add('hidden'); $('txt').blur(); clearCards();
  var line = (prefix ? prefix + '\n' : '') + (first ? tx('ได้ข้อมูลหลักครบแล้วครับ ตรวจสรุปด้านล่าง แล้วใส่ชื่อกับอีเมลเพื่อส่งเคส', 'That is all we need. Check the summary below, then add your name and email to send the case.') : '');
  var top = line.trim() ? bubble('a', line.trim()) : null;
  drawSummary(); scrollTo_(top || $('sumCard')); save();
}
function drawSummary() {
  keepForm(); clearCards(); progress();
  var rows = STEPS.filter(function (s) { return s.crit || (s.k !== 'unit' && has(s.k) && (!s.when || s.when(ST.slots))); }).map(function (s) {
    var v = fmt(s.k);
    return '<tr data-k="' + s.k + '"><td>' + tx(s.lbl[0], s.lbl[1]) + '</td><td>' + (v ? '<span' + (s.k === 'question' ? ' class="q"' : '') + '>' + esc(v) + '</span>' : '<span class="miss">' + tx('ทีมหาให้', 'Team will find') + '</span>') + '</td><td class="ed">' + tx('แก้', 'Edit') + '</td></tr>';
  }).join('');
  rows += '<tr data-pin="1"><td>' + tx('หมุดแผนที่', 'Map pin') + '</td><td></td><td class="ed"></td></tr>';
  if (ST.files.length) rows += '<tr><td>' + tx('ไฟล์แนบ', 'Files') + '</td><td>' + ST.files.map(function (f) { return esc(f.name); }).join('<br>') + '</td><td></td></tr>';
  var c = card('<h3>' + tx('สรุปเคสของคุณ', 'Your case summary') + '</h3><table class="sum">' + rows + '</table>' +
    '<h4>' + tx('เพิ่มรายละเอียด (ไม่บังคับ)', 'Add details (optional)') + '</h4><div class="note k">' + tx('ถ้าทราบ ช่วยให้วิเคราะห์ได้แม่นขึ้น ถ้าไม่ทราบ ทีมหาให้', 'They make the analysis sharper. Leave blank anything you do not know.') + '</div><div class="more" id="more"></div><div class="err" id="sErr"></div>', 'w');
  c.id = 'sumCard';
  c.querySelectorAll('tr[data-k]').forEach(function (tr) { tr.onclick = function () { editSlot(tr.getAttribute('data-k')); }; });
  pinRow(); drawMore(); contactCard();
}
function drawMore() {
  var m = $('more'); m.innerHTML = '';
  var list = OPT.filter(function (k) { var s = STEP[k]; return !has(k) && (!s.when || s.when(ST.slots)); });
  if (ST.files.length < 3) m.appendChild(chip('+ ' + tx('รูปโฉนดหรือไฟล์', 'Title deed or file'), function () { $('file').click(); }));
  (ST.more ? list : list.slice(0, 5)).forEach(function (k) { m.appendChild(chip('+ ' + tx(STEP[k].lbl[0], STEP[k].lbl[1]), function () { editSlot(k); })); });
  if (!ST.more && list.length > 5) m.appendChild(chip(tx('ดูอีก ' + (list.length - 5) + ' ข้อ', (list.length - 5) + ' more'), function () { ST.more = true; drawMore(); }, 'all'));
}
/* One line or one optional detail: ask it, then come straight back to the summary. */
function editSlot(k) {
  if (ST.phase !== 'summary' || ST.sending) return;
  keepForm(); ST.old = {}; var now = k === 'question' ? '' : fmt(k);
  [k].concat(k === 'size' ? ['unit'] : k === 'price' ? ['price_basis', 'price_type'] : []).forEach(function (x) { if (has(x)) ST.old[x] = ST.slots[x]; delete ST.slots[x]; });
  ST.one = k; clearCards(); askStep(k, now ? tx('ที่จดไว้ตอนนี้: ', 'Noted now: ') + now : '');
}
/* What the client typed in the contact card stays while they edit a line (this page only, never saved on the phone or in a draft). */
function keepForm() {
  if (!$('sendCard')) return;
  ST.form = { name: $('cName').value, email: $('cEmail').value, role: $('cRole').value, tier: ST.form.tier, use: $('cUse').checked, pub: $('cPub').checked };
}
function contactCard() {
  var F = ST.form, tier = F.tier || ST.tier0 || 'scan', opt = function (v, t) { return '<option value="' + v + '"' + (F.role === v ? ' selected' : '') + '>' + t + '</option>'; };
  var c = card(
    '<h3>' + tx('ส่งเคสเข้าทีม', 'Send the case to the team') + '</h3>' +
    '<label class="f" for="cName">' + tx('ชื่อที่ให้เราเรียก', 'Your name') + '</label><input class="t" id="cName" maxlength="80" autocomplete="name">' +
    '<label class="f" for="cEmail">' + tx('อีเมลสำหรับรับผล', 'Email for the result') + '</label><input class="t" id="cEmail" type="email" inputmode="email" maxlength="120" autocomplete="email">' +
    '<label class="f" for="cRole">' + tx('คุณเป็น', 'You are the') + '</label><select class="t" id="cRole">' + opt('owner', tx('เจ้าของที่ดิน', 'Landowner')) + opt('buyer', tx('ผู้ซื้อ', 'Buyer')) + opt('investor', tx('นักลงทุน', 'Investor')) + opt('sme', tx('ผู้เช่า SME', 'SME tenant')) + opt('other', tx('อื่น ๆ', 'Other')) + '</select>' +
    '<label class="f">' + tx('แบบบริการ', 'Service') + '</label>' +
    '<div class="opt" data-t="scan"><input type="radio" name="tier"><div><b>Scan</b><small>' + tx('ปรึกษาฟรี · ปรึกษาเคสอสังหาฯ เบื้องต้น ตอบภายใน 1-3 วัน', 'Free · first look, answered within 1–3 days') + '</small></div></div>' +
    '<div class="opt" data-t="quick"><input type="radio" name="tier"><div><b>Quick Check</b><small>' + tx('มีค่าบริการ · แนบสลิปโอนเงิน', 'Paid · attach the transfer slip') + '</small></div></div>' +
    (ST.tier0 === 'advisory' ? '<div class="opt" data-t="advisory"><input type="radio" name="tier"><div><b>Advisory</b><small>' + tx('ที่ปรึกษาเต็มรูปแบบ · ทีมติดต่อกลับพร้อมขอบเขตงานและใบเสนอราคา', 'Full advisory · the team contacts you with a scope and quote') + '</small></div></div>' : '') +
    '<div id="slipBox" class="hidden"><button class="btn g" id="slipBtn" type="button">' + tx('แนบสลิป', 'Attach slip') + '</button><div class="files" id="slipName"></div><input type="file" id="slipFile" accept="image/*,application/pdf" class="hidden"></div>' +
    '<label class="chk"><input type="checkbox" id="cUse"><span>' + tx('ยินยอมให้ MeBhumi ใช้ข้อมูลนี้เพื่อวิเคราะห์เคสของฉัน', 'I agree MeBhumi may use this information to analyse my case') + '</span></label>' +
    '<label class="chk"><input type="checkbox" id="cPub"><span>' + tx('ยินยอมให้นำเคสไปเผยแพร่เป็นกรณีศึกษาแบบไม่ระบุตัวตน (ไม่บังคับ)', 'I agree the case may be published anonymously as a case study (optional)') + '</span></label>' +
    '<button class="btn p" id="go" disabled>' + tx('ส่งเคส', 'Send case') + '</button><div class="need" id="cNeed"></div><div class="err" id="cErr"></div>', 'w');
  c.id = 'sendCard';
  $('cName').value = F.name || ''; $('cEmail').value = F.email || ''; $('cUse').checked = !!F.use; $('cPub').checked = !!F.pub;
  $('slipName').textContent = ST.slip ? ST.slip.name : '';
  var check = function () {
    var need = [];
    if (!$('cName').value.trim()) need.push(tx('ชื่อ', 'your name'));
    if (!/.+@.+\..+/.test($('cEmail').value.trim())) need.push(tx('อีเมล', 'email'));
    if (!$('cUse').checked) need.push(tx('ติ๊กยินยอมข้อแรก', 'the first tick box'));
    $('go').disabled = need.length > 0 || !!ST.sending;
    $('cNeed').textContent = need.length ? tx('ก่อนส่ง เหลือ: ', 'Before sending: ') + need.join(' · ') : '';
  };
  var pick = function (t) {
    tier = ST.form.tier = t;
    c.querySelectorAll('.opt').forEach(function (x) { var on = x.getAttribute('data-t') === t; x.className = 'opt' + (on ? ' on' : ''); x.querySelector('input').checked = on; });
    $('slipBox').className = t === 'quick' ? '' : 'hidden'; check();
  };
  c.querySelectorAll('.opt').forEach(function (o) { o.onclick = function () { pick(o.getAttribute('data-t')); }; });
  pick(tier);
  $('slipBtn').onclick = function () { $('slipFile').click(); };
  $('slipFile').onchange = function () { readFiles(this.files, function (list, err) { if (list[0]) ST.slip = Object.assign(list[0], { isSlip: true }); $('slipName').textContent = ST.slip ? ST.slip.name : ''; $('cErr').textContent = err; check(); }); this.value = ''; };
  ['cName', 'cEmail', 'cUse'].forEach(function (id) { $(id).oninput = check; $(id).onchange = check; });
  $('go').onclick = function () {
    if (ST.sending) return;
    var b = this; b.disabled = true; b.textContent = tx('กำลังส่ง…', 'Sending…'); $('cErr').textContent = ''; $('sErr').textContent = '';
    keepForm(); ST.sending = true; c.inert = $('sumCard').inert = true; progress();
    clearTimeout(draftT);   // no draft after the case is sent (2026-12-23)
    google.script.run.withSuccessHandler(function (r) {
      ST.sending = false; ST.phase = 'sent'; ST.caseId = r.id; save();
      c.remove(); $('sumCard').inert = false; $('more').previousSibling.remove(); $('sumCard').querySelector('h4').remove(); $('more').remove();
      document.querySelectorAll('.sum .ed').forEach(function (e) { e.textContent = ''; }); document.querySelectorAll('.pinx').forEach(function (e) { e.remove(); }); document.querySelectorAll('.sum tr').forEach(function (e) { e.onclick = null; e.style.cursor = 'default'; if (e.getAttribute('data-pin') && !ST.pin) e.remove(); });
      progress();
      var d = card('<div class="done"><div>' + tx('ส่งเคสแล้ว ทีมได้รับเรียบร้อย', 'Case sent. The team has it.') + '</div><div class="id">' + esc(r.id) + '</div><div class="note">' + tx('ทีมจะตรวจและแจ้งผลทางอีเมล ติดตามสถานะได้ที่หน้า "เคสของฉัน"', 'The team will review it and email you. Track it under "My cases".') + '</div><button class="btn p" id="again">' + tx('เริ่มเคสใหม่', 'Start a new case') + '</button></div>', 'w');
      $('again').onclick = reset; scrollTo_(d);
    }).withFailureHandler(function (e) {
      ST.sending = false; c.inert = $('sumCard').inert = false; b.textContent = tx('ส่งเคส', 'Send case'); check(); progress();
      var m = String(e && e.message || e);
      $('cErr').textContent = /Daily limit/.test(m) ? tx('วันนี้ส่งเคสครบจำนวนแล้ว ลองใหม่พรุ่งนี้ครับ', 'Daily case limit reached. Please try tomorrow.') : /too large/.test(m) ? tx('ไฟล์ใหญ่เกิน 5 MB', 'A file is over 5 MB') : tx('ยังส่งไม่สำเร็จ ข้อมูลยังอยู่ครบ กดส่งอีกครั้งได้เลยครับ', 'It did not go through. Nothing is lost, please press send again.');
    }).intakeChatSubmit({
      uid: uid(), ls: lineLs(), lang: ST.lang, mode: ST.mode, slots: ST.slots, pin: ST.pin, sizeRead: 1,
      contact: { name: ST.form.name.trim(), email: ST.form.email.trim(), role: ST.form.role },
      tier: tier, consent: { use: ST.form.use, publish: ST.form.pub },
      files: ST.files, slip: tier === 'quick' ? ST.slip : null, transcript: ST.hist
    });
  };
}

/* ---- Files ---- */
function readFiles(fl, cb) {
  var arr = Array.prototype.slice.call(fl || []), out = [], err = '', left = arr.length, end = function () { if (!--left) cb(out, err); };
  if (!left) return cb([], '');
  arr.forEach(function (f) {
    if (f.size > 5 * 1024 * 1024) { err = tx('ไฟล์ ' + f.name + ' ใหญ่เกิน 5 MB ขอไฟล์เล็กกว่านี้ครับ', f.name + ' is over 5 MB. Please send a smaller file.'); setTimeout(end, 0); return; }
    var r = new FileReader(); r.onload = function () { out.push({ name: f.name, type: f.type || 'application/pdf', data: String(r.result).split(',')[1] }); end(); };
    r.onerror = function () { err = tx('เปิดไฟล์ ' + f.name + ' ไม่ได้ ลองเลือกใหม่ครับ', 'Could not read ' + f.name + '. Please pick it again.'); end(); }; r.readAsDataURL(f);
  });
}
$('att').onclick = function () { if (ST.phase === 'chat' && !ST.busy) $('file').click(); };
$('file').onchange = function () {
  readFiles(this.files, function (list, err) {
    var sum = ST.phase === 'summary', add = list.slice(0, Math.max(0, 3 - ST.files.length));
    if (list.length > add.length) err = tx('แนบได้สูงสุด 3 ไฟล์ครับ', 'Up to 3 files.');
    add.forEach(function (f) { ST.files.push(f); if (sum) ST.hist.push({ r: 'u', t: '📎 ' + f.name }); else bubble('u', '📎 ' + f.name); });
    if (!sum) { if (err || add.length) bubble('a', err || tx('ได้รับไฟล์แล้วครับ ตอบคำถามก่อนหน้าต่อได้เลย', 'File received. Please carry on with the last question.')); return; }
    if (add.length) { save(); var L = $('log'), y = L.scrollTop; drawSummary(); clearTimeout(scrT); L.style.scrollBehavior = 'auto'; L.scrollTop = y; L.style.scrollBehavior = ''; }
    $('sErr').textContent = err;
  });
  this.value = '';
};
