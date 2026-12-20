#!/bin/sh
# Prepare a future upstream version with local customizations. Does not deploy it.
set -eu
cd "$(dirname "$0")"
if [ "$(git branch --show-current)" != 'main' ]; then
  echo 'Switch to main before preparing an update.' >&2
  exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo 'The working tree has changes. Commit or save them before updating.' >&2
  exit 1
fi
git fetch https://github.com/leacho73/panalume.git main
git merge --no-edit FETCH_HEAD
cd panalume/app
npm ci
node --test tests/*.test.js
npm run build
echo 'Build prepared and tested locally. It has NOT been deployed.'
echo 'Check that panalume/config.yaml matches the installed add-on version before deploying.'
