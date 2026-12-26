# Human Dimension · Source inventory

Blender 5.2.5, automatic execution off. 26 projects, 42 Python sources in art and two in tools. No linked Blender libraries. Every scene uses metric units, scale 1, Z up. All listed file images were packed. Other surface inputs are runtime data. “None” refers to file images in Blender. Actions count animation datablocks, not procedural shader motion. Each scene opens independently. Selected subsets were exported. Other entries describe feasibility from inspection only. Assemblies need their parent frames and runtime shaders need explicit translation.

## Reuse decisions

| Project | Contents and placement | Decision | Objects | Polygons / triangles | UV meshes | Materials | Images | Actions |
|---|---|---|---:|---:|---:|---:|---|---:|
| Ali.blend | Gliding birds · +Y forward | Reserve for wildlife animation | 2 | 898 / 1660 | 0 | 2 | None | 0 |
| Argine.blend | Bank grasses, mica and fallen timber · +X uphill | Exported · Cluster ground cover, use all three | 3 | 305 / 446 | 0 | 5 | None | 0 |
| Cascata.blend | Waterfall apron, channels and scarps · stream-local datum | Reserve until water trajectories and rock sockets agree | 182 | 20250 / 20250 | 0 | 7 | None | 0 |
| Cockpits.blend | Driver rigs · model-group pivots | Exclude upstream vehicles | 459 | 177765 / 370739 | 140 | 246 | None | 0 |
| Cronometro.blend | Timing stands and flags · +Y down road | Exclude racing graphics | 12 | 12918 / 12918 | 0 | 0 | None | 0 |
| Falesia.blend | Carved cliff and scree · normalized boulders | Exported · Place six relief meshes with Frost and erosion shape weights | 6 | 10978 / 10978 | 0 | 0 | None | 0 |
| Forte.blend | Fort and rocky island · shore datum | Reserve, competes with the observatory | 25 | 11449 / 20980 | 24 | 29 | forte.webp 1536×1536 | 0 |
| Funivia.blend | Gondola supports, cable and cabins · lift alignment | Reserve entire animated assembly | 85 | 51222 / 51222 | 0 | 30 | None | 68 |
| Ivy.blend | Foliage patches and guide boulders · group offsets | Exported · Use Naso assembly including host rock | 48 | 12269 / 12269 | 44 | 7 | None | 0 |
| Lago.blend | Shore, island, buildings, sails · lake-level survey | Exported · Six shore sectors and associated settlements plus tower island, no boats | 172 | 111864 / 219056 | 0 | 10 | None | 0 |
| Lampglass.blend | Car optical covers · chassis pivots | Exclude upstream vehicles | 12 | 8344 / 16368 | 0 | 3 | None | 0 |
| Osservatorio.blend | Telescope, stone plinth and articulated dome · platform at z=0 | Exported · Remove plaque and retain four actions at summit | 18 | 6368 / 12265 | 0 | 12 | None | 4 |
| Passo.blend | Leaf crown and trunk kit, six rocks · planted bases and centered boulders | Exported · Five trees at authored dimensions, use relief kit for cliffs | 11 | 11962 / 24116 | 5 | 4 | botany.webp 2048×2048 | 0 |
| Pietra.blend | Fallen stone and strata · local fragment centers | Exported · Four mineral shapes on verges | 4 | 446 / 902 | 0 | 1 | None | 0 |
| Porto.blend | Fishing quay and fleet · +Y inland | Reserve as a dock assembly, omit vessels | 18 | 5954 / 11475 | 0 | 1 | None | 0 |
| Promontorio.blend | Headland and settlement · sea level | Reserve for a longer coast | 22 | 66734 / 66734 | 0 | 10 | None | 0 |
| Rami.blend | Small leafy shoots · +Y grows from socket | Reserve until canopy sockets are streamed | 2 | 352 / 352 | 2 | 4 | None | 0 |
| Segnali.blend | Reflective blanks · local post frames | Exported · Chevron and tunnel panels with posts and local screen printing | 116 | 1569 / 3058 | 6 | 7 | None | 0 |
| Sottobosco.blend | Fern, bramble and willowherb · local roots | Exported · Use three forms including the compact bramble variant | 4 | 8644 / 8644 | 4 | 7 | None | 0 |
| Stella.blend | Lighthouse, cottage and terraces · sea datum | Reserve until beacon lighting is supported | 18 | 20888 / 39713 | 16 | 2 | stella.webp 2048×2048 | 0 |
| Stradali.blend | Road furnishings · +X exterior, +Y road | Exported · First delineator assembly only | 66 | 889 / 2012 | 0 | 17 | None | 0 |
| Tunnels.blend | Surveyed bore kit · per-bore midpoint | Exported · Bore 01, remove guide and signed recesses, remap to local graph | 655 | 172937 / 352436 | 155 | 88 | tunnels.webp 2048×2048 | 0 |
| Verona.blend | Player cars · body frames | Exclude upstream vehicles | 2527 | 239822 / 478666 | 0 | 21 | None | 0 |
| Viaducts.blend | Deck and span families · survey midpoints | Exported · Third bridge and Pratt steelwork, exclude plaque and guide | 79 | 176759 / 379990 | 79 | 47 | bridges.webp 1536×1536 | 0 |
| Viaggio.blend | Traffic vehicles · chassis pivots | Exclude all traffic | 132 | 21602 / 44828 | 0 | 20 | None | 0 |
| Villages.blend | Facades, civic buildings and pavement accessories · front at local −Y | Exported · Twelve paired near and far modules with replacement sign tiles | 77 | 32201 / 61596 | 74 | 2 | villages.webp 3072×3072 | 0 |

## Python dependency and side-effect review

Static AST and literal-path review. Each row lists imported modules, file tokens (including outputs and references in help text) and detected effect indicators. None of the upstream scripts was executed. Several replace adjacent files or rebuild whole scenes. bridges and tunnels use JavaScript surveys via subprocess. wayside builds the Passo habitat library consumed by ivy, falesia and treeline. Villages needs its generated atlas, cockpit helpers require the cockpit namespace. Other independent Blender generators carry their own source geometry. Archive assembly, audio generation, external renders, traffic and vehicle tools are outside the export path.

