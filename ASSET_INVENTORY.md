# Odisha Simulator — Realistic 3D Asset Inventory & Upload Checklist

Last updated: 2026-12-27 · Branch: `odisha-survival`

## Licensing Policy
- **Accepted for public repo & browser distribution:** `CC0 1.0` (Public Domain) and `CC BY 4.0` (with attribution in `_game/assets/collection/CREDITS.md` and `credits.json`).
- **Needs manual review / private local loading only:** `Sketchfab Standard` (non-redistributable publicly), `CC BY-NC` / `CC BY-NC-SA` / `CC BY-NC-ND` (non-commercial / share-alike / no-derivatives restrictions).
- **Never used:** Ripped assets, paid assets without approval, CAPTCHA/login-bypassed downloads.

---

## 1. Existing Realistic Assets Already Integrated in Game

| Original / Slot | Current Asset | Source | License | Status |
|---|---|---|---|---|
| Thar Roxx SUV | `assets/collection/thar.glb` (`Mahindra - Thar Roxx` by `ansari_studios`) | Sketchfab | CC BY 4.0 | Integrated & live (animated axles) |
| Hindustan Ambassador | `assets/odisha/ambassador.glb` by `rSquare` | Sketchfab | CC BY 4.0 | Integrated & live (animated axles) |
| OLA Electric Scooty | `assets/collection/ola.glb` by `nijjar creative` | Sketchfab | CC BY 4.0 | Integrated & live (animated axles) |
| Urban Motor Scooter | `assets/collection/urban.glb` | Innerscene | CC0 1.0 | Integrated & live |
| Motorcycle fallback | `assets/collection/road-bike.glb` | Innerscene | CC0 1.0 | Fallback only |
| Playable cars | Wagon R, Creta, McLaren P1, City Taxi, Scorpio Patrol, minivan, Hilux | [Fleet credits](_game/assets/fleet/CREDITS.md) | CC BY 4.0 | Integrated |
| Motorcycles | Royal Enfield Bullet, Bajaj Pulsar | [Fleet credits](_game/assets/fleet/CREDITS.md) | CC BY 4.0 | Integrated |
| Traffic and parked models | Auto-rickshaw, Nano, BMW M3 and reused passenger cars | [Fleet credits](_game/assets/fleet/CREDITS.md) | CC BY 4.0 | Integrated |
| Ama City Bus | `assets/collection/city-bus.glb` | Innerscene | CC0 1.0 | Integrated & live |
| Indian Ricksha | `assets/odisha/ricksha.glb` by `anandmohan662` | Sketchfab | CC BY 4.0 | Integrated & live |
| Indian Man / Traffic Officer | `assets/collection/traffic-officer.glb` by `Pixel_Monster` | Sketchfab | CC BY 4.0 | Integrated & live |
| Indian Woman (Saree) | `assets/blender/mousi.glb` by `abhiaimer` | Sketchfab | CC BY 4.0 | Integrated & live |
| Indian Houses & Shops | `villa`, `courtyard`, `hut`, `heritage`, `terrace`, `construction`, `bhelpuri` | Sketchfab | CC BY 4.0 | Integrated & live |
| Temple Props (Conch) | `brass_diya_lantern.glb`, `brass_pot_01.glb`, `dry_branches_medium_01.glb` | Poly Haven | CC0 1.0 | Integrated & live |
| PBR Surfaces | `asphalt_02`, `terlenka`, sand, rock/grass | Poly Haven | CC0 1.0 | Integrated & live |

---

## 2. Newly Auto-Bundled Photogrammetry CC0 Props (Realistic Upgrades)

Bundled automatically via `art/realism_sources.py` (pinned SHA-256, 1K PBR embedded GLB, zero runtime third-party requests):

| Replaces (Stylized/Low-Poly) | New Realistic Asset | Source | License | Approx 1K Size | Status |
|---|---|---|---|---|---|
| `detail_light_single.glb` | `street_lamp_01.glb` | Poly Haven | CC0 1.0 | 2.36 MB | Pinned & integrated (SHA-256 verified) |
| `detail_bench.glb` / `bench.glb` | `painted_wooden_bench.glb` | Poly Haven | CC0 1.0 | 1.90 MB | Pinned & integrated (SHA-256 verified) |
| Box food-stall counters | `CoffeeCart_01.glb` | Poly Haven | CC0 1.0 | 1.75 MB | Pinned & integrated (SHA-256 verified) |
| Plastic stools at food stalls | `outdoor_table_chair_set_01.glb` | Poly Haven | CC0 1.0 | 1.18 MB | Pinned & integrated (SHA-256 verified) |

---

## 3. Manual Upload List (Verified Links — Download in Browser & Upload Here)

Automated downloads were **not** performed on the models below because:
- **Innerscene** returned an explicit anti-bulk-download notice slab (`BULK DOWNLOADS ARE NOT ALLOWED`) to scripted requests.
- **Sketchfab** requires a signed-in browser session to download GLBs / source archives.

Please download the items you want and upload `.glb`, `.gltf`, `.fbx`, `.blend`, `.obj`+`.mtl`, `.dae`, or `.zip` here so I can decimate, split wheels/pivots, apply PBR textures, bake LODs, and integrate them in Blender/Three.js:

### A. Ready for Public Repo & Commercial Distribution (CC0 / CC BY)

