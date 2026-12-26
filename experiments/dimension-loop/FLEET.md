# Ten-car Jolt Tour

**Current revision** · See [engines and updated interiors](ENGINES.md) for the eight revised GLBs, ten sound profiles and the garage test. The following inventory and measurements describe the earlier 22e428e fleet.

[Open the garage](http://127.0.0.1:5273/?car=2) · [Play the narrated flight](http://127.0.0.1:5273/?start=paper&flight=preview&car=4) · [Run locally](README.md)

## Cars

Choose a car on the title screen or select one of the ten marks under the garage name. The arrows, left and right keys and swipe still work. Drag to orbit, press **H** to check headlights, then **E** to start. Mid-Tour arrivals retain the chosen model. **C** cycles through five views. [Garage frames](evidence-fleet/garage.jpg) · [Cockpit frames](evidence-fleet/cockpits.jpg) · [Zonda circuit](evidence-fleet/circuit.jpg)

| URL | Garage label | Source |
| --- | --- | --- |
| [car=0](http://127.0.0.1:5273/?car=0) | Porsche 911 Turbo S | Existing Porsche visual |
| [car=1](http://127.0.0.1:5273/?car=1) | Obsidian GT | Existing Alpine GT |
| [car=2](http://127.0.0.1:5273/?car=2) | Koenigsegg Carbon | [carbon.glb](fleet/carbon.glb) |
| [car=3](http://127.0.0.1:5273/?car=3) | 1969 Ford Mustang Mach 1 | [fastback.glb](fleet/fastback.glb) |
| [car=4](http://127.0.0.1:5273/?car=4) | Pagani Zonda R | [zonda.glb](fleet/zonda.glb) |
| [car=5](http://127.0.0.1:5273/?car=5) | Toyota GR Supra Widebody | [nocturne.glb](fleet/nocturne.glb) |
| [car=6](http://127.0.0.1:5273/?car=6) | Lamborghini Aventador Roadster | [aventador.glb](fleet/aventador.glb) |
| [car=7](http://127.0.0.1:5273/?car=7) | Mercedes-AMG GT3 | [amg.glb](fleet/amg.glb) |
| [car=8](http://127.0.0.1:5273/?car=8) | All-Terrain Hybrid Concept | [hybrid.glb](fleet/hybrid.glb) |
| [car=9](http://127.0.0.1:5273/?car=9) | Ferrari Daytona SP3 | [daytona.glb](fleet/daytona.glb) |

Slots 2 to 9 come from [Somu's cars branch at 22e428e](https://github.com/Ppp2048/dimension-racer/tree/22e428efa970e9b875aada7b668d404001cd9417/experiments/04-lost-ages/public). The GLBs retain their original Git LFS bytes. The [source inventory](https://github.com/Ppp2048/dimension-racer/blob/22e428efa970e9b875aada7b668d404001cd9417/experiments/04-lost-ages/VEHICLE-SOURCES.md) describes seven original approximations and the adapted [Pagani Zonda R](https://sketchfab.com/3d-models/pagani-zonda-r-6cf8c75a54794fdf895c2d005cbde426) by Govind B Raj under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Credits and modifications](fleet/ZONDA-CREDITS.txt) are also linked from the Zonda selection. Manufacturer and livery permissions remain unverified.

[Vehicle adapter](vehicle.ts) rotates the supplied models into the Tour's +Z convention. Each visual tyre uses its own rolling radius and the corresponding Jolt suspension travel. The front hubs and calipers steer together. Only the wheels spin. Head and tail emitters follow the existing light and brake inputs. All eight have separate cabin geometry and per-car eye offsets. No animation clips shipped with these models. The 120 Hz physics, collision hull, engine audio and tuning remain shared, including on the taller hybrid. The car models and credit file were taken in isolation from the branch's controller and networking code.

Both drivers deliver the same packed files. Together the eight go from 61,447,720 to 41,312,268 bytes with Meshoptimizer, a 32.8% reduction. Each driver requests its selected car. The garage retains at most three rigs between selections and disposes of the others. [Flight and paper frames](evidence-fleet/reveal.jpg) show the same vehicle across the space shot and ink assembly. The test injected front-right tyre damage to exercise repairs. An ordinary Glitched exit carries no damage.

## Driving and presentation

- **Bifrost.** Slower ribbon movement, softer narrow highlights and a 230 ms overlap in normal motion. Haze opens over 68 m on the receiving road. The sun and reflections build up between 13 and 96 m. After the fade, the host requests release of the hidden Alpine WebGL context ahead of removing its frame. The active driver continues to run. A held touch pedal retains its original owner until release. [Approach study](evidence-fleet/bifrost.jpg)
- **Glitched Reality.** Energy rails still contain the car. The driver ignores incoming damage, contact wear, flat tyre audio and service actions. **R** still recovers position. The exemption uses the energy road IDs so the separate paper driver's event horizon keeps its damage and repair handling.
- **Lost Ages.** Wall vertices, collision surface and containment use one width function. The road stays 10.7 m wide at the entrances, widens over 140–240 m to 14 m and narrows between 2,770 and 2,885 m. The centreline and bore remain in place. The Tour omits the 631 m and 1,711 m storm cores, retaining 12 of 14 with their original motion. The standalone desert retains all 14.
- **Flight.** Open Settings and enable space flight with reduced motion off. The local-only “Wake up to reality” preview (excluded from V1) uses only the audio from the supplied Madara clip (0.19–2.32 s). The edit keeps the original pitch and timing with short fades at the trim points. The in-game mix retains the quiet echo, effects, master and mute controls. The earlier [Sound recording](racing-intro.mp3) is preserved. The supplied clip is for local preview pending redistribution clearance.

## Measurements

The i7-1255U laptop used Chrome 159.0.8154.108, Intel Iris Xe through ANGLE D3D11 and the Porsche chase view. [Native sector samples](evidence-fleet/sectors.json) accelerate only the lead-in. These are short headless runs without chapter loading, measured before the change to Alpine context retirement.

| Sector | Buffer | Frames | FPS | Median ms | p95 ms |
| --- | --- | ---: | ---: | ---: | ---: |
| Valdora 3,590–3,870 m | 1280×720 | 262 | 60.00 | 16.7 | 16.9 |
| Valdora 3,590–3,870 m | 1920×1080 | 243 | 55.65 | 16.7 | 33.3 |
| Dunes 400–730 m | 1280×720 | 528 | 51.26 | 16.7 | 33.4 |
| Dunes 400–730 m | 1920×1080 | 369 | 35.77 | 33.1 | 33.7 |

Use Adaptive on this laptop. A separate 720p Adaptive replay recorded exit to first paint acknowledgement and frame gaps of at least 80 ms around each transfer. The [initial replay](evidence-fleet/before.json) measured 38 ms to Celestial paint with a 200 ms gap shortly afterwards. The [final replay](evidence-fleet/after.json) measured 20 ms to paint and one 117 ms gap at 24 m. The next electric transfer measured 14 ms to paint and a 150 ms gap. These timings exclude display scanout. Cache, power and background load can vary. Hitches remain possible.

## Validation

Blender 5.2.5 LTS imported all eight source GLBs in empty background scenes. Each had a chassis, cockpit, four wheels and four calipers. The imports contained 68–92 objects, 20–26 materials and zero authored actions. SHA-256 checks matched all eight LFS pointers at the pinned commit.

The root build, five graph tests, two Playwright smoke tests, existing environment checks, both Tour driver builds and type checks, eleven focused tests and the six pause menus passed locally. The packed browser tests exercise the garage, ignition, headlights, brake lights, suspension, steering, rotating wheels, calipers and cockpit. The eight additional vehicles also went through the optional flight and the Unfinished World drawing sequence. The Zonda completed the entire six-world circuit back to Valdora on accelerated presentation timestamps. The containment suite ran manual driving, weaving, sustained steering and braking in all six chapters with no recoveries or chassis footprint violations. The joined Jolt surface test samples both walls every metre and follows the same chassis through the Sphinx.

Run sequentially with the rebuilt Tour served on port 5273.

```powershell
$env:TOUR_PORT='5273'
node --test --test-concurrency=1 experiments/dimension-loop/damage.test.mjs experiments/dimension-loop/delivery.test.mjs experiments/dimension-loop/host.test.mjs experiments/dimension-loop/tidal.test.mjs experiments/dimension-loop/monuments.test.mjs
node experiments/dimension-loop/grid.test.mjs
node experiments/dimension-loop/fleet.test.mjs
node experiments/dimension-loop/fleet.test.mjs --paper
node experiments/dimension-loop/flight.test.mjs
node experiments/dimension-loop/impact.mjs
node experiments/dimension-loop/physics.mjs
node experiments/dimension-loop/containment.mjs
node experiments/dimension-loop/pause.test.mjs
node experiments/dimension-loop/verify.mjs 4 --flight --tunnel
node experiments/dimension-loop/sections.mjs local 5273 rainbow-native720 rainbow-native1080 dunes-native720 dunes-native1080
node experiments/dimension-loop/continuity.mjs local --gates
```
