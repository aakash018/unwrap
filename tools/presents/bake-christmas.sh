#!/bin/bash
# Renders the Christmas presents (christmas.h) and saves them as the pictures
# in public/presents: the snow globe, and the cracker whole, in halves, and
# its paper crown. Only needed after changing christmas.h.
#
#   bash tools/presents/bake-christmas.sh      (a few minutes)
set -e
cd "$(dirname "$0")"
RENDERS=${RENDERS:-$(mktemp -d)}
clang++ -O3 -march=native -ffast-math -std=c++17 render.cpp -o "$RENDERS/render"
render() { "$RENDERS/render" "$@" 2> /dev/null; }
render globe 400 450 1400 0 0 "$RENDERS/globe.raw"
for part in 0 1 2; do render cracker 800 400 500 $part 0 "$RENDERS/cracker$part.raw"; done
render cracker 300 220 500 3 0 "$RENDERS/crown.raw"
PROJECT="$PWD/../.." node sheets-christmas.mjs "$RENDERS" ../../public/presents
echo "The renders are in $RENDERS"