| File | Role | Imports | File tokens | Effect indicators |
|---|---|---|---|---|
| art/ali.py | Build the two original glider meshes used at the lakeside and high pass. | bpy, math, pathlib, random, struct | Ali.blend, ali.bin | open, save_as_mainfile |
| art/argine.py | Argine • bank habitats for the lower treeline in Strada. | bpy, math, mathutils, pathlib, random, struct | Argine.blend, argine.bin | save_as_mainfile, write_bytes |
| art/atmosphere.py | Tabulate the radiative transfer through one seeded bank of orographic cloud. | PIL, math, moderngl, numpy, pathlib, sys, time |  | open, save |
| art/bosco.py | Bosco / Ghiaia. Tileable height samples of forest duff and loose schist. | math, numpy, pathlib, scipy, struct | bosco.bin | write_bytes |
| art/botany.py | Branch, leaflet and ground-cover cutouts drawn from branching rules. | PIL, io, math, numpy, pathlib, random, scipy, sys | botany.webp, flora.png | open, save, write_bytes |
| art/bridges.py | STRADA / I ponti del Passo Sera | PIL, bpy, gzip, json, math, mathutils, numpy, os, pathlib, scipy.ndimage, struct, subprocess, sys, time | Viaducts.blend, bridge-probe.bin, bridges.bin, bridges.py, bridges.webp | open, open_mainfile, run, save, save_as_mainfile, subprocess, system, write_bytes |
| art/canopy.py | Seamless tree canopy maps for the far side of the water. | PIL, numpy, os, pathlib, scipy.ndimage |  | save |
| art/cascata.py | Cascata dei Faggi • local metres at the forest stream. | bmesh, bpy, math, mathutils, pathlib, random, struct | Cascata.blend, cascata.bin | save_as_mainfile, write_bytes |
| art/coachwork.py | Build the three Verona sports cars and their traffic variants in Blender. | bpy, math, mathutils, mathutils.bvhtree, numpy, pathlib, struct, sys | Verona.blend, coachwork.py, s.car, vworkshop.blend | open, remove, run, save_as_mainfile, system, unlink, write_bytes |
| art/cockpit-hands.py | Original driving glove lofts. This file runs in cockpit.py's builder namespace. |  | cockpit.py |  |
| art/cockpit-layout.py | Build the editable instrument sample after packing all four game meshes. | bmesh, hashlib, json, re | cockpit-layout.json | remove |
| art/cockpit-lower.py | Lower cabin, door furniture and transmission tunnels in car coordinates. |  |  |  |
| art/cockpit-studio.py | Editable studio finish for Cockpits.blend, independent of the runtime shader. |  | Cockpits.blend, cockpit-hands.py, cockpit-layout.json, cockpit-layout.py, cockpit-lower.py, cockpit-studio.py, cockpit-trim.py, cockpit.py | run |
| art/cockpit-trim.py | Model-specific dash furniture. Uses the shared cockpit.py builder. |  | cockpit.py |  |
| art/cockpit.py | Three Verona driver compartments for Lago. | array, bpy, contextlib, gzip, io, math, mathutils, mathutils.bvhtree, os, pathlib, struct, sys, time | Cockpits.blend, cockpit-audit.bin, cockpit-hands.py, cockpit-layout.py, cockpit-lower.py, cockpit-studio.py, cockpit-trim.py, cockpit.bin, cockpit.py | exec, open, run, save_as_mainfile, system, write_bytes |
| art/contacts.py | Extract a numeric contact table for physics from the two road masks. | PIL, numpy, pathlib | contact.bin, surfaces.py | open, write_bytes |
| art/cronometro.py | Strada • Cronometro. Metric course hardware, Y up the road, Z vertical. | bpy, gzip, math, mathutils, pathlib, struct, sys | Cronometro.blend, cronometro.bin | open_mainfile, save_as_mainfile, system, write_bytes |
| art/falesia.py | Falesia. Relief sculpture for the six original schist outcrops. | bpy, gzip, json, math, mathutils, mathutils.bvhtree, numpy, os, pathlib, struct, sys | Falesia.blend, falesia.bin, falesia.py, ivy.bin, pass.bin | save_as_mainfile, system, write_bytes |
| art/forte.py | STRADA • Rocca dell'Airone | PIL, bpy, collections, gzip, json, math, mathutils, mathutils.bvhtree, numpy, pathlib, random, struct, sys | Forte.blend, forte.bin, forte.py, forte.webp | open, open_mainfile, run, save, save_as_mainfile, system, write_bytes |
| art/funivia.py | Passo delle Aquile, an operating detachable gondola for STRADA. | bisect, bpy, collections, dataclasses, gzip, json, math, mathutils, pathlib, struct, sys | Funivia.blend, funivia.bin, funivia.py | open, open_mainfile, save_as_mainfile, system, write_bytes |
| art/ivy.py | Passo • Edera e sassifraga | bpy, collections, gzip, json, math, mathutils, pathlib, random, struct, sys, zlib | Ivy.blend, ivy.bin, ivy.py, pass.bin | open, open_mainfile, save_as_mainfile, system, write_bytes |
| art/lago.py | Build the 34 km far shoreline, inhabited islands and sailboats in Blender. | bpy, gzip, math, mathutils, mathutils.noise, numpy, pathlib, random, struct, sys | Lago.blend, lago.bin | open, save_as_mainfile, write_bytes |
| art/lampglass.py | Clear replaceable lamp covers for the three Verona sports cars. | ast, bpy, math, mathutils, pathlib, struct, sys | Lampglass.blend, coachwork.py, lampglass.bin, lampglass.py | exec, save_as_mainfile, system, write_bytes |
| art/onda.py | Onda. Periodic slope tables of two independent wind-wave bands. | numpy, pathlib, struct | onda.bin | write_bytes |
| art/osservatorio.py | Osservatorio delle Aquile, an original mountain telescope and stone belvedere. | bpy, contextlib, math, mathutils, numpy, pathlib, struct | Osservatorio.blend, osservatorio.bin, osservatorio.py | run, save, save_as_mainfile, system, write_bytes |
| art/pietra.py | Pietra • wind-cut bank strata and recently fallen fragments. | bpy, math, mathutils, mathutils.bvhtree, numpy, pathlib, random, struct | Pietra.blend, pietra.bin | run, save_as_mainfile, write_bytes |
| art/porto.py | Porto di San Luca — boathouse, fishing fleet and island footway. | bpy, contextlib, math, mathutils, numpy, pathlib, random, struct | Porto.blend, porto.bin, porto.py | open, run, save, save_as_mainfile, system, write_bytes |
| art/promontorio.py | Promontorio di San Lupo. Original geological and architectural study for Lago di Sera. | bisect, bpy, functools, gzip, math, mathutils, numpy, pathlib, random, struct, sys | Promontorio.blend, promontorio.bin | open, remove, run, save_as_mainfile, system, write_bytes |
| art/rami.py | Two small shoots for the undersides of the Passo canopy. | bpy, math, mathutils, pathlib, random, struct | Rami.blend, rami.bin | save_as_mainfile, write_bytes |
| art/range.py | Off-line cylindrical terrain renderer. A folded and eroded height field is | PIL, math, numba, numpy, os, pathlib, scipy.ndimage, sys, time | aretes.webp, range.png | save |
| art/score.py | STRADA original music: render the two in-car instrumental cues. | math, numpy, pathlib, scipy, scipy.io, subprocess, sys | score.py | run, subprocess, unlink |
| art/segni.py | STRADA / Segnali. Six families of die-formed reflective road signs. | bpy, json, math, mathutils, pathlib | Segnali.blend, segni.py | save_as_mainfile, system, write_text |
| art/slate.py | Seamless weathered rock data. No source photography. | PIL, math, numba, numpy, os, pathlib, scipy | slate.png | save |
| art/sottobosco.py | Sottobosco. Three metre-scale roadside plants for the wooded valley. | bpy, math, mathutils, pathlib, random, struct | Sottobosco.blend, sottobosco.bin | open, run, save_as_mainfile, system, write_bytes |
| art/stella.py | STRADA / Belvedere di Punta Stella. | PIL, bpy, contextlib, math, mathutils, numpy, os, pathlib, random, scipy.ndimage, struct, sys | Stella.blend, stella-atlas.png, stella.bin, stella.py, stella.webp | open, save, save_as_mainfile, system, write_bytes |
| art/stradali.py | Strada — Attrezzature stradali. Original steel road furniture. | bpy, json, math, pathlib | Stradali.blend, stradali.py | save_as_mainfile, system, write_text |
| art/surfaces.py | Tileable packed shader data from seeded fields, aggregate size distributions and water caps. | PIL, math, numpy, pathlib, scipy |  | save |
| art/treeline.py | Author the distant foliage material from the original Passo branch kit. | PIL, argparse, io, math, numpy, os, pathlib, scipy, struct | botany.webp, pass.bin, self.py, treeline.webp | open, save, write_bytes |
| art/tunnels.py | STRADA / Gallerie del Passo Sera | PIL, bpy, gzip, json, math, mathutils, numpy, os, pathlib, scipy.ndimage, struct, subprocess, sys, time | Tunnels.blend, tunnel-probe.bin, tunnels.bin, tunnels.py, tunnels.webp | open_mainfile, save, save_as_mainfile, subprocess, system, write_bytes |
| art/viaggio.py | Viaggio / Italian road traffic. Geometry only, distances in metres. | bmesh, bpy, collections, math, mathutils, mathutils.bvhtree, mathutils.kdtree, numpy, os, pathlib, struct, sys | -lite.car, Viaggio.blend, viaggio.py | open_mainfile, run, save_as_mainfile, system, write_bytes |
| art/villages.py | STRADA / case di lago — handmade architectural kit and streetside props. | PIL, bpy, contextlib, math, mathutils, numpy, os, pathlib, random, scipy.ndimage, struct, sys, zlib | Villages.blend, villages-atlas.png, villages.bin, villages.py, villages.webp | open, run, save, save_as_mainfile, system |
| art/wayside.py | Build the habitat kit in Blender, including branch sockets, leaf clusters, | bmesh, bpy, math, mathutils, mathutils.bvhtree, numpy, os, pathlib, random, struct, sys | Passo.blend, botany.webp, pass.bin | save_as_mainfile, write_bytes |
| tools/cockpit-readback.py | CPU-only check of the published Cockpits.blend and companion game mesh. | bpy, gzip, json, math, pathlib, struct, sys | Cockpits.blend, cockpit-hands.py, cockpit-layout.json, cockpit-layout.py, cockpit-lower.py, cockpit-readback.py, cockpit-studio.py, cockpit-trim.py, cockpit.bin, cockpit.py | open_mainfile |
| tools/release.py | Assemble the editable edition without any local profiles or film footage. | hashlib, os, pathlib, zipfile | Strada.png, package-lock.json, package.json, s.webp |  |

