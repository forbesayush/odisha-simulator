#!/usr/bin/env bash
set -euo pipefail

destination="${1:-_game/assets/surfaces}"
mkdir -p "$destination"
for material in asphalt_02 aerial_grass_rock coast_sand_05; do
  for map in diff nor_gl rough; do
    name="${material}_${map}_1k.jpg"
    curl --fail --silent --show-error --location --retry 3 --max-time 30 \
      "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${material}/${name}" \
      --output "$destination/$name"
  done
done
