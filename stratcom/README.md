# Stratcom app

One app for phone, iPad and Mac. Same files, same functions, same server; only the layout changes with the size of the window.

## Rules for anyone who edits this folder
1. **Every function change ships to phone, iPad and Mac together** (owner's standing rule, 29 Dec 2026: "เวลาอัพเดทฟังก์ชั่น ต้องอัพเดททั้งแอพบนมือถือและ Mac iPad"). There is one `app.js`. Never make a copy for one device. Check a change at 390, 834, 1194 and 1440 px wide.
2. **Every interface text exists in Thai and English.** Thai is the default. Interface texts live in `lang.js`; case text, customer messages and results are shown in English by `translate.js` (owner's request, 31 Dec 2026: "เนื้อหาทั้งหมด ควรต้องเป็นภาษาอังกฤษ"). The stored Thai is the original and is never changed by the switch.
3. Pull before each edit and before each push: several sessions edit this repository. Bump `?v=` in `index.html` and `VERSION` in `sw.js` together. Each new file also goes in `SHELL` in `sw.js`.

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

## Content in English (`translate.js`, 31 Dec 2026)
- In English mode `translate.js` watches the page (and the Marq iframe) and replaces Thai on the screen, line by line. It never touches the data: what is saved, sent to a customer or handed to an Owner is always what was written. A new screen needs nothing extra, except the marks below.
- Order of sources: `STRATCOM_EN_FIXED` and `STRATCOM_EN_ROLES` in `lang.js`, the device's own store (IndexedDB `tr2:<case>`), then the server function `stratcomAppTr`. The server answers from the translations checked for the English PDF, then the PDF's machine translations, then its own file per case (folder `_stratcom_app_en` beside the case folders), and only then asks Google Translate. It reads the PDF's files and never writes them. Server code and install notes: `StratcomAppTr.gs` in the Apps Script project.
- Figures, units, plot sizes, ranges, plus and minus signs and prices must be the same before and after: the server compares them and does not pass on a translation that changed one. Buddhist Era years become C.E. Web addresses are never translated.
- A line under Next steps that starts with who does it ("Top แจ้งเจ้าของ...") is asked as "ให้ Top แจ้ง...", so it does not come back as something already done. Words the translator gets wrong go in `SC_APTR_TERM_` on the server; to have everything made again, raise `SC_APTR.V` there and the number in `STORE` in `translate.js` (run `stratcomAppTrWarm` in the editor to translate all cases ahead). Zoning codes such as ย.10 stay in Thai letters, as in the PDF.
- Mark `data-nt` on anything that must stay as written (the exact message a customer will get, the language switch). Mark `.nm` on a person's or case's name: a person is spelled, a descriptive case name ("[TEST] ...") is translated; the server decides (`SC_APTR_DESC_`).
- An edit box always holds the original. When it holds Thai, English is shown for reading with a button "Edit Thai text"; the box itself never receives a translation.
- Each page says once "Machine translation, not yet checked" with "Show Thai". Offline, over the daily limit or on a failure, the Thai stays readable, and the line says why and offers "Try again". Google allows 5,000 calls a day, shared with the PDF; the app stops itself at 2,500.
- `demo-en.js` holds English for the made-up `?demo=1` cases only. A new Thai text in the demo needs a line there. Never put text from a real case in it. `?demo=1&tr=err` and `&tr=limit` show the two failure states.
- After any change here, walk every screen in both languages at the four widths and look for Thai left in English, text cut off, and page errors.

## KF jobs (1 Jan 2027)
Work the owner runs through Stratcom for himself. It never reaches a customer.
- A case is a KF job when `case_type` is `kf`, its number starts with `MB-KF-`, or its name starts with `[งานKF]`: `caseIsKF(c)` in `app.js`. The server has the same rule and refuses every customer exit itself (`KfJobs.gs`), so hiding a button here is only for clarity.
- Queue has a fourth tab, `KF`, with the button `New KF job` (`kfSheet`). It calls `stratcomKfCreate` with one key per form, so a second press never makes a second job; files follow with `adminUploadFile`, kind `work`.
- A KF job has no Marq tab, next step, price, approval, release or result upload. It ends with `Close job` (status `result_ready`) and can be opened again.
- Demo: one made-up job. `?demo=1&kf=err` shows the error when a job cannot be made.
- This repository is public: never put a real KF job in the demo.