## Scene detail

Object examples and complete collection and material lists below. Re-run inspect_library.py for the machine-readable per-object ledger including exact origin, bounds, UV layers, modifiers, attributes, material slots, collections, parent, counts, actions and source hashes in work/projects.json.

### Ali

Source `art/ali.py` · SHA-256 of scene `74b3815674a62e0d3e517149e6e8d9860d8fa7b93e4dd99c7992f5bb9218aab7`.

Collections — none

Objects — Gabbiano   /   Lakeshore · Aquila   /   High pass

Materials — Aquila   /   High pass   /   Plumage · Gabbiano   /   Lakeshore   /   Plumage

Libraries — none

### Argine

Source `art/argine.py` · SHA-256 of scene `eda5980d7194d43ea28a88a30f4f02c9183ba6675c3f9c4d6ee060f1e38f402e`.

Collections — none

Objects — Nardo • rushes and hummocks · Scaglia • mica scree · Radice • fallen timber

Materials — Gneiss · Lichen · New shoots · Saxifrage · Wood

Libraries — none

### Cascata

Source `art/cascata.py` · SHA-256 of scene `c48beb2b9459218c309a52d55d9c5ade5b20d3ceb512bbe6c1a52abbfab0ff32`.

Collections — 01    Fractures and fault scarps · 02    Talus • impact apron · 03    Water • trajectories · 04    Moss • recesses

Objects — Lower pier · Lower lip · Upper pier · Upper overhang · Upper throat · Fault -1 00 · Fault -1 01 · Fault -1 02 · Fault -1 03 · Fault -1 04 · Skerry -1 00 · Skerry -1 01 …

Materials — Aerated water · Blackwater · Exposed seam · Foam · Lime moss · Spray and wet stone · Water-worn gneiss

Libraries — none

### Cockpits

Source `art/cockpit.py` · SHA-256 of scene `bee9798be96f4aec31152e127a0d53d47853b91d3011dd6f899f0f9756e6bb9e`.

Collections — Cabin | Corsa 6S · Cabin | Falco R · Cabin | Strale 82 · Corsa 6S · Falco R · Glass | Corsa 6S · Glass | Falco R · Glass | Strale 82 · Gloves | Corsa 6S · Gloves | Falco R · Gloves | Strale 82 · Instruments | Corsa 6S · Instruments | Falco R · Instruments | Strale 82 · Lighting | studio · Officina | Corsa 6S · Officina | Falco R · Officina | Strale 82 · Strale 82 · Wheel | Corsa 6S · Wheel | Falco R · Wheel | Strale 82

