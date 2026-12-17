# Valdora · Environment sources

The source is the [Strada snapshot](https://github.com/Leonxlnx/Strada/tree/49c6e860c5370dbeac152e8b1a59f57cb88c219a) at `49c6e860c5370dbeac152e8b1a59f57cb88c219a`. **Every row below** uses the original environmental artwork under MIT, copyright (c) 2026 Leonxlnx and Strada contributors. Retain the full [notice](public/THIRD_PARTY_NOTICES.txt) with copies or substantial portions. No additional third-party artwork is required for these rows. This scope excludes the vehicle, tooling, separately credited media and unrelated content in the source checkout.

## Model ledger

Source filenames and generator references are relative to `art/`. Each project maps to **public/kits/<same stem>.glb**. The [object map](selection.json) pairs source names with exported nodes. The [manifest](public/kits/manifest.json) gives sizes, counts and output checksums. See the [inventory](ASSET-INVENTORY.md) for the original libraries, scripts and dependencies. Scripts identify how the art was authored. We inspected these as text and used the authored Blender scenes directly, without executing upstream generators or converting custom game binaries.

| Project | Related script | Selected artwork | Mesh and transform changes | Texture and material changes |
|---|---|---|---|---|
| Passo.blend | wayside.py, botany.py | Oak, maple, birch, fir, cypress | Keep geometry and leaf UVs, local roots, remove custom habitat attribute | Original packed botany.webp artwork, mask and tint crowns, bark bump |
| Villages.blend | villages.py | Six residences, chapel, tower, street props, near and distant models | Local pivots, preserve UVs and vertex pigment | Clear selected lettering cells, keep plaster, roofing and architectural detail. Sample tiled UVs within the original atlas. Embed sRGB KTX2 |
| Viaducts.blend | bridges.py | Pratt truss 03 with approaches | Omit guide and plaque, straighten with survey then bend onto graph at runtime | Vertex finish plus original relief atlas with plaque region cleared, material data in additional UV sets |
| Tunnels.blend | tunnels.py | Bore 01 and fixtures | Exclude survey and signs, project onto local station then graph | As above with separate bore atlas, tube emission and reduced direct light inside |
| Falesia.blend | falesia.py | Six cliff and rock shapes | Localise, retain authored shapes and morph data | Stone vertex colour and schist surface |
| Pietra.blend | pietra.py | Loose roadside stone | Localise, preserve geometry | Stone vertex colour and schist surface |
| Ivy.blend | ivy.py | Naso host and attached growth | Localise, batch as one cluster at load | Convert finishes to vertex colour and use schist variation |
| Argine.blend | argine.py | Rushes, scree and fallen wood | Local origins, no retopology | Vertex finish, no image edits |
| Sottobosco.blend | sottobosco.py | Fern, willowherb and bramble | Select lighter variants, local origins | Vertex finish, no image edits |
| Stradali.blend | stradali.py | First roadside delineator assembly | Retain constituent transforms and batch on load | Vertex finish, no image edits |
| Segnali.blend | segni.py | Blanks and galvanized support | Raise panels, extend post, assemble at runtime | Local canvas signage and chevrons, no branded face textures |
| Lago.blend | lago.py | Shore and hamlet sectors 000–005 and Torre 001 | Preserve relative transforms, batch distant bank, rescale and move into valley | Vertex finish, no image edits |
| Osservatorio.blend | osservatorio.py | Summit landmark | Omit Insegna, retain hierarchy and four exported clips | Original glTF-compatible finishes, no image edits |

## Surface ledger

| Original | Authoring source | Destination under public/kits | Changes |
|---|---|---|---|
| public/surface/aretes.webp | range.py | aretes.webp | Unchanged panorama, sky rendering |
| public/surface/treeline.webp | treeline.py | treeline.webp | Unchanged directional atlas, crossed planes at distance |
| public/surface/schist.png | surfaces.py | schist.ktx2 | Linear UASTC with mipmaps for rock and ground |
| public/surface/chip.png | surfaces.py | chip.ktx2 | Linear UASTC with mipmaps for asphalt and lake variation |
| public/surface/bark.png | surfaces.py | bark.ktx2 | Linear UASTC with mipmaps for trunks |
| Viaducts.blend packed map | bridges.py | Viaducts.ktx2 | Clear lower half, linear UASTC with mipmaps |
| Tunnels.blend packed map | tunnels.py | Tunnels.ktx2 | Clear lower quarter, linear UASTC with mipmaps |

Packed slope and scalar channels remain data textures. They are not conventional tangent-space RGB normal maps. The runtime interprets only the channels it uses. Blender procedural node groups and per-face shader logic are approximated in WebGL. No new Open Painter layer stack is implied. No source branding, gallery images, owner photography, soundtrack, film, vehicle packs or traffic were selected.

## Other components

The existing Phase 4 pass supplies the route, asphalt function, barrier profile, input, cameras, audio and vehicle code. See [its provenance](../strada-adoption/playable/PROVENANCE.md). Three.js, meshoptimizer, Jolt and Basis Universal notices accompany the preview. Blender, its glTF exporter and the existing refinement encoder are build tools. The local Blender working files are excluded from distribution and can be regenerated from the pinned library.

The Porsche is the existing Dimension Racer adaptation. Retain the separate Sketchfab attribution, CC BY 4.0 terms and modification record in the notices. The supplied reconstruction did not state separate terms for the additional 2026 work. Resolve that issue before any public redistribution of the car. The environmental MIT notice grants no additional rights to it.
