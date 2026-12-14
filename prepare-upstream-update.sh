#!/bin/sh
# Prepare a future upstream version with the local card. Does not deploy it.
set -eu
cd "$(dirname "$0")"
if [ "$(git branch --show-current)" != 'custom/selected-lights' ]; then
  echo 'Switch to custom/selected-lights before preparing an update.' >&2
  exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo 'The working tree has changes. Commit or save them before updating.' >&2
  exit 1
fi
git fetch upstream main
git rebase FETCH_HEAD
cd panalume/app
npm ci
node --test tests/selected-lights.test.js
npm run build
echo 'Build prepared and tested locally. It has NOT been deployed.'
echo 'Check that panalume/config.yaml matches the installed add-on version before deploying.'
