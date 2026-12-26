# Unfinished World • Sources and credits

## Original work

The workshop meshes, graphic atlas, geometry, clock gate, folded dragon, toy display, lens and placement are original to this experiment. The four local studies in `references/unfinished_world` suggested the ruled sheet, partly erected belfry, trusses, pencil shafts and cut mountain silhouettes. The supplied brief takes precedence over the old branching scaffold for this separate high-speed passage. No previous road manifest has been overwritten.

[Crescent](street.py) adds two original paper façades built from the existing bindery primitives. [Ink sky](ink-sky.ts) uses locally generated mesh strokes, seed 7401 and shader motion. Both additions reuse the existing palette. No extra textures, third-party art, packages or post-processing code were imported.

## Materials in the build

[ambientCG Paper 001](https://ambientcg.com/view?id=Paper001) and [ambientCG Cardboard 001](https://ambientcg.com/view?id=Cardboard001) are the sole new third-party texture sets. Both use the [ambientCG CC0 1.0 terms](https://docs.ambientcg.com/license/). The official [paper](https://ambientcg.com/get?file=Paper001_1K-JPG.zip) and [cardboard](https://ambientcg.com/get?file=Cardboard001_1K-JPG.zip) archives provided the unmodified 1K JPG Color, NormalGL and Roughness files in `stock/`. Colour is decoded in sRGB. Data textures remain linear. Desaturation, print density, grain, roughness variation, grid and graphite lines live in the browser materials. The game makes no external requests for art or AI services.

## Technical lineage

The existing Porsche adaptation, Jolt vehicle, Strada-derived input, frame pacing, camera, audio and pass code are imported from this checkout. The Vite build includes the shared [notices](../strada-adoption/playable/public/THIRD_PARTY_NOTICES.txt), including credit to fewdd / SeKali for the CC BY 4.0 base car. Distribution rights for the supplied 2026 modifications are still unconfirmed. Keep this as a local prototype. See the [vehicle inspection](../presentation-prototype/porsche/README.md).

The read-only [Strada pin](https://github.com/Leonxlnx/Strada/tree/49c6e860c5370dbeac152e8b1a59f57cb88c219a) guided the design. No Strada world meshes or imagery were imported into this chapter.

| Inspected source | Decision |
| --- | --- |
| renderer.js and landscape.js | Use station windows and a shared road datum. The small kit can remain resident. Refresh instance lists on six-metre boundaries. |
| light.js | Fixed sun direction, texel-snapped local shadow volume, fog and restrained texture anisotropy. |
| surface.js | Shared coordinates, texture variation, contact darkening and controlled roughness. |
| optics.js | Omit the reflection and glare chain. A local monochrome disc and brief paper-white wash suffice here. |
| nature.js and fidelity.js | Reuse geometry by instance, discard small far details, cap resolution only by request and profile each resolution separately. |
| art | Use named modular sources and a reproducible Blender export, with runtime assembly in Three.js. |

## Inspiration only

- [Giant Sparrow](https://www.giantsparrow.com/games/swan/) informed the long interval before the first marks. The illustrated subjects and road are new.
- [A+C](https://aplusc.tv/papercraft-animation/) informed the separate folded planes, hinge movement and layered fibres.
- [Waltham Forest Cardboard City](https://www.fixatorium.design/work/waltham-forest-cardboard-city) suggested a streetscape assembled from related miniature modules.
- [Poly Haven’s cardboard box](https://polyhaven.com/a/cardboard_box_01) informed cut edges, seams and taped joins. No box file was needed.
- No Fab listing, character, reference image, film, music, proprietary level or downloaded sketch was embedded. The Tour test used the local sibling runtime in ignored scratch space. Its screenshot documents the handoff and is not a game texture.

## Folio revision

The two street facades, instruments, folded plane and boat, pinwheel, articulated dragon, clock arch, seeded grit, paint strokes and adhesive masks are original work. Cross-sections come from this project's own sheet helpers. No external rig or second vehicle was introduced. The original Porsche and existing Strada and audio notices still apply. The temporary chassis drawing is illustrative.

Shape studies included [Victorian houses](https://mypapercraft.net/three-victorian-house/), a [folded pinwheel](https://www.crayola.com/crafts/paper-pinwheel-craft) and [origami folding](https://origamiok.com/origami-tiny-head-dragon/). [Peeling paint](https://polyhaven.com/a/peeling_painted_wall) informed the dry marks. These links are visual references only. No templates, instructions, images or asset files from those pages are redistributed.
