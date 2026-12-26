# Dimension SP · 01 Alpine Pass · 3 km

Drive 3.00 km through Fir Basin, Mirror Lake and Granite Ridge. The third tunnel retains its lightning and coloured ribbons. This standalone course finishes at the tunnel exit. The three timed sectors end at 885 m, 1,878 m and 3,000 m. Start Tunnel 03 practice at 2,630 m for the final 370 m. Saved progress and best times use a storage key specific to the 3 km variant.

## Play

From this directory with Node 22.12+ and a WebGL 2 browser, run `npm ci` and `npm run dev`. Open the local URL printed by Vite. For offline play, run `npm run portable` and open `play/Dimension SP.html`.

Use **WASD** or the arrow keys to drive. **Space** applies the handbrake, **R** recovers the car and **C** cycles cameras. Press **Esc** for the garage, time trial, race, route map or Tunnel 03 practice. Phones use landscape touch controls.

## Verify

Run `npm test` for simulation and asset checks. After `npm run portable`, run `npm run verify:drive` and `npm run verify:trial` with Google Chrome installed. These check desktop and emulated touch controls, the offline route through all three tunnels, sector results and restart. Screenshots go to `captures/`.

## Assets

Runtime geometry, textures and credits live in [public](public/NOTICES.txt). No Blender project is required to play. Optional generators in `art/` document the original Blender and texture workflows. Run `node art/alpine-scans.mjs` with curl and cwebp before rebuilding the geology in Blender. The Porsche exporter needs the separately supplied Blender source. The road generator accepts original Poly Haven maps. The authored skyline and vegetation atlases are included as runtime images.

## Branch handoff

On a pointer-only clone, run `git lfs pull --include="experiments/01-alpine-pass/**"` from the repository root first. The reviewed editable Geology, Velocity and Obsidian scenes live in `art/*.shared.blend`. The other environments are separate development branches. The shared game entry point stays unchanged until integration.

## Optional Tour link

Set `VITE_CELESTIAL_URL` to the next environment's URL when building the game. Tour prepares the linked world in a hidden frame while you drive and hands over the vehicle, camera, units, motion and sound settings at the finish. Keep W held to drive through. The browser must allow framing and sending the referring origin. Leave it unset for a standalone finish menu. Time trials and races always stop at the results.

With all four linked preview servers running as documented in Lost Ages, run `node tools/journey.mjs` to check the full crossing in Chrome with accelerated timestamps. The test starts at `http://127.0.0.1:5198/` by default.

Use `node tools/journey-touch.mjs` to check a continuous press of Go from Tunnel 03 practice through Egypt, release the throttle and check the landscape layout after rotating the emulated phone.
