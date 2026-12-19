# Dimension SP · 03 Glitched Reality

A standalone Three.js/WebGL 2 drive for the world after Celestial Divide. The route follows a 1,692 m one-way line through four of Pabak's surveyed spans and ends with 158 m of simulated travel during gravitational capture. The environment branches remain separate.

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

The [survey](src/routes.json) is copied unchanged from [the refined environment](../refinement/glitched-reality/v2/). The runtime generates a single flowing current using the survey. It skips the vault, overpass, second bypass and junction exits. The old road network is never loaded. The original scenes, AI studies, survey and earlier previews remain intact. The branches remain independent. To continue directly from Tour into the desert, start the Lost Ages build on 5196, then build this one with `VITE_LOST_AGES_URL=http://127.0.0.1:5196/ npm run build`. Without that build variable the standalone finish menu appears. Trials and races always retain timing and replay.

- [Digital Domain’s Lamentis interview](https://www.artofvfx.com/loki-jean-luc-dinsdale-vfx-supervisor-digital-domain/) informed the layered rock, atmosphere and ejecta. The basin uses seeded ridged noise, terrain occlusion and height fog.
- [DNEG’s lensing study](https://www.dneg.com/news/gravitational-lensing-by-spinning-black-holes) informed the depth-aware deflection around the disc. The shader approximates this in screen space.

The editable [Blender kit](art/Rift.shared.blend) contains six fractured rock formations and a two-part ring segment. To regenerate a working file and compressed mesh, run `npm run pack` with Blender 5.3 available as `blender` or set the BLENDER environment variable. It rewrites the local working scene and public/rift.glb. Shared source remains separate. [Runtime placement and materials](src/rift.js) instance these meshes procedurally. [Terrain fragments](src/fracture.js) use the existing scanned landforms.

Run `npm test` for gameplay, mesh attributes and 16,920 ray tests on the invisible flow field. Run `npm run build` for the static site. Run `npm run verify` with the dev server running and Chrome installed, or set GAME_URL to the production preview. This checks browser errors, menu, map, capture, braking, restart and emulated touch. The timing samples measure animation frame intervals at the start. Physical devices and a continuous performance profile remain unmeasured.

## Visual review

The fold moves high rock formations in world space while angular reflections break up the skyline. The time slip blends two recent unprocessed frames, sampled about 95 ms apart, along curved lines. A ten-second cycle drives these effects. The final approach eases them out for the capture. The HUD is composited separately. A preference for reduced motion suppresses both passes.
