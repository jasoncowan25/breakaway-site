#!/usr/bin/env bash
# Regenerates every site icon from the BP monogram.
#   Source: scripts/favicons/bp-monogram-source.png (transparent, trimmed to the letters)
#   Needs:  ImageMagick 7 (`magick`)
#   Run:    bash scripts/favicons/generate.sh
#
# Specs covered:
#   favicon.ico            16/32/48 multi-size — browsers + Google Search (/favicon.ico fallback)
#   favicon-{16,32,48,96,192}.png — <link rel=icon>; Google wants a square multiple of 48px
#   apple-touch-icon.png   180x180, opaque full square (iOS rounds corners itself, blacks out alpha)
#   icon-{192,512}.png     web manifest "any" icons (rounded white tile)
#   icon-maskable-512.png  web manifest "maskable" icon, letters inside the 80% safe zone
set -euo pipefail
cd "$(dirname "$0")/../.."
SRC=scripts/favicons/bp-monogram-source.png
OUT=public

# White rounded tile, letters at $2 of tile width. The white tile keeps the navy B
# readable on dark browser tabs and in Google's dark-mode results.
tile() { # size letter_frac radius_frac out
  local s=$1 w r
  w=$(awk "BEGIN{print int($1*$2+0.5)}"); r=$(awk "BEGIN{print int($1*$3+0.5)}")
  magick -size "${s}x${s}" xc:none -fill white \
    -draw "roundrectangle 0,0,$((s-1)),$((s-1)),$r,$r" \
    \( "$SRC" -filter Lanczos -resize "${w}x" \) -gravity center -composite \
    -strip "PNG32:$4"
}
# Opaque white full square (no rounding) for platforms that apply their own mask.
square() { # size letter_frac out
  local s=$1 w
  w=$(awk "BEGIN{print int($1*$2+0.5)}")
  magick -size "${s}x${s}" xc:white \
    \( "$SRC" -filter Lanczos -resize "${w}x" \) -gravity center -composite \
    -alpha off -strip "PNG24:$3"
}

for s in 16 32 48 96 192; do tile $s 0.92 0.2 "$OUT/favicon-${s}x${s}.png"; done
tile 192 0.86 0.2 "$OUT/icon-192.png"
tile 512 0.86 0.2 "$OUT/icon-512.png"
square 512 0.68 "$OUT/icon-maskable-512.png"
square 180 0.82 "$OUT/apple-touch-icon.png"
cp "$OUT/apple-touch-icon.png" "$OUT/apple-icon.png"   # legacy path some crawlers still request

magick "$OUT/favicon-16x16.png" "$OUT/favicon-32x32.png" "$OUT/favicon-48x48.png" "$OUT/favicon.ico"
echo "Icons written to $OUT/"
