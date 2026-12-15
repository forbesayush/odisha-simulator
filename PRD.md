# Odisha · Roads of Home

## Product

A single-player 3D browser adventure set across a condensed Odisha. Explore on foot or travel by Scooty, car or Ama Bus. Follow six localized stories and keep food, water and stamina stocked between towns and the coast.

## Playable characters

| Character | Appearance | Controls and progression |
| --- | --- | --- |
| Mousa | Male traveler with a turmeric-colored shirt | Walk, run, drive, ride, gather supplies, and complete stories |
| Mousi | Female traveler with a berry-colored shirt, scarf and braid | Same controls, access and movement limits as Mousa |

Choose a character on the opening screen or switch during play with **H** or the character button. Switching preserves location, current transport, inventory and story progress. The active character persists on reload.

## World and survival

| System | Launch requirement |
| --- | --- |
| Navigation | Text reads naturally from either side of a road or vehicle sign. Landmark locations and existing story routes remain usable. |
| People | Pedestrians walk near markets, craft lanes, and landmark approaches. |
| Wildlife | Cows graze near fields, deer roam inland, dogs walk through the craft lane, and birds fly over the wetlands. |
| Scooty | A driveable step-through scooter has independent acceleration and steering, plus a helmeted rider for each character. |
| Supplies | Collect water and food at map markers. Drink and eat from the HUD. The cyclone shelter provides rest and water. |
| Stamina | Running drains stamina. Slowing down restores it. Food and water decline over time. Movement and storms increase water consumption. |
| Recovery | On reaching zero food or water, return safely to the shelter while retaining story and discovery progress. |
| Accessibility | English, Hindi and Odia UI and story dialogue. Keyboard and touch controls. Visible meters and availability feedback. |

## Technical approach

- The browser renders in Three.js. Rust computes survival meter changes and compiles to WebAssembly; the included JavaScript implementation supports the same rules in offline builds.
- Blender is the art-authoring tool. The headless generator creates an editable scene and GLBs for both characters, the Scooty, animals and a wayfinding sign. The generated meshes have no external asset dependencies. Three.js keeps procedural models available when GLBs are missing.
- Local saves extend the existing save format with the active character, supplies, stamina and cache cooldowns. Success criteria include loading a save from an older build.

## Release checks

1. Walk and ride a Scooty with Mousa, switch to Mousi, and repeat without changing position.
2. Check every road and bus sign from both directions and confirm its text reads normally.
3. Confirm people and animals appear in their designated areas and the Scooty is controllable on desktop and touch.
4. Run down stamina, consume food and water, gather at a supply point, and recover at the shelter. Reload to confirm persistence.
5. Run Rust unit tests and verify the browser activates the compiled module. Open the Blender scene and verify the generated GLBs load and align with the in-game models.
