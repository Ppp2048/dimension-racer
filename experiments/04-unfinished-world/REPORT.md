# Unfinished World • Crescent refinement

The linked Tour now reaches this scene through a [vehicle-specific space flight](../dimension-loop/HORIZON.md) with a live sky shader and a gradual return to pencil lines. The standalone start is unchanged.

See [the continuous archive vault](../dimension-loop/LENS.md) for the current clock façade, matching camera captures, lateral pose transfer and verification. The chapter boundary is inside the tunnel.

See the [linked Tour report](../dimension-loop/PADDOCK.md) for the clock approach, archive tunnel, rendering schedule and browser measurements. The standalone results below remain historical.

[Play and reproduce the checks](README.md) · [Scenery kit](evidence3/library.jpg) · [Sources](SOURCES.md)

## What to look for

- Ten alternating sweeps use the existing one-metre survey, 10.8 m width, bank calculation, plate boundaries and two portal edges. Five additional turns lead through the [Victorian street](evidence3/final/14c-bend.jpg) and [cardboard squares](evidence3/final/23a-square.jpg). The three take-offs and landings sit on tangent sections. The chapter remains a directed road. No shared generator or authored world manifest changed.
- The two new [cardstock models](Crescent.shared.blend) supplement all 23 Folio modules. [Lancet](evidence3/final/14a-lancet.jpg) is 6.05 m wide and 19.98 m high with pointed tracery, a steep gable and twin spires. [Conservatory](evidence3/final/14b-mansion.jpg) takes a double lot, 14.66 m wide with paired bays, fanlight, cornices and several roofs. Both use the same paper stock, print-density colours and folded construction as the neighbours. Blender 5.2.5 checked both collections, UVs, colours and valid meshes. [Reimporting the GLB](evidence3/library.json) matched the native extents within rounding to one millimetre.
- Four seeded ink patterns vary curvature, arm count, depth, size and timing. A mark opens into tapering forks, washes and falling droplets. One transparent draw covers only the marks 62–237 m ahead. [Opening](evidence3/final/09-panels.jpg) · [sky](evidence3/final/10b-sky.jpg) · [branches](evidence3/final/10c-branch.jpg). In the [fixed chase check](evidence3/final/ink.json), only the sky clock advanced. The top 44% of the native frame changed against both a hidden-sky control and the previous sample at seven stations. No ink covered the dragon at 1,940 m. Each row records offset in seconds, pixels darkened and pixels changed, using a ten-level red-channel threshold. [Frame 0](evidence3/final/ink-550-0.jpg) · [1.65 s](evidence3/final/ink-550-3.jpg) · [3.12 s](evidence3/final/ink-550-5.jpg).
- The [paper opening](evidence3/final/02-page.jpg), [tools](evidence3/final/03-tools.jpg), [Porsche assembly](evidence3/final/07-chassis-side.jpg), [paint](evidence3/final/12-paint.jpg), [toy display](evidence3/final/16-toys.jpg), [dragon](evidence3/final/20b-flight.jpg) and [clock](evidence3/final/32-clock.jpg) keep their sequence.

## Jolt take-offs

The road ribbon and the contact mesh share [three rounded profiles](ramps.ts). At 2,720 / 3,050 / 3,500 m the ramps span 134 / 152 / 172 m, rise 1.17 / 1.515 / 1.84 m and reach grades of 2.6 / 3.0 / 3.2%. No vertical impulse, scripted pose or velocity reset. [Lip](evidence3/final/25a-lip.jpg) · [flight](evidence3/final/30a-peak-side.jpg) · [touchdown follow-through](evidence3/final/30b-land.jpg).

The [full drive](evidence3/final/flight-0.json) increased all-four-ray clear time from **0.325 / 0.542 / 0.625 s** on [Folio](evidence2/flight-0.json) to **0.517 / 0.658 / 0.700 s** at 120 Hz. The bends also change approach speed. At the same [45 m/s throttle cut](evidence3/final/flight-45.json), clear time increased from [0 / 0.083 / 0.033 s](evidence2/flight-45.json) to 0.158 / 0.200 / 0.183 s. [58 m/s](evidence3/final/flight-58.json) adds an intermediate case.

