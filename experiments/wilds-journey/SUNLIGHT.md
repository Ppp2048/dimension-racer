# Sunlight on the Flooded Kingdom

[Open the comparison](comparison.html) · [Play locally](http://127.0.0.1:5250/?wilds) · [Build and controls](README.md) · [Previous geometry pass](REFINEMENT.md)

![Gateway from the moving car](evidence/sun-drive/gate.jpg)

Choose **Afternoon** and **After rain**. The gallery opens at 1,436 m. Drag the divider to see the same gate, weather and camera before and after the shader change. Use the fixed views for material comparisons and the chase shots to judge readability while moving.

## Lighting decisions

The previous lighting left the lion relief and entrance in shadow. The shadow camera also overrode the sun's vertical component. I tested six positions across the lake, gateway, avenue, relief and tree cameras. The chosen afternoon direction is close to the second trial, with an azimuth of 3.89 radians from negative Z towards positive X and a 0.91 radian elevation. It lights both guardians, breaks up the road with leaf shadows and leaves the opening dark enough to read. One direction applies across the forest for this preset.

[Sunlight on the gate](evidence/sunlight/gateway.jpg) · [Carving](evidence/sunlight/stone.jpg) · [Lion Avenue](evidence/sunlight/lion.jpg) · [Sanctuary](evidence/sunlight/island.jpg) · [Wet paving and waterfall](evidence/sun-drive/falls.jpg)

* **Stone.** [sunlight.mjs](sunlight.mjs) combines the packed roughness channel, surface normals, moisture, exposure to rain and moss. The specular lobe uses a GGX distribution, correlated Smith masking and Schlick Fresnel. The dielectric values are estimates for rough stone and water. Normal variation broadens small highlights to limit flicker. [grove.mjs](grove.mjs) uses geometric normals to offset shadow queries and textured normals to light the surface.
* **Sun, shade and air.** The [environment hooks](biome.mjs) keep the light direction and shadow projection aligned in Living Wilds. Cool skylight separates shaded stone from warm highlights. Simulated ground and lake bounce help reveal recesses. The existing depth-limited atmosphere uses the canopy shadow maps to shape the shafts. No extra fullscreen passes or shadow taps were added. Rain suppresses direct light and shafts. The city retains its own lighting.
* **Scope.** The Blender scenes, GLBs, textures, route and driving systems are unchanged. The renderer applies this lighting at runtime. Opening the GLB by itself will not reproduce the effect.

## Research and next steps

| Reference | How it informs this scene |
| --- | --- |
| [Filament's physically based model](https://google.github.io/filament/main/filament.html) and [Three.js colour management](https://threejs.org/manual/pages/color-management.html) | Compute diffuse and specular terms in linear light, then use the existing film pass. The body colour, roughness and specular response have separate roles. |
| [GPU Gems on shadow filtering](https://developer.nvidia.com/gpugems/gpugems/part-ii-lighting-and-shadows/chapter-11-shadow-map-antialiasing) | Keep the existing filtered depth comparisons. Fix the light transform first. At close range, inspect whether an extra shadow sample materially improves the narrow carved bands before increasing the GPU cost. |
| [GPU Gems 3 on volumetric scattering](https://developer.nvidia.com/gpugems/gpugems3/part-ii-light-and-shadows/chapter-13-volumetric-light-scattering-post-process) | Shafts depend on occlusion. The installed renderer can use actual depth along the view ray, so no radial screen blur or painted light overlay was needed. |
| [Filament roughness prefiltering](https://google.github.io/filament/dup/roughness_prefilter.html) | If fine mortar sparkles in motion, compare a normal-aware roughness mip chain against the current shader approximation on the same drive. This would require a separate texture pass. |

The most useful next realism experiment would be a small baked indirect-light or ambient-occlusion texture for the temple galleries. Their shading currently uses an approximation based on local position. Check the [dry](evidence/sunlight/dry.jpg), [wet](evidence/sunlight/gateway.jpg), [rainy](evidence/sunlight/rain.jpg) and [sunset](evidence/sunlight/sunset.jpg) views before committing to an additional map. The rain and sunset intentionally leave more of the facade in shadow. The distant shoreline and canopy cards are still visible as simplified scenery.

## Browser evidence

The experiment passed its TypeScript check and 12 automated tests, including all 32 gallery pairs at desktop and phone widths, 46,800 road contacts, weather response and the original city lighting. Three camera, resize and return cycles reported no browser errors and the same resource counts after teardown. The project build and tests passed. Vite still warns about chunks larger than 500 kB.

Chrome 158.0.8127.108 on Windows 11 Home Single Language, i7-1255U, 16 GB RAM, ANGLE Direct3D 11 on Intel Iris Xe. Both measurements were separate headed WebGL2 runs at native resolution, DPR 1. Each used the same seed 2048 controlled drive, chase camera, Porsche and 3.9 km route. No JPEG readbacks during timings. No adaptive run was used for this comparison.

| Resolution | Earlier mean FPS | Sunlight mean FPS | Median / p95 / p99 frame ms | Worst frame ms | Session setup s |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 | [36.70](flood-720.json) | [36.35](sun-720.json) | 32.8 / 50.0 / 66.6 | 133.4 | 8.37 |
| 1920 × 1080 | [19.51](flood-1080.json) | [20.49](sun-1080.json) | 50.0 / 83.3 / 99.8 | 216.5 | 11.15 |

One run per mode, with uncontrolled desktop load, power and thermal conditions. Small differences are inconclusive. Both resolutions recorded zero shader compile or link calls during driving. Worst frames occurred near the first boundary. Start with 720p. Occasional stutters remain, and 1080p is below the target.

Both controlled runs matched the prior telemetry digest excluding tick cost. The separate [live drive](sun-drive.json) completed all 10,681 simulation ticks with no impacts, recoveries or browser errors. The input lock lasted 72 ticks and full W resumed. The gallery includes the 11 paired forest cameras, four gateway conditions including the original wet view and selected shots from the 31-frame driving capture. Two additional fixed cameras cover the city return.

### Reproduce

From this folder after following [the local setup](README.md), keep the Vite preview running on port 5250. Use fresh filenames for new measurements. The following commands preserve the evidence in this folder.

```powershell
node --test --test-concurrency=1 entry.test.mjs verify.test.mjs gallery.test.mjs
node compare.mjs work/lighting sky
node play.mjs work/sun-drive work/sun-drive.json
node check.mjs work/sample-720.json
node check.mjs 1080 work/sample-1080.json
node check.mjs lifecycle
```
