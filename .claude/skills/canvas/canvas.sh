#!/usr/bin/env bash
# canvas.sh <slug> [html-file] [width=1600] [height=1000]
# Opens the annotate canvas at /<slug>. Additive: every round starts from the previous round's saved drawing.
# Backdrop precedence: explicit html-file (also archived as a round) > newest rounds/NN.png (a saved
#                      annotated.png is archived first) > blank white (<width> x <height> css px, scale 2).
# Prints `data: <folder>` and the link.
set -euo pipefail
slug="${1:?usage: canvas.sh <slug> [html-file] [width] [height]}"
html="${2:-}"; w="${3:-1600}"; h="${4:-1000}"
# Same data-folder key as annotate.sh (git toplevel checksum); keep in sync with it.
top="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
sum="$(printf %s "$top" | cksum | cut -d' ' -f1)"
dir="${ANNOTATE_DATA:-$HOME/work/global/annotate/data/$(basename "$top")-$sum}/$slug"
rounds="$dir/rounds"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT

last() { ls "$rounds"/*.png 2>/dev/null | sort | tail -1 || true; }
archive() { # archive <png>: store as the next round
	mkdir -p "$rounds"
	cp -f "$1" "$rounds/$(printf %02d $(( $(ls "$rounds"/*.png 2>/dev/null | wc -l) + 1 ))).png"
}
[ -s "$dir/annotated.png" ] && archive "$dir/annotated.png"
explicit="${html:+1}"

if [ -z "$html" ] && [ -n "$(last)" ]; then
	png="$(last)"
else
	if [ -z "$html" ]; then
		html="$tmp/blank.html"
		printf '<!doctype html><html><body style="margin:0;background:#fff"></body></html>' >"$html"
	fi
	html="$(readlink -f "$html")"
	google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
		--force-device-scale-factor=2 --window-size="$w,$h" \
		--screenshot="$tmp/canvas.png" "file://$html" >/dev/null 2>&1
	[ -s "$tmp/canvas.png" ] || { echo "screenshot failed" >&2; exit 1; }
	png="$tmp/canvas.png"
	[ -n "$explicit" ] && archive "$png" # an agent-drawn backdrop is a round too: the next open starts from it
fi
~/work/global/annotate/annotate.sh "$png" "$slug"
