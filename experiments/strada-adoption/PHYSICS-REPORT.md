# Stage 2 • Vehicle handling and physics comparison

**Retain baseline Jolt (A).** B tracked assisted bends more closely, with almost identical straight-line braking. On the real graph the RMS change was only 8 mm on the main loop and 6 mm on the shortcut. The same manual pulse produced 21% less peak wheel angle and 25% less peak yaw rate. A smoother-looking trace may mean a less responsive car. Keep B available for a blind driving comparison and isolate steering, tyres and damping one at a time before promoting any of them. There is no measured reason here to change solver.

[Results](physics/results.json) · [Source ledger and MIT attribution](physics/PROVENANCE.md) · [Tests](physics/physics.test.mjs)

## Reproduce

Start from the repository root with Node 24.15, Git, the existing root and Jolt lockfile installs, and a trusted local Strada Git repository containing commit `49c6e860c5370dbeac152e8b1a59f57cb88c219a`. On a fresh checkout run `npm ci` and `npm ci --prefix experiments/jolt-vehicle-integration` first. C reads and executes only the pinned blobs with Git and Node module hooks, independent of the working files. No download, asset build or browser is needed for the physics comparison.

```powershell
Set-Location experiments/strada-adoption
$env:STRADA_ROOT = 'E:/strada-reference'
../../node_modules/.bin/tsc.cmd -p physics
node --test physics/physics.test.mjs
node physics/bench.mjs "$env:TEMP/stage2-$([guid]::NewGuid()).json"
```

The benchmark refuses to replace an existing file. Compare the version, run keys, input and state hashes, and metrics before interpreting timings. The files array gives the concatenation order for the version SHA-256, with CRLF normalized to LF. The base commit identifies all unchanged project dependencies. The JSON contains one row per scenario and variant, two timed passes and the paced check, with shared seed, dt, host, pin and vehicle definitions. Digests are computed before decimal rounding.

Regression commands from the same directory require installed Chrome and the hydrated local Porsche model.

```powershell
node --test ../jolt-vehicle-integration/drive.test.mjs
node --test pacing.test.mjs replay.test.mjs
../../node_modules/.bin/tsc.cmd
../../node_modules/.bin/vite.cmd build
node ../../node_modules/@playwright/test/cli.js test --config playwright.config.mjs
npm.cmd test --prefix ../presentation-prototype
```

## Audit and comparison boundaries

Stage 1 base `9613cbd72e11a60f4082e999ca7b1c65e11ede8e` includes the working route generator and validator, Jolt WASM adapter, Drive controller, presentation hooks, Porsche visual adapter and 911.glb. Reviewed the [pilot](README.md), [browser measurements](PERFORMANCE.md), entry, input, pacer, benchmark, configuration, tests and replay schedule. Stage 1 samples commands, consumes fixed simulation ticks from an accumulator before deciding whether to draw, and limits callback debt to 0.1 s. This experiment supplies ticks directly or groups them under the existing pacer. It never advances a car by a render interval. The ordinary game and Stage 1 entry have no imports from this harness.

| Property | A and B | C and C-limit |
|---|---|---|
| State | World position, quaternion, velocity, spin, suspension rays and steering. Drive owns directed lane and projected s. | One fixture edge bound per trial, local d along it, l to the right, relative yaw, forward and side velocity, yaw rate, engine, ride and tyre state. |
| Axes | Metres, seconds, radians, +Y up, +Z forward at spawn, +X left, positive steering left. | Forward/right, positive yaw right, wheel z toward rear. Mirror heading, curvature, steering and yaw rate. Bank is height change per metre right. |
| Body | 1,200 kg, 4 × 1.82 × 0.48 m CCD box, 2.66 m wheelbase, 1.60 m track, nominal 0.33 m radius. | Corsa 6S, 1,510 kg, 2.54 m wheelbase, 1.752 m patch track, 0.352 m nominal radius, 42.1% front weight, 0.465 m CG height. |
| Power | All wheels request 6.7 m/s² forward, service brake 10 m/s². Coasting and speed drag, no gear torque model. | 518 hp, 34% front drive, seven ratios expressed as redline speeds in km/h, 7,850 rpm, 0.104 s delivery, shift cuts, drag, aero, 16.42 m/s² nominal service demand before grip, fade and modulation. |
| Solver | vehicle.ts exports 1/120 s. Four contact impulses precede world.Step(dt,1), then pose and nearest-lane queries. | drive.js TICK is 1/120 s. Call stepChassis then suspension once per tick. Full Strada can subdivide for collisions up to eight times based on 0.202 m relative travel. Those contact and traffic passes are excluded. |

