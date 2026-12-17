# Dimension Racer · Handling Lab

[Phase 4 report](PHASE-4-REPORT.md) · [Course and car measurements](pass/track-vehicle.json) · [Native performance](pass/native-final.json)

Previous Phase 3 [report](PHASE-3-REPORT.md) · [Performance data](performance.json) · [DSP data](dsp-results.json) · [Source ledger](PROVENANCE.md)

## Launch

Use PowerShell from the repository root with Node 24, Chrome and the existing toolchain. On a new clone install the locked dependencies and hydrate the model first.

```powershell
npm ci
npm ci --prefix experiments/jolt-vehicle-integration
git lfs pull --include="experiments/presentation-prototype/porsche/911.glb"
```

On an installed checkout, run the following from the root.

```powershell
Set-Location experiments/strada-adoption/playable
../../../node_modules/.bin/tsc.cmd
../../../node_modules/.bin/vite.cmd build
../../../node_modules/.bin/vite.cmd preview --port 5220
```

Open [Handling Lab](http://127.0.0.1:5220/). Stop with Ctrl+C. For live edits use `../../../node_modules/.bin/vite.cmd` on the same port. Use localhost or the loopback address for AudioWorklet. The menu identifies the coupe fallback if the GLB is missing. Default buffer size is capped at 720p pixel count. Add `?native&limit=30` to use CSS pixels at DPR 1 with 30 FPS pacing. Other limits are 60 and 0 (unlimited, default). The fixed simulation always uses 120 Hz.

## Drive the new courses

- **Alpine Pass** is the default 3.9 km point-to-point mountain stage. Choose **Free drive**, click **Start run** and hold W. Assist steers and brakes for turns. A/D overrides steering. Press F for full manual control. Use **Controlled replay** for a hands-off pass.
- **Summit speed trial** is a level 6 km strip. Controlled replay applies full throttle and brakes after 5,300 m. Both new tracks use sport gearing with nitro disabled. The other sections retain the earlier powertrain.
- **Living Wilds · Smooth circuit** uses the seed 2048 graph with a smoother vertical profile. The original circuit, shortcut and compact test fixtures remain available.
- Pick **Camera** and **Units** before starting. C cycles Chase → Wide → Hood → Bumper → Cockpit → Chase. Hold Q/E to look left/right and B for rear view. Release to return. Choose km/h with metres or mph with feet. Exports include display values alongside canonical telemetry columns.

## Try a matched pair

1. Choose **A**, **Sweeping bend**, **Free drive** and a sound mode. Select **Start run**. Hold W for guided driving or use F to switch to manual.
2. Press Esc for the summary. **Export A** saves JSON. Choose **Setup**, leave the section and audio unchanged, select **B** and **Replay recorded A** under Driver. Start again. Both cars now get the exact same tick inputs. The summary checks inputs, starting state, track, setup, conditions, timestep, backend and tick count. Both JSON downloads remain available on a mismatch. A full pass can end a tick earlier in one mode. Use the shorter recording for a common window.
3. Use **Controlled replay** for the scripted section. To match graph junction commands exactly, replay the first run's recording. The built-in route policy consults the current edge and can issue its next choice on a different tick. **Restart A/B** starts a fresh session in the current driver mode. It never switches a moving chassis.
4. **Import trace** loads an exported file as a driver. Only the section and controls are replayed. Choose the desired car and audio engine. The lab retains the latest recording per car in memory until reload, so export before replacing one. Live drives stop after four minutes or at the track bounds. The synthetic Phase 3 strips stop at 4–170 m. The circuit is the looping option.

**Controls** · WASD or arrows to drive and reverse, Space handbrake, Shift nitro, F assist, 1–4 junction choices, R recover, C camera, L lamps, M map, V mute, Esc pause. Live mode accepts the Stage 1 standard gamepad and simultaneous touch pedals/steering. Setup and pause provide mixer and help. During replay, driving inputs are locked. A hidden tab, focus loss or a gap over two seconds pauses the run. No portal transitions in this lab.

**Audio** · Flat-six runs a native worklet, Original uses the existing layered mixer, Off creates no context. Both handling buttons share the current setting. Fallback is indicated in the HUD. V mutes output without disabling processing. Use Off to measure without sound.

## Validation

From the playable directory after building, run sequentially. The browser test and benchmark each manage a local preview on port 5221. The DSP test writes only when DSP_REPORT is set. Output files are created exclusively.

```powershell
$env:PASS_REPORT = "$env:TEMP/pass-$([guid]::NewGuid()).json"
node --test pass/verification.test.mjs
node ../../../node_modules/@playwright/test/cli.js test --config playwright.config.mjs
node pass/bench.mjs "$env:TEMP/alpine-$([guid]::NewGuid()).json"
$env:DSP_REPORT = "$env:TEMP/dsp-$([guid]::NewGuid()).json"
node --test dsp.test.mjs
node bench.mjs "$env:TEMP/handling-$([guid]::NewGuid()).json"
```

[Stage 2 regression instructions](../PHYSICS-REPORT.md) cover the separate pinned reference checkout and older suites. No new dependencies or root script changes. The Alpine Pass benchmark takes about three minutes plus setup. It runs Chrome with the Original audio backend, native DPR 1 and no frame cap. The older bench.mjs remains the Phase 3 benchmark.
