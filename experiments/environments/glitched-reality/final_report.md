# Glitched Reality

[Open the local preview](http://127.0.0.1:5192/experiments/environments/glitched-reality/) with Vite running. Select **Chase** for the road, **Ribbon** for the suspended S-bend, **Vault** for the lower district and **Map** to trace the loops. Drag to orbit, right-drag to pan, wheel to zoom. **Animate** runs the water texture, reflective colour shifts and interference bands. The preview otherwise draws on demand.

## Rebuild from the repository root

Use the project's existing npm dependencies, Chrome and Blender 5.2.5 LTS. The generator replaces the experiment outputs, so keep hand edits in a separate file. The four original references under `references/glitched_reality/` guided composition. No downloaded assets or new packages are needed.

```powershell
$scene = 'experiments/environments/glitched-reality'
# Recompute the included maps if changing the texture generator.
& 'E:/Blender/blender.exe' -b --factory-startup -t 4 --python-exit-code 1 -P "$scene/textures.py"
& 'E:/Blender/blender.exe' -b --factory-startup -t 4 --python-exit-code 1 -P "$scene/build.py"
& 'E:/Blender/blender.exe' -b "$scene/Glitched.blend" -t 5 -o //Native -F PNG -f 1
node "$scene/check.mjs"
npm run dev -- --host 127.0.0.1 --port 5192 --strictPort
```

In a second terminal at the repository root, run `node experiments/environments/glitched-reality/capture.mjs` to capture the seven browser views, time the animated Chase view and check orbit controls. The preview runs independently of the production entry point.

## Modelling and review

The Blender Python source builds in metres from named route endpoints, cubic handles, heights and span profiles. The authored scatter seed is 741 and density is 1. The optional arguments after Blender's `--` are `--draft`, `--seed` and `--density` (0–1.25). These write into review/ and replace its root checkpoint. The reported measurements apply only to the delivered layout. Rerun clearance tests after changes. Texture synthesis uses Blender's bundled NumPy with a separate fixed seed.

The four T junctions connect Refraction, Overpass, Vault, Bypass, Drop and Shear. About 2.42 km of 12 m wide spans exclude the junction areas. The two interior routes cross on different levels. Estimated tightest centreline radius is 31 m outside the junctions, with peak sampled grade around 8.5%. All 12,745 vertical rays from six metres above design height hit the GLB within 11 cm of the expected elevation. Samples cover roughly one metre intervals at lateral offsets of 0, ±2 and ±4 m. This checks sampled surface continuity and headroom. No vehicle, turning simulation, portals or physics are included.

The native scene uses seven cameras, three lights and four packed images. The 23.84 MB GLB contains baked mesh groups, vertex tints, eight materials and three embedded 1024² maps. The preview uses Eventide.png for the sky and custom reflections. The mist, spray, light curtains and animated interference are presentation effects. Standalone viewers will differ. The native four-sample Cycles render is softer and more muted than Chrome. The geometry is intentionally fractured, with open road strips and water sheets. It is unsuitable as a watertight collision mesh.

Blender Agent Studio 0.6.4's local inspector reported matching 62 meshes and 275,084 triangles with zero degenerate faces, invalid vertices or missing material assignments in the [native scene](review/metrics-blend.json) and [fresh GLB import](review/metrics-glb.json). See [iteration notes](work_state.md) and the review folder for earlier captures. A Windows thumbnail cache write failed in the sandbox. Reopening and rendering the saved scene succeeded.

## Performance and visual assessment

Chrome 158.0.8127.108 under local headless Playwright reported ANGLE Intel Iris Xe Direct3D 11. The seven 1440 × 810 screenshots produced no browser errors. The final views used 53–67 draw calls and 249,248–278,316 triangles including the sky, excluding one-time shadow refreshes.

| Animated Chase canvas | Callback intervals | Elapsed | Mean frequency | Mean interval |
| --- | ---: | ---: | ---: | ---: |
| 1920 × 1080 | 359 | 6000.3 ms | 59.8 Hz | 16.71 ms |
| 1280 × 720 | 360 | 6000 ms | 60.0 Hz | 16.67 ms |

Each run used a fixed camera, 15 warm-up callbacks, identical graphics settings and cached shadows. Browser callback cadence cannot establish GPU time, sustained gameplay FPS, memory use or moving-camera performance.

The asphalt sweep, hanging blocks, geometric relics and warm horizon carry the first three references. The elevated gallery and underside view borrow the fourth image's stacked spatial layout. The most visible compromises are repeated rock forms, ribbon-based water and approximate glass refraction. The sky uses a static panorama and continuous motion is optional to limit idle GPU use.
