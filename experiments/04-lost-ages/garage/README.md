# Dimension SP · Garage

Use Node 24. Install the parent experiment's dependencies with `npm ci`, then run `npm ci` inside this directory. The parent folder supplies Three.js, Playwright, Vite, fonts and the vehicle assets in `public`. Start the game previews before entering a drive.

- Run `npm run relay` in one terminal and `npm run dev` in another.
- Open [the garage](http://127.0.0.1:5271/). Drag to orbit, scroll to zoom, use the arrow keys or vehicle list, and inspect the front wheel or isolated cabin where available.
- **Drive solo** launches the selected model. The eight additions start in Alpine Pass on port 5198. The six legacy entries start in Lost Ages on port 5196.
- For a shared local drive use the same room code and starting world in two windows and select **Join drive**. The relay only shares poses between clients in the same world. Rooms are case insensitive, have eight slots, and expire on the last disconnect.
- Run `npm test` for socket isolation and peer-state tests, `npm run build` for a static build and `npm run verify` against the running preview for the loading screen, model selection and room URL checks. The last check ends at navigation. Test actual driving separately.

The relay listens only on 127.0.0.1:5272. Its message format is specified in relay.mjs. It is a local development service for visual multiplayer. It does not establish authority over race results, host internet sessions or resolve peer collisions.

## Design notes

The garage uses a timber-lined studio, louvred doors, a reflective turntable, and a baked environment probe from the room itself. Directional lighting and a contact shadow support close inspection. The loading graphic is an original Alpine dusk illustration. The first model load controls dismissal. The automated loading check holds the network response until the graphic is visible.

The [official Forza Horizon 6 FAQ](https://support.forza.net/hc/en-us/articles/48409181275539-Forza-Horizon-6-FAQ) supplied showroom feature context. The [Houzz gallery](https://www.houzz.com/photos/query/luxury-car-garage) was accessible in text form. The [start clip](https://www.youtube.com/shorts/i7xkoXWZBiE) and [garage video](https://www.youtube.com/watch?v=Sf5nDoo2QI0) were unavailable to this review. No claim of a frame match is made.

For two driving clients in Lost Ages, run `node drive.test.mjs` with the relay active. The test starts a temporary Vite server, drives separate browser contexts, checks both selected car meshes and moving wheels, and verifies steering, brake lights and departure. To exercise a stock scene before wiring, use `ATTACH=1 node drive.test.mjs`, which adds a Vite-only hook. This isolated run does not certify the built deployment. A room badge shows connected occupancy. Cars at the same spawn are hidden until separated by five metres.
