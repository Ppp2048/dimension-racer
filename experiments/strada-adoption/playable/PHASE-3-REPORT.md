# Phase 3 · Handling Lab

**Keep A as the handling default and keep the original mixer available as the preferred production candidate.** B slightly reduced path error on the assisted circuit but weakened response to a short steering input. The six-cylinder AudioWorklet is playable. Chrome reported more underruns with it than with the original mixer. Both need listening and longer device tests before release.

[Launch and replay](README.md) · [Browser data](performance.json) · [DSP measurements](dsp-results.json) · [Source and licences](PROVENANCE.md)

## What changed

This is a standalone local Vite entry based on `38c864eb7e9ba3348a634999376d26dff800de36`. It imports the Stage 1 controller and pacer, Stage 2 physical test roads and Candidate, original Jolt Drive, and presentation Run, graphics, Porsche, camera and Powertrain. No production code, art, graph, portal, camera or existing audio file changed. The comparative UI, recorder, independent audio adapter and tests live here. There is no runtime reference checkout dependency.

A leaves the Drive vehicle untouched. B binds the exact Candidate on the same newly placed Jolt body and mirrors its initial yaw and wheel lengths. Each start builds a fresh world. The same road, seed, assist setting, initial velocity and chase view apply. Both see the wet section and matching visual conditions. Only B accepts a wet grip factor, as in Stage 2. Guidance changes the applied pedal and rack commands in response to the car. An identical **driver request** does not force identical wheel forces.

The recorder stores one input per 1/120 s tick, including slide, boost, assist, route choice and recovery. Exported JSON aligns inputs, edge IDs and telemetry rows by index. Column names are embedded. Yaw is world vertical spin. Offset is horizontal distance to the current directed lane. Slip is absolute body sideslip with peak statistics above 2 m/s. Lateral acceleration projects the world velocity difference onto the horizontal car side. Impacts can spike this estimate. Recovery commands zero that sample. Suspension values are reach minus ray distance in metres. Brake distance integrates speed over the last forward service-brake interval, including guided braking. It is not necessarily a full stop. The display, timers and RMS use simulation ticks. The driver can compare different recordings, but the matched indicator requires identical serialized commands and the same effective backend.

## Driving result

For each car, all six browser runs produced the same SHA-256 of edge IDs and all recorded telemetry except variable execution time. Each used exactly 1,440 verified identical inputs, with W held, assist enabled, no boost, no route override, seed 2048 and the Living Wilds circuit. The car took the default branch. No recoveries or impact events occurred.

| First 12 simulated seconds | A | B |
|---|---:|---:|
| Peak km/h | 73.861 | 73.860 |
| RMS centre offset, m | 0.3545 | 0.3401 |
| Peak yaw, rad/s | 0.6535 | 0.6507 |
| Peak slip, degrees | 2.209 | 1.877 |
| Last guided braking interval, m | 5.569 | 5.568 |

The 14 mm RMS advantage is small. The [Stage 2 pulse](../PHYSICS-REPORT.md) produced 0.722 versus 0.540 rad/s peak yaw, a roughly 25% reduction in response. Browser sessions reproduced the earlier end speeds, peak yaw, recovery counts and impact proxies on all 12 sections for A and B. The B bundle changes several variables. A blind driver preference trial and separate tuning tests are still needed. These results support keeping B selectable for evaluation.

## Browser measurements

Windows 11 Home Single Language, Intel Core i7-1255U, 16 GB installed, Intel Iris Xe via ANGLE Direct3D 11. Headless Chrome 158.0.8127.108, local built Vite preview, fresh page and context per run, Porsche verified, chase view, DPR 1. Each native drawing buffer was asserted at 1280 × 720 or 1920 × 1080. No dynamic resolution or render cap in this matrix. The default interactive pixel cap is excluded.

One run per cell in alternating order. The first 240 ticks warm the scene. The following approximately ten seconds supply the timing distributions. Triplets are median / p95 / p99 by nearest rank. FPS derives from rAF timestamps with a draw submitted on each callback. Main is callback wall time through simulation, submission, audio and HUD work. Tick includes Run.step, Powertrain and presentation bookkeeping. Submit is audio delivery and clearing event latches, including timer overhead even when off. Chrome clocks here resolve roughly 100 µs. Heap is end-of-run JS heap in MiB, excluding GPU and full process usage. Load / init are navigation-to-ready and Start-to-running in ms, before first drawn frame. Init overlaps sound setup and Jolt. Original bank preparation can continue after start. Underruns are Chrome playbackStats events / total ms over the whole audio context lifetime, including startup, separate from the warmed timing window.