1. **Family SUV, white, with interior**
   - **Link:** https://www.innerscene.com/tools/library/3d-parts/family-suv-white-with-interior-53c8af1b
   - **License:** CC0 1.0 (Public Domain) — safe for public repo & browser distribution
   - **Recommended format:** GLB (`car_suv.glb`)
   - **Replaces:** Stylized `coastal-suv` (`suv.glb`, Kenney/Quaternius low-poly)

2. **Four-door saloon car, silver, with interior**
   - **Link:** https://www.innerscene.com/tools/library/3d-parts/four-door-saloon-car-silver-with-interior-0ee4e4ad
   - **License:** CC0 1.0 (Public Domain) — safe for public repo & browser distribution
   - **Recommended format:** GLB (`car_saloon.glb`)
   - **Replaces:** Stylized `odisha-taxi` (`taxi.glb`) / `touring-car` sedan

3. **Indian Bus** (by Parth)
   - **Link:** https://sketchfab.com/3d-models/indian-bus-67b7998f0f3341a8a96655f96adc1a77
   - **Preview:** https://media.sketchfab.com/models/67b7998f0f3341a8a96655f96adc1a77/thumbnails/471e37a9f6b145ab8caedd6b7d41cf49/56e20ced8646494d89ccc39f8b985a90.jpeg
   - **License:** CC Attribution (`CC BY`) — safe with attribution
   - **Faces / Verts:** 50,337 / 34,773 (good base; will optimize to ~20k triangles for mobile)
   - **Recommended format:** GLB or glTF
   - **Replaces / Adds:** Alternate regional Odisha bus alongside Ama Bus

4. **Autorikshaw - Indian Tuk Tuk** (by bhagathartworks)
   - **Link:** https://sketchfab.com/3d-models/autorikshaw-indian-tuk-tuk-5775d012693741008acff9dad410e92d
   - **Preview:** https://media.sketchfab.com/models/5775d012693741008acff9dad410e92d/thumbnails/05e6fc25359447379beba6f2ec50cdcf/d496ed4a038c4e05ac2a8ba67a14b8a4.jpeg
   - **License:** CC Attribution (`CC BY`) — safe with attribution
   - **Faces / Verts:** 8,128 / 3,944 (ideal game-ready polycount!)
   - **Recommended format:** GLB or glTF
   - **Replaces / Upgrades:** Street auto-rickshaw / playable 3-wheeler

5. **Royal enfield classic 350** (by Mansoor)
   - **Link:** https://sketchfab.com/3d-models/royal-enfield-classic-350-f6495bfbffe443e89c499a2ba8766c88
   - **Preview:** https://media.sketchfab.com/models/f6495bfbffe443e89c499a2ba8766c88/thumbnails/e9b41ece9d044303b4f6f3a9f44dd5ba/4d8d1dcbc5d84e1ca86f5b8f2dd0c723.jpeg
   - **License:** CC Attribution (`CC BY`) — safe with attribution
   - **Faces / Verts:** 733,098 / 381,910 (**high-poly!** Needs Blender decimation to ~15–25k faces + wheel split before browser export)
   - **Recommended format:** GLB or FBX/Blend
   - **Replaces / Upgrades:** `road-bike` / Classic cruiser motorcycle slot

### B. License-Restricted — Personal Local Loading Only (Do NOT Commit to Public Repo)

6. **Vespa Scooter** (by Marina Belov)
   - **Link:** https://sketchfab.com/3d-models/vespa-scooter-a62c457490ca4f0fb29c4f15ac53fa36
   - **Preview:** https://media.sketchfab.com/models/a62c457490ca4f0fb29c4f15ac53fa36/thumbnails/4608e667e1774fdcb5f7e33539e156f4/3fe8ad05395249759f18a238a7622945.jpeg
   - **License:** **Sketchfab Free Standard** (cannot redistribute source file in public repo — can only load privately via Garage → Personal models or host separately under accepted license)
   - **Faces / Verts:** 188,463 / 97,448 (needs decimation)
   - **Recommended format:** GLB or FBX
   - **Replaces:** Stylized `urban` scooter (optional personal upgrade)

7. **2022 Suzuki Swift 1.2 GLX** (by Ddiaz Design)
   - **Link:** https://sketchfab.com/3d-models/2022-suzuki-swift-12-glx-f6c3e0570046406483f1be8ccf3d28b5
   - **Preview:** https://media.sketchfab.com/models/f6c3e0570046406483f1be8ccf3d28b5/thumbnails/a17e854f95864e709c8fac6917e34b4f/d3eecba917b8401aa86001149df81835.jpeg
   - **License:** **CC BY-NC-SA 4.0** (Non-Commercial + Share-Alike — verify before publishing in a monetized or public repo)
   - **Faces / Verts:** 852,163 / 463,330 (**very high-poly!** Needs heavy Blender decimation to ~25–35k faces)
   - **Recommended format:** GLB / Blend / FBX
   - **Replaces:** `touring-car` city hatchback

---

## 4. Stylized Assets Still Targeted for Realistic Replacement

| Current Stylized Asset | Target Realistic Equivalent | Best Next Sources |
|---|---|---|
| `bicycle.glb` (Quaternius) | Realistic Indian roadster bicycle (Hero/Atlas style) | Sketchfab CC BY |
| `female_walking/standing.glb`, `male_walking/standing/sitting.glb` | Realistic Indian pedestrians (Mixamo/MakeHuman/MB-Lab) | Mixamo / MakeHuman / Sketchfab CC BY |
| `building1_large.glb`, `building2_large.glb`, `building3_big.glb`, `house1/2.glb` | Bhubaneswar residential & Puri market facades | Sketchfab CC BY / Poly Haven textures |
