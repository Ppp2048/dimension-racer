# Dimension SP vehicle preview

Use Node 24 and Git LFS. Pull LFS objects before building. This branch contains the Lost Ages preview, the [garage](garage/README.md), [vehicle intake](VEHICLE-SOURCES.md), [sound and handling notes](series/DRIVING.md), and five sets of integration files. The other world branches stay independent.

For each entry in connections/pins.json, make a separate clean checkout of the indicated branch and commit. Run `python3 connections/install.py alpine /path/to/alpine-checkout` here, substituting the world key and corresponding repository root for each. This copies shared vehicles and runtime code into the target experiment. Keep [Zonda credits](public/ZONDA-CREDITS.txt) with every distribution. Use npm ci in each experiment with its own lockfile, or in the checkout root for Paper and Wilds. Run node prepare.mjs in Wilds before building.

From each respective experiment use the following commands. Serve the builds on the listed ports with Vite preview, allowing both localhost and 127.0.0.1 on loopback. Use the same --outDir as the build where specified. Ports and origins matter for handoffs.

- 5198 Alpine  `VITE_CELESTIAL_URL=http://localhost:5197/ npm run build -- --config series.config.mjs --outDir temp/series`
- 5197 Celestial  `VITE_GLITCH_URL=http://127.0.0.1:5195/ npm run build`
- 5195 Glitch  `VITE_LOST_AGES_URL=http://127.0.0.1:5260/ npm run build -- --outDir captures/paper-tour`
- 5260 Paper  `../../node_modules/.bin/tsc -p tsconfig.json --noEmit && VITE_LOST_AGES_URL=http://localhost:5196/ ../../node_modules/.bin/vite build`
- 5196 Lost Ages  `VITE_WILDS_URL=http://127.0.0.1:5250/ npm run build`
- 5250 Wilds  `../../node_modules/.bin/tsc -p tsconfig.json --noEmit && ../../node_modules/.bin/vite build`

Start the garage and relay per its README. Run node series/drive-matrix.mjs here against the previews, and node garage/join.test.mjs to check shared Alpine entry. Run node --test series/*.test.js for isolated dynamics and tuning. These do not measure full-route collision fidelity. The return to Alpine reloads the host to free nested renderers.

## Blender sources

Run Blender in background with script art/fleet/build.py and arguments after -- of OUTPUT_DIRECTORY --collection. This creates the original bodies and a donor Zonda. Copy the generated zonda.blend to cockpit-donor.blend in that output directory. Run art/fleet/adapt_zonda.py per its header with the authorized Govind B Raj GLB to create the final Zonda. Use art/fleet/studio.py with arguments OUTPUT_DIRECTORY all for inspection views. The generated donor alone is not the release car.

Design study included [CG Fast Track](https://www.cgfasttrack.com/tutorials/blender-car-series-vol-1-modeling), [Forza customization](https://forza.net/news/forza-horizon-6-sandbox), [Koenigsegg](https://www.koenigsegg.com/technical-specifications-jesko-attack), [Pagani](https://www.pagani.com/zonda-r/), [Toyota](https://www.toyota.com/content/dam/toyota/brochures/pdf/2021/gr-supra_ebrochure.pdf), [Mustang brochure](https://www.motorologist.com/wp-content/uploads/1969-Ford-Mustang-brochure.pdf) and [Lamborghini](https://www.lamborghini.com/models/aventador/aventador-svj-roadster). Model proportions and cabins are estimates. Enpix and Forza video metadata were accessible but footage and transcripts were not verified. No X workflow was independently confirmed.
