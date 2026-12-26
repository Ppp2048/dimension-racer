# Stage 2 source ledger

This extends the [Stage 1 ledger](../README.md). Upstream is [Leonxlnx/Strada at 49c6e860c5370dbeac152e8b1a59f57cb88c219a](https://github.com/Leonxlnx/Strada/tree/49c6e860c5370dbeac152e8b1a59f57cb88c219a).
Copyright (c) 2026 Leonxlnx and Strada contributors. Retain the complete [MIT copyright and permission notice](../public/THIRD_PARTY_NOTICES.txt) with copies or substantial portions including the adaptations below.

| Upstream source at the pin | Stage 2 destination and change |
|---|---|
| src/chassis.js, damp, stepChassis lines 165–188, 227–250 | tuned.ts uses exponential target approach with the manual angle rates or guided rack rate on a single slew-limited Jolt angle. Uses the fractional wet loss and drive and service brake priorities. |
| src/chassis.js, tire and axle lines 110–147 | tuned.ts adapts tanh saturation, reserved lateral capacity and remaining circle in newtons. The argument uses Jolt wheel lateral velocity demand divided by available force. No Strada axle distribution, thermal modulation, wear or pressure model in B. |
| src/chassis.js, spring and suspension lines 341 onward | tuned.ts derives the damper from the heave damping ratio. No copied spring integrator in B. |
| src/chassis.js, src/ride.js, src/thermals.js, src/casing.js | reference.mjs loads these four modules unmodified from the pinned local Git objects for C. The shim constructs required state, calls resetChassis, setRatio, stepChassis and suspension, and translates controls and observations. No vendored source files. |
| src/motor.js lineup[0], src/route.js smooth, clamp, mix and road query signatures | road.mjs extracts five numerical car properties and supplies smoothstep, interpolation and edge-bound road queries. Noise, tunnels, bridges, bays.js joints and road-detail.js studs have neutral stubs. |
| src/drive.js tick, collision steps and cruise dispatch | Inspected for sequencing only. No game loop, adaptive collision substeps or cruise planner port. |

Local sources are relative to the Stage 1 base `9613cbd72e11a60f4082e999ca7b1c65e11ede8e`. The B wheel loop is isolated from `../../jolt-vehicle-integration/vehicle.ts` so the baseline runs directly. The route choice policy and loop assertion follow its drive.test.mjs. The C speed control borrows the bend envelope from drive.ts. The replay schedule follows ../replay.test.mjs and imports ../pacing.ts. The fixtures, adapter, metrics, tests, benchmark and report are local work. No upstream art, sound, UI or branding is included.
