# The Celestial Divide · structural scaffold

Open [Celestial.blend](Celestial.shared.blend) to edit or [Celestial.glb](Celestial.glb) to inspect the exported meshes. [Overview0001.png](Overview0001.png) is the Blender Cycles render. [Overview.png](Overview.png), [Layout.png](Layout.png) and five road views come from the independent Three.js preview. The four [reference observations and revision notes](work_state.md) explain the art direction.

## Circulation and scale

Follow the arrows on the [route plan](Layout.png). Gold labels mark junctions. White labels mark spans. A lap starting at Dawn has three ways to reach Zenith and two western return options, giving six combinations.

- Cross Aurora directly or take Sunrise to Lyra. From Lyra, choose Iris or Halo around the Choir island, merge at Vesper and take Twilight to Zenith.
- Take Meridian from Zenith to Atlas. Solstice drops outside the orrery and Eclipse climbs inside. Both reach Luna. Return leads back to Dawn.
- Reserve A lies 77% along Meridian and B lies 63% along Return. Blender empties mark approximate 22 × 10.8 × 10.8 m envelopes along the road. These are planning guides only.

One Blender unit equals one metre. The nine spans total 3,060 m in plan, excluding junction paths. Decks span 14 m with 12.72 m between curbs. Centreline heights run from −13.57 to +16.30 m. The steepest sampled grade is 9.73% and the smallest estimated span radius is 26.7 m. Test tight curves and braking distances later with actual handling.

## Edit and reproduce

Edit junctions, span handles, rises and rainbow intervals in `network.py`. Seed 1367 in `build.py` controls the surrounding islands. Collections 01–03 separate spans, junctions and islands. Collections 04–05 contain landmarks and shared mesh kits including spires, halls, markers and supports. Collections 06–08 hold reserves, sky objects, cameras and lights. Make linked meshes single-user for one-off edits.

Run from the project root in PowerShell with Blender 5.2.5 and the project's installed packages. Save manual revisions under a different name before rebuilding. The generator replaces the blend, GLB and layout manifest.

```powershell
$folder = "experiments/environments/celestial-divide"
& "E:/Blender/blender.exe" -b --factory-startup -t 4 --python-exit-code 1 -P "$folder/build.py"
& "E:/Blender/blender.exe" -b "$folder/Celestial.blend" -t 5 -o //Overview -F PNG -f 1
node "$folder/check.mjs"
npm run dev -- --host 127.0.0.1 --port 5192 --strictPort
```

Open [the local preview](http://127.0.0.1:5192/experiments/environments/celestial-divide/). Drag to orbit, right-drag to pan and scroll to zoom. Select Layout for the overhead plan. To refresh the PNGs, run `node experiments/environments/celestial-divide/capture.mjs` in another terminal with local Chrome installed.

## Checks and limits

- Blender Agent Studio 0.6.4 passed both [native](review/metrics-blend.json) and [reimported GLB](review/metrics-glb.json) inspections. Both recorded 183 mesh objects, 114,266 triangles, 19 materials and zero degenerate faces or invalid vertices. Blender could not write its user thumbnail and extension caches during generation. The saved project reopened and rendered.
- The exported GLB matched all 18 full-width road ends within 1 mm. Each junction can reach all others. All 24,109 downward ray samples passed, covering the spans at roughly one-metre intervals, both turns at every junction and the two reserves. The rays start 6 m above the road or 11 m at reserves, with 9 cm surface tolerance.
- Chrome rendered all seven presets at 1440 × 900 without reported console or page errors. The GLB is 4.85 MB. The overview used 580 draw calls including the preview sky. No frame rate or laptop performance claim is implied.
- The road panels meet at coincident edges and have open boundaries. These visual meshes are unsuitable as finished collision surfaces. Sampling cannot guarantee continuous clearance or prove driveability. Later passes should test handling, refine junction guidance, art and lighting, and profile draw calls on Iris Xe. No vehicles, physics, gameplay or portal meshes are included.
