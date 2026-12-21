# Dimension SP · Celestial Divide

This standalone Asgard course runs 3 km from the entry bridge to Last Gate. It opens directly in free drive. Progress and time trial records use a separate browser storage key for this course.

## Entering from Alpine

When the matching Alpine 01 build on codex/01-alpine-strada enters through tunnel three, the current Strada vehicle occupies garage slot one for that session. The source supplies geometry and paint data during preload, followed by the live car and camera pose at the exit. Only the expected parent window and origin may supply these messages. Direct play and the other two garage slots retain their local cars.

The linked hero car uses Alpine's Motor vertex and fragment shaders, lamp hardcoat, original bead and grain maps, and active Corsa wing. Water, grit, dampness and lamp strength come from the last Alpine frame. Celestial supplies its own sunlight, depth shadow, local environment probe and display grade. The cockpit instruments and collision damage stay in Alpine. The film retains its recorded vehicle.

The [included MIT license](STRADA-LICENSE.txt) covers the source and assets. Hydrate Git LFS for public/strada before building. The deployed world uses local, reviewed code. To refresh it, run `node tools/sync-strada.mjs /path/to/01-alpine-strada` with Node 24 after installing dependencies in both experiments. The sync compares the generated GLSL against all three original cars. Review any intentional changes to the shader hashes in tests/strada.test.js, then run the linked Alpine crossing check to verify the actual WebGL submissions including lamp covers.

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

In Tour, storm light builds from 2,630 m. The final 228 m have open steel rails, inset lights and a wet deck. The last 1.56 seconds of camera travel put the car 94 m from the portal at 34 m/s, regardless of approach speed. The simulation holds while the deck continues moving through a 220 ms dissolve.

The WebGL display pass samples the opening frame of the local video for the Porsche's rear surfaces and upper clouds, using the scene depth, the vehicle transform and the camera direction. Geometry, reflections, the sky volume and the portal remain live. This requires a decoded opening frame and a floating-point render target. The game can still play the film without the projection. Other selected vehicles remain yours on both sides of the clip. The engine fades into the soundtrack and the game eases into the film's aspect ratio. The 848 × 480, 24 fps footage has a fixed car, camera, lightning and crash. Reduced motion limits the game effects and the transition. The film itself still contains flashes and fast motion. Use Pause → Skip cinematic to bypass it.

The supplied film reveals airborne Zeus at about 10 seconds. He releases the trident around 23 seconds and strikes the car around 30.7 seconds. Linked Tour opens Glitched Reality over the gold vortex at 36.86 seconds, just before the film cuts to green islands. The exit camera moves into the vortex without stretching the image. The edges of the vortex move beyond the frame during this push. A soft opening reveals the next course under the last echoes of the portal. Reduced motion uses a short dissolve. Standalone Tour plays all 43.04 seconds and offers **Replay finale** at the results. A missing file, rejected playback or four seconds without progress triggers an in-engine crossing. An impact already seen in the clip is never replayed. If the receiving course fails to load, the results menu offers another drive.

### Packaging and checks

The original video and stereo audio live in `public/last-gate.mp4` under Git LFS. Before building, pull the LFS assets as described above. Run `npm test` to check the file digest and timing. Serve the built `dist/last-gate.mp4` as `video/mp4` with byte-range support. The player resolves the file relative to the game, including on a subpath.

With Chrome installed and the linked Glitched Reality preview running at port 5195, build and serve this course in one terminal.

```sh
VITE_GLITCH_URL=http://127.0.0.1:5195/ npm run build
npm run preview -- --port 5197 --strictPort
```

In a second terminal run `node tools/last-gate.mjs`. Set `GAME_URL` to change the starting URL. The test checks two entry speeds, landscape and rotated touch layouts, audio levels, pause, restart, skip, playback faults and control after landing. The desktop pass uses normal playback speed.

Run `node tools/gate-route.mjs` to drive the full course from the start with accelerated simulation timestamps. It checks all four waypoints and verifies that the film plays once at Last Gate in Tour and never during a race or a time trial.

Run `node tools/gate-match.mjs` against the linked preview to compare the rendered Porsche and the film at 848 × 480. This separate visual check holds the film at time zero with zero opacity. It measures the strongest horizontal red line across the rear lamp and the mean absolute difference across RGB channels. The metrics catch framing and palette drift. Review the moving handoff as well, since a still comparison cannot detect changes in velocity.
