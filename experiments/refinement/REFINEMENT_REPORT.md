# Dimension Racer • second environment pass

This is a staged art and technical review. [Measurements and asset links](MEASUREMENTS.md) · [Rebuild and usage](WORKFLOW.md) · [Progress](REFINEMENT_PROGRESS.md) · [Preserved sources](source-hashes.json). The first pilot report predates the working Assistant login.

## Results at a glance

[Open the interactive gallery](http://127.0.0.1:5192/experiments/refinement/) · [Saved gallery](Gallery.png) · [300-frame results](EXTENDED.md) · [Physics comparison](physics/COMPARISON.md)

The five R2 copies passed the sampled road tests with **107,710 probes and zero failures**. All five web assets loaded with animation in both browser viewers. The scenes are suitable for further art and performance review. The main unresolved performance issue is Lost Ages at 1080p. The most visible art issues are polygonal foliage and repetitive cliffs.

| Styled WebGL2 scene | 1080p FPS | 720p FPS | Web GLB | Editable Blender |
|---|---:|---:|---|---|
| [Living Wilds](living-wilds/v2/Web-Fork.png) | 59.80 | 60.00 | [57.09 MB](living-wilds/v2/Web.glb) | [Scene](living-wilds/v2/Refined.shared.blend) |
| [Celestial Divide](celestial-divide/v2/Web-Causeway.png) | 60.00 | 60.00 | [13.97 MB](celestial-divide/v2/Web.glb) | [Scene](celestial-divide/v2/Refined.shared.blend) |
| [Unfinished World](unfinished-world/v2/Web-Fork.png) | 60.00 | 60.00 | [14.83 MB](unfinished-world/v2/Web.glb) | [Scene](unfinished-world/v2/Refined.shared.blend) |
| [Lost Ages](lost-ages/v2/Web-Avenue.png) | 47.49 | 60.00 | [45.43 MB](lost-ages/v2/Web.glb) | [Scene](lost-ages/v2/Refined.shared.blend) |
| [Glitched Reality](glitched-reality/v2/Web-Chase.png) | 59.02 | 57.70 | [27.38 MB](glitched-reality/v2/Web.glb) | [Scene](glitched-reality/v2/Refined.shared.blend) |

This table uses 300 animated frames after 60 warm-up frames. The shorter 90-frame comparisons below include pronounced spikes and are retained to show variability. Both test series are fixed camera samples. WebGPU results are visual load checks only.

## Test conditions

The target laptop is the owner's Windows 10 i7-1255U with 16 GB RAM. Chrome identified Intel Iris Xe through ANGLE D3D11. measure.mjs uses local Vite, headless Chrome, hardware rendering, fixed cameras, antialiasing and a device scale of one. Each version gets a fresh page, with 18 warm-up frames and 90 animation intervals per size. Each styled preview runs at 1920 × 1080 and then 1280 × 720, with shorter detail distances where applicable. The lower resolution does not represent a complete low preset. Version order is Web, Before and Exchange. The code uses a common frame loop including when evaluating originally on-demand scenes. Ready includes page startup, loading and the first overview draws. GLB time covers loader completion. No cold disk cache or thermal controls. Browser screenshots use the styled renderers and additional angles at 1600 × 900. The independent WebGPU screenshot checks interchange only.

Measurements are short runs. FPS depends on frame scheduling, thermals, view, overdraw, shaders, driver and other work. Limited timing changes between samples cannot establish a causal benefit. Loading a smaller file can still take longer to transcode. The requested 60 FPS at 1080p and 30 FPS at 720p are objectives. These tests omit driving, streaming and physics. No claim of production readiness or near-photorealism.

## Living Wilds

[Sanctuary](living-wilds/v2/Sanctuary.png) · [Roots](living-wilds/v2/Roots.png) · [Falls](living-wilds/v2/Falls.png) · [Editable granite](living-wilds/v2/WetGranite.shared.blend) · [Assistant result](living-wilds/v2/review/assistant.json)

Open Painter 0.15.1 returned one model, GPT-5.6-Luna, during the original session. Sharing was enabled. The six map types passed the add-on's geometry checks. Plan requested a visible Painter viewport. Explain returned a layer plan using material metadata. I applied runoff at 0.16 and biological growth at 0.15 with Open Painter's layer evaluator. No Assistant Create or Refine draft was committed. The other surface work uses Blender Python, scans and procedural maps. The Assistant settings apply to the granite only.

The World fig has finer outline clusters, with broadleaf sprays along the banks and a warmer sky break behind the temple. Extra streaks, animated foam and mist interrupt the six rigid curtains. The large facets under the crowns, straight water columns and uniform turquoise pool remain visible. The web tint differs from the paler exchange paving. The first planting test obstructed 2,180 samples. An exclusion around the road and junctions cleared all 30,193 checks, including reserves. All 24 joins and 12 laps passed. Existing spray clips remain. Wind, foam, river ripples, drifting mist and motes require the styled viewer. Its 36 leaf groups have reduced index buffers for distant views. Instancing batches 297 glow mesh parts. Shadow maps are cached per preset.

The initial Web sample reached 52.41 FPS at 1080p. A subsequent sample with the new sky reached 39.71 while Before dropped from 49.55 to 35.77. The short Web-only retest with the corrected instance grouping reached 43.20. The other two rows came from the preceding run. The extended Web sample reached 59.80, above the historic 56.25 FPS. The spread is too large to infer a reliable speedup. Profile during sustained motion before budgeting more foliage.

## Celestial Divide

[Crown](celestial-divide/v2/Crown.png) · [Fork](celestial-divide/v2/Fork.png) · [Studio metrics](celestial-divide/v2/review/metrics-glb.json)

Seven new colonnades have radial gilded ribs, stepped capitals and floating crystal groups. The causeway uses night-tinted marble, ice lamps, scanned rock and reflected sunrise light. The darker web version separates the bright median from the road better than the pale Exchange version. Crystal motion is embedded. The renderer adds drifting cloud layers, pulsing light, motes and cached shadows. The fork now frames the court and the planet, though distant islands still have blunt bases and the cloud banks look soft rather than volumetric. The 18 joins and 24,109 samples passed. The additional materials make the Web file larger than the untextured original. Both resolution samples met the nominal frame targets.

## Unfinished World

[Abbey](unfinished-world/v2/Abbey.png) · [Bridge](unfinished-world/v2/Bridge.png) · [Studio metrics](unfinished-world/v2/review/metrics-glb.json)

The procedural pulp maps combine seeded fibres, laid lines and surface tooth. Ink hatching follows the card cuts. Six folded paper groups move in glTF. The styled preview cycles rose-window strokes with indexed draw ranges, leaving complete geometry in the exchange file. The fork retains negative space behind the pencil and cathedral. The bridge supports read clearly against it. Road grain is conspicuous at close range and the distant abbey detail fades into haze. Keep the cream paper, soften the grain and test stroke stability during travel. Six loops, 18 joins and 29,303 checks passed including the 26.06 m overpass separation. The short run fell below target with normal detail and cached shadows enabled. The extended run measured 60.00 FPS.

## Lost Ages

[Shrine](lost-ages/v2/Shrine.png) · [Falls](lost-ages/v2/Falls.png) · [Socket audit](lost-ages/v2/review/links.json)

The benchmark already has a strong sequence of arch, guardians and distant sanctuary. The revision keeps their scale and colours, adds a carved solar frieze and standards above the arches, and layers relief onto the existing vertex-tinted pigment. Fourteen export clips turn the standards. The browser adds cloth movement, falling-water texture drift, sunlight and dust. The sculpted profile is clearer in Avenue, while the repeated masonry across the tall orange cliffs remains conspicuous. All 11,360 original surface probes passed. links.mjs verified the 16 declared ends against the route samples, with four independent cycles treating roads as bidirectional. These older probes use a 4 m ray origin and five lateral offsets. The renderer's last pass is a full-screen triangle pair, so the single reported call is excluded from scene-cost comparisons. The [earlier depth pass](lost-ages/v2/review/fullAO/Web-extended.json) measured 39.82 FPS. Changing 18 occlusion samples to eight and disabling multisampling on the offscreen buffer raised the longer sample to 47.49. The arch carvings and spray remain legible. Thin edges may shimmer when moving. Use ?fullAO to restore the original depth settings.


## Glitched Reality

[Parallax](glitched-reality/v2/Parallax.png) · [Vault](glitched-reality/v2/Vault.png) · [Connections](glitched-reality/v2/review/links.json) · [First lighting test](glitched-reality/v2/review/globalLight/Web.json) · [Second lighting test](glitched-reality/v2/review/localLight/Web.json)

The skyline, broad sweep and central prism remain recognizable. Cyan and magenta signal fragments now break away from suspended landmarks. Twelve clips move the groups with short jumps. The original sky, water drift, split reflections and interference bands use browser shaders. Pulsed emissions and a dark HDR reflection on the new alloy are runtime effects. The close view preserves the horizon, while the moving fragment banks on the left can compete with the prism. The secondary antennas remain largely a distant detail. All 12,745 surface samples passed with the original 6 m downward probe origin. The socket audit matched 12 ends and three independent bidirectional cycles.

Full-scene HDR reflections were too pale and measured 25.35 FPS at 1080p versus 60.00 before. Restricting the reflection to the new alloy measured 30.17 versus 60.00. The saved styled preview also disables the redundant transmission pass for the prism, since its existing shader already samples the panorama. The raw GLB retains transmission for independent renderers. The latest 90-frame comparison showed severe timing spikes even in Before. The 300-frame follow-up reached 59.02 FPS at 1080p with the final material settings versus 56.78 in [Before](glitched-reality/v2/review/Before-extended.json). These runs cannot isolate which individual shader costs how much.

## Gate summary

Every new Blender project and Exchange GLB passed Blender Agent Studio's inspector. All original .blend and GLB hashes matched inventory.json after generation. The WebGL2 viewers loaded Before, Exchange and Web on every dimension without captured page or console errors. WebGPU was the active backend in all five separate GLB inspections. WebGPU was checked for load and appearance only. The richer shaders still need a WebGPU port. verify.mjs confirmed 45 moving clips on decoded GLB nodes and 52 embedded, mipmapped KTX2 images across the five compressed assets. The per-scene review/motion.json files record the largest sampled transform change per clip. These checks cannot prove continuous clearance at every instant. The animated additions stay above or outside the driving surface. The simplified proxies must remain disabled in production until a collision pass addresses junctions and the older route samples.

The compressed texture payloads reduce the size of every Exchange file. Additional detail increases download size relative to Before in four dimensions. Several initial loads are slower after compression. KTX2 transcode, shader compilation, HDR preparation and first frame cost should be profiled separately. Use the styled forks and curves to choose a budget before adding more content. Real traffic, streaming, high-speed motion, long-run cooling and repeated portal transitions remain untested.

## Source credits and experiment scope

- [Initial scans and HDRI credits](REPORT.md) cover the Living Wilds base. Its previous account status is superseded by the current Assistant result.
- Additional Poly Haven CC0 sources include [Marble 01](https://polyhaven.com/a/marble_01), [Marble Cliff 01](https://polyhaven.com/a/marble_cliff_01), [Blue Metal Plate](https://polyhaven.com/a/blue_metal_plate), [Old Sandstone 02](https://polyhaven.com/a/old_sandstone_02), [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Aarfontein Sunrise](https://polyhaven.com/a/aarfontein_sunrise) and [Blue Lagoon Night](https://polyhaven.com/a/blue_lagoon_night). See scans for per-file manifests. The incomplete Asphalt 03 download timed out and is unused. The ink and paper maps are generated locally.
- The experimental physics packages are isolated from production. See the [vehicle comparison](physics/COMPARISON.md) for measurements and limitations. No dimension runs a physics engine.
