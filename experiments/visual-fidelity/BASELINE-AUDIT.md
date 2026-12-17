# Valdora renderer audit · before implementation

Compared the [Phase 5 game captures](../human-dimension/views/) and [timed runs](../human-dimension/performance.json) at 9c39090 with the pinned local checkout 49c6e860c5370dbeac152e8b1a59f57cb88c219a. The latter ran in its own built test page on 5241 with its own Three 0.180.0. No edits to that checkout. Chrome at 1280 × 720, Auto at scale 1, original test mode density 1, centred 65° bumper camera, player hidden and traffic update disabled for the survey. Phase 5 has a single dry daylight look, no equivalent weather controls or quality profile. Its moving shots include different camera heights. Match subjects rather than pixels. Phase 6 repeats the centred bumper survey separately.

| Area | Phase 5 observation | Original rendering and integration priority |
|---|---|---|
| [Dry](views/original/dry.jpg) and [wet](views/original/wet.jpg) | The same chip texture supplies grain and bump. Highlights stay pale and diffuse. | At the same tree line, puddles reflect the sky and individual branches. Keep surface.js data maps, damp uniform, local plane projection, mirror band and temporal resolve together. |
| [Forest](views/original/sweep.jpg) | The ground remains bright in shade. Isolated rocks sit above thin grass. | Worker scatter, soil occlusion and underplanting fill the verge. Retain their shared samples. |
| [Canopy](views/original/canopy.jpg) | Crossed cards start within 18 m or earlier for alternate trees. Sparse low limbs. | Retain authored crowns, branch geometry and view-specific nature passes. |
| [Geology](views/original/rock.jpg) | Repeated standalone rocks on a noisy strip. | Interlocking faces have directional relief, seams, ivy and contact darkening. Use the packed stone attributes. |
| [Ground](views/original/straight.jpg) | Lambert colours plus scalar rock noise. The bank ends abruptly. | Use the multi-scale terrain survey, slope blending, soil tiles and ridge rather than a narrow skirt. |
| [Sunset](views/original/sunset.jpg) | One directional source and hemisphere with exponential fog. | LightRig couples sky, illumination, haze and lamp response. Retain optical scattering and exposure. |
| [Rain](views/original/rain.jpg) | Fixed shadows and no rain. | Climate changes skylight, extinction, spray and film response. Keep the cached sun and rain passes. |
| [Shore](views/original/shore.jpg) | Flat blue plane with a ripple perturbation and a subset of sectors. | Lake tiles, reflection budget and irregular underwater cuts join the waterline. |
| [Bridge](views/original/bridge.jpg) and [bore](views/original/tunnel.jpg) | Converted GLB finishes partially recover atlas detail. The deck and walls lack wet highlights. | Use packed span blocks, survey interpolation, LOD ranges, threshold tint, luminaires and the shared lighting code. |
| [Village](views/original/village.jpg) | Regular rows, gaps at the horizon and little occlusion under balconies. | Original lot generator, shadow atlas, tiled detail UVs, street utilities and hillside approach. |
| [Road furniture](views/original/mouth.jpg) | Coarse rails, occasional signs and little verge integration. | Use socket-aware posts, verge hardware, warning layouts and shared rails. |
| Scene depth | The road is legible but the palette and contrast change little from the foreground to the skyline. | Retain perspective-dependent air, exposure, reflection, sun, directional lighting and reconstruction as a unit. |

## Source review

Reopened all 26 Blender projects with auto-execution disabled and repeated the Python AST inspection of 42 art scripts and two tools. All 26 project SHA-256 values match the [detailed inventory](../human-dimension/ASSET-INVENTORY.md). Use authored runtime exports where the normal GLB path loses material indices or proprietary vertex attributes. Preserve packed alpha and the source loader. Avoid sourcing artwork from the upstream gallery. The original high-density roadside detail is tied to the terrain query and its worker. Merely increasing geometry would leave lighting, visibility and wetness disconnected.

Three 0.187.0 is the game dependency. Keep the comparison app in its own process and dependency directory. Project Studio and Open Painter installations were previously identified, with no live Blender connector available here. Use local Blender for verification. No separate Human Dimension image folder was supplied. The local reference app is the visual source.
