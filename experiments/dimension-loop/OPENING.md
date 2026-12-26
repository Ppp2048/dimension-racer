# Midnight Pass and ten engine mixes

[Play the linked Tour](http://127.0.0.1:5283/) · [Silent film](midnight.mp4) · [Home](evidence-opening/title.jpg) · [Tunnel](evidence-opening/tunnel.jpg) · [Portrait](evidence-opening/portrait.jpg) · [Garage loading](evidence-opening/opening-garage.jpg)

## Opening

The Porsche is the Tour’s existing 911 Turbo S. [reel.mjs](reel.mjs) builds an original blue-hour mountain pass in Three.js with a cable bridge, lit tunnel, reflected road surface and moving light sources. It uses the packed car, its wheel pivots and a reflection probe. The shot sequence moves from a tracking view to a roadside fly-by, a high dive into the tunnel and a low front-quarter view. The tracking view straddles the loop point. No footage from another game or music is included.

[shoot.mjs](shoot.mjs) captures two motion samples for each encoded frame. The 12-second silent H.264 film has 360 frames at 1600 × 900, 30 fps and 15,790,115 bytes. Its duration allows the tracking shot to continue through the loop. The source preview’s 11-second still-image zoom remains separate. The host serves the video directly with byte ranges. Its Three.js set is only used during capture.

The interactive **Dimension Racer** screen keeps its controls. On the default Valdora start the labels change to **Grand Tour / 01 — 06**, **Dimension SP**, **Alpine Pass** and **Opening Garage** while the same video continues. Other starts name the chosen destination. Text is live HTML. The video has no baked-in lettering. Loading never waits for the film. The host releases the decoder on the first playable frame. Reduce motion uses the opening still. Inspection links skip film playback.

## Compare the engines

[Listen to all ten](evidence-opening/engines.mp3) · [Recording authors, source links and licences](fleet/3c683b8/ENGINE-CREDITS.txt) · [Original donors and limitations](ENGINES.md)

In the garage, use **T** or **Test sound** for a 5.5-second audition with two pulls and two releases. On the road, accelerate, steer and hold **Space** briefly. The engine responds to measured lateral slip, contact, speed and throttle. A stationary handbrake or a coasting slide alone does not trigger the flare. The host uses elapsed audio time to let the pitch settle on grip recovery. Shifts cut the flare and a downshift can blip the throttle. The effect changes the private audio packet only. Jolt, the driver’s controls, gear state and dashboard are unchanged.

The 45-second comparison uses a separate identical input sweep for each car. Each slot has idle, acceleration, a simulated powered slide, lift-off and a short gap. Chrome captured one channel of the 48 kHz Web Audio mix directly after master gain, without road or tyre noise. The default engine and master levels are 88 and 78. Peak values below are absolute PCM amplitudes before conversion to MP3. The sweep is a listening aid, distinct from the live driving check.

| Start | Vehicle | Sound direction | Peak |
| ---: | --- | --- | ---: |
| 0.0 s | Porsche 911 Turbo S | Flat-six worklet, controlled flare and short recovery | 0.295 |
| 4.5 s | Obsidian GT | Original synthetic V8 plus uneven bank pulses and stronger upper harmonics | 0.345 |
| 9.0 s | Koenigsegg Carbon | Fast turbo response and a quick return to grip | 0.223 |
| 13.5 s | 1969 Ford Mustang Mach 1 | Low growl, longer coast and a steadier section of the upper take | 0.386 |
| 18.0 s | Pagani Zonda R | Higher intake presence and fast recovery | 0.226 |
| 22.5 s | Toyota GR Supra Widebody | Straight-six body, second take reserved for lift-off pops | 0.251 |
| 27.0 s | Lamborghini Aventador Roadster | Strong middle harmonics and sharper overrun | 0.252 |
| 31.5 s | Mercedes-AMG GT3 | Low-mid emphasis with the repeated throttle sweep trimmed | 0.374 |
| 36.0 s | All-Terrain Hybrid Concept | Restrained pitch rise, electric layer and filtered idle to suppress speech | 0.175 |
| 40.5 s | Ferrari Daytona SP3 | High register, more upper harmonics and a shorter upper loop | 0.292 |

[engines.mjs](engines.mjs) works on decoded samples. Loop boundaries overlap for 18 ms. Pitch anchors were tuned using spectral peaks in the supplied WAVs. The new filters shape intake presence and body resonance, while power, shift cut, grip and lift-off change the mix. The 16 original files remain intact. The credits linked above apply to these trimmed, filtered, pitch-shifted and blended recordings and the comparison clip.

The profiles are artistic settings. Reference points included the [Jesko’s 8,500 rpm limit](https://www.koenigsegg.com/technical-specifications-jesko-attack), the [AMG GT3’s naturally aspirated V8](https://customerracing.mercedes-amg.com/en/mercedes-amg-gt3), the [Zonda R](https://www.pagani.com/zonda-r/) and the [Daytona SP3’s 9,500 rpm limit](https://www.ferrari.com/content/dam/ferrari-fcom/news/corporate/2025/07/pdf/CS_Ferrari_Daytona_SP3_Tailor_Made_auction_gbr.pdf#page=4). Several recordings come from related models and two voices are synthesized. These settings cannot establish an exact acoustic match to the real cars.

## Checks

- Inspected the four camera angles, the timeline seam, the actual home and loading pages, and portrait framing. Chrome checked play, seek, loop, reduced motion, direct startup and release at garage entry. A delayed first document in the test made loading observable. No delay is added to the game.
- Tested the menu at five viewport sizes, keyboard and swipe selection, settings, fullscreen and ignition. The ten-car browser test samples idle and rev levels, loop rates, swap during playback, mute restoration, acceleration and pause. It does not measure physical speakers.
- Both packed drivers built and passed TypeScript checks. All 25 Tour checks passed including 12 audio response tests. Asset setup verified 14 shared scenes. The environment checker passed all five worlds. Root build, five route tests and two browser tests passed. Vite still reports large chunks.
- A [live slide](evidence-opening/drift.json) in Valdora reached full lateral slip under power. The voice rose and settled after releasing the throttle. The host worklet reported zero block gaps. [Garage samples](evidence-opening/mix.json) show both recorded layers loaded for all eight recorded models.

### Native cockpit observations

[Raw intervals](evidence-opening/native.json) use Chrome 159.0.8154.108 on the i7-1255U, 16 GB, Iris Xe through ANGLE D3D11. Each run measures five seconds of HUD submissions starting at 20 m in Valdora with the Koenigsegg, native resolution and audio enabled. The inspection link bypasses the title. At these settings 1080p falls below 60 fps. These are short samples of driving after startup, with no guarantee of physical display or speaker timing.

| Resolution | Frames | FPS | Median ms | p95 ms | Max ms | Worklet block gaps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 | 300 | 60 | 16.7 | 16.9 | 17.3 | 0 |
| 1920 × 1080 | 225 | 45 | 16.9 | 33.8 | 50.0 | 0 |

### Reproduce

Use Node 24, the existing dependencies and hydrated Git LFS files. Start a fresh Tour server so it can serve MP4 byte ranges. The main app is unchanged.

```powershell
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5283
```

Run checks in another shell from the linked checkout.

```powershell
$env:TOUR_PORT='5283'
node --test experiments/dimension-loop/response.test.mjs
node experiments/dimension-loop/opening.test.mjs
node experiments/dimension-loop/grid.test.mjs
node experiments/dimension-loop/engines.test.mjs
node experiments/dimension-loop/drift-sound.mjs
node experiments/dimension-loop/engine-drive.mjs
```

For a new film capture, run `node experiments/dimension-loop/shoot.mjs` for inspection stills, then add `--render` for a full encode with FFmpeg. The script writes candidates to `test-results/opening/`. Review the film and poster before publishing new assets.