| Throttle cut (m/s) | Ramp | Take-off / landing (km/h) | Rise / peak above ride (m) | Unloaded / clear (s) | Unloaded / clear XZ (m) | Compression (m) | Max tilt | Settled |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Full | Matchbox | 247.2 / 247.8 | 0.087 / 0.480 | 0.575 / 0.517 | 39.48 / 35.47 | 0.245 | 4.0° | Yes |
| Full | Concertina | 264.2 / 264.8 | 0.152 / 0.730 | 0.708 / 0.658 | 51.96 / 48.30 | 0.381 | 4.7° | Yes |
| Full | Bookbinder | 259.7 / 260.3 | 0.180 / 0.758 | 0.758 / 0.700 | 54.70 / 50.49 | 0.369 | 5.4° | Yes |
| 58 | Matchbox | 208.8 / 209.0 | 0.051 / 0.297 | 0.450 / 0.375 | 26.10 / 21.75 | 0.150 | 3.6° | Yes |
| 58 | Concertina | 208.8 / 209.1 | 0.079 / 0.373 | 0.533 / 0.458 | 30.92 / 26.57 | 0.155 | 4.2° | Yes |
| 58 | Bookbinder | 208.7 / 209.1 | 0.076 / 0.383 | 0.550 / 0.475 | 31.89 / 27.54 | 0.153 | 4.3° | Yes |
| 45 | Matchbox | 162.0 / 162.1 | 0.009 / 0.131 | 0.242 / 0.158 | 10.87 / 7.12 | 0.101 | 3.0° | Yes |
| 45 | Concertina | 162.0 / 162.1 | 0.017 / 0.149 | 0.292 / 0.200 | 13.12 / 9.00 | 0.106 | 3.4° | Yes |
| 45 | Bookbinder | 162.0 / 162.1 | 0.013 / 0.135 | 0.283 / 0.183 | 12.75 / 8.25 | 0.100 | 3.3° | Yes |

Unloaded starts when wheel load first reaches zero and ends at first reload. Clear counts only ticks with all rays fully extended. XZ is horizontal displacement over each interval. Rise measures chassis height gained after take-off. Peak above ride subtracts the local road elevation and nominal 0.738 m ride height. Compression is the largest ray compression after landing. All nine runs measured about −9.81 m/s² during flight, had zero impacts and recoveries, and finished the measurement window with all wheels loaded for the last 12 ticks. Assisted, centred approaches do not establish behaviour under hard steering or off-centre landings. The two faster landings remain firm.

## Native driving performance

Intel Core i7-1255U, 16 GB, Iris Xe, Windows 11 Home Single Language, Chrome 158.0.8127.108, WebGL 2 on ANGLE D3D11. [live.mjs](live.mjs) launches a fresh foreground browser per size, checks the drawing buffer at DPR 1 and holds W in Chase through the finish with assistance, audio and HUD enabled. Each build used seed 2048 and the same Porsche. There was no dynamic resolution. The two road surveys differ in curvature and driving time. Each row is a single run in this session, so background activity and clock changes can affect the comparison.

FPS uses frame count divided by the sum of animation callback intervals. Median, p95, p99 and worst are in ms. The city sample covers 2,090–2,830 m. Heap is peak reported JS usage in MiB, sampled every 60 frames.

| Native drive | Frames | FPS | Median | p95 | p99 | Worst | >50 ms | City FPS | Heap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Folio 1080p](evidence3/before/live-1080.json) | 3471 | 55.07 | 16.7 | 33.4 | 33.7 | 66.6 | 3 | 49.71 | 137.8 |
| [Folio 720p](evidence3/before/live-720.json) | 3779 | 59.94 | 16.7 | 17 | 17.2 | 49.9 | 0 | 60.00 | 138.2 |
| [First pass 1080p](evidence3/after/live-1080.json) | 3756 | 56.87 | 16.7 | 33.2 | 33.6 | 34.3 | 0 | 58.17 | 147.8 |
| [First pass 720p](evidence3/after/live-720.json) | 3838 | 58.11 | 16.7 | 16.9 | 33.4 | 50 | 0 | 55.27 | 147.0 |
| [Crescent 1080p](evidence3/final/live-1080.json) | 3848 | 58.23 | 16.7 | 16.9 | 33.5 | 49.8 | 0 | 58.17 | 146.8 |
| [Crescent 720p](evidence3/final/live-720.json) | 3947 | 59.80 | 16.7 | 17.1 | 17.2 | 66.5 | 3 | 60.00 | 149.3 |

