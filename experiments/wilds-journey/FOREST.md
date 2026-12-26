# Living Wilds • Canopy, motion and frame pacing

[Drive](http://127.0.0.1:5250/?wilds) · [Slide between matched cameras](comparison.html) · [Watch the wildlife clip](evidence/wildlife.mp4) · [Open the driving view](evidence/wild-drive/grove.jpg)

Use **Auto** in a 1920 × 1080 window for the Iris Xe. For the comparison views choose **Afternoon** and **After rain**. Keep steering assist on and hold **W**. The first flocks cross the river road near the beginning of the drive. The second set of comparison cameras follows the approach to the fig grove around 1.2 km.

## Why the sun followed the car

The old shadow map covered a small area ahead of the vehicle. Its outer band returned full visibility even beneath dense tree cover. The list of shadow casters also depended on which trees were drawn in detail near the driver. One result was a bright line on the road moving at the speed of the car.

The new pass projects tree silhouettes from the scatter records into a separate depth layer. Each centre, scale and crown texture stays attached to its tree. Near and distant visuals can now trade detail independently. A 288 m square light projection covers the forward view. Its origin snaps to whole shadow texels and the renderer refreshes it in overlapping windows. The outer edge blends towards forest shade and aerial haze. The depth map can move in memory while shadows stay in place. The sun direction stays fixed within the forest in Afternoon. Changing weather, the time progression preset, reflections and vehicle lights can still change the appearance of a surface.

**Measured stability.** At each of eight road locations I sampled a 48 × 16 grid on the GPU using the drive's shadow lookup. The camera was 6, 25, 48, 74 and 101 metres behind each location, with a forced redraw and fixed afternoon conditions. Relative to the 6 m view, mean absolute change in 8-bit direct visibility fell from **37.91 percentage points to 0.00** over 24,576 comparisons. At 1,208 m the old grid went from 2.5% visible sun at 6 m to 100% at 101 m. The new grid read 44.1% at all five distances. The 1,135 m stretch stayed at 73% and the 202 m stretch stayed shaded. [Previous readings](evidence/shadow-before/visibility.json) · [Current readings](evidence/shadow-after/visibility.json)

This checks the static shadow term with a small normal offset approximated by the road survey and a bias along the sun direction. It does not test every pixel, each frame between cache updates, changing weather or all views beyond 101 m. An approximate crown silhouette can disagree with a particular branch. Distant trees still use cards. Small changes in leaf density, fading detail and reflection updates can remain visible, especially on camera cuts.

## Forest details

- `forest-life.mjs` makes five reusable instanced batches. The scarlet macaws bank along local flight paths. Shoulder and outer wing motion have different phases, with glides between beats. Leaf blades tumble and drift through staggered fall cycles. The renderer also draws flowering heliconias, hanging epiphytes and vines attached to tree sites. The animation runs on scene time and does not change vehicle behaviour. The flocks use looping paths without obstacle avoidance. Leaves can pass through geometry.
- `grove.mjs` and `forest-pass.mjs` mix the existing bark and ground textures at different scales, vary moss by slope and surface detail, and shift leaf pigment between sunlit yellow-green and deeper greens. `fronds.mjs` supplies light geometry for middle-distance palms and ivy. A complementary fade overlaps near geometry before it retires. The renderer streams another ground tile ahead and uses a softer distant tree line.
- `canopy.mjs` handles the dedicated shadow silhouettes. The two 2048² maps are allocated and the canopy shader is drawn during loading. The moving view interleaves road reflections and car probe updates. Reflections use fewer objects and smaller textures. Atmosphere and motion blur use fewer samples while driving. Auto shades the world below display resolution, combines information from prior frames and applies the film pass at the final display size.
- The implementation is confined to the driving experiment. The new geometry is generated locally from code. No additional downloaded art, packages, Blender edits, route edits or physics changes were required. The [existing provenance](PROVENANCE.md) still applies. Technique references include [Microsoft's shadow projection notes](https://learn.microsoft.com/en-us/windows/win32/dxtecharts/cascaded-shadow-maps) and [NVIDIA's vegetation animation chapter](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis).

## Performance on 18 December 2026

The timed runs used headed Chrome 158.0.8127.108 on Windows 11 Home Single Language, i7-1255U, 16 GB RAM, Intel Iris Xe, ANGLE Direct3D 11, WebGL2, DPR 1. Each used the Porsche, seed 2048, chase view, original audio and the same controlled 3.9 km replay, with no screenshot readbacks. FPS counts presented intervals over elapsed time. The internal dimensions are medians sampled every 350 ms. Each mode ran once. Temperature, power policy and other desktop activity were uncontrolled.

| Mode | Internal scene | Mean FPS | Median / p95 / p99 frame ms | Worst ms | Intervals over 50 ms | Median triangles |
| --- | --- | ---: | --- | ---: | ---: | ---: |
| [1080p Auto](wild-auto.json) | 1152 × 648 | 43.04 | 16.9 / 33.9 / 50.1 | 166.6 | 42 / 3831 | 1.70 M |
| [1080p native](wild-1080.json) | 1920 × 1080 | 31.38 | 33.2 / 50.3 / 66.9 | 99.8 | 301 / 2794 | 1.72 M |
| [720p native](wild-720.json) | 1280 × 720 | 50.68 | 16.7 / 33.4 / 33.7 | 133.2 | 12 / 4511 | 1.66 M |

Auto finished with a 1178 × 662 shading target, 1455 × 818 temporal reconstruction and 1920 × 1080 display pass. Native keeps both scene and output at the stated resolution. Its reflection and atmosphere passes still use smaller buffers. The earlier [native 1080p](sun-1080.json) and [native 720p](sun-720.json) drives averaged 20.49 and 36.35 FPS respectively. The Iris Xe still misses the 60 FPS goal. Native 1080p can feel uneven. Auto is generally smoother but still had a large hitch. The worker also recorded 10–13 synchronous requests per run, including startup. A follow-up should profile first-visit uploads and the longest individual frames.

The three runs completed 10,681 fixed ticks each. All matched the previous drive digest after excluding timing cost, with no impacts, recoveries or mid-drive shader compilation. The three return-to-menu checks recorded 210 geometries and 13 textures each after shutdown, with no browser errors. The checks exercise camera switching, rear and side views, a resize and changes of sky and weather.

## Driving and visual checks

The independent [keyboard drive](wild-drive.json) finished with 10,687 ticks, full throttle restored after the 72-tick crossing, no impacts, no recoveries and no browser errors. I inspected 31 chase frames, the matched forest approaches and the animation sequence. The birds are easiest to see just beyond the first falls. The warm leaf colours stand out against the cooler shade. Close views still reveal angular birds, repeating plants and simplified branches. The clip uses a separate camera to show wing motion.

In a second check the HUD and canvas were visible together at 1920 × 1080. The internal scene measured 1178 × 662 at the [falls](evidence/display/auto-145.jpg) and [creek](evidence/display/auto-219.jpg), then 1104 × 621 at the [temple](evidence/display/auto-365.jpg).

The isolated type check, Vite build and 14 checks passed. These include 46,800 Jolt road probes, matching transforms across shadow windows, wildlife reset on a camera cut, all 42 gallery pairs at desktop and phone widths, and seven seconds of local video playback. The project build, five route tests and two Chromium tests passed. Vite still warns about chunks over 500 kB.

## Reproduce

Follow [the setup](README.md) first. Run from this folder against the built preview on port 5250. Use fresh result filenames. The clip uses the installed FFmpeg only for offline encoding. Frame-by-frame capture fixes the simulation clock for a 24 fps video. It cannot demonstrate real-time frame pacing. The JPEG gallery uses separate capture runs.

```powershell
node --test --test-concurrency=1 --test-timeout=60000 entry.test.mjs verify.test.mjs gallery.test.mjs forest.test.mjs
node canopy-check.mjs work/visibility
node check.mjs 1080 auto work/replay-auto.json
node check.mjs 1080 work/replay-1080.json
node check.mjs work/replay-720.json
node check.mjs lifecycle
node play.mjs work/chase work/chase.json
node display-check.mjs work/display
node wildlife-film.mjs work/clip
```
