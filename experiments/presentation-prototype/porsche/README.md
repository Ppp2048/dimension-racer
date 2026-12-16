# Porsche 911 Turbo S · Jolt visual adapter

The [Phase 3A preview](http://127.0.0.1:5200/) selects the Porsche for new players. Existing garage preferences win. Choose **Garage → 911 Turbo S** to switch. Drag in the garage to orbit. Press L for lights. The three placeholder coupe variants remain selectable.

The [original Jolt prototype](http://127.0.0.1:5198/) also loads this GLB through a small, optional renderer hook. It shows its old coupe while the module loads and keeps it on failure. Add [the placeholder flag](http://127.0.0.1:5198/?car=placeholder) to skip loading entirely. Run its build and preview commands from [its own directory](../../jolt-vehicle-integration/README.md). No physics, route graph, benchmark, production or environment file was altered for the car.

## Inspection and attribution

The supplied folder was already extracted. No ZIP or other archive was present. The only 3D scene was `assets/vehicles/porsche-911/Porsche_911_Turbo_S_2026/Porsche_911_Turbo_S_2026.blend`. The accompanying README, QA JSON, gallery, ten reference PNGs and two Forma scripts are separate. The source stayed in its original location. SHA-256 before and after export matched the value in [asset.json](asset.json).

The two Blender scenes share a single car. In the inspected scene Blender found 689 mesh objects, 233 curves, 15 empties, 16 cameras and 13 lights. Of 922 mesh and curve objects, 905 belong to the car. There are no Blender Actions or glTF animation clips. The asset is an exterior reconstruction with simplified interior. Studio cameras, lighting cards, floor, scene lighting and embedded scripts are excluded.

The supplied README credits an adapted **Porsche 911 Turbo S 2020** mesh by fewdd / SeKali under CC BY 4.0. See [retained attribution and changes](../public/porsche/ATTRIBUTION.txt). No separate licence for the 2026 additions was supplied. Keep this a local prototype pending confirmation of distribution rights. Keep the notice alongside exported copies. This work does not imply manufacturer endorsement.

## Conversion

The runtime [911.glb](911.glb) is checked in through Git LFS. The authored Blender source is only needed for re-export. Use Node 24 and Blender 5.2.5. Install the existing offline asset tools from the project root with `npm ci --prefix experiments/refinement --ignore-scripts`. From this presentation directory in PowerShell run the following commands. They replace generated outputs only.

```powershell
$source = '../../assets/vehicles/porsche-911/Porsche_911_Turbo_S_2026/Porsche_911_Turbo_S_2026.blend'
& 'E:/Blender/blender.exe' -b --factory-startup --disable-autoexec -t 3 $source --python-exit-code 1 -P porsche/inspect_car.py
& 'E:/Blender/blender.exe' -b --factory-startup --disable-autoexec -t 3 $source --python-exit-code 1 -P porsche/export.py
node porsche/optimize.mjs
```

The intermediate export evaluates modifiers and curves and joins parts sharing motion. The script interprets the source's seven image-driven colour ramps at their packed dimensions, preserving tyre, crest, centre-lock and brake lettering detail. Blender's 87 materials include studio surfaces. The runtime retains 71 car materials. The procedural metallic paint, coat and transparent glazing are approximated with glTF PBR. Cycles noise, micro-bump and studio reflection nodes do not transfer exactly. The carbon ceramic uses the original viewport colour because procedural shading exported white.

The intermediate file held 859,194 triangles and occupied 41.33 MB. Meshoptimizer welding, bounded simplification with locked borders, vertex reordering and EXT_meshopt_compression yielded **463,826 triangles and 7,498,236 bytes**. No texture resolution was reduced. No skinning, rig animation, environment geometry or hidden collision hulls were added.

## Runtime alignment

The scene is in metres. Blender faces −Y with Z up and its top-level pivot sits at (0, 1.225, 0). Recentring at the axle midpoint and standard glTF axis conversion produce +Z forward, +Y up. The nominal vehicle is 4.551 m long, 1.900 m wide without mirrors and 1.305 m high. The 1.200 tonne Jolt chassis remains 4.00 × 1.82 × 0.48 m. The detailed nose, mirrors and tail can therefore overlap a rail slightly before contact.

[visual.ts](visual.ts) follows chassis position and quaternion, with a local ground offset of −0.738 m. The four original wheel centres stay at the visual axle coordinates (±1.225 m longitudinal and approximately ±0.793 m lateral). Moving them to the physics ray origins at ±1.33 and ±0.8 m would misalign the wheel arches. The adapter maps each ray's vertical travel to its matching visual axle. Both front axles steer. Roll X children rotate by signed distance divided by tyre radius (front 0.339 m, rear 0.355 m), leaving the calipers fixed to the steering assemblies. Wheel spin is kinematic and does not simulate free rotation or individual wheel lockup.

L switches the existing DRL and projector emitters, rear position strip and two inexpensive forward spotlights. Braking increases rear emissive intensity even with headlights off. These are runtime effects, not factory photometric beam patterns.

## Evidence

[Rear quarter](evidence/911-rear.png) · [Side](evidence/911-side.png) · [Front quarter](evidence/911-front.png) · [Chase](evidence/911-chase.png) · [Braking](evidence/911-brake.png)

The [Playwright tests](../tests/porsche.spec.ts) validate light toggling, suspension travel, steering, wheel rotation, throttle, braking, reverse, road impact, handbrake response and recovery. A separate test intercepts the GLB request to prove fallback driving. The rest of the presentation tests cover the route branch, portal transfer, camera and garage.

## Iris Xe measurements

Local Chrome 158 on Intel Core i7-1255U, 16 GB installed, Windows 11, ANGLE D3D11 on Intel Iris Xe. Runs used a WebGL2 chase view, keyboard acceleration, assisted steering and the JX shortcut on Living Wilds seed 2048. The browser and testing scripts were the only instrumentation. FPS comes from animation frame callbacks. P95 is nearest rank. CPU is main-thread task ticks relative to one logical core.

| Preview | Window | WebGL buffer | Seconds | FPS | Mean ms | P95 ms | Frames >25 ms | Main CPU |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Presentation | 1920 × 1080 | 1280 × 720 | 20 | 55.86 | 17.90 | 17.0 | 32 | 39.84% |
| Presentation | 1280 × 720 | 1280 × 720 | 20 | 59.95 | 16.68 | 16.9 | 1 | 36.63% |
| Original Jolt | 1920 × 1080 | 1920 × 1080 | 60 | 60.00 | 16.67 | 16.9 | 0 | 41.87% |
| Original Jolt | 1280 × 720 | 1280 × 720 | 60 | 60.00 | 16.67 | 16.9 | 0 | 36.40% |

[Presentation samples](evidence/performance.json) record the loaded mesh triangle count, wheel angles and travel. Both reached two junctions. The [original driving harness](evidence/original-performance.json) recorded about 914 m and ten junctions per resolution with no recovery or hard impact. [Original shortcut](evidence/original-shortcut.png) and [Celestial Divide](evidence/original-celestial.png) show the Porsche in its simpler lighting. Run `npm test` and `npm run measure` from each preview directory separately to reproduce.

Both 720p runs met the 30 FPS goal. The original preview met 60 FPS at native 1080p in this session. Phase 3A rendered at 720p internally and missed 60 FPS in a 1080p window. Single headless samples in different sessions with uncontrolled load and power state are not a controlled comparison against the placeholder. In particular, the lower earlier Phase 3A readings do not mean the detailed mesh improved performance. Repeat on a foreground browser before making any frame-rate guarantee.
