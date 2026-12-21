# The clock passage

The optional linked route runs from Glitched Reality through Unfinished World to Lost Ages. The black hole wipes the scene to a blank sheet. The Porsche and the city acquire ink and paper details. The clock at 3,840 m restores colour and leads into Egypt. The existing pharaoh exit still leads to Living Wilds. Legacy experiment numbers remain unchanged.

## Reproduce the local preview

Use Node 24 and separate hydrated checkouts. Follow each experiment's dependency instructions first. For this chapter install the root dependencies and both physics packages as described in README.md. The original standalone chapter and reviewed art remain on codex/unfinished-world.

1. Start the Living Wilds preview on port 5250 and the linked Lost Ages preview on port 5196. The latter should be built with `VITE_WILDS_URL=http://127.0.0.1:5250/`.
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

The receiving page checks the embedding origin and source window. Keep the referrer origin and allow frames. The paper simulation stays stopped behind the black hole until the parent sends the entry message. At the clock the chapter waits for the preloaded desert to signal readiness and uses its existing moving rift entrance. If loading fails, the player can restart. A direct URL without the linked parent or tour flag retains the original page navigation.

The three physics engines remain independent. The paper chapter uses its own Porsche and simulated approach under the flash. The desert uses its existing speed conversion. Do not expect identical wheel poses or velocity across the portals. Browser autoplay settings can require another key press for audio.

## Checks on this preview

Chrome at 1280 × 720 completed the drive from **Approach black hole** with W held, including the clock exit and accelerator release, pause and resume in Lost Ages. The test observed 103 mph on the desert HUD shortly after arrival. The pause caused by loading Egypt during the second jump was resolved in this run by isolating the local preview origins, preloading at 2,350 m and limiting foreground catch-up to 100 ms. A hidden tab or lost focus still pauses the drive.

Run `node tour-restart.mjs` with the exact preview addresses above for a separate failure check. In an 844 × 390 touch viewport, the deterministic test drove to the clock, simulated a failed destination and restarted the chapter. This does not measure physical phone performance.
