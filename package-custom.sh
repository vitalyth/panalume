#!/bin/sh
# Build from tracked sources in isolation so local data and credentials stay out.
set -eu
cd "$(dirname "$0")"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/source" "$work/package"
git ls-files -z -- panalume/app > "$work/files"
tar -cf "$work/source.tar" --null -T "$work/files"
tar -xf "$work/source.tar" -C "$work/source"
app="$work/source/panalume/app"
(cd "$app" && npm ci && node --test tests/*.test.js && npm run build)
pkg="$work/package"
mkdir "$pkg/panalume"
cp portable/compose.yaml portable/settings.example portable/INSTALL-he.md LICENSE "$pkg/"
cp portable/Dockerfile panalume/config.yaml panalume/icon.png panalume/logo.png panalume/DOCS.md panalume/CHANGELOG.md "$pkg/panalume/"
cp "$app/package.json" "$app/package-lock.json" "$pkg/panalume/"
cp -R "$app/dist" "$app/server" "$pkg/panalume/"
if grep -q '^image:' "$pkg/panalume/config.yaml"; then
  echo 'Remove the external image reference before packaging a local build.' >&2
  exit 1
fi
(cd "$pkg" && zip -qrX "$work/Panalume-Custom.zip" .)
mkdir -p dist
mv "$work/Panalume-Custom.zip" dist/
echo 'Created dist/Panalume-Custom.zip'
