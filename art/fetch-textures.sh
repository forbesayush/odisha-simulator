#!/usr/bin/env bash
set -euo pipefail

destination="${1:-_game/assets/surfaces}"
mkdir -p "$destination"
fabric_manifest=$(curl --fail --silent --show-error --location --retry 2 --max-time 20 \
  --user-agent 'Odisha-Survival-build/1.0' 'https://api.polyhaven.com/files/terlenka' || true)
for material in asphalt_02 aerial_grass_rock coast_sand_05 terlenka; do
  for map in diff nor_gl rough; do
    name="${material}_${map}_1k.jpg"
    url="https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${material}/${name}"
    if [[ "$material" == terlenka ]]; then
      url=$(jq -r --arg map "$map" '.[$map]["1k"].jpg.url // .[$map]["1k"].png.url // empty' <<< "$fabric_manifest")
      if [[ -n "$url" ]] && curl --fail --silent --show-error --location --max-time 20 "$url" --output "$destination/$name"; then
        if [[ "$url" != *.png ]]; then continue; fi
        if command -v convert >/dev/null && convert "$destination/$name" -quality 95 "jpg:$destination/$name"; then continue; fi
      fi
      preview="https://cdn.polyhaven.com/asset_img/map_previews/terlenka/$name"
      if curl --fail --silent --show-error --location --max-time 20 "$preview?height=512&quality=95&v=bf99fef5&width=512" --output "$destination/$name"; then continue; fi
      url="$preview?height=50&quality=95&v=bf99fef5&width=50"
    fi
    curl --fail --silent --show-error --location --retry 3 --max-time 30 "$url" --output "$destination/$name"
  done
done
