# Superseded mixed-controller build

Historical evidence only. See [the current checks](CHECKS.md).

# Six-chapter Tour · integration checks

[Play and build instructions](README.md) · Windows, Node 24.15.0, Chrome 158.0.8127.108, Playwright, local Vite production builds

## Observed route

The browser completed a full circuit with each model. The tests sent **W** once in Valdora and held it through the six exits. They did not use checkpoint buttons, inject poses or override chapter finish conditions. The Jolt chapters ran with their normal driving assist. The checks used accelerated animation timestamps at 600 × 338 with muted sound. They verify integration and cannot establish real-time FPS, seamless streaming or audio quality.

| Selected car | Selection path | Jolt visual triangles | Result |
| --- | --- | ---: | --- |
| Porsche 911 Turbo S | Default model 0 | 463,826 | Returned to Valdora |
| Obsidian GT | Pause → Change car → GT → Resume | 61,368 | Returned to Valdora |
| Velocity SP–01 | Model 2 query | 60,520 | Returned to Valdora |

The counts come from the loaded car rig, excluding environment geometry and the temporary paper outlines. The same selected model passed through every chapter. The smoke check sampled all four spinning wheels on both Jolt roads. Each chapter received a moving car. On return the car received about 50.6 m/s. All three runs also exercised steering and braking on the return road and resized the Valdora drawing buffer to 1280 × 720 and 1920 × 1080.

| Bifrost | Temporary gate | Gravitational capture |
| --- | --- | --- |
| ![Tunnel 03](evidence/valdora.jpg) | ![Last Gate](evidence/celestial.jpg) | ![Event horizon](evidence/glitched.jpg) |
| **Paper city** | **Sphinx mouth** | **Living Wilds** |
| ![Unfinished World](evidence/paper.jpg) | ![Lost Ages](evidence/ages.jpg) | ![Rainforest](evidence/wilds.jpg) |
| **Valdora again** | **GT in Unfinished World** | **Velocity in Living Wilds** |
| ![Return](evidence/return.jpg) | ![GT](evidence/gt-paper.jpg) | ![Velocity](evidence/velocity-wilds.jpg) |

[GT after braking in Valdora at 720p](evidence/gt-valdora.jpg)

## Repeat the checks

Keep the preview running on port 5270, then run these from the integration root, one at a time. The brief host test stubs the chapter documents to control message timing. The three drives load the actual game. They write temporary screenshots under `test-results/loop-<model>` and leave this evidence directory intact.

```powershell
node --test experiments/dimension-loop/host.test.mjs
node experiments/dimension-loop/verify.mjs 0
node experiments/dimension-loop/verify.mjs 1 --garage
node experiments/dimension-loop/verify.mjs 2
```

- The host test checked a car change after preloading, ignored an exit message from an inactive frame, retried a failed load, released a key while waiting and cancelled a carried touch accelerator.
- All six Vite builds passed with large-chunk warnings. Both Jolt entry points passed their TypeScript checks with `--noEmit`. The repository build, five route tests and two root Playwright tests passed.
- Existing suites passed in Valdora (12), Celestial Divide (18), Glitched Reality (8), Lost Ages (10) and the Wilds entry and ridge suites (6). The old V1/V2 scene studies were outside this integration.
- Earlier test attempts exposed a read of the incoming frame before its drive existed. The opt-in observer now tolerates startup and the test waits for the playing state. The garage test waits on the visible canvas because the fixed-position game gives the body no layout height.
- Each drive covered one lap. Real-time frame pacing during preloads, long sessions, live sound, a physical gamepad and real touchscreen driving still need separate assessment. Differences in cameras, HUDs and vehicle response reflect each chapter’s own implementation.
