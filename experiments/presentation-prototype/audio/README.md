# 911 driving audio

[Play the presentation](http://127.0.0.1:5200/) with the server running. Select **Garage → 911 Turbo S** if an older preference selected a different vehicle. Check **Settings → Vehicle audio** if a previous session saved sound off. Enter the game and wait at idle to hear the starter catch. Hold W, lift after an upshift, press S to brake, and steer with Space to slide. C moves into the cabin, V toggles sound. Esc opens Settings or **End drive** for shutdown. Four local sliders mix master, engine, environment and effects. Zero on a slider silences its bus. Turning Vehicle audio off also suspends processing.

The [standalone circuit](../../jolt-vehicle-integration/README.md) shares the same bank and chassis signals. W/S or the corresponding arrow keys activate audio. V toggles sound. Its pause dialog has an expandable mixer and shutdown audition. It has only an exterior camera. Both prototypes share one sound design across garage variants including fallback meshes.

## Sample inventory and rights

All 29 mono clips are original procedural sound design created for Dimension Racer. The source is [bank.ts](bank.ts), using seed 0x9115. No captured Porsche engine, extracted game audio, website recordings, sample packs, AI audio service or third-party samples are used. The generated PCM clips are offered under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Attribution is optional. Suggested credit is “Dimension Racer procedural audio”. This dedication applies only to the synthesized sounds. Vehicle artwork, trademarks, code and dependencies retain their own terms.

| Buffer names | Seconds each | Use |
| --- | ---: | --- |
| coast900, coast1800, coast3000, coast4500, coast6000, coast7200 | 2 | Idle and overrun |
| pull900, pull1800, pull3000, pull4500, pull6000, pull7200 | 2 | Loaded combustion and intake |
| spool | 2 | Turbo whine and intake air |
| road | 3 | Surface rumble with wheel contact |
| tyre, brake | 2 | Lateral slip and rolling brake friction |
| windL, windR | 4 | Decorrelated air rush |
| leaves, ruins, sky, paper, digital | 6 | Living Wilds, Lost Ages, Celestial Divide, Unfinished World, Glitched Reality respectively |
| start, stop | 1.16, 0.91 | Crank, catch and rundown |
| shift, valve, exhaust, impact | 0.27, 0.69, 0.44, 0.72 | Gear engagement, vent, overrun pops and impact |

The first seven rows loop. A 250 ms raised cosine blends overscan into the head of each clip. One-shots have shaped attack and release endpoints. The bank holds 75.19 seconds at 24 kHz, 7,218,240 bytes of float PCM before browser overhead. A one-shot worker prepares data while the menu loads. No AudioContext is created until interaction. The worker transfers buffers once and exits. The browser mixes at its device rate. No downloads or audio permissions are needed.

## Signal path

[Drive](../../jolt-vehicle-integration/drive.ts) publishes the signed pedal after assist. [Powertrain](signal.ts) reads the pedal, velocity, contact count, longitudinal speed, braking, impact and lateral slip every 120 Hz physics tick. It never writes forces. The controller has no crankshaft, gearbox, turbo pressure or ECU torque. The HUD and audio share a virtual six-speed transmission with upshift thresholds at 8, 14, 21, 29 and 38 m/s and downshifts at 78% of those thresholds. Acceleration, contact, pedal and nitro inform the load estimate. A timed cut shapes the shift. Events latch between frames. Reverse follows the signed wheel direction. Actual speed, load and pitch ranges depend on the route and assist.

[Mixer](mixer.ts) uses equal-power weights between adjacent log-RPM anchors and between power and overrun. Each sample has independent combustion pulses, alternating bank delays, resonant modes and stochastic pressure variation. The two nearest pitched voices per load layer follow the same tachometer. Continuous sources are reused. Brief events allocate transient nodes and release them on completion. Smoothed automation, bus fades, impact and relief cooldowns and a master compressor control transitions.

A Three.js AudioListener receives a PositionalAudio source 1.47 m aft of the chassis origin in camera space. The rear source follows the camera transition. In the cabin the engine low-pass moves from 9.8 kHz to 1.43 kHz, effects to 2.3 kHz, and the quieter outside bus to 810 Hz. Tyre, brake and road follow contact. Wind is stereo and speed-dependent. Dimension ambience follows the active course. The road model has no per-material surface classification.

## Reproduce

Use Node 24 and Chrome with the [existing setup](../README.md). Run from experiments/presentation-prototype.

```sh
npm run dev
# From another terminal in the same directory
npm test
node audio/measure.mjs
node audio/export.mjs
```

The optional exporter writes 16-bit WAV inspection copies under test-results/samples. The game consumes the in-memory originals. Playwright clears test-results on its next run. See [validation](VALIDATION.md) for signal checks and machine-specific results.