Objects — Driver | Corsa 6S · Detail | Corsa 6S · Origin | Cabin | Corsa 6S · Column | shroud, paddles and stalks · Binnacle | returned leather visor and dial barrels · Dash | rolled upper pad · Climate | driver vent and demisters · Stack | dashboard chronograph · Corsa | padded brow, bright return and vent ribbon · Corsa | upholstered stopwatch hood · Centre | climate and navigation stack · Body | safety frame and weatherstrips …

Materials — Corsa 6S | Anodized · Corsa 6S | Auxiliary display · Corsa 6S | Boss · Corsa 6S | Bottle enamel · Corsa 6S | Champagne alloy · Corsa 6S | Chrome · Corsa 6S | Chronograph · Corsa 6S | Dashboard · Corsa 6S | Deep vent · Corsa 6S | Door glass · Corsa 6S | Driver blade · Corsa 6S | Driver wiper · Corsa 6S | Engraving · Corsa 6S | Exterior · Corsa 6S | Fine grained hide · Corsa 6S | Frit · Corsa 6S | Gasket · Corsa 6S | Glove nappa · Corsa 6S | Glove suede · Corsa 6S | Glove welting · Corsa 6S | Grip pad · Corsa 6S | Gusset shadow · Corsa 6S | Headlining · Corsa 6S | Horn pad · Corsa 6S | Instruments · Corsa 6S | Ivory enamel · Corsa 6S | Knurl · Corsa 6S | Lamp reveal · Corsa 6S | Light guide · Corsa 6S | Microfibre · Corsa 6S | Mirror · Corsa 6S | Nappa · Corsa 6S | Obsidian · Corsa 6S | Passenger blade · Corsa 6S | Passenger wiper · Corsa 6S | Piano black · Corsa 6S | Piping · Corsa 6S | Punched grille · Corsa 6S | Rosso enamel · Corsa 6S | Saddle leather · Corsa 6S | Satin alloy · Corsa 6S | Satin lip · Corsa 6S | Sleeve · Corsa 6S | Smoked walnut · Corsa 6S | Soft touch · Corsa 6S | Speaker inlay · Corsa 6S | Turned aluminium · Corsa 6S | Vermilion hand · Corsa 6S | Welting · Corsa 6S | Windscreen · Corsa 6S | Wing glass · Dial enamel | 050505 · Dial enamel | 080806 · Dial enamel | 080909 · Dial enamel | 080B0F · Dial enamel | 090905 · Dial enamel | 0A0C0D · Dial enamel | 101010 · Dial enamel | 101419 · Dial enamel | 101619 · Dial enamel | 10171C · Dial enamel | 110E0C · Dial enamel | 111417 · Dial enamel | 13181B · Dial enamel | 131D1F · Dial enamel | 161511 · Dial enamel | 161513 · Dial enamel | 25231F · Dial enamel | 27241F · Dial enamel | 292F34 · Dial enamel | 31393C · Dial enamel | 343B3C · Dial enamel | 343C42 · Dial enamel | 3A3229 · Dial enamel | 454E52 · Dial enamel | 4C4030 · Dial enamel | 53606C · Dial enamel | 5F5647 · Dial enamel | 645744 · Dial enamel | 6A211B · Dial enamel | 76D4AD · Dial enamel | 843822 · Dial enamel | 868E97 · Dial enamel | 889197 · Dial enamel | 91422C · Dial enamel | 9CA8B0 · Dial enamel | 9FA8AF · Dial enamel | A2B3B0 · Dial enamel | A56443 · Dial enamel | AF291D · Dial enamel | AFB7BA · Dial enamel | AFBCC1 · Dial enamel | BBB099 · Dial enamel | BD5833 · Dial enamel | BEC4C8 · Dial enamel | C1CBD2 · Dial enamel | C4A36F · Dial enamel | C4CACE · Dial enamel | C7BDA3 · Dial enamel | C8D1D2 · Dial enamel | CAD2D4 · Dial enamel | CED4D6 · Dial enamel | D0D5D4 · Dial enamel | D1D5D5 · Dial enamel | D52917 · Dial enamel | DAE1E2 · Dial enamel | DBE1E3 · Dial enamel | E08E62 · Dial enamel | E0E5E6 · Dial enamel | EAD8B2 · Dial enamel | EDECE7 · Dial enamel | EDECE8 · Dial enamel | EDF1EE · Dial enamel | F14829 · Dial enamel | F1E4C9 · Dial enamel | F1F5F8 · Dial enamel | F1F6F7 · Dial enamel | F23A1C · Dial enamel | F4E3C9 · Dial enamel | F55438 · Dial enamel | F5C995 · Dial enamel | F6F1E9 · Dial enamel | F8EACA · Dial enamel | F94A27 · Dial enamel | F9D1AC · Dial enamel | FBF8EF · Dial enamel | FCF9F2 · Dial enamel | FF4328 · Dial enamel | FF442B · Dial enamel | FF6145 · Dial enamel | FF623F · Dial enamel | FF6240 · Dial enamel | FF6342 · Dial enamel | FF8B67 · Dial enamel | FFA13F · Dial enamel | FFB04B · Dial enamel | FFD691 · Dial enamel | FFD69A · Dial enamel | FFE19D · Dial enamel | FFF9E8 · Falco R | Anodized · Falco R | Anti-lock lens · Falco R | Auxiliary display · Falco R | Boss · Falco R | Bottle enamel · Falco R | Brake lens · Falco R | Brushed microfibre · Falco R | Dashboard · Falco R | Deep vent · Falco R | Door glass · Falco R | Driver blade · Falco R | Driver wiper · Falco R | Engraving · Falco R | Exterior · Falco R | Fine grained hide · Falco R | Frit · Falco R | Gasket · Falco R | Glove nappa · Falco R | Glove suede · Falco R | Glove welting · Falco R | Grip pad · Falco R | Gusset shadow · Falco R | Headlining · Falco R | Horn pad · Falco R | Instruments · Falco R | Ivory enamel · Falco R | Knurl · Falco R | Lamp reveal · Falco R | Light guide · Falco R | Microfibre · Falco R | Mirror · Falco R | Nappa · Falco R | Obsidian · Falco R | Passenger blade · Falco R | Passenger wiper · Falco R | Piping · Falco R | Punched grille · Falco R | Rosso enamel · Falco R | Satin alloy · Falco R | Satin lip · Falco R | Shift guide · Falco R | Sleeve · Falco R | Soft touch · Falco R | Traction lens · Falco R | Turned aluminium · Falco R | Twill · Falco R | Welting · Falco R | Wet lens · Falco R | Windscreen · Falco R | Wing glass · Strale 82 | Anodized · Strale 82 | Anti-lock lens · Strale 82 | Auxiliary display · Strale 82 | Boss · Strale 82 | Bottle enamel · Strale 82 | Brake lens · Strale 82 | Chamfer · Strale 82 | Champagne alloy · Strale 82 | Chrome · Strale 82 | Cuoio · Strale 82 | Dashboard · Strale 82 | Deep vent · Strale 82 | Door glass · Strale 82 | Driver blade · Strale 82 | Driver wiper · Strale 82 | Engraving · Strale 82 | Exterior · Strale 82 | Fine grained hide · Strale 82 | Frit · Strale 82 | Gasket · Strale 82 | Glazed wheel hide · Strale 82 | Glove nappa · Strale 82 | Glove suede · Strale 82 | Glove welting · Strale 82 | Grip pad · Strale 82 | Gusset shadow · Strale 82 | Headlining · Strale 82 | Instruments · Strale 82 | Ivory enamel · Strale 82 | Knurl · Strale 82 | Lamp reveal · Strale 82 | Lateral load · Strale 82 | Light guide · Strale 82 | Microfibre · Strale 82 | Mirror · Strale 82 | Nappa · Strale 82 | Obsidian · Strale 82 | Passenger blade · Strale 82 | Passenger wiper · Strale 82 | Piping · Strale 82 | Power delivery · Strale 82 | Punched grille · Strale 82 | Rosso enamel · Strale 82 | Satin alloy · Strale 82 | Satin lip · Strale 82 | Sleeve · Strale 82 | Smoked walnut · Strale 82 | Soft touch · Strale 82 | Stainless · Strale 82 | Traction lens · Strale 82 | Turned aluminium · Strale 82 | Walnut · Strale 82 | Welting · Strale 82 | Wet lens · Strale 82 | Windscreen · Strale 82 | Wing glass

