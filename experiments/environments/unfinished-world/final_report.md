# The Unfinished World

[Native overview](Overview0001.png) · [Sketch landscape](Abbey.png) · [Route plan](Layout.png) · [Quill junction](Junction.png) · [Fork](Fork.png) · [Merge](Merge.png) · [Suspension bridge](Bridge.png) · [Crossing](Crossing.png)

The four supplied studies in `references/unfinished_world/` informed the ruled paper roads, pale open space, cut cardboard canyon and graphite construction strokes. The cathedral, clock tower and incomplete library distinguish the main corridors. Wireframe bays, open aqueduct ends and loose floors are scenery. All intended roads have full surfaces. Pencils, paper falls and suspended pages are built from meshes. There are no external assets or texture maps. See [review notes](work_state.md).

## Circulation

One Blender unit represents one metre. The span lengths sum to **3,800 m** in plan, excluding the junction interiors. This is the combined network length. At Nib there are three ways to reach Crown.

1. Follow Skyline to Spire and Chapter to Crown.
2. Take Margin to Quill and Underlay to Crown.
3. Take Margin to Quill, Folio to Spire and Chapter to Crown.

Fold runs from Crown to Mill. Choose Viaduct or Spiral to reach Bind, then Tail returns to Nib. All six combinations close. The only centreline crossing lies on two levels, with Skyline 26.06 m above Underlay. No turn connects them there. The reserve guides on Tail at 57% and Folio at 21% mark approximately 22 × 10.8 × 10.8 m each. No portal geometry is included.

Decks are 14 m wide, with 12 m inside the edge stripes. The three-way junctions use matched 14 m mouths and curved borders. Elevation varies from −12.74 to +20.96 m. The maximum sampled grade is 10.27% and the minimum estimated **span** radius is 34.81 m. Turns inside junctions need separate handling tests.

## Editing and rebuilding

Open [Unfinished.blend](Unfinished.shared.blend). Each route collection exposes Page, Ruling, Kerb and Piers separately. Collections 02–05 hold junctions, bridge kits, canyon and architecture. Collections 06–09 contain floating props, construction, reserve guides, cameras and lighting. Editing a linked prototype changes its copies. Make a single-user mesh for local variations.

- [network.py](network.py) controls node positions, branch tangents, curve handles, heights and draft intervals.
- [kit.py](kit.py) defines seed **42073**, material slots, mesh primitives and linked copies. Seed changes affect bank shapes and stroke variation. Revalidate after edits.
- [roads.py](roads.py), [world.py](world.py) and [props.py](props.py) build the routes, canyon, landmark kits and loose objects. [build.py](build.py) stages cameras, lights, export and the sampled layout.

Run from the repository root in PowerShell using Blender 5.2.5 LTS and the existing project dependencies. Keep manual changes in a separately named copy. Rebuilding replaces the generated blend, GLB and layout manifest.

```powershell
$d = "experiments/environments/unfinished-world"
$b = "E:/Blender/blender.exe"
& $b -b --factory-startup -t 4 --python-exit-code 1 -P "$d/build.py"
& $b -b "$d/Unfinished.blend" -t 5 -o //Overview -F PNG -f 1
& $b -b --factory-startup -t 4 --python-exit-code 1 -P "$d/inspect_scene.py"
node "$d/check.mjs"
npm run dev -- --host 127.0.0.1 --port 5192 --strictPort
```

Open [the isolated preview](http://127.0.0.1:5192/experiments/environments/unfinished-world/). Choose a view, drag to orbit, right-drag to pan and scroll to zoom. Layout is a fixed north-up plan. From a second terminal run `node experiments/environments/unfinished-world/capture.mjs` to refresh the browser PNGs and repeat the short timing sample with installed Chrome.

## Evidence and limits

- Blender Agent Studio's [native](review/metrics-blend.json) and [GLB](review/metrics-glb.json) inspections passed with 144 mesh objects, 233,490 triangles, ten materials and zero degenerate faces or invalid vertices in each. [Independent audit](review/organization.json) confirmed 17 collections, ten linked mesh families, unchanged mesh names and material assignments, and maximum bounds drift below 0.04 mm. Blender reported user thumbnail and extension cache write restrictions. The saved file reopened and rendered.
- [Export verification](check.mjs) matched all 18 full-width seams within 1 mm and found zero failures in 29,303 downward probes across seven offsets on spans, five offsets through each of 12 junction movements and three offsets through reserve approaches. Sampling uses 6 m of overhead space, 11 m at reserves and 9 cm surface tolerance. It does not prove continuous clearance, watertightness or safe speed. Panel edges remain separate and are unsuitable as final collision meshes.
- The GLB is 10.90 MB. On Intel Iris Xe via ANGLE D3D11, headless Chrome 158.0.8127.108 rendered all ten views at 1440 × 900 with no observed console or page errors. Resize to 1100 × 700 succeeded. Local navigation to the active preset took 1.30 s. After ten warm-up frames, 90 repeated overview draws took 1.501 s, averaging 16.68 ms per animation frame or 59.96 FPS. The overview submitted 585 draw calls and 231,298 triangles. This is a brief static preview sample. Normal preview rendering is on demand. Sustained gameplay, memory consumption and 1080p performance remain untested.

## Later refinement

Preserve the light paper ground and uneven line hierarchy. Refine cliff joins and unfinished supports, junction guidance and sight lines. Develop UVs, paper fibres, graphite grain, ink bleed and restrained contact shadows while keeping the drawing legible at speed. Profile line geometry and material changes before batching or simplifying distant structures. Test physical clearances, steering and grades only after a driving model exists.
