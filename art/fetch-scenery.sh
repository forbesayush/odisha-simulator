#!/usr/bin/env bash
set -euo pipefail
dir="$(dirname "$0")"
mkdir -p "$dir/cache"
base="https://raw.githubusercontent.com/Papyszoo/CC0-Public-Domain-Models/77343cac874f06b73d16ad0063339df7c9ca254c/packs"
while read -r sha pack name; do
  file="$dir/cache/$name.glb"
  if [[ ! -s "$file" || "$(git hash-object "$file")" != "$sha" ]]; then
    curl --fail --silent --show-error --location --retry 3 --max-time 20 \
      "$base/kenney-$pack/models/$name/$name.glb" -o "$file"
  fi
  [[ "$(git hash-object "$file")" == "$sha" ]] || { echo "Unexpected GLB for $name" >&2; exit 1; }
  echo "Verified $pack / $name"
done < <(cat "$dir/kenney.lock" "$dir/cars.lock" "$dir/districts.lock")
mkdir -p _game/assets/traffic
while read -r sha pack name; do
  cp "$dir/cache/$name.glb" _game/assets/traffic/
done < "$dir/cars.lock"

mkdir -p _game/assets/districts
while read -r sha pack name; do
  cp "$dir/cache/$name.glb" _game/assets/districts/
done < "$dir/districts.lock"
