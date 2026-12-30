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

## Upskill page (replaces Outbox)
- The page writes an order and copies it. It sends nothing. A line at the top of the list and the steps in the pop-up say that no work has started until the order is pasted and sent in the chat; keep both until the page can really send, and never say that anything was sent, queued or done.
- This repository is public. The skill list, reasons, sources and dates come from the server only, by `stratcomUpskillSkills()`, behind the sign-in and the approved device. Never write them into this folder; `?demo=1` uses made-up names.
- The call answers `{skills: [{id, group, name, why, note, feed[], gaps[], gap_n, after[], asof, you, rank, need: 'file'|'', need_text, order_note, read_on}], chat}`; a key with `_en` holds the English text. `rank` puts a skill in "Upskill first". An unknown `group` lands in "Other", so no skill is ever hidden. The groups are named in `UP_GROUPS`.
- The last list is kept on the device for reading offline. When the newest cannot be read the page says so and offers Try again.
- Every list with a bulk action gets a checkbox per row, per group and for all. Ticks stay through tabs, search and opening a skill.
- Work done offline still waits and sends itself: the count beside Live shows only while something waits, red when a case was changed elsewhere meanwhile. `#outbox` opens the same list.
- `?demo=1&up=empty` and `?demo=1&up=err` show the other states.
