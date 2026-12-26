# Tour crossings and Valdora garage

[Play on port 5273](http://127.0.0.1:5273/) · [Build instructions](README.md) · [Chase-camera captures](evidence-crossings/overview.jpg)

## Preview

Choose the Porsche 911 Turbo S or Obsidian GT and start in Valdora. Drag in the garage to orbit the rig, use **H** or **Lights** for a headlight preview, and press **E** or select **Start engine**. Hold **W** with assistance on to follow the route. The title menu also lets you start at a particular chapter. Turn sound on to hear the discharge.

The garage has a numbered shutter, painted workshop cabinets, spare wheels, a reflective floor and two preview beams. The parked scene redraws on changes and during ignition. The Velocity SP–01 is no longer selectable or bundled. A stale car index falls back to the Porsche. The original standalone car files remain on disk.

## Crossings

| Route | What to look for |
| --- | --- |
| Valdora → Celestial Divide | [Seven bundles of light](evidence-crossings/strands.jpg) follow both road surveys. The outer strands tighten together and then taper away over the [marble road](evidence-crossings/arrival.jpg). The centre stays open. |
| Celestial Divide → Glitched Reality | A segmented [electric arch](evidence-crossings/storm.jpg) has a live discharge between collectors. The approach triggers a crack and the moving arrival continues the thunder. A direct stationary start skips that cue. |
| Glitched Reality → Unfinished World | The existing black hole and body distortion remain. The [driveable road](evidence-crossings/road.jpg) widened from 10.9 m to 14.5 m between barriers. The Jolt lane, glowing edges and seven-column reactor grid follow that width. |
| Unfinished World → Lost Ages | The linked route continues past the [archive entrance](evidence-crossings/cutting.jpg) into a [static stone vault](evidence-crossings/vault.jpg). The exit no longer generates a portal edge, steering lock, moon gate, animation or flash. Identical compressed bays are repeated every ten metres on both sides. |
| Lost Ages → Living Wilds | The original Sphinx bore keeps the same renderer, Jolt body, turns and straight. |
| Living Wilds → Valdora | Original forest exit and lakeside return. No added portal artwork. |

The Tour no longer loads the kaleidoscope or draws a full-screen transition canvas. For five renderer changes the host retains an opaque road view until the arriving chapter draws. It hides the retiring HUD and blends in the next view, keeping a held accelerator connected. These are still separate simulations. If the next chapter is late, the outgoing image can hold at the boundary. Cars enter at the receiving road's safe speed. Only the Sphinx has a single uninterrupted physics session. Motion reduction slows or fixes light motion. The pause menu remains available while waiting.

## Model delivery

The [builder](meshpack.mjs) bakes the [workshop](garage-kit.mjs), [strand surface, arc assembly, Glitched current and stone bay](crossing-kit.mjs) into GLBs. Road placement is applied once to decoded surfaces. Shader animation and instance transforms run without recompressing each frame. The original Blender scenes and vehicle files are unchanged.

The local server delivered 27 distinct GLBs with EXT_meshopt_compression. Five were already compressed. The combined size went from 60,958,784 to 43,461,740 bytes before HTTP caching. The new or changed kits alone measured as follows.

| GLB | Source bytes | Packed bytes |
| --- | ---: | ---: |
| Garage | 1,394,400 | 679,736 |
| Strands | 324,456 | 121,828 |
| Conductors | 250,840 | 134,024 |
| Current | 481,204 | 249,088 |
| Vault, shared by both routes | 421,412 | 156,488 |

The packer round-trips the 14 other distinct binary model streams through Meshoptimizer and compares gzip. One was smaller with Meshoptimizer and 13 with gzip. The binary total went from 10,298,641 to 7,247,238 bytes. Textures, shaders and audio are separate from these mesh figures. These sizes describe model delivery only.


## On the laptop

Chrome 158.0.8127.108 ran headless on Windows with ANGLE Direct3D 11, Intel Iris Xe graphics and a Core i7-1255U. These are short browser animation-frame samples with a Porsche 911 in chase view. The samples measure time between callbacks. Display latency and GPU time were not isolated.

### Glitched Reality

[Raw samples](evidence-crossings/glitched.json) cover independent launches with sound off, 2.5 seconds of warm-up under throttle, then approximately six seconds between 51–55 m and 213–216 m. Each run advanced 720–722 physics ticks with zero recoveries and no browser errors.

| Window | Drawing buffer | FPS | Median ms | p95 ms | p99 ms |
| --- | --- | ---: | ---: | ---: | ---: |
| 720p native | 1280 × 720 | 36.16 | 33.1 | 33.6 | 50.0 |
| 1080p native | 1920 × 1080 | 16.83 | 50.5 | 83.0 | 83.4 |
| 1080p adaptive | 960 × 540 | 31.08 | 33.3 | 49.9 | 50.3 |

Start at 720p on this laptop. The adaptive row uses a quarter of the native 1080p pixel count. Native 1080p is still expensive. There is no comparable earlier moving run to attribute an FPS gain to packing. An initial trial stalled at 48 m while browser callbacks kept running. The gate now keeps its point light in the scene with zero intensity when out of sight so the shader light count stays fixed. The benchmark rejects a paused or stationary simulation.

### Crossings and drive checks

- [Normal-speed Bifrost](evidence-crossings/bifrost.json) at 720p with adaptive rendering and muted audio. Celestial Divide reported ready 28.19 s before exit. The host received the next paint message 109 ms after exit. The [blend](evidence-crossings/blend.json) lasted about 620 ms. The captured views showed the car against the road. A roughly one-second gap earlier in the pass during background loading remains a hitch risk.
- [Normal-speed electric crossing](evidence-crossings/electric.json) at 720p with sound enabled. Glitched Reality reported ready 58.47 s before exit. The next paint message arrived 99 ms after exit. The longest reported Celestial frame interval was 183 ms. [Captured approach and arrival](evidence-crossings/electric.jpg) and [blend trace](evidence-crossings/electric-blend.json) showed no loading card. The two non-silent thunder buffers started on running audio contexts. This check does not assess speaker balance by ear. Both crossings use host message times, which include browser scheduling.
- [Driving sectors](evidence-crossings/sectors.json) on the same drive averaged 43.91 FPS in Valdora at 1100–1480 m (1280 × 720, p95 49.9 ms) and 27.70 FPS at 42–430 m in Celestial Divide (adaptive from 1280 × 720 down to 960 × 540, p95 50.1 ms).
- [Six-chapter rehearsal](evidence-crossings/loop.json) returned to Valdora with throttle held, no reported errors or sampled recoveries, and [no loading overlay at handoff](evidence-crossings/transits.json). This run accelerated the middle of chapters. It tested routing and exposed overlapping HUD text during blends. The outgoing HUD now retires at the arriving frame's first paint. A separate accelerated electric gate run reached the exit 1.90 seconds before Glitched Reality was ready. Treat these accelerated timings as stress tests only.
- [Eight assisted Jolt runs](evidence-crossings/physics.json) requested 0 and 83 m/s starting speeds in Celestial Divide, Glitched Reality, Lost Ages and the joined Sphinx route. All finished without recorded impact or recovery. Glitched cross-sections and barrier spacing measured 14.5 m, maximum centre offset 0.694 m rounded up. The Sphinx runs retained their body with zero measured seam or airborne ticks. The standalone desert run recorded up to two airborne ticks on a crest.
- The garage check covered both cars, five viewport sizes, lights, ignition by keyboard and touch, and driving away. Both chapter builds, both chapter type checks, root build and tests, shared asset checks, five delivery/host/tidal tests and six Wilds checks passed. No Blender originals were regenerated.

## Repeat locally

Follow the [build and serve steps](README.md) first. With the Tour on port 5273, run each command from the integration worktree in PowerShell. The browser checks write to `test-results/`. Use different run labels to retain prior captures.

```powershell
$env:TOUR_PORT='5273'
node --test --test-concurrency=1 experiments/dimension-loop/delivery.test.mjs experiments/dimension-loop/host.test.mjs experiments/dimension-loop/tidal.test.mjs
node experiments/dimension-loop/physics.mjs
node experiments/dimension-loop/grid.test.mjs
node experiments/dimension-loop/travel.mjs replay 950 6 5273 valdora --portals --thunder
node experiments/dimension-loop/travel.mjs silk 0 1 5273 valdora --portals
node experiments/dimension-loop/travel.mjs storm 0 1 5273 celestial --portals --thunder
node experiments/dimension-loop/performance.mjs track 6 glitched
```
