# Six-world Tour driving review

[Play locally](http://127.0.0.1:5273/) · [Run the packed build](README.md) · [Handling results](evidence-handling/containment.txt) · [Frame samples](evidence-handling/metrics.json)

Use **Auto** on Iris Xe. Select either car, press **E** in the garage, then hold **W**. Use **F** to toggle steering assist. The chassis limits remain enabled in both modes. Use **Space** to initiate a slide.

## What changed

- **Lost Ages.** The full-throttle manual replay previously reached 167° of tilt, strayed over 47 m from centre and needed recovery around 390 m. The Tour now checks stopping distance to crests, damps excess roll and yaw, and reduces outward velocity near the road edge. It checks the projected corners of the car before correcting its position. The same replay reached 3,000 m with 28.13° peak tilt and 4.28 m maximum centre offset. Tilt includes the slope under the car.
- **Across the Tour.** The guard in [stability.ts](stability.ts) runs after Jolt contact resolution at 120 Hz, before the next lane is selected. The shared driver exposes an optional correction hook. Only the linked drive opts into these limits. The car keeps its suspension and can jump. Progressive steering and slip correction give the driver more authority to turn away from the edge. These are original arcade assists. They intentionally limit speed on some approaches and can redirect a car that is being steered into a wall.
- **Valdora to Celestial Divide.** A braking curve on the last straight matches the receiving bend. Thin coloured bundles converge with travelling light on a shared clock. The car stays visible through the crossing. [Bifrost sequence](evidence-handling/handling-v2-bifrost.jpg)
- **Celestial Divide to Glitched Reality.** A short road-following tunnel spans 24 m before the seam and 18 m beyond it. Blue and violet discharges travel along ribs with light on the road and car. Its shell uses the Meshoptimizer delivery path. [Electric tunnel](evidence-handling/handling-v2-sky.jpg)
- **Glitched Reality.** A fixed 5 m lane transfer tolerance excluded lines near the edges of the 14.5 m road. The Tour now checks the actual half-width and advances the visual distance during the 3 m overlap. The black hole still pulls the strands inward, but convergence is concentrated in the final 46 m and the deck dissolves from the sides in the last 26 m. Contact continues to the crossing. The reflection pass skips the duplicate vehicle and can reuse a recent projection. [Black hole approach](evidence-handling/drive-final-hole.jpg)
- **Unfinished World and beyond.** The paper jumps, archive tunnel, connected Sphinx road and forest return remain. The sand renderer warms up the camel draw before the drive, reuses stationary sun shadows and avoids multisampling in the Tour. [Dunes](evidence-handling/drive-final-sand.jpg)

Separate chapters still blend after the receiving renderer paints. A cold or slow load can hold the outgoing frame. The Sphinx passage runs in one continuous physics session. No original Blender scenes, road layouts or production game files changed.

## Driving checks

The [911](evidence-handling/tour-guard-0.jpg) and [Obsidian GT](evidence-handling/tour-guard-1.jpg) each completed the six chapters and returned to Valdora. The scripted pass held throttle, checked vehicle telemetry and browser errors, then steered, braked and resized after the return. It advances presentation timestamps to cover distance quickly. Use the separate real-time samples below for performance. The crossing strips show selected stations from isolated runs.

All 24 stress runs finished with zero recoveries and zero chassis exits. Each chapter received a requested 83 m/s entry, subject to its approach limit. The four cases were manual full throttle with no steering, a 10 s weave, 2.625 s held lock and 80 ticks of braking with 46 ticks of handbrake. The last three use assist. The test checks the projected footprint with a 1 cm tolerance. The forest rows include the drive through the desert and the Sphinx. The worst Lost Ages tilt was 29.16° and all wheels lost contact for at most two consecutive ticks. The Glitched station never stepped backwards by more than 5 cm.

Eight route and passage checks covered stopped and fast entries, including one Jolt body through the Sphinx and into the forest. Nine grip comparisons covered turns, coasting, acceleration, braking and the handbrake. At 35 m/s, peak slip in the full-lock coasting turn fell from 6.39° to 0.94°. The 25 m/s handbrake case kept 6.51° peak slip. These scripted cases cannot cover every driver input.

Keyboard and garage checks passed at five viewport sizes. Two Chrome sessions tested QR pairing, ignition, steering, pedal slide, cancellation, pause, a requested early Valdora to Celestial transfer, reconnect and disconnect. A physical phone was not used. The Tour delivery, host and tidal tests, driver type checks, packed Tour build, root build, five route tests and two root Playwright tests passed. Vite reported a root bundle size warning.

## Iris Xe observations

Intel i7-1255U, 16 GB, Iris Xe, Chrome 159.0.8154.108, ANGLE D3D11. The paper frame did not expose a GPU string. Each isolated chapter starts with the Porsche in Chase, muted, 36 m/s requested, assisted throttle held. The harness fast-forwards up to each interval and records real browser animation callback times within it. These short single passes exclude chapter loading and do not measure GPU presentation or sustained thermal performance.

| Sector in metres | Native 720p FPS | p95 ms | Native 1080p FPS | p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Valdora 3590–3870 | 41.77 | 33.4 | 31.37 | 49.9 |
| Celestial 2790–2998 | 41.36 | 33.5 | 31.55 | 50.1 |
| Glitched 2560–2825 | 36.67 | 33.5 | 24.76 | 50.4 |
| Unfinished 1780–2090 | 43.33 | 33.5 | 38.36 | 33.8 |
| Lost Ages 400–730 | 36.74 | 33.6 | 21.71 | 83.3 |
| Living Wilds 240–560 | 28.58 | 50.5 | 16.60 | 83.4 |

**Auto** used 960×540 in the 720p Glitched window (44.01 FPS). The forest averaged 46.52 FPS in a 720p window with 928×522 and 1152×648 buffers. It averaged 44.39 FPS in a 1080p window with 864×486, 1104×621 and 1280×720 buffers. The native 60 FPS target remains open.

The 720p dune sample at 462.47 m fell from 133.4 ms to 16.7 ms. The final sector maximum was 50.5 ms at 720p. Native 1080p still had a 116.4 ms spike near 637 m, and the dune p95 rose from 66.8 to 83.3 ms. In the JSON, drive-timing contains the earlier dune pass and the Celestial measurements. Use drive-final for the later dune and Glitched results. Samples are pairs of metres and milliseconds rounded to two decimals.

## Repeat locally

Follow the [setup](README.md) and run the packed server on 5273. In another PowerShell window at the worktree root, run these sequentially. The unbundled physics probes use local ports 5274 and 5276.

```powershell
$env:TOUR_PORT='5273'
node experiments/dimension-loop/containment.mjs
node experiments/dimension-loop/physics.mjs
node experiments/dimension-loop/grip.mjs
node experiments/dimension-loop/verify.mjs 0
node experiments/dimension-loop/verify.mjs 1
node experiments/dimension-loop/grid.test.mjs
node --test --test-concurrency=1 experiments/dimension-loop/delivery.test.mjs experiments/dimension-loop/host.test.mjs experiments/dimension-loop/tidal.test.mjs
node experiments/dimension-loop/sections.mjs review 5273 rainbow-native720 rainbow-native1080 storm-native720 storm-native1080 horizon-native720 horizon-native1080 dragon-native720 dragon-native1080 dunes-native720 dunes-native1080 canopy-native720 canopy-native1080 horizon canopy720 canopy1080
```

See the [phone checks](phone/README.md) for LAN requirements. Repeat timings are written under `test-results/sections-review/`.
