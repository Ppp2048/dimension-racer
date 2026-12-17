# Dimension SP · 01 Alpine Pass

Drive 1.80 km through Fir Basin and Mirror Lake. The third tunnel retains its lightning and coloured ribbons. This standalone course finishes at the tunnel exit. Its two timed sectors split at 885 m and 1,800 m. Saved progress and best times use an Alpine-only storage key.

## Play

From this directory with Node 22.12+ and a WebGL 2 browser, run `npm ci` and `npm run dev`. Open the local URL printed by Vite. For offline play, run `npm run portable` and open `play/Dimension SP.html`.

Use **WASD** or the arrow keys to drive. **Space** applies the handbrake, **R** recovers the car and **C** cycles cameras. Press **Esc** for the garage, time trial, race, route map or Tunnel 03 practice. Phones use landscape touch controls.

## Verify

Run `npm test` for simulation and asset checks. After `npm run portable`, run `npm run verify:drive` and `npm run verify:trial` with Google Chrome installed. These check desktop and emulated touch controls, the offline route through all three tunnels, sector results and restart. Screenshots go to `captures/`.

## Assets

Runtime geometry, textures and credits live in [public](public/NOTICES.txt). No Blender project is required to play. Optional generators in `art/` document the original Blender and texture workflows. Run `node art/alpine-scans.mjs` with curl and cwebp before rebuilding the geology in Blender. The Porsche exporter needs the separately supplied Blender source. The road generator accepts original Poly Haven maps. The authored skyline and vegetation atlases are included as runtime images.

## Branch handoff

On a pointer-only clone, run `git lfs pull --include="experiments/01-alpine-pass/**"` from the repository root first. The reviewed editable Geology, Velocity and Obsidian scenes live in `art/*.shared.blend`. The other environments are separate development branches. The shared game entry point stays unchanged until integration.
