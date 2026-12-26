# Garage, crossings and Celestial Divide

[Play the linked Tour](http://127.0.0.1:5273/) · [Build instructions](README.md) · [Previous driving results](HANDLING.md)

Select a car, press **Start Game**, then **E** or **Start Engine** in the garage. Hold **W** to drive. For the first crossing use the chase view. Use **Auto** on Iris Xe. A direct link with `?start=paper` opens the paper chapter for a quicker tunnel check. The `?inspect` diagnostic URL deliberately bypasses the garage.

## Presentation

- The host keeps the menu visible until the garage signals that it has rendered the selected car. Both vehicles retain their meshes. The inspection lighting, glazing and body highlights are local to the garage. [Porsche](evidence-lens/porsche.jpg) · [Obsidian](evidence-lens/obsidian.jpg)
- The Bifrost and electric passage use a depth-tested surface with a ringed planet and fragmented rock silhouettes respectively. The incoming camera opens the centre of this surface onto the actual road. These are shader previews of the destination, with no live second-camera render through the aperture. The forest gate already leads onto a Valdora road segment. The Sphinx remains a shared drive. [Crossings](evidence-lens/horizons.jpg)
- During the last 65 m to the black hole, the chase camera tracks the moving centre. The body and wheels stretch, shrink together and disappear before the chapter changes. The render pass restores transforms and visibility before the next tick. Jolt continues driving the full-size car. Cockpit views keep their interior framing. [Capture](evidence-lens/capture.jpg)
- The paper clock tower has layered stone, paper grain and gilt relief. Its vault uses the same ten-metre bays, lamp phase, vehicle reflections, lens and surveyed slope on either side. The vault gradually darkens and desert daylight reveals the exit. [Approach and exit](evidence-lens/bore.jpg)
- The vault has no screen fade, transition card or portal. The two chapters still have separate renderers and Jolt bodies. The host keeps the last paper frame until the first desert draw. A delayed preload can hold that frame. The receiving car inherits speed and gear plus the outgoing lateral offset, side velocity, steering, yaw, yaw rate and roll within the road guard limits. The approach caps speed to match the dune entry.
- Celestial Divide caches the distant cloud field and planet in a mipmapped cube on devices supporting floating-point rendering. The RGB11/11/10 cube costs about 12.5 MiB with mipmaps and freezes the slow sky drift. Near particles, gates and architecture remain animated. Other devices use the live shader. The Tour uses texel-aligned shadow updates, fixed road shadow samples, filtered trim and glints, a deeper chase near plane and indexed rail geometry. Auto adapts the drawing buffer under sustained load. It can still soften fine detail.

## Verification

Both vehicles drove Valdora → Celestial Divide → Glitched Reality → Unfinished World → Lost Ages → Living Wilds → Valdora under scripted throttle and assist. The checks covered rig telemetry, no recoveries in the sampled states, resumed acceleration, steering and braking, resize and browser errors. Shared-host and separate-host tests exercised pause, retry, stale senders, the archive state and the absence of a crossfade. The garage test checked five viewport sizes and E and button ignition. Eight physics probes covered two initial speeds each on Celestial Divide, Glitched Reality, Lost Ages and the Sphinx crossing. The packed model checks, both Tour driver type checks, root build, five graph tests and two root browser tests passed. Vite flagged large JavaScript chunks.

The Obsidian GT crossed the archive in fifth gear. The test captured the approach at 3,839.11 m, 37.47 m/s and the exit at 13.62 m on the next survey, 37.44 m/s. The seam is at 3,840 m and 13 m respectively. The two frames are [before](evidence-lens/last-paper.jpg) and [after](evidence-lens/first-desert.jpg). They are separated by about 1.5 m of driving. The subsequent rendering pass delayed tyre dust to the end of the paved tunnel and reduced the size of the sky and colour buffers. The final Chrome checks replayed the affected sections and the garage. The tunnel overview combines independent camera samples so it shows the normal desert HUD. The two Obsidian frames show the actual linked drive.

## Celestial Divide measurements

Windows laptop, i7-1255U, 16 GB RAM, Intel Iris Xe via ANGLE D3D11, Chrome 159.0.8154.108. Playwright used the Porsche, chase view, assist and full throttle in one isolated chapter. The timed approach covers 2,790–2,998 m. The additional city sample covers 650–925 m. FPS uses total sample time and frame count. The percentiles describe browser animation-frame intervals. These short runs exclude chapter boot, concurrent preload and the handoff itself.

| Run | Drawing buffer | Frames | FPS | Median ms | p95 ms | Max ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Earlier approach, 720p | 1280×720 | 280 | 57.34 | 16.7 | 17.7 | 33.6 |
| Earlier approach, 1080p | 1920×1080 | 188 | 38.50 | 32.9 | 33.7 | 49.6 |
| Earlier approach, 1080p Auto | 1280×720 | 260 | 53.24 | 16.7 | 33.4 | 33.7 |
| Final approach, 720p | 1280×720 | 163 | 33.50 | 33.3 | 36.4 | 50.2 |
| Final approach, 1080p | 1920×1080 | 123 | 25.27 | 33.4 | 50.5 | 55.1 |
| Final approach, 1080p Auto | 960×540 | 166 | 34.11 | 33.3 | 33.5 | 49.7 |
| Final city, 720p | 1280×720 | 240 | 27.80 | 33.3 | 50.1 | 99.9 |

[Frame samples](evidence-lens/times.json) · [Earlier road](evidence-lens/earlier.jpg) · [Filtered road](evidence-lens/filtered.jpg)

The frame file labels the original baseline `before` and the shipped local variant `packed`. `v1`, `finish` and `final` are intermediate passes. The final samples were slower than the earlier baseline. Background load varied considerably. During an intermediate test the system had about 710 MiB of available RAM and WSL used roughly six logical CPUs. After the final timed sections, WSL was still busy. An intermediate 1080p Auto pass reached 51.17 FPS at 960×540. These measurements do not isolate the cost of the changes. There is no demonstrated overall speedup. Native 1080p misses 60 FPS and the city can dip below 30 even at 720p. Auto is the safer option for now. It sacrifices sharpness under load. The captures show reduced speckling on the pavement and planet rings, but thin rails and distant silhouettes can still shimmer.

## Repeat locally

Use the linked worktree with Node 24, installed dependencies and Chrome. In another PowerShell terminal after starting the packed server, run these sequentially. The timed sectors advance quickly to their start before collecting real animation-frame intervals. Screenshot and verification runs use controlled timestamps for the drive and must not be used for FPS.

```powershell
$env:TOUR_PORT='5273'
node experiments/dimension-loop/grid.test.mjs
node --test --test-concurrency=1 experiments/dimension-loop/host.test.mjs experiments/dimension-loop/tidal.test.mjs experiments/dimension-loop/delivery.test.mjs
node experiments/dimension-loop/physics.mjs
node experiments/dimension-loop/verify.mjs 0
node experiments/dimension-loop/verify.mjs 1 --tunnel
node experiments/dimension-loop/sections.mjs timing 5273 storm-native720 storm-native1080 storm1080 meridian-native720
node experiments/dimension-loop/sections.mjs views 5273 valdora celestial marble glitched well paper ages
```