Libraries — none

### Cronometro

Source `art/cronometro.py` · SHA-256 of scene `634f93f4e5bc52dd608aa4cc7e03ae057f3c3ec09b58a844f6120f32b62d05e6`.

Collections — 01 — Intertempi · 02 — Punta Stella

Objects — Cell / Left · Feather / Left · Cell / Right · Feather / Right · Intertempo / sector repeater · Gantry / West extension · Finish / West cell · Gantry / East extension · Finish / East cell · Spigot truss / braces and wiring · Enamel / Arrivo · LED / timekeeper

Materials — none

Libraries — none

### Falesia

Source `art/falesia.py` · SHA-256 of scene `a6eb72ec0c673628731160a3e36f00a2fb55aa7711d69b2713448fe944be2297`.

Collections — none

Objects — Naso · Gola · Corno · Muro · Ciottolo · Macigno

Materials — none

Libraries — none

### Forte

Source `art/forte.py` · SHA-256 of scene `c418ba678e5d9686bc5799181967ed0509befca2acca8bf1606e365bd55133b8`.

Collections — 01 • Promontorio · 02 • Muraglia · 03 • Corte maggiore · 04 • Torre maestra · 05 • Santa Chiara · 06 • Scalo vecchio

Objects — Sunlight · Glacial limestone · Scree and broken shelves · Stone pines · Curtain and firing step · Upper enceinte · Torre dello Scoglio · Bastione di ponente · Torre delle Ronde · Porta dei Pescatori · Bugnato and narrow lights · Orologio …

Materials — Airone · Airone • warm · Bedded schist · Bifora · Bifora • warm · Blue enamel · Coppi · Cypress · Ferrata · Ferrata • warm · Fieldstone · Fired brick · Forged metal · Gilt bronze · Hewn limestone · Hour hand · Minute hand · Oak boards · Oak boards • boat · Ochre plaster · Opal lantern · Paint · Paint • boat · Persiana · Persiana • warm · Portone · Trailing vine · Umbrella pine · Verdigris

Libraries — none

### Funivia

Source `art/funivia.py` · SHA-256 of scene `d1e5db3152c71adf77cc28801745c08af272d4e294d2e2996aa18925b7d2283f`.

Collections — 01 • Supports · 02 • Haul rope · 03 • Rifugio · 04 • Imbarcadero · 05 • In service · 06 • Distance models

Objects — Alpine sun · P1 • galvanised mast · P2 • galvanised mast · P3 • tapering open trestle · P1 • crosshead and sheaves · P2 • crosshead and sheaves · P3 • crosshead and sheaves · Haul rope • endless loop · Rifugio • Foundations · Rifugio • Drive house · Rifugio • Roof and fascia · Imbarcadero • Foundations …

Materials — Alpine red · Azzurro · Bearing plate · Brushed aluminium · Cast concrete · Cast concrete 113 · Cast concrete 85 · Corn snow · Drive wheel · Fascia · Galvanised · Giallo · Larch · Larch 111 · Larch 69 · Larch 79 · Obstruction light · Ochre · Phosphated steel · Polished edge · Roller tread · Safety red · Signal orange · Signal white · Smoked laminated glass · Station glass · Station masonry · Track rope · Warm opal · Warm white enamel

Libraries — none

### Ivy

Source `art/ivy.py` · SHA-256 of scene `d2ab412ed81db6f1819330402343f73d7562a8b92a8c8a293b597e7bdf84f726`.

Collections — 05 • Naso · 06 • Gola · 07 • Corno · 08 • Muro

Objects — Passo • Naso · Naso / 01 west · Naso / 02 spur · Naso / 03 nose · Naso / 04 west · Naso / 05 east · Naso / 06 rim · Naso / 07 west · Naso / 08 spur · Naso / 09 nose · Naso / 10 rim · Naso / 11 lip …

Materials — Edera · Festuca · Passo • guide · Petiole · Pollen · Saxifraga · Sedum

Libraries — none

### Lago

Source `art/lago.py` · SHA-256 of scene `d9a22b1a3af68ee7d77eb8f59ce1718eeba4739e610613bdba9fcbb21c661ecd`.

Collections — 01   Spiagge e crinali · 02   Paesi e porti · 03   Barche · 04   Isole

