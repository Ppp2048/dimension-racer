# Dimension Racer · Phase 4 driving report

**Scope** — Isolated Handling Lab, seed 2048, 120 Hz Jolt. Based on `bda1b5c07ce1366730259c414dce6df68fbfa5f7`. No production, graph-generator, Jolt binding, audio backend, vehicle model, Blender environment or dependency changes. [Launch and test commands](README.md) · [Implementation ledger](PROVENANCE.md) · [Notices](public/THIRD_PARTY_NOTICES.txt).

## Drive it locally

With the existing Node 24 dependencies, Jolt subproject and hydrated Porsche GLB, use PowerShell.

```powershell
Set-Location E:\dimension-racer\experiments\strada-adoption\playable
../../../node_modules/.bin/tsc.cmd
../../../node_modules/.bin/vite.cmd build
../../../node_modules/.bin/vite.cmd preview --port 5220
```

Open [Handling Lab](http://127.0.0.1:5220/). The default **Alpine Pass** is a 3,900 m point-to-point road. Select a camera and **Start run**. Hold W, steer with A/D and brake with S. F switches assist. Select **Controlled replay** to observe the complete assisted line. For the separate 6 km level acceleration and braking measurement, choose **Summit speed trial**. For route choices use **Living Wilds · Smooth circuit** and keys 1–4.

## Why the old roads bounced

The seed graph's integration adapter deliberately added a 55 mm sine ripple under a squared sine envelope. It exercised the dampers. The existing 1.25 m raster union also samples changing edge heights across pads and short polyline joins. Identical surface triangles feed visuals and collision there, but face shading can exaggerate the angular changes. Smooth rendering normals alone cannot remove contact impulses. Old circuits and the small Phase 3 fixtures remain selectable as controls.

The smooth circuit keeps the original horizontal alignments, pads and branches. It replaces the ripple with cubic grade transitions and level approaches and evaluates common surface and wall coordinates once. The cleanest isolation test used the unchanged baseline vehicle with identical full-throttle guidance for 7,200 ticks on each route. No spring, damping or camera adjustment was involved.

| Seed graph path | Ticks with fewer than four loaded wheels, old → new | RMS vertical velocity change per tick, m/s, old → new |
|---|---:|---:|
| 2–1–8–7–6–5–4–3–2 | 446 → 0 | 0.01982 → 0.00608 |
| 2–1–X–7–6–5–4–3–2 | 302 → 0 | 0.01795 → 0.00563 |

Both paths completed the loop without recovery. These are measured contact counts and velocity differences, not subjective ride scores. Remaining angular joins on the original graph can still be felt when steering across a pad.

## Mountain stage construction

Ten edges span a launch straight, cable-supported viaduct (520–760 m), rising sweep, lit tunnel gallery (1,210–1,380 m), linked esses, summit tower and overlook, banked switchback, descending bends and a fast finish. Timed travel starts 13 m in and ends with 20 m of road remaining. Runout exists for pursuit lookahead only. The stage itself has no fork. The smooth circuit is the branching test.

- Heading and elevation splines are sampled every metre. Adjacent edges share endpoints, grade, curvature and bank. The 9.17 m road has seven lateral samples, a quadratic crown, continuous paint UVs and a 6.5% bank limit. A single indexed surface supplies the visible asphalt and Jolt triangles. Rail walls follow the outer stations.
- The existing Drive cursor owns the dimension, lane, lane distance and selected exit. `pass/route.ts` resolves position, elevation, tangent, side, grade, curvature, bank, width, surface and zone there. Only construction and scenery placement use whole-stage stations. Tests switch among all five dimension graphs and reject a stale edge. There is no live portal transfer in this lab.
- Seeded pines and rocks use instancing. Roadside batches use 100 m groups with 460 m visibility, a 1024² sun shadow map, hemispheric fill, distance fog, textured shoulders, worn paint, directional chevrons and layered mountain silhouettes. The tunnel uses a darkened material and light strips. The lake, faceted ridges and vegetation remain stylized. Scenery culls by distance and stays resident in memory.

[Raw road, wheel and vehicle measurements](pass/track-vehicle.json) include the deterministic mesh hash. Testing every one of 46,800 rendered triangle centroids against actual Jolt rays found a maximum vertical difference of **0.044 mm** and maximum face-normal angle of 0.000160 rad. Maximum adjacent shading-normal change was 0.00721 rad. Peak absolute grade was 7.64%, largest per-metre grade step 0.000468 and curvature step 0.001212 m⁻¹. All nine internal boundaries match exactly.

An exact-edge ray miss on the level strip motivated two fallback raycasts within 3.7 mm of the same contact patch, only on a miss. No hit means no force. Both guided passes maintained four loaded wheels and zero recorded impacts or recoveries. Maximum single-tick suspension length change after one second was 1.53 mm for A and 1.55 mm for B. The raw peak offset includes up to 3 m of longitudinal distance while Drive waits for confirmation on the next lane. It is a closest-point distance to the current bounded edge.

## Actual speed and drivetrain

The previous assisted driver targeted at most 21 m/s. Its flat full-throttle command was 6.7 m/s² before drag proportional to `along × (0.025 + 0.006 × abs(speed))`. The estimated six-speed audio gearbox did not drive wheel forces. The old velocity unit was correct. Multiplying dashboard values would have left the car slow.

The calibration reference is the [2020 Porsche 911 Turbo S launch specification](https://newsroom.porsche.com/en/2020/products/porsche-new-911-turbo-s-coupe-cabriolet-top-of-the-range-premiere-20110.html) with 478 kW, eight-speed PDK, 2.7 s to 100 km/h, 8.9 s to 200 km/h and 330 km/h maximum. This is a performance reference for the prototype, independent of the supplied model's cosmetic year.

The experimental Sport configuration keeps the 1,200 kg Jolt body and existing 120 Hz integration. It targets specific power using a 1,640 kg reference mass and 89.3% transfer factor. Effective gear speeds at 7,200 rpm are 68, 111, 159, 207, 253, 298, 360 and 445 km/h. These are tuning choices. Load, clutch take-up, shift cut, rev limiting, rolling resistance, engine braking and quadratic drag determine the available force. It is distributed by wheel load and limited by grip. The 330 figure sets a drag coefficient, never a velocity clamp. Both sport modes share this drive and disable arcade boost. A uses the direct tyre response, B the progressive combined-grip path. The assisted path looks ahead for corner braking. Manual steering sensitivity falls with speed.

The signed longitudinal velocity is the dot product of chassis velocity and its forward direction. Display uses `abs(m/s) × 3.6`, then `× 0.621371` for mph. Distance switches between metres and feet, or km and miles in the course description. Exports preserve canonical columns and include a display summary. Both sound paths receive the sport gearbox RPM, gear, load, throttle and cut through the existing motor interface. The audio implementation is unchanged.

| Level trial | A | B |
|---|---:|---:|
| 0–100 km/h | 2.658 s | 2.658 s |
| 0–160 km/h | 5.767 s | 5.767 s |
| 0–200 km/h | 8.892 s | 8.892 s |
| 0–300 km/h | 27.275 s | 27.275 s |
| Peak before braking | 328.28 km/h | 328.28 km/h |
| Distance to ≤0.3 m/s | 330.73 m | 330.73 m |

Full throttle from rest, dry level surface, brake after 5,300 m, no nitro. Peak recorded engine speed was about 6,974 rpm. A upshifted at 66.4, 107.8, 154.3, 200.6, 245.2 and 288.8 km/h. Seventh carried the maximum, eighth engaged on lift as the shift threshold fell. The 328.28 result is a measured strip peak, not an infinite-road terminal-speed claim. All four wheels stayed loaded. These tests establish repeatability under ideal grip. Tyre temperatures, factory ratios, launch control and ABS fidelity remain outside the model.

## Cameras and comparison integrity

C or the on-screen button cycles Chase, Wide, Hood, Bumper and Cockpit, wrapping to Chase. Q/E ease to opposite 1.235 rad glance requests, then return to centre. External views use an orbit with rail clearance. The cockpit rotates the head within the car. B cuts to a rear view and returns on release. Speed, aspect, grade, bank, pitch, yaw and selected-edge lead feed the presentation only.

The cockpit eye uses the imported left seat, 0.345 m toward driver left, 1.105 m above the nominal floor datum and 0.18 m behind centre. It follows the chassis quaternion. Cabin mode hides the thermal glazing mesh. Inspected Chrome captures for each camera, both side windows, the steering wheel, dash and windshield, the viaduct, tunnel and switchback. Lowered protruding pier tops after inspection and rechecked the deck. The existing visors occupy part of the upper view. Interior gauges, mirrors and steering wheel are static model details. Use the HUD for live values. The fallback coupe has no detailed cockpit.

Clearance tests sampled 8,880 view/look combinations per handling path along guided drives against local road, barrier and tunnel envelopes. Minimum eye height above the local road plane was 0.744 m. This does not cover every possible wall impact or rollover. Glance timing was checked at 21, 30, 60, 90, 120 and 144 Hz. Chrome tests replayed 3,000 inputs at unlimited and 30 FPS with different units, all five views and Q/E/B. Physics rows matched excluding measurement time.

The comparison checks schema version, section, seed, dimension, car setup, recorded spawn pose and wheel state, surface, weather, dt, effective audio backend, row and tick counts and all seven control fields per tick. A and B are the deliberate variable. Any mismatch shows **NOT COMPARABLE** with reasons and keeps both downloads. No winner is calculated. The reported 11,189 versus 2,627 tick example with different audio would fail both checks. Only its text description was available. The actual guided A and B stage finishes also differ by one tick (10,653 and 10,654). Replay the shorter recording to compare an equal time window.

## Browser performance

Playwright drove installed Chrome 158.0.8127.108 headless on Windows 11 Home Single Language, i7-1255U, 16 GB installed, ANGLE Intel Iris Xe D3D11. The canvas dimensions were verified at DPR 1 with no resolution cap, frame limit or dynamic scaling. Each run covered the full assisted A stage with the existing Porsche, Chase camera and Original audio in about 88.8 s. The [first pair](pass/performance.json) predates final pier, vegetation and tunnel trim adjustments. The [final pair](pass/native-final.json) repeats the same procedure. Treat differences as observed variation, not a causal optimization result.

| Build | Native pixels | FPS | Frame ms p50 / p95 / p99 | Worst ms | Frames >50 ms | Physics step µs p50 / p95 / p99 |
|---|---|---:|---:|---:|---:|---:|
| Initial | 1280 × 720 | 52.85 | 16.7 / 33.4 / 33.6 | 50.0 | 0 | 300 / 800 / 1200 |
| Initial | 1920 × 1080 | 42.52 | 16.9 / 33.6 / 34.0 | 183.4 | 17 | 400 / 1000 / 1300 |
| Final | 1280 × 720 | 55.45 | 16.7 / 33.3 / 33.5 | 66.8 | 5 | 300 / 800 / 1100 |
| Final | 1920 × 1080 | 46.61 | 16.8 / 33.6 / 49.3 | 83.5 | 24 | 400 / 1000 / 1500 |

| Final build | Page ready / stage start (s) | Draw calls p50 / p95 / p99 | Triangles p50 / p95 / p99 | JS heap MiB p50 / p95 / p99 |
|---|---:|---:|---:|---:|
| 1280 × 720 | 2.68 / 5.01 | 168 / 190 / 195 | 795510 / 958610 / 1008674 | 91.0 / 106.6 / 109.1 |
| 1920 × 1080 | 0.90 / 1.04 | 168 / 190 / 195 | 795330 / 958610 / 1008674 | 90.5 / 105.6 / 107.6 |

Timing uses successive rendered animation timestamps. The timed physics block includes assist, Jolt and motor work. Renderer counters and approximate JS heap were sampled every 500 ms. Heap excludes GPU memory and is not process RAM. Ready measures navigation to model readiness. Stage start includes road creation, Jolt, scene construction, audio readiness and the initial warm render. 720p ran first in each browser, so asset and shader caches can bias load times.

All four runs had the same SHA-256 over vehicle rows excluding tick timing, 10,653 ticks, ten edges, 301.62 km/h peak, no recoveries or impacts, and no captured console or page errors. This laptop did not sustain 60 FPS at native 1080p. Retain the default 720p pixel budget and consider the 30 FPS option for consistent pacing. Profile Porsche geometry, shadows and distant scenery before production use. Headless frame timing cannot establish display latency or manual driving quality.

## Validation and release boundary

The repository build, five route-graph tests and two root Chromium smoke tests also passed. The Playwright suite ran before final scenery adjustments. The final build was then checked with both full drives, targeted visual inspection and a focused rerun that downloaded and parsed both JSON traces.

Strict TypeScript and the Vite production build passed. Vite reports the existing Jolt Node-module externalization and large bundle warnings. Ten Phase 4 Node tests, the DSP test and seven Playwright tests passed, including the Phase 3 fixtures, audio failover, deterministic replay, unit conversion and invalid comparisons. Use the [validation commands](README.md#validation) to reproduce them. The existing Phase 3 measurements are retained separately.

The experiment is ready for local evaluation. Manual steering feel, cockpit comfort on different aspect ratios and long-session thermal behaviour still need human evaluation. Keep the prototype local pending the existing Porsche licensing review. No push or merge.
