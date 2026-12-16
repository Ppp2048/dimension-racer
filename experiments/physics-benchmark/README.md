# Dynamics Lab · Rapier 3D and Jolt Physics

**Recommendation for Dimension Racer — use single-thread Jolt as the lead production candidate for a custom four-wheel controller.** On the Iris Xe laptop, both engines delivered about 60 FPS. Jolt took 37% less CPU per simulated step, had a 42% smaller compressed engine chunk and started about 83 ms faster on average. Rapier had a simpler adapter and lower measured memory deltas. The absolute step saving is just 19 µs for this one car. It cannot establish a visible frame-rate advantage.

Keep the adapter boundary until a longer test covers real track seams, high-speed angled impacts, transitions and sustained memory use. Reconsider Rapier if reducing integration effort matters more or its native vehicle controller replaces the shared one. Neither engine was integrated into production.

![Dashboard with recorded 1080p comparison](screenshots/dashboard.png)

## Reproduce

Use Node 24, npm and installed desktop Chrome. From the repository root, install the shared toolchain and Three.js once. Both engine packages are pinned only in this directory. The experiment uses no environment assets or network services at runtime.

```sh
npm ci
cd experiments/physics-benchmark
npm ci --ignore-scripts
npm test
npm run dev
```

Open [the dashboard](http://127.0.0.1:5195/). Switch resolution to inspect recorded results. Choose an engine and run the trial in a foreground tab. The live reading uses the current viewport and browser load. It does not replace the full-resolution measurements. The export includes the raw frame intervals.

- `npm test` builds with strict TypeScript and Vite, runs three handling trials per engine, checks repeatability and physical bounds, captures matched views, switches resolutions and runs both engines on the dashboard. Screenshots go to ignored `test-results/`. Reviewed captures are in [screenshots](screenshots/).
- `npm run measure` builds, checks both engines, then runs eight timed trials serially in headless Chrome. It replaces [public/results.json](public/results.json) only after all runs pass. Save previous data before repeating. Use AC power and close unnecessary apps for comparisons. Allow several minutes.
- `npm run build` followed by `npm run preview` serves the compiled dashboard on [port 5196](http://127.0.0.1:5196/). Rebuild after measuring to include the new JSON. Vite reports large lazy chunks and externalizes Jolt's Node-only import. Both browser paths were tested.
- If desktop Chrome is unavailable, install Playwright Chromium from the root and set `BENCH_BROWSER=chromium` in your shell. Record the changed browser separately.

## Shared experiment

[model.ts](model.ts) owns the course, controls, suspension and metrics. Only [rapier.ts](rapier.ts) and [jolt.ts](jolt.ts) know engine APIs. [main.ts](main.ts) loads one adapter on demand and advances an elapsed-time accumulator in 1/120 s increments. [view.ts](view.ts) draws the current state from a fixed offset behind the car. [run.mjs](run.mjs) orchestrates the compiled site through Playwright and Chrome DevTools. Page teardown isolates the timed samples, including WASM lifetimes. The interactive dashboard disposes the prior world when switching.

Both engines use Y up, +Z travel, 9.81 m/s² gravity, zero body damping, zero collider friction and restitution, sleeping disabled and engine-default discrete contact solvers. The chassis is a 1,200 kg box measuring 1.82 × 0.48 × 4 m. Four independently sprung wheel positions have 2.66 m wheelbase and 1.6 m track. The 0.33 m wheels are visual proxies. Each uses its engine's downward ray query excluding the chassis. Spring reach is 0.81 m, stiffness 34 kN/m and damping 3.7 kN·s/m. The shared model uses the known surface grade for its normal, applies spring and tyre impulses at the hit point, and limits combined tyre force to 1.15 times normal load. No native vehicle controllers, rotating tyre rigid bodies, drivetrain or assist features.

Each 14.5 s trial contains 1,740 steps on a new placeholder course. No authored track or route graph was changed.

1. Accelerate from rest with a 4.2 m/s² demand for 5.5 s. The 18 m wide lane climbs a 10% grade between Z 18 and 42 m, crosses a 2.4 m plateau and descends at 10% between Z 62 and 86 m.
2. Steer the front wheels through a two-second sinusoid starting at 4.2 s with 0.065 rad amplitude. This is an open-loop lane change over the crest and descent. There is no path-following correction.
3. Coast, then brake at 7.5 s with up to 8 m/s² demand. Measure forward Z displacement until speed falls below 0.1 m/s.
4. At 11.5 s reset to a separate head-on impact from 24 m away at 14 m/s. A full-width static box starts at Z 168 m. Measure velocity loss, maximum nose overlap and residual speed. The abrupt reposition is intentional.

## Measurements on 16 December 2026

Intel Core i7-1255U, 12 logical processors, 16 GB installed (15.72 GiB reported), Intel Iris Xe through ANGLE Direct3D 11, Windows 11 Home Single Language as reported by Node, Chrome 158.0.8127.108. These are WebGL2 browser viewport measurements at pixel ratio 1. The lightweight scene contains a single vehicle, static boxes and decorative geometry. No environment GLBs, networking, AI or mobile input.

The two passes at each resolution used opposite engine orders. The sequence was 1080p R/J, 720p J/R, 1080p J/R, 720p R/J. All entries below are arithmetic means of per-page metrics. The sample is too small for statistical significance. The session did not control power mode, background activity, temperatures or the browser compilation cache.

| Resolution | Engine | FPS | Mean ms | P95 ms | Main thread, % of one core | Chrome CPU, cores | CPU µs/step | Startup ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1920 × 1080 | Rapier | 59.965 | 16.676 | 16.90 | 11.42 | 0.616 | 53.56 | 332.2 |
| 1920 × 1080 | Jolt | 59.963 | 16.677 | 16.95 | 10.23 | 0.496 | 33.87 | 234.4 |
| 1280 × 720 | Rapier | 60.000 | 16.667 | 17.00 | 11.02 | 0.504 | 51.24 | 322.2 |
| 1280 × 720 | Jolt | 59.999 | 16.667 | 16.95 | 9.50 | 0.447 | 32.30 | 255.0 |

- Frame intervals are requestAnimationFrame timestamps during the complete timed drive. FPS equals frame count divided by elapsed time. P95 uses nearest rank per run. Across both passes each engine had one interval over 25 ms at 1080p and zero at 720p. The near-60 Hz cadence limits FPS comparisons. These figures describe callback pacing, not GPU completion or display latency.
- Startup covers the local uncached HTTP dynamic import, WASM initialization, world creation and initial query synchronization. The shared Three.js scene was already loaded. The heavy engine chunks were loaded separately. Server responses used no-store and no compression.
- Each page warms up for one trial, then runs six trials without drawing. CPU per step uses the change in Chrome Performance TaskDuration with thread ticks over these 10,440 steps, including the controller, binding calls and telemetry. Across four pages per engine, batch CPU averaged 52.40 µs for Rapier and 33.09 µs for Jolt. Corresponding wall times were 52.79 and 33.35 µs/step.
- For the separate rendered trial, main-thread usage divides the same thread counter by elapsed wall time. Chrome CPU sums process CPU time deltas via SystemInfo and divides by wall seconds. One core means one logical processor fully busy. This estimate includes browser overhead and can be affected by process churn. It is not a machine-wide utilization reading.

### Memory, download and integration

| Metric across four pages per engine | Rapier 0.21.0 | Jolt 1.1.2 |
|---|---:|---:|
| Startup mean | 327.2 ms | 244.7 ms |
| JS heap increase | 5.73 MiB | 6.01 MiB |
| Backing storage increase | 4.14 MiB | 5.16 MiB |
| Embedded WASM | 3.082 MB | 2.028 MB |
| Engine chunk | 4.334 MB | 3.579 MB |
| Engine chunk gzip | 1.645 MB | 0.947 MB |
| Nonblank adapter lines | 41 | 79 |

Heap and backing storage use Runtime.getHeapUsage after explicit collection, comparing the end of the drive with the same loaded scene before engine import. The raw data includes a post-warmup reading. These counters omit some native, WASM and GPU allocations and cannot establish total RAM use or rule out leaks. WASM sizes are the byte lengths passed to WebAssembly during an untimed probe. The Vite chunks already include these bytes. Node gzip estimates compressed payload without shared renderer code. File sizes use decimal MB. Build hashes may slightly change compressed sizes.

Rapier supplies world and collider helpers, query flags and a single world disposal call. Jolt requires explicit collision layers, filters, query collectors and native wrapper ownership. Nonblank adapter lines quantify the amount of glue here, without implying a specific development time. Jolt's startup advantage here differs from the [older flat-lane test](../refinement/physics/COMPARISON.md). The fixtures, packaging, startup boundaries and session differ. Retest under the target deployment cache and network policy.

### Vehicle response

Each engine returned identical handling metrics across its four timed pages. The checks also constrain peak speed, height, steering, roll, pitch, suspension travel, braking and barrier response. The bounds are regression checks for this fixture, not production safety thresholds.

| Metric | Rapier | Jolt |
|---|---:|---:|
| Peak speed, m/s | 20.612 | 20.616 |
| Peak centre height, m | 3.256 | 3.253 |
| Maximum lateral excursion, m | 3.583 | 3.654 |
| Peak yaw rate, rad/s | 0.734 | 0.742 |
| Peak lateral / longitudinal tilt, degrees | 5.62 / 9.71 | 5.71 / 9.57 |
| Maximum compression, m | 0.208 | 0.210 |
| Time without positive spring load | 267 ms | 250 ms |
| Off-track ticks | 0 | 0 |
| Stop distance, m | 28.755 | 28.750 |
| Largest one-step impact speed loss, m/s | 14.43 | 14.10 |
| Nose overlap, cm | 4.46 | 5.04 |
| Speed at end of impact trial, m/s | 0.434 | 0.096 |

Tilt uses the body up vector projected into world XY and ZY. The track check uses centre X plus chassis half-width. Nose overlap uses centre Z plus half-length. These are simple proxies for a mostly forward-facing car. Neither engine crossed the barrier. Both briefly unloaded over the sharp crest. Smooth the grade transitions and retune suspension before using this as a handling reference. Rapier showed marginally less overlap, Jolt less residual motion. Neither result alone establishes superior collision behavior.

| Matched step | Rapier | Jolt |
|---|---|---|
| 417 · climb | [View](screenshots/rapier-grade.png) | [View](screenshots/jolt-grade.png) |
| 635 · turn | [View](screenshots/rapier-turn.png) | [View](screenshots/jolt-turn.png) |
| 1575 · impact | [View](screenshots/rapier-impact.png) | [View](screenshots/jolt-impact.png) |

Next compare continuous collision detection, cambered turns and mesh junctions, then multiple active vehicles and repeated world disposal. Test real input latency and long-session stability before locking the production engine.
