# Stratcom app

One app for phone, iPad and Mac. Same files, same functions, same server; only the layout changes with the size of the window.

## Rules for anyone who edits this folder
1. **Every function change ships to phone, iPad and Mac together** (owner's standing rule, 29 Dec 2026: "เวลาอัพเดทฟังก์ชั่น ต้องอัพเดททั้งแอพบนมือถือและ Mac iPad"). There is one `app.js`. Never make a copy for one device. Check a change at 390, 834, 1194 and 1440 px wide.
2. **Every interface text exists in Thai and English.** Thai is the default. Case text, customer messages and Owner results are never translated by the switch.
3. Pull before each edit and before each push: several sessions edit this repository. Bump `?v=` in `index.html` and `VERSION` in `sw.js` together.

## Checks before a push
- `node --check app.js` and `node tools/check-lang.js` (every interface text has both languages).
- Look at `?demo=1` (made-up cases) in Thai and English at the four widths above.
- Large screens: window at least 740 x 500 px; layout in `large.css`, everything else is shared with the phone.

## Contract with the Marq screens (`../marq/`, shown in an iframe with `?in=stratcom`)
- Language: one setting for both apps on this origin, `localStorage['mb-lang']` = `'th'` or `'en'`; missing means Thai. Both apps read it since 29 Dec 2026.
- When Stratcom's switch is pressed it saves the key and reloads, so the iframe starts again in the same language. If Marq has a switch of its own, it saves the same key and calls `parent.stratcomLang(lang)` when that exists.
- On large screens Stratcom's sidebar lists Marq's menu. It reads the buttons `nav .it[data-a^="go|"]` in the iframe (text, count, `aria-current`) and presses them. Keep those selectors.