Objects — Sponda -09 · Sponda -08 · Sponda -07 · Sponda -06 · Sponda -05 · Sponda -04 · Sponda -03 · Sponda -02 · Sponda -01 · Sponda 000 · Sponda 001 · Sponda 002 …

Materials — Ashlar · Canvas · Coppi · Cypress · Lake forest · Lantern · Painted wood · Plaster · Slate · Vermilion

Libraries — none

### Lampglass

Source `art/lampglass.py` · SHA-256 of scene `28bdfcbfd1b003cddd7a305ec591d09caf8a070d48e811086cacfe13261c91cd`.

Collections — Corsa 6S · Falco R · Strale 82

Objects — Corsa · ellipsoid · Corsa · ellipsoid.001 · Corsa 6S · optical bridge · Falco · swept bi-LED · Falco · swept bi-LED.001 · Falco R · optical bridge · Strale · sealed cassette · Strale · sealed cassette.001 · Strale · roundel · Strale · roundel.001 · Strale · roundel.002 · Strale · roundel.003

Materials — EPDM · double lip · PC · optical hardcoat · PC · polished return

Libraries — none

### Osservatorio

Source `art/osservatorio.py` · SHA-256 of scene `1e3916dcfb70a21da68658d33ed6dfb96d93236a9a84d8d6998db3985c20112d`.

Collections — 01   /   Belvedere · 02   /   Osservatorio · 03   /   Cupola · 04   /   Telescopio · 05   /   Motori

Objects — Azimuth bearing · Optical axis • altitude · West shutter · East shutter · Belvedere • retaining arches and apron · Sfera armillare • meridians · Tamburo • Pietra e intonaco · Ballatoio • railings and maintenance ladder · Portale • bronze compass and fanlight · Laboratorio • shuttered east wing · Anemometro • meteorology mast · Officina • maintenance hatch …

Materials — Aquile • Arch recess · Aquile • Blue optical coating · Aquile • Brass · Aquile • Ironwork · Aquile • Lantern · Aquile • Limewash · Aquile • Local granite · Aquile • Stained timber · Aquile • Terracotta · Aquile • Verdigris · Aquile • Window glass · Aquile • Zinc

Libraries — none

### Passo

Source `art/wayside.py` · SHA-256 of scene `3c0755c5f62ceca443d6b40bc37ae3a6b572cb01d791fb50916547f3b9b62633`.

Collections — none

Objects — Farnia · Maple · Birch · Abete · Cipresso · Schist 1 · Schist 2 · Schist 3 · Schist 4 · Schist 5 · Schist 6

Materials — Birch · Gneiss · Larch bark · Leaf crowns

Libraries — none

### Pietra

Source `art/pietra.py` · SHA-256 of scene `41bcf6c69e72931ad36f83939749188738ac9fc1e541ad208def91ad51650fa0`.

Collections — none

Objects — Costa • exposed layers · Sasso • frost fracture · Scheggia • talus · Tròta • water worn

Materials — Gneiss

Libraries — none

### Porto

Source `art/porto.py` · SHA-256 of scene `916f01aa04c444dda450cd68d3db46ab741812843962249578ee393861eed8d5`.

Collections — 01   /   Cantieri · 02   /   Flotta · 03   /   Ormeggi

Objects — Banchina • cut-stone quay · Passerella • timber bridge · Cantiere • double vaulted slips · Dogana • shutters and striped loggia · Pontili • oak floats and gangways · Attrezzature • derrick, signal pole and market · Oliva · Arancio · Lucciola · Lario · Vaporetto · Remi …

Materials — San Luca • hand-painted surfaces

Libraries — none

### Promontorio

Source `art/promontorio.py` · SHA-256 of scene `ce033a51f0af6c6a712ae064035c546f01e43f4ecba3955a2fc1576aff8bdf8e`.

Collections — 01    Cenge e valloni · 02    San Lupo · approdi · 03    San Lupo · borgo · 04    Castello del Passero · 05    Ville e vigne · 06    Boschi e filari · 07    Gli scogli

Objects — 1.01   Punta delle Torri · 1.02   Fratture di calcarenite · 1.03   Le ghiaie · 2.01   Imbarcadero e lungolago · 2.02   Scalinata dei limoni · 3.01   Chiesa di San Lupo · 3.02   Campanile e lanterna · 3.03   Case e logge · 3.04   Giardini ed orti · 4.01   Cortine e bastioni · 4.02   Mastio del Passero · 5.01   Viadotto di Levante …

Materials — Boscaglia · Calcarenite · Cipressi · Coppi · Depositi e marne · Intonaco · Laterizio · Noce · Ottone · Tela

Libraries — none

### Rami

Source `art/rami.py` · SHA-256 of scene `9efe996e29a00512026b8c94b06b5560db6c287470921f72818287633262798a`.

Collections — none

Objects — 01     Acero • lower bough · 02     Abete • drooping branchlet

Materials — Shade • chlorophyll · Silver fir · Stem • lignin · Sun • cellular green

Libraries — none

### Segnali

Source `art/segni.py` · SHA-256 of scene `e8beb5e92d75f28a8587ebbbea5305a905322da06f5d0e1e2d4a0cd438491049`.

Collections — Lamina / chevron · Lamina / direction · Lamina / distance · Lamina / speed · Lamina / tunnel · Lamina / warning · Sostegno / foot · Sostegno / single galvanized post

Objects — Foil / sealed face · Alloy / rolled perimeter · Alloy / backpan · Clamp / folded rail · Clamp / saddle · Clamp / tie plate · Clamp / shank · Clamp / hex nut · Clamp / shank.001 · Clamp / hex nut.001 · Clamp / folded rail.001 · Clamp / saddle.001 …

Materials — 00 · Retroreflective foil · 01 · Folded zinc alloy · 02 · Silver hem · 03 · Back stamp · 04 · Clamps · 05 · Fastener caps · 06 · Gasket

Libraries — none

### Sottobosco

Source `art/sottobosco.py` · SHA-256 of scene `fea553ef5947b880afcbdccb1d678707ce36b38ae1584fad84bb7e7524a95c49`.

Collections — none

Objects — 01     Felce · sword fern · 02     Rovo · bramble · 02     Rovo · toothed leaflets · 03     Epilobio · willowherb

Materials — Anther · pollen · Bark · thorn · Blade · willowherb · Leaf · bramble · Petal · raceme · Pinna · chlorophyll · Stipe · rachis

Libraries — none

