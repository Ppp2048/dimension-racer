# Living Wilds · Foliage transitions and tyre spray

[Drive on localhost](http://127.0.0.1:5250/?wilds) · [Compare the five views](comparison.html) · [Watch the half-speed clip](evidence/tyre-spray.mp4)

Choose **Free drive**, **Afternoon** and **Dry**. Hold **W** with assist enabled. Watch the rear wheels as the Porsche reaches the dirt beside the falls, roughly 140–240 m from the start. Repeat with **After rain** to see heavier clods and a thinner dust trail. The bridge deck stays clean.

## What changed

The earlier foliage fade selected pixels with a repeated diagonal pattern. Reconstruction and sharpening made it especially apparent through the tree trunks. The revised shaders share one deterministic 64 × 64 single-channel rank texture (4 KiB) with different offsets across the screen. The near and far plants use complementary thresholds. Trunks and crowns overlap during the handoff. The renderer reduces sharpening on distant foliage, uses less aggressive texture mip levels, suppresses isolated bright or dark pixels using existing neighbour samples and turns down film grain. Fine branch edges can still shimmer, especially at low internal resolutions.

The tyre effect uses the four existing Jolt wheel mounts and suspension ray distances. Each moving wheel with a short ray can emit when the car has ground contact. Speed, slip, steering, braking, road position and wetness affect the spray. Fragments spin in world space, bounce once if they land during their lifetime and fade. Wet clods rebound less and scatter less dust. The renderer reuses up to 384 fragments and 96 soft dust cards in two instanced draws, excluded from shadow and reflection cameras. A recovery or a large gap clears the wake.

This is a visual approximation. Soil coverage follows the main bands of the trail shader, without reading individual texels. The per-wheel test estimates contact from suspension reach and the chassis contact count, without individual tyre forces. Each fragment bounces against the local road slope and banking at emission. It does not collide with other objects. The route, Jolt forces, tyre grip, source scenes, vehicle, production app and Valdora comparison are unchanged.

## Review

The slider opens on the 1,982 m switchback. The five matched cameras use a 58° field of view in Chrome at native 1280 × 720, with the animation clock set to 48.56 s. They sample the forest around the reported issue and two other sites. The original screenshot does not identify its exact camera trajectory.

| Station | Original pattern amplitude | Revised amplitude | Reduction |
| --- | ---: | ---: | ---: |
| [1,950 m](evidence/surface-after/1950.png) | 0.6558 | 0.1140 | 82.6% |
| [1,982 m](evidence/surface-after/1982.png) | 0.5686 | 0.1093 | 80.8% |
| [1,995 m](evidence/surface-after/1995.png) | 0.5641 | 0.1111 | 80.3% |
| [222 m](evidence/surface-after/222.png) | 0.6569 | 0.1331 | 79.7% |
| [1,183 m](evidence/surface-after/1183.png) | 0.5587 | 0.1141 | 79.6% |

[Pattern review](pattern-review.mjs) measures the specific frequency of the old screen-space fade. It subtracts the four-neighbour mean from 8-bit luminance in the top half of each PNG. It sums the sine and cosine components at that frequency per 64 × 60 block, then divides the sum of magnitudes by the number of sampled pixels. A lower value means less of this pattern. The measure also responds to other high-frequency detail and says nothing about overall realism or temporal stability.

[Dry](evidence/tyres/dry.json) and [wet](evidence/tyres/wet.json) live-input runs used 1920 × 1080 Auto with audio off. All four wheels emitted over loose soil. The cumulative first-bounce counts at the bridge sample were 1,083 dry and 1,069 wet. Both had zero active particles in the tunnel and on the bridge. Screenshot filenames name the requested station. Samples were logged immediately before capture and the moving car can advance slightly. The separate eight-second clip uses the native 720p chase canvas with no HUD. It plays 96 frames per condition, captured at 48 simulated frames/s and encoded at 24 FPS. The first pass accelerates and the second coasts. These are illustrative drives, excluded from timing.

## Iris Xe measurements

Headed Chrome 158.0.8127.108 on Windows 11 Home Single Language, Core i7-1255U, 16 GB RAM, Intel Iris Xe, ANGLE D3D11, WebGL2, DPR 1. Each pass runs the controlled 3.9 km journey with seed 2048, Porsche, chase camera and original audio. Timing excludes screenshot readbacks. FPS uses the number of rendered intervals divided by elapsed time. Internal sizes are sampled medians.

| Mode | Median internal | Mean FPS | Median / p95 / p99 ms | Max ms | Over 50 ms |
| --- | --- | ---: | --- | ---: | ---: |
| [1080p Auto](tyre-auto.json) | 971 × 546 | 38.84 | 17.0 / 49.9 / 50.3 | 99.9 | 93 / 3,458 |
| [720p native](tyre-720.json) | 1280 × 720 | 35.31 | 33.2 / 50.1 / 50.4 | 166.4 | 160 / 3,143 |
| [1080p native](tyre-1080.json) | 1920 × 1080 | 17.62 | 50.1 / 83.5 / 116.9 | 283.1 | 858 / 1,569 |
| [1080p native repeat](repeat-1080.json) | 1920 × 1080 | 15.94 | 66.4 / 100.1 / 116.9 | 316.6 | 901 / 1,420 |
| [720p native repeat](repeat-720.json) | 1280 × 720 | 32.12 | 33.3 / 50.1 / 66.7 | 333.2 | 228 / 2,859 |
| [1080p Auto repeat](repeat-auto.json) | 971 × 546 | 24.47 | 33.6 / 66.6 / 67.2 | 149.9 | 523 / 2,178 |

For now, use **1280 × 720 native** on the Iris Xe. It was the only mode to average over 30 FPS in both runs. It still had hitches. Auto reconstructs a smaller internal image for a 1080p output and had a wider spread. Neither mode met 60 FPS. Each replay matched the earlier vehicle digest across all 10,681 physics ticks, with zero impacts or recoveries.

The first sequence ran Auto, 720p, then 1080p. The repeat reversed that order with no overlapping tests, captures or other shell inspections. The desktop was shared. Before the repeated runs, Windows reported 43%, 23% and 46% CPU load respectively. Another reading during clip capture was 97% with around 1 GB free memory. Those are whole-system snapshots outside the timed samples. The [earlier canopy measurements](FOREST.md) were faster. This comparison cannot attribute the difference to the new shaders, effects or system load alone.

The 18 local tests passed, including 46,800 road contacts, the route seams, two display widths, 47 before/after comparisons, both videos, per-tyre contact gating, a reset and emission counts at 24 and 120 updates/s. The TypeScript check, isolated Vite build, repository build and both root Playwright tests passed. Three lifecycle returns reported 210 geometries and 13 textures with no browser errors. The bundle-size warning remains.

## Reproduce locally

Use the [setup instructions](README.md#run-locally) with Node 24, then leave the experiment server running and open another terminal in this directory. Use new output names for each run. FFmpeg is only needed for the frequency measurement and movie export.

```powershell
node --test --test-concurrency=1 --test-timeout=60000 entry.test.mjs verify.test.mjs gallery.test.mjs forest.test.mjs surface.test.mjs
node texture-check.mjs work/inspect-forest
node pattern-review.mjs
node spray-check.mjs work/inspect-spray
node spray-film.mjs work/inspect-spray.mp4
node check.mjs 1080 auto work/inspect-auto.json
node check.mjs work/inspect-720.json
node check.mjs 1080 work/inspect-1080.json
node check.mjs lifecycle
```

The frequency check reads the archived before and after PNGs. The capture scripts write fresh evidence into the directories specified above. [The shader patch](surface-pass.mjs) applies only to generated experiment files on preparation. [Rank generation](coverage.mjs) and [tyre spray](tyre-spray.mjs) are authored sources. No new runtime dependencies.
