#!/usr/bin/env bash
set -euo pipefail

destination="${1:-_game/assets/surfaces}"
mkdir -p "$destination"
for material in asphalt_02 aerial_grass_rock coast_sand_05 terlenka; do
  for map in diff nor_gl rough; do
    name="${material}_${map}_1k.jpg"
    url="https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${material}/${name}"
    if [[ "$material" == terlenka ]]; then
      url=$(curl --fail --silent --show-error --retry 3 --max-time 30 \
        --user-agent 'Odisha-Survival-build/1.0' "https://api.polyhaven.com/files/$material" \
        | jq -er --arg map "$map" '.[$map]["1k"].jpg.url')
    fi
    curl --fail --silent --show-error --location --retry 3 --max-time 30 "$url" --output "$destination/$name"
  done
done
