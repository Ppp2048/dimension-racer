# Celestial Divide and Tour controls

The six-chapter experiment runs in the dimension-loop worktree. Open the [Tour](README.md) on a freshly started packed server so the phone relay and browser speak the same protocol.

## Driving

- **Manual** starts with lane following off. Press F for assist. R, road protection, 120 Hz Jolt and the car roster are unchanged. The flight from Glitched Reality to Unfinished World is on by default. Settings can disable it. Reduced motion skips it. Direct starts in Unfinished World skip the cinematic unless requested with `?start=paper&flight=preview`.
- The phone displays the garage selection confirmed by the driver. Use the arrows, lights and ignition before driving. Sound, view, pause, assist, recovery and pedals are available on the road. The screen icon on each device expands only that device. The browser must support fullscreen. See [pairing and reconnect](phone/README.md).
- The garage wall now holds socket rails, spanners, vented brake discs, calipers, hose and wheel gun geometry. The delivery check rejects the old graph monitors.
- [motor.mjs](motor.mjs) keeps one AudioWorklet and gain stage in the host. Only the active driver can update its packet. [link.ts](link.ts) and [jolt.ts](jolt.ts) carry the engine state and selected gear into the next frame. Flight lowers the engine under the existing voice. Muting, pausing and hiding the page silence the bus. A browser unable to create the shared worklet falls back to chapter audio, which can still restart at the boundary. No new recordings were added.

## Scenery

The four references informed the warm gold silhouettes, deep violet sky, pale marble and luminous lapis accents. The procedural module combines a meridian arch, an eight-spoke astrolabe, inset crystals and a layered colonnade.

[Blender source generator](sun-vault.py) writes SunVault-v1.blend and [SunVault-v1.glb](SunVault-v1.glb) beside the script. Run Blender with `--background --factory-startup --python sun-vault.py` from a fresh folder containing a copy of the script. Existing outputs are protected. Blender 5.2.5 created and reimported the module locally. The editable working file stays outside Git. Studio and Open Painter were not connected to a running session. This pass used Blender Python and Three.js directly.

- Four material meshes, 9,840 triangles. Vertex checks reserve ±6.7 m lateral clearance up to 6.8 m above the road. No collider, road survey or lane edits. The packed GLB uses EXT_meshopt_compression, 398,636 bytes from 620,516.
- [Sun Vault](sun-vault.mjs) places 15 bays along the road. Four instance batches cover the nearby set. [Palace](palace.mjs) also batches the 16 meridian towers. Seed 2048 controls world-space dust. The GPU draws a window through the 12,600 points.
- [Lighting](sky.mjs) uses a fixed sun and texel-aligned 1536² PCF shadow window. The road shader layers vein and grain variation. [Composite](marble.mjs) combines full-buffer edge filtering with a bloom buffer at one quarter of each dimension, a warm/cool split and ACES. Native mode keeps the full-size main buffer.
- [Electric crossing](threshold.mjs) changes the ceiling into descending bands of electricity. On arrival, the tunnel draws over the incoming road lights until it gradually uncovers them. The horizon follows the bend. Sunlight rises through the first 113 metres. The separate film in `origin/codex/02-celestial-divide-3km` at `948f3465667a5536b02d6934f4efd60c92fa7e89` is `experiments/02-celestial-divide/public/last-gate.mp4`. The owner declined this 43.04 s preview. Keep it out of the Tour.

## Iris Xe samples

Headless Chrome 159.0.8154.108, ANGLE D3D11, i7-1255U, Iris Xe, Porsche 911 Turbo S, chase camera, device scale 1. Each sample covered about six seconds near the first arches after warm-up. [Before](evidence-sun-vault/baseline.json) and [after](evidence-sun-vault/vault.json) include actual buffer sizes, p99, ticks and errors.

| Display and mode | Drawing buffer | FPS before | FPS after | p95 ms before | p95 ms after |
| --- | --- | ---: | ---: | ---: | ---: |
| 720p native | 1280 × 720 | 42.72 | 55.83 | 33.5 | 33.3 |
| 1080p native | 1920 × 1080 | 28.43 | 40.22 | 50.0 | 33.8 |
| 1080p Auto | 1280 × 720 | 41.56 | 55.33 | 33.7 | 33.3 |

