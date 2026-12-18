#!/usr/bin/env bash
# Builds the single-page preview (hash navigation, relative asset paths) into ./preview
set -euo pipefail
NEXT_PUBLIC_PREVIEW=1 npx next build
rm -rf preview && mkdir preview
cp out/index.html out/icon.svg preview/
cp -r out/_next preview/nx
find preview/nx -name "_*" -delete
sed -i 's#/_next/#./nx/#g; s#href="/icon.svg#href="./icon.svg#g' preview/index.html
sed -i 's#"/_next/"#"./nx/"#g; s#/_next/#./nx/#g' preview/nx/static/chunks/*.js
echo "Preview ready in ./preview"
