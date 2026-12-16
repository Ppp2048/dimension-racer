# Lost Ages

Run `npm run dev -- --host 127.0.0.1 --port 5192` from the repository root and open [the preview](http://127.0.0.1:5192/experiments/lost-ages/). Select a viewpoint, drag to orbit, right-drag to pan and scroll to zoom. Circuit shows the route plan. The preview draws on camera changes and resize.

## Reproduce

From the repository root with the existing dependencies and local Chrome installed, run these PowerShell commands. Regeneration replaces the Blender file and GLB, so save hand edits separately.

```powershell
& 'E:\Blender\blender.exe' -b --python-exit-code 1 -P experiments/lost-ages/build.py
node experiments/lost-ages/check.mjs
# With Vite running on port 5192
node experiments/lost-ages/capture.mjs
```

Blender 5.2.5 generated 68 named meshes in metres. The generator runs `stone.py` with Blender's bundled NumPy to make three seamless 1024 × 1024 stone maps. The editable project packs the maps. The GLB embeds them with UV coordinates and vertex colours. Rebuilding also writes the route samples to `routes.json`. All assets are procedural, based on the four visual references in `references/lost_ages/`.

## Road network

The outer circuit links the Sun, East, Delta and West junctions. Each junction also has a route to the Well crossroads. The network has approximately 2.10 km of curved spans plus the junctions. Deck width is 12 m including parapets. Each route uses cubic curves with shared tangent handles, distance sampling and a smooth elevation profile that levels out at the plazas. The tightest estimated centreline radius is 23 m on Kingsway, excluding turns inside junctions. Peak sampled grade is about 8.3% on Floodplain.

| Route | Connection | Approximate span |
| --- | --- | ---: |
| High pass | Sun to West | 362 m |
| Kingsway | Sun to East | 331 m |
| Switchback | West to Delta | 381 m |
| Floodplain | Delta to East | 362 m |
| Pilgrim | Well to Sun | 154 m |
| Spine | Well to East | 190 m |
| Quarry | West to Well | 186 m |
| Oasis | Well to Delta | 135 m |

The exported mesh passed 11,360 vertical ray checks. Rays start 4 m above the design surface at the centre and at offsets of ±2 and ±4 m, at roughly 1 m intervals along the roads and plaza entrances. Each ray hit within 11 cm of grade. This samples surface continuity and clearance. Vehicle handling, turning envelopes, collision geometry and gameplay remain untested.

## Visual and performance review

The reference images guided the pale sandstone, red escarpments, arched viaducts, paired seated guardians and water spilling from the sanctuary. The revised track frames the shrine differently from each direction. Select Avenue for the arch approach, Gorge for the bridge network, Falls for the east spillway and Circuit for the entire layout.

The browser adds relief shading, sky, directional shadows, spray, fire glow and a depth pass for contact shadows and haze. Water and spray are static. The Three.js effects are specific to this preview. The cliffs retain some angular silhouettes, and texture repetition is visible on large surfaces. The result remains a stylized interpretation of the references.

On 16 December 2026, eight 1440 × 810 screenshots were captured in local Chrome through Playwright and inspected. No browser errors were logged. With cached shadows, perspective views reported 39–75 draw calls and 336,450–568,002 triangles. Circuit reported 110 calls and 725,712 triangles. Counts include the final screen pass and exclude shadow refreshes. The GLB is 60.2 MB. The preview renders on demand. Sustained Iris Xe FPS and GPU memory use remain unmeasured. For continuous rendering, profile the depth pass, transparent spray and canyon visibility first.
