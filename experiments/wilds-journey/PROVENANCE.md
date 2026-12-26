# Living Wilds sources and rights

## El Dorado expansion

[andes.py](andes.py) generates the twelve original meshes in [andes.glb](assets/andes.glb) locally with Blender, seed 2048. The editable local output is `RidgeOfTheSun.blend`. The GLB contains geometry, normals and per-face finish data. [sun-ridge.mjs](sun-ridge.mjs) supplies placement and shading with the existing Strada slate and schist maps, Poly Haven forest ground, the forest light rig and the project's vegetation library. No external city models, imagery or new texture packs were included. The existing Strada notices and vehicle restrictions below still apply.

[ridge.ts](ridge.ts) reuses the existing pass profile, strip, banking, braking limits and side envelope conventions from [the adapted pass](../strada-adoption/playable/pass/route.ts). See its [MIT provenance](../strada-adoption/playable/PROVENANCE.md). The azimuth stations, closure solve and regional compositions are specific to this experiment. [Design references and capture details](EL_DORADO.md) explain the fictional setting.

## Rendering and car

This experiment consumes the project's already reviewed [Strada snapshot](../visual-fidelity/PROVENANCE.md), from [Leonxlnx/Strada at 49c6e860c5370dbeac152e8b1a59f57cb88c219a](https://github.com/Leonxlnx/Strada/tree/49c6e860c5370dbeac152e8b1a59f57cb88c219a). Copyright (c) 2026 Leonxlnx and Strada contributors. Retain the [full MIT copyright and permission notice](../visual-fidelity/kit/public/THIRD_PARTY_NOTICES.txt) with distributions. The build ships this notice plus the rainforest credits at `/THIRD_PARTY_NOTICES.txt`. The [file ledger](../visual-fidelity/ledger.json) records the exact upstream and adapted hashes. Preparation verifies the reviewed bytes locally. No write to the upstream checkout is required.

Reused code includes the Three.js WebGL renderer and camera passes, optics, light, weather, road surface sampling, worker landscape, vegetation, stream and cascade machinery, fidelity and shader preparation. The kit supplies supporting assets such as surface maps, bark, rock, foliage, tunnels, waterfall and village meshes. [prepare.mjs](prepare.mjs) and [biome.mjs](biome.mjs) describe this revision's transformations. They operate on generated copies in work. A number of source files remain available to the separate Valdora entry only. Original bridge scenery, modern furniture and painted road details have no active Wilds placement.

The [Phase 5 provenance](../human-dimension/UPSTREAM_PROVENANCE.md) still applies. The Porsche is the existing project adaptation of [Porsche 911 Turbo S 2020 by fewdd / SeKali](https://sketchfab.com/3d-models/porsche-911-turbo-s-2020-68d8ef218d7e42adbd4425dc43629705), supplied through Objaverse under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Preserve attribution and modification records. Separate permissions for additional reconstruction work still need clarification before publicly redistributing the car. This is a local experiment.

## Forest assets

The eight sets below are [Poly Haven CC0 assets](https://polyhaven.com/license). [credits.json](credits.json) records creator roles and links. [sources.json](sources.json) records the exact downloaded model files, maps, sizes and supplier MD5s. The first five were acquired at 1K and processed for this experiment. The three material sets came from the existing refinement texture library.

| Source | Creator credits | Use |
| --- | --- | --- |
| [Fern 02](https://polyhaven.com/a/fern_02) | Rob Tuytel, Rico Cilliers | Four fern meshes, opacity cutouts |
| [Moss 01](https://polyhaven.com/a/moss_01) | Rob Tuytel | Ground patches |
| [Single Root](https://polyhaven.com/a/single_root) | Jenelle van Heerden | Fallen wood |
| [Root Cluster 01](https://polyhaven.com/a/root_cluster_01) | Jenelle van Heerden, Rico Cilliers | Root groups |
| [Tree Stump 01](https://polyhaven.com/a/tree_stump_01) | Rob Tuytel | Stumps |
| [Bark Brown 02](https://polyhaven.com/a/bark_brown_02) | Rob Tuytel | Fig trunks, arches and woody vines |
| [Brick Moss 001](https://polyhaven.com/a/brick_moss_001) | Dimitrios Savva, Rico Cilliers | Ruins, paving and piers |
| [Forest Ground 06](https://polyhaven.com/a/forest_ground_06) | Charlotte Baglioni | Soil and growth masks |

Blender scripts prepare texture channels, UVs, geometry, mesh variants and the editable library. New forms include the knotted arches, figs, palm fronds, processional gateway, lion ornaments, winged guardians, terraced sanctuary and arcade. The surveyed bridge ribs and effects are generated at runtime. No imported film assets or audio, screenshots as textures, or third-party vehicle replacements.

## Reference-only decisions

On 18 December the [Quixel Megascans trees catalogue](https://www.fab.com/sellers/Quixel%20Megascans?listing_types=3d-model&categories=nature-plants--trees) was used for scale and material reference. The [Banyan Bark](https://www.fab.com/listings/7f005254-8cd3-4194-b5ae-dada270235b3) listing informed a two-metre vertical bark repeat and cavity shading. [Damaged trunk 03](https://www.fab.com/listings/784ddaac-8dfc-4ccf-b2fd-ceda926a51f4) informed the 1.37 m snag scale. All wood shading samples the project's existing textures. No Quixel geometry, maps or listing images were downloaded or bundled. A direct scan substitution would require a licensed local asset and review of its use and redistribution terms.

The four supplied December gameplay images informed the camera selection and review. The ten additional meshes in `assets/delta.glb` are generated locally by `delta.py` using the project's construction functions. The distant foliage cards use the existing Phase 6 botany atlas via the same local preparation process as the original trees. The 3D thicket mesh remains available for editing in the library. The archive does not use any new downloaded art.

The nine supplied images guided composition. The architecture combines the supplied stepped sanctuaries with Babylonian processional motifs and [winged guardian reliefs](https://www.metmuseum.org/art/collection/search/322586). It is fictional. The [Rainforest Trail HDRI](https://polyhaven.com/a/rainforest_trail) was catalogued. The renderer retains its time-varying sky and local reflections. The Blend Swap packs could not be verified and no entitlement to the Fab assets was established, so neither is included. No additional ambientCG content was needed.
