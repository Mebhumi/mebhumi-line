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
- The server decides what the page can do. `on: false` (now): tick, copy one order, paste it in the chat. A line at the top and the steps in the pop-up say that no work has started until it is pasted and sent; keep both. `on: true`: the button sends the order. Never show the sending button from anything but `on`, and never say that something was sent, working or done unless a run from the server says so.
- This repository is public. The skill list, reasons, sources, runs and reports come from the server only, behind the sign-in and the approved device. Never write them into this folder; `?demo=1` uses made-up names.
- `stratcomUpskillSkills()` answers `{skills: [{id, group, name, why, note, feed[], gaps[], gap_n, after[], asof, you, rank, need, need_text, order_note, read_on, order_kind, lock, closed_why, inbox}], chat, on, max, round, now, runs[]}`; a key with `_en` holds the English text. `lock` empty = can be ordered, else `open`, `pending`, `file`, `none` or `closed`. An unknown `group` lands in "Other", so no skill is ever hidden.
- `runs` = the newest run of each skill `{run_id, order_id, seq, skill, mode, state, state_at, wake, stuck, step, n, kind, version, prev, ...}`. The report comes with `stratcomUpskillRun({run_id})`. Presses: `stratcomUpskillOrder`, `Wake`, `Stop`, `Decide`, `Use`, `Back`, `Installed`; each answers with the whole list again. Server code and rules: `StratcomUpskill.gs` in the Apps Script project.
- Orders are never kept on the device to be sent later. When an answer is lost, the page says that it is not certain and reads the list again.
- Approve, Send back and Discard act on the report number he was looking at. "Use this version" is a second press, after the tests, and carries the version he saw.
- A report comes from pages Claude read: always escape it, and make a link only of an `https://` address.
- Old and new values show on every item, above the choices too. `Name 12; Name 34` on both sides with the same names is drawn as a table, any other `;` list as lines. A text written as `ไทย | English` shows one language.
- The last list is kept on the device for reading offline. When the newest cannot be read the page says so and offers Try again.
- Every list with a bulk action gets a checkbox per row, per group and for all, and only on rows it can act on. Ticks stay through tabs, search and opening a skill.
- Work done offline in cases still waits and sends itself: the count beside Live shows only while something waits, red when a case was changed elsewhere meanwhile. `#outbox` opens the same list.
- `?demo=1&up=on`, `late`, `trial`, `empty` and `err` show the other states.

## E-mail switches (Settings)
- The kinds of e-mail, their Thai and English texts and whether each is on come from the server (`stratcomMailPrefs()` answers `{items: [{id, on, name, name_en, note, note_en}]}`; `stratcomMailSet({id, on})` answers the same after saving). A new kind needs no change here. Server code: `StratcomMail.gs` in the Apps Script project; every e-mail to Top asks `stratcomMailOn_('<id>')` before it is sent. E-mails to customers never ask.
- A switch moves only after the server has answered. When a save fails or its answer is lost, the page reads the real state again and says what it knows. Offline, the last read values show dimmed with their time and cannot be pressed; a press is never kept to be sent later.
- `?demo=1&mail=err` and `&mail=bad` show an unreadable setting and a failed save.

## Sign-in (31 Dec 2026)
- No server call may leave before the saved sign-in has been read: `API.call` holds every call but `appHello` until `opened()`. A background read at start (Upskill's last list, the outbox) used to go out without a sign-in, was refused, and the refusal wiped the good one, so every reload (language switch, new version) asked for Google again.
- A refused call never wipes a sign-in it did not use. Only one Google sign-in runs at a time, all waiting calls share it, and the open page comes back by itself. Two windows on one device share the newest sign-in.
- After any change here, test: language switch several times, reload, ended session, two windows, refused Google sign-in, unapproved device, offline.
