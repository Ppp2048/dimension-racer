# Dimension SP | Vehicle and pause review

The pasted checklist is partially complete. These results concern the experimental cars branch and the five companion worktrees. They do not certify the production game. See [installation](CARS.md), [vehicle intake](VEHICLE-SOURCES.md) and [recordings and attribution](public/ENGINE-CREDITS.txt).

## What changed

The active showroom contains eight additions and the existing Porsche. Velocity, Obsidian, Rift 88, Kestrel 27 and Vesper 09 are retired from selection. Their assets and old identifiers remain for saved links and recovery. The prior branch revision is 22e428e. Only one carbon-and-gold Koenigsegg is offered. Exact trim is uncertain. The Porsche uses its earlier implementation and starts in Lost Ages.

Pause shows the current car and opens a photographic grid. The eight new cars are available throughout the circuit. Five stages also offer the legacy Porsche. Celestial, Glitch and Lost Ages exchange the car while paused. Alpine, Paper and Wilds restart the stage after selection to rebuild the solver and audio. Changing vehicles inside nested portal frames with inherited audio or multiplayer is unverified. Existing race and private-drive restrictions still apply. The optional Alpine build uses the tour wordmark, retains its route gallery and leaves the base route untouched. The garage loading shot was captured on Alpine Pass. Model bytes drive the first 90% and initial rendering completes the meter.

## Interior targets and limits

The driver inspection isolates the cockpit. Instrument faces are static. Window frames, the full headliner and moving needles are not demonstrated. Wheel centres and seats are approximations. Cabin materials and instruments are authored in [cabin.py](art/fleet/cabin.py) and [cluster.py](art/fleet/cluster.py). The export now embeds a grain texture for the Mustang. Its Blender noise previously rendered white in the web build. References informed the artwork and do not imply a measured replica.

| Vehicle and design reference | Cabin direction | Recorded donor and limitation |
|---|---|---|
| [1969 Mach 1](https://autoappraisalnetwork.com/media/pdf/1969_ford_mustang_mach_1_90000_Appraisal%20Report.pdf#page=16) | Double brow, wood-faced panels, analogue cluster and drilled spokes | 2021 Mustang Mach 1, different generation and firing character |
| [Koenigsegg carbon](https://www.koenigsegg.com/technical-specifications-jesko-attack) | Compact display, central portrait panel and gold index mark | McLaren P1, different twin-turbo V8 |
| [Zonda R](https://www.pagani.com/zonda-r/) | Shift lights, round vents, competition seat and cage | Huayra V12, turbocharged rather than the R's naturally aspirated engine |
| [GR Supra interpretation](https://pressroom.toyota.com/thrilling-design-2020-gr-supra-inherits-great-design-genes/) | Horizontal fascia, centre tachometer and raised display | Supra A80, earlier inline-six |
| [Aventador Roadster](https://www.lamborghini.com/original/DAM/lamborghini/accessori_originali/brochure/2021/aventador/Accessori_Originali_AVENTADOR_FRENCH.pdf#page=40) | Angular binnacle, toggle console and covered starter | Aventador, trim unknown |
| [AMG GT3 family](https://customerracing.mercedes-amg.com/dam/acr/fahrzeuge/gt3-edition-130y/Mercedes-AMG_GT3_Edition_130Y_Motorsport_EN.pdf/_jcr_content/renditions/original.1723793354680./Mercedes-AMG_GT3_Edition_130Y_Motorsport_EN.pdf#page=9) | Racing wheel with colour switches, cage and shift LEDs | AMG GT road car with aftermarket exhaust, different V8 |
| All-Terrain Hybrid | Original high seating position and control bank | 2017 Acura NSX hybrid proxy for a fictional vehicle |
| [Daytona SP3](https://www.ferrari.com/en-EN/auto/ferrari-daytona-sp3) | Broad blue insert, steering switches and three selector channels | Daytona SP3 with NOVITEC exhaust, modified |

## Acceptance checks

- **Vehicle rendering partially complete.** Eight GLBs use the shared vehicle rig, with world-specific lighting and materials. The Alpine reflection path is not universally ported. Chrome rig assertions covered the steering, rotors, calipers, lamps and local impact response for each model. The Zonda uses an attributed source. Seven are original estimates. There is no verified photorealistic equivalence, livery match, or complete all-angle reference and lighting comparison. See CARS.md for prior Blender research, unavailable video footage and X limitations.
- **Recorded layers integrated.** In Chrome, node series/recording.test.mjs passed 48 direct starts. Each fetched both expected WAVs, started two loop sources and measured a changing rate and signal above threshold on at least one layer. The meter samples before the final mix. Short pitch-shifted loops and the quieter native layer do not reproduce the full engine under every load. No exact stock-trim audio or continuous listening check is claimed.
- **Selection and loading.** Garage verify held the first download, checked dismissal, selected all nine active entries and checked a join URL. Inspection tested Driver and Listen on all eight new cars. Pause checks opened, cancelled, reopened and changed carbon to fastback in six stages. These tests do not cover every possible switch or controller.
- **Physics and portals partially complete.** The experiment suite passed 23 tests and the combined fleet and series suite passed 68, with overlapping coverage. One current carbon checkpoint loop crossed all portals and accelerated again on return. Earlier [eight checkpoint runs](series/loop-results.json), [keyboard samples](series/drive-results.csv) and [touch samples](series/touch-results.csv) predate this change. No unassisted full-length run of each car, hardware phone certification, measured handling calibration, soft-body crash validation or synced damage. Solvers differ by environment.
- **Multiplayer locally tested.** Two Alpine clients loaded their peer cars. A separate Lost Ages test checked bidirectional movement, braking and disconnect. Three relay tests passed. Public hosting, six-world peer continuity and latency under real network conditions remain open.
- **Later features.** No circuit-wide achievements or nitro system was verified or delivered in this pass.
