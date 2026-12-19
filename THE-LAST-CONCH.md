# The Last Conch

An optional ghost story for [Odisha · Roads of Home](https://odisha-survival.vercel.app/). Choose **The Last Conch** on the title screen or in **Journal → Trips**. Pick Story for a first look, Chase for the full pursuit, or unlock Midnight by finishing once. The street, architecture and events are imagined. The temple approach is a place of refuge. The shadow belongs to the fictional story.

## How to play

Move with WASD or the arrows, then press E when a prompt appears. On a phone, drag the left stick and tap Use. Press C to change view and M to toggle the map. Movement stays relative to the street, so W always moves toward the temple. On the radio, use the minus and plus buttons or left and right arrows, then tap the centre or press E. For the bells, use the three screen buttons or number keys. Esc returns from a puzzle and pauses during play.

| Action | Key | When to use it |
| --- | --- | --- |
| Sprint | Shift or Space | Escape at the cost of breath |
| Sneak | Z | Make less noise |
| Lantern | F | Switch off to charge and reduce visibility |
| Repel | Q | Spend 32% charge for four seconds of relief |
| Distract | G | Draw the shadow away for five seconds |
| Replay | R | Hear the most recent voice line |
| Pause | P or Esc | Review letters, adjust settings or return to the game |

## 60 additions in the chapter

### Story and location

1. Visit a separate night market inspired by Puri.
2. Watch the opening camera move from the temple skyline to the bus lane.
3. Encounter a silhouette crossing the street behind your character.
4. Explore a street of shuttered shops and navigate around produce carts.
5. Tune a working radio dial to a marked frequency.
6. See the street power dip as the shadow appears after tuning in Chase or Midnight.
7. Choose the order in which to light the two lamps.
8. Hear different story clues at the east and west lamps.
9. Restore light to the street as each lamp comes on.
10. Repeat a sequence on three pitched bells to open the final stretch.
11. Find a stranded companion before heading to safety.
12. Escort the other playable character to the temple.
13. Cross the boundary where the shadow must retreat.
14. Hear the conch call on reaching the protected approach.
15. Watch the light change to sunrise at the end of the chapter.
16. Get a different closing scene and dialogue depending on the rescue.

### Survival and stealth

17. Explore without capture in Story mode.
18. Face an active pursuer in Chase mode.
19. Unlock a faster pursuit in Midnight mode.
20. Sneak to reduce detection range.
21. Use sprint bursts while managing exhaustion.
22. Control the lantern to trade vision for concealment.
23. Recharge the lantern while it is switched off.
24. Collect battery packs that also restore breath and calm fear.
25. Spend stored light on a defensive pulse.
26. Throw a sound distraction to the opposite side of the lane.
27. Track the distraction cooldown.
28. Hide in teal booths to escape pursuit.
29. Recover inside pools of light at lit lamps.
30. Manage a fear meter that builds during close encounters.
31. Listen for an accelerating heartbeat as the shadow approaches.
32. Hear footfalls change with movement speed and noise.
33. Survive a faster final chase after solving the bells.
34. Recover from capture at the most recent story checkpoint.

### Navigation and accessibility

35. Follow a moving gold ring at the nearest active objective.
36. Read direction and distance to the next goal.
37. Track the shadow, shelters, supplies and objectives on a live map.
38. Hide the map for an unobstructed view.
39. Disable route hints for exploration.
40. Request a temporary hint with Use when away from an interaction.
41. Check behind you with a rear camera.
42. Switch to an overhead camera to plan a route around obstacles.
43. Steer with a variable-speed touch joystick.
44. Hold touch sprint or sneak while steering with another finger.
45. Enable brighter street lighting.
46. Reduce scares by suppressing the opening reveal, blackout and danger vignette.
47. Enlarge dialogue captions.
48. Hear ten new story beats in English, Hindi or Odia using synthesized narration.
49. Replay the latest spoken clue.
50. Pause automatically when the tab loses focus during movement.

### Progress and replay

51. Find three letters that reveal the backstory and puzzle clues.
52. Reread collected letters from the pause screen.
53. Track elapsed play time without counting paused time.
54. Save a separate best time for each difficulty.
55. Earn seven persistent achievements, including a no-capture run and a sub-80-second finish.
56. Resume after reloading the browser from the last saved checkpoint.
57. Restart with confirmation before replacing chapter progress.
58. Return to the previous day route without overwriting the active mission.
59. Earn ₹350 on first completion and ₹100 for the first successful rescue, subject to the wallet cap.
60. Count the new chapter toward the ten-story Journal total.

## In-game preview

<details>
<summary>Show the radio encounter in Chase mode</summary>

![A shadow appears in the night market as the street lights dim. The temple remains lit in the distance.](docs/conch-night-market.jpg)

Captured in Chrome with touch emulation. The player uses the [licensed character model](_game/assets/collection/CREDITS.md) from the base game.

</details>

## Checks

Run `node ci/check-conch.mjs` for the chapter rules. The packaged Chromium test in `ci/verify-packaged-game.mjs` also checks the voice assets, launches the night chapter and verifies return to the previous mission. The build creates the voice clips with eSpeak NG. The chapter uses the existing licensed playable figures and an original Three.js scene.
