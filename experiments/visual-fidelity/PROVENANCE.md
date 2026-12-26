# Valdora source ledger

The reference is [Strada at 49c6e860c5370dbeac152e8b1a59f57cb88c219a](https://github.com/Leonxlnx/Strada/tree/49c6e860c5370dbeac152e8b1a59f57cb88c219a). Its README licence section covers the original code, art, procedural generators and Blender scenes under MIT. Copyright (c) 2026 Leonxlnx and Strada contributors. Retain the [full copyright and permission notices](kit/public/THIRD_PARTY_NOTICES.txt) in distributions. These also ship at /THIRD_PARTY_NOTICES.txt. [Phase 5's separate ledger](../human-dimension/UPSTREAM_PROVENANCE.md) remains in force for its contributions.

## File-level provenance

[ledger.json](ledger.json) enumerates every selected upstream source module, runtime model and map by exact filename, SHA-256, target path under kit/ and byte count. For JS the input is LF-normalized, the checked copy also strips trailing whitespace. The textOnly flag identifies JS matches modulo whitespace. Asset hashes are over bytes. The generated chart comes from Dimension Racer, with the exception of the local bridge survey extraction described below.

- prepare.mjs follows static imports from renderer, warmup and driving-resolution after substitution of the integration boundaries. pipeline.mjs selects the world-rendering stages of Renderer. It omits the application, vehicles, crash simulation, race, opponent, traffic and unrelated scenery controllers. The Porsche and Three renderer are supplied by the existing prototype.
- patch.mjs replaces the source path table with an immutable graph sample table, sets local mountain region spans and settlement sites, changes sign slots and destinations, moves the creek and observatory, seeds placement, fits civil assets, qualifies worker responses, removes damage warmup and maps the climate and dusk distance ranges to this shorter drive. One-metre asphalt rows match the existing Jolt ribbon. The terrain profile is used to resample the distant Crinale grid over the new bends.
- surface.js, surface-images.js, nature and its material/LOD modules, sun-cache.js, optics.js, reconstruct.js, air.js, reflection-band.js, road-bands.js and the other unchanged files are tracked individually in the ledger. The original LightRig drives the atmosphere, lighting, weather and the Porsche lighting adapter. Opaque car shaders write the original .04 motion tag and sample the moving paint probe. The glTF and driving logic remain unchanged.
- The 19 selected surface inputs are byte-identical to the source. This includes packed PNGs, original WebP atlases, bosco.bin and onda.bin. The preserved atlas files can contain original geographic lettering. The road uses local screen printing, village lettering slots are remapped, bridge and tunnel name panels sample a local Valdora plate. No external logo packs or marketing files are used. The fort and Stella atlases belong to omitted landmarks.
- The reference comparison uses the original app in a separate ignored build, Three 0.180.0 and qrcode-generator 2.0.4 for that process only. The original README points to THREE-LICENSE.txt and QR-LICENSE.txt. No QR code library, reference car models, fleet data, music, plates directory, owner images, gallery or production app bundle is shipped. The environment-only captures were taken locally with the reference player hidden and traffic update disabled.
- The playable entry uses the pinned Phase 5 and Phase 4 host sources, the existing 0.187.0 Three installation, Jolt, and the existing Porsche with its separate CC BY 4.0 credit and additional reconstruction rights caveat. Resolve those additional rights before public vehicle distribution. The upstream MIT terms do not supersede them.

## Authored asset mapping

The [inventory](../human-dimension/ASSET-INVENTORY.md) identifies per-project hashes, scene contents, scripts and dependencies. The Blender scenes are the editable masters. These copies use their existing specialised browser payloads with the corresponding JS parsers and shaders. The packed runtime formats preserve channels and indices that were lost in some Phase 5 glTF translations. They are not GLBs. Run inventory.mjs to repeat the read-only source inspection.

| Original art and generator | Payload under kit/public/models | Adaptation |
|---|---|---|
| Passo.blend, wayside.py and botany.py | pass.bin | Original habitat meshes, crown atlas and view passes |
| Rami.blend, rami.py | rami.bin | Attached branch detail |
| Falesia.blend, falesia.py | falesia.bin | Geological shapes, per-instance stone view |
| Pietra.blend, pietra.py | pietra.bin | Loose stone |
| Argine.blend, argine.py | argine.bin | Ground clusters and bank scatter |
| Ivy.blend, ivy.py | ivy.bin | Growth attached to rock placements |
| Sottobosco.blend, sottobosco.py | sottobosco.bin | Understory and culled foliage |
| Lago.blend, lago.py and Promontorio.blend, promontorio.py | lago.bin, promontorio.bin | Basin sectors and distant shore through the water pass |
| Cascata.blend, cascata.py | cascata.bin | Waterfall tied to the first uphill creek |
| Villages.blend, villages.py | villages.bin | Original town kit in two local settlement windows |
| Osservatorio.blend, osservatorio.py | osservatorio.bin | Summit site, shader-driven dome and shutter |
| Viaducts.blend, bridges.py | bridges.bin | Extract the 2,896–3,128 m crossing, keep LOD blocks, fit the deck to 520–760 m. kit/env/bridge-frames.js samples the corresponding pinned survey plus apron at build time for inverse projection by fit.mjs |
| Tunnels.blend, tunnels.py | tunnels.bin | Extract the first bore, rescale its longitudinal coordinates from 176 to 170 m and decode against the local graph |
| Segnali.blend, segni.py and Stradali.blend, stradali.py | sign-kits.js, road-hardware.js and related source modules under kit/env | Source-native signage and roadside cross-sections, local labels |

The remaining scenes were inspected but do not supply this route. Ali, Funivia, Forte, Porto and Stella are reserved for wildlife, lift, fortress, port and coastal sites. Cockpits, Lampglass, Verona and Viaggio are out of scope for the retained Porsche. Cronometro is race timing hardware. Each is listed in the inventory. No upstream .blend is edited, and upstream generation scripts are inspected as text only.
