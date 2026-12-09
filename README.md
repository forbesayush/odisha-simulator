# Odisha · Roads of Home

A 3D browser driving game across a condensed, fictional route inspired by Odisha. Start in Bhubaneswar, visit Pipili, Konark and Puri, then drive to Chilika and a cyclone shelter. Pick any of six stories from the journal or explore in Free Drive.

## Run locally

From the repository root, run `node serve.mjs` with Node.js 20 or later and open `http://127.0.0.1:4173/`. No installation is required. Alternatively, serve the contents of `_game/` from a static web server. The game needs a modern browser with WebGL 2. The engine and game assets are included.

- **Drive** with WASD or the arrow keys. Press **Space** to brake.
- **Interact** with marked objectives or board an Ama Bus at a stop by pressing **E**. Alight at a later stop with **E**. The road trip continues with a replacement touring car at the destination.
- **Change camera** with **C** and recover the car to the road with **R**. The game provides touch controls on mobile.
- Language, position, and completed missions save in the browser. The camera scenes use text dialogue in Odia, Hindi, and English.

## Extend the game

| Module | Contains |
| --- | --- |
| `_game/stories.js` | Localized UI, locations, and story objectives. Objectives are surveyed as fractions of the route. |
| `_game/world.js` | Road spline, terrain, props, landmarks, foliage, and bus stops. |
| `_game/driving.js` | Fixed-step vehicle and bus motion. |
| `_game/actors.js` | Touring car, Ama Bus, pedestrians, and visual animation. |
| `_game/game.js` | Game startup, camera scenes, UI, inputs, audio, and progress. |

The layouts and route are an artistic interpretation. The driving model uses engine torque, gearing, drag, braking, and limited tire grip in a simplified vehicle simulation. The bus livery and local architecture are original interpretations.

## Credits

- Kenney, CC0 1.0. [Car Kit](https://kenney.nl/assets/car-kit) sedan model from [shorepine/kenney](https://github.com/shorepine/kenney) and [Nature Kit](https://kenney.nl/assets/nature-kit) palm and oak models from [syuhei176/ai-game-assets](https://github.com/syuhei176/ai-game-assets).
- [Three.js r170](https://github.com/mrdoob/three.js/tree/r170), MIT. See `_game/vendor/LICENSE`.
- [Instrument Serif](https://github.com/google/fonts/tree/main/ofl/instrumentserif), SIL Open Font License 1.1. See `_game/assets/OFL-InstrumentSerif.txt`.