The [Porsche](../presentation-prototype/porsche/README.md) is a visual shell, 4.551 × 1.900 m with 2.45 m visual wheelbase and radii 0.339/0.355 m. The shell is absent from timing. Neither chassis is a measured simulation of that specific car.

**Strada source sequence.** The chassis filters throttle, brake, handbrake and driver angle. Grade, bank, tangent and curvature feed normal load and gravity. Wing forces and longitudinal transfer set axle loads. ride.js samples FL/FR/RL/RR patches, applies lateral transfer, paint, shoulders, water film, tread response and normalized load. casing.js and thermals.js supply tyre, rotor and wing state. Gear selection and torque feed the contact forces. Preview, heading error, side slip and yaw feedback shape the requested rack angle with 0.487 rad lock. Front and rear slip use wheel-frame atan2 with a 5.5 m/s denominator floor. Per-contact tanh response uses corner factor 11.2 (rear ×1.082), up to 13.7% slide falloff and a friction circle. Coefficient is 1.08 × (1.274 − 0.221 wet), with a further 1.065 pilot factor. Yaw correction and spin arrest remain active. Forward progress divides tangent velocity by (1 − l × curvature), lateral velocity advances l, and heading change is removed from yaw. Brake heat, wheel rotation and slip feedback update before analytic pitch, roll and heave springs (stiffness 338/302/248, half damping 13/12/9.5).

**B experiment.** A uses the original Vehicle object unchanged. B substitutes a subclass only at spawn. Both use the same Drive, solver, mass, mounts, input limits, power and barriers. [Tuning](physics/tuned.ts) adds exponential steering response (rise 7.8, opposing 11.2, release 13.4, guided 19.5 per second) inside the original 2.6 rad/s slew limit. The lateral demand is softened with tanh relative to available force. Reserve factors 0.79 drive and 0.78/0.968 front/rear braking constrain combined demand. Wetness scales the 1.28 dry coefficient by 1 − 0.221/1.274. The 36 kN/m ray spring retains 0.82 m reach. Mapping the Strada heave damping ratio to 300 kg per wheel gives 3,965 instead of 4,100 N·s/m. This is an analogy between two different suspension models. No new drivetrain, damage, surface simulation or driver aids were added to Jolt.

**C boundaries.** A minimal [adapter](physics/reference.mjs) uses four original modules with [local query bindings](physics/road.mjs). No traffic, barriers, route ownership changes, bridge joints, studs, tunnel, sampled puddles or procedural noise. Intrinsic crown, paint, shoulder and thermal effects remain. The query binding is released after every trial. The scalar d never selects a graph edge. There is no C wall or graph result. Those require collision and branch semantics outside this pilot.

## Protocol

[Fixtures and requests](physics/fixtures.ts) use zero-based ticks and start at s = 13 m. Synthetic edges use deterministic 1 m chords on 320 × 9 m ribbons with 1.05 m rails. Only the graph fixtures consume seed 2048. No handbrake in these traces.

- Flat, up and down use grades 0 and ±6%. Full throttle for 360 ticks, coast for 120, then full brake until forward speed ≤0.3 m/s to avoid engaging reverse. Braking distance integrates speed × dt during that last interval. Peak braking yaw was below 0.000001 rad/s and lateral offset below 0.000001 m in these symmetric cases.
- Pulse uses four seconds at full throttle. From tick 300 steer +0.55, −0.55, +0.55 for 18, 36 and 18 ticks respectively, then release. No Jolt guidance.
- Assisted bends use a continuous full accelerator request and neutral steering, starting straight with the bend at s = 40. Dry, wet and bank use 64 m at radius 36 m. Wet is active only inside the bend. A has no wetness channel and is a negative control. Bank has 6% inward crossfall with 10 m ramps. The S has two opposing 32 m arcs at radius 32 m. The half circle has radius 12 m. End at bend exit or C centre departure at 4.5 m. C's continuous road and Jolt's sampled mesh differ slightly.
- A/B use existing Drive pursuit and speed planning. The requested action is matched, resulting rack and pedal commands can differ. C uses its chassis pilot flag with no cruise planner and the same full request. It left every bend. **C-limit** is a follow-up sensitivity check, explicitly added after those departures. It uses a speed governor from spawn with target √(6.5 × radius) m/s and pedal gain 0.95 derived from Drive's four-metre heading window. All five finished. Neither reference is a full Strada autopilot test. The limited run has different applied controls and cannot rank solvers.
- Wall holds throttle, steers fully left at ticks 240–329, coasts at 330–479 and calls the existing recovery once before tick 480. Drive straight for 240 more ticks. No hidden recovery elsewhere.
- Loop and fork use Living Wilds, full assisted accelerator for 7,200 ticks each. Request J8 or JX on the first split and J7 at the merge, then the ordinary loop. Check the directed successor, projection on the new edge, continuous displacement (speed × dt plus 1 mm numerical allowance), unchanged car and no reset on every transfer.

