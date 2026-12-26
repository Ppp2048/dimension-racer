# Living Wilds · Floodplain review

18 December 2026 · [Drive](http://127.0.0.1:5250/?wilds) · [Local setup](README.md) · [Before and after](comparison.html) · [Previous measurements](VALIDATION.md) · [Asset record](PROVENANCE.md)

![Porsche on the flooded crossing](evidence/drive-r3/lake.jpg)

## What changed in the playable route

The four supplied gameplay captures showed the open lake before the first arch, the processional gate, Lion Avenue and the unmarked asphalt return. These were reviewed alongside the rainforest, temple and root-arch references. The leading problems were missing forms in the middle distance, dark repetitive masonry, oversaturated ground cover and lost road detail in the destination shader.

| Area | Change | Evidence |
| --- | --- | --- |
| Flooded crossing | An island precinct with a five-tier sanctuary, broad stair, carved galleries, broken approach columns, satellite shrines and a tapering crown. The mirrored camera reflects the actual meshes and canopy about water level. It reuses the basin target only in the lake region, with filtered wave distortion. | [Approach](evidence/drive-r3/near.jpg) · [Side view](evidence/refined/island.jpg) |
| Architecture | Separate projecting columns and mouldings, recessed galleries, voussoirs, reliefs, missing sections, edge wear, moss, root tangles and hanging foliage. Course variation, runoff, surface normals and recess darkening add depth. | [Gate](evidence/refined/gateway.jpg) · [Stone](evidence/refined/stone.jpg) · [Lion Avenue](evidence/refined/lion.jpg) |
| Forest | Three additional emergent forms with flared trunks and branching or strangling roots alternate with the figs. The understorey mixes shaded olive, fresher leaf tips and muted greens. Sun direction, bounce, aerial perspective and leaf transmission were adjusted together. | [Understorey](evidence/refined/green.jpg) · [Trees](evidence/refined/tree.jpg) · [Grove](evidence/refined/fig.jpg) · [Falls](evidence/refined/river.jpg) |
| Portal | Swirling green filaments and moving pollen fill the root arch. Reflected light reaches the road, foliage and car. A temporary field-of-view pulse accompanies entry. Only after crossing does a blue-white wave expand outwards, then fade as the street appears. | [Activation](evidence/drive-r3/activation.jpg) · [Entry](evidence/drive-r3/entry.jpg) · [Crossing](evidence/drive-r3/through.jpg) · [Reveal](evidence/drive-r3/flare.jpg) |
| Streets | The original Phase 6 Earth asphalt, antialiased centre and edge paint, ambient occlusion, pavement and town fixtures are used after the graph boundary. The forest keeps its mixed earth and worn stone. Neither path adds jungle rails. | [Town centre](evidence/drive-r3/street.jpg) · [Outskirts](evidence/refined/outskirts.jpg) |

The new work stays in the journey experiment. The `biome.mjs` hooks operate on a generated working copy. The original track, RouteCursor, vehicle, suspension, camera controller, audio, pacing and other dimensions are unchanged. [delta.py](delta.py) builds the additional library with seed 2182048. [grove.mjs](grove.mjs) batches the roadside meshes, [floodplain.mjs](floodplain.mjs) places the lake group and [threshold.mjs](threshold.mjs) handles the visual sequence.

## Verification

The isolated TypeScript check, Vite build, ten input and geometry tests and the [offline gallery test](gallery.test.mjs) passed. All 21 comparison pairs loaded at 1280 and 390 CSS pixels wide. Three start/return cycles released the worker and chunks and returned to 210 geometries and 13 textures each time. The lifecycle test also exercised camera changes, side and rear views, pause and resize. Repository asset setup verified 14 shared files and created zero working copies. All five environment checks, the root build, five route tests and both Playwright smoke tests passed. Vite reported large bundles above 500 kB.

* Blender 5.2.5 opened the editable [Floodplain scene](Floodplain.blend). The [inspection](delta-library.json) found 51 named meshes matching the combined libraries, all with materials, collections and finite vertices and UVs. [delta.glb](assets/delta.glb) provides ten additions. The runtime uses crossed cards from the existing botany atlas in place of the solid thicket proxy.
* The automated road test compared all 49 chunks with the original ribbon and cast 46,800 rays against Jolt. The maximum contact error was 0.044 mm. No rail packets were present. A separate check confirms that the previous Valdora shader's paint calculations survive in the town branch.
* [Matched views](comparison.html) use the same 13 camera definitions, afternoon preset and wet surfaces at native 1280 × 720. Scenic mode hides the car, HUD, local vehicle light and vehicle shadow. The gallery also includes actual in-motion WebGL canvas captures. JPEG readback can stall the next frame. Use the separate replay runs for timing.
* [Live input log](play-r3.json) records assisted W driving with the Porsche across all 11 edges. Entry began at tick 9431. Conflicting brake, steer, slide and boost keys were pressed at tick 9433 and released at 9435. The controller substituted assisted input for 72 ticks at 120 Hz and accepted full W on the next tick. The car was still in Living Wilds at 3085.03 m, then on the human edge at 3093.37 m with the lock still active. The drive finished in 10,681 ticks with zero impacts, recoveries, missing HTTP resources or browser errors.
* The blue frame initially obscured the car. Reducing the additive contribution kept the road and rear body visible. The gallery shows the revised effect. The next captured frame was already at 3134.82 m, so these stills alone do not demonstrate smooth playback.

## Reproduction and limitations

### How to review the evidence

1. Open [comparison.html](comparison.html) directly in a browser. Drag the divider or use the range input. The first 13 entries have matching cameras. The final eight pair chase shots by route station. Read the two distances under the divider because those frames differ by up to 1.87 m.
2. Follow the [build instructions](README.md) and keep the preview running. Choose **Drive Living Wilds**, keep steering assist enabled and hold **W**. The lake first opens on the left, then the road passes Lion Avenue and the braided root arch.
3. To reproduce, use the commands below from the experiment folder after preparation and build. Keep the browser in the foreground during each timing run. Use new names for timing files. Run the live capture in a separate copy to preserve its evidence.

```powershell
node --test entry.test.mjs verify.test.mjs
node --test gallery.test.mjs
node compare.mjs work/new-views
node check.mjs auto repeat-auto.json
node check.mjs repeat-720.json
node check.mjs 1080 repeat-1080.json
node check.mjs lifecycle
```

### Remaining visual limits

The stair and satellite towers read clearly from the bridge. Some isolated shore rocks still have angular silhouettes. Repeated vegetation cards and the simplified distant forest are visible in side views. Shadows on the gate and under the trees remain deep. At speed the left-hand temple moves out of the chase frame quickly. The island mirror covers the sanctuary and its planting, with a procedural sky and distant shoreline. It reuses a projection between small camera movements. These compromises are visible in the game and deserve another close-range detail pass. The measurements below apply only to this experimental survey.

## Final laptop measurements

Intel Core i7-1255U, 16 GB, Iris Xe, ANGLE Direct3D 11 and WebGL2. The host reported Windows 11 Home Single Language. Chrome 158.0.8127.108 ran in headed mode with device scale factor 1. Each row is one sequential 3.9 km controlled replay, about 89 seconds with seed 2048, the same Porsche and chase view. Timings exclude JPEG capture. Frame times measure intervals between presented draws. The portal window runs from one second before to two seconds after the return tick.

| Mode and raw run | Median internal pixels | Mean FPS | Median / p95 / p99 ms | Worst ms | Worst near return ms |
| --- | --- | ---: | ---: | ---: | ---: |
| [720p Auto](flood-auto.json) | 960 × 540 | 32.59 | 33.1 / 64.4 / 84.3 | 183.1 | 116.8 |
| [720p native](flood-720.json) | 1280 × 720 | 36.70 | 31.8 / 49.9 / 50.4 | 316.5 | 50.3 |
| [1080p native](flood-1080.json) | 1920 × 1080 | 19.51 | 49.9 / 100.0 / 120.7 | 333.4 | 103.4 |

| Mode | Setup s | Mean physics tick µs | Median JS heap MiB | Median calls / triangles | Stream misses |
| --- | ---: | ---: | ---: | ---: | ---: |
| Auto | 13.91 | 382.4 | 172.4 | 328 / 1,755,067 | 11 |
| Native 720 | 8.57 | 201.5 | 179.5 | 414 / 2,228,953 | 9 |
| Native 1080 | 15.55 | 363.5 | 173.4 | 417 / 2,295,953 | 11 |

All three runs produced the [previous drive](final-auto.json)'s telemetry hash excluding tick cost. Each finished 10,681 ticks without impact or recovery. The position changes across the two boundaries were 0.297 m and 0.596 m in one simulation tick. No shader compile or link calls were observed during the final drives.

The first revision had visible stalls at the return. Worst frames near it were [333.6 ms Auto](r3-auto.json), [617.1 ms at 720p](r3-720.json) and [400.7 ms at 1080p](r3-1080.json). Those runs recorded 15 shader compile or link calls while driving. Preparing the town fixture materials and drawing a street block at boot left 12 calls associated with lake shaders in the [intermediate run](warm-auto.json). Pre-rendering the lake into the reflection target during loading removed those calls. The capture set was made before these last two startup-only changes. The shots show the same scene shaders, assets and portal effect.

Start with 720p. Both 720p modes exceeded 30 FPS on average in the last trials, with occasional long frames. Native 1080p falls short of 60 FPS. The worst remaining intervals were at launch or near the first boundary. Shader warm-up did not eliminate all streaming or GPU stalls. The [17 December comparison](VALIDATION.md) measured 31.18 FPS Auto, 22.85 FPS native 720 and 17.11 FPS native 1080. Power, temperatures, caching and background activity were uncontrolled. The variation in setup and simulation cost across runs precludes attributing differences in average FPS solely to these changes. JS heap excludes native and GPU memory.