These are individual short, muted chapter runs. Background load and shader caches can change results. The tests exclude overlapping chapter preparation. No sample guarantees sustained 60 FPS. Use Auto for smoother driving on this laptop.

## Browser evidence

[Causeway](evidence-sun-vault/causeway.jpg) · [Electric exit and descent](evidence-sun-vault/reveal.jpg) · [Garage](evidence-sun-vault/garage.jpg) · [Phone selector](evidence-sun-vault/selector.png) · [Phone driving](evidence-sun-vault/controller.png)

[Normal-speed crossing](evidence-sun-vault/live.jpg) · [Events](evidence-sun-vault/timings.json) · [Audio](evidence-sun-vault/audio.json) · [Host fade](evidence-sun-vault/transits.json) · [Frame samples](evidence-sun-vault/sectors.json)

In the normal-speed 720p assisted drive with sound, Glitched Reality reported ready about 69.5 s before the Celestial exit. First paint was reported 45 ms after exit. One rendered view stayed opaque through the fade. No loading card appeared. The longest host interval sampled during the fade was 50.2 ms. The worst driver frame interval across the Celestial run was 200 ms. The 42–430 m segment, including background preparation, averaged 46.85 FPS (538 intervals in 11.483 s). The 45 ms figure measures messages reaching the host, not display latency.

The same engine processor advanced from 31,744 to 32,512 blocks, with zero gaps in its sample-frame counter and the same gain on both sides. Both thunder cues started. The separate [accelerated drive](evidence-sun-vault/accelerated.json) through the black hole also reached narrated flight with zero observed worklet gaps. This counter cannot certify speaker output or rule out an audible pitch change under load. Accelerating the middle of each chapter can outrun background loading. The next driver reported ready 939 ms after the first exit and 10.526 s after the second in that stress run.

The 911 completed Valdora → Celestial Divide → Glitched Reality → Unfinished World → Lost Ages → Living Wilds → Valdora using assisted accelerated timestamps, including the flight. No recoveries, damage or browser errors were recorded. The archive tunnel samples measured 37.470 and 37.454 m/s. These driving checks deliberately request assist for repeatability.

## Additional checks

- Both driver type checks, Meshoptimizer delivery, host and tidal tests passed. The root build completed with a Vite chunk-size warning. Five route tests, two Chromium tests, the asset setup and all five environment checks passed.
- Fresh starts in all six worlds reported assist off. The pause checks verified frozen physics ticks, changing assist and units, and resuming each world. The garage test exercised five viewports, vehicle selection, ignition and desktop fullscreen without a driver pause.
- Chrome decoded QR codes at four viewport sizes. Two separate browser contexts exercised car changes, phone fullscreen, headlights, ignition, multitouch, sound commands, a requested early handoff, reconnect and disconnect pause. A physical handset on the same Wi-Fi remains untested.

## Reproduce

Run from the linked worktree with Node 24. See [the setup instructions](README.md) for dependencies. Start the server in one PowerShell window.

```powershell
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5280
```

In a second window run the checks sequentially. The phone checks use a real local listener and a second emulated Chrome context. Keep the pairing slot free.

```powershell
$env:TOUR_PORT='5280'
node --test --test-concurrency=1 experiments/dimension-loop/host.test.mjs experiments/dimension-loop/tidal.test.mjs experiments/dimension-loop/delivery.test.mjs
node --test experiments/dimension-loop/phone/pairing.test.mjs
node experiments/dimension-loop/phone/check.mjs
node experiments/dimension-loop/grid.test.mjs
node experiments/dimension-loop/pause.test.mjs
node experiments/dimension-loop/verify.mjs 0 --flight --tunnel
node experiments/dimension-loop/travel.mjs repeat-live 0 1 5280 celestial --portals --thunder
node experiments/dimension-loop/travel.mjs repeat-flight 720 2 5280 celestial --portals --thunder
node experiments/dimension-loop/performance.mjs repeat 6 celestial
```

The original five environment checks cover the shared assets. The Tour build, delivery checks, Blender reimport and browser runs exercise this separate module. No changes were published.