## Measurements

| Road | Car | Forward speed after 1 / 2 / 3 / 4 seconds (m/s) | Brake distance (m) |
|---|---|---|---|
| flat | A | 6.53 / 12.43 / 17.40 / 14.12 | 10.541 |
| flat | B | 6.53 / 12.43 / 17.40 / 14.12 | 10.541 |
| flat | C | 10.28 / 20.38 / 27.86 / 26.84 | 25.390 |
| up | A | 5.83 / 11.25 / 15.90 / 12.36 | 7.735 |
| up | B | 5.83 / 11.25 / 15.90 / 12.36 | 7.735 |
| up | C | 9.80 / 19.67 / 26.67 / 25.21 | 21.674 |
| down | A | 6.97 / 13.35 / 18.67 / 15.67 | 13.596 |
| down | B | 6.97 / 13.35 / 18.67 / 15.67 | 13.596 |
| down | C | 10.77 / 21.16 / 29.04 / 28.52 | 29.623 |

The higher C brake-entry speeds explain why stopping distances alone cannot compare brake capability. A and B differed by less than 0.1 mm here. The common requests stop at individual end conditions, so complete input hashes can differ in length.

**Reading the comparison.** RMS is horizontal centreline error in metres, from entry for bends and over the full run otherwise. At forks this includes the current lane endpoint until Drive commits the exit. Yaw is peak absolute world vertical angular speed or C body yaw rate in rad/s. Slip is peak body sideslip in degrees from lateral and forward velocity above 2 m/s, distinct from tyre slip. Both peaks include approach. Bend speeds are entry, minimum and exit in m/s. Retention is exit divided by entry and can exceed one as the driver accelerates. A departure is a truncated measurement.

Use is mean wheel tangent impulse divided by available friction impulse across loaded contacts in the untimed Jolt replay. C's own peak contactUse in JSON is a different statistic. Contact / span gives the minimum number of loaded rays and the total min-to-max ray length range in mm across wheels, including missed rays at full reach. This includes spawn settling on grades. C's synthetic patch loads and relief travel do not measure ray contact. JSON peakTurnG is |forward speed × yaw rate| / 9.81, a turning proxy unreliable during impact or large slip.

Each timing triplet is median/p95/p99 **microseconds per step**, nearest rank, forward then reversed variant order. Includes driver policy, adapter, solver and in-step route queries, excludes setup, trace generation, telemetry reads, digest and drawing. Per-step wall time includes timer overhead, scheduling and GC. A/B have matched systems. C omits world collision and graph projection. A dash indicates unavailable or inapplicable data.

