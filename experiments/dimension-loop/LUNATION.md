# Energy road and lunar court

[Play from Valdora](http://127.0.0.1:5273/) · [Glitched Reality](http://127.0.0.1:5273/?start=glitched) · [Unfinished World](http://127.0.0.1:5273/?start=paper) · [Controls and setup](README.md)

Hold **W** in Chase with Progressive assist. For the visual sequence, start in Glitched Reality, keep accelerating through the black hole, then follow the paper route to its final district. The isolated Tour uses the same Jolt chassis and road surveys. The production smoke scene and source environments are separate.

## Road and portal effects

![The reactor above the road](evidence-lunation/reactor.jpg)

At 361, 995, 1575, 1960 and 2460 m the Tour uses a single [reactor kit](reactor-kit.mjs) in place of the breakaway branches and pillars. Eight strands feed the deck. [91 instanced cells](reactors.mjs) travel in staggered arcs and settle onto the local road tangent. See the [joined tiles](evidence-lunation/tiles.jpg). The original continuous driving surface remains underneath. There is no new obstacle, steering force or collision event.

![Tidal distortion](evidence-lunation/tides.jpg)

The black hole retains its own accretion disk and approach. [Tidal deformation](tidal.mjs) uses a shared reference point across the body, trim, glass and tyres during the last 240 m. Near the hole the compositor uses one isolated car render for the translucent body and four offset, individually rippling echoes. The echoes sample the current pose. They are visual trails without frame history or physics bodies. Close cameras bypass the effect and limited motion reduces it. [Near the horizon](evidence-lunation/horizon.jpg)

![Moonlit pyramid](evidence-lunation/court.jpg)

The last spread of the book becomes a moonlit court. The paper town recedes, blue paving emerges, the roadside obelisks rise, and gold inlay pulses toward an astronomical dial. The [animated vortex](evidence-lunation/gate.jpg) leads into Lost Ages with a warm fade. The crescent, winged solar disc, gilded seals and sandstone terraces are an original lunar Egyptian interpretation. No film assets were imported.

[Lunation](lunation.py) builds the four reusable components in Blender. [Inspection](lunation/inspection.json) checks finite positions, UVs, centre clearance for the two large solids and dimensions before and after reimporting the [GLB](lunation/Lunation.glb). The main pyramid measures 116.06 × 41.82 × 55.06 m. The local editable file is `lunation/Lunation.blend`. Generate into a fresh directory to protect the original. [Moon](moon.mjs) instances 22 obelisks, adds two smaller sanctuaries and animates the dial, sky, lighting and gold particles in Three.js. Those animations live in the browser. The GLB stores the kit.

## Required model pipeline

Every Tour build runs [meshpack](meshpack.mjs) after Vite. It generates the observatory and reactor kits and checks model files in both builds and the public scenery folders. File types are declared in [policy](policy.mjs). New file formats must extend the policy, packer, decoder and tests. The server needs the generated index and returns HTTP 503 for an unindexed, missing or stale variant of a present model. It checks source size and modification time and packed size. The delivery test also compares the bytes.

- 22 distinct GLBs use EXT_meshopt_compression. Five were already compressed. The packer decodes existing streams and verifies round trips of new streams, preserving indices and light-bake order.
- 14 proprietary models were tried at six Meshoptimizer strides. One used compressed blocks. Thirteen were smaller with gzip. [Inventory](evidence-lunation/models.json)
- Deduplicated model bytes fell from 71,300,313 to 51,215,858, about 28.2%. This compares the same model set without and with the build step. It excludes textures outside GLBs, sounds and scripts. The browser reuses decoded geometry. Runtime particles, ribbon vertices, shader programs and frames are not files to recompress. Model compression alone cannot fix a slow GPU frame.

## Performance

Headless Chrome 158.0.8127.108 on the i7-1255U, 16 GB and Intel Iris Xe via ANGLE Direct3D 11. Muted Porsche, Chase, assist, one pass per condition. Cache, thermals and background activity were uncontrolled.

[Sector replay](sections.mjs) accelerates only the run-up, then measures browser animation timestamps over the given interval in a single chapter. The 1280 × 720 viewport used the default laptop profile. Valdora already had dynamic resolution. The earlier logger recorded its final size only. The new one captures each observed size. [Before](evidence-lunation/before.json) · [After](evidence-lunation/after.json)

| Sector | FPS before → after | Median ms | p95 ms | Worst ms | Observed buffers after |
| --- | ---: | ---: | ---: | ---: | --- |
| Valdora 1100–1480 m | 39.96 → 48.13 | 16.9 → 16.7 | 50.0 → 33.5 | 66.5 → 66.7 | 928×522, 1152×648, 1280×720 |
| Celestial 42–430 m | 23.01 → 31.41 | 49.9 → 33.3 | 50.2 → 50.0 | 100.1 → 100.0 | 1280×720, 1120×630 |

The Valdora laptop path reuses the sun map in the enclosed part of the bore, skips distant water and mirror work there and shortens the rear tunnel draw when looking ahead. Celestial balustrades use a moving range of instances, earlier distance detail changes and smaller uploads. The finish avoids extra edge samples on smooth pixels. Glitched Reality limits reflection work and far fragments. Celestial and Glitched reduce resolution only after sustained slow rendering and recover it after sustained headroom. The 120 Hz simulation remains independent.

[Celestial launch samples](evidence-lunation/celestial.json) used real input and about eight seconds of wall time per run after acceleration. These do not include other chapters loading.

| Viewport and mode | Buffers | FPS | Median ms | p95 ms | p99 ms |
| --- | --- | ---: | ---: | ---: | ---: |
| 720p native | 1280×720 | 27.87 | 33.4 | 50.0 | 50.3 |
| 1080p native | 1920×1080 | 19.38 | 50.0 | 66.9 | 67.2 |
| 1080p adaptive | 1119×629, 960×540 | 33.55 | 33.3 | 34.2 | 50.1 |

Use the adaptive profile for driving. Native 1080p is still below target. Average FPS improved in the isolated sectors but long frames remain.

## Handoffs

The Glitched → Paper → Lost Ages stress test uses 850 ms per animation callback at 800×450. The simulation advances much faster than wall time. This deliberately leaves very little time to preload. Both runs reached Lost Ages with no reported browser errors or recoveries. Splitting the paper chapter’s shader preparation across tasks coincided with a 3250 → 133 ms reduction in its longest driving frame gap. Glitched recorded 583 → 567 ms. Exit to first moving frame was 16.72 → 9.27 s for Paper and 15.47 → 17.88 s for Lost Ages. The second wait got longer. These are stress results, not normal-speed load times. [First trace](evidence-lunation/prewarm-before.json) · [Second trace](evidence-lunation/prewarm-after.json)

The chase screenshots use stepped timestamps held at survey marks. They show composition and effect states. The timed tests are separate.

### Normal-speed Tour

[Valdora → Celestial trace](evidence-lunation/timings.json) · [Sample intervals](evidence-lunation/sectors.json) · [Celestial chase](evidence-lunation/divide.jpg)

In one connected drive at a 720p viewport, W was held from Valdora’s 13 m start while the next frame preloaded. The tunnel section averaged 40.04 FPS with a 33.8 ms p95 and 83.3 ms maximum. Celestial’s 42–430 m interval averaged 37.59 FPS with a 33.6 ms p95 and 50.2 ms maximum. Both reported 1280×720 throughout those intervals. No recoveries were reported. Celestial was ready 44.41 s ahead of the handoff and first motion followed the exit message by 362 ms. A 567 ms peak occurred elsewhere in the outgoing drive. The drive includes screenshot overhead. These sector samples are different from the isolated launch and sector tests.


[Black hole and pyramid drive](evidence-lunation/exit-timings.json) · [Frame intervals](evidence-lunation/exit-intervals.json) · [Lost Ages arrival](evidence-lunation/ages.jpg)

A second real-time route started in Glitched Reality. The [initial run](evidence-lunation/exit-baseline.json) gave [16.85 FPS](evidence-lunation/exit-baseline-intervals.json) in the 2560–2825 m approach with a 960×540 internal buffer and a 516 ms hitch. I reduced geometry submitted to the reflected view, limited high-altitude rubble, reduced the planet and stream detail, kept rig lamps visible during separation and limited the transparent ribbon draw to its visible span.

| 720p connected retest | FPS | Median ms | p95 ms | Maximum ms | Exit to motion |
| --- | ---: | ---: | ---: | ---: | ---: |
| Glitched, 2560–2825 m | 44.89 | 16.9 | 33.4 | 35.7 | 101 ms into Paper |
| Paper, 3440–3836 m | 51.04 | 16.7 | 33.5 | 50.1 | 289 ms into Lost Ages |

Both retest sectors held a 1280×720 buffer and recorded zero recoveries. Both incoming worlds were ready before the car reached the gate. Across the entire outgoing chapters there were gaps of up to 283 and 350 ms respectively. The faster paper preparation compared with the first drive and differences in overall machine load make it impossible to attribute the whole FPS change to the new rendering code. The portal interval samples are short.

The connected retest preceded one final correction to restore reflection camera layers added after vehicle setup. [Final isolated replay](evidence-lunation/horizon.json) of 2560–2825 m with the correction averaged 37.08 FPS at 1120×630 in a 720p viewport, with p95 33.8 ms and a 66.6 ms peak. The full two-gate drive was not repeated after this last correction.

## Validation and reproduction

Tested on the integration worktree with Node 24 and Chrome. The two Tour Vite builds, both TypeScript projects, root build, root route checks and two Playwright tests passed. Model delivery and host behavior passed four tests including both site modes, held inputs, failed loads, stale senders and the lunar fade. The late-layer regression test also passed. The Alpine, Celestial and Glitched suites passed 12, 18 and 8 tests respectively. Glitched road coverage passed 28,410 samples. Six Jolt replays on Celestial, Glitched and Lost Ages finished with zero recoveries and no measured impacts at the tested entry settings. The repository asset setup verified 14 existing shared scenes and the five environment checks passed. Those checks cover the archived environments. The lunar kit has its own Blender inspection and packed browser checks above.

From the integration worktree, follow [setup](README.md) first. With the server running on port 5273, use a second PowerShell window. Use fresh labels for new measurements.

```powershell
$env:TOUR_PORT='5273'
node --test --test-concurrency=1 experiments/dimension-loop/delivery.test.mjs experiments/dimension-loop/host.test.mjs experiments/dimension-loop/tidal.test.mjs
node experiments/dimension-loop/physics.mjs
node experiments/dimension-loop/sections.mjs review 5273 valdora celestial horizon glitched paper
node experiments/dimension-loop/performance.mjs review 8 celestial
node experiments/dimension-loop/travel.mjs review-road 0 1 5273
node experiments/dimension-loop/travel.mjs review-exits 0 2 5273 glitched
node experiments/dimension-loop/travel.mjs stress 850 2 5273 glitched
```

To reproduce the Blender source and GLB in an empty folder, use the following command with Blender on PATH. Keep accepted binaries separate.

```powershell
blender --background --factory-startup --python-exit-code 1 --python experiments/dimension-loop/lunation.py -- experiments/dimension-loop/lunation-review
```
