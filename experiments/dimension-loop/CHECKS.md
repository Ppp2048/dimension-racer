# Six-chapter Jolt Tour · verification

For the updated build see [Celestial art, Bifrost, meshoptimizer and chapter timing](CELESTIAL.md). The Valdora samples below describe the previous build.

[Start and build](README.md) · [Previous mixed-controller experiment](CHECKS-MIXED.md)

## Valdora on the laptop

Windows, i7-1255U, 16 GB RAM, Intel Iris Xe via ANGLE Direct3D 11, visible Chrome 158.0.8127.108. Each sample opens the built Valdora chapter in a fresh frame with the same Tour entry message. The Porsche starts at the original 13 m launch in Chase view, muted, with assist on. Playwright holds W, allows a 2.5 s warm-up and measures consecutive requestAnimationFrame timestamps over at least 12 s. No time acceleration or camera shortcuts. Native uses DPR 1 and checks the actual internal buffer. Adaptive uses the same 1080p viewport with the automatic drawing budget.

| Viewport | Sampled internal size | FPS | Median ms | p95 ms | p99 ms | Frames | Jolt ticks |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [1280 × 720 native](evidence-jolt/valdora-720-native.jpg) | 1280 × 720 | 9.47 | 83.8 | 216.6 | 400.1 | 114 | 1,444 |
| [1920 × 1080 native](evidence-jolt/valdora-1080-native.jpg) | 1920 × 1080 | 4.38 | 233.2 | 449.8 | 599.9 | 53 | 1,453 |
| [1920 × 1080 adaptive](evidence-jolt/valdora-1080-auto.jpg) | 854 × 480 | 10.18 | 82.6 | 266.0 | 333.8 | 124 | 1,461 |

[Final raw measurements](evidence-jolt/lens.json) · [Original launch with the lighter pass](evidence-jolt/spawn.jpg) · [Same launch with full optics](evidence-jolt/spawn-full-optics.jpg)

All three moving samples advanced at approximately 120 simulation ticks per second with zero recoveries, failed HTTP responses or browser errors. The performance target remains unmet. The earlier [windowed sample with full optics](evidence-jolt/window.json) recorded 7.57, 5.61 and 7.31 FPS respectively. This run improved the 720p and adaptive readings while native 1080p was slower. The reduced profile keeps the low-resolution atmosphere and colour grade, drops the temporal history, glare and motion blur passes, uses half-size distant atlases, and staggers paint and wet-road reflections. Fine edges can shimmer more.

These are single short samples of the launch and first viaduct. They exclude loading, preloads, later chapters and sustained thermal effects. The laptop was on battery and the Balanced power plan. Available memory varied during the session, reaching approximately 1 GB free in a headless run. Each interval measures browser callback cadence, including system contention. It does not isolate GPU time. Avoid attributing the difference to one code change. The earlier [initial](evidence-jolt/before-headless.json) and [first budget](evidence-jolt/laptop-headless.json) headless traces are exploratory only. A paused startup attempt was discarded. Repeat on AC with other heavy applications idle before choosing a default for release.

## Route and physics

- One assisted Porsche run went from Valdora through Bifrost, [Celestial Divide](evidence-jolt/celestial.jpg), [Glitched Reality](evidence-jolt/glitched.jpg), [Unfinished World](evidence-jolt/paper.jpg), [Lost Ages](evidence-jolt/ages.jpg) and [Living Wilds](evidence-jolt/wilds.jpg), then [returned to Valdora](evidence-jolt/return.jpg) at about 50.6 m/s. W was held across the entire loop. The check sampled vehicle identity, four spinning wheels, steering and suspension data, moving handoffs, recoveries, errors, steering and braking on return, frame disposal and resizing. It passed with the Jolt adapters before the final Valdora paint refresh and lens adjustments.
- This integration run used accelerated presentation timestamps at 600 × 338. It verifies route order and driving behaviour. Loading cards can remain visible on slow handoffs. It provides no real-time FPS estimate. One earlier run timed out on the first transition. A longer test progress deadline accommodated chapter loading.
- The separate road checks use the actual Progressive Jolt session. Celestial Divide, Glitched Reality and Lost Ages each finished from rest and with an incoming speed request of 83 m/s, limited at entry by the receiving route. The six runs reported zero impacts and zero recoveries. A coordinate offset corrected a spurious recovery below the simulation plane in Celestial Divide. All authored draw coordinates stay unchanged.
- In the final build the [911](evidence-jolt/bridge-0.jpg), [Obsidian GT](evidence-jolt/bridge-1.jpg) and [Velocity SP–01](evidence-jolt/bridge-2.jpg) each started in the original Chase view at 13 m, reached Bifrost at about 3,798 m under Jolt assist, and reported four rotating wheels with valid suspension positions. These accelerated checks held the presentation clock at the portal for inspection. The optional cars were checked on this first segment only.
- The host test covers stale senders, release during loading, retry, model changes and cancellation of a carried accelerator. The keyboard was exercised in Chrome. Physical controllers, touch hardware, live audio, manual off-centre exits and sustained multi-lap performance remain unverified.

## Repository checks

The two Vite Tour entry points built, and both passed TypeScript with --noEmit. The root build, five route tests, two Playwright tests and the host messaging test passed. The bundler warned about large chunks. The production src directory has no diff.

## Reproduce

Start the local server as described in the [README](README.md). Run checks sequentially from the integration worktree. The last command opens a Chrome window. Leave it focused during the sample. Evidence from these commands goes under test-results.

```powershell
node experiments/dimension-loop/physics.mjs
node --test experiments/dimension-loop/host.test.mjs
node experiments/dimension-loop/verify.mjs 0
node experiments/dimension-loop/verify.mjs 0 --bridge
node experiments/dimension-loop/verify.mjs 1 --bridge
node experiments/dimension-loop/verify.mjs 2 --bridge
node experiments/dimension-loop/performance.mjs repeat 12 valdora --headed
```
