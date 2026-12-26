# Valdora · Phase 6

[Play on 5240](http://127.0.0.1:5240/) · [Previous build on 5230](http://127.0.0.1:5230/) · [Baseline audit](BASELINE-AUDIT.md) · [Source and rights](PROVENANCE.md) · [Visual comparisons](COMPARISON.md)

## Laptop findings

[Full performance breakdown and raw evidence](PERFORMANCE.md)

**Use native 1280 × 720 for the sharpest tested laptop drive.** This full pass averaged 41.71 FPS, with 49.9 ms at p95. Native 1920 × 1080 averaged 18.07 FPS. Revised 720p Auto averaged 31.54 FPS against 24.37 on the initial adaptive test. Its median internal image was 883 × 497. The native option at 720p gave better image detail and higher average throughput in these single passes. The default remains adaptive because many windows exceed the native 720p budget.

The mirror was the most expensive of the three instrumented passes by median CPU time. The revised Auto profile keeps the upstream scheduler in its interleaving range and reduces internal pixels. Relative to initial Auto, the number of wet mirror updates fell from 1,781 to 1,416 on the same trace. The source update schedule can still refresh on cuts or large steering changes. No texture files or plant counts were reduced for this tuning. The two adaptive trials differed in warmup and system load, so repeat them in alternating order before committing to a shipping quality policy.

A fixed 60 FPS goal remains unmet. Priorities for the next pass are reducing mirror submissions without degrading wet-road detail, measuring GPU pass time with available hardware counters and checking frame pacing after thermal saturation. Visual parity is incomplete. The local switchback has darker tree cover, some lateral views and the summit need further inspection, and the Porsche lighting differs from the reference coachwork shader.

## Start the preview

On a new checkout, from the repository root use Node 24 and Git LFS. Install the locked dependencies once.

```powershell
git lfs pull --include="experiments/visual-fidelity/**,experiments/presentation-prototype/porsche/911.glb"
npm ci
npm ci --prefix experiments/jolt-vehicle-integration
```

Build from the repository root. A separate upstream checkout is unnecessary for normal use.

```powershell
Set-Location experiments/visual-fidelity
node prepare.mjs
../../node_modules/.bin/tsc.cmd
../../node_modules/.bin/vite.cmd build
../../node_modules/.bin/vite.cmd preview --port 5240 --strictPort
```

Select **After rain** and **Afternoon** to see the canopy reflected in the road. Try **Sunset**, **Rain** or the gradual **Dusk drive**. Choose Free drive or Controlled replay and click **Drive Valdora**. Use W/S for throttle and brake or reverse, A/D to steer, Space for handbrake, C for camera, Q/E to glance, B for rear, L for lights, M for route, F for assist, V to mute, R to recover and Esc for pause. Keep the window focused while driving. The host pauses on focus loss or a frame gap over two seconds.

The default Auto profile adjusts internal resolution and reconstructs the presentation image. The [native option](http://127.0.0.1:5240/?native) fixes the render scale at 1 within the profile pixel cap. Medium and High use the source presets. Rain and road wetness affect visuals only. Tyre grip, braking, body geometry and suspension remain at Phase 5 calibration.

## Integration

This is a 3,900 m drive on ten directed Human edges. It follows Dimension Racer's existing seed 2048 pass and terrain-independent Jolt ribbon. Its bends, gradients and orientation differ from the 24 km reference. The opening settlement, west bank, 520–760 m crossing, creek and waterfall at 949 m, 1,210–1,380 m tunnel, summit at 1,848 m, shaded switchback and second lakeside settlement were fitted to this route. The lake now lies on the negative lateral side. The uphill shoulder is positive. No other dimension was redefined.

1. **Graph boundary.** world.ts fingerprints the dimension, seed, edge endpoints, exit identifiers, widths, lengths and one-metre profiles. It quantizes values at 1e-5 to avoid JavaScript engine trigonometric differences. Each displayed frame resolves the current Drive lane, distance, selected exit, position, tangent, lateral axis, elevation, grade, curvature, banking and surface. Vehicle state never comes from an upstream distance table.
2. **Worker boundary.** survey.mjs builds an immutable table for this path only. An 80 m packet carries the graph key, overlapping edge identifiers and index. One worker supplies road, plant and soil packets. Pending responses must still belong to the chart and requested window. The compact numeric indices inside the source renderer are local to one chart instance. Foreign graphs and unknown exits fail closed. An additional branch needs a chart and a new environment instance with its own cache. This experiment does not demonstrate live switching across arbitrary forks.
3. **World.** Original surface maps, atlas UVs, crown and soil data, instanced vegetation, tunnel fixtures, bank meshes, town blocks and road furniture use the source material and visibility code. The environment renders to the original offscreen targets and runs LightRig, cached sun, mirrored road, incremental cube, water reflection, air, exposure, glare and temporal processing. The Porsche keeps its glTF materials and receives the LightRig colours. A surface tag enables rigid reprojection. The body samples the dynamic probe without drawing itself into it. The laboratory menu remains the previous phase's scene.
4. **Versions.** One Three 0.187.0 instance serves the playable prototype. Vite deduplicates Three. The original app uses 0.180.0 separately. No renderer replacement, lockfile upgrade or WebGPU paths. The compiler and local browser accepted the imported Three shader APIs. The compatibility changes are confined to the game boundary and local survey materials. The Vite bundle still emits the existing Jolt node:module externalization and size warnings.
5. **Ownership.** kit/ contains reviewed generated modules, an original bridge calibration sample, environment binaries, maps and notices. Normal preparation checks the ledger before composing the unmodified Phase 5 host into ignored work/. Source imports are targeted, with the pinned renderer selection in pipeline.mjs and adjustments in patch.mjs. The original game, asset masters, captures and lab builds remain separate.

## Stability and review

The 13 reference images and 13 matching Valdora views are linked in the visual comparisons. The 12 driving-session captures include the menu and all five camera selections. The final road survey shows broken mirror patches instead of a flat sheen. The revised moving shots show sharper Porsche badging and body lines, the observatory above lakeside arches and the Valdora sign. The cockpit in the tunnel and the shaded switchback are particularly dark. Recheck visibility in those sections before changing the lighting globally.

The separate lifecycle run tested acceleration, glances, rear view, camera cycling, viewport resizing, different weather selections and three returns to setup. Each returned **210 geometries and 12 textures** with no live terrain worker or active chunks. Browser error and failed-response checks passed. The four timed runs had 210 geometries and 13 textures after leaving with audio enabled. The two test configurations use different viewport sizes and app paths. Stable counters are encouraging but do not constitute a general memory leak proof.

## Reproduce the tests

From this folder in a second terminal with Chrome installed and the preview active, run the following sequentially. Use unique output filenames for measurements. The harness refuses to overwrite a result. The screenshot commands deliberately refresh the local corresponding views.

```powershell
node --test verify.test.mjs
node surface-budget.mjs
node results.mjs
node lifecycle.mjs
node compare.mjs
node drive.mjs photos
node drive.mjs 720 work/run-720.json
node drive.mjs 1080 work/run-1080.json
node drive.mjs auto work/run-adaptive.json
```

To repeat the read-only asset audit or regenerate the kit use the pinned checkout and Blender 5.2.5 LTS. Only run the refresh on a clean development copy. Review the changed derivatives and ledger before committing.

```powershell
$env:STRADA = 'E:/strada-reference'
$env:BLENDER = 'E:/Blender/blender.exe'
node inventory.mjs
node prepare.mjs --refresh
```

To repeat the original survey, install the original runtime dependencies only into the ignored reference directory. Serve the separate audit build and run `node compare.mjs --reference` from another terminal. The original game remains read-only.

```powershell
npm install --prefix reference --ignore-scripts --no-audit --no-fund three@0.180.0 qrcode-generator@2.0.4
node reference.mjs
```

## Validation scope

Four Node tests cover the source ledger, original data-map payloads, seeded scatter, branch isolation, civil block coordinates and every drivable road packet. All 46,800 triangles were sampled at their centroids in Jolt. Maximum height disagreement was 0.000044 m. Every rendered ribbon vertex matched the existing surface within 0.2 mm. Static buildings, vegetation and kerbs are scenery. The continuous Phase 4 side barrier remains the collision boundary. Side street openings do not imply drivable exits.

The comparison views use the local studio mode in a separate test session. Timing runs use the actual game camera, dashboard and audio with no screenshots. Inputs use the baseline A controlled replay. Even a complete automated run measures this course only. Thermal endurance, human input latency and long sessions remain separate questions.