Native 1080p gained 3.16 FPS (5.7%) against the fresh baseline. The late 2,830–3,280 and 3,280–3,640 m sections improved from 46.38 to 51.64 and 43.23 to 53.53 FPS respectively. The Victorian segment sustained 60 FPS in both runs. **The final drive still missed refreshes.** At 720p average FPS was essentially unchanged and there were three long frames within the first 250 m. For context, a different historical Folio run below measured 57.73 FPS at 1080p. These results do not guarantee a sustained 60 FPS on battery or under thermal load.

## Where the frame time went

The [baseline](evidence3/before/cost-1080.json) preceded the scene edits. [First pass](evidence3/after/cost-1080.json) and [final](evidence3/final/cost-1080.json) used the same 1080p diagnostic. At each station [review.mjs](review.mjs) freezes the drive, warms six frames per variant and samples 36 draws. CPU means scene update, render and HUD wall time, excluding physics. Submit measures the renderer call inside that interval, including driver waits. GPU uses asynchronous WebGL 2 disjoint timer queries. These overlap. Cached measures GPU time with shadow updates suspended only for the diagnostic. Counts are renderer-wide, including the shadow subset. Blended counts transparent colour submissions. All pairs run from baseline to final.

| m | CPU ms | Submit ms | GPU ms | Cached ms | Calls | Shadow calls | Triangles | Shadow triangles | Blended |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 550 | 6.74 → 6.01 | 6.14 → 5.32 | 6.43 → 7.54 | 5.87 → 7.93 | 181 → 164 | 0 → 0 | 662,256 → 567,363 | 0 → 0 | 42 → 25 |
| 895 | 9.89 → 7.62 | 8.51 → 6.78 | 8.41 → 9.98 | 6.99 → 10.61 | 150 → 149 | 3 → 3 | 557,484 → 501,790 | 284 → 284 | 3 → 4 |
| 1390 | 6.55 → 6.5 | 5.72 → 5.72 | 21.28 → 17.05 | 13.91 → 16.31 | 160 → 160 | 11 → 12 | 859,840 → 632,518 | 158,001 → 26,054 | 3 → 4 |
| 1940 | 5.5 → 3.84 | 4.94 → 3.29 | 10.42 → 12.71 | 8.19 → 10.48 | 216 → 179 | 37 → 21 | 632,120 → 533,070 | 38,164 → 6,216 | 3 → 3 |
| 2280 | 5.87 → 6.32 | 5.14 → 5.74 | 16.66 → 13.49 | 13.82 → 10.55 | 171 → 167 | 15 → 15 | 903,188 → 672,023 | 165,200 → 35,440 | 3 → 4 |
| 3050 | 6.04 → 4.44 | 5.4 → 4.01 | 18.24 → 15.69 | 14.45 → 13.92 | 170 → 165 | 13 → 13 | 1,000,142 → 736,564 | 201,513 → 45,336 | 3 → 4 |
| 3670 | 4.34 → 5.21 | 3.9 → 4.73 | 15.62 → 13.88 | 13.49 → 13.06 | 169 → 165 | 15 → 15 | 946,992 → 670,414 | 202,370 → 39,940 | 3 → 3 |

- The 1,390 m view was GPU-limited. The final GPU sample was 17.05 ms against 6.50 ms CPU. The first pass measured 11.86 ms here, showing that isolated samples vary substantially. At 3,050 m, omitting shadow updates saved an estimated 3.79 ms before and 1.77 ms after. Some early stations and the dragon measured higher GPU times despite fewer submissions.
- Close buildings retain the detailed colour mesh. A contiguous set of large triangles serves their shadow draw. The light still updates a snapped 1,280² PCF map. Distance stock shares the existing colour maps and uses a simpler diffuse material. The outer rows switch earlier by radial distance. Distant stock uses multi-draw when available. Near instances run in road order, update only occupied buffer ranges and refresh every six metres. Shoulder geometry draws early and the page draws late. A glance restores the rear window. Road and page draw ranges leave collision geometry intact.
- One instanced dragon spine replaces separate submissions. Fully revealed car parts stop submitting their temporary overlays. The ink adds at most one transparent call. Hiding it at 2,280 m reduced GPU time from 13.49 to 12.79 ms. Some other samples ran slower with ink hidden, so there is no reliable isolated cost. The existing direct renderer grades in-material and uses zero separate post-processing passes.
- The 16 inspected material maps retain their dimensions, mipmap generation and filtering. At 3,050 m renderer geometry counts changed from 204 to 190 and texture counts from 21 to 27, including batch data. Observed program count rose from 40 to 42. No dedicated counters measured texture bandwidth, actual VRAM, vertex time, driver cost per draw or fragments shaded per pixel. Triangles, material inventories, submission times, blended calls and heap samples are proxies. Shared memory use and long-session behaviour need further measurement.

