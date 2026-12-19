# Roads of Home · Story audio and riding update

Choose **Begin journey** or pick a chapter from **Journal → Trips**. The first story starts the audio engine from your gesture. If your save had sound turned off, choose **Enable voice** in the scene. **Replay line** or **R** plays the current line again. The packaged speech uses eSpeak NG. Device voices depend on the browser and installed languages.

Press **2** for a scooty or **3** for the motorbike while stopped outdoors. Ride with **W A S D**. Hold **Shift** for gentle acceleration. **Space** brakes. Pressing **S** while going forward brakes and holds the stop. Release **S** and press again to reverse. Open **Drive** on touch screens or **Journal → Garage** for tuning.

## New features and controls

| Area | What changed |
| --- | --- |
| Dialogue | 1. Replay a line. 2. Go back from a reply to the opening with Back or ←. 3. Change language mid-scene. 4. Adjust speech speed to 0.8×, 1× or 1.2×. 5. Enlarge captions with Aa and add a darker backing. |
| Audio | 6. See loading, playing, mute and retry status. 7. Restore voice and zeroed dialogue or master levels with one tap. 8. Preview dialogue in Audio. 9. Preload the next line. 10. Fall back between device and packaged speech where available. |
| Ride setup | 11. Choose City, Touring or Sport. 12. Adjust steering response from 55 to 150 percent. 13. Set a 30, 50, 80 or 100 km/h limiter. 14. Toggle wet steering assist. 15. Feather the throttle with Shift. 16. Set cruise from 15 km/h with Y. 17. Reset handling independently of trip records. |
| Lighting and cameras | 18. Switch on hazards with N. 19. Set signals to cancel automatically. 20. Enable rain headlights. 21. Look behind with [. 22. Watch the wheels with ]. 23. Pick Close, Normal or Wide chase distance. Press the same special view key again to return to chase. |
| Road display | 24. Open the touch Drive menu. 25. Read lean angle. 26. See road, wet, sand or dirt conditions. 27. See active signals, high beam, cruise and limit. 28. Hide lean and surface telemetry. |
| Trip computer | 29. Track distance. 30. Record top speed. 31. Read average speed while moving. 32. See moving time. 33. Reset the trip separately from handling. |
| Vehicle motion | 34. The electric scooty uses a single ratio and Urban uses a continuously variable ratio. 35. The rider and chassis pitch under acceleration and braking. 36. Moving rim accents and tread bands make rotation visible on dark tyres. |

Cruise and speed limits are disabled in the timed sand sprint. The motorcycle and car retain stepped gears. These are gameplay approximations.

## Fixes and regression coverage

The 45 cases below include fixes and preventive checks. They have not all been reproduced as independent bugs in the previous release.

| Cases | Symptoms addressed or guarded against |
| --- | --- |
| 01–05 | A fresh story could begin silently. Missing speech synthesis could drop a line. A device voice could fail before starting. A stalled voice could block the scene. A device voice could report an end without a start. |
| 06–10 | A missing WAV could fail silently. A bad decode could end without a retry prompt. Empty audio could appear to succeed. A slow request could wait indefinitely. A blocked context could look like active playback. |
| 11–15 | Auto mode could advance while a clip loaded. Long lines could be interrupted at 18 seconds. Cancelled speech callbacks could affect the next line. A hidden tab could lose the current line. Ambient speech could interrupt story audio. |
| 16–20 | Music masked the beginning of lines. Packaged dialogue volume was low. Silent saved settings had no in-scene recovery. A zeroed dialogue slider could leave sound on with no speech. Preview speech could continue after closing the journal. |
| 21–25 | Holding S while slowing could send a vehicle backwards. Conflicting pedals could select reverse as one was released. Electric scooters shifted like cars. Petrol scooters used fixed gears. Scooter dashboards displayed numbered gears. |
| 26–30 | Scaling a wrapped angle made rotation jump. Tyres of different radii shared rotation. Inside and outside tyres rolled the same distance. Front tyres followed the shorter rear arc. Both front car wheels steered at an identical angle. |
| 31–35 | Bus wheels faced straight through bends. Imported bus roll used a fixed radius. Sideways sliding counted as forward tyre travel. A fully blocked turn could rotate the vehicle. Collision stops retained acceleration or slip. |
| 36–40 | Long updates could skip contacts. Invalid time steps could corrupt motion. Out-of-range gears could produce invalid RPM. Corrupt drivetrain values could reach the renderer. Invalid wheel travel could reach the save path. |
| 41–45 | Touch capture could survive tab changes. Cruise could resume after interruptions. Portrait wheel view clipped the front tyre. Landscape Drive controls covered food buttons. Scene dropdown focus could swallow keyboard actions. |

## Measurements

Speeds below are in km/h on an unobstructed dry road at 90 physics updates per second. S was held for five seconds after three seconds of acceleration. A separate run measured speed after 30 seconds of full throttle. Negative speed means reverse.

| Vehicle | Previous S hold | New S hold | Previous 30 s speed | New 30 s speed |
| --- | ---: | ---: | ---: | ---: |
| OLA | −10.8 | 0 | 104.4 | 111.6 |
| Urban | −10.8 | 0 | 104.4 | 100.8 |
| Motorcycle | −10.8 | 0 | 145.3 | 146.1 |
| Car | −25.2 | 0 | 201.6 | 201.6 |

## Verification

[Packaged Chromium run](https://github.com/forbesayush/odisha-simulator/actions/runs/50480712648) checked 102 story WAVs for signal, measured the fresh-start dialogue channel, switched languages and tested all chapters, saved progress, the finale and vehicle controls. See [vehicle physics](ci/check-rides.mjs), [road checks](ci/check-roads.mjs) and [browser tests](ci/verify-packaged-game.mjs). Simulated phone viewports cannot confirm speaker volume, pronunciation or performance on a particular phone.
