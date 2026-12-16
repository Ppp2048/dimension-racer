# Dimension Racer · Handling Lab

Local playable A/B test built on Stage 2. [Report](PHASE-3-REPORT.md) · [Performance data](performance.json) · [DSP data](dsp-results.json) · [Source ledger](PROVENANCE.md)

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

## Try a matched pair

1. Choose **A**, **Sweeping bend**, **Free drive** and a sound mode. Select **Start run**. Hold W for guided driving or use F to switch to manual.
2. Press Esc for the summary. **Export A** saves JSON. Choose **Setup**, leave the section and audio unchanged, select **B** and **Replay recorded A** under Driver. Start again. Both cars now get the exact same tick inputs. The summary identifies matched inputs and backend.
3. Use **Controlled replay** for the scripted section. To match graph junction commands exactly, replay the first run's recording. The built-in route policy consults the current edge and can issue its next choice on a different tick. **Restart A/B** starts a fresh session in the current driver mode. It never switches a moving chassis.
4. **Import trace** loads an exported file as a driver. Only the section and controls are replayed. Choose the desired car and audio engine. The lab retains the latest recording per car in memory until reload, so export before replacing one. Live drives stop after two minutes or at the synthetic strip bounds (4–170 m). The circuit is the continuous driving option.

**Controls** · WASD or arrows to drive and reverse, Space handbrake, Shift nitro, F assist, 1–4 junction choices, R recover, C camera, L lamps, M map, V mute, Esc pause. Live mode accepts the Stage 1 standard gamepad and simultaneous touch pedals/steering. Setup and pause provide mixer and help. During replay, driving inputs are locked. A hidden tab, focus loss or a gap over one second pauses the run. Powers, gears and RPM follow the existing presentation, including its arcade nitro and estimated gearbox. No portal transitions in this lab.

**Audio** · Flat-six runs a native worklet, Original uses the existing layered mixer, Off creates no context. Both handling buttons share the current setting. Fallback is indicated in the HUD. V mutes output without disabling processing. Use Off to measure without sound.

## Validation

From the playable directory after building, run sequentially. The browser test and benchmark each manage a local preview on port 5221. The DSP test writes only when DSP_REPORT is set. Output files are created exclusively.

```powershell
node ../../../node_modules/@playwright/test/cli.js test --config playwright.config.mjs
$env:DSP_REPORT = "$env:TEMP/dsp-$([guid]::NewGuid()).json"
node --test dsp.test.mjs
node bench.mjs "$env:TEMP/handling-$([guid]::NewGuid()).json"
```

[Stage 2 regression instructions](../PHYSICS-REPORT.md) cover the separate pinned reference checkout and older suites. No new dependencies or root script changes. All Phase 3 files live here, so removing this directory does not change the other entries.
