# Odisha monsoon update

Open the Journal to pick weather or disable lightning. Dynamic mode changes between sunshine, mist, monsoon rain and thunderstorms. The cyclone story has its own storm. In Free Roam, the Journal can take you to the paddy fields, Puri's fishing boats or the roadside beside the Ama Bus. Board on foot when it stops.

Turn on Sound for the field recordings. Device voices use local Hindi or Odia speech when installed. If neither is available, the game keeps the dialogue text and environmental audio. Classic synthesis restores the older eSpeak clips. Ambience only turns off dialogue voices.

The Odisha news archive opens one visible player on request. Press Play to hear the report. [News18 Odia](https://www.youtube.com/watch?v=_rAUfD7LZS0) and [DD News](https://www.youtube.com/watch?v=o7SRVlmuujA) are archived reports hosted on YouTube. They are independent of the game's simulated weather. Playback requires internet and depends on channel availability. Use the title link to open a report on YouTube. Closing the player stops the stream.

## Fix log

The original bug report gave a count without descriptions. These are the cases identified in this review.

| Case | Change | Check |
|---|---|---|
| 01 | Enabling sound no longer announces the market everywhere. | Enable it on the beach. |
| 02 | Street calls use location changes instead of repeating every 14 seconds. | Remain at one stall for a minute. |
| 03 | The cloth seller's area ends before the temple district. | Approach Konark from Pipili. |
| 04 | The sound switch mutes ongoing effects and recordings. | Mute during thunder. |
| 05 | Hidden tabs silence the environmental mix and cancel speech and queued thunder. | Switch tabs during a storm. |
| 06 | Streaks and splashes stop inside buildings. | Walk into Lata's during rain. |
| 07 | Indoor survival calculations omit outdoor rain exposure. | Compare sheltered and outdoor play. |
| 08 | Grip now follows residual road wetness. | Change a storm to clear skies. |
| 09 | An automatic sprint start clears lingering storm and wetness. | Start the race after a rainy save in dynamic weather. |
| 10 | Sand spray switches direction in reverse. | Back up on the beach. |
| 11 | Standing still no longer leaves tracks from the previous location. | Visit the boats and remain still. |
| 12 | Lifeguard tower supports have collision bounds. | Approach a post. |
| 13 | The bus eases into and out of stops. | Watch its lateral movement before and after a stop. |
| 14 | The door starts closing before departure. | Observe the last second at a stand. |
| 15 | Bus bodywork stays out of passenger POV. | Board and press C. |
| 16 | The bus shadow disappears with the vehicle during cutscenes. | Trigger a scene near the bus. |
| 17 | Boarding requires walking. | Check the prompt on foot and in a car. |
| 18 | Leaving the bus places the character farther from the body and resets the view. | Exit at the next stand. |
| 19 | Recovery looks for clear lanes and clears held controls. | Recover near stopped traffic. |
| 20 | Finished courier runs now release the objective and allow stamps. | Finish a delivery and visit a new sign. |
| 21 | Tracking a discovery clears the prior courier destination. | Change objective in the Journal. |
| 22 | The beach sprint suppresses the finale prompt. | Race between chapter six and the lantern scene. |
| 23 | Closing the wallet releases keyboard focus. | Open the wallet, close and press W. |
| 24 | Vehicle movement no longer counts as exertion on foot. | Watch stamina while driving. |
| 25 | Cloud cover and daylight affect grass brightness. | Compare noon with dusk and storms. |

## Test coverage

Run `node ci/check-roads.mjs` to exercise vehicle dynamics, collisions, traffic, stops, weather transitions, indoor and reduced-motion lightning, pause and residual wetness. Packaged Chromium tests cover model loading, decoding field audio, scheduling thunder, touch layouts, story saves, beach race, outings and player controls. The table includes manual visual and listening checks beyond automated coverage. The tests do not play an external YouTube stream.

## Field recording credits

Public-domain recordings from PDSounds via Wikimedia Commons. The build checks their hashes, downmixes and trims them, and crossfades the loops.

- [Rain (1)](https://commons.wikimedia.org/wiki/File:Rain_%281%29.ogg) by ezwa
- [Storm thunderbolts](https://commons.wikimedia.org/wiki/File:Storm_thunderbolts.ogg) by stephan
- [On a pebble beach](https://commons.wikimedia.org/wiki/File:On_a_pebble_beach.ogg) by earthcalling
- [Shopping mall less crowded](https://commons.wikimedia.org/wiki/File:Shopping_mall_less_crowded.ogg) by natalie
