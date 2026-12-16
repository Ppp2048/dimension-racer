# The Living Wilds

An isolated, metre-scale Blender scaffold for Dimension Racer. Open [Wilds.blend](blender/Wilds.shared.blend) for editing or [Wilds.glb](exports/Wilds.glb) for the runtime mesh. All geometry is procedural. The only art references were the four project PNGs under `references/living_wilds/`. No additional packages, third-party assets or external services are required.

[Blender overview](renders/Overview0001.png) · [Sanctuary](renders/Sanctuary0001.png) · [Route plan](renders/Layout.png) · [Junction](renders/Junction.png) · [Fork](renders/Fork.png) · [Merge](renders/Merge.png) · [Tunnel](renders/Tunnel.png) · [Suspended deck](renders/Bridge.png) · [Root vault](renders/Roots.png) · [Falls](renders/Falls.png) · [West](renders/West.png)

## Environment and circulation

The 1,656 m square terrain surrounds a river valley with six cataracts. A giant fig grows behind a stepped sanctuary between two arms of the course. The root vaults, broken parapets, suspended timber sections and restrained cyan inlays follow the supplied reference studies. The layout and dimensions are design assumptions. [Review notes](work_state.md) record the visual decisions.

Follow the arrows on the north-up plan. Four Y splits reconnect at four merges. Each lap offers three eastern choices, two northwestern choices and two southwestern choices, giving **12 complete lap combinations**. There are no dead ends in the intended direction.

| Section | Route choices |
| --- | --- |
| Delta to Headwaters | Climb Temple, or cross Estuary to Reed. From Reed, Fig or Lagoon reaches Orchid. Summit continues to Headwaters. |
| Headwaters to Mist | Follow Ridge through a karst tunnel. |
| Mist to Basin | Choose Cloud or the shorter Grotto tunnel. |
| Basin to Kapok | Use Narrows. |
| Kapok to Cove | Cross Gorge or take Fern under a root arch. |
| Cove to Delta | Follow Floodplain back to the first split. |

The **3,806 m** combined plan length sums all 12 spans and excludes junction interiors. Decks are 14 m wide, with approximately 12 m between edge markings. The sampled centreline runs from −4.00 to +25.79 m. Maximum sampled grade is 9.95% and the smallest estimated span radius is 29.61 m. These values describe the layout, without implying a safe speed.

Reserve A sits 23% along Cloud. B sits 32% along Floodplain. Blender empties mark approximate 22 × 10.8 × 10.8 m corridors. There is no portal geometry.

## Edit and reproduce

- [network.py](scripts/network.py) defines junction coordinates, tangents, elevation profiles and timber intervals. [roads.py](scripts/roads.py) makes the surfaces. Collection group 01 has a separate collection per span, each with Deck, Paving, Edge and Piers. Group 02 holds the eight junctions.
- [basin.py](scripts/basin.py) generates the watershed, slope cuts, cliffs, waterfalls and tunnels in 03–04. [shrine.py](scripts/shrine.py) builds architecture and giant figs in 05–06. [forest.py](scripts/forest.py) distributes tree and understory kits in patches in 07–08.
- [kit.py](scripts/kit.py) contains seed **87129**, basic materials and mesh helpers. Repeated large modules have shared mesh data. Make a copy single-user for a local change. Forest patches combine repeated elements into editable meshes. Regenerate from the kits for broad changes.
- [build.py](scripts/build.py) adds reserve guides in 09 and the 11 cameras and two lights in 10. It saves the native project and exports the GLB and [route manifest](exports/layout.json). The GLB omits lights and cameras. The preview creates its own light and haze.

Run the following PowerShell commands from the repository root. Use Blender 5.2.5 LTS with bundled Python and NumPy, Node and the repository's installed Three.js, Vite and Playwright dependencies. Save hand edits under another name first. Rebuilding replaces generated files. Run the Blender steps sequentially.

