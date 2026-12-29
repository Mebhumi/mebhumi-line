#!/bin/sh
# Builds the English Marq app from the Thai source. Run it after every change to marq/app.js.
cd "$(dirname "$0")/.." || exit 1
node i18n/build.js marq/app.js i18n/marq.json marq/app.en.js && node --check marq/app.en.js && echo built
