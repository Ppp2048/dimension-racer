# Drift Delirium · 04 Lost Ages

A fictional Egyptian kingdom after the black hole. Drive 3,000 metres north across open dunes to the chamber inside the pharaoh’s mouth. Follow the gold arrow between the pennants. The minimap draws a path around monuments, triangles mark pyramids and orange circles follow moving dust funnels. Steering is free across the 550 m basin. The ground, vehicle suspension angles, tyre tracks and obstacles use the same height field.

## Play

From the repository root on the Lost Ages branch, use Node 24 and Git LFS.

```sh
git lfs pull --include="experiments/04-lost-ages/**"
cd experiments/04-lost-ages
npm ci
npm test
npm run build
npm run preview -- --port 5196
```

Press W to accelerate, A and D to steer, Space to slide, S to brake and X to reverse. The brake holds the car once it has stopped. R returns you to the last landmark. C changes the camera, from behind the car to the driver's seat, M toggles audio, H hides the HUD and Esc pauses. The pause menu includes shortcuts for a sandstorm, the camel crossing and the final gate. Landscape touch controls include a drift button.

## Crossing guide

| Distance | Landmark | Driving cue |
| --- | --- | --- |
| 0–500 m | The royal gate | Aim between the pennants under the high bridge. |
| 500–1,160 m | Sea of sand | Ease off in the wind. At the 882 m crest, steer around the walking camel or let it pass. The car slows automatically if it gets too close. |
| 1,160–1,650 m | Colossi | Watch for crosswinds at the gap between the statues. |
| 1,650–2,280 m | River and citadel | The river on the left is shallow enough to cross. Water increases drag. |
| 2,280–2,835 m | Sentinels | Pass under the broken span and turn toward the face. |
| 2,835–3,000 m | Mouth of the sun | Align with the stone ramp. The seal starts descending at 143 m and is clear by 52 m. |

The guide floods a four-metre grid outwards from the central corridor and checks candidate shortcuts against the rotated building footprints. It recomputes a way back when you leave the route. The arrow points to the next clear waypoint. The distance is straight-line distance to the finish. Wind and the walking animal are moving hazards and need driver judgment.

## Direction and assets

