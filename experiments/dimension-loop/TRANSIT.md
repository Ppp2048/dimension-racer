# Tunnel transitions and the optional flight

This is the local Jolt Tour on `codex/dimension-loop`. Run the [Tour instructions](README.md) to rebuild or serve it. The production game, track profiles, colliders and source vehicles are unchanged in this pass.

## Try it

- [Open the Tour](http://127.0.0.1:5273/). Hold W with assist to approach the two tunnels. Chase shows the whole car. The R key clears all four tyre and body conditions along with normal vehicle recovery. The repair action is processed separately from steering and position locks. The Repair button leaves the driving line alone. Quiet driving still clears damage after 15 seconds.
- [Preview the flight alone](http://127.0.0.1:5273/?start=paper&flight=preview). Press **Play space flight** with sound on. [Approach the black hole](http://127.0.0.1:5273/?start=glitched&flight=1) to see the complete sequence.
- For normal play the flight defaults off. Under **Settings**, turn off **Reduce motion**, then enable **Space flight after black hole**. Turn it off before a new Tour for the standard exit. No narration or flight module is requested on that path.

## Rendering

The two drivers still exchange state between WebGL frames. Both bend the same Meshoptimizer-packed tunnel geometry to the same seam-relative distances. The shader phase uses a common browser time base. The incoming renderer refreshes its parked view on approach when ready. Its live image replaces the old view over 160 ms or 185 ms. Different lighting rigs, guardrails, the two cameras and the road curvature can still be perceptible during the overlap.

- [Bifrost contact sheet](evidence-transit/bifrost.jpg). A 336 m envelope starts 168 m before the handoff. The colour runs from rose, amber and violet through blue to pearl. Two celestial arches are real meshes on both sides. The outgoing view uses the last road tangent, those arches and distance haze. The live city emerges on the receiving side. Valdora omits encroaching tree instances in the final corridor and skips exterior streaming, shadow and reflection work while enclosed in the forward view.
- [Electric contact sheet](evidence-transit/electric.jpg). The gate starts at 2,944 m. The bolts continue for another 168 m beyond the transfer, becoming progressively straighter and whiter. The crown fades before the low rails. The white markings and live fracture scenery emerge through the remaining light.
- [Flight frames](evidence-transit/flight.jpg). The optional 4.9 s shot uses the selected car, a procedural star field, a planet and the existing paper assembly shader. The first part holds the simulation before the receiving drive starts. The final descent blends to the actual pose as fixed simulation ticks resume. The audio cue uses the existing audio context, master and effects levels, a short echo and the mute switch. [Welcome to reality](welcome.mp3) is a new generated spoken performance made for this experiment with OpenAI Sound. It contains no extracted game or film audio.

## Measurements

Intel Core i7-1255U laptop with 16 GB installed and Intel Iris Xe. Windows 11 Home, headless Chrome 159.0.8154.108 using ANGLE D3D11. The [isolated sector runs](evidence-transit/sector-times.json) use the Porsche, chase view, assisted throttle and verified native render buffers. The script accelerates only the run-up, then records browser frame intervals on each outgoing approach. It excludes the subsequent handoff, background chapter loading and startup. These samples preceded the last electric tunnel visibility and reflection adjustments.

| Approach | Pixels | Frames | FPS | Median ms | p95 ms | Longest ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Bifrost 3590–3870 m | 1280×720 | 262 | 60.00 | 16.7 | 16.8 | 17.1 |
| Bifrost 3590–3870 m | 1920×1080 | 233 | 53.56 | 16.7 | 33.4 | 33.8 |
| Electric 2790–2998 m | 1280×720 | 293 | 60.00 | 16.7 | 16.9 | 17.2 |
| Electric 2790–2998 m | 1920×1080 | 253 | 51.81 | 16.7 | 33.4 | 33.7 |

For this laptop keep **Adaptive** enabled. These short runs do not establish sustained whole-game performance.

## Handoff tests

The 1280×720 Adaptive run accelerates long straights and uses browser time for the last 310 m and first 90 m. The trace measures messages from the outgoing driver's exit to the next driver's paint acknowledgement. Display scanout and input-to-display latency are outside the measurement. The gap count uses active child animation frames at least 80 ms long, from 2.6 seconds before exit through 2.9 seconds after paint.

The [first trace](evidence-transit/early.json) measured 17 ms and 28 ms to paint, with single 83 ms and 100 ms gaps shortly afterwards. [Batching GPU release](evidence-transit/batched.json) showed four long frames entering Celestial Divide. A [selective repeat](evidence-transit/selective.json) also had a 383 ms gap on the electric exit. The additional cleanup code was removed. A subsequent [visibility trial](evidence-transit/visibility.json) recorded 4,483 ms at 2,964 m, the same station as the proposed city visibility switch. That coincidence does not establish the cause. The switch was removed. The final renderer retains destination refreshes, the enclosed Alpine drawing path, an opaque outgoing arc shell, and the exclusion of the incoming sleeve from the extra reflection pass.

[Final handoff trace](evidence-transit/handoffs.json) with both destinations ready before exit.

| Transfer | Ready ahead, ms | Exit to paint, ms | Gaps ≥80 ms | Longest recorded gap, ms |
| --- | ---: | ---: | ---: | ---: |
| Valdora → Celestial | 6572 | 98 | 5 | 167 |
| Celestial → Glitched | 22576 | 26 | 3 | 333 |

These application-level timings do not guarantee a seamless visual result. Late frames remain possible with two WebGL contexts, particularly during startup, texture upload and renderer retirement. The laptop was on battery during later testing. Cache state, thermals and background load were uncontrolled. The runs are diagnostics, not matched proof of a frame-rate gain.

## Verification notes

Chrome drove the 911 and Obsidian into opposite Celestial rails. The 911 showed front-left damage and a puncture. Pressing R removed the warning and cleared the saved condition. The GT showed a front-right puncture and the existing repair button cleared it. A second check entered the paper driver with a rear-left flat supplied through its normal transfer protocol. R cleared the fault there too, with no flight state or voice request. The alternate entry test checks the disabled path. The preview test checks playback and the return of simulation ticks and colour. Speaker balance and perceived comfort remain listening and play checks.

An accelerated, muted Obsidian circuit with the flight enabled returned to Valdora, then steered and braked. It registered no unexpected recoveries or damage. The paper-to-desert seam sampled 37.47 and 37.44 m/s. That full run preceded the final changes to reflection and city culling. The focused tests below cover the changed crossings. Vite reported its large-chunk warning.

Run from the linked worktree root in PowerShell. Run the server in its own terminal after the build. Keep browser runs sequential.

```powershell
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5273
```

```powershell
$env:TOUR_PORT='5273'
node --test --test-concurrency=1 experiments/dimension-loop/damage.test.mjs experiments/dimension-loop/monuments.test.mjs experiments/dimension-loop/host.test.mjs experiments/dimension-loop/tidal.test.mjs experiments/dimension-loop/delivery.test.mjs
node experiments/dimension-loop/impact.mjs
node experiments/dimension-loop/flight.test.mjs
node experiments/dimension-loop/grid.test.mjs
node experiments/dimension-loop/verify.mjs 1 --flight --tunnel
node experiments/dimension-loop/sections.mjs frames 5273 silk pearl ion white
node experiments/dimension-loop/sections.mjs timings 5273 rainbow-native720 rainbow-native1080 storm-native720 storm-native1080
node experiments/dimension-loop/continuity.mjs replay --gates
npm.cmd run build
npm.cmd test
```
