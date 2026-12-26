# Living Wilds · El Dorado

[Play locally](http://127.0.0.1:5250/?wilds&native) · [Compare the roads and browse gameplay](comparison.html) · [Setup](README.md#run-locally) · [Sources](PROVENANCE.md)

This expansion is local to the Living Wilds journey on `codex/living-wilds`. The checkpoint for comparison is `0baab70`. Choose **Free drive**, **Afternoon** and **After rain**, keep steering assist on and hold **W**. After the switchback, watch for the waterfall and the right-hand opening across the river. Tap and hold **E** to see the stair axis, then release before the sun gate. Use **C** to change views. The built-in replay follows the same road.

![Emerging from the mountain in the Porsche](evidence/ridge-drive/2749.jpg)

## Route guide

Distances are measured along the existing 3,900 m survey. The drive starts near the mouth and ends at the existing timing line. The screenshots below are actual WebGL frames from the driving camera. Separate study views show details above or beside the car.

| Distance | From the Porsche | What to look for |
| --- | --- | --- |
| 222–1,890 m | [Creek](evidence/ridge-drive/222.jpg) · [Flooded crossing](evidence/ridge-drive/600.jpg) · [Old forest](evidence/ridge-drive/1183.jpg) | Earlier forest, bridge and shrine sequence |
| 2,210–2,425 m | [Waterfall](evidence/ridge-drive/2350.jpg) · [First glimpse](evidence/ridge-drive/2425.jpg) | A few courts behind the trees before the river opens up |
| 2,440–2,580 m | [Bend](evidence/ridge-drive/2440.jpg) · [Right-hand temple](evidence/ridge-drive/2470.jpg) · [Second court](evidence/ridge-drive/2567.jpg) | Long stairs, fitted retaining walls and two ceremonial halls |
| 2,665–2,698 m | [Approach](evidence/ridge-drive/2665.jpg) · [Sun gate](evidence/ridge-drive/2674.jpg) | A battered entrance under a bronze and gold sun disc |
| 2,698–2,740 m | [Interior](evidence/ridge-drive/2715.jpg) · [First light](evidence/ridge-drive/2729.jpg) | Seven six-metre bays with inset niches, projecting roof courses and beams |
| 2,740–2,870 m | [Exit](evidence/ridge-drive/2749.jpg) · [Crossing](evidence/ridge-drive/2762.jpg) · [High sanctuary](evidence/ridge-drive/2776.jpg) | Elevated stone path, adjoining settlement and the original temple set higher on the hillside |
| 3,065 m onward | [Portal](evidence/ridge-drive/3065.jpg) · [Transition](evidence/ridge-drive/through.jpg) · [Valdora](evidence/ridge-drive/3200.jpg) | Existing return to the human dimension |

The [sun disc](evidence/ridge-after/sun.jpg), [masonry](evidence/ridge-after/joints.jpg), [vault](evidence/ridge-after/corbels.jpg), [river temple](evidence/ridge-after/river.jpg), [terrace steps](evidence/ridge-after/steps.jpg), [valley](evidence/ridge-after/valley.jpg), [city](evidence/ridge-after/city.jpg) and [elevated survey](evidence/ridge-after/aerial.jpg) are fixed study cameras in the same renderer. The comparison slider pairs 13 road stations at a 58° field of view, eye height 2.25 m, target 33 m ahead at 1.85 m, animation time 48.56 s and 1280 × 720 output. Matching by distance follows the new alignment. World position and viewing direction change along the bends.

## Art direction and review

The site is fictional. [UNESCO's sanctuary description](https://whc.unesco.org/en/list/274/) and [Peru Travel](https://www.peru.travel/attractions/machu-picchu) informed the integration of stone construction, cultivated steps and forested ridges. The ceremonial metalwork evokes the separate Muisca legend described by [National Geographic](https://www.nationalgeographic.com/history/article/el-dorado). The supplied [Khan Academy page](https://www.khanacademy.org/humanities/art-americas/south-america-early/inca-art/a/machu-picchu) returned no usable text in this session. The project's rainforest references guided the low greenery, tree scale and broken silhouettes.

The first review showed that oversized new plant clusters and backlit haze obscured the river stairs. The final pass keeps large trees behind the opening, puts smaller plants on the ledges and limits distant shaft glare across the exposed hillside. The original 2,810 m temple moved from 56 to 85 m right of the road with its shrine and planting. The new crossing frames the view through the exit. A first stone treatment showed a second brick pattern inside the cut blocks. The revised meshes share course boundaries and use slate and schist detail instead. The gate and passage use restrained alloy inlays and an oxidised trim.

The pre-ridge creek, fig grove, waterfall and return portal were checked against the earlier captures. No obvious missing landmarks were visible there. The cleared banks are deliberately brighter. Some plants overlap lower openings, repeated ivy shapes remain visible above the bridge, and distant peaks have angular silhouettes. The approach can hide parts of the city until the player looks right. The exposure and atmospheric changes are visual approximations.

## Implementation

- [ridge.ts](ridge.ts) adjusts headings between 2,210 and 2,970 m and solves for the original endpoint with two smooth corrections. The largest centreline displacement is 28.58 m. The minimum sampled bend radius in the edited interval is about 158 m. Elevation still descends from 92.32 to 52.72 m. The 9.17 m ribbon, one-metre sample spacing, endpoints and portal distances remain intact. Bank derivatives use a 15 m neighbourhood.
- [prepare.mjs](prepare.mjs) generates one chart for the Wilds worker and the driving session. It installs the revised positions, segment directions, braking limits, road triangles and existing collision envelope before the route graph binds and Jolt starts. RouteCursor still traverses 11 edges and crosses worlds at 90 and 3,090 m. There is no portal, cut or teleport at the passage. No guardrails were added. The separate Valdora comparison retains its original chart.
- [ridge-site.js](ridge-site.js) shapes the terrace beds and relocates selected trees, their crown proxies and attachments. The steep banks and gallery use the same station coordinates. The shelf ends before the portal. [sun-ridge.mjs](sun-ridge.mjs) frames the reveals in Chase and Wide, leaving hood, bumper, cockpit and rear views under the existing controls. Manual side looks blend out the automatic yaw.
- [andes.py](andes.py) builds the editable local Blender module library. The assembled site lives in the runtime placement code. Blender 5.2.5 reopened 12 meshes, 37,638 triangles total before instancing, one UV layer and eight material slots per mesh. The [2,514,172-byte GLB](assets/andes.glb) encodes finish and block value in UVs. The shared shader projects the existing rock and forest maps in metres. A standalone generic GLB viewer will omit this shading and the road placements.
- [grove.mjs](grove.mjs) batches 363 instances of those modules. The small GLB loads once with the forest library. Station windows limit the active instances and reduce the set drawn in reflection passes. Existing road chunk streaming, near foliage and distance proxies remain in use. There are no new texture files. Compared with the previous tyre run, the recorded grove counts add 168 palms, 136 ivy placements, 76 root tangles and 196 thickets. No existing grove category decreased. Counts describe scene placements, not per-frame draw totals.

## Verification

The playable route uses seed 2048 and chart `living-wilds/2048/77e3b7a`. The [assisted gameplay capture](evidence/ridge-drive/drive.json) started at the existing launch, crossed the two seams, traversed all eleven road edges and finished with zero reported impact and zero recoveries. It held the throttle, used the normal E key to glance right and tested conflicting inputs during the return. The 72-tick transition lock suppressed them and throttle resumed on release. The harness advances the display clock at a controlled rate while preserving all physics ticks. It records more candidate shots than the 33 retained JPEGs. The timing runs below use the browser clock instead.

The ridge clearance test loads the actual GLB, applies the same station, heading and scale conventions used in the renderer and casts across and up through the new stonework every half metre. Samples extend to ±4.68 m and 5.55 m above the road. An upward check also finds a roof with over 7.2 m of central clearance throughout the passage. The tests sample the envelope and do not cover every possible manual spin, camera position or off-road manoeuvre. Jolt still uses the separate ribbon and pre-existing invisible side envelope. Decorative architecture stays outside it.

The scene checks compare the worker road vertices with the physical ribbon and probe 46,800 triangle centres against Jolt, including graph seams. The largest height discrepancy was 0.000044 m. The ridge rejoins the original alignment and preserves collision samples outside the banking window. Additional checks cover heading-derived line data, graph nodes, worker terrain, wet and dry weather, canopy shadows, wildlife, tyre spray, portal input locking and camera framing.

The experiment passed strict TypeScript, the Vite build and all 22 isolated tests. The offline gallery loaded all 60 comparisons at desktop and phone widths. A separate Chrome lifecycle check exercised all five cameras, side and rear looks, resize and three start/return cycles. After each return the renderer reported 210 geometries and 13 textures, with no pending chunks or active worker.

The repository build passed, along with five route tests, two root Playwright tests, asset setup and the five-world asset checks. The original scenes and earlier validation evidence remain intact. Vite still warns about large bundles and externalises Node's module API from the Jolt compatibility build. The Chrome runs exercised the resulting browser bundle.

## Performance on the Iris Xe

The local machine reported Windows 11 Home Single Language, Core i7-1255U, 16 GB RAM and Intel Iris Xe via ANGLE D3D11. Headed Chrome 158.0.8127.108 ran the controlled Porsche replay in Chase with the original audio backend, default afternoon light and after-rain surface. The harness measures intervals between presented frames in the application loop, excluding startup. It makes no GPU timing or display latency claim. Each row is one full run. The regional columns group frames by the previous rendered tick's edge and distance, 2,210–2,970 m for the ridge and 2,698–2,740 m for the passage.

| Final build | Full FPS | Ridge FPS | Passage FPS | Median / p95 / p99 / max frame time, ms | Intervals over 50 ms |
| --- | ---: | ---: | ---: | --- | ---: |
| [Native 720p](andes-720.json) | 35.57 | 37.95 | 42.86 | 33.2 / 50.0 / 50.3 / 250.3 | 129 of 3,430 |
| [Native 1080p](andes-1080.json) | 25.14 | 24.45 | 26.46 | 33.5 / 66.5 / 67.0 / 283.3 | 486 of 2,424 |
| [Adaptive 1080p](andes-auto.json) | 37.29 | 37.02 | 41.42 | 32.8 / 49.9 / 50.3 / 232.8 | 99 of 3,597 |

**Use native 720p for detail on this laptop.** Adaptive 1080p gives a slightly higher full-route mean but renders at a lower median internal resolution of 1178 × 662. Native 1080p misses the 60 FPS goal. All three modes still show intermittent hitches. The 42 m passage covers only 140 physics ticks, so its mean is a short observation.

All six timed drives finished in 11,570 ticks and produced the same SHA-256 vehicle trace after excluding timing data. No drive reported impacts, recovery, browser errors or shader compilation during driving. The three final runs retained all four wheel contacts throughout the 2,573 ticks on the ridge. Maximum reported lateral offset was 2.98 m there and 0.112 m in the passage. The mean simulation tick took 306, 316 and 336 µs respectively in table order. At the two portal seams, the position changed by 0.297 m and 0.423 m over a single physics tick. The renderer returned to the menu and retired its streamed chunks.

For comparison, the **earlier brick treatment** on this same new alignment produced [40.59 FPS at 720p](ridge-720.json), [21.01 at native 1080p](ridge-1080.json) and [32.21 at adaptive 1080p](ridge-auto.json). The [pre-expansion measurements](SURFACES.md) used the old route. Desktop load, power and thermal state were uncontrolled. The differences between these runs cannot establish a causal speed gain or cost from the masonry alone.

## Reproducing the review

Run from `experiments/wilds-journey` after the [local build](README.md#run-locally). Leave the preview on port 5250. Use fresh output names for timing runs. Keep the evidence directories intact.

```powershell
node --test --test-concurrency=1 --test-timeout=90000 entry.test.mjs verify.test.mjs gallery.test.mjs forest.test.mjs surface.test.mjs ridge.test.mjs
node ridge-review.mjs work/review-copy
node play.mjs work/drive-copy work/drive-copy/drive.json --ridge
node check.mjs work/copy-720.json
node check.mjs 1080 work/copy-1080.json
node check.mjs 1080 auto work/copy-auto.json
node check.mjs lifecycle
```

To regenerate the asset, use a fresh folder with a copy of `andes.py` and an empty `assets` subfolder. Run `blender -b --factory-startup --python-exit-code 1 --python andes.py`. The script protects existing outputs by default. Ordinary working Blender files stay local under the repository's ignore rules. Use the supplied GLB to play without running Blender.
