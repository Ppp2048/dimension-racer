# Drift Delirium · Garage

Use Node 24. Install the parent experiment's dependencies with `npm ci`, then run `npm ci` inside this directory. The parent folder supplies Three.js, Playwright, Vite, fonts and the vehicle assets in `public`. Start the game previews before entering a drive.

- Run `npm run relay` in one terminal and `npm run dev` in another.
- Open [the garage](http://127.0.0.1:5271/). Drag to orbit, scroll to zoom, use the arrow keys or vehicle list, and inspect the front wheel or isolated cabin where available. Driver opens a seated dashboard view inside the full car. Listen plays the two recorded layers and shows the donor in the credit link.
- **Drive solo** launches the selected model. All nine cars start in Alpine Pass on port 5198, or in any world picked from the map.
- Built games hide the room code and **Join drive** until online play is released. Build with `VITE_ROOMS=1` to show them. The development server always does.
- For a shared local drive use the same room code and starting world in two windows and select **Join drive**. The relay only shares poses between clients in the same world. Rooms are case insensitive, have eight slots, and expire on the last disconnect.
- Run `npm test` for socket isolation and peer-state tests, `npm run build` for a static build and `npm run verify` against the running preview for the loading screen, model selection and room URL checks. The last check ends at navigation. Test actual driving separately.

## Remote driving sessions

Without configuration the relay binds only to 127.0.0.1:5272. HTTP previews on localhost or 127.0.0.1 connect there by default. Hosted pages without a configured endpoint show a relay-unconfigured badge when joining. Solo play requires no relay.

To connect computers over the internet, run one relay on a reachable server with Node 24, a DNS name and a trusted certificate for that name. Copy relay.mjs, fleet.js, package.json and package-lock.json there and run `npm ci --omit=dev`. Allow the selected TCP port through the firewall. Use a non-root process, keep PEM files off the web root and restrict the key to that process. The following example uses placeholder values.

```sh
export RELAY_HOST=0.0.0.0 RELAY_PORT=5272
export RELAY_CERT=/etc/dimension/fullchain.pem RELAY_KEY=/etc/dimension/privkey.pem
export RELAY_ORIGINS='https://alpine.example,https://celestial.example,https://glitch.example,https://paper.example,https://sand.example,https://wilds.example'
node relay.mjs
```

List exact browser origins, including any non-default ports, without a trailing slash. Only the origins serving the driving frames need to be listed. If friends use their own local preview builds with a shared remote relay, the corresponding allowed origins for the default layout are `http://127.0.0.1:5198,http://localhost:5197,http://127.0.0.1:5195,http://127.0.0.1:5260,http://localhost:5196,http://127.0.0.1:5196,http://127.0.0.1:5250`. Verify `curl -f https://relay.example:5272/health` from the client network. Restart after renewing certificates.

On each build machine, export `VITE_RELAY_URL=wss://relay.example:5272/` **before building every world**, then restart previews with the new builds. Keep this value public and free of credentials. The endpoint is a deployment setting and cannot be overridden by a shared room link. Configure the driving pages' connect-src policy to allow the relay if they have a Content Security Policy. Hosting the game itself separately also requires replacing any local navigation origins and configuring the embedding permissions for the world frames.

Test with two machines in the same world. Enter a common random room code, select different cars and join. Check for a 2 / 8 badge, separate by more than five metres, turn, brake and compare positions. Close a tab and verify the count returns to one. Each world has its own room namespace. Rejoining after a disconnect uses exponential backoff. A closed or full room does not take over local input.

This is pose synchronization for casual sessions. Players transmit vehicle state up to about 30 times per second. Local simulation remains authoritative for each driver's own car. The server enforces selected vehicle IDs, bounded messages, per-peer forwarding limits, 256 concurrent WebSockets and eight participants per room and world. The room code and browser origin checks do not authenticate individual players. Keep access restricted to the playtest group, avoid logging invitation query strings and use one relay replica. There is no ranking authority, server-side anti-cheat or peer collision resolution.

Run `npm test` with OpenSSL available for local socket and encrypted transport checks. The encrypted check generates a short-lived certificate inside a temporary directory, trusts it only in the test clients, and tests allowed and rejected origins, bidirectional state and capacity. This does not verify a public deployment.

## Design notes

The garage uses a timber-lined studio, louvred doors, a reflective turntable, and a baked environment probe from the room itself. Directional lighting and a contact shadow support close inspection. The loading screen shows an Alpine in-game photo with measured model transfer and a final render step. The first model load controls dismissal. The automated loading check holds the network response until the graphic is visible.

The [official Forza Horizon 6 FAQ](https://support.forza.net/hc/en-us/articles/48409181275539-Forza-Horizon-6-FAQ) supplied showroom feature context. The [Houzz gallery](https://www.houzz.com/photos/query/luxury-car-garage) was accessible in text form. The [start clip](https://www.youtube.com/shorts/i7xkoXWZBiE) and [garage video](https://www.youtube.com/watch?v=Sf5nDoo2QI0) were unavailable to this review. No claim of a frame match is made.

For two driving clients in Lost Ages, run `node drive.test.mjs` with the relay active. The test starts a temporary Vite server, drives separate browser contexts, checks both selected car meshes and moving wheels, and verifies steering, brake lights and departure. To exercise a stock scene before wiring, use `ATTACH=1 node drive.test.mjs`, which adds a Vite-only hook. This isolated run does not certify the built deployment. A room badge shows connected occupancy. Cars at the same spawn are hidden until separated by five metres.

## In-place vehicle changes

Pause during free drive and select the current car tile. Pick a vehicle to load it into the paused scene, then resume. All nine cars are available on every route. In Alpine the Porsche keeps that world's own body and cabin. Standard race restrictions are unchanged.

Run `node garage/live-swap.mjs` from the experiment directory with the six previews running. It compares page start time and HUD speed across selections, verifies the chosen vehicle and audio responses, and resumes on the same page. Use `SWAPS=1 OUT=captures/swap-tour node garage/full-loop.mjs carbon` for accelerated portal checkpoints with a different choice in each stage.

## Phone controller
Choose Phone in the garage, or Phone controller in any pause menu, and scan the code. `phone-relay.mjs` starts with the garage.
The game talks to it on 127.0.0.1:5273; phones on the same Wi-Fi open port 5274 over HTTPS with a certificate made on this computer,
so the phone warns once. Only driving and menu messages pass, and only with the ten-character code.
When published, run `phone-relay.mjs` on a small always-on server with `PORT`, `PHONE_PAGE` and `PHONE_ORIGINS`, and build the worlds with `VITE_PHONE_RELAY`.
Phones that open the game itself are asked to use a bigger screen; `?touch` skips that for testing.

## Name and logo
`../series/brand.js` draws Drift Delirium's logo. After a change, run `node ../brand/build.mjs`.

## Cabins, pedals and lamps

Each car has its own cabin, built by `art/cabins/build.py` in Blender into `public/cabins/<car>.bin` and lit by `series/cabin`. Press C until the view reaches the driver's seat. The dials show the real speed, revs and gear.

`series/pedals.js` keeps brake (S or down arrow) and reverse (X) apart in every world. The phone has a Reverse button beside Drift, and a gamepad uses its left bumper. With the Alpine manual gearbox, X still shifts up.

`series/lamps.js` finds each car's head and tail lamps and adds reversing lamps. `series/air.js` lays the beams and the brake glow on the road in Celestial Divide, Glitched Reality and Lost Ages.
