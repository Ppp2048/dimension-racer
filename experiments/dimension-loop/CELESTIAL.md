# Celestial Divide and Tour performance

[Start Valdora](http://127.0.0.1:5272/) · [Jump to Celestial](http://127.0.0.1:5272/?start=celestial) · [Build and controls](README.md)

Open the loopback address above with Chrome after running the build and starting the server on port 5272. Hold **W**. The direct preview starts from rest and omits the Valdora approach. The full Tour carries the entry speed subject to the existing Jolt limit. Car dynamics, the road survey, the production app and the original Blender projects are unchanged.

## Art pass

![Meridian observatory and astrolabe](evidence-celestial/chase-74.jpg)

The four Celestial references informed the gold and lapis observatories, suspended stone architecture, a violet nebula, the ringed planet and the transition from prismatic light to a clear road. The buildings use the existing temple occlusion data and stone maps. [Architecture](architecture.mjs) and [bake](bake.mjs) construct a reusable, named kit at build time. [Palace](palace.mjs) places 16 towers and eight slow-turning astronomical instruments outside the lane. Near sites share geometry. The domes have gold ribs, a crown lantern and colonnades.

[Lighting](sky.mjs) combines a stationary sun direction, cool fill, a local 1024² filtered shadow map and a [dusk reflection probe](marble.mjs). The shadow region advances every 24 m. Gold accents and track inlays catch highlights. The final pass softens contrasting edges and limits the glow around crystals. The drive still uses a contact shadow, approximate reflections and a stylized space sky. Distant rails and crystal silhouettes can shimmer. This is a real-time art pass with authored materials and procedural geometry.

The Bifrost uses the same surveyed ribbon on either side of the timing line. Derivative filtering, lower lightning peaks and continuous color gradients soften the crossing. A host veil eases into the Celestial arch. The arriving ribbon fades down the first straight. Reduced motion lowers its gain. A delayed loading card and retry button handle an unready or failed chapter.

### Native 720p chase-camera inspection

[Entry](evidence-celestial/chase-16.jpg) · [First turn](evidence-celestial/chase-122.jpg) · [Aqueduct](evidence-celestial/chase-215.jpg) · [Ringed planet](evidence-celestial/chase-305.jpg) · [Statue](evidence-celestial/chase-488.jpg) · [Palace](evidence-celestial/chase-784.jpg)

These views use a 36 m/s entry in a standalone chapter with the Tour camera, Jolt and assisted steering. The test advances the animation clock in steps and holds the first sample at or beyond each requested metre mark. The views show composition and shading. Frame times are measured separately.

## Model delivery

[meshoptimizer](https://github.com/zeux/meshoptimizer) is MIT licensed. The build uses the existing locked npm encoder and decoder. Three.js supplies the runtime decoder. The [packer](meshpack.mjs) inspects the two Vite builds and three additional public scenery directories, deduplicates by content and stores derived files in ignored `.packed/`. It verifies every newly packed buffer view against the source and decodes streams in previously compressed assets. Vertex indices, triangle order, wheel pivots, skinning data, material groups and vertex-indexed lighting stay intact.

| Distinct model payloads | Unpacked inputs, bytes | Served bytes |
| --- | ---: | ---: |
| 20 GLBs, including five already compressed | 58,483,824 | 42,416,948 |
| 14 mixed binary models | 10,298,641 | 7,247,238 |
| **34 total** | **68,782,465** | **49,664,186** |

All 20 GLBs use EXT_meshopt_compression. Each proprietary model was tested at six meshopt strides. One used meshopt and 13 were smaller with gzip. The [inventory](evidence-celestial/models.json) lists each file and codec. This 27.8% reduction includes the newly generated observatory in both columns. Totals count each unique model once. Actual network traffic depends on car, chapter, cache and site partitioning. Images, audio, raw light tables, code and runtime geometry are excluded. Compression preserves triangle counts and does not directly raise GPU frame rate.

## Loading

The [host](host.mjs) keeps one upcoming chapter in addition to the active one. The server only listens on the loopback interface. Opening 127.0.0.1 allows chapters to alternate between 127.0.0.2 and 127.0.0.3 on the same port so Chrome can schedule them separately. The host checks both the source window and origin. A held touch accelerator can keep the previous frame until release. Use `?shared` for the single-site fallback if loopback aliases are blocked. It is selected automatically if the two listeners cannot bind. Chrome can still share GPU and memory resources across sites.

Loading starts earlier in each drive. Scenic chapters [upload textures progressively](prepare-view.mjs) and warm shader programs in small batches. [The server](run.mjs) reuses hashed module paths on each site and revalidates model responses. Build before running the server. Changed source files bypass obsolete packed entries until the next build.

## Six-chapter stress test

Headless Chrome 158.0.8127.108 on the i7-1255U laptop with 16 GB RAM and Iris Xe via ANGLE D3D11. Each run used an 800 × 450 viewport, muted Porsche, Chase and W held. [Travel](travel.mjs) advances the presentation clock by 1,250 ms per callback while Jolt still uses fixed steps. Timings in the table use wall time. The clock acceleration shortens the preload window. These runs stress handoffs. Do not use them to predict normal driving FPS or loading times.

The first three columns time the host's exit message to the first observed callback with a physics tick in the next chapter. The last two measure the largest real requestAnimationFrame gap during the outgoing drive. Each configuration was sampled once, with cache and thermal state uncontrolled. All crossed through Living Wilds and returned to Valdora. No recorded console, page or HTTP errors. The original run did not record peak gaps.

| Crossing | Before, s | Updated shared, s | Updated separate, s | Shared peak, ms | Separate peak, ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Valdora → Celestial | 79.277 | 34.029 | 33.758 | 2,017 | 533 |
| Celestial → Glitched | 16.206 | 20.352 | 22.626 | 1,300 | 400 |
| Glitched → Paper | 0.999 | 1.587 | 12.944 | 20,817 | 1,167 |
| Paper → Lost Ages | 32.025 | 29.078 | 31.108 | 1,033 | 400 |
| Lost Ages → Wilds | 32.479 | 15.928 | 31.025 | 2,717 | 2,283 |
| Wilds → Valdora | 19.404 | 9.183 | 20.281 | 3,017 | 717 |

The separate-site run finished in 293.67 s compared with 353.81 s originally and 316.80 s on the updated shared site. Aggregate exit waits fell from 180.39 s originally to 151.74 s on separate sites. The shared site waited only 110.16 s at exits but also stalled mid-drive. Separate sites reduced peak gaps in every chapter in these two updated runs. Three individual exit waits were longer than in the original. The longest remaining driving gap exceeded two seconds in Lost Ages, enough to trigger the existing pause protection in normal play. The results include changes to model delivery, shader preparation, scene content, frame scheduling and preload distance. They cannot isolate how much each contributed.

[Original trace](evidence-celestial/before-timings.json) · [Updated shared trace](evidence-celestial/shared-timings.json) · [Updated separate trace](evidence-celestial/isolated-timings.json)

## Normal Bifrost crossing

[Approach](evidence-celestial/realtime-bridge.jpg) · [Arrival](evidence-celestial/realtime-arrival.jpg) · [After the fade](evidence-celestial/realtime-divide.jpg) · [Trace](evidence-celestial/realtime-timings.json)

A separate 1280 × 720 Chrome viewport test used actual animation timestamps and the default drawing budget. The car started at the original 13 m Valdora launch. With W held, the Celestial request was sent at 35.964 s, readiness at 84.400 s, exit at 110.582 s and the first observed moving callback at 111.041 s. Preparation took 48.436 s and finished 26.182 s before exit. The 459 ms handoff includes the time covered by the transition. The longest Valdora frame gap measured 833 ms. Capturing the approach adds overhead. This single pass checks time to first motion and does not measure the input latency or typical frame rate of all six chapters.

## Celestial drive performance

Headless Chrome on the same laptop. Each measurement opens a fresh standalone Tour frame, muted, in Chase with Progressive assist. W is held for 2.5 s before at least 8 s of animation callbacks on the opening stretch. The first run goes top to bottom, the second bottom to top. The frames use normal timestamps and advance at 120 Jolt ticks per second without recovery. These measurements exclude preparation of other chapters. See [run 1](evidence-celestial/stars.json) and [run 2](evidence-celestial/repeat-stars.json) for the precise durations, observed sizes, station ranges and tick counts.

| Viewport | Drawing buffer | FPS 1 / 2 | Median ms 1 / 2 | p95 ms 1 / 2 | p99 ms 1 / 2 |
| --- | --- | ---: | ---: | ---: | ---: |
| 720p native | 1280 × 720 | 19.92 / 29.19 | 50.0 / 33.3 | 66.7 / 50.1 | 67.1 / 50.4 |
| [1080p native](evidence-celestial/native-1080.jpg) | 1920 × 1080 | 22.41 / 20.25 | 50.0 / 50.0 | 50.3 / 66.8 | 66.7 / 67.2 |
| 1080p default | 1280 × 720 | 31.37 / 24.70 | 33.3 / 33.4 | 49.8 / 50.2 | 50.1 / 66.6 |

Use the default pixel budget on Iris Xe. Native 1080p is available with `?start=celestial&native` for close inspection. The same 720p internal resolution produced a wide range of results across the tests. Neither sustained 30 FPS at 720p nor 60 FPS at 1080p is established. An isolated preview has less contention than the full Tour.

## Validation

- [Direct preview title](evidence-celestial/direct-title.jpg) and [in-game frame](evidence-celestial/direct-sky.jpg) were captured through the real host. W advanced the car with all four contacts at the sample, resizing to 1920 × 1080 retained a 1280 × 720 drawing buffer and Escape paused. No observed page, HTTP or console errors in that check.
- The Tour build, both chapter TypeScript checks, root build and root tests passed. All 12 Alpine and 18 Celestial tests passed. The packed-byte check and both host configurations passed, including Bifrost fade, retry, held-key release and touch cancellation.
- Six [Jolt road checks](physics.mjs) completed, two each on Celestial, Glitched and Lost Ages with requested entry speeds of 0 and 83 m/s subject to existing limits. No impact or recovery was recorded. Maximum Celestial lateral offset was 0.214 m and there were no airborne ticks there. These simulated runs use preset inputs.
- Repository asset setup verified 14 shared scenes and restored missing ignored working copies. All five original environment checks passed. The new visuals are generated in the browser experiment with a build-time GLB. No Blender scene was edited or re-rendered. The archived scaffold checks cover the existing sources. The packer, live delivery checks and browser drives cover this candidate.

## Repeat the checks

Use Node 24 from the integration worktree. Follow [setup](README.md) first. Serve the build from one terminal, then run each check in another terminal. Use a new label to retain previous test output. The old traces are preserved separately from generated test output.

```powershell
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5272
```

```powershell
$env:TOUR_PORT='5272'
node --test --test-concurrency=1 experiments/dimension-loop/delivery.test.mjs experiments/dimension-loop/host.test.mjs
npm.cmd test --prefix experiments/01-alpine-pass
npm.cmd test --prefix experiments/02-celestial-divide
node experiments/dimension-loop/physics.mjs
node experiments/dimension-loop/look.mjs review 5272
node experiments/dimension-loop/travel.mjs loop 1250 6 5272
node experiments/dimension-loop/travel.mjs crossing 0 1 5272
node experiments/dimension-loop/performance.mjs sky 8 celestial
node experiments/dimension-loop/performance.mjs reversed 8 celestial --reverse
```
