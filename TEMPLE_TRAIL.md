# Roads of Home · Temple trail update

[Play on Vercel](https://odisha-survival.vercel.app/) · [Play on GitHub Pages](https://forbesayush.github.io/odisha-simulator/play/)

Choose **Free Roam → Journal → Silk delivery**. Collect silk from Mina at Mukteswar, take it to Hari at Rajarani and deliver it to Jaya at Lingaraj for ₹225. At a stall, stop, switch to walking with **1** or **Travel**, and press **E**. Shop for kakara pitha, coconut water or a wearable marigold garland. The Journal also has shortcuts to each market.

Hold **W + Shift** or **W + Space** to sprint. On touch screens hold ▲ and ■. Use **2** for Scooty, **3** for the motorbike and **4** for the car. **Space** brakes in vehicles. **S** brakes and then reverses. **R** recovers to the road. **C** changes the camera. Movement uses a fixed 90 Hz step.

Three original stylized courtyards and stalls are built by Blender from art/heritage.py. The map compresses distances and rearranges landmarks for play. It is a fictional route. The game uses a Three.js renderer and a Rust survival module. It runs in a browser.

## Fix log

Each row gives a symptom and a check for the changed behavior. These are code-review findings and reproduced cases across the game. The count excludes new temples, traders, items, roads, weather content, shortcuts, acceleration tuning and the delivery quest. Several fixes share underlying causes. The table includes visual checks beyond automated coverage.

| # | Previous symptom | Check after the change |
|---|---|---|
| 1 | Reversing near a stop could blank the world. | Change direction at 0.151 m/s. Camera and position stay finite. |
| 2 | A bad motion sample reached traffic and later frames. | Feed an invalid pose into the motion guard. It restores the last good pose before traffic updates. |
| 3 | Invalid motion could overwrite the last saved position with null values. | The save routine rejects non-finite poses. |
| 4 | A car kept applying engine force after releasing the accelerator. | Release W on level asphalt. Speed immediately starts falling. |
| 5 | Holding forward and reverse together let the vehicle coast. | Press both. Brake pressure should rise. |
| 6 | Coasting backwards showed a forward gear. | Reverse at 2 m/s and release S. R stays visible. |
| 7 | A stationary vehicle could keep rotating after a braking turn. | Stop with the steering held. Yaw stays fixed. |
| 8 | Side slip continued moving stopped vehicles. | Brake out of a slide. Lateral velocity resets at rest. |
| 9 | Scraping a wall charged damage for full travel speed. | Approach nearly parallel to a wall. Damage uses only the blocked motion. |
| 10 | A full collision retained forward speed into a wall. | Hit a solid wall head on. Speed and gear reset. |
| 11 | Wheels advanced despite being blocked. | Compare wheel angle to actual displacement during wall contact. |
| 12 | Trip distance counted motion that a collision prevented. | Hold a vehicle against a wall. The distance stays still. |
| 13 | Bikes used the car's brake-induced pivot. | Brake mid-corner. The two-wheelers use tyre grip and bank without a car pivot. |
| 14 | Motorbikes banked the wrong way when backing. | Reverse with steering. Lean follows lateral acceleration. |
| 15 | Rider and seat separated during lean. | Turn sharply and check the rider follows the rotated seat offset. |
| 16 | Braking left full lateral grip available. | Compare cornering with and without a hard stop on the same surface. |
| 17 | High-speed steering forced excessive slip even on smooth roads. | Check front wheel angle and lateral slip as speed rises. |
| 18 | The cockpit camera lagged behind the driver on fast turns. | Select POV. The camera stays attached through a bend. |
| 19 | Switching travel mode retained a previous free-camera offset. | Pan, change mode and reopen the orbit camera. |
| 20 | A third pointer broke two-finger zoom. | Add a third touch during pinch. Zoom keeps using the original pair. |
| 21 | Losing focus during a drag could leave stale camera pointers. | Change tabs during a drag and return. |
| 22 | Cars could appear inside obstacles when switching from walking. | Try selecting a car where only a walker fits. |
| 23 | Bus boarding was available while the door closed. | Try E in the last 0.7 seconds of dwell. |
| 24 | A running player saw a boarding prompt despite being too fast. | Near the bus, slow to walking interaction speed. |
| 25 | Walking against a wall registered full speed. | Face a wall and hold forward. Speed drops to zero when blocked. |
| 26 | Running in place drained stamina. | Sprint against a solid wall. Stamina recovers while blocked. |
| 27 | Holding both directions with sprint exhausted a stationary character. | Hold W, S and Space. Stamina recovers. |
| 28 | Exhausted sprint toggled rapidly on consecutive frames. | Keep sprint held after exhaustion. Wait for 25 stamina before it resumes. |
| 29 | Short strides made running feet cycle far too quickly. | Compare step cadence at walking and running speeds. |
| 30 | Pedestrians cycled their legs independently of walking distance. | Watch a slower villager approach a turnaround. |
| 31 | Multiple walkers shared the exact same lane in each village. | Watch the three offsets at the craft market. |
| 32 | Villagers snapped through 180 degrees at path ends. | Follow a villager through a reversal. |
| 33 | Rigged pedestrians bobbed twice per animation. | Check the rig handles vertical motion without extra root bounce. |
| 34 | A person on foot cast a motorcycle-sized shadow. | Switch between walking and bike views. |
| 35 | Imported animals glided while the hidden placeholder legs moved. | Check four live joint pivots on each of 12 animals. |
| 36 | Animal legs kept the same cadence through slow and fast turns. | Compare long and short sides of a dog's route. |
| 37 | Animal feet floated above the terrain. | Check foot contact during a neutral pose. |
| 38 | The HUD pointed right for a left turn. | Face a goal to the left and check the direction arrow. |
| 39 | The map line directed players through land between bends. | Follow the highlighted road route between the stalls. Local approach segments still go directly to a goal. |
| 40 | The route distance ignored the bends shown on the map. | Compare the HUD distance with the routed polyline. |
| 41 | The examine prompt appeared when moving too fast. | Drive by a discovery. Stop before examining it. |
| 42 | Race participants got unusable discovery or supply prompts. | Run a beach race and check the HUD near Puri landmarks. |
| 43 | Supply collection allowed shortcuts during a timed race. | Press F on the timed course. |
| 44 | Reloading lost Craft Courier progress. | Collect the scroll, reload and resume from the second stop. |
| 45 | Reloading lost racing gates and elapsed time. | Cross a gate, reload and resume the sprint. |
| 46 | Fast travel to a shop could bypass a timed activity. | Check that shop shortcuts are disabled during both timed modes. |
| 47 | Finale replay could interrupt an active objective. | Check the Journal while tracking a task. |
| 48 | Reloading dried wet roads immediately. | Save after rain. Reload and check residual grip, cloud and mist. |
| 49 | Old lightning could linger when reduced motion was selected during pause. | Disable flashes while the Journal is open. |
| 50 | Street simulation and pedestrians could jump forward after a pause. | Pause at a busy road and resume. |
| 51 | Key repeat restored a held control cleared by a menu. | Hold a key, open and close the menu. A fresh press is required. |
| 52 | Game shortcuts captured Ctrl, Alt and Command combinations. | Check browser shortcuts during play. |
| 53 | A seller's voice continued after leaving the shop. | Close trade during the greeting. |
| 54 | Touch buttons kept focus and blocked later driving keys. | Tap the camera button and press W on a keyboard. |
| 55 | Starting a new activity kept the previous turn signal active. | Start a delivery with a signal on and check the dashboard. |

## Regression testing

Run `node ci/check-roads.mjs` with current Node 22 or 24. It runs a 650-second traffic scenario, a full weather cycle, stall and routing checks, vehicle tests and 21,600 signed low-speed direction changes. The stop tests below begin at 20 m/s, hold the brake and measure straight-line metres in the game.

| Vehicle | Dry | Wet | Sand |
|---|---:|---:|---:|
| Car | 18.17 | 23.68 | 34.75 |
| Scooty | 20.25 | 26.14 | 37.21 |
| Motorbike | 17.42 | 22.61 | 32.89 |

The packaged Chromium workflow checks the exported models, the six chapters, the final lantern, three purchases and the silk reward. It also loads a night motorbike save with invalid coordinates, changes direction, stops and samples the actual WebGL canvas to detect a flat background. Mobile layout checks use emulation.

## Launch copy

**Roads of Home — ride the temple trail**

Start with a packet of silk in Bhubaneswar. Pick up pitha at Mina’s stall, follow the road to Rajarani and find Jaya under the flower canopy at Lingaraj. Then race the Puri sands or take the Ama Bus and watch the monsoon arrive. Play free in your browser in Odia, Hindi or English.

https://odisha-survival.vercel.app/