### Stella

Source `art/stella.py` · SHA-256 of scene `23aaa94e8069b02f0bc760a1e044f4bf3898f9b9d049c6f5df0e41f1b2e9e231`.

Collections — 01   /   Belvedere di Punta Stella · 02   /   Cypress and oleander · 03   /   Rotating Fresnel · 04   /   Approach silhouette · 05   /   Site survey

Objects — Faro   /   daymarks and lantern · Casa   /   keeper cottage · Bastione   /   stone terraces · Scala   /   arcade · Lungolago   /   promenade · Arredo   /   lamps and enamel · Giardini   /   evergreen crowns · Giardini   /   feathered foliage · Faro   /   daymarks and lantern.001 · Casa   /   keeper cottage.001 · Bastione   /   stone terraces.001 · Scala   /   arcade.001 …

Materials — Punta Stella / cypress and oleander · Punta Stella / marble, lime plaster and metal

Libraries — none

### Stradali

Source `art/stradali.py` · SHA-256 of scene `9072672d706e6613ed5ef4e024f68a24f22cefcab8d205f4f3db7151d8f726b9`.

Collections — 01  Delineatore • 142 mm moulding · 02  Catadiottro • asymmetric rail clamp · 03  Capocorda • fluted returning steel · 04  IPE • terminal stanchion · 05  Larice • end ferrule · 06  Caditoia • drainage ironwork · 07  Borchia • inset glass bead

Objects — Cast socket · Hollow marker • 4 mm wall · Rubber foot · Embossed shoulder · Driver side • seal · Driver side • honeycomb · Back plate • seal · Back plate • honeycomb · Black rivet · Black rivet.001 · Mould relief · Mould relief.001 …

Materials — Delineator • charcoal · Delineator • ivory · Gasket • bituminous · HDG • polished · Iron • bevels · Iron • casting · Iron • slot · Lens • ivory · Lens • ruby · Road • anti-skid · Sleeve • oxidised · Spline • rubber · Steel • back pressing · Steel • deep channel · Steel • rolled lip · Steel • top face · Timber • end grain

Libraries — none

### Tunnels

Source `art/tunnels.py` · SHA-256 of scene `8c5c77a6fa82aa25e42ce3adfb92f40418583246bd60900fb837607f74318763`.

Collections — 01 • Riva Bianca — 176 m · 02 • Bosco dei Faggi — 160 m · 03 • Vallombrosa — 240 m · 04 • San Luca — 160 m · 05 • Valgrande — 216 m · 06 • Rocca Alta — 144 m · 07 • Passo delle Aquile — 408 m · 08 • Col di Ferro — 104 m · 09 • Punta del Faro — 200 m · 10 • Stella Maris — 192 m

Objects — 01 • Vault • surveyed intrados · 01 • Service walks • curbstones and drains · 01 • Wall courses • ceramic route bands · 01 • Arch ribs • waterstops · 01 • Electrical trays • suspended opal fittings · 01 • Service conduits • directional delineators · 01 • Ventilation • axial fan pairs · 01 • Emergency recesses • doors, cabinets and signs · 01 • Inspection panels • conduits and curve markers · 01 • Rock cut • overburden and scree · 01 • Entrance • face, returns and abutments · 01 • Entrance • voussoirs, keys and pilasters …

Materials — 112 · Amber marker · Axial fan grille · Banks • Bosco dei Faggi · Banks • Col di Ferro · Banks • Passo delle Aquile · Banks • Punta del Faro · Banks • Riva Bianca · Banks • Rocca Alta · Banks • San Luca · Banks • Stella Maris · Banks • Valgrande · Banks • Vallombrosa · Basalt · Basalt glaze · Board-marked concrete · Brushed aluminium · Burnished brass · Cable jacket · Champagne glaze · Cobalto · Drain channels · Emergency green · Exit glass · Fired clay · Fitted sandstone · Forged anchors · Fractured escarpment · Fresh rock · Galleria Bosco dei Faggi · Galleria Bosco dei Faggi • route colour · Galleria Col di Ferro · Galleria Col di Ferro • route colour · Galleria Passo delle Aquile · Galleria Passo delle Aquile • route colour · Galleria Punta del Faro · Galleria Punta del Faro • route colour · Galleria Riva Bianca · Galleria Riva Bianca • route colour · Galleria Rocca Alta · Galleria Rocca Alta • route colour · Galleria San Luca · Galleria San Luca • route colour · Galleria Stella Maris · Galleria Stella Maris • route colour · Galleria Valgrande · Galleria Valgrande • route colour · Galleria Vallombrosa · Galleria Vallombrosa • route colour · Galvanized sheet · Glacier glaze · Golden tuff · Hazard enamel · Istrian stone · Ivory enamel · Ivory porcelain · Lime mortar · Lime render · Neoprene · Oxidized bronze · Pearl silver · Pietra serena · Porphyry slabs · Quartz concrete · Raw umber stucco · Red reflector · Reflective crystal · Refractory brick · Retaining cut · Rosso ferro · Safety orange · Salt-washed lime · Sera • glazed seal · Service flags · Shale and lichens · Signal vermilion · Smoke-darkened brick · Soot-stained lining · SOS · Split granite · Stainless · Storm grates · Terminal LED · Traffic yellow · Uscita · Utility light · Vault concrete · Vent louvres

Libraries — none

### Verona

Source `art/coachwork.py` · SHA-256 of scene `14d215cd48f8041aad3deade1f355c7e9a2d96d1094b2ba56ed5ab7a1450c928`.

Collections — Corsa 6S  /  01 Coachwork · Corsa 6S  /  02 Canopy and glazing · Corsa 6S  /  03 Doors, mirrors and sills · Corsa 6S  /  04 Nose and splitter · Corsa 6S  /  05 Headlights · Corsa 6S  /  06 Tail lights and script · Corsa 6S  /  07 Plate and camera · Corsa 6S  /  08 Deck and aero · Corsa 6S  /  09 Diffuser and exhaust · Corsa 6S  /  Body · Corsa 6S  /  Front L · Corsa 6S  /  Front R · Corsa 6S  /  Rear L · Corsa 6S  /  Rear R · Falco R  /  01 Coachwork · Falco R  /  02 Canopy and glazing · Falco R  /  03 Doors, mirrors and sills · Falco R  /  04 Nose and splitter · Falco R  /  05 Headlights · Falco R  /  06 Tail lights and script · Falco R  /  07 Plate and camera · Falco R  /  08 Deck and aero · Falco R  /  09 Diffuser and exhaust · Falco R  /  10 V10 and braces · Falco R  /  Body · Falco R  /  Front L · Falco R  /  Front R · Falco R  /  Rear L · Falco R  /  Rear R · Strale 82  /  01 Coachwork · Strale 82  /  02 Canopy and glazing · Strale 82  /  03 Doors, mirrors and sills · Strale 82  /  04 Nose and splitter · Strale 82  /  05 Headlights · Strale 82  /  06 Tail lights and script · Strale 82  /  07 Plate and camera · Strale 82  /  08 Deck and aero · Strale 82  /  09 Diffuser and exhaust · Strale 82  /  Body · Strale 82  /  Front L · Strale 82  /  Front R · Strale 82  /  Rear L · Strale 82  /  Rear R · Verona Corsa 6S · Verona Falco R · Verona Strale 82

