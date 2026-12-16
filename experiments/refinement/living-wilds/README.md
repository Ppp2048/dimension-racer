# Living Wilds • isolated refinement

> Historical R2 and pilot notes. Read the [current clone and replay instructions](../../../docs/ENVIRONMENT_REFINEMENT_HANDOFF.md) before running any generator. Original paths refer to the authoring machine. Binary links target sanitized copies.

Read the [audit, setup and pilot report](../REPORT.md) before proceeding. Only the offline Open Painter and Blender pipeline has been exercised. The saved sources are editable independently.

## Open

Use [Wilds_Pilot.blend](blender/Wilds_Pilot.shared.blend) for the environment and [Weathering.blend](Weathering.shared.blend) for the non-destructive Open Painter stack. The authoring tile carries 55 simulated years of tropical exposure with no primer or paint. The curvature bake is local to the authoring plane. It is not an environment-wide curvature bake. Blend grain and normal relief come from the cliff scan. The preview runs independently of production code.

From the repository root, run `npm run dev -- --host 127.0.0.1 --port 5192 --strictPort` and visit [Living Wilds](http://127.0.0.1:5192/experiments/refinement/living-wilds/). Drag to orbit, right-drag to pan and scroll to zoom. Switch presets to recenter the shadow volume.

## Rebuild

Use PowerShell at the repository root, Blender 5.2.5, Node 24 and the existing repository packages. Isolated encoders are locked in the parent folder. These steps replace pilot outputs only. Save edited source files separately before regeneration. The three Open Painter steps depend on the supplied add-on package. If retaining hand-edited layers, export the base colour and roughness as 512 × 512 PNGs to `textures/granite_BASE_COLOR.png` and `textures/granite_ROUGHNESS.png` and skip regenerating the authoring file.

```powershell
$d = 'experiments/refinement/living-wilds'
$b = 'E:/Blender/blender.exe'
$env:OPEN_PAINTER_DIR = 'E:/open_painter-0.15.1-windows-x64'
npm ci --prefix experiments/refinement --ignore-scripts --no-audit
& $b -b --factory-startup -t 4 --python-exit-code 1 -P "$d/painter.py"
& $b -b --factory-startup -t 4 --python-exit-code 1 -P "$d/verify_painter.py"
& $b -b --factory-startup -t 4 --python-exit-code 1 -P "$d/leaf.py"
node "$d/paving.mjs"
& $b -b --factory-startup --disable-autoexec -t 4 --python-exit-code 1 -P "$d/pilot.py"
node "$d/pack.mjs"
node "$d/check.mjs" Wilds.glb
node "$d/check.mjs"
& $b -b "$d/blender/Wilds_Pilot.blend" -t 5 -o //../renders/Sanctuary -F PNG -f 1
& $b -b "$d/blender/Wilds_Pilot.blend" -t 5 --python-expr "import bpy;s=bpy.context.scene;s.camera=s.objects['Fork']" -o //../renders/Fork -F PNG -f 1
node "$d/capture.mjs"
```

Run capture with Vite already serving port 5192 and local Chrome installed. The geometric checker omits image bindings in memory because Node lacks a browser image decoder. Chrome tests the complete compressed file, including textures. Studio's bundled [validation workflow](../REPORT.md) separately tested the Blender file and interchange GLB. The renderer uses an isolated Three.js WebGL2 scene, the project's Meshopt decoder, KTX2Loader and local Basis transcoder. For another server, update the transcoder path and serve the HDRI beside the preview.

## Sources

- [pilot.py](pilot.py) reads the original, protects the network by hash, projects metric UVs, sets up PBR and saves the new project. [grove.py](grove.py) and [canopy.py](canopy.py) add linked ferns, relief, leaf details and splash animation. [leaf.py](leaf.py) renders the two foliage images from geometry.
- [painter.py](painter.py) uses the supplied Open Painter 0.15.1 Python package in an isolated session. [verify_painter.py](verify_painter.py) checks the stored project. [paving.mjs](paving.mjs) combines pigment and roughness with scan detail. [pack.mjs](pack.mjs) makes a separate browser GLB, restores tint factors, encodes cutout alpha and caches mipmapped KTX2 maps by content.
- [catalog.mjs](../catalog.mjs) uses Blender Agent Studio's Poly Haven client. Downloaded originals and manifests are already present. [acquire.mjs](../acquire.mjs) accepts asset IDs from that catalog and requires new or empty destinations. Cliff Side came from the same Studio CLI via a separate rock-face query. Keep its manifest with the other scans.
- [preview.js](preview.js), [capture.mjs](capture.mjs) and [check.mjs](check.mjs) are independent of production. The next technical tests should profile rapid travel, check seams from low glancing angles, replace dominant polygonal crowns and measure GPU memory on the target laptop.
