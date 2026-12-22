# Dimension SP · 03 Glitched Reality

A standalone Three.js/WebGL 2 drive for the world after Celestial Divide. The route follows a 2,841 m one-way line through four of Pabak's surveyed spans and ends with 158 m of simulated travel during gravitational capture. The environment branches remain separate.

## Run locally

Use Node 24, Git LFS and a WebGL 2 browser. After checking out the branch, run these commands at the repository root.

```sh
git lfs pull --include="experiments/03-glitched-reality/**,experiments/refinement/glitched-reality/v2/Gneiss.png"
cd experiments/03-glitched-reality
npm ci
npm run dev
```

Open [Glitched Reality](http://127.0.0.1:5193/). Use WASD or arrows, Space to slide, R to recover, C to change cameras and Esc for the menu. Phones use horizontal touch controls. For a short preview choose **Esc → Approach black hole** and hold W. The final 98 m of the current pull the car in even under braking. Reduced motion in Settings suppresses hard time jumps, image splits and the final camera roll.

## Creative direction

The car floats on threads of time above a world whose crust has lost cohesion. The broken bronze instrument echoes Celestial Divide. A cold raking light picks out exposed mineral strata. Sparse embers rise while rock fragments briefly stop or rewind. The strands part in the distance and bunch together under the car. Two bright wakes track steering. A restoring force eases the car toward the center as it nears the edge. The cold lunar crust has 67 closed fragments, deep fault faces and a moving mantle.

The source of the collapse appears on the last approach. Crust fragments, rings, the lunar shell, light threads and the car converge on one world-space point. The flow holds the car up until the last lift. The final camera lags behind the car so gravity can be seen carrying it across the threshold.

- [ILM's Doctor Strange breakdown](https://www.ilm.com/vfx/dr-strange/) informed the decision to reverse the destruction clock independently of the driver.
- [Framestore's environment breakdown](https://www.framestore.com/work/spider-man-no-way-home?language=en) and [Loki season two](https://www.framestore.com/work/loki-season-2) informed the change from large, coherent forms to scattered matter. Original geometry and effects supply the artwork.
- [NASA's black hole visualization](https://science.nasa.gov/svs/black-hole-with-accretion-disk-visualization/) informs the uneven brightness and folded disc. The shader and capture motion are artistic approximations.
- [NASA's CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) supplies surface detail for the fictional satellite. [Poly Haven's Qwantani sky](https://polyhaven.com/a/qwantani_sunset_puresky) supplies the HDR lighting. See [credits](public/NOTICES.txt).

- [Framestore’s time strands](https://beforesandafters.com/2023/12/07/how-vfx-turned-tom-hiddlestons-dance-moves-into-painful-looking-timeslipping-scenes/) and [their multilayered portal work](https://www.framestore.com/work/doctor-strange-multiverse-madness) informed the unravelling filaments and reflected fragments. No film assets are used.

## Technical handoff

The [survey](src/routes.json) is copied unchanged from [the refined environment](../refinement/glitched-reality/v2/). The runtime generates a single flowing current using the survey at 1.68 times its horizontal scale. It skips the vault, overpass, second bypass and junction exits. The old road network is never loaded. The original scenes, AI studies, survey and earlier previews remain intact. The branches remain independent. To continue directly from Tour into the desert, start the Lost Ages build on 5196, then build this one with `VITE_LOST_AGES_URL=http://127.0.0.1:5196/ npm run build`. Without that build variable the standalone finish menu appears. Trials and races always retain timing and replay.

- [Digital Domain’s Lamentis interview](https://www.artofvfx.com/loki-jean-luc-dinsdale-vfx-supervisor-digital-domain/) informed the layered rock, atmosphere and ejecta. The basin uses seeded ridged noise, terrain occlusion and height fog.
- [DNEG’s lensing study](https://www.dneg.com/news/gravitational-lensing-by-spinning-black-holes) informed the depth-aware deflection around the disc. The shader approximates this in screen space.

The editable [Blender kit](art/Rift.shared.blend) contains six fractured rock formations and a two-part ring segment. To regenerate a working file and compressed mesh, run `npm run pack` with Blender 5.3 available as `blender` or set the BLENDER environment variable. It rewrites the local working scene and public/rift.glb. Shared source remains separate. [Runtime placement and materials](src/rift.js) instance these meshes procedurally. [Terrain fragments](src/fracture.js) use the existing scanned landforms.

Run `npm test` for gameplay, mesh attributes and 28,410 ray tests on the invisible flow field. Run `npm run build` for the static site. Run `npm run verify` with the dev server running and Chrome installed, or set GAME_URL to the production preview. This checks browser errors, menu, map, capture, braking, restart and emulated touch. The timing samples measure animation frame intervals at the start. Physical devices and a continuous performance profile remain unmeasured.

## Crossing the incursion

Including the final 158 m of capture, this route measures 2,999 m. Keep the gold line on the map as a guide. The stream widens to 39.3 m in open areas. A restoring force strengthens near the outer limits and narrows into the tight bend. Three fossil trees and two broken columns fall across the flow. Each warning starts 184 m ahead. Steer toward the indicated side and tap Space to drift. Impacts halve the speed and cost two seconds in a trial. The six timed sectors share the same route as Tour.

Time distortion moves scenery in world space. Rock clusters hinge and leave depth-tested echoes. The time stream and steering have a separate clock. A depth-aware lens deflects distant light near the black hole. The car, obstacles and filaments are excluded from the glitch effect.

## Visual review

The standalone production build passed 8 simulation and asset tests, 28,410 height checks and a six-sector browser drive. Chrome on Apple M4 Pro via ANGLE Metal averaged 16.6 ms between 48 animation callbacks in the stationary chase view at 720p and 16.5 ms at 1080p. These are short measurements. The browser check also covers touch emulation, the approach shortcut, braking and restart. The linked preview was tested from Alpine Pass through Lost Ages with accelerated browser timestamps. The next world renders behind the current view, with its clock stopped until the crossing. Hold W through the transition. Allow framing and sending the referring origin. Physical phone performance remains unmeasured.

## Last Gate arrival

A linked Celestial Divide Tour sends the thunder flag on entry. Glitched Reality receives the same vehicle and speed, holds its course for 1.18 seconds and blends back to the selected camera. The first chase shot carries the roll of the filmed crash into a brief airborne recovery. Gold light fades across the car and sky as the camera pulls back and the motor rises under the portal sound. Reduced motion omits this movement and lighting. Real input state is retained until steering returns. Lost Ages starts preparing after the arrival. Direct starts, races and earlier clients bypass the landing sequence.

## Optional clock passage

For the six-world preview set `VITE_LOST_AGES_URL=http://127.0.0.1:5260/` when building this chapter. That variable points to the immediate successor. Serve the linked build from `codex/04-paper-passage` on 5260 with its own destination set to Lost Ages. The black hole passes the selected car, speed, gear, RPM, wheel travel, view, preferences and held inputs. The direct route to Lost Ages remains available by setting the variable to the desert URL instead.
