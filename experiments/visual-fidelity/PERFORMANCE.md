# Measured results · Chrome on Iris Xe

One full 3.9 km controlled drive per configuration, in visible Chrome 158.0.8127.108 on Windows 11 Home Single Language, Intel i7-1255U, 16 GB RAM and Intel Iris Xe via D3D11 ANGLE. Baseline A, seed 2048, chase camera, original audio, afternoon after rain, no capture or explicit frame limit. Fresh browser per run. The laptop ran them sequentially. Cache and power conditions can differ. These are whole-course measurements, not extended thermal tests.

| Metric | Native 720p | Native 1080p | Initial Auto 720p | Revised Auto 720p |
|---|---:|---:|---:|---:|
| Raw evidence | [JSON](native-720.json) | [JSON](native-1080.json) | [JSON](auto-720.json) | [JSON](tuned-720.json) |
| Presented intervals | 3704 | 1605 | 2164 | 2800 |
| Elapsed seconds | 88.80 | 88.83 | 88.80 | 88.78 |
| Average FPS | 41.71 | 18.07 | 24.37 | 31.54 |
| Frame ms p50 / p95 / p99 / max | 16.8 / 49.9 / 50.3 / 100.1 | 50.1 / 83.4 / 99.9 / 133.6 | 33.4 / 66.7 / 83.4 / 266.6 | 33.3 / 50.1 / 66.7 / 150.1 |
| Over 50 ms | 92 | 873 | 472 | 234 |
| Median internal width × height | 1280 × 720 | 1920 × 1080 | 1216 × 684 | 883 × 497 |
| Draw calls median / maximum | 407 / 592 | 411 / 590 | 382 / 577 | 351 / 551 |
| Triangles median / maximum | 1881954 / 2648155 | 1921696 / 2701257 | 1821996 / 2646618 | 1476837 / 2559829 |
| Textures / geometries peak | 49 / 351 | 49 / 351 | 49 / 356 | 49 / 356 |
| Peak sampled JS heap MiB | 196.6 | 201.8 | 201.7 | 225.5 |
| Page ready / start to driving s | 1.13 / 8.61 | 1.40 / 11.80 | 1.90 / 17.50 | 1.26 / 8.41 |
| Warmup within start s | 5.09 | 6.85 | 10.15 | 5.00 |
| Compile and link calls total / in motion | 225 / 6 | 225 / 6 | 219 / 0 | 219 / 0 |
| Longest compile or link API call ms | 106.8 | 0.3 | 0.3 | 0.2 |
| Pending work p95 / max | 0 / 32 | 3 / 32 | 3 / 32 | 0 / 32 |
| Max chunks / synchronous cache misses | 19 / 10 | 19 / 15 | 19 / 12 | 19 / 12 |
| Shadow updates · median / p95 CPU ms | 372 · 2.4 / 4.3 | 344 · 4.3 / 6.9 | 365 · 3.4 / 5.5 | 368 · 3.1 / 5.8 |
| Wet mirror updates · median / p95 CPU ms | 3706 · 5.2 / 9.9 | 1607 · 10.0 / 16.7 | 1781 · 8.8 / 15.1 | 1416 · 7.4 / 15.2 |
| Cube probe updates · median / p95 CPU ms | 3252 · 0.9 / 2.0 | 1579 · 1.4 / 3.0 | 1680 · 1.3 / 2.4 | 1329 · 1.3 / 2.5 |
| Menu geometries / textures after exit | 210 / 13 | 210 / 13 | 210 / 13 | 210 / 13 |

Each trace matches the original Phase 5 digest excluding per-tick timing. All four finished in 10,653 fixed ticks, touching all ten edges with zero recorded impacts or recoveries. Phase 5 historically measured 31.42 and 30.47 FPS in headless Chrome. Window mode, cache and thermal conditions differ, so the difference cannot be attributed solely to rendering code.

Intervals are differences of presented animation timestamps. The samples of renderer.info, memory and queue occupancy are approximately 350 ms apart. The queue includes cached work awaiting filtering, with at most one packet in flight. The synchronous fallback count includes startup. CPU timers include WebGL submission and possible driver blocking. They are neither isolated GPU times nor additive frame costs. The per-pass summaries include the initial setup draw. Compile and link wrappers measure blocking API time, including startup. Asynchronous compiler and first-use driver stalls cannot be separated from other frame stalls.

The 17 source images would occupy approximately 332.08 MiB as RGBA8 with full mip chains. This is a calculated storage budget, not measured VRAM. It excludes binary textures, the car, generated resources and render targets. Browser texture counts and JS heap estimates cannot establish driver allocation.

The initial Auto plan targeted 30 Hz and often stayed close to native. Revised Auto requests a 45 Hz budget with the upstream resolution controller and caps internal scale at .925 and roughly 780,000 pixels subject to its floor. This permits the source scheduler to alternate reflection work when motion allows. The native option and fixed presets are independent of this adjustment. Neither adjustment changes terrain coverage or source texture resolution.