## Verification

- [Assisted replay](evidence3/final/drive.json) completed 7,934 ticks at 120 Hz. Peak speed 270.62 km/h, maximum lateral offset 0.30 m, peak grade 3.84%, maximum heading change 0.00183 radians per metre. The replay verified ten alternating bends, metre spacing, equal edge endpoints, 10.8 m widths, coincident portal pairs, 144 locked ticks, the staged Porsche reveal, tools, toys, dragon crossing, jump contact states and the finish.
- Playwright ran the 1080p replay, 720p instancing fallback, live controls, camera changes, map, pause, assist and resize. The [Tour approach](evidence3/final/00-approach.jpg) entered [the white page](evidence3/final/00-arrival.jpg) through the existing configured link. The outgoing URL was intercepted locally. No collaborator scene was opened for that exit. Browser checks reported no errors.
- [Two fresh arrivals](evidence3/final/repeat.json) cycled five cameras and ended with 193 geometries and 27 textures each. [Four in-page scenery passes](evidence3/final/resources.json) held at 198 and 27. Native review showed the new façades and sky in Chase. The roof tips crop close to the camera and some splashes disappear behind buildings. Thin lines can still alias. The [Blender view](evidence3/library.jpg) shows both complete rooflines.
- Strict chapter TypeScript, Vite chapter build, root asset setup and check, production build, five route tests and two root Playwright tests passed. Root inventory checks cover the earlier projects. The separate Blender reimport and browser checks above cover Crescent. Vite still reports large chunks and the root route test warns about multiple Three.js instances.

---

## Historical Folio driving review

