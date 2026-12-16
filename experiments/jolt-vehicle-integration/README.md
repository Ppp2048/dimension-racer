# Circuit Drive · Phase 2 Jolt integration

An isolated keyboard driving experiment. All five circuits use the existing [seeded generator](../route-graph/graph.ts). Choose a dimension at rest in the pause menu. There are no portal transfers, final environments, fuel or boost.

The Porsche and fallback coupe share [vehicle audio](../presentation-prototype/audio/README.md). Use W or S to start audio, V to mute, and Esc → Audio mixer for levels and the shutdown preview. Use the [presentation preview](../presentation-prototype/README.md) for the cockpit mix.

## Start

Use Node.js 24 and npm. From the repository root, install the root toolchain once and install Jolt locally in this experiment.

```sh
npm ci
cd experiments/jolt-vehicle-integration
npm ci --ignore-scripts
npm run dev
```

Open [Circuit Drive](http://127.0.0.1:5197/?seed=2048&world=living-wilds) in desktop Chrome with WebGL2. To serve the built site instead, run `npm run build` then `npm run preview` and open [port 5198](http://127.0.0.1:5198/). Both servers bind to loopback. Three.js, Vite, TypeScript and Playwright come from the parent project. Only the local package depends on Jolt 1.1.2.

## First drive

Hold **W**. The default start is Living Wilds J2 heading toward J1. Before the first junction, press **1** to head toward the central hub JX or **2** to stay on the rim toward J8. The mint road on the minimap and the mint chevrons at the junction show the selection. Follow J7 from JX to rejoin the outer loop. Different seeds can change the exit order and ring direction.

| Input | Action |
| --- | --- |
| W / ↑ | Accelerate forward |
| S / ↓ | Brake forward motion, then reverse while held |
| A, D / ←, → | Steer directly, including while assistance is active |
| Space | Hold for rear handbrake and lower rear grip. Combine with steering to initiate a slide. |
| 1–3 or click a destination | Select an outgoing road at the upcoming junction |
| F | Toggle steering and corner speed assistance |
| R | Recover upright on the current road |
| Esc or pause button | Pause, change circuit or seed, or resume. Losing window focus also pauses. |

Assist starts enabled. It turns the front wheels toward the selected exit and brakes for bends while you hold the accelerator. Release steering to let it resume guidance. In manual mode, choose an exit for guidance and steer into it yourself. Slow down in advance of sharp turns. Reverse is for manoeuvring. Route progression follows forward travel on the directed graph. Driving back up an incoming road will not select a legal exit. Use R if you lose the intended path.

## Architecture

- [track.ts](track.ts) validates the original graph and reads only the chosen world's road edges. The 20-segment centreline samples in XZ and the 9 m widths are preserved. Elevations are translated to a local datum, scaled to 70% and eased between level junction approaches. A 5.5 cm sinusoidal perturbation away from the sockets exercises the suspension. These are prototype grades, independent of the authored Blender surfaces.
- Junctions have 11.5 m radius aprons. The builder evaluates the union of road corridors and aprons on a 1.25 m grid, clips each triangle to that field and extrudes only its exterior boundary. Branches therefore have no internal guardrails. [view.ts](view.ts) draws the same surface and boundary used by physics. Colour bands, vegetation, water and distant structures are decorative.
- [jolt.ts](jolt.ts) owns the native world, collision filters, static triangle mesh, 1,200 kg dynamic 1.82 × 0.48 × 4 m box, linear-cast collision detection, chassis exclusion filter, reusable ray collector and world-space normals. This is the only module importing Jolt. It adapts the [benchmark](../physics-benchmark/) to arbitrary mesh hits and yaw-aware recovery.
- [vehicle.ts](vehicle.ts) defines the physics interface and shared controller math. It uses Three.js vectors and quaternions without a renderer or DOM. Four independent vertical rays sample the actual ground. Spring force is 36 kN/m times compression minus 4.1 kN·s/m times normal velocity, clamped to positive load. Projected longitudinal and lateral impulses share a load-dependent grip limit. The force application point is raised 23 cm to moderate roll. The handbrake reduces rear grip. The four visible wheels are proxies, with no separate rigid bodies or drivetrain.
- [drive.ts](drive.ts) tracks progress on the current directed edge and ranks exits by heading. Selection sets a target only. On crossing the node, the outgoing corridor closest to the physical vehicle takes precedence. The optional pursuit controller requests steering and pedal inputs. It does not set body transforms. Explicit resets, initial placement and a below-world fallback can reposition the car. The recovery counter includes both manual and fallback resets.
- [main.ts](main.ts) maps keyboard input and advances a 120 Hz accumulator with at most 100 ms of elapsed time accepted per rendered frame. Larger stalls drop excess time. [view.ts](view.ts) follows the simulated pose with damped yaw and road pitch. [car.ts](car.ts) builds the placeholder body, wheels and brake lights from primitives. A separate 2D map shows the current lane, selected exit and vehicle heading.

## Reproduction and limits

Run the following commands inside this experiment with Google Chrome installed. For a different Chromium build use the Playwright browser installer from the repository root and set `BENCH_BROWSER=chromium`. Record the changed browser separately.

- `npm test` runs strict compilation, the production-style experiment build, [Node physics checks](drive.test.mjs) and [Chrome input checks](browser.mjs). It needs local port 5199. It exercises both first exits, wheel contact on all five circuits, manual handling, impact response, a 90-second simulated drive, keyboard input, pausing, resizing and a dimension/seed change.
- For the extended run in PowerShell use `$env:SOAK='1'` then `node --test drive.test.mjs`. Restore the normal duration with `Remove-Item Env:SOAK`. The extended test advances 108,000 fixed steps, without waiting for a display refresh.
- `npm run measure` serves the compiled demo and drives two separate Chrome pages at full pixel resolution. The test-only URL flag exposes read-only telemetry. Saved measurements and fresh screenshots go under ignored `test-results/`. The reviewed captures and measurements are listed in [the validation report](VALIDATION.md).

The driving model is arcade-oriented. Wheel raycasts and a rectangular hull cannot establish realistic tyre dynamics, underbody clearance or production damage behavior. Tight junctions require early steering. New seeds may place roads unusually close together. Shared pavement can exist where nearby corridors overlap, but only graph nodes create legal route transitions. The automated checks sample representative seeds and do not exhaust every generated configuration. Future work includes clearance rejection, wrong-way guidance, camera occlusion handling and sustained foreground profiling with representative scenery.
