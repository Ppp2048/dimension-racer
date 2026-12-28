# Drift Delirium vehicle preview

See [current cockpit, pause and sound checks](REVIEW.md). Older test records below describe prior revisions.

Use Node 24 and Git LFS. Pull LFS objects before building. This branch contains the Lost Ages preview, the [garage](garage/README.md), [vehicle intake](VEHICLE-SOURCES.md), [sound and handling notes](series/DRIVING.md), and five sets of integration files. The other world branches stay independent.

For each entry in connections/pins.json, make a separate clean checkout of the indicated branch and commit. Run `python3 connections/install.py alpine /path/to/alpine-checkout` here, substituting the world key and corresponding repository root for each. This copies shared vehicles and runtime code into the target experiment. Keep [Zonda credits](public/ZONDA-CREDITS.txt) with every distribution. Use npm ci in each experiment with its own lockfile, or in the checkout root for Paper and Wilds. Run node prepare.mjs in Wilds before building.

From each respective experiment use the following commands. Serve the builds on the listed ports with Vite preview, allowing both localhost and 127.0.0.1 on loopback. Use the same --outDir as the build where specified. Ports and origins matter for handoffs.

- 5198 Alpine  `VITE_CELESTIAL_URL=http://localhost:5197/ npm run build -- --config series.config.mjs --outDir temp/series`
- 5197 Celestial  `VITE_GLITCH_URL=http://127.0.0.1:5195/ npm run build`
- 5195 Glitch  `VITE_LOST_AGES_URL=http://127.0.0.1:5260/ npm run build -- --outDir captures/paper-tour`
- 5260 Paper  `../../node_modules/.bin/tsc -p tsconfig.json --noEmit && VITE_LOST_AGES_URL=http://localhost:5196/ ../../node_modules/.bin/vite build`
- 5196 Lost Ages  `VITE_WILDS_URL=http://127.0.0.1:5250/ npm run build`
- 5250 Wilds  `../../node_modules/.bin/tsc -p tsconfig.json --noEmit && ../../node_modules/.bin/vite build`

For dev servers instead of builds, put the same variable in an ignored `.env.development.local` file inside each experiment. Without it a world ends its route on the finish menu and never opens the next one.

- Celestial  `VITE_GLITCH_URL=http://127.0.0.1:5195/`
- Glitch  `VITE_LOST_AGES_URL=http://127.0.0.1:5260/`
- Paper  `VITE_LOST_AGES_URL=http://localhost:5196/`
- Lost Ages  `VITE_WILDS_URL=http://127.0.0.1:5250/`
- Alpine  `VITE_CELESTIAL_URL=http://localhost:5197/`

The garage's world picker and each world's Change world button use the local ports above during development. For a published build, set every address: `VITE_ALPINE_URL`, `VITE_CELESTIAL_URL`, `VITE_GLITCH_URL`, `VITE_PAPER_URL`, `VITE_LOST_AGES_URL` and `VITE_WILDS_URL` when building the garage, and `VITE_GARAGE_URL` when building each world.


Each world loads the next one while you drive. Two things keep that smooth:

- Every Vite config sends `Origin-Agent-Cluster: ?1` (series/own-process.mjs), which asks the browser to run each world in its own process. A web host for a published build must send the same header over HTTPS, and each world needs an origin of its own (a subdomain, not a folder). Restart a dev server that was started before its vite.config.mjs existed.
- For browsers that ignore the header, series/patient.js loads the waiting world in small steps. A world opened directly still loads at full speed.