This revision runs in [the isolated Vite app](README.md) on `codex/unfinished-world`. The [previous review](#previous-review) and its evidence describe the earlier version. The historical Blender library remains on disk. The current runtime imports only [folio.glb](folio.glb) for its scenery. See the [asset and technique record](SOURCES.md).

## What changed on the road

| Metres | Evidence | Implementation |
| --- | --- | --- |
| 0–90 | [Tour](evidence2/revised/00-approach.jpg) · [arrival](evidence2/revised/00-arrival.jpg) · [standalone](evidence2/revised/01-rift.jpg) | The original Tour’s exit opens the receiver with a white flash. Standalone play begins on a short approach. |
| 90–435 | [sheet](evidence2/revised/02-page.jpg) · [airborne tools](evidence2/revised/03-tools.jpg) · [first impact](evidence2/revised/04-graphite.jpg) · [second impact](evidence2/revised/05-nib.jpg) | Paper fibres, a ruler margin, folds, grain and faint construction lines. A pencil and pen land at 289 and 321 m, 7.8 m from the centreline. The tips stay in place. Each has 58 instanced scraps on a simulation clock. |
| 90–710 | [sketch](evidence2/revised/02-page-side.jpg) · [tyres](evidence2/revised/06-wheels-side.jpg) · [frame](evidence2/revised/07-chassis-side.jpg) · [panels](evidence2/revised/09-panels-side.jpg) · [rear](evidence2/revised/10a-wipe-side.jpg) · [complete](evidence2/revised/11-ink-side.jpg) | Real exterior contours, translucent surface hatching, then the original tyres, mechanical and cabin groups, followed by a nose-to-tail surface reveal. |
| 435–1,040 | [drawing](evidence2/revised/08-drawing.jpg) · [second pen](evidence2/revised/10-pen.jpg) · [paint](evidence2/revised/12-paint.jpg) | Four nib tips follow exactly the same arc-length samples as the revealed strokes. Seeded drips, raised bristle strips and broken dry edges give the ink a physical surface. |
| 1,040–1,600 | [paper](evidence2/revised/13-paper.jpg) · [terraces](evidence2/revised/14-terrace.jpg) · [crescent](evidence2/revised/15-crescent.jpg) | Fold-up buildings precede the alternating paper street. Recessed sashes, gable trim, radial fanlights, railings, projecting bays, chimneys and a tower variant. |
| 1,600–1,850 | [toys](evidence2/revised/16-toys.jpg) · [counter](evidence2/revised/17-ball.jpg) · [rolling](evidence2/revised/17a-tumble.jpg) · [boat](evidence2/revised/18-boat.jpg) | Folded silhouettes, planes, bobbing boats, turning pinwheels and a faceted paper ball on a sloping display. One 0.95 kg sphere and static boards run in a separate Jolt world for up to 840 steps. |
| 1,850–2,090 | [approach](evidence2/revised/20a-sweep.jpg) · [wing fold](evidence2/revised/20b-flight.jpg) · [overhead](evidence2/revised/21-cross.jpg) · [return](evidence2/revised/22-return.jpg) | The dragon crosses at 1,965 m. The shoulder, elbow, head, feet and 15 body segments move independently. Only Chase and Wide blend into the shot. Driver glances take priority. |
| 2,090–3,640 | [bindery](evidence2/revised/23-city.jpg) · [printing square](evidence2/revised/23a-square.jpg) · [run-up](evidence2/revised/25a-lip.jpg) · [jump](evidence2/revised/29-fan-side.jpg) | Stacked streets, folded banners, working rotors, corrugation, scuffed fibres, binder seams, adhesive sheen and three grit-coated crests. |
| 3,640–3,880 | [approach](evidence2/revised/32-clock.jpg) · [arch](evidence2/revised/33-gate.jpg) | A winged cardboard clock frames the exit at 3,840 m. Only a white transition and short runout follow. No next-world art or map. |

The car stays on one Jolt body. Its steering, wheel spin, vertical travel, engine state and speed stay live throughout the reveal. Wheels develop at 222–325 m, frame and interior at 316–446 m and bodywork at 441–710 m. The temporary rails illustrate the chassis underneath the original exterior. They have no collider. Local coordinates drive the material wipe. The [cockpit](evidence2/revised/02b-cockpit.jpg) retains its own camera and the usual bumper view deliberately hides the car. The side proofs use a test-only camera on the live pose, separate from the chase screenshots.

The road is 10.8 m across, up from 9.17 m (+17.8%). One sample per metre controls the grade, continuous crowned deck, barrier positions and actual Jolt triangles. The new crest heights are 0.798, 1.066 and 1.224 m. The last bend finishes before the largest jump. The first trial lost control, and a subsequent version still contacted a wall after landing. Moving the bend and softening the lip fixed that in replay. No Jolt forces, damping constants or collision responses were changed.

## Flight measurements

[Full-speed trace](evidence2/flight-0.json) and [45 m/s throttle-limited trace](evidence2/flight-45.json) use the original Sport session, 120 Hz physics and seed 2048. A launch begins on the first tick with zero loaded wheels. The stricter clear time counts only ticks where all four suspension rays reach full extension. Speeds are metres per second. The approach is the first sample within 112 m of the crest.

| Crest | Approach / take-off / landing | Unloaded / clear (s) | Rise / peak above normal ride (m) | Peak compression (m) | Tilt | Load estimate |
| --- | --- | --- | --- | --- | --- | --- |
| Matchbox 2,720 | 60.71 / 64.63 / 64.71 | 0.400 / 0.325 | 0.041 / 0.249 | 0.159 | 3.24° | 2.77 g |
| Concertina 3,050 | 70.59 / 73.29 / 73.41 | 0.600 / 0.542 | 0.119 / 0.538 | 0.269 | 4.29° | 4.24 g |
| Bookbinder 3,500 | 78.88 / 80.07 / 80.19 | 0.683 / 0.625 | 0.168 / 0.719 | 0.350 | 4.12° | 4.25 g |

Gravity measured −9.81 m/s² during unloading. Rise uses chassis height from take-off. Peak separation subtracts the road centre datum and the 0.738 m nominal ride height. Peak compression uses ray reach minus hit length. The load estimate is the largest post-contact finite difference in vertical velocity divided by gravity plus one. This estimates chassis load. Individual tyre forces were not instrumented. At 45 m/s, full-extension times were 0, 0.083 and 0.033 s. The first ramp only unloaded briefly at this speed. All six passes ended their measurement windows on four loaded wheels. Both whole drives passed with zero recoveries or wall impacts. The two faster landings remain firm and deserve manual testing with off-centre approaches.

## Validation

- Blender 5.2.5 [render](evidence2/library.jpg) and [re-import check](evidence2/library.json) matched 23 editable and exported library modules by name, dimensions, UV and vertex colour presence. Inspected Blender and the assembled browser scene separately. GLB contains static parts. Three.js supplies the hinges, placement, shader motion and event timing.
- The [assisted replay](evidence2/revised/drive.json) completed 7,572 ticks in 63.10 simulated seconds. Peak speed was 296.86 km/h, maximum lateral deviation 0.34 m, peak grade 3.84%, recoveries and impact zero. Both portal locks fired once, 144 ticks combined. Geometry checks include lane width, one-metre samples, endpoint equality and coincident portal positions.
- Chrome Playwright ran the actual Tour exit and checked the local outbound handoff with an intercepted test URL. The collaborator’s destination was neither built nor contacted. Navigation keeps preferences. It cannot transfer a live physics snapshot. The source does not provide one. [Two separate entries](evidence2/revised/repeat.json) each completed both portal locks and ended with 200 geometries and 21 textures. The controls test covered W, camera cycling, map, pause, resize and assistance.
- [Four in-page scenery passes](evidence2/revised/resources.json) stayed at 207 geometries and 21 textures after touching a wider set of modules. Sampled scene draws ranged from 36 to 215 calls, up to 1,019,926 triangles. The same 138 m sketch previously submitted 166 calls. Hiding wholly unrevealed materials brought that to 36. A longer session could still reveal leaks.

- The chapter passed strict TypeScript and the Vite production build. At the repository root, `npm run assets:setup` verified 14 shared scenes, `npm run assets:check` passed the original inventory, `npm run build` passed and `npm test` passed five route and two Playwright tests. Those inventory checks cover the historical worlds. The Folio tests above validate this revision separately. Vite still warns about large chunks and a Node-only Jolt import externalized for browsers. The existing route test warns about multiple Three.js instances.

## Performance and scope

On the i7-1255U, 16 GB class laptop, Windows 11 Home Single Language, Chrome 158.0.8127.108, WebGL 2 via ANGLE D3D11 on Intel Iris Xe. The OS was checked locally. This chapter uses device pixel ratio 1, a locked 120 Hz simulation, chase camera, assistance, same seed, W held, audio and HUD. [Harness](live.mjs) measures consecutive foreground requestAnimationFrame intervals including any pacing or OS delays. The first and last partial frames and startup loading are excluded. No dynamic scaling. Heap figures are Chrome's sampled JS estimate every 60 frames, excluding GPU memory and external allocations. Each row is one run.

| Pass | Native | Mean FPS | Median / p95 / p99 (ms) | Worst (ms) | City FPS¹ | First / peak / last JS heap (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| [Initial](evidence2/live-720.json) | 1280×720 | 59.81 | 16.7 / 16.8 / 16.9 | 116.6 | 60.00 | 114 / 138 / 128 |
| [Initial](evidence2/live-1080.json) | 1920×1080 | 53.62 | 16.7 / 33.5 / 33.8 | 133.5 | 46.40 | 117 / 138 / 121 |
| [Revised](evidence2/revised/live-1080.json) | 1920×1080 | 57.73 | 16.7 / 17.2 / 33.7 | 50.0 | 60.00 | 115 / 138 / 115 |
| [Revised](evidence2/revised/live-720.json) | 1280×720 | 59.94 | 16.7 / 16.9 / 17.0 | 49.8 | 60.00 | 115 / 138 / 132 |

¹ The city sample spans 2,090–2,830 m. The first pair ran 720p then 1080p. The second pair reversed this order. Background activity, shader caching and thermal state were not controlled. The results are local observations. They do not guarantee 60 FPS.

The first traces stalled at about 95 m and 320 m, where outlined panels and the frame first became visible. The revised prewarm covers both materials on the actual car before starting the clock. Detailed near facades now fill depth before distant instances. Beyond 102 m the coarse tier reuses its colour maps with diffuse shading, dropping small cuts and specular detail. Fog hides the station window. The six local 1K stock maps load up front and remain resident. This shifts work to startup and avoids streaming stalls along a short route.

## Review limits

The ink skyline is graphic, and roof shapes and adhesive patterns still repeat. The dragon crosses quickly at full speed and the outer tips can leave frame during the overhead shot. A slow driver can reach the tabletop after the ball has settled. The instrument debris is decorative. Clips, camera motion and surface effects live in the browser, so the Blender proof and GLB show unposed modules. The fixed-route test establishes continuity and jump behaviour on the tested inputs. It does not cover every drift, reverse or impact trajectory. No changes were made to production or another dimension's source.

---

## Previous review

The following notes and original evidence are retained for comparison. They refer to the previous 17-part version.

### Original driving review

19 December 2026, local worktree `codex/unfinished-world`, based on `0baab70`. This is a playable prototype separate from production. [Play and reproduce](README.md) · [Source and licence record](SOURCES.md).

### What to look for

| Station | View from the run | Design |
| --- | --- | --- |
| 0–90 m | [Tour source](evidence/00-approach.jpg) · [arrival](evidence/00-arrival.jpg) · [standalone lens](evidence/01-rift.jpg) | The Tour's configured URL crosses applications. Starting directly gives a short monochrome approach. |
| 90–435 m | [Unmarked page](evidence/02-void.jpg) | A faint shoulder, contact shadow and ivory plane. No scenery. |
| 435–1040 m | [Pencil](evidence/03-pencil.jpg) · [ink](evidence/04-ink.jpg) | Sketches reveal themselves by height. Construction lines, hatching, an illustrated sun, loose houses, floating ink and the first little spider. |
| 1040–1700 m | [Cut-outs](evidence/05-paper.jpg) · [fold](evidence/07-fold.jpg) | Gables and clock faces acquire edges. Trusses, concertina ridges and folded sheets appear. |
| 1700–2090 m | [Workshop](evidence/08-workshop.jpg) | Kraft replaces the cream stock. Fluted edges, tabs, pencils, fasteners, tape bands and paper joints run alongside the car. |
| 2090–2830 m | [City](evidence/09-city.jpg) · [Bells](evidence/10-bells.jpg) | Dense rows of clocks, rose windows, belfries, industrial roofs, moving pinwheels, folded pennants, birds and rooftop layers. |
| 2830–3090 m | [Sun avenue](evidence/12-avenue.jpg) · [approach](evidence/13-approach.jpg) · [gate](evidence/14-gateway.jpg) | The clock becomes a sun disc between tapered, laminated pylons. |
| 3090–3900 m | [Exit](evidence/15-exit.jpg) · [Lost Ages](evidence/16-ages.jpg) | The lines fade to sand among stepped pyramids and muted red obelisks. A playable arrival corridor, with the existing pass timing line 20 m before survey end. |

### Motion and scale

I chose a spider over a dragon. Its folded knees can clear the 9.17 m road without a long tail trailing through the chase camera. Two encounters are triggered on fixed ticks at stations 1310 and 2560. Each lasts 2.15 s. The cue starts about 10.4 m ahead. Its eight two-segment legs gather and extend, the body banks and rises, and it lands beyond the opposite shoulder. The forward motion is intentionally staged relative to the vehicle so that a fast driver can see the jump. The chase and wide lenses ease open by up to 12° for the crossing. Other camera modes retain their usual fields of view.

[First crouch](evidence/06-cue-crouch.jpg) · [Lift](evidence/06-cue-lift.jpg) · [Overhead](evidence/06-cue-over.jpg) · [Second approach](evidence/11-cue-crouch.jpg) · [Second crossing](evidence/11-cue-over.jpg). At 0.967 s both body centres were within 0.05 m laterally of the car and 3.18 m above its chassis reference. These are centre measurements, not the minimum toe clearance. The animated modules are render-only. Physical interaction is restricted to the existing Jolt road and retaining walls.

### Evidence and checks

- The [Blender proof](evidence/library.jpg) and [native / GLB inventory](evidence/library.json) show 17 modules in four source collections. Blender 5.2.5 reimported the GLB and verified metre dimensions to 0.001 m, colours, UVs and mesh validity. Paper and cardboard PBR maps are bound at runtime. No external texture paths are needed to open the library.
- Root `npm run assets:setup` and `npm run assets:check` passed the historical inventory and validators. The old Unfinished World scaffold's 29,303 samples are distinct from the new drive. Root `npm run build` and `npm test` passed five route tests and two Playwright tests. The current route test still reports its existing duplicate Three.js warning.
- Standalone TypeScript and Vite builds passed. Vite reports a large bundle and an externalized Node import in the existing Jolt compatibility build. The browser tests loaded the model and six maps without shader or loading errors on the final pass.
- [Assisted replay](evidence/drive.json) exercised the real Sport controller with continuous W-equivalent input. The route tests check station spacing, lane widths, endpoint ownership, graph itinerary and two coincident portals. The run reached 3880.42 m in 7,782 fixed ticks. Maximum observed grade was 3.84%, minimum radius about 547 m, peak speed 269.88 km/h, peak lateral displacement 0.341 m, zero impacts and zero recoveries. The raw distance to the current lane reached 2.976 m because Drive waits for 3 m of forward travel before committing to the outgoing lane. The camera and scenery use the interpolated station through this interval.
- Each portal gated controls for 72 ticks at 120 Hz. Playwright also tested the actual sibling Tour handoff, live keyboard acceleration, five camera modes, map and resume, assist toggle and viewport resizing. No collaborator branch was edited. Hardware gamepad and physical touch devices were not exercised.
- [Renderer resource counters](evidence/resources.json) were stable at 168 geometries and 20 textures after each of four repeated sweeps through eight stations. The warm-up and on-demand material compilation can increase counts on first exposure. These checks do not establish a leak-free JS heap or long-session stability.
- A 16-pixel sampling grid across 27 final browser images, excluding the external Tour and Blender kit proof, gave 97,200 samples. None had green or blue more than 18 levels above red, or HSL saturation above 85% at lightness 35–65%. This complements the visual review and does not cover every pixel or frame.
- [Sanitized library](Bindery.shared.blend) opened in Blender after the repository sharing tool removed the local Documents field. All 17 objects remained, without linked libraries, scripts or unresolved external image dependencies.

### Live performance

The laptop reported a Core i7-1255U, Intel Iris Xe, Windows 11 Home Single Language and a 1920 × 1080 display at 60 Hz. Tests used Chrome 158.0.8127.108 with ANGLE D3D11. [live.mjs](live.mjs) ran one full foreground drive per resolution before and after the optimization pass. Each drive used the same seed, chase camera, Porsche, HUD, sound enabled, steering assist and held W. The drawing buffer was checked at device scale 1. No dynamic resolution was used. Frame intervals are from requestAnimationFrame during the drive, excluding loading and the cover. They are not GPU timer queries. Background load, thermals and shader caches were not controlled.

| Native drive | Average FPS | City FPS | Median ms | p95 ms | p99 ms | Worst ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Initial 720p](evidence/first/live-720.json) | 59.31 | 60.00 | 16.7 | 16.8 | 17.3 | 216.6 |
| [Revised 720p](evidence/live-720.json) | 59.94 | 60.00 | 16.7 | 16.8 | 17.0 | 50.0 |
| [Initial 1080p](evidence/first/live-1080.json) | 47.78 | 38.39 | 16.7 | 33.9 | 62.4 | 333.3 |
| [Revised 1080p](evidence/live-1080.json) | 58.87 | 59.33 | 16.7 | 17.0 | 33.3 | 50.2 |

The city segment spans 2090–2830 m. The first 720p trace showed long intervals near first appearances of the ink and folded geometry. The final path prepares representative material combinations under a one-pixel scissor, uses a matte diffuse road and ground, reserves environment reflections for the car, and retains the normal and roughness maps on the paper architecture. The shadow map is 1280 square. Forward views exclude modules more than 54 m behind, with the full look window restored on a glance. At station 2225, submitted triangles fell from 1,302,760 to 977,970. Compare [earlier counters](evidence/first/drive.json) and [current counters](evidence/drive.json). The prewarm shifts work to startup. The results describe these runs only. The 1080p drive still had one 50.2 ms interval and did not sustain a locked 60 FPS.

### Visual review and limits

I inspected the source render and the chase captures after each revision. The first attempt failed to compile the stock shader. The corrected pass exposed dark placeholder kerbs and a cropped spider. The final pass uses visible zigzag flutes between liners, tape, stitched flags, door reveals, contact tinting and a wider jump view. The ink stage is deliberately graphic. Some motifs repeat, the far tier loses small details and the cut silhouettes can shimmer. No claim of production readiness, exact material realism or imperceptible LOD changes.

The arrival road and standalone black hole are original pieces for this chapter. Pairing requires the sibling app's existing exit setting. No global route default, original environment, physics equations, Porsche data or production files were edited.
