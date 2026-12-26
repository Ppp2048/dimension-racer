# Tour engines and revised interiors

[Garage](http://127.0.0.1:5282/?car=2) · [Cockpit comparison](evidence-engines/cabins.jpg) · [Recording credits](fleet/3c683b8/ENGINE-CREDITS.txt) · [Zonda attribution](fleet/ZONDA-CREDITS.txt)

Select any of the ten cars in Valdora. **Test sound** or **T** plays 5.5 seconds of idle, throttle and overrun through the driving mix. A paired phone can start and stop it on the laptop. This explicit preview plays even when driving is muted. The driving setting is restored afterwards. A second press, vehicle change, hidden tab or ignition cancels it. **E** starts driving. Cycle **C** four times from Chase for the interior view.

## Source and scope

Imported only the revised eight GLBs and sixteen WAVs plus credits from [cars at 3c683b8](https://github.com/Ppp2048/dimension-racer/tree/3c683b8e973a9ece186aa7c681cfdfc6c4d19417/experiments/04-lost-ages). The files under [fleet/3c683b8](fleet/3c683b8/) match the upstream LFS sizes and SHA-256 digests for `public/<id>.glb` and `series/audio/<id>-{0,1}.wav`. Previous models remain in [fleet](fleet/). The two original Tour vehicles have no revised cabins or recordings in these commits. The Porsche keeps its flat-six worklet. Obsidian uses a separate fictional V8 profile.

| Tour model | Recorded donor | New cockpit details |
| --- | --- | --- |
| Koenigsegg Carbon | McLaren P1 | Gold centre stripe, compact display |
| 1969 Ford Mustang Mach 1 | 2021 Mustang Mach 1 | Wood grain, analogue gauges |
| Pagani Zonda R | Pagani Huayra | Round vents, cage, shift LEDs |
| Toyota GR Supra Widebody | Supra A80 | Raised screen, centre tachometer |
| Aventador Roadster | Aventador | Angular instrument cowl, console switches |
| Mercedes-AMG GT3 | AMG GT with Fi Exhaust | Button wheel, race cage |
| All-Terrain Hybrid Concept | 2017 Acura NSX | Raised seating and terrain display |
| Ferrari Daytona SP3 | Daytona SP3 with NOVITEC exhaust | Blue insert, selector channels |

Several clips represent different vehicles or trims. These are the edited loops supplied on the branch. See [the upstream review](https://github.com/Ppp2048/dimension-racer/blob/3c683b8e973a9ece186aa7c681cfdfc6c4d19417/experiments/04-lost-ages/REVIEW.md) for limitations. The source credits preserve the recordings' authors, links, edits and CC BY versions. The [Zonda source](fleet/ZONDA-CREDITS.txt) is by Govind B Raj. Existing livery and manufacturer clearance questions remain open.

[engines.mjs](engines.mjs) adapts the recording player and harmonic profiles in `series/recordings.js` and `series/sound.js`, the audio redlines from `series/dynamics.js` and the Listen envelope from `garage/main.js`. The Tour host keeps one active voice across chapter handoffs. The selected pair crossfades with RPM and load. A shift reduces gain and the cockpit filters treble. The original worklet still supplies road, contact, tyre and wind effects. The branch voices retain a quiet native drivetrain layer. A failed WAV request leaves the harmonic voice available. The linked desktop host requires Web Audio and AudioWorklet for this mix. The original per-chapter fallback remains available if worklet startup fails.

[vehicle.ts](vehicle.ts) uses the existing Jolt chassis, movable wheels and calipers, lighting and glass controls. The driver view tilts slightly down for the new dashboards with an extra seat adjustment for the AMG. Instrument artwork in the models is static. The driving HUD shows live values. No route, handling or production app changes are part of this import.

## Opening screen for review

The branch animates `public/grand-tour.jpg` with `garage/style.css` and a loading meter in `garage/main.js`. Its 11-second CSS zoom is normally interrupted when the garage is ready. The private approval capture plays the complete zoom with a timed example of the meter. It keeps the original Dimension SP and Alpine Pass labels. The Tour home menu remains unchanged.

## Validation

- Both Tour builds and driver type checks passed on Node 24. The three delivery checks passed alongside ten host, damage, controller and flight checks. The project build, five graph tests, two Playwright smoke tests and environment checks also passed. Vite still flags large chunks.
- Blender 5.2.5 opened each model in a separate empty scene. Each included a chassis, cockpit, four wheel pivots, four calipers, embedded textures and zero animation clips. Steering and wheel motion remain runtime driven.
- Both drivers delivered identical Meshoptimizer files for each car. The eight GLBs total 66,518,576 source bytes and 44,661,192 packed bytes per fleet. The sixteen WAVs occupy 653,504 bytes. The browser requests the current pair only.
- Chrome checked all ten selections, rev and idle output after master gain, playback rates for every WAV pair, changing cars during playback, timed stop, ignition, restored mute, acceleration and pause. [Samples](evidence-engines/mix.json) measure short windows in the audio graph. They cannot verify the speakers or establish an exact real-world sound match.
- A paired Chrome touch session exercised the QR path and the sound control. [Controller](evidence-engines/controller.png) · [Garage](evidence-engines/listening.jpg). A physical handset was not tested.
- A Koenigsegg replay with accelerated presentation timestamps retained both layers and logged zero worklet block gaps at the Celestial, Glitched and Paper checkpoints. [Audio observations](evidence-engines/transfers.json). This checks continuity of the processing graph. Perceived latency was not measured.
- All eight updated cars were driven in Glitched Reality with checks for steering, wheel spin, suspension, brake and headlight states and finite cockpit poses. The [comparison](evidence-engines/cabins.jpg) shows the eight in table order.

### Native Valdora samples

[Timings](evidence-engines/native.json) use the Koenigsegg Carbon, cockpit view and engine audio on an i7-1255U with 16 GB RAM, Iris Xe and Chrome 159.0.8154.108 through ANGLE D3D11. Each run holds W from the start and measures five seconds of submitted HUD frames beginning around 20 m. These short observations include the Tour's normal preload and exclude initial startup. They do not measure physical scanout or all worlds.

| Buffer | Frames | FPS | Median ms | p95 ms | Max ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 | 301 | 60.00 | 16.7 | 16.8 | 17.3 |
| 1920 × 1080 | 250 | 49.51 | 16.7 | 33.6 | 50.5 |

### Reproduce from the linked checkout

Use Node 24, the existing lockfiles and hydrated LFS files. Run the first two commands in one terminal and the remaining checks in another.

```powershell
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5282

$env:TOUR_PORT='5282'
node --test experiments/dimension-loop/delivery.test.mjs
node experiments/dimension-loop/grid.test.mjs
node experiments/dimension-loop/engines.test.mjs
node experiments/dimension-loop/fleet.test.mjs
node experiments/dimension-loop/phone/check.mjs
node experiments/dimension-loop/engine-drive.mjs
$env:TOUR_CAR='2'
node experiments/dimension-loop/travel.mjs cars-bridge 720 2 5282 celestial --portals --thunder
```
