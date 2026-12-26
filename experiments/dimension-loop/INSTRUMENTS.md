# Jolt Tour · Dashboard and shadow pass

This pass is local to the Tour. The vehicle GLBs, source textures, Jolt simulation, road geometry, camera controls and production app are unchanged. In the garage select a car, press **E**, then use **C** to cycle to Cockpit. Settings switches between km/h and mph.

## Instruments

[speedometer.ts](speedometer.ts) reads the signed vehicle speed once per presented frame, takes its magnitude with the existing speed conversion and shares the rounded value with both displays. Reverse uses a positive speed and R. A 270° sweep spans 0–360 km/h or the corresponding mph range. The numeric value can exceed the arc. The HTML dial keeps the existing speed, gear and unit elements in both drivers. Its size responds to viewport height and width.

| Cockpit | Instrument |
| --- | --- |
| Porsche 911 Turbo S | Live circular face in the central bezel |
| 1969 Ford Mustang Mach 1 | Live circular face on the right speed gauge, with the separate left tachometer retained |
| Carbon, Zonda R, GR Supra, Aventador, Hybrid, Daytona | Canvas texture on the original driver display UVs |
| Mercedes-AMG GT3 | Separate speed and gear banks framing the steering boss, with a slightly higher eyepoint |
| Obsidian GT | HUD only. The supplied mesh has no visible instrument cluster |

The small instrument texture updates only when the formatted speed, units or gear change. The screens follow the car through head turns, occlusion, steering and the paper assembly. These are speed instruments. Other stock dials and the clock retain their model details.

[Side-by-side speed checks](evidence-instruments/cabins.jpg) show the first ten views in garage order, then Valdora, Celestial Divide, Unfinished World, Lost Ages and Living Wilds. Each pair comes from a single live screenshot. All fourteen visible clusters matched the HUD in the final captures. [Mustang in the paper world](evidence-instruments/mustang.jpg) · [GT3 cockpit](evidence-instruments/amg.jpg)

## Moving and static shadows

[road-shade.ts](road-shade.ts) projects a soft vehicle envelope using the current key light in the road plane. The chassis, roof and tyres have different contact weights. Each vehicle has a footprint calibrated to its dimensions. Suspension, steering orientation and bank move the footprint. The paper world keeps its jump and build fades. The road shadow is an approximation with rounded sections, so fine details such as mirrors, spoilers and individual spokes do not have exact silhouettes. It adds no per-frame full-car depth pass. The travelling car is excluded from the static scenery caches.

The body receives standard filtered scene shadows where available. A stable filter orientation and a roughness floor on selected glossy materials reduce moving sparkle. [road-lighting.mjs](road-lighting.mjs) samples the current and previous Alpine and forest comparison maps on the paint and road shade. Only complete maps reach the display. Glitched Reality keeps its emissive road, local projection and black-hole fade. It has no static sunlight map to extend.

The five existing sun windows now look farther ahead. Celestial railings and distant paper shells participate in the depth pass. Lost Ages snaps its shadow origin to light-space texels. The Tour generator applies the Alpine and jungle changes when rebuilding, so the generated work folder is disposable.

| Road | Map width in pixels on laptop settings | Half width in metres | Forward offset in metres | Largest sampled distance to window centre in metres |
| --- | ---: | ---: | ---: | ---: |
| Valdora | 1536 | 154 | 104 | 124.01 |
| Celestial Divide | 2048 | 144 | 100 | 117.57 |
| Unfinished World | 1792 | 144 | 96 | 104.50 |
| Lost Ages | 2048 | 151 | 100 | 117.16 |
| Living Wilds forest | 2048 | 176 | 104 | 145.00 |

The geometry check stepped by one metre over each survey with 200 m of road remaining. It sampled both sides at 0, 100 and 200 m, plus a forward allowance for cached updates of 26, 16, 16 and 47 m in Valdora, Celestial Divide, Lost Ages and the forest respectively. Paper uses its actual 5.4 m half width. The other probes used ±6 m. The distances are bounds on projection fit, measured from nominal centre before texel snapping. The forest has a separate entrance and exit lighting regime. These results describe coverage of the road. Individual props can still change detail levels, and fog, emissive surfaces and tunnels affect visibility. [Celestial chase view](evidence-instruments/celestial.jpg) · [Forest chase view](evidence-instruments/forest.jpg)

## Reproduce

Use Node 24 from the linked workspace with hydrated assets. In one terminal run

```powershell
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5283
```

In a second terminal run

```powershell
$env:TOUR_PORT='5283'
node --test experiments/dimension-loop/delivery.test.mjs
node experiments/dimension-loop/speed-shadow.test.mjs
node experiments/dimension-loop/engine-drive.mjs
```

The [browser test](speed-shadow.test.mjs) uses the real packed Tour drivers, host handoff, cockpit control and braking inputs. It checks the HUD, dashboard drawing calls, gear-independent speed, angular motion, a finite light projection sent to WebGL and browser errors. It accepts individual cases, for example `glitched-7 paper-3`. Screenshots go under `test-results/clusters/`. These are isolated chapter drives. Full laps and every possible combination of car, chapter and weather were outside this check.

## Local check · 26 December 2026

The two strict TypeScript checks, packed Tour build and three delivery tests passed. The browser test passed all 15 cases. I also selected the Daytona from the 911 garage, started it with E, accelerated and entered Cockpit. The lower-left dial remained readable at 844 × 390 and 390 × 844. The pre-existing fullscreen control sits close to the pause control in portrait.

The [native interval log](evidence-instruments/native.json) records two five-second Chrome 159.0.8154.108 headless samples on the i7-1255U, 16 GB and Iris Xe with ANGLE D3D11. These are submitted HUD frame intervals from the Koenigsegg cockpit starting at 20 m in Valdora with audio enabled. The benchmark used port 5283 and redirected its output to a fresh directory to keep earlier evidence intact.

| Native viewport | Intervals | FPS | Median ms | p95 ms | Maximum ms | Audio block gaps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 | 273 | 54.6 | 16.7 | 33.3 | 50.1 | 0 |
| 1920 × 1080 | 195 | 39.0 | 17.0 | 49.6 | 50.5 | 0 |

The 1080p sample misses the 60 FPS target. Keep Auto on this laptop. Results varied with load. During tuning an earlier run stopped on two audio worklet gaps and a subsequent diagnostic measured 29.1 and 19.8 FPS. The laptop was on battery with about 2 GB free when checked. The final pass uses two filtered samples per map on the car, reuses material hooks and lowers the Alpine laptop shadow target to 1536² while keeping its forward reach. Changes in host load prevent attributing the entire difference to those edits. The original engine check passed both resolutions in the final run. These short runs do not establish worst-case timings or guarantee constant FPS across the Tour.