Objects — Verona Corsa 6S · Corsa 6S  /  Sprung body · 00 · Coachwork  /  continuous skin · 01 · Arch  /  folded flange · 01 · Arch  /  liner · 01 · Arch  /  rear wall · 01 · Arch  /  folded flange.001 · 01 · Arch  /  liner.001 · 01 · Arch  /  rear wall.001 · 01 · Undertray  /  impact pan · 10 · Canopy  /  crown, gutter and pillars · 11 · Laminated rear screen …

Materials — 00 · Lagoon green · Strale 82 · 00 · Meteor grey · Corsa 6S · 00 · Vermilion · Falco R · 01 · Smoked crystal · 02 · Satin black · 03 · Ceramic · 04 · Billet · 05 · Chrome · 06 · Rubber · 07 · Red lens · 08 · Stop lamp · 09 · Tail lamp · 10 · Running lamp · 11 · Registration enamel · 12 · Cobalt · 13 · Amber · 14 · Carbon weave · 15 · Forged graphite · 16 · Callipers · 17 · Silencer · 18 · Accent

Libraries — none

### Viaducts

Source `art/bridges.py` · SHA-256 of scene `56c559b5f10f5da88e54ff7cf5cf58f54337da56442fda63dc455f970df1107f`.

Collections — 01 • Ponte dell'Alba — 320 m · 02 • Viadotto delle Fonti — 232 m · 03 • Ponte del Bosco — 184 m · 04 • Ponte San Luca — 376 m · 05 • Ponte del Vento — 272 m · 06 • Viadotto della Rocca — 352 m · 07 • Viadotto delle Aquile — 312 m · 08 • Ponte di Ferro — 216 m · 09 • Ponte dei Gabbiani — 376 m · 10 • Ponte della Torre — 184 m · 11 • Ponte della Stella — 200 m

Objects — 01 • Deck and sidewalks · 01 • River foundations · 01 • 1 / Caisson and hammerhead · 01 • 1 / Inclined concrete portal · 01 • 2 / Caisson and hammerhead · 01 • 2 / Inclined concrete portal · 01 • 3 / Caisson and hammerhead · 01 • 3 / Inclined concrete portal · 01 • Aerial inspection lamps · 01 • Enamel route plaque · 01 • Road alignment reference · 02 • Deck and sidewalks …

Materials — Aged copper · Aged copper • cap · Ashlar • slate · Ashlar • warm granite · Aviation • vermilion · Bianco • pearl fairing · Bosco • painted box section · Bosco • rail trim · Brushed zinc · Campanile • roman dial · Cast iron · Eight-pointed star · Galvanized cable · Gunmetal · Inspection hatch · Istrian stone · Laguna • painted box section · Lamp • amber · Lamp • white · MDCCCLII · Mica granite · Oiled bronze · Persiane • venetian shutter · Pietra serena · Ponte dei Gabbiani · Ponte del Bosco · Ponte del Vento · Ponte dell'Alba · Ponte della Stella · Ponte della Torre · Ponte di Ferro · Ponte San Luca · Powder coat · Primer · Reflector · Rosso • flashing · Rosso • plate girders · Sera • white enamel · Stainless stay · Terracotta · Understructure · Viadotto della Rocca · Viadotto delle Aquile · Viadotto delle Fonti · Walnut · Waxed walnut · Weathered concrete

Libraries — none

### Viaggio

Source `art/viaggio.py` · SHA-256 of scene `978f22bc7c321308b3e6bf6c383b462bffa56589a4c891c1beeb6ca17150e66e`.

Collections — Borgo Furgone  /  Body · Borgo Furgone  /  Front left · Borgo Furgone  /  Front right · Borgo Furgone  /  Rear left · Borgo Furgone  /  Rear right · Livia Turismo  /  Body · Livia Turismo  /  Front left · Livia Turismo  /  Front right · Livia Turismo  /  Rear left · Livia Turismo  /  Rear right · Rocca Q4  /  Body · Rocca Q4  /  Front left · Rocca Q4  /  Front right · Rocca Q4  /  Rear left · Rocca Q4  /  Rear right · Viaggio Borgo Furgone · Viaggio Livia Turismo · Viaggio Rocca Q4

Objects — Viaggio Livia Turismo · 01 · Monocoque · 11 · Left closures · 12 · Left mirror · 41 · Rear registration · 11 · Right closures · 12 · Right mirror · 42 · Front registration · 20 · Livia air intakes · 21 · Livia projector and day blades · 30 · Livia liftgate and matrix lights · 31 · Livia valance …

Materials — 00 · Borgo Furgone · 00 · Livia Turismo · 00 · Rocca Q4 · 01 · Privacy glass · 02 · Black lacquer · 03 · Shadow · 04 · Satin aluminium · 05 · Brightwork · 06 · Vulcanite · 07 · Ruby lens · 08 · Brake filament · 09 · Tail filament · 10 · Lamp · 11 · Registration · 12 · Country band · 13 · Amber · 15 · Gunmetal · 16 · Caliper · 17 · Brushed steel · 18 · Graphite moulding

Libraries — none

### Villages

Source `art/villages.py` · SHA-256 of scene `c9433eb83cf104c7b936f8fa55e691c962ce29cee02dffde65605ebdd7668c99`.

Collections — 01  /  Architecture · 02  /  Street furniture · 03  /  Distance models · 04  /  Studio • Blender only

Objects — Luna · Fiori · Albergo · Stella · Belvedere · Cicli · Sole · Gelato · Pane · Castello · Rocca · Libri …

Materials — Lago di Sera / stucco, stone, tile and wood · Studio • grey limestone

Libraries — none
