# Vehicle audio validation · 16 December 2026

[Recorded drive](drive.wav) · [Telemetry and levels](validation.json) · [Performance data](performance.json) · [Inventory and reproduction](README.md)

## What was checked

- Root build, five route checks and both Chromium smoke tests passed. The standalone Jolt build, four physics checks and browser drive passed. The presentation build and seven Playwright tests passed, including the missing-model fallback and dimension transfer.
- [Audio tests](../tests/audio.spec.ts) checked all 29 clips for energy, headroom and seam size. Every seam step was smaller than the maximum adjacent step inside its clip. This is a coarse discontinuity screen.
- Chrome drove the Porsche on Living Wilds, seed 2048, with real key events. No mixer existed before Enter. The test sampled telemetry and tapped the output after the compressor with a test-only AudioWorklet. The WAV contains a mono fold-down of the browser signal, 48 kHz, 16-bit. No microphone, output-device capture or post normalization.
- The first run exposed an initial silent interval around 1.8 s while synthesizing clips. The revised menu precomputes the PCM in a worker. In the saved run the first audible sample arrived 0.223 s into the tap. This is not a click-to-speaker latency measurement. A slow worker can still delay first sound.
- The 11.435 s capture peaked at 0.850 full scale. The largest step was 0.243. The quietest 50 ms block in the active test window measured 0.044 RMS. The window starts after signal onset and ends half a second before the impact checkpoint to allow for tap alignment. It excludes deliberate mute, pause and shutdown. The test verified suspension, unmute, mixer persistence and shutdown separately.
- Listening review found an audible crank, idle, rising revs, gear cuts, lift, softer cabin, tyre scrub, impact and rundown. No obvious loop clicks or unintended interruptions were heard. Brief cuts near the end correspond to V twice and pausing before End drive. The starter and high revs still sound synthesized. No claim of recorded 911 authenticity, headphone spatial validation, stereo peak safety at every setting or a guarantee against device underruns.

| Checkpoint | Observed response |
| --- | --- |
| Idle | 900 RPM in neutral, load zero, no spool |
| Acceleration | 8.05 m/s at the shift into second, 6,020 RPM during the drop, load 0.801, road, wind and turbo active |
| Release | Load fell to 0.060, valve and exhaust events registered |
| S brake | Brake value 0.804 at 6.44 m/s |
| Cockpit | Engine cutoff moved from 9,800 to 1,430 Hz, then back outside |
| Manual slide | Handbrake plus steering produced normalized slip 0.124 and tyre gain 0.111 at the sampled instant |
| Barrier | One impact, four total shifts and two valve events by the collision checkpoint |

These are discrete snapshots of a shared estimated powertrain. RPM and gear are not independent physical sensors. Audio events are consumed once per rendered frame, so high frame times add delay even though physics runs at 120 Hz.

## Performance

Intel Core i7-1255U, 15.72 GiB usable RAM, Intel Iris Xe via ANGLE D3D11, Windows 11 Home Single Language, Chrome 158.0.8127.108 headless. Balanced power plan observed. [Measurement script](measure.mjs) uses separate pages, waits two seconds after loading and holds W for nine seconds. Same Porsche, chase camera, assist, default weather and seed. The test-only recorder was absent. The presentation caps the WebGL buffer at 1280 × 720 for both windows. These results do not measure native 1080p rendering.

| Window | Sound | FPS | Mean ms | P95 ms | Main thread % | Mean Web Audio render capacity |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 | Off | 16.83 | 59.43 | 133.4 | 22.95 | — |
| 1280 × 720 | On | 11.29 | 88.56 | 150.2 | 19.87 | 0.203 |
| 1920 × 1080 | On | 10.15 | 98.55 | 149.9 | 19.44 | 0.214 |
| 1920 × 1080 | Off | 10.39 | 96.28 | 166.7 | 17.47 | — |

Main thread is CDP thread-tick TaskDuration divided by wall time. It excludes other threads, including the audio renderer. Chrome's Web Audio renderCapacity is a fraction of the available audio render interval. Across 15 samples per active run, maxima were 0.402 and 0.343. None of those samples exceeded the render interval. This is not total CPU utilization.

The first pass before final gain and preload adjustments gave 11.82 / 11.51 FPS off/on at 720p and 11.22 / 9.49 at the larger window. Performance varied substantially even with audio disabled. Both passes fell short of the frame targets. The final 720p difference merits investigation, but one short run per configuration with uncontrolled background load cannot establish a stable cost. Repeat foreground trials on a quiet laptop, compare equivalent routes and inspect audio thread traces before performance sign-off. No graphics, physics or environment settings were reduced to improve these readings.
