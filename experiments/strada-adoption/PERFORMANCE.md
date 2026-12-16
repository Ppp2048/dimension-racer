# Stage 1 comparison · 17 December 2026

**Verdict.** The 30 FPS option delivered a consistent interval at 720p while preserving full input sampling. Use it as an option for this laptop. The default 60 limit did not skip a single callback at either resolution. The measurements therefore give no evidence of improved smoothness from that limiter at 60 Hz. Native 1080p remains below target. Keep the baseline selectable.

## Native resolution

[Raw measurements](results.json) from [bench.mjs](bench.mjs). Intel Core i7-1255U, 16 GB installed, Intel Iris Xe via ANGLE Direct3D 11, Windows 11 Home Single Language, headless Chrome 158.0.8127.108. Same Vite build, Porsche rig verified, seed 2048, Living Wilds, chase camera, assist, audio and weather on, new profile per run. DPR 1. The script asserted canvas size at both resolutions. No dynamic scaling. The regular preview without the native flag retains its 720p pixel cap and is excluded from this table.

All time columns are milliseconds. Frame intervals are between animation timestamps on which draws were submitted. FPS is the inverse of their mean. Percentiles use nearest rank.

| Buffer | Mode | FPS | Median | p95 | p99 | Mean tick | Dropped sim | Callbacks / draws | Ticks |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 | Original | 53.69 | 16.7 | 33.3 | 33.5 | 0.339 | 0 | 537 / 537 | 1200 |
| 1280 × 720 | Adopted 60 | 55.79 | 16.7 | 33.3 | 33.5 | 0.331 | 0 | 558 / 558 | 1200 |
| 1280 × 720 | Adopted 30 | 30.00 | 33.3 | 33.5 | 33.8 | 0.406 | 0 | 601 / 300 | 1202 |
| 1920 × 1080 | Original | 25.59 | 33.4 | 66.8 | 66.9 | 0.509 | 100 | 259 / 259 | 1200 |
| 1920 × 1080 | Adopted 60 | 26.13 | 33.5 | 66.7 | 67.4 | 0.545 | 0 | 261 / 261 | 1203 |
| 1920 × 1080 | Adopted 30 | 25.94 | 33.5 | 66.7 | 67.0 | 0.553 | 0 | 276 / 260 | 1202 |

Mean tick includes the fixed-step gameplay and Jolt work, measured around the entire step loop divided by ticks. It excludes rendering and is not an isolated solver profile. Dropped time sums the elapsed time above the existing 100 ms per-callback cap during measured driving. The original 1080p run lost 100 ms to that cap. This was present with pacing disabled. No measured adopted run hit the cap. A draw skip leaves the accumulator untouched.

## Input response

One W keydown per run after audio readiness, 1.8 seconds settling and selecting exit 1. Hold W through at least 1,200 fixed ticks, finishing the current callback. The small tick-count differences reflect that stopping rule. Times below start at browser keydown dispatch. The sample and first tick-bearing callback began in the same frame in each run. Submit measures arrival at the test hook just after the first eligible Three.js draw. It excludes the physical device, compositor and display scanout.

| Buffer | Mode | Key to sample / tick start | Key to draw submission |
| --- | --- | ---: | ---: |
| 720p | Original | 0.5 | 8.9 |
| 720p | Adopted 60 | 1.4 | 7.0 |
| 720p | Adopted 30 | 5.0 | 25.8 |
| 1080p | Original | 3.7 | 18.7 |
| 1080p | Adopted 60 | 25.8 | 41.8 |
| 1080p | Adopted 30 | 0.4 | 14.0 |

These are single observations, sensitive to key arrival phase. At 720p the 30 cap reduced interval variation at the cost of longer visual response in this sample. Each configuration ran once for about ten simulated seconds in JSON order. Background work and power state were uncontrolled. Test preparation overlapped part of the benchmark. Do not attribute small differences, including the 1080p stall, to the limiter. Repeat runs with randomized input phases and a quiet foreground browser before deciding on defaults.

## Correctness checks

- [Upstream cases](pacing.test.mjs) passed for 21, 29, 30, 45, 59.94, 60, 75, 90, 120, 144, 165 and 240 Hz with sinusoidal timestamp jitter, limits 30/60/unlimited, resets, long pauses, camera cuts and the unused resolution helper.
- [Node replay](replay.test.mjs) passed for 21/30/45/60/90/120/144 Hz × original, unlimited, 30 and 60. All 28 fresh Jolt drives ran exactly 1,800 fixed ticks each. Exit 1, throttle, steering, handbrake and braking were indexed by tick. Each run crossed a junction. Strict equality held on every tick for position, quaternion, linear/angular velocities, suspension lengths, speed, slip, steering, contacts, impact, edge, local progress and junction count. The Node driver simulates presentation decisions without a GPU. It checks repeatability on this runtime only.
- [Playwright](stage.spec.mjs) passed in Chrome. It verified physical key aliases and release, mock standard gamepad triggers, steering, held and repeated camera edges, disconnect, simultaneous CDP touch contacts, pedal sliding, cancellation, blur, simulated document visibility, recovery, portal input clearing and real callbacks with physics but no draw. No physical controller, actual OS sleep or phone was tested. The visibility test dispatches an event and exercises the pause path.
