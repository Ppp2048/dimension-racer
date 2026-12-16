# Drive validation · 16 December 2026

[Play the built demo](http://127.0.0.1:5198/) after starting the local preview. See [architecture and commands](README.md). Evidence here is for an isolated procedural driving scene.

![Choosing the JX route](evidence/junction.png)

## What passed

- Jolt contact checks sampled every lane at 0.75 m intervals across the five seed 2048 circuits. At each point the test required a surface within 9 cm of the expected ray depth and a normal with Y above 0.94. Each world completed at least eight assisted junction transitions in 6,400 steps.
- On Living Wilds, the assisted perimeter sequence was J2 → J1 → J8 → J7 → J6 → J5 → J4 → J3 → J2. The shortcut replaced J8 with JX, taking a roughly 96° turn at J1. The two drives merged at J7 and returned to J2. Both used physical steering and wheel forces. Chassis height ranged from 8.74 to 12.78 m. Neither required a reset or lost all four positive wheel loads. Individual wheels can unload.
- With assist off, two seconds of acceleration reached 12.77 m/s. Holding the reverse pedal then reduced speed below 0.1 m/s in about 1.5 s and reached −4.34 m/s at five seconds. Over a matched 71-step steering input, peak lateral speed was 0.33 m/s with grip and 3.05 m/s with the handbrake. Peak yaw rates were 0.94 and 1.87 rad/s. This demonstrates a controllable input for initiating slip. Sustained balanced drifting is unproven.
- A deliberate unassisted steering input caused a barrier strike. The impact indicator peaked at 5.43 m/s. This proxy subtracts 0.45 m/s from the magnitude of each step's velocity change, flooring at zero. The chassis stayed inside the 5 m centreline tolerance. This test does not cover all angles or high-speed tunnelling.
- The 900-second accelerated simulation at 120 Hz completed 108,000 physics steps, 14,961 m and 167 transitions with periodic hub choices. Peak speed was 20.64 m/s. Wheel ray lengths ranged from 0.664 to 0.820 m. No recoveries, hard impacts or fully unloaded steps were observed. This checks repeatability over simulated time. It does not profile thermal throttling or a 15-minute rendered session.
- Playwright used real keyboard events to select JX, accelerate into the chosen branch, brake, reverse, switch assist off, recover and pause. It also changed the viewport, dimension and seed. The [start](evidence/start.png), [approach](evidence/junction.png), [shortcut](evidence/shortcut.png) and [Celestial Divide seed 124](evidence/celestial.png) were captured outside the timed runs.

## Browser performance

Windows 11 Home Single Language as reported by Node, Intel Core i7-1255U, 16 GB installed (15.72 GiB reported), Intel Iris Xe through ANGLE Direct3D 11 and local Chrome 158.0.8127.108. Playwright ran the compiled WebGL2 site in headless Chrome. Camera, shadows, assist and scene complexity were the same at both resolutions, with pixel ratio 1.

Each reading used one fresh page, a short idle warm-up, key 1 for JX and W for 60 seconds. The browser drove through hills, the shortcut, merge and outer loop. Browser timing uses consecutive requestAnimationFrame callbacks, including the chase camera and HUD. Percentiles use nearest rank. Main thread usage is the change in Chrome Performance TaskDuration thread ticks divided by elapsed wall time, relative to one core. Simulation timing includes the controller, route tracking and Jolt step loop, sampled with performance.now. Memory is post-collection JS heap and backing storage from Runtime.getHeapUsage. It includes telemetry buffers but omits parts of WASM, native process and graphics memory.

| Build | Viewport | FPS | Mean ms | P95 ms | P99 ms | Frames >25 ms | Main thread % of one core | Simulation µs/step |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Initial | 1920 × 1080 | 56.44 | 17.72 | 33.2 | 33.7 | 213 | 41.41 | 420 |
| Initial | 1280 × 720 | 60.00 | 16.67 | 16.9 | 17.1 | 0 | 25.90 | 286 |
| Updated | 1920 × 1080 | 60.00 | 16.67 | 16.9 | 17.0 | 0 | 22.73 | 303 |
| Updated | 1280 × 720 | 60.00 | 16.67 | 17.0 | 17.1 | 0 | 21.10 | 304 |

[Initial data](evidence/initial.json) and [updated data](evidence/performance.json) include the timer bounds, renderer, step counts and memory readings. Each updated drive covered about 914 m and ten junctions, with no recovery or hard collision. The 1080p run used 7,208 simulation ticks, the 720p run 7,205. Frame collection brackets the timed input and includes a few intervals around the browser calls. JS heap at 1080p rose from 12.60 to 13.01 MiB, and backing storage stayed near 15.91 MiB. At 720p heap went from 12.59 to 13.01 MiB and backing storage stayed near 15.91 MiB.

The update merged static car parts by material, culled back faces on solid scenery, removed degenerate tree triangles, drew the road before distant scenery and the sky last, and limited minimap updates to 24 Hz. The full 3D view still renders at browser cadence. The updated readings meet the provisional targets in this lightweight test. Single passes cannot isolate individual changes or control laptop power state, browser scheduling, background load or thermal effects. They measure browser frame callbacks rather than physical display presentation. They do not predict performance with authored worlds, additional cars or other gameplay systems.

The compiled JavaScript includes Jolt's single-thread WASM compatibility module and Three.js. Vite warns about the roughly 4.14 MB minified chunk (about 1.10 MB gzip) and a browser-externalized Node-only import. Both the driving checks and the instrumented trial ran in Chrome.
