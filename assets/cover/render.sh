#!/bin/sh
# Renders shot.html to shots/{before,after}.png, then cover.html to cover.png (1280×640) and cover@2x.png (2560×1280), with headless Chrome.
set -e
cd "$(dirname "$0")"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
shoot() { "$chrome" --headless=new --disable-gpu --hide-scrollbars --window-size="$1" --force-device-scale-factor="$2" --screenshot="$(pwd)/$3" "file://$(pwd)/$4" 2>/dev/null; }
mkdir -p shots ../screenshots
for mode in before after; do
  shoot 760,520 2 "shots/$mode.png" "shot.html?mode=$mode"
  cp "shots/$mode.png" "../screenshots/$mode.png"
done
shoot 1280,640 1 cover.png cover.html
shoot 1280,640 2 cover@2x.png cover.html
