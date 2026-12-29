# Marq in Thai and English

`marq/app.js` is the Thai app and the only source. `marq/app.en.js` is made from it: never edit it by hand.

After every change to `marq/app.js`:

1. `sh i18n/build.sh` (needs the npm package `acorn`; it stops and lists any Thai text that has no English yet).
2. Add the missing text to `i18n/marq.json`.
3. Raise `?v=` in `marq/index.html` and `VERSION` in `marq/sw.js`, then commit all the files together.

Text between `/*keep*/` and `/*end*/` stays Thai: messages to customers and words the code compares with saved data.

## Language shared with Stratcom
- The setting is `localStorage['mb-lang']` = `'th'` or `'en'`; missing means Thai. This matches the contract in `stratcom/README.md`.
- Stratcom only needs to write that key and reload. Marq sees that the key changed, follows it, and saves it on the person's Marq account (`mb-lang-acct` is the account's language when last seen on this device).
- When the switch in Marq is pressed inside Stratcom, Marq writes the key and calls `parent.stratcomLang(lang)` when it exists.
- The menu buttons `nav .it[data-a^="go|"]` are unchanged.
