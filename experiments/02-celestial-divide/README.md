# Dimension SP · Celestial Divide

This standalone Asgard course runs 3 km from the entry bridge to Last Gate. It opens directly in free drive. Progress and time trial records use a separate browser storage key for this course.

## Play

Run these commands from this directory with Node.js 22.12+ and npm.

```sh
npm ci
npm run dev -- --port 5189 --strictPort
```

Open [the local game](http://127.0.0.1:5189/) in a WebGL 2 browser. Drive with WASD or the arrow keys. Space operates the handbrake, R recovers the car and C cycles cameras. Press Esc to open the route map, switch cars, start a road race or run a four-sector time trial. The map offers free-drive starts at 0, 750, 1500 and 2250 m. Turn phones sideways for touch controls.

## Verify and build

Run `npm test` for driving, geometry and lighting checks. Run `npm run build` and serve the resulting `dist/` directory over HTTP, or use `npm run preview`. The runtime uses the packaged assets in `public/`.

## Optional authoring

To regenerate the two architectural kits, run these commands with Blender on PATH. The scripts produce editable scenes and uncompressed meshes, then Meshoptimizer packs the runtime files.

```sh
blender -b --factory-startup --python-exit-code 1 -P art/citadel.py
blender -b --factory-startup --python-exit-code 1 -P art/citadel.py -- --wards
npm run pack:architecture
```

To refresh the eight navigation images, keep the development server running on port 5189 and run `npm run survey` in a second terminal with Chrome installed. The survey renders the route meshes from above and at an angle.

Other recipes in `art/` include surface generation with NumPy, Pillow and SciPy, vehicle conversion, terrain preparation and occlusion baking. The Porsche conversion requires the creator's source scene. The geology recipe expects Poly Haven glTF downloads under `captures/research/<asset>/<asset>.gltf`. These inputs are separate from the runtime files. See [asset and software credits](public/NOTICES.txt) and [vehicle attribution](art/Porsche-Credits.txt).

## Branch handoff

On a pointer-only clone, run `git lfs pull --include="experiments/02-celestial-divide/**"` from the repository root first. Editable building, district, geology and original vehicle scenes are provided in `art/*.shared.blend`. Keep generated working files separate. Integration into the main game is deferred.

## Optional Tour link

Set `VITE_GLITCH_URL` to the next environment's URL when building the game. Tour prepares the linked world in a hidden frame while you drive and hands over the vehicle, camera, units, motion and sound settings at the finish. Keep W held to drive through. The browser must allow framing and sending the referring origin. Leave it unset for a standalone finish menu. Time trials and races always stop at the results.

## Last Gate

In free drive, follow the causeway to 2,842 m or open Pause and select **Last Gate**. The shortcut starts a moving car 45 metres before the reveal. Pause still works during the shot. Select the shortcut again to replay, or reload Celestial Divide after a linked crossing. Races and time trials retain normal driving and results.

The 6.63 second shot follows the bridge tangent, recentres the car and moves from chase to a wider view. The original bronze figure braces and draws back with the three-pronged lance in its right hand. Release occurs at 4.22 seconds and the strike at 5.34. The strike launches the car along the final span. A linked Tour opens Glitched Reality through the gate. The receiving world controls the final camera settle. The reduced motion setting suppresses the flash, shockwave, shake and airborne roll. The sound toggle controls the electrical rise and thunder.

The [Artemision Bronze](https://en.wikipedia.org/wiki/Artemision_Bronze) informed the stance only. Its identification and lost implement are uncertain. The lighting brief drew on [K.K. Lee’s Young Zeus](https://www.artstation.com/artwork/Z22wN). The portal layers a procedural membrane, existing ring geometry and the live destination, inspired by [Framestore’s account of portal compositing](https://www.framestore.com/work/doctor-strange-multiverse-madness?language=en). The figure, trident and effects are generated in Three.js.

Run `node tools/last-gate.mjs` against a linked build on port 5197 for the arrival, pause, replay and reduced-motion checks. Set GAME_URL to override the server.
