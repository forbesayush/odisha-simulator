#!/usr/bin/env bash
set -euo pipefail
mkdir -p art/cache
cd art/cache
fetch() {
  if [[ ! -s "$1" || "$(git hash-object "$1")" != "$2" ]]; then
    curl -fsSL --retry 3 --max-time 45 "$3" -o "$1"
  fi
  [[ "$(git hash-object "$1")" == "$2" ]] || { echo "Unexpected bytes in $1"; exit 1; }
}
mh=https://raw.githubusercontent.com/makehumancommunity/makehuman/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data
cmu=https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/002
fetch hm08.obj d26635e9326e3cca30778fd7b9c00062b03cce09 "$mh/3dobjs/base.obj"
fetch eyes.mhclo fdf7e4089fa66d7dcd6fc277d028884fbce1f410 "$mh/eyes/low-poly/low-poly.mhclo"
fetch female.target f862c96add11c31ab1ca75c69e1c67ae5e0e3d5f "$mh/targets/macrodetails/asian-female-young.target"
fetch male.target 8cd3ef3e9ddb06ee2d166f75f9ac10871251f938 "$mh/targets/macrodetails/asian-male-young.target"
fetch walk.bvh 5c5661c84c581711d3daa69d87c25b6a92ec4342 "$cmu/02_01.bvh"
fetch run.bvh b1827c0d03ebf474e518413aca7af300a3e65625 "$cmu/02_03.bvh"