| Height | Car | Sound | FPS | Frame ms | Main ms | Tick µs | Submit µs | Heap | Load / init | Underruns / ms |
|---|---|---|---:|---|---|---|---|---:|---|---|
| 720 | A | off | 60.00 | 16.7/16.8/16.8 | 3.6/5.6/6.7 | 200/400/500 | 0/0/100 | 71.0 | 1636 / 402 | — |
| 720 | A | worklet | 60.00 | 16.7/16.8/16.8 | 3.8/6.6/8.1 | 200/400/600 | 100/200/300 | 78.3 | 681 / 413 | 2 / 15.7 |
| 720 | A | original | 60.00 | 16.7/16.8/16.8 | 3.4/5.3/6.7 | 200/400/400 | 100/200/300 | 91.2 | 636 / 391 | 1 / 6.1 |
| 720 | B | original | 60.00 | 16.7/16.8/16.8 | 3.4/4.9/6.3 | 200/400/500 | 100/200/300 | 60.6 | 674 / 387 | 1 / 6.0 |
| 720 | B | worklet | 60.00 | 16.7/16.8/16.8 | 3.4/4.9/6.0 | 200/300/400 | 100/200/200 | 77.6 | 663 / 398 | 2 / 16.5 |
| 720 | B | off | 60.00 | 16.7/16.8/16.8 | 3.2/4.8/6.1 | 200/400/400 | 0/0/100 | 73.5 | 617 / 341 | — |
| 1080 | A | original | 60.00 | 16.7/16.8/16.9 | 3.9/6.2/7.2 | 200/300/400 | 100/300/400 | 61.9 | 684 / 390 | 1 / 6.0 |
| 1080 | A | worklet | 60.00 | 16.7/16.8/16.9 | 4.6/6.7/8.3 | 200/400/500 | 100/300/400 | 78.1 | 691 / 409 | 2 / 16.5 |
| 1080 | A | off | 59.90 | 16.7/16.8/16.9 | 5.3/9.7/11.4 | 200/500/600 | 0/100/100 | 74.8 | 787 / 433 | — |
| 1080 | B | off | 60.00 | 16.7/16.8/16.8 | 4.1/6.9/8.1 | 200/400/600 | 0/100/100 | 73.9 | 627 / 363 | — |
| 1080 | B | worklet | 60.00 | 16.7/16.8/16.9 | 4.7/6.8/7.6 | 200/400/600 | 100/300/500 | 54.2 | 853 / 511 | 2 / 15.6 |
| 1080 | B | original | 60.00 | 16.7/16.8/16.9 | 4.5/6.8/8.3 | 200/400/600 | 100/300/500 | 62.1 | 735 / 463 | 1 / 6.2 |

Median WebGL submissions were 142 calls and 528,196 triangles per frame across the matrix, counting drawArrays, drawElements and their instanced variants. These short headless captures measured 59.90–60.00 submissions/s. They cannot establish sustained display presentation, GPU headroom or a speedup over [Stage 1](../PERFORMANCE.md), which used a different scene workload and measured substantially lower throughput. Per-run timing varies, including the high p95 in 1080p A with sound off. No causal FPS benefit follows from these runs.

## Audio assessment

The adapter starts a context on Start or Restart only. Off creates none. A single typed Powertrain snapshot supplies estimated RPM, gear, load, shift cut, pedal, slip and contact data. The main thread posts a compact numeric packet after the tick loop. No worklet message feeds simulation. The worklet generates stereo at device rate using Strada's six-cylinder PowerUnit and modified per-quantum interpolation. Local noise and tones add road, tyre, brake, wind and impact layers. The native context uses smoothed master gain. Engine, effects and environment gains ramp in DSP. The original mixer receives a pose and telemetry copy. Failure to load a module, absent worklet support or processor failure selects that mixer. Leaving the run disconnects the node, closes its port and closes the context. The recording length, retained comparison slots and benchmark sample log are bounded.

Live worklet clock discontinuity counters reported 1–3 gaps. These are separate from the device counters and cannot identify the audible cause or moment. The four worklet sessions each registered two underruns totaling 15.6–16.5 ms per session, compared with one totaling 6.0–6.2 ms for each original session. A mixer comparison with startup isolated and longer interactive sessions is needed. No claim of glitch-free playback, production preference or measured similarity to a real Porsche recording.

**Separate processing check.** Node v24.15.0, 48 kHz, stereo, 128 samples per block, same DSP process function. Each phase uses 250 warm-up blocks and 750 measured blocks. This measures direct synthesis cost without browser scheduling, device I/O or message transfer. Chrome worklet thread CPU and original Web Audio graph CPU were not directly available. The output checks confirm nonzero bounded PCM, not subjective quality.

| Signal | RMS | Peak | Processing µs, median / p95 / p99 |
|---|---:|---:|---|
| idle | 0.0285 | 0.1497 | 32.8/61.9/126.9 |
| drive | 0.1247 | 0.4686 | 52.0/74.5/104.0 |
| shift | 0.0281 | 0.1332 | 28.9/72.8/103.1 |
| release | 0.0328 | 0.1412 | 29.2/53.8/83.2 |
| brake | 0.0144 | 0.0296 | 27.8/50.9/59.8 |
| tyre | 0.0280 | 0.0623 | 59.6/236.5/264.0 |
| wind | 0.0059 | 0.0249 | 64.2/231.4/255.4 |

## Verification

- Strict TypeScript and Vite build passed. Existing large bundle and Jolt node:module externalization warnings remain.
- Five new Chrome tests passed, covering equal spawns and Stage 2 references, real keyboard driving, JSON export/import, replay across cars, restart, worklet response and volume, pause, forced suspension, cleanup, module rejection, missing API, fallback and identical trajectories under Off/unlimited, Worklet/30 and Original/60. A separate Node DSP test passed. Browser assertions check page and console errors. Repeated context counts were checked over restarts, not a long memory soak.
- 21 existing Node tests passed across pacing, input replay, Stage 2 and original Jolt. The Stage 1 browser test and all seven presentation tests passed. Existing tests cover route junctions, audio, model fallback, controls and portal arrival.
- Setup, chase view and comparison dialog were inspected in Chrome. Performance evidence is local and does not substitute for a human steering or listening evaluation.