Start the garage and relay per its README. Run node series/drive-matrix.mjs here against the previews, and node garage/join.test.mjs to check shared Alpine entry. Run node --test series/*.test.js for isolated dynamics and tuning. These do not measure full-route collision fidelity. The return to Alpine reloads the host to free nested renderers.

## Blender sources

Run Blender in background with script art/fleet/build.py and arguments after -- of OUTPUT_DIRECTORY --collection. This creates the original bodies and a donor Zonda. Copy the generated zonda.blend to cockpit-donor.blend in that output directory. Run art/fleet/adapt_zonda.py per its header with the authorized Govind B Raj GLB to create the final Zonda. Use art/fleet/studio.py with arguments OUTPUT_DIRECTORY all for inspection views. The generated donor alone is not the release car.

Design study included [CG Fast Track](https://www.cgfasttrack.com/tutorials/blender-car-series-vol-1-modeling), [Forza customization](https://forza.net/news/forza-horizon-6-sandbox), [Koenigsegg](https://www.koenigsegg.com/technical-specifications-jesko-attack), [Pagani](https://www.pagani.com/zonda-r/), [Toyota](https://www.toyota.com/content/dam/toyota/brochures/pdf/2021/gr-supra_ebrochure.pdf), [Mustang brochure](https://www.motorologist.com/wp-content/uploads/1969-Ford-Mustang-brochure.pdf) and [Lamborghini](https://www.lamborghini.com/models/aventador/aventador-svj-roadster). Model proportions and cabins are estimates. Enpix and Forza video metadata were accessible but footage and transcripts were not verified. No X workflow was independently confirmed.

## Previous verification record at 7963f92

Paper and Wilds also require npm ci inside experiments/jolt-vehicle-integration. Install in each respective checkout. These instructions target the separate local experiment previews. Reinstallation from clean clones has not been tested.

- [48 drive-start samples](series/drive-results.csv) from desktop Chrome at 960 by 540. Values use each world's displayed units, with Alpine reporting km/h via diagnostics. The script accelerates past 16, taps right for 180 ms, captures the screen, releases throttle and holds brake for 650 ms. Every recorded speed decreased by more than two units. These are short smoke tests. No stopping-distance comparison is implied. Initial runs with Paper simulation disabled or Wilds input sent before setup completed timed out. The final script uses live Paper and waits for Wilds to finish loading. The table combines the successful trials and reruns.
- Run node garage/rig.test.mjs for the browser GLB inspection. Eight vehicles passed four wheel and rotor checks each, including steering, caliper orientation, tail brightness and headlamp emission. This tests the shared rig in isolation. It does not compare shadows or photometry in six scenes.
- Garage load and selection passed for 14 entries. Two local clients loaded each other's vehicles after joining Alpine from the garage. A separate Lost Ages drive exercised peer movement, steering, braking and disconnect. Internet networking and player impacts remain open.
- Segment checks covered carbon through the third Alpine tunnel and a shortcut to the Celestial finale, carbon from Glitch through Paper to Lost Ages, Zonda into Wilds, and carbon from standalone Wilds to Alpine via controlled replay (node garage/circuit.test.mjs). The nested final return, every vehicle through every portal, and one uninterrupted complete lap remain unverified.
- The 57 series tests include isolated dynamics simulations. The actual routes still use different physics implementations. Full-impact and handling parity, real-world engine sound fidelity, device performance and authentic interior geometry remain open. The Zonda F sound study is a proxy for the R.

Run art/fleet/plates.py with Python and ReportLab using the studio output folder, archived before renders and browser screenshot directory as its three arguments. The pre-revision models and working Blender files are retained locally.
## Previous running gear checks

The builds use the new [running gear](art/fleet/rolling.py), [braking adapters](series/tyres.mjs) and [impact model](series/damage.js). See [vehicle intake](VEHICLE-SOURCES.md) for rights and original design decisions. No additional third-party wheel models were imported.

- [Portal results](series/loop-results.json) come from eight individual continuous Chrome sessions. Run OUT=captures/full-loop node garage/full-loop.mjs. Each car entered all five subsequent worlds with its ID intact and returned to Alpine. This uses checkpoints, shortened video playback and accelerated frame clocks. Wilds reloads the host and the test presses the accelerator again. This does not establish continuous speed, real-time frame pacing or uninterrupted manual laps.
- [Landscape touch results](series/touch-results.csv) cover the revised builds. Set TOUCH=1 and run node series/drive-matrix.mjs. Chrome emulates 844 by 390 CSS pixels at 2x. Pedals use touch input. Steering uses a keyboard tap. Values are local HUD units, except Alpine diagnostics use km/h. Speed fell between throttle release and a reading 650 ms into braking. Device GPU performance and real touchscreen steering remain untested.
- [Stopping distances in metres](series/stop-metres.csv) are from node series/brake-study.mjs. A separate 120 Hz flat dynamics model uses a 100 km/h initial speed. These are estimates, not road tests. The six games have distinct native physics. Alpine keeps its existing weight transfer and thermal model. Paper and Wilds use Jolt contact loads. Sand also models water and storm effects.
- The [carbon family specifications](https://www.koenigsegg.com/technical-specifications-jesko-attack) guided nominal 265/325 mm stagger and 20/21 inch rims. Rolling pivots stay fixed for animation. The [Zonda R](https://www.pagani.com/zonda-r/) retains the adapted source wheels. Mass and power estimates now target the R, allowing for an occupied car. Mustang all-disc running gear is a restomod. The AMG uses slicks with slotted rotors. Drilled rotor is a legacy material key even on solid and slotted variants.
- node garage/rig.test.mjs exercised the eight GLBs in Chrome. Checks include all steering pivots, rotating rotor attachment, fixed caliper orientation, lamp response, subthreshold impacts, repeated hits, side and rear strikes, cabin isolation and repair. Deformation is local visual mesh displacement. There is no soft-body simulation, detached panel system, cross-portal dent persistence, synced rival damage or crash-test validation. Paper and Wilds infer contact direction from impulse.
- [Recording credit](public/ENGINE-CREDITS.txt) covers the filtered Aventador sample. node series/recording.test.mjs verified a looping 1.17 second buffer and changing playback rate in Glitch, Celestial and Lost Ages. Other cars use procedural voices or native world audio. No exact trim or listening match is claimed.
- The [garage guide](garage/README.md) describes TLS deployment. Two local browser peers passed join, drive and disconnect checks. Encrypted socket tests ran separately. No public host was launched.

## Driving, sound and full screen (26 December 2026)

- `series/cars.js` holds the figures for each real car and `series/physics.js` the tyre and weight model. Celestial Divide, Glitched Reality and Lost Ages run on it. `series/road-cars.js` and `series/tyres.mjs` give the same figures to Alpine Pass, the Unfinished World and Living Wilds, which keep their own solvers.
- Weight splits for the Zonda, Daytona, Porsche and AMG, and every hybrid value, are estimates.
- Driving help is in the shared pause menu under Settings. Each world only lists the helps its solver supports.
- `series/road-voice.js` makes tyre, gearbox and turbo sounds from noise and tones. No recordings were added.
- `series/fullscreen.js` fills the screen on the player's first key or click. Browsers leave it on every page change, so the next key brings it back.
- `series/steady.js` draws a smaller picture while frames arrive late. It cannot make up for another program that fills the graphics chip: during a Blender render the worlds measured roughly 15 to 30 frames a second, with it on or off, and 60 in the gaps.
- `src/passage.js` is the tunnel from the pharaoh's mouth to Living Wilds. It grows for as long as the next world is loading, up to 22 seconds.
- `series/loading/film.mp4` is the loading film: 14.4 seconds, 1920 by 1080 at 30 frames a second, silent, 6.2 MB, all of it captured from the game. `series/loading.js` starts it in the world being loaded. Players who ask for reduced motion or less data keep the still picture. The home screen (`garage/film.js`) also starts with it, then changes to `garage/film-4k.mp4` (3840 by 2160, 23.1 MB) on wide screens when the first film arrived in under four seconds.
