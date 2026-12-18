# Dimension SP · 03 Glitched Reality

A standalone Three.js/WebGL 2 drive for the world after Celestial Divide. The route follows Pabak's six surveyed roads for 2,870 m and ends with 158 m of simulated travel during gravitational capture. The three game branches remain separate.

## Run locally

Use Node 24, Git LFS and a WebGL 2 browser. After checking out the branch, run these commands at the repository root.

```sh
git lfs pull --include="experiments/03-glitched-reality/**,experiments/refinement/glitched-reality/v2/Web.glb,experiments/refinement/glitched-reality/v2/Gneiss.png"
cd experiments/03-glitched-reality
npm ci
npm run dev
```

Open [Glitched Reality](http://127.0.0.1:5193/). Use WASD or arrows, Space to slide, R to recover, C to change cameras and Esc for the menu. Phones use horizontal touch controls. For a short preview choose **Esc → Approach black hole** and hold W. The final 98 m of road pull the car in even under braking. Reduced motion in Settings suppresses hard time jumps, image splits and the final camera roll.

## Creative direction

An ancient causeway survives on a world whose crust has lost cohesion. The broken bronze instrument echoes Celestial Divide. A cold raking light picks out exposed mineral strata. Sparse embers rise while rock fragments briefly stop or rewind. The same causeway crosses the bypass a second time as the moon splits further apart.

The source of the collapse appears on the last approach. Crust fragments, rings, the lunar shell, far spans and the car converge on one world-space point. The track stays traversable until the last lift. The final camera lags behind the car so gravity can be seen carrying it across the threshold.

- [ILM's Doctor Strange breakdown](https://www.ilm.com/vfx/dr-strange/) informed the decision to reverse the destruction clock independently of the driver.
- [Framestore's environment breakdown](https://www.framestore.com/work/spider-man-no-way-home?language=en) and [Loki season two](https://www.framestore.com/work/loki-season-2) informed the change from large, coherent forms to scattered matter. Original geometry and effects supply the artwork.
- [NASA's black hole visualization](https://science.nasa.gov/svs/black-hole-with-accretion-disk-visualization/) informs the uneven brightness and folded disc. The shader and capture motion are artistic approximations.
- [NASA's CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) supplies surface detail for the fictional satellite. [Poly Haven's Qwantani sky](https://polyhaven.com/a/qwantani_sunset_puresky) supplies the HDR lighting. See [credits](public/NOTICES.txt).

## Technical handoff

The [survey](src/routes.json) is copied unchanged from [the refined environment](../refinement/glitched-reality/v2/). The runtime reads the existing meshopt and KTX2 road export. It selects the viaduct meshes and replaces the surrounding scenery at runtime. The original scenes, AI studies, survey and earlier previews remain intact. No portal or main-game integration is included.

The editable [Blender kit](art/Rift.shared.blend) contains six fractured rock formations and a two-part ring segment. To regenerate a working file and compressed mesh, run `npm run pack` with Blender 5.3 available as `blender` or set the BLENDER environment variable. It rewrites the local working scene and public/rift.glb. Shared source remains separate. [Runtime placement and materials](src/rift.js) instance these meshes procedurally. [Terrain fragments](src/fracture.js) use the existing scanned landforms.

Run `npm test` for gameplay, mesh attributes and 12,745 surveyed heights. Run `npm run build` for the static site. Run `npm run verify` with the dev server running and Chrome installed, or set GAME_URL to the production preview. This checks browser errors, menu, map, capture, braking, restart and emulated touch. The timing samples measure animation frame intervals at the start. Physical devices and a continuous performance profile remain unmeasured.

## Review · 19 December 2026

The fold moves high rock formations in world space while angular reflections break up the skyline. The time slip blends two recent unprocessed frames, sampled about 95 ms apart, along curved lines. A ten-second cycle drives these effects. The final approach eases them out for the capture. The HUD is composited separately. A preference for reduced motion suppresses both passes.

On an Apple M4 Pro, Chrome via ANGLE Metal, the production build averaged 16.6 ms between animation frames at 1280 × 720 and 17.9 ms at 1920 × 1080 over 48 frames per size in the stationary chase camera. These are short checks. Rendering cost depends on camera, fragment density, and device. The main JavaScript bundle exceeds Vite's default warning threshold.

The repository build, route tests, browser smoke tests, asset setup and checks passed on the base revision. The isolated build passed seven tests and the survey height checker. The production browser check exercised desktop driving and capture, mobile touch emulation and menu navigation. Full game integration remains deferred. Use the sibling experiments on their own branches for Alpine Pass and Celestial Divide.
