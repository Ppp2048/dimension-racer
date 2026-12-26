# Stage 1 · frame pacing and controls

This local pilot uses the existing Jolt/Porsche presentation, the Living Wilds start and route seed 2048. The [adoption audit](../../docs/STRADA_ADOPTION_MAP.md) explains the scope. No dependency changes. Requires the existing root and Jolt installs, hydrated 911 GLB, Node 24 and Chrome.

Run in PowerShell from the repository root.

```powershell
Set-Location experiments/strada-adoption
../../node_modules/.bin/tsc.cmd
node --test pacing.test.mjs replay.test.mjs
../../node_modules/.bin/vite.cmd build
node ../../node_modules/@playwright/test/cli.js test --config playwright.config.mjs
node bench.mjs
../../node_modules/.bin/vite.cmd
```

The test and benchmark each start their own built preview on 5211. Run them sequentially. The benchmark writes [results.json](results.json). The last command serves the interactive experiment on 5210.

| Entry | Behaviour |
| --- | --- |
| [Adopted, 60 FPS](http://127.0.0.1:5210/) | Default. Original 720p pixel budget. |
| [Adopted, 30 FPS](http://127.0.0.1:5210/?limit=30) | Calmer cadence on capable displays |
| [Adopted, unlimited](http://127.0.0.1:5210/?limit=0) | Input changes without limiting draws |
| [Original](http://127.0.0.1:5210/?original) | Legacy input and every-callback rendering |
| [Original native](http://127.0.0.1:5210/?original&native) / [adopted native](http://127.0.0.1:5210/?native&limit=60) | One buffer pixel per CSS pixel for comparison at DPR 1 |

Enter Game starts the drive. Existing keys remain active, including M map, V mute, F assist, L lights, Shift nitro, C camera, R recovery and 1–4 exits. Standard gamepad controls use left stick, LT/RT, bottom face for handbrake, right bumper for nitro, top face for camera, left face for recovery and D-pad up/right/down/left for choices 1–4. Release controls to neutral when entering, reconnecting or resuming. On touch screens steer with either arrow and press Go with another finger. Slide to Brake without lifting, or pull down to feather. Keyboard aliases remain independent until release.

Only the race draw and HUD publication are paced. Every racing callback samples controls, drains the same fixed-step accumulator, updates the chase rig, wheel visuals and audio, and processes transfers and fuel. A missed render never returns early from that loop. The inherited 100 ms wall-time cap remains independent of pacing. Page changes clear held devices and reset the clock. Camera changes and recovery reset the pacer. Test instrumentation needs the experiment entry and a query containing `test`.

## Source and provenance

The separate [Stage 2 handling comparison](PHYSICS-REPORT.md) has its own [source ledger](physics/PROVENANCE.md) and [measurements](physics/results.json). The following table covers Stage 1.

[Leonxlnx/Strada](https://github.com/Leonxlnx/Strada/tree/49c6e860c5370dbeac152e8b1a59f57cb88c219a) at `49c6e860c5370dbeac152e8b1a59f57cb88c219a`. Copyright 2026 Leonxlnx and Strada contributors. [MIT notice](public/THIRD_PARTY_NOTICES.txt) included in the static output.

| Upstream file | Local use |
| --- | --- |
| src/pacing.js | [pacing.ts](pacing.ts) adds TypeScript field and parameter types. Original filter, thresholds, deadline and reset logic retained. resolutionDelta is tested only. |
| tests/pacing.test.js | [pacing.test.mjs](pacing.test.mjs) retains the three cases with the local import and attribution. |
| src/input.js | [input.ts](input.ts) retains the 0.098 rescaling, standard-pad polling and 0.52 rising edge. Maps buttons to the existing commands and reverses stick sign for our positive-left convention. Keyboard aliases use physical codes. |
| src/touch.js | [input.ts](input.ts) adapts per-pointer ownership, button groups, hit bounds and pedal feathering to the existing HUD. No imported menu, steering-wheel graphics or icon dependencies. |
| LICENSE | Full text in public/THIRD_PARTY_NOTICES.txt with source and pin. |

Other files are local integration work. The entry and HTML reuse the existing presentation shell. The two Vite and TypeScript configurations use the installed toolchain. The Porsche credit text is mirrored from the presentation public directory to keep its existing credit link working. The model remains local under its [existing constraints](../presentation-prototype/porsche/README.md). Only [main.ts](../presentation-prototype/main.ts) and [scene.ts](../presentation-prototype/scene.ts) in that experiment have optional hooks. The ordinary entry loads no Strada implementation. The replay test, Playwright configuration and browser scenario exercise the pilot. The benchmark, JSON and [report](PERFORMANCE.md) record the comparison.

**Vibration deferred.** Our controller exposes speed, aggregate slip, braking, wheel travel, contact count and a velocity-change impact proxy. The presentation estimates shift and load. Strada feedback also uses individual wheel joint/hammer signals, shoulder contact, vibration, scrape, ABS, traction control, puncture and calibrated impact data. Those signals are absent or inequivalent. No actuator code or vibration requests were imported.
