# Living Wilds driving validation • 17 December 2026

[Playable build and commands](README.md) · [Art and engineering review](REPORT.md)

## Measurements on the development laptop

Intel Core i7-1255U, 16 GB installed, Intel Iris Xe, ANGLE Direct3D 11, Chrome 158.0.8127.108, WebGL2. The host reported Windows 11 Home Single Language. These are local headed Chrome runs at device pixel ratio 1. Each run used the same Porsche, default chase camera, original audio backend, controlled input, route seed 2048 and 3.9 km survey. Runs were sequential. These are individual measurements with normal desktop load and shader cache variability. The tests did not control battery mode, temperature or power limits.

| Viewport and render mode | Median internal pixels | Mean FPS | Median / p95 / p99 frame ms | Max ms | Max near return ms |
| --- | --- | ---: | --- | ---: | ---: |
| [1280 × 720 Auto](final-auto.json) | 883 × 497 | 31.18 | 33.3 / 50.1 / 66.6 | 282.5 | 83.4 |
| [1280 × 720 native](final-720.json) | 1280 × 720 | 22.85 | 49.9 / 66.7 / 66.9 | 233.3 | 66.8 |
| [1920 × 1080 native](final-1080.json) | 1920 × 1080 | 17.11 | 66.3 / 83.4 / 83.6 | 283.3 | 83.3 |

| Mode | Session setup s | Mean simulation tick µs | Median JS heap MiB | Median calls / triangles | Synchronous cache misses |
| --- | ---: | ---: | ---: | --- | ---: |
| 720 Auto | 18.58 | 312.7 | 176.2 | 245 / 1,621,509 | 12 |
| 720 native | 14.30 | 247.8 | 171.8 | 405 / 2,167,389 | 11 |
| 1080 native | 14.34 | 286.2 | 185.6 | 407 / 2,219,017 | 8 |

[check.mjs](check.mjs) specializes the existing Phase 6 harness. Frame times use consecutive presented animation timestamps. FPS is the number of such intervals divided by their elapsed seconds. Each pass covers about 89 seconds. The return window spans one second before through two seconds after the graph crossing. The largest gaps were just after the first forest boundary in all three runs. The landscape builds missing data synchronously. Miss counts include startup. Costs are CPU timings around existing simulation work. Heap and renderer counters are sampled every 350 ms and include auxiliary rendering. They do not measure total RAM, process utilization, VRAM or GPU execution time.

For context, the [first native 720 trial](native-720.json) averaged 19.38 FPS with a 3.47 million median triangle count. A [subsequent 720 trial](tuned-720.json) lowered that count but recorded a 1,916.5 ms outlier. [Earlier Auto](auto-720.json) and [1080](native-1080.json) results are retained for traceability. Instance culling, offscreen destination preparation and material revisions changed between trials. The earlier harness did not record the positions of the largest gaps. It would be unsafe to assign every outlier to the portal. The three final runs recorded zero shader compile or link calls during driving. Stable frame delivery remains open. **Auto is the recommended laptop mode.** Native 720p falls below 30 FPS and native 1080p falls well below 60 FPS.

## Route and vehicle

All three controlled drives completed 10,681 simulation ticks through the same eleven physical edges, with no impacts or recoveries. SHA-256 over the telemetry rows excluding tick cost matched across all three runs.

```
0aa8d9cd996565808e57385700c49ddda9c79f6d997db52fcad0f73d27975c50
```

The first Wilds row was tick 473 at 35.69 m/s and the first Valdora row tick 9,460 at 71.49 m/s. World-space displacement across those single ticks was 0.297 m and 0.596 m respectively, consistent with 120 Hz travel. The harness rejects speed discontinuities of 1 m/s or greater across these boundaries. Timed runs do not take screenshots. Browser assertions check car, original audio, worker, graph order, errors, response failures, chunk namespace, native target sizes and retirement on menu return.

## Live entry test

[Playwright drive](play.mjs) · [recorded samples](play.json) · [approach](evidence/drive/approach.jpg) · [activation](evidence/drive/activation.jpg) · [entry](evidence/drive/entry.jpg) · [crossing](evidence/drive/through.jpg) · [wake](evidence/drive/wake.jpg) · [destination](evidence/drive/valdora.jpg)

