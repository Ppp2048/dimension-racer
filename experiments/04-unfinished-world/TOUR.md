# The clock passage

The optional linked route runs from Glitched Reality through Unfinished World to Lost Ages. The black hole wipes the scene to a blank sheet. The selected car and the city acquire ink and paper details. The clock at 3,840 m restores colour and leads into Egypt. The existing pharaoh exit still leads to Living Wilds. Legacy experiment numbers remain unchanged.

## Reproduce the local preview

Use Node 24 and separate hydrated checkouts. Follow each experiment's dependency instructions first. For this chapter install the root dependencies and both physics packages as described in README.md. The original standalone chapter and reviewed art remain on codex/unfinished-world.

1. Start the Living Wilds preview on port 5250 and the linked Lost Ages preview on port 5196. Use codex/04-lost-ages with the clock arrival handler. It should be built with `VITE_WILDS_URL=http://127.0.0.1:5250/`.
2. In experiments/04-unfinished-world on codex/04-paper-passage run

```sh
VITE_LOST_AGES_URL=http://localhost:5196/ ../../node_modules/.bin/vite build
../../node_modules/.bin/vite preview --host 127.0.0.1 --port 5260 --strictPort
```

3. In experiments/03-glitched-reality on codex/03-glitched-reality, create a separate preview. The upstream variable names the immediate successor.

```sh
VITE_LOST_AGES_URL=http://127.0.0.1:5260/ npm run build -- --outDir captures/paper-tour
npm run preview -- --outDir captures/paper-tour --port 5195 --strictPort
```

4. Open http://127.0.0.1:5195/ and choose **Pause → Approach black hole**. Hold W. For a shorter start open http://127.0.0.1:5260/?tour=1 and choose **Begin drive**. To verify both edges run `node tour.mjs` in the paper chapter with Chrome installed. It writes screenshots only to ignored work/tour.

## How the crossings work

The receiving page checks the embedding origin and source window. Keep the referrer origin and allow frames. Only the immediate successor preloads. The paper simulation stays stopped until the black hole sends a moving arrival. At the whiteout the paper car takes the incoming speed, gear, RPM, wheel travel and camera mode. Its suspension starts on a settled patch at 93 m. The first 710 m gradually restore the body finish. The car is the same GLB throughout. [Model credits](drive/CREDITS.txt) and font licenses are in the drive folder.

Use **M** or tap the radar to see the whole course. The radar draws its centreline from the one-metre samples used for driving and marks the city's placed structures. The full map highlights the remaining route to the clock. Held keyboard inputs and a held accelerator touch cross both gates. Release the original touch to coast. Browser autoplay policy may require a gesture to enable audio.

At 2,350 m the page prepares Lost Ages. At the clock it sends the driver's settings, vehicle, motion and car-relative lens. The fade waits for the first moving frame from the desert. Its normal chase camera takes over in 1.9 seconds or 0.6 with reduced motion. The engines have different suspension, grip and speed limits. Each handoff transfers visible state while the destination runs its own simulation. A failed chapter offers a restart. Without a linked parent or tour flag the optional destination still uses standalone navigation.

## Browser checks

Run from this directory with the previews above. Results and optional silent recordings go under ignored `work/`.

```sh
node tour.mjs
TOUCH=1 VEHICLE=1 RECORD=1 node tour.mjs
node tour-map.mjs
node tour-restart.mjs
```

The driving test checks both crossings, the car, wheel and engine state, throttle release, the desert garage selection and pause/resume. The map check samples all six models, opens the route by touch and keyboard and checks the HUD at the start, terraces and clock. The failure test simulates an unavailable desert and restarts the drive.

### Linked preview results

Chrome completed the drive with the Porsche and Obsidian at 1280 × 720 using W, and Velocity at 844 × 390 with touch emulation. The black hole delivered 83 m/s and the clock sent 65.46 m/s in the held-throttle runs. Lifting the original touch left the desert in play and reduced speed from 234 to 212 km/h in 600 ms. The pause menu still selected Velocity. The simulated failure exposed Restart and returned to play.

The dashboard check passed on all six cars. Short 60-frame chase samples around the terraces averaged 16.7 ms between callbacks at 1280 × 720 with the Porsche and 1920 × 1080 with Obsidian on Apple M4 Pro via ANGLE Metal. They do not measure sustained performance, shader warm-up or a physical phone. Audio was not evaluated.