```powershell
$d = "experiments/environments/living-wilds"
$b = "E:/Blender/blender.exe"
& $b -b --factory-startup -t 5 --python-exit-code 1 -P "$d/scripts/build.py"
node "$d/scripts/check.mjs"
& $b -b --factory-startup -t 4 --python-exit-code 1 -P "$d/scripts/inspect_scene.py"
& $b -b --factory-startup -t 4 --python-exit-code 1 -P "$d/scripts/replay.py"
& $b -b "$d/blender/Wilds.blend" -t 5 -o //../renders/Overview -F PNG -f 1
& $b -b "$d/blender/Wilds.blend" -t 5 --python-expr "import bpy; s=bpy.context.scene; s.camera=s.objects['Sanctuary']" -o //../renders/Sanctuary -F PNG -f 1
npm run dev -- --host 127.0.0.1 --port 5192 --strictPort
```

Open [the local Three.js preview](http://127.0.0.1:5192/experiments/environments/living-wilds/). Select a camera, drag to orbit, right-drag to pan, or scroll to zoom. Layout is a fixed plan. With Vite running, use `node experiments/environments/living-wilds/scripts/capture.mjs` in a second terminal to refresh the browser PNGs with local Chrome and repeat the brief timing test.

## Structural verification

- Blender Agent Studio 0.6.4 passed both the [native](review/metrics-blend.json) and [fresh GLB](review/metrics-glb.json) asset checks. Both recorded 294 mesh objects, 744,282 triangles, 25 materials and zero invalid vertices or degenerate faces. The GLB is 21.40 MB.
- [Scene audit](review/organization.json) verified 21 collections, five linked mesh families, identical mesh names and matching triangle counts per material for each mesh. The maximum difference in transformed bounds was under 0.04 mm. Seven terrain patches had unused material slots that the exporter omitted.
- [Route validation](scripts/check.mjs) matched all 24 full-width end edges within 1 mm, tested graph reachability, enumerated all laps and detected no unintended centreline crossings. All 30,193 surface and clearance samples passed. Probes cover seven lateral offsets at approximately 1 m intervals, both movements at each junction, and the two reserved approaches. The test uses 6 m of headroom, 11 m at reserves, and 9 cm tolerance around the road surface.

- [Seed replay](review/replay.json) rebuilt the geometry in memory. Its SHA-256 fingerprint matched the saved project for vertex positions, topology, object transforms rounded to five decimals, mesh names and material assignments. Blender reported a restricted user extension cache write during replay. The project opened and the comparison succeeded.
- [Reimported GLB fork](renders/Reimport.png) was rendered in Blender with the native camera and lights after replacing the original meshes. All 11 views loaded in Chrome without observed page or console errors. The preview resized successfully to 1100 × 700.

## Browser sample and limitations

Headless local Chrome 158.0.8127.108 reported Intel Iris Xe through ANGLE D3D11. At 1440 × 900 the overview became active in 1.68 s. After ten warm-up frames, 90 repeated static draws took 1.501 s, averaging 16.67 ms per frame or 59.98 FPS. The overview submitted 731,092 triangles in 1,288 draw calls. Normal inspection redraws on demand. This short test does not establish sustained driving or 1080p game performance. Memory usage was not benchmarked.

The canopy, rock faces, temple, roots and falling water are simplified massing. They retain some angular silhouettes, repeated forms and overlapping contact surfaces. The map hides scenery to make the roads legible. The browser uses approximate daylight and haze without the native shadow pass. Separate deck panels and open edges require a dedicated collision pass. Samples cannot guarantee clearance between probes. Handling, braking, junction readability at speed and chase-camera clearance through foliage remain untested.

For refinement, anchor and vary individual root, stone and foliage contacts, shape more irregular riverbanks, develop bark, leaves, wet rock and soil materials, and replace the water placeholders with flowing surfaces and spray. Add filtered sunlight and depth cues, then profile visibility, draw calls and distant vegetation on Iris Xe. Keep reserve volumes clear. No vehicles, physics, portal meshes, final compression or production integration are included.
