# Garage selection, crossings and impact feedback

[Play locally](http://127.0.0.1:5273/) · [Garage](evidence-tour/garage.jpg) · [Crossings](evidence-tour/passages.jpg) · [Repair indicator](evidence-tour/tyres.jpg)

## Driving

Choose Start Tour in Valdora. Click the side arrows, press left or right, or swipe the vehicle name. Drag the body to orbit. The garage keeps both models available after first selection and releases the unused model at ignition. Press **E** or select **Start engine**. The selected rig supplies the body, wheels and lamps in the original scene. Its ID travels with the driver between chapters.

The new chase and wide shots frame the [Valdora bridge](evidence-tour/bridge.jpg), lakeside town, [Celestial orrery](evidence-tour/orrery.jpg), domes, paper city, [clock tower](evidence-tour/clock.jpg), pharaoh court, [desert arches](evidence-tour/arches.jpg) and [Sphinx](evidence-tour/sphinx.jpg). The view eases in and out by distance. Side look, rear view, other camera modes and reduced motion suppress the new moves. The existing dragon, black hole and Living Wilds sequences remain separate. Glitched Reality has no new cinematic camera windows.

The Bifrost uses [animated spectral rays and branching arcs](evidence-tour/prism.jpg). Two samples at 3,867 m showed the light changing with the car held at the same station. Its centre opens onto the real receiving road. Reduced motion holds the shader phase. The paper tunnel has a continuous sequence of ribbed stone bays, bronze trim, lapis panels and diminishing pools of light. [The adjacent Obsidian views](evidence-tour/vault.jpg) show the last paper bay and the first desert bay. This still hands off between two renderers and two Jolt sessions at 3,840 m and 13 m. The camera, lateral offset, speed, orientation and steering angle are matched without a screen fade. The Sphinx uses one continuous physics session.

## Damage

A hard rail strike opens a small panel by the speedometer. It marks each affected corner, shows the most recent corner's accumulated damage and identifies any flats. **Repair** clears all four corners immediately. The 15-second timer uses driving time, stops on pause and resets on another damaging hit. The car retains damage across a chapter change. Restarting a chapter starts fresh.

The guard cushions a collision before the outside wheel can flip the chassis. The damage observer accumulates the normal speed removed over that contact and checks remaining clearance, approach speed, contact, side and relative yaw. A sustained scrape latches once. A severe hit can burst a casing immediately. Moderate damage can develop into a flat over distance on the ground. A puncture changes the wheel profile, plays one pop and escaping air, then a loop at one beat per 2.13 m. A stopped or airborne wheel silences the rolling sound. The volume follows master, effects and mute. The model leaves Jolt forces, tyre grip, steering, route geometry and source meshes unchanged. Body damage is an indicator, with no mesh crushing or separate damage model for scenery outside the rail envelope.

### Source and audio

[Strada](https://github.com/Leonxlnx/Strada/tree/49c6e860c5370dbeac152e8b1a59f57cb88c219a) by Leonxlnx and contributors, MIT. See [the full notice](STRADA-MIT.txt). The contact severity and crush response in `damage.ts` adapt `src/damage-core.js` contactFrame with the no-impulse multiplier. The .902 rupture threshold and strain-distance fatigue term come from `src/casing.js`. Contact aggregation, thresholds for this guard, simplified per-corner state, UI, repair timing and rig changes are specific to this Tour. `tyre-sound.ts` synthesizes both clips locally using deterministic noise and damped oscillation. No recordings were imported.

## Measurements

Windows laptop with i7-1255U, 16 GB RAM and Intel Iris Xe via ANGLE D3D11. Headless Chrome 159.0.8154.108 on the local packed server. Porsche, Chase, steering assist and full throttle. The [native sector checks](evidence-tour/times.json) advance quickly to each section, then use real browser frame intervals. Each isolated sample excludes boot, successor loading and the handoff itself. These are short samples, not estimates for a full session.

| Section | Native canvas | Frames | FPS | Median ms | p95 ms | Max ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Celestial 650–925 m | 1280×720 | 464 | 53.75 | 16.7 | 33.3 | 49.7 |
| Celestial 650–925 m | 1920×1080 | 325 | 37.72 | 33.0 | 33.6 | 50.3 |
| Paper vault 3650–3835 m | 1280×720 | 230 | 60.00 | 16.7 | 16.8 | 16.9 |
| Paper vault 3650–3835 m | 1920×1080 | 230 | 60.00 | 16.7 | 16.8 | 17.2 |
| Desert exit 17–166 m | 1280×720 | 180 | 56.55 | 16.7 | 33.2 | 33.5 |
| Desert exit 17–166 m | 1920×1080 | 104 | 32.67 | 33.3 | 33.8 | 50.3 |

Keep Auto for this GPU. The default resolution budget can reduce the internal render size. Native 1080p still falls short of 60 FPS in the orrery and desert.

### Handoffs

The host starts loading earlier, yields between hidden texture uploads and shader batches, and requests a fresh desert draw on the final approach. If a successor is late, the outgoing portal stays visible and animated where supported. The driver cannot advance into an unready chapter.

The [normal-speed circuit](evidence-tour/road.json) used a 1280×720 viewport on Auto, muted, with a direct driving start. It completed all six worlds in about 524 s without browser errors. This run preceded the last prewarm adjustment and new damage and camera hooks. The host measured from the exit message to the receiving renderer's paint acknowledgement. This measures application events, not display scanout. There were 20 active-frame intervals of at least 80 ms, worst 216 ms just after entering Glitched Reality.

| Handoff | Normal run ms | Accelerated before ms | Accelerated after ms |
| --- | ---: | ---: | ---: |
| Valdora → Celestial | 32 | 8083 | 3591 |
| Celestial → Glitched | 28 | 22 | 25 |
| Glitched → Paper | 40 | 4476 | 2270 |
| Paper → Lost Ages | 530 | 27262 | 11396 |
| Lost Ages → Living Wilds | Same driver | Same driver | Same driver |
| Living Wilds → Valdora | 44 | 852 | 51 |

A [normal-speed repeat of the vault](evidence-tour/arch-final.json) after the refresh change measured 17 ms. It started directly in Unfinished World, which prepares the desert before the drive. Differences in preload and cache state prevent attributing that entire change to the refresh.

The [before](evidence-tour/before.json) and [after](evidence-tour/after.json) stress drives inject 260 ms per animation callback through long stretches and run at normal cadence near boundaries. They deliberately give the next world far less time. Both completed. Active gaps of at least 80 ms went from 41 to 16, with worst intervals of 650 and 217 ms respectively. Run lengths differed and the gap count excludes time waiting at exits. Cold loads and concurrent GPU work can still cause hitches. These single runs do not establish a guaranteed frame rate.

## Reproduce

Use Node 24, the existing dependencies and local Chrome. Run from the linked Tour repository. Build before serving. Use another terminal for the checks.

```powershell
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5273
```

```powershell
$env:TOUR_PORT='5273'
node --test --test-concurrency=1 experiments/dimension-loop/damage.test.mjs experiments/dimension-loop/monuments.test.mjs experiments/dimension-loop/host.test.mjs experiments/dimension-loop/tidal.test.mjs experiments/dimension-loop/delivery.test.mjs
node experiments/dimension-loop/grid.test.mjs
node experiments/dimension-loop/impact.mjs
node experiments/dimension-loop/physics.mjs
node experiments/dimension-loop/verify.mjs 1 --tunnel
node experiments/dimension-loop/continuity.mjs replay --realtime
node experiments/dimension-loop/continuity.mjs vault --archive --realtime
node experiments/dimension-loop/continuity.mjs stress
node experiments/dimension-loop/sections.mjs timings 5273 meridian-native720 meridian-native1080 crypt-native720 crypt-native1080 release-native720 release-native1080
node experiments/dimension-loop/sections.mjs frames 5273 prism span atlas folds court
```

The physics check uses real paired Jolt strikes. The lower normal-speed strike produced 16% at front right and no burst, and the harder strike produced 26% at front left and one burst. Both had zero recoveries. The Obsidian GT completed a separate accelerated round trip with steering and braking on return. The samples at 3,839.11 m and 13.62 m measured 37.47 and 37.44 m/s. The six assisted chapter runs produced no false hits. Both Sphinx runs kept one vehicle across the join. Chrome also exercised steering into both rails with the two selectable models and clicked Repair. Offline audio rendering checked the pop, hiss, rolling signal and silent stopped and muted cases. Speaker balance remains a listening check. Both Tour drivers passed strict type checks. The nine focused tests, root build, five route tests and two Playwright smoke tests passed. Vite warned about large output chunks.