| Fixture | Car | Ticks and end | RMS | Yaw | Slip | Bend speeds | Retention | Use | Contact / span | µs pass 1 · pass 2 |
|---|---|---|---|---|---|---|---|---|---|---|
| flat | A | 659 stopped | 0.000 | 0.000 | 0.00 | — | — | 0.535 | 4 / 61 | 122/333/644 · 122/278/554 |
| flat | B | 659 stopped | 0.000 | 0.000 | 0.00 | — | — | 0.535 | 4 / 61 | 149/446/727 · 127/329/518 |
| flat | C | 709 stopped | 0.000 | 0.000 | 0.00 | — | — | — | — | 50/126/228 · 48/92/272 |
| up | A | 629 stopped | 0.000 | 0.000 | 0.00 | — | — | 0.521 | 2 / 150 | 148/361/540 · 134/320/634 |
| up | B | 629 stopped | 0.000 | 0.000 | 0.00 | — | — | 0.521 | 2 / 150 | 147/304/365 · 144/441/860 |
| up | C | 687 stopped | 0.000 | 0.000 | 0.00 | — | — | — | — | 31/59/87 · 29/67/147 |
| down | A | 689 stopped | 0.000 | 0.000 | 0.00 | — | — | 0.548 | 2 / 150 | 121/265/385 · 99/180/262 |
| down | B | 689 stopped | 0.000 | 0.000 | 0.00 | — | — | 0.548 | 2 / 150 | 98/200/337 · 99/149/261 |
| down | C | 732 stopped | 0.000 | 0.000 | 0.00 | — | — | — | — | 27/39/74 · 28/60/110 |
| pulse | A | 480 duration | 0.112 | 0.722 | 1.42 | — | — | 0.518 | 4 / 91 | 88/133/272 · 124/366/904 |
| pulse | B | 480 duration | 0.061 | 0.540 | 0.90 | — | — | 0.494 | 4 / 88 | 148/681/1424 · 154/822/2146 |
| pulse | C | 480 duration | 0.045 | 0.284 | 1.04 | — | — | — | — | 43/121/278 · 40/69/129 |
| dry | A | 848 exit | 0.204 | 0.435 | 0.62 | 15.48 / 15.37 / 17.47 | 1.129 | 0.558 | 4 / 89 | 141/300/517 · 109/187/275 |
| dry | B | 849 exit | 0.158 | 0.441 | 0.37 | 15.48 / 15.37 / 17.49 | 1.130 | 0.544 | 4 / 92 | 137/257/443 · 129/237/377 |
| dry | C | 435 departed | 1.931 | 0.590 | 4.66 | 22.88 / 22.88 / — | — | — | — | 43/62/182 · 40/68/125 |
| dry | C-limit | 805 exit | 0.375 | 0.430 | 0.84 | 15.19 / 15.18 / 15.21 | 1.001 | — | — | 47/90/171 · 47/91/169 |
| wet | A | 848 exit | 0.204 | 0.435 | 0.62 | 15.48 / 15.37 / 17.47 | 1.129 | 0.558 | 4 / 89 | 121/210/367 · 149/428/1088 |
| wet | B | 849 exit | 0.133 | 0.447 | 0.33 | 15.48 / 15.36 / 17.40 | 1.124 | 0.605 | 4 / 91 | 127/265/407 · 123/213/242 |
| wet | C | 410 departed | 1.917 | 0.688 | 4.66 | 22.88 / 22.88 / — | — | — | — | 29/53/76 · 27/33/53 |
| wet | C-limit | 807 exit | 0.274 | 0.442 | 1.27 | 15.19 / 15.17 / 15.20 | 1.001 | — | — | 32/69/134 · 29/39/78 |
| bank | A | 848 exit | 0.227 | 0.440 | 0.76 | 15.44 / 15.38 / 17.46 | 1.131 | 0.520 | 3 / 96 | 159/422/629 · 149/326/595 |
| bank | B | 849 exit | 0.194 | 0.442 | 0.58 | 15.44 / 15.37 / 17.48 | 1.131 | 0.511 | 3 / 98 | 135/298/391 · 150/262/495 |
| bank | C | 442 departed | 1.925 | 0.607 | 4.57 | 22.89 / 22.89 / — | — | — | — | 42/93/246 · 47/145/212 |
| bank | C-limit | 805 exit | 0.413 | 0.430 | 0.62 | 15.19 / 15.18 / 15.21 | 1.001 | — | — | 42/92/156 · 46/144/281 |
| esses | A | 874 exit | 0.239 | 0.468 | 0.80 | 14.69 / 14.55 / 16.71 | 1.138 | 0.534 | 4 / 91 | 171/557/911 · 131/316/519 |
| esses | B | 875 exit | 0.179 | 0.474 | 0.52 | 14.69 / 14.54 / 16.72 | 1.138 | 0.530 | 4 / 93 | 143/286/428 · 206/870/1493 |
| esses | C | 418 departed | 1.945 | 0.610 | 4.62 | 22.87 / 22.87 / — | — | — | — | 39/98/215 · 44/274/467 |
| esses | C-limit | 848 exit | 0.190 | 0.455 | 1.14 | 14.32 / 14.31 / 14.34 | 1.001 | — | — | 37/102/253 · 44/227/434 |
| hairpin | A | 846 exit | 0.585 | 0.828 | 3.65 | 9.38 / 9.25 / 11.76 | 1.253 | 0.584 | 4 / 103 | 133/302/570 · 102/226/387 |
| hairpin | B | 849 exit | 0.511 | 0.819 | 3.13 | 9.38 / 9.24 / 11.71 | 1.249 | 0.575 | 4 / 106 | 119/292/650 · 144/284/516 |
| hairpin | C | 350 departed | 2.212 | 1.718 | 9.70 | 22.82 / 22.82 / — | — | — | — | 36/135/264 · 28/133/277 |
| hairpin | C-limit | 935 exit | 0.230 | 0.746 | 2.74 | 8.72 / 8.72 / 8.79 | 1.008 | — | — | 36/160/341 · 27/74/214 |
| wall | A | 720 duration | 1.592 | 2.223 | 20.84 | — | — | 0.568 | 4 / 131 | 89/147/263 · 73/106/150 |
| wall | B | 720 duration | 1.594 | 2.183 | 20.68 | — | — | 0.558 | 2 / 132 | 91/172/274 · 87/128/168 |
| loop | A | 7200 duration | 0.352 | 0.653 | 2.21 | — | — | 0.389 | 2 / 155 | 71/122/245 · 79/151/257 |
| loop | B | 7200 duration | 0.344 | 0.651 | 1.88 | — | — | 0.385 | 2 / 155 | 122/511/1420 · 99/229/384 |
| fork | A | 7200 duration | 0.470 | 1.031 | 14.26 | — | — | 0.406 | 2 / 153 | 70/108/186 · 107/226/523 |
| fork | B | 7200 duration | 0.464 | 1.073 | 13.89 | — | — | 0.403 | 2 / 156 | 77/126/224 · 109/219/319 |

