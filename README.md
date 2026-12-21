# Odisha · Roads of Home

An offline-capable 3D browser game set in a condensed, fictional version of Odisha. Explore from Bhubaneswar to the Chilika wetlands on foot, by scooter, in a touring car, or as a passenger on the Ama Bus. The world features six replayable stories, five illustrated landmark discoveries, local pedestrians, a day–night cycle and a cyclone shelter mission with rain.

## The Voice at Nuanai

[Play the 2.4 km coastal horror route](https://odisha-survival.vercel.app/?horror=jungle) · [Read the scene and controls](THE-LAST-CONCH.md)

## Monsoon update

Choose **Journal** to change weather, audio preferences, view archived news and visit the new destinations. See the [field recordings, fix log and test coverage](MONSOON.md). The full asset build now also uses FFmpeg and NumPy to prepare the recordings.

## Coastal driving update

[Play on Vercel](https://odisha-survival.vercel.app/) or [open GitHub Pages](https://forbesayush.github.io/odisha-simulator/play/). Progress is stored separately on each site.

- Select **Puri Sand Sprint** at the start. Ride through the orange gates in order. The clock starts when you move. Finishing earns ₹180 and saves your personal best. Press **R** during the sprint to retry, or leave the sprint from the Journal.
- In Free Roam, open the Journal to choose the compact hatchback or SUV and one of six paint colours. Press **4** while stopped to drive, or **2** to ride the 110 cc scooter. The Blender models are original, unbranded designs inspired by Indian vehicles.
- Stop within 18 metres of each of the eight Odia and English tourism boards to collect stamps. The first seven pay ₹25 each and the last pays ₹250. Look for officers near the signalised crossings.
- Choose Classic synthesis for the original Hindi and Odia street calls and chapter greetings. The 36 local speech clips use [eSpeak NG](https://github.com/espeak-ng/espeak-ng). They are synthetic. The build packages Noto Sans Oriya and its font credits in the assets directory.

## Play locally

Use Node.js 20 or later and a browser with WebGL 2. On Windows, extract the whole download and double-click **Play-Odisha.cmd**. Keep the server window open while playing.

On any platform, run `node open-ready.mjs` from the extracted folder. Open [Roads of Home](http://127.0.0.1:4173/) or [Jungle Escape](http://127.0.0.1:4173/?horror=jungle). The launcher uses `play/` in the main branch and `_game/` in the browser release.

| Control | Action |
| --- | --- |
| WASD or arrow keys | Move and steer |
| Space | Brake in a vehicle or run on foot |
| E | Interact with an objective or landmark, board or leave the bus at a stop |
| V or Travel | Cycle between car, scooter, motorbike, and walking while stopped |
| E, Enter, or Space during dialogue | Advance a line or light the lantern when prompted |
| Escape during dialogue | Skip to the next playable moment. Lighting the lantern requires confirmation. |
| C | Cycle chase, instrument view, overhead and free camera |
| Drag, scroll or pinch | Orbit the player and change camera distance |
| I J K L and U O | Move the free camera horizontally and vertically |
| B, Z, X, G | Horn, left indicator, right indicator, high beams |
| P | Save a JPEG of the scene without the interface |
| R | Recover to the road |

Android browsers with a touch screen show on-screen movement, interaction, and camera controls. Use the Journal to start or replay a story or to track a landmark. The selected language (English, Odia, or Hindi), story progress, discoveries, and travel state save in the browser. This is a stylized indie-sized world with compressed geography and simplified handling.

Choose Mousa or Mousi on the opening screen. Press **H** or tap the character name to switch during play. Use **F** or **Gather / Rest** at a supply cache or cyclone shelter. Use **Eat** and **Drink** in the HUD to replenish meters. See the [product requirements](PRD.md).

## Story and replay

Choose **Begin journey** for the opening chapter or use the Journal to replay any chapter. Auto advances dialogue until you pause it or reach the lantern prompt. The game saves the current line in your browser. Choose **Continue journey** on the same site to resume after reloading. Once all six chapters are complete, return to Babu to light the lantern. You can replay the finale from the Journal.

## Check the simulation

Run `node ci/check-roads.mjs` with Node 22.15+ or 24 to check collisions, repair costs, speed recovery, traffic queues and the bus route. The packaged Chromium test in GitHub Actions also checks dialogue, the mobile finale, shopping and the garage.

## Build the Rust engine and Blender art

For the complete package use the [build workflow](.github/workflows/odisha-build.yml). It installs the voice engine and font, runs `python3 art/voices.py`, copies the typeface and its licence, and enables Blender and WebAssembly by default. To rebuild just the models and engine locally, install Rust, Blender, NumPy and the tools used by the asset download scripts. Run the following from the repository root.

```powershell
rustup target add wasm32-unknown-unknown
cargo test --manifest-path engine/Cargo.toml
cargo build --manifest-path engine/Cargo.toml --release --target wasm32-unknown-unknown
Copy-Item engine/target/wasm32-unknown-unknown/release/odisha_survival.wasm _game/survival_core.wasm
bash art/fetch-scenery.sh
bash art/people.sh
blender --background --python art/build_odisha.py -- --output _game/assets/blender
```

Run the local server and use `http://127.0.0.1:4173/?engine=rust&models=blender` to select the compiled engine and generated models. The portable browser build can use the included JavaScript simulation and procedural models. Blender saves the editable project as `_game/assets/blender/odisha-asset-library.blend`.

The packaged Actions build includes rigged Mousa and Mousi characters and tiled 1K PBR maps. Character joints deform a weighted mesh as walking blends into running. The road, shore, and terrain use diffuse, normal, and roughness maps from [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Coast Sand 05](https://polyhaven.com/a/coast_sand_05), and [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock). The maps are provided under [Poly Haven's CC0 asset license](https://polyhaven.com/license).

Free Roam starts on foot with the selected character. Press **H** to switch between Mousa and Mousi. While stopped, press **V** to cycle travel modes, or press **1** for walking, **2** for the Scooty, **3** for the motorbike, and **4** for the car. Craft Courier keeps your best delivery time in the browser. The Blender touring car has a custom body, clearcoat, glazing and rotating wheels. Mousa and Mousi's clothing uses the [Terlenka woven fabric maps](https://polyhaven.com/a/terlenka).

The six numbered stands use route references from the [CRUT Capital Region timetable](https://cms.bhubaneswarone.in/uploadDocuments/content/Ama_Bus_Schedule_w.e.f.19.08.2025.pdf). The signs distinguish the fictional Chilika and cyclone shelter stops from the real services available at their listed transfer locations.

## Market Lane

Open the wallet or Journal and choose Visit to arrive outside a building. Walk through its door with W and press E to speak with the host. Walk back through the doorway to use a vehicle again. Lata sells meals for ₹35 and water for ₹10. Her repeatable delivery to Saroj pays ₹80. Rest at Rina’s until dawn. Complete a new chapter for ₹120 or a Craft Courier run for ₹150. Repair each vehicle at Coast Garage for ₹2 per damage point. Cash, damage and an outstanding lunch delivery stay in the existing browser save.

The main road carries two-way traffic. Watch for pedestrian crossings and signals. Monsoon showers darken the asphalt and extend braking distance. Heavy impacts reduce engine performance. The damage model uses gameplay penalties and visual cues rather than a structural crash simulation.

## Source layout

| File | Responsibility |
| --- | --- |
| `_game/game.js` | Game loop, camera, controls, saves, story and discovery UI |
| `_game/world.js` | Main route, connecting roads, terrain, coast, foliage and baked-in world props |
| `_game/landscape.js` | Dhauli, Raghurajpur, wetland scenery, farms and birds |
| `_game/atmosphere.js` | Time of day, rain, fog and local headlights |
| `_game/driving.js`, `_game/actors.js` | Fixed-step vehicle motion, car, scooter, avatar, bus and pedestrians |
| `_game/stories.js`, `_game/exploration.js` | Localized objectives, landmark data and walking motion |

## Credits

- The faces use the [MakeHuman HM08 mesh and morphs](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data) under CC0. The game rigs, hair treatment, clothing, Market Lane buildings and interior layouts are original.
- The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. CMU takes 02_01 and 02_03 were adapted for in-place movement from [Bruce Hahne’s BVH conversion](https://github.com/una-dinosauria/cmu-mocap/tree/09a07f54f3bbb58797325f009282d0b2048a2871/data/002). See [CMU usage terms](https://mocap.cs.cmu.edu/). The motion data may not be resold separately.
- Road traffic uses the Blender fleet in `art/fleet.py`. The current rideable vehicles and bus are documented in `_game/assets/collection/CREDITS.md`.

The 27 CC0 models from Kenney's [Food](https://kenney.nl/assets/food-kit), [Watercraft](https://kenney.nl/assets/watercraft-kit), [Nature](https://kenney.nl/assets/nature-kit), [Fantasy Town](https://kenney.nl/assets/fantasy-town-kit) and [City Roads](https://kenney.nl/assets/city-kit-roads) packs are fetched at build time from a [pinned mirror](https://github.com/Papyszoo/CC0-Public-Domain-Models/tree/77343cac874f06b73d16ad0063339df7c9ca254c/packs). The build checks Git blob hashes against `art/kenney.lock` and groups the meshes into an editable Blender collection. Use Bash, Git and curl for the download step. Browsers load the exported collection from the game host. The stepped hall and two appliqué canopy designs in `art/sun_hall.py` are original artistic interpretations.

- Procedural scenery, surfaces, scooter, avatar, bus and effects are original game assets. Landmarks are artistic interpretations inspired by [Odisha Tourism](https://odishatourism.gov.in/en/east-odisha).
- Kenney, CC0 1.0. [Nature Kit](https://kenney.nl/assets/nature-kit) palm and oak models from [syuhei176/ai-game-assets](https://github.com/syuhei176/ai-game-assets).
- [Three.js r170](https://github.com/mrdoob/three.js/tree/r170), MIT. See `_game/vendor/LICENSE`.
- [Instrument Serif](https://github.com/google/fonts/tree/main/ofl/instrumentserif), SIL Open Font License 1.1. See `_game/assets/OFL-InstrumentSerif.txt`.