This fictional kingdom mixes eras and uses original architecture. [Denis Villeneuve’s discussion of desert architecture](https://www.architecturaldigest.com/video/watch/behind-the-frame-denis-villeneuve-breaks-down-the-sets-of-dune-part-three) informed the thick bastions and shaded air intakes. [Raynault’s Gods of Egypt breakdown](https://www.raynault.com/projects/gods-of-egypt/) informed the river view. The asymmetric dune crests, wind-blown sheets and tyre spray are separate layers, drawing on [DNEG’s discussion of sand effects](https://www.dneg.com/news/return-to-arrakis-for-a-closer-look-at-our-work-on-dune-part-two) and [ILM’s account of The Mummy](https://vfxblog.com/2017/06/05/the-mummy-1999-vfx/). Fourteen funnels share their centres with the physics and map. Gusts lower grip and the tyres regain traction gradually. The stone and sand use [Poly Haven textures](public/NOTICES.txt).

[Colossi](art/colossi.py) builds the gate, movable seal, sphinx and standing pharaoh with ambient occlusion baked into vertex colours. [Camel](art/camel.py) voxel-remeshes the animal. Its giant scale is fictional. The [in-game gait](src/walker.js) uses the [same-side pacing described by San Diego Zoo](https://animals.sandiegozoo.org/animals/camel) and adjusts each pad to the live terrain. The pyramid meshes share three limestone profiles at two detail levels.

The terrain uses asymmetric dunes, fine wind ripples and low-angle shadows beyond the vehicle shadow camera. [Liwa Oasis](https://commons.wikimedia.org/wiki/Category:Dunes_of_Liwa_Oasis) informed the curving crests. [ArchDaily’s study of desert architecture](https://www.archdaily.com/1015062/the-architecture-of-dune-leveraging-the-past-to-create-a-myth-of-the-future) informed the sloped walls, narrow intakes and shaded galleries. Human-sized doors and watchfires give the larger towers scale. Following [Greig Fraser’s description of eclipse lighting](https://www.arrirental.com/en/about/overview/news/interview-on-dune-part-two-with-greig-fraser-acs-asc), the red light only appears near the river at 1,750 m.

The horizon worker computes the elevation grid, directional occlusion and six levels and variants of pyramid masonry while Glitched Reality is running. Serve the worker with the bundled scripts. When the black hole hands over the car, the first 1.82 seconds reveal the live valley through an amber lens. The opening respects reduced motion and does not replay on reset.

To regenerate the GLBs from the experiment directory with Blender 5.3, run these sequentially. They replace public/colossi.glb, public/walker.glb and public/dromedary.glb respectively. The old monuments and earlier architectural study are preserved.

```sh
GLTFPACK="$PWD/node_modules/.bin/gltfpack" blender -b --python-exit-code 1 -P art/colossi.py
blender -b --python-exit-code 1 -P art/camel.py
blender -b --python-exit-code 1 -P art/mantle.py
```

The last script sculpts and grooms the original walker and packs its coat with meshoptimizer. The mane follows the same limb and body deformation as the hide. The stride clock also places dust and contact prints at ground height. The game loads dromedary.glb.

## Validation

`npm test` checks the gate mesh, resets and finish at 30, 60 and 120 Hz, slide response, seal travel, camel clearance and recovery paths. Run `GAME_URL=http://127.0.0.1:5196/ npm run verify` with Chrome and the preview running for the HUD, camel warning, turn guidance, reset, touch, drift and finish tests. In a short stationary Chrome test on Apple M4 Pro via ANGLE Metal, the 48-frame mean intervals were 16.6 ms at 720p and 16.4 ms at 1080p. Phones were emulated. Continuous frame rate on other devices remains unmeasured.

## The pharaoh’s mouth

The linked build preloads the Flooded Kingdom after 1,950 m. Crossing the centre of the open mouth at 3,000 m transfers speed, the held controls, chase view, units and mute preference. Living Wilds receives the selected model, wheel travel, speed, camera pose relative to the body, field of view and instruments. The view settles into its own chase rig over 2.5 seconds. A failed preload returns to the results and restart menu. The original standalone finish remains available by building without VITE_WILDS_URL.

With the linked previews running, use `node verify-wilds.mjs`, `TOUCH=1 node verify-wilds.mjs` and `FAIL=1 node verify-wilds.mjs` to check both input paths and offline recovery. Run the earlier `npm run verify` on the standalone build.

## Clock portal arrival

A linked Unfinished World sends `arrival=paper` with the selected vehicle. Lost Ages draws the first frame using the incoming speed, wheel travel, RPM, gear and car-relative camera before acknowledging it to the clock. The lens settles over 1.9 seconds (0.6 with reduced motion). Sand drag eases away excess speed. The older direct rift entry still uses its own emergence effect.

## Six separate checkouts

Keep each build in its own checkout. Start the Living Wilds preview first, then build and serve Lost Ages. For the linked Tour, configure the other environments in their respective experiment directories as follows. Install dependencies and hydrate LFS in each project first.

| Branch | Build command | Preview port |
| --- | --- | --- |
| codex/05-living-wilds | Follow experiments/wilds-journey/README.md, linked arrival | 5250 |
| codex/04-lost-ages | `VITE_WILDS_URL=http://127.0.0.1:5250/ npm run build` | 5196 |
| codex/04-paper-passage | From experiments/04-unfinished-world run `VITE_LOST_AGES_URL=http://localhost:5196/ ../../node_modules/.bin/vite build` | 5260 |
| codex/03-glitched-reality | `VITE_LOST_AGES_URL=http://127.0.0.1:5260/ npm run build` | 5195 |
| codex/02-celestial-divide-3km | `VITE_GLITCH_URL=http://127.0.0.1:5195/ npm run build` | 5197 |
| codex/01-alpine-strada | `VITE_CELESTIAL_URL=http://localhost:5197/ npm run build` | 5198 |

Use `npm run preview -- --port PORT --strictPort` for the numbered environments. For Unfinished World run `../../node_modules/.bin/vite preview --host 127.0.0.1 --port 5260 --strictPort` from the same directory as its build. Open the [Alpine start](http://127.0.0.1:5198/). Tour prepares the next world in a hidden frame while you drive. The next clock starts only after the crossing. Keep holding W to drive through. The Alpine car crosses into Celestial. The active Glitched Reality vehicle continues through the paper chapter to Lost Ages. The desert garage can change the vehicle before Living Wilds. If the browser blocks autoplay, tap or press a driving control to resume sound. The initial page stays open, so allow framing and use the default referrer policy or send the referring origin. The standalone builds omit the next URL and retain their own finish menus. There is no merge into the production application.

### Vehicle studio

Pause with Escape and choose **Vehicle**. Changing the vehicle replaces any preloaded forest before the crossing. Use **Approach pharaoh’s mouth** to try the handoff quickly. A direct link can specify `?vehicle=rift`, `kestrel`, `vesper`, `porsche`, `gt` or `car`. The older numeric car IDs 0–2 still work. The three additions are exterior models with animated wheel rigs and lighting. They retain each world's handling and collision model.

From this directory with Blender 5.3, Chrome and the npm dependencies installed, regenerate the concept sheets, editable models, game files and studio views with

```sh
mkdir -p captures/fleet
node art/fleet/sheets.mjs captures/fleet
blender -b --factory-startup --python-exit-code 1 -P art/fleet/build.py -- captures/fleet
blender -b --factory-startup --python-exit-code 1 -P art/fleet/render.py -- captures/fleet
node art/fleet/sheets.mjs captures/fleet --renders
```

The design table gives nominal body and axle dimensions in metres, excluding accessories. Research links appear in the table and on each sheet. Keep the generated GLBs identical in this experiment's public directory and the Wilds experiment's assets/drive directory. Keep native Blender files local. With both previews running, `VEHICLE=rift node verify-wilds.mjs` checks the garage, transition, map, accelerator release and pause cycle. Add `TOUCH=1` for landscape touch input. Use `PRELOAD=1 VEHICLE=rift node verify-wilds.mjs` for a late switch and a coasting wide-camera entry.