The live test used 1280 × 720 native, chase camera, keyboard W, assist on and audio off. Activation at 3,065.53 m was still manual. At tick 9,438 the one-shot gate started. Scripted samples covered 72 ticks, or 0.600 simulation seconds. A conflicting S, D, Space and Left Shift chord was pressed at 9,441 and released at 9,443. Entry at 3,083.32 m and the destination side at 3,095.24 m were both locked. At 9,510 the recorded command returned to full W throttle with zero steering, handbrake and boost. Speed was 71.22 m/s just before the lock, 71.52 partway through and 70.91 on the last locked tick. The drive finished in 10,688 ticks with zero impacts, recoveries or reported browser errors.

Early capture tests released the conflicting keys from a delayed render callback. They correctly became active again after the lock, causing a collision. The final harness injects the short chord at the shared sampling boundary in test mode. It records all 72 gated commands, including the nonnegative scripted throttle. The separate input tests hold conflicting commands throughout the lock, check restoration and test expiration, reverse travel, wrong edges, re-entry and injected failure. Standard gamepad and simultaneous touch are simulated through the actual controls class. There was no separate phone transport in this entry. No physical gamepad or phone was tested. A fixed tick duration does not guarantee identical wall time during a browser stall.

## Browser and asset checks

- The lifecycle harness cycled cameras and look controls, changed weather and lighting, resized the viewport, paused and returned home three times. The first implementation retained one additional texture per cycle. After explicitly disposing village resources, post-return counts were 210 geometries and 13 textures each time. The independent Valdora entry returned to 210 and 12 each time. Both tests observed retired workers, empty chunk queues and no browser errors. Stable counters are limited evidence of cleanup.
- 21 live game frames and 26 separate material inspection frames were visually reviewed. An interim inspection change displaced the vegetation culling origin with the hidden car. The corrected inspection camera keeps vegetation centred and omits only the hidden car's road lighting contribution. Normal gameplay uses the original road contact calculation.
- The Vite build warns about large chunks and the Jolt package's browser-externalized Node module. The installed Chrome runs loaded the WASM and completed the route. No new dependencies or package changes were needed.
- The longest single continuous drive measured here lasted about 89 seconds. Multiple complete passes and repeated menu returns exercise route stability and teardown. There was no hours-long endurance run, full six-world loop, physical-device certification or public deployment.

## Reproducible checks

| Check | Result |
| --- | --- |
| Node 24, project TypeScript and isolated Vite build | Passed |
| `node --test entry.test.mjs verify.test.mjs` | 8 passed. Includes deterministic scatter, bank limits, graph seams, source integrity, GLB attributes and device gating. |
| Ribbon vs Jolt | 46,800 ray hits, worst height error 0.00004374 m rounded up. All surveyed road vertices compared and no rail, hard works or sign packets found. |
| [Blender 5.2.5 LTS readback](library.json) | 41 named meshes matched the GLB. All have active UVs, material and collection, finite positions and UV values. Eight packed colour images in Blender. Sixteen external WebPs total 5,383,974 bytes. |
| Playwright | Full live drive, three final controlled runs, Wilds and Valdora lifecycle checks passed. No browser console errors, uncaught exceptions or HTTP failures reported by these runs. |
| Inspection camera | 26 captures re-rendered after the inspection-only correction. No additional timed pass after that correction. |
| Repository | `npm run assets:setup` verified 14 shared scenes and created zero working copies. `npm run assets:check` passed for all five studies. Root build and `npm test` passed with five route tests and two Chromium tests. |

Use [README](README.md) to reproduce the browser tests. To repeat the read-only Blender audit with a local editable copy available, run from this directory

```powershell
& E:/Blender/blender.exe -b --factory-startup --disable-autoexec -t 3 LivingGates.blend --python-exit-code 1 -P inspect_library.py
```

The readback writes library.json and never saves the scene. Blender work used the background CLI. A live Blender Agent Studio bridge was unavailable. The source scenes, track layouts, Jolt code, existing Porsche, camera implementation and audio assets were left in place.