## Interpretation and validation

- **Grip and response.** Dry RMS fell from 0.204 to 0.158 m and hairpin RMS from 0.585 to 0.511 m. B's wet utilization rose from 0.544 to 0.605 while exit speed fell by 0.095 m/s. Lower wet RMS does not establish realistic wet handling. The assisted controller compensates and B changes several variables together. On the manual pulse, wheel angle fell from 0.162 to 0.128 rad and peak yaw from 0.722 to 0.540 rad/s. The driver has less immediate authority.
- **Barrier.** A/B first impact ticks were 334/336. Peak impact proxy (velocity change minus 0.45 m/s, floored at zero) was 4.49/4.14 m/s. Peak geometric intrusion was 52/20 mm, estimated by projecting the rotated sharp box half-extents onto the wall normal. The 40 mm bevel and discrete sampling make this an envelope estimate, not a solver penetration depth. Different steering responses change approach angle. B reached two loaded wheels versus four in A. Immediately before recovery speeds were 7.64/8.52 m/s, offsets 3.60/3.59 m. Both reached 12.43 m/s two seconds after explicit repositioning, with peak post-reset yaw below 0.000001 rad/s. This tests reset stability, not autonomous self-recovery.
- **Route integrity.** Both followed J2 → J1 → J8 or JX → J7 → J6 → J5 → J4 → J3 → J2. Main-loop returns occurred at ticks 4646/4645, shortcut returns at 5871/5885. All 44 transfers across the four traces passed, with zero reset or impact events. The fork still produced about 14° body slip. No portal or progression changes were tested.
- **Repeatability.** 12 Stage 2 tests passed. Each benchmark pass covered 52,552 ticks in 38 cases. All matched the paced warm-up in both timed orders, including request and state hashes. The warm-up groups ticks at jittered 90 Hz under the existing 30 FPS pacer and verifies skipped draws. SHA-256 covers every tick's Float64 observed state, including Jolt pose, velocities, wheels and edge progress or C motion, engine, body response and patch samples. This checks the selected observable trajectory on one machine, not hidden solver state or cross-platform bit identity. Tests use structural invariants, existing crash and loop criteria and trace endpoints. No measured performance or handling value is a promotion threshold.
- **Regression coverage.** Strict TypeScript passed. Original Jolt 4/4 including its five-world ray and 90 s checks. Stage 1 build, 5/5 Node checks including the seven-cadence replay, and 1/1 Playwright scenario passed. Presentation build and 7/7 Playwright tests passed including Porsche and fallback, audio, menus, driving and portal arrival. Existing Vite bundle and Node-module externalization warnings were nonfatal.
- **Machine and timing limits.** Intel Core i7-1255U, 16 GB, Iris Xe, Windows 11 Home Single Language build 26300. Physics ran locally in Node 24.15.0 with single-thread Jolt 1.1.2. Headless Chrome 158.0.8127.108 served only the existing browser regressions. No camera, pixel resolution, GPU work or frame-rate comparison applies to the physics traces. B's main-loop median was 122/99 µs versus 71/79 µs for A. Tail variation was large, two passes cannot establish a durable cost delta and no performance gain is claimed. No subjective handling, browser physics cost, long-term wear, damage, or production readiness conclusion follows.
