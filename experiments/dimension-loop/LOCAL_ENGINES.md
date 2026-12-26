# Five engine recordings for the local Tour

Open the [Tour](http://127.0.0.1:5283/), choose **Open garage**, select a car and press **T** for two throttle pulls. Press **E** to drive. In the Supra, hold **W** through the shift into third and release once the gear has settled. The pressure release responds to boost. A stationary pedal tap should stay quiet.

## Material

| Garage vehicle | Supplied clip | Low and high playback anchors in RPM |
| --- | --- | --- |
| Toyota GR Supra Widebody | Toyota Supra turbo, generation unspecified | 3,520 / 5,520 |
| 1969 Ford Mustang Mach 1 | 2018+ Mustang exhaust comparison | 1,270 / 2,760 |
| Lamborghini Aventador Roadster | Aventador SVJ tunnel run | 2,090 / 5,660 |
| Mercedes-AMG GT3 | AMG GT3 sound mod V0.8 | 3,400 / 6,000 |
| Ferrari Daytona SP3 | SP3 powerslide and limiter | 3,600 / 8,800 |

These are estimated pitch anchors. Trim, microphone, exhaust and even the recording medium differ between sources. The low layers are pitched down for idle. The source clips include moving revs, so the extraction script follows an engine harmonic to steady each loop, levels slow changes in amplitude and overlaps matching waveform phases. The five files supplied with MP3 extensions contain four AAC streams and one MP3. The originals stay untouched.

The garage and all six chapters use one host motor. The selected profile fetches two 24 kHz mono PCM loops. The Supra also loads a filtered 520 ms valve take from 7.34–7.86 s, shaped into the existing 760 ms pressure release. The audio follows RPM, load, slip and throttle without altering physics. All eleven WAVs together total 397,692 bytes. Carbon, Zonda and Hybrid keep their existing recordings. The 911 keeps its worklet and Obsidian keeps its tuned voice.

## Build and sharing

Run these commands at the Tour worktree root with Node 24. The extraction command requires FFmpeg on PATH and the five original files. Run it only to regenerate the private samples. [Cut times and source checksums](cut-takes.mjs) and [installation checks](install-takes.mjs) describe the inputs.

```powershell
node experiments/dimension-loop/cut-takes.mjs "$HOME\Downloads"
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5283
```

The local build reads the ignored `fleet/local-audio/active.json`. It installs the selected WAVs and a credit note in the generated Wilds distribution. Private audio and audition captures are excluded from Git. Redistribution permission for the supplied clips is unverified. Before sharing a build, set `$env:TOUR_SHARED_AUDIO='1'` and run the **full** build again. Keep the same setting for delivery tests. A clean checkout without local samples automatically uses the existing credited recordings. To return to local sound, clear that variable and rebuild.

## Validation

Run the following in a second shell with the packed Tour serving on 5283.

```powershell
Set-Location experiments/dimension-loop
$env:TOUR_PORT='5283'
node --test delivery.test.mjs response.test.mjs
node engines.test.mjs
node pit-entry.test.mjs
```

- The Tour build, both Tour driver type checks, four delivery checks and 17 response checks passed. Delivery compared all eleven WAVs byte for byte over HTTP, checked sample format and levels and verified the packed models. No geometry changed.
- Chrome 159 on Windows, 1280 × 720. The [live audio readings](evidence-local-engines/mix.json) include all ten garage auditions, sample requests and the Daytona driving check. The browser requested 11 private and six existing WAVs. Switching, starting, restoring mute and pausing passed.
- At 1920 × 1080 I recorded and reviewed five **Test sound** auditions from the Web Audio output. The local comparison runs 31 s in table order. Its MP3 peak was −7.3 dBFS. This measurement covers the capture only. Speaker response and full-course frame pacing were outside this sound check.
- The initial Supra test missed some releases. A 109 km/h trigger overlapped the automatic upshift. Telemetry also showed a 381 ms gap under sustained throttle, enough to reset charged boost in the original logic. The [drive check](evidence-local-engines/start.json) now observes gear, shift cut and pedal state. A brief gap under continuing power retains charge. A stale release or release during a shift stays suppressed. All three final Valdora trials produced one 760 ms release each, with no browser errors. Observed full-pedal update gaps peaked at 362, 77 and 105 ms respectively. The saved reading is the last trial. This change protects the sound through short gaps. Render stalls can still occur.
- Production build, five graph checks, two Playwright app tests and the existing asset checks passed. Vite still warns about large JavaScript chunks.
