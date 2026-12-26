# Valdora pit garage and the clock road

[Choose a car](http://127.0.0.1:5273/) · [Porsche 911 Turbo S](http://127.0.0.1:5273/?car=0) · [Obsidian GT](http://127.0.0.1:5273/?car=1) · [Unfinished World](http://127.0.0.1:5273/?start=paper) · [Build and serve](README.md)

## Inspection bay

Drag horizontally for a walk around the car. Toggle the headlights with **H** or **Lights**. Start the engine with **E** or **Start engine**. The reduced-motion preference leaves the inspection strip stationary. The garage does not advance driving physics.

![The two parked vehicles and reverse angles](evidence-paddock/garage.jpg)

[911 front view](evidence-paddock/porsche.jpg) · [Obsidian front view](evidence-paddock/obsidian.jpg) · [Different light positions](evidence-paddock/glints.jpg)

- [garage-kit.mjs](garage-kit.mjs) builds a gantry, tool storage, looped air lines, workstations and inspection lights. [studio.ts](studio.ts) generates the instrument texture, brushed cladding, epoxy floor, tire contact shadows and reflected light. The diagnostic screens are static graphics.
- [garage.ts](garage.ts) captures the bay from belt height into a filtered HDR reflection probe. A mirrored camera samples the scene below the floor. The floor uses view angle, procedural grain and seams to soften that image. The body shader intersects the reflection vector with the side lights and moving overhead strip. The light follows the body normals while the player orbits the car.
- Paint, glass and rims use the actual body parts, source colour and texture maps. The garage clones the finishes to keep the separate Valdora road shader out of the showroom. Lamps continue to follow the selected rig. On ignition, the code puts the originals back and releases the bay targets. The parked render uses up to four MSAA samples if available and approximately 2.1 million pixels at most. A stationary orbit updates the reflection at a lower rate than the main view.
- Future cars can use the same bay. Match their surface names in the detailing function, check the parked pose and light positions, and verify the wheel contact shadows and orbit on both desktop and portrait displays. Both existing cars retain their original meshes. No additional cars or external textures were introduced.

## Clock road

![Sequence from the printing squares through the archive](evidence-paddock/passage.jpg)

[Clock tower](evidence-paddock/clock.jpg) · [Dimming lamps](evidence-paddock/dusk.jpg) · [Returning daylight](evidence-paddock/opening.jpg)

The last five squares use taller stepped silhouettes with the existing paper stock. Five pairs of lantern piers introduce the final clock above the archive, with stacked cornices, ink recesses and layered brass-coloured trim. The original station survey, jump positions, collision walls and steering remain intact.

[The tunnel](vault.mjs) uses the same ten-metre module on each side of the chapter line. Light intensity follows signed distance along the road. Each pair of sconces gets a smaller contribution, the last niches go dark and daylight enters from the far opening. Illumination on the car follows the light pools. The chase views compensate for speed-dependent zoom around the join. Cockpit and glance controls remain available. Unfinished World and Lost Ages still use two renderers, two Jolt sessions and a short blend. Road speed can change at this handoff. The later Sphinx crossing still shares a single body.

## Loading and frame pacing

Chrome's long-task traces showed that preparing the combined desert and forest scenes could block presentation of the paper chapter. A control run that prevented the next build from starting eliminated all intervals over 100 ms in the target stretch. In response, the Tour uses two paths.

1. When starting in Unfinished World, the free slot prepares the desert and forest alongside the paper chapter. The initial loading screen waits for both. The next chapter waits without advancing its driving clock. If it fails, the paper chapter can still start and retry the load on the road.
2. When entering from Glitched Reality, the previous renderer still occupies that slot. After departure the paper chapter asks for the next scene at 24 m. From 1,720 m through 2,750 m it holds back new forest warm-up batches and the full offscreen draws. The smaller desert uploads and asynchronous shader batches can continue at a reduced rate. It releases that request on exit too. A player can park in this area without consuming the preloader timeout. Work already submitted to the driver may continue. Physics and controls are not paused by the scheduler.

The desert shaders now warm against a linear render target to match the film pass. The cave lighting modifier is applied before warming the forest car materials. The walker dust emitter allocates its per-instance colour attribute before its first footstep so its shader has the correct inputs during preparation. The host checks the message origin and sender. Auto mode limits the linked paper chapter to a 720p pixel budget. Choose native resolution for a full-resolution comparison. The isolated paper project keeps its own settings.

## Verification

On this Windows laptop, headless Chrome 158.0.8127.108 reported Intel Iris Xe via ANGLE Direct3D 11. The tests used the i7-1255U, Porsche, chase camera, assisted acceleration, muted audio and the local packed server. The samples below are **browser animation-frame intervals from 1,950–2,750 m**. They include the last part of the dragon flight and the following straight. They measure callback pacing. Display scanout and isolated GPU cost are outside this test. Each row is a single run.

| Entry | Actual buffer | FPS | p95 ms | p99 ms | Worst ms | Over 100 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| [Original](evidence-paddock/before-paddock.json) | 1280 × 720 | 44.23 | 33.7 | 83.4 | 416.7 | 5 |
| [Isolated control](evidence-paddock/solo-paddock.json) | 1280 × 720 | 50.98 | 33.6 | 50.2 | 83.9 | 0 |
| [Direct start](evidence-paddock/coats-720.json) | 1280 × 720 | 59.93 | 16.8 | 16.9 | 33.2 | 0 |
| [Direct native](evidence-paddock/coats-1080.json) | 1920 × 1080 | 56.55 | 33.3 | 33.6 | 34 | 0 |
| [From Glitched Reality](evidence-paddock/coats-loop.json) | 1280 × 720 | 57.6 | 16.9 | 33.4 | 33.7 | 0 |

The isolated control prevented the next scene from loading. For the linked test the Glitched Reality lead-in alone was fast-forwarded. Unfinished World ran on the normal browser clock in each test. The two direct tests and the linked test drove through the tunnel and past 125 m in Lost Ages. The time from the paper exit message to the Lost Ages paint callback was 34 ms, 49 ms, 29 ms respectively. That interval includes host scheduling. It is not a measurement of display scanout.

On direct starts, the 720p test took 20.4 seconds from test folder creation through Chrome startup to first drive paint, up from 13.1 seconds before. Measured from navigation, it took 19.84 seconds at 720p and 18.32 seconds at native 1080p. This delay affects the direct paper shortcut. The usual Valdora garage start does not wait for Lost Ages.

### Other intervals over 100 ms through 3,580 m

- Direct 720p had none.
- Native 1080p had none.
- Linked 720p had 2 (149.9 ms at 1352 m, 133.3 ms at 1445 m).

The original 720p run showed five intervals above 100 ms between 1,950 and 2,750 m. None appeared in that range in the final three checks. The linked run still had two earlier hitches during background preparation. These are short comparisons on a single laptop. Driver caches, thermal load and the speed of the approach can change the results. A slower system can still arrive before the next renderer is ready.

### Checks run

- Built the packed Tour and type-checked the Unfinished World and Wilds Journey projects. Vite reported a large-chunk warning.
- Passed five automated checks for model delivery, the host handoff on shared and separate sites, and the car effect. The root app built and both root Playwright tests passed.
- Ran the menu checks at five viewport sizes. Inspected the actual garage from both sides on desktop and in portrait. Both cars reached a moving drive after ignition. The linked and direct road checks all reached Lost Ages without reported browser errors or a vehicle recovery.
- Ran `npm run assets:setup` and `npm run assets:check`. All five environment checks passed. The garage and clock-road captures came from the running Tour in Chrome. Camera checks show the inspection HUD in Lost Ages.

Packed output was 824,300 bytes for the garage (from 1,670,428) and 335,900 bytes for the shared vault (from 943,456). Both are EXT_meshopt_compression assets. This pass uses the Tour's existing scripted kit builder and shaders. It did not re-export or alter Blender sources or the two car assets. The new surfaces are procedural approximations. The glass and metal highlights do not use real-time ray tracing.

### Repeat from the integration worktree

Build and serve as described in the [Tour README](README.md), then run the following in another PowerShell window. Use fresh labels for separate measurements. The camera checks fast-forward between stations and should not be used for FPS.

```powershell
$env:TOUR_PORT='5273'
node experiments/dimension-loop/paddock.mjs review
node experiments/dimension-loop/grid.test.mjs
node experiments/dimension-loop/archive-drive.mjs cold 720
node experiments/dimension-loop/archive-drive.mjs native 1080
node experiments/dimension-loop/archive-drive.mjs linked 720 --via-glitch
node experiments/dimension-loop/sections.mjs review 5273 archive ages
node --test --test-concurrency=1 experiments/dimension-loop/delivery.test.mjs experiments/dimension-loop/host.test.mjs experiments/dimension-loop/tidal.test.mjs
```
