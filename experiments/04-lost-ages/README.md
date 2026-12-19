# Dimension SP · 04 Lost Ages

A fictional Egyptian kingdom after the black hole. Drive 3,000 metres north across open dunes to the chamber inside the pharaoh’s mouth. The gold dot points toward the gate, triangles mark pyramids and orange circles follow moving dust funnels. Steering is free across the 550 m basin. The ground, vehicle suspension angles, tyre tracks and obstacles use the same height field.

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

Press W to accelerate, A and D to steer, Space to slide and S to brake or reverse. R returns you to the last landmark. C toggles the wide camera, M toggles audio, H hides the HUD and Esc pauses. The pause menu includes shortcuts for a sandstorm and the final gate. Landscape touch controls include a drift button.

## Direction and assets

A pale, sunlit crossing follows the dark collapse. The first colossi frame the distant pyramids. Wind changes the driver's velocity and carries sand across the view. Dense ranks of monuments return only at the end, where the rising face becomes the finish. The setting combines Egyptian motifs across eras and is fictional.

The [ILM interview about The Mummy](https://vfxblog.com/2017/06/05/the-mummy-1999-vfx/) describes controlling emission and combining sand elements. Here, 14 parametric funnels share their positions with steering and navigation. Airborne dust and tyre spray use separate instanced geometry and particle passes. The stone and sand use [Poly Haven textures](public/NOTICES.txt).

[Blender source](art/monuments.py) builds Gate, Sphinx and Pharaoh. To regenerate the runtime mesh locally, run `GLTFPACK="$PWD/node_modules/.bin/gltfpack" blender -b --python-exit-code 1 -P art/monuments.py`. This replaces public/monuments.glb. The GLB uses named material groups for shader-projected weathering. The gate is about 65 m tall, with a tested opening, carved throat and inner wall. The earlier architectural study in ../lost-ages remains separate.

## Validation

`npm test` checks the gate mesh, resets and finish at 30, 60 and 120 Hz, slide response, missed approaches and wind. Run `GAME_URL=http://127.0.0.1:5196/ npm run verify` with Chrome and the preview running for the HUD, touch, drift and finish tests. In a short stationary Chrome test on Apple M4 Pro via ANGLE Metal, the 48-frame mean intervals were 16.4 ms at 720p and 16.5 ms at 1080p. Phones were emulated. Continuous frame rate on other devices remains unmeasured.

## Four separate checkouts

Keep each build in its own checkout. Build and serve this one first. For the linked Tour, configure the other environments in their respective experiment directories as follows. Install dependencies and hydrate LFS in each project first.

| Branch | Build command | Preview port |
| --- | --- | --- |
| codex/03-glitched-reality | `VITE_LOST_AGES_URL=http://127.0.0.1:5196/ npm run build` | 5195 |
| codex/02-celestial-divide-3km | `VITE_GLITCH_URL=http://127.0.0.1:5195/ npm run build` | 5197 |
| codex/01-alpine-pass-3km | `VITE_CELESTIAL_URL=http://127.0.0.1:5197/ npm run build` | 5198 |

Use `npm run preview -- --port PORT --strictPort` for each build. Open the [Alpine start](http://127.0.0.1:5198/). Each handoff loads a separate page and forwards the vehicle and preferences. Press W again after loading. The standalone builds omit the next URL and retain their own finish menus. There is no merge into the production application.
