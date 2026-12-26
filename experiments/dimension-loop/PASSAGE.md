# The Sphinx passage and World Tour

[Start menu](http://127.0.0.1:5273/) · [Start in Lost Ages](http://127.0.0.1:5273/?start=ages) · [Build instructions](README.md)

## Start menu

Choose the vehicle and starting world with the lower arrows. Open the sliders to select adaptive or native resolution, units or reduced motion. The speaker toggles sound and Controls opens the key list. Enter or Start Tour begins loading the selected chapter. Default launch remains the 911 with assist on at the original Valdora start. A direct link with `start`, `car` or `inspect` skips this screen. Refresh the root URL to return.

The title and emblem are custom SVG lettering. The fixed [Valdora key art](valdora.webp) was generated for this menu with imagegen and encoded locally as WebP. It stays the same when selecting cars and worlds. The [desktop](evidence-gallery/menu.jpg) and [phone](evidence-gallery/phone.jpg) pictures show this menu. The other pictures below show the running WebGL game.

## One road

The moving seal still sinks. [The connected view](gallery.mjs) hides the GLB's solid shadow plate and the overscan sand behind the old endpoint. The source GLB and standalone scenes remain untouched.

- [The survey](passage.ts) builds backwards from the unchanged Wilds origin. The first bend turns right and the second turns left. The 240 m connector ends with 18 m of straight road, followed by the existing 90 m straight to the forest. The road narrows gradually from 10.70 m to 9.17 m and adopts the forest crown and edge positions.
- [The collider builder](roads.ts) joins the lane sets, wall triangles and road surfaces before creating Jolt. The incoming vehicle, gearbox, camera and controller stay alive across stations 3000, 3240 and 3330. The same frame sends a title change at 3330. Valdora preloads later. Direct starts in Living Wilds still use the original short approach.
- [The gallery generator](gallery-kit.mjs) uses the same centreline as physics. The indexed stone sweep, ribs, lamps and edging share one material, 15,195 vertices and 24,012 triangles. The generated GLB in the build output goes through Meshoptimizer (631,720 to 343,756 bytes). The runtime binds the existing grove stone texture. No new physics colliders are derived from decorative meshes.
- The two landscape renderers share one WebGL context. The bends hide distant scenery while the camera looks forward. The far opening displays the running forest pass under the foreground vault. Warm-up draws the forest, vehicle and gallery before the first drive. Adaptive resize is deferred to the beginning of a draw to avoid clearing the frame after presentation. This increases the upfront cost of loading Lost Ages and keeps two sets of art resident.

[Sequence](evidence-gallery/sequence.jpg) · [Open mouth](evidence-gallery/mouth.jpg) · [First turn](evidence-gallery/turn.jpg) · [Second turn](evidence-gallery/bend.jpg) · [Straight](evidence-gallery/straight.jpg) · [Forest](evidence-gallery/forest.jpg)

## Driving

[The Tour adapter](jolt.ts) opts the existing Sport vehicle into a [grip tune](../strada-adoption/playable/pass/power.ts) on all connected chapters. All three visuals use that chassis. The standalone comparison retains its old defaults. The original Jolt timestep is 120 Hz. The four suspension rays, brakes, powertrain and handling during handbrake use remain intact. Forward driving gets firmer lateral tyre response, a little more rear grip, and a speed-dependent maximum steering angle based on the wheelbase. This limits oversteering at highway speed. The tradeoff is less rotation for an abrupt full-lock input. Use Space for deliberate breakaway and F to toggle assist.

These are original tuning decisions. No game code or vehicle data from other racing titles was imported. The steering checks do not establish subjective realism or guarantee control on every surface.

### Fixed-step comparison

Chrome and the same flat opening straight, identical steering inputs for 39 ticks starting at tick 24, fixed initial speed request. The measurement covers the pulse and release through tick 99, except for handbrake, which is sampled through the end of the pulse. Slip is the absolute chassis sideslip angle in degrees. The columns give peak slip for each pass.

| Initial speed | Input | Earlier | Tour |
| --- | --- | ---: | ---: |
| 54 km/h | Full steering, coasting | 1.904° | 1.113° |
| 90 km/h | Full input, opposite direction, coasting | 5.203° | 0.666° |
| 126 km/h | Full input, coasting | 6.387° | 0.937° |
| 126 km/h | 45% input, accelerating | 5.120° | 0.445° |
| 126 km/h | Full input, assisted acceleration | 4.715° | 2.388° |
| 90 km/h | Full input, hard braking | 0.425° | 0.425° |
| 90 km/h | Handbrake held | 6.506° | 6.506° |

[Raw steering trials](evidence-gallery/grip.txt) list initial m/s, turn, gas and mode, then peak slip, peak yaw rate, lateral excursion, impact and exit speed for each profile. Peak yaw rate at 90 km/h coasting fell from 0.706 to 0.455 rad/s. Braking and the handbrake comparisons matched within 0.0001. Both straight-line acceleration and braking checks matched.

[Route tests](evidence-gallery/physics.txt) include starts from rest and requests for 83 m/s clamped by the original approach speed limiter. Both assisted drives reached 230 m into the native Wilds chart with zero seam gap, zero recoveries, zero impact and continuous ground contact in the measured crossing. Peak lateral error in the bends was 0.102 m or less. The largest chassis displacement was under 0.46 m per tick. Elsewhere on the standalone dune test there were two consecutive airborne ticks. [Accelerated Tour trace](evidence-gallery/loop.json) verifies all six worlds and return, with no new frame, chapter veil or exit message at this one boundary. Its accelerated timestamps are unsuitable for FPS measurements.

## Crossing performance

Local Chrome 158.0.8127.108 on Windows, i7-1255U, 16 GB, Iris Xe via ANGLE D3D11. The Porsche uses assisted W, Chase and native buffers. The sector harness advances the approach quickly, then measures real browser animation-frame intervals between 2920 and 3400 m with no screenshots during timing. Timing and visual replays use separate pages.

| Native size | Frames | Average FPS | Median ms | p95 ms | Worst ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 | 867 | 56.85 | 16.7 | 32.9 | 33.8 |
| 1920 × 1080 | 687 | 45.10 | 16.8 | 33.6 | 50.3 |

[Final samples](evidence-gallery/sector.json) · [Before warm-up](evidence-gallery/cold.json) · [First warm-up run](evidence-gallery/warm.json)

Before drawing the actual forest during loading, the worst intervals at the forest renderer's first use were 700 ms and 566.6 ms. The first warmed runs averaged 39.78 and 33.89 FPS, with worst intervals of 66.8 and 83.7 ms. Final runs used the new steering tune. System load, caches and scene timing varied. These short tests measure the crossing only. They exclude the initial loading screen, and other chapter changes can still show a loading card. There is no guaranteed 60 FPS result.

## Reproduce

With the [packed Tour server](README.md) running, use Node 24 and local Chrome. The test scripts use the repository's existing Playwright and Vite packages.

```powershell
$env:TOUR_PORT='5273'
node experiments/dimension-loop/grid.test.mjs
node experiments/dimension-loop/grip.mjs
node experiments/dimension-loop/physics.mjs
node --test --test-concurrency=1 experiments/dimension-loop/delivery.test.mjs experiments/dimension-loop/host.test.mjs experiments/dimension-loop/tidal.test.mjs
node experiments/dimension-loop/travel.mjs joined 950 6 5273 valdora
node experiments/dimension-loop/sections.mjs sphinxGrip 5273 bore720 bore1080 bore
```

The root build, route and Playwright checks passed, as did the two linked TypeScript checks, all five archived environment checks and the Wilds entry and ridge tests run from `experiments/wilds-journey`. Menu tests cover five viewport sizes, selecting a world, opening controls, setting reduced motion, muting, changing units and launching the GT. Visual review covered the forward chase view, including the brow of the ramp, both turns and the exit. Other camera directions, prolonged manual driving and controller feel still need human review.
