# Isolated vehicle dynamics comparison

**Recommendation for the next handling prototype — single-threaded Jolt.** It took about 43% of the main-thread CPU time per step of Rapier for this particular controller. The two responded almost identically. Rapier initialized faster and used slightly less measured storage. Both left ample time in a 120 Hz budget on this small track. Keep the selection provisional until an articulated or ray-wheel test on slopes and junction seams.

[Measurements](results.json) · [Identical controller and adapters](bench.mjs) · [Runner](run.mjs). From experiments/refinement run `npm ci --prefix physics --ignore-scripts`, then `node physics/run.mjs`. Only the nested test directory contains the engine packages. No production import, renderer or gameplay changes.

## Method

Local Chrome 158.0.8127.108 on the target laptop. The server binds to loopback, serves only the benchmark and two local compatibility bundles, disables HTTP caching and terminates at the end. Each page loads one engine and closes before the next. The order is J, R, R, J, J, R. Three startup samples per engine, one warm-up run per page and ten timed runs per page. Medians below are from three pages. Browser-wide compilation caching and power state were uncontrolled.

The shared course is a 270 × 18 m flat straight with rigid side walls. The 1,200 kg chassis is 4 × 1.8 × 0.5 m with 2.66 m wheelbase and 1.56 m track width. Each engine resolves gravity and box contact. Ground friction, body damping and bounce are zero. Four identical scripted tyre impulses provide acceleration, lateral grip, a cosine steering input and braking. The slip response is limited to 8 m/s². It uses a chassis height threshold to gate the impulses. This is a flat-road handling surrogate. It has no suspension, independent wheel bodies or native vehicle controllers. It does not test hills, rollovers, wall impacts, lap routing or racing AI.

Each run simulates 12 s at 120 Hz. Chrome DevTools Performance thread ticks measure task CPU across 14,400 steps per batch including the JavaScript and binding work. The wall timer covers the same ten trials. Heap and backing-store deltas come from Runtime.getHeapUsage after collection relative to the empty harness. These metrics omit parts of WASM and native memory. No claim about process RSS or total laptop RAM.

| Metric | Jolt 1.1.2 | Rapier 0.21.0 |
|---|---:|---:|
| Single-file module, decimal MB | 3.24 | 4.34 |
| Import, initialization and world creation | 333.5 ms | 176.4 ms |
| Median batch CPU | 513.2 ms | 1196.0 ms |
| Mean CPU per step in median batch | 35.6 µs | 83.1 µs |
| Median batch wall time | 565.6 ms | 1210.1 ms |
| JS heap increase | 5.55 MiB | 5.26 MiB |
| Backing store increase | 4.83 MiB | 4.14 MiB |
| Peak longitudinal speed | 19.8731 m/s | 19.8731 m/s |
| Peak lateral excursion | 0.79025 m | 0.79035 m |
| Peak yaw rate | 0.39177 rad/s | 0.39177 rad/s |
| Distance to below 0.1 m/s | 24.04943 m | 24.04955 m |
| Settled centre height | 0.25000 m | 0.24988 m |
| Departures beyond ±7.7 m | 0 | 0 |

No trial diverged. End distance variation within each batch was zero at recorded precision. Submillimetre differences on this lane do not establish differences in feel. Jolt requires explicit layer filters, native wrappers and lifetime management. The test reuses vectors and disposes of the entire WASM realm at page close. A persistent application would require explicit cleanup. Rapier's higher-level world setup is shorter. Its [raycast vehicle controller](https://rapier.rs/javascript3d/classes/DynamicRayCastVehicleController.html) could change both development time and handling results.

[Jolt's browser builds](https://github.com/jrouwe/JoltPhysics.js) include separate threaded and single-threaded variants. This test used single-thread compatibility builds. For a threaded deployment plan for workers, a secure context, cross-origin isolation and resource-policy compatibility. Typically set Cross-Origin-Opener-Policy to same-origin and Cross-Origin-Embedder-Policy to require-corp, then verify crossOriginIsolated before choosing a threaded build. See [MDN shared memory](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer) and [Emscripten pthread guidance](https://emscripten.org/docs/porting/pthreads.html). No server headers were changed in the game. Threaded performance was not measured.
