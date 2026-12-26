# Garage, portals and festival grove

[Play the Tour](http://127.0.0.1:5273/) · [Build and server](README.md) · [Garage](evidence-festival/garage.jpg) · [Bifrost](evidence-festival/bifrost.jpg) · [Dragon](evidence-festival/dragon.jpg) · [Pause menus](evidence-festival/menus.jpg)

## Driving

Select a car and choose **Start Tour** in Valdora. Drag to orbit the parked car. Press **E** or tap **Start engine** to turn on the lamps, hear the starter if sound is enabled and move the camera to the road. Use **W** or **↑** to drive. Once driving, **E** resumes its normal right-look action. The garage appears on fresh Valdora starts and restarts. The return from Living Wilds and instrumented `?inspect` drives skip the pit stop.

Escape opens Resume, Restart chapter, Settings, Controls and Main menu. Settings cover sound, speed units and steering assist. Restart and Main menu ask for confirmation. Each world has its own emblem, typography and palette. The Tour uses Progressive by default. The separate comparison experiment still owns the A/B tools. The Jolt chassis, handling equations, tracks and production application are unchanged in this pass.

[GT](evidence-festival/gt.jpg) · [Portrait camera](evidence-festival/portrait.jpg) · [Celestial arrival](evidence-festival/arrival.jpg) · [Rift](evidence-festival/rift.jpg) · [Sunrise](evidence-festival/dawn.jpg) · [Return](evidence-festival/return.jpg)

## Implementation

- [Garage](garage.ts) parks the selected rig before the simulation clock starts, renders a small mirrored floor and builds a temporary light probe. The renderer only redraws a stationary garage when interaction or resizing changes the view. Ignition sends a short synthetic RPM rise and settle to the existing audio backend. No new recordings. Rig materials return to the driving scene before launch.
- [Host](host.mjs) and [transit](transit.mjs) keep one animated layer above the outgoing and incoming renderers. The mirrored curves are drawn into two sheets once per crossing. The browser rotates them in opposite directions. The host waits for full coverage and a ready destination, then for its first draw before lifting the effect. Reduced motion slows rotation and removes pulsing scale. The [road shader](prism.mjs) adds finer moving lines on both sides of the Bifrost. Linked paper arrivals show the sketched car immediately. A genuine load failure still offers Retry.
- Five handoffs transfer the chosen rig, camera, preferences, held inputs and speed subject to the receiving road's speed limit. These use different renderers and Jolt bodies. During a slow load the portal keeps animating while the outgoing vehicle simulation has finished. The [Sphinx](PASSAGE.md) remains a continuous road in a single renderer and physics session.
- [Festival](festival.py) uses the same folded stock UVs and vertex inks as the paper library. The [flyby](../04-unfinished-world/theatre.ts) has 24 articulated sections, a 2.14 scale factor, a new mane, horns, whiskers, gilded wings and instanced scales. The original had 15 sections and a 1.52 scale factor. Two tree variants and seated macaques replace peak and layer placements at stations 1710–2145 in the linked scene. Original assets remain available. The isolated art kit uses a fixed layout and the grove uses seed 1965.
- Blender 5.2.5 reopened the local editable `Festival-v1.blend` and reimported [Festival-v1.glb](Festival-v1.glb). All five meshes matched by name, triangle count and dimensions to 1 mm, with UVs and vertex colors present. The garage and festival kit both pass through the Tour Meshoptimizer build. In the tested build their source and served sizes were 412,520 → 173,992 bytes and 280,220 → 186,720 bytes respectively.

[Original flyby](evidence-festival/before.jpg) · [Same station after](evidence-festival/festival.jpg) · [Overhead](evidence-festival/flyby.jpg) · [Blender kit](evidence-festival/kit.jpg) · [Reimport measurements](evidence-festival/blender.json)

## Browser evidence and limitations

Local Chrome 158.0.8127.108, WebGL2 via ANGLE D3D11 on Intel Iris Xe, i7-1255U, 16 GB. Playwright used the 911, Chase camera, assistance, held throttle and muted audio for timed runs. Each table cell comes from one run. FPS estimates use animation-frame intervals in the sampled sector. They do not measure GPU completion. The paper test advances to a sector with accelerated timestamps, then uses real time and native buffers. The Bifrost tests drove from Valdora in real time. The 720p viewport used adaptive buffers down to 1152×648 in Valdora and 1120×630 in Celestial. Both 1080p sectors used 1920×1080 buffers.

| Sector | 720p FPS | 720p p95 ms | 1080p FPS | 1080p p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Valdora 1100–1480 m | 37.04 | 50.1 | 22.99 | 66.9 |
| Celestial 42–430 m | 34.75 | 33.6 | 14.98 | 83.7 |
| Paper grove 1780–2090 m | 57.44 | 17.4 | 42.80 | 33.9 |

[720p sector data](evidence-festival/samples720.json) · [1080p sector data](evidence-festival/samples1080.json) · [Grove data](evidence-festival/grove.json)

In both real-time tests Celestial was ready before the Valdora exit. Exit message to first destination paint acknowledgement took 458 ms at 720p and 591 ms at 1080p. The host was fully covered at each swap. While the effect was visible, median / p95 / maximum host callback intervals were 33.2 / 50.3 / 199.8 ms at 720p and 50.0 / 100.5 / 283.4 ms at 1080p. Browser screenshots were taken during the test. Earlier Valdora callback gaps reached 1300 ms and 1100 ms respectively during the drives. Keep Adaptive selected on this laptop. Background shader and asset preparation still need profiling.

[720p events](evidence-festival/valdora720.json) · [720p animation](evidence-festival/crossing720.json) · [1080p events](evidence-festival/valdora1080.json) · [1080p animation](evidence-festival/crossing1080.json)

Both accelerated six-world runs returned to Valdora in order with zero observed recoveries and no loading card at any boundary. Five renderer changes occurred at full coverage. The Sphinx stayed in the same frame with increasing physics ticks. These tests intentionally outrun background loading. The worst wait in the second run was about 34 seconds before Lost Ages. Switching to pre-drawn strands reduced the sampled median host interval from 33.4 to 16.7 ms and p95 from 83.5 to 50.0 ms. A worst-case 3 s gap still occurred under full coverage. This is an accelerated stress test, with varying system load. Host callback timing does not show how often the compositor presented the rotating layers. Only the Bifrost received full real-time end-to-end timing, including a final softening of the strand tips.

[Loop events](evidence-festival/loop.json) · [Transfer coverage](evidence-festival/transfers.json) · [Stress comparison](evidence-festival/stress.json)

## Reproduce

Use the packed server from [README](README.md). The GLB is included. To regenerate locally, run Blender with `--background --factory-startup --python experiments/dimension-loop/festival.py` and then the same flags with `inspect_festival.py`. The generator writes the v1 files next to the script. Work in a separate copy for revisions. Ordinary working Blender files are ignored.

```powershell
$env:TOUR_PORT='5273'
node experiments/dimension-loop/grid.test.mjs
node experiments/dimension-loop/pause.test.mjs
node --test --test-concurrency=1 experiments/dimension-loop/delivery.test.mjs experiments/dimension-loop/host.test.mjs experiments/dimension-loop/tidal.test.mjs
node experiments/dimension-loop/sections.mjs fan 5273 dragon dragon-native720 dragon-native1080
node experiments/dimension-loop/travel.mjs ribbons 950 6 5273 valdora --portals
node experiments/dimension-loop/travel.mjs daylight 0 1 5273 valdora --portals
node experiments/dimension-loop/travel.mjs daylight1080 0 1 5273 valdora --portals --1080
```

Both linked TypeScript checks, the root build, five route tests, two root Playwright tests, archived asset checks, packed delivery, host retries, the tidal test and six Wilds regressions passed. Launch checks covered the three cars and both ignition inputs. The pause suite checked the six menus and verified stopped and resumed ticks. Aural quality, a full unaccelerated lap through all six worlds and subjective controller feel remain unverified.
