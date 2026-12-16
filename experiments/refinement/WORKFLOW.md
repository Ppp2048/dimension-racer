# Refinement tools

> Historical R2 and pilot notes. Read the [current clone and replay instructions](../../docs/ENVIRONMENT_REFINEMENT_HANDOFF.md) before running any generator. Original paths refer to the authoring machine. Binary links target sanitized copies.

Work from experiments/refinement in PowerShell with Blender 5.2.5, Node 24 and the repository's local Vite, Three.js and Playwright. npm ci here installs only the experiment tools. Run the repository's Vite server in a separate terminal with `npm run dev -- --host 127.0.0.1 --port 5192 --strictPort`. Keep the repository folder structure intact. Every preview is separate from production.

## Sources and reconstruction

The immutable source list is in source-hashes.json. Run `node freeze.mjs` for an integrity check or to create missing working inputs. Run `node bounds.mjs` for approximate source object extents in X, Y and Z. Those extents ignore rotations and scale. Use geometry in Blender for exact placement. Source.blend and Before.glb are independent byte copies. Refined.blend contains the additions in R2 • Atmosphere & craft. Save hand edits separately before rebuilding. Regeneration replaces the derived v2 files.

Open Painter material work is reproducible offline from the packed Monsoon.blend, or keep WetGranite.blend and its exported maps. Only for repeating the authenticated consultation, run Blender with user preferences and assistant_check.py then material.py. This uses the connected account, requires context sharing and may consume quota. The visible viewport requirement blocks Plan in background Blender, so the stored advice came through Explain with layer metadata. No simulated approval or draft commit. The authoring tile is one flat surface and its six bake types cannot represent crevices across the entire world. The pilot had missing cached image buffers after relocation. tile.py regenerates output buffers from the editable stack, applies the two reviewed opacities and packs the outputs. Run with `& E:/Blender/blender.exe -b --disable-autoexec --python-exit-code 1 -P tile.py` then `node living-wilds/v2/paving.mjs`. The original Open Painter stack creation is in living-wilds/painter.py.

Run one dimension at a time. Replace the example key and preset names as listed in the report.

```powershell
$id = 'living-wilds'
& E:/Blender/blender.exe -b --factory-startup --disable-autoexec -t 4 --python-exit-code 1 -P build.py -- $id
node pack.mjs $id
node stage.mjs $id
node proxy.mjs $id
node "$id/v2/check.mjs"
node measure.mjs $id Fork Sanctuary Roots Falls
node gpu-test.mjs $id
```

build.py loads Source.blend, runs the dimension art.py and compares hashes of every original mesh's vertex coordinates, loop indices, polygon offsets and world matrix at frame one. It exports Exchange.glb with 24-bit Meshopt filtering. pack.mjs transcodes appropriately tagged colour and data maps to mipmapped Basis UASTC in Web.glb. cache holds derived KTX2 files. stage.mjs adapts the original camera UI and clearance script, leaving originals intact. The Node checker omits image references in memory. Chrome loads actual textures and animation channels. review/inventory.json contains exact glTF materials, images and clip targets. Blender Agent Studio's inspector is for Refined.blend and Exchange.glb. Its GLB importer is independent of Three.js.

proxy.mjs uses glTF Transform and weld on separate strips generated from the route samples. Proxy.glb contains no decoration, with named spans and socket metadata where available. It is an input for future collision work only. Junction interiors, transitions, boundaries and guardrails still need dedicated colliders. The older two networks have sampled strips, narrowed to the tested corridor, with discontinuities skipped. Never use the high-detail scene as a collision mesh.

## Preview controls

Open a v2 folder through Vite. Pick a camera along the bottom, drag to orbit and scroll to zoom. Append ?asset=Before or ?asset=Exchange to compare. Web uses the compressed version. The styled viewer uses WebGL2 with the local Three.js GLTFLoader, KTX2Loader and MeshoptDecoder. gpu.html#living-wilds uses WebGPURenderer with automatic fallback for a plain GLB inspection. Replace the hash with the desired folder name. This second viewer deliberately omits custom GLSL, sky, fog banks and material-specific effects from the styled previews.

## Materials

Powered by Poly Haven. [CC0 terms](https://polyhaven.com/license). Source URLs, resolutions and file hashes are stored with downloads in scans and living-wilds/textures. candidates.mjs uses Blender Agent Studio 0.6.4's Poly Haven module. candidates.json records HDRI, PBR and model searches. The model results included fern_02 and boulder_01. Procedural elements were used to preserve native scale and control geometry. No model downloads are required. scans.mjs requires empty destinations and network access. The installed copies suffice for rebuilding.

## Test presets and verification

| Folder | Arguments to measure.mjs after the folder name |
|---|---|
| living-wilds | Fork Sanctuary Roots Falls |
| celestial-divide | Causeway Crown Fork |
| unfinished-world | Fork Abbey Bridge |
| lost-ages | Avenue Shrine Falls |
| glitched-reality | Chase Parallax Vault |

Before the Lost Ages build, run `node stage.mjs lost-ages` and `node links.mjs lost-ages` to generate the route index used for the arch orientations. Use the same two commands with glitched-reality to verify the older digital circuit. Both indexes are included. After each build run the camera staging command again. Run `node verify.mjs` after the browser and Studio checks. This decodes the final assets with Three.js, samples 19 points of each animation, verifies nonzero target movement, checks the browser map inventory and reads the validation reports. The Living Wilds viewer also binds a runtime HDRI, explicitly excluded from the embedded-map test.

Use `$env:EXTENDED='1'` and `$env:VERSION='Web'` before the measure command for the longer compressed-only samples. Omit VERSION for the three-file run. Remove the two environment variables or open a new shell before repeating the short samples. Run `node tables.mjs` after the measurements to regenerate the tables. Run `node gallery-check.mjs` with Vite running to check the comparison gallery.

For Studio inspection set $id as above. Adjust the plugin path if the installed version changes.

```powershell
$inspect="$HOME/.codex/plugins/cache/blender-agent-studio/blender-agent-studio/0.6.4/skills/blender-asset-validation/scripts/inspect_asset.py"
& E:/Blender/blender.exe -b --factory-startup -t 4 --python-exit-code 1 -P $inspect -- --input "$PWD/$id/v2/Refined.blend" --output "$PWD/$id/v2/review/metrics-blend.json"
& E:/Blender/blender.exe -b --factory-startup -t 4 --python-exit-code 1 -P $inspect -- --input "$PWD/$id/v2/Exchange.glb" --output "$PWD/$id/v2/review/metrics-glb.json"
```

For a fresh Poly Haven download, run `node candidates.mjs` then `node scans.mjs marble_01 marble_cliff_01 aarfontein_sunrise blue_lagoon_night old_sandstone_02 blue_metal_plate asphalt_02`. The included manifests make a network call unnecessary. Rebuilding uses the downloaded files directly. Blender's sandbox could not write some thumbnail cache files, but the actual projects saved and reopened in separate sessions. Keep the full refinement directory with the original scripts and the local browser dependencies.

For the Lost Ages cheaper occlusion pass append ?fullAO to the styled URL to switch back to the original appearance for comparison. Use `node stage.mjs` with the dimension key to regenerate preview code before repeating measurements. The interval and memory figures in EXTENDED.md and MEASUREMENTS.md come from the local scripts. Repeating a run replaces the corresponding JSON files. Preserve any runs you wish to compare in a separate review directory first.
