# Dimension Racer · Phase 3A

A local presentation experiment on the existing route graph and Jolt controller. The [Highvale reference](https://highvale.basicdough1.chatgpt.site/) informed the composition and hierarchy. The car geometry, UI, scenery and shaders here are authored for this prototype.

The [Porsche 911 follow-up](porsche/README.md) adds the supplied car to both previews. It is the default for a new player with Git LFS assets present. Press L to toggle its lights. The placeholder variants and original Phase 3A evidence remain available. Use the Porsche report for the latest performance readings.

![Title screen](porsche/evidence/911-rear.png)

## Start

Use Node 24 and Chrome. From the repository root, install the shared toolchain and the existing Jolt package once.

```sh
npm ci
npm ci --prefix experiments/jolt-vehicle-integration --ignore-scripts
cd experiments/presentation-prototype
npm run dev
```

Open [the preview](http://127.0.0.1:5200/). Vite and Three.js come from the root. The Jolt adapter resolves its own pinned package. No new runtime dependency. The compiled preview uses `npm run build` and `npm run preview` on port 5201. Vite reports the large embedded WASM chunk and externalizes Jolt's Node-only module.

## Try a run

- Select **Garage** to choose a visual variant and drag the car to orbit. The three placeholder builds use one physics chassis. Use the [multiverse map](evidence/atlas.png) to choose a starting world and inspect its outbound portal. White arrows indicate road direction, dashed lines connect dimensions, and diamonds mark gate sockets.
- Press Enter or select **Enter game**. Hold W to follow the chosen road. In Living Wilds press 1 for JX, 2 for J8 or 3 for the Lost Ages portal before J1. Other worlds can have different choices. The map pauses the session. It shows your current position and the selected outgoing road.
- A/D steer, S brakes then reverses, Space lowers rear grip, Shift boosts, F toggles steering assistance, C changes camera, R recovers, M opens the map and Esc pauses. Arrow keys work too. Coarse pointers get basic drive, brake, steer and boost buttons. Desktop keyboard is the primary control method.
- Settings persist locally. Adjust brightness, weather particles, driving assist, camera and the four [vehicle audio](audio/README.md) levels. Enable Vehicle audio if an old preference muted it. Press V to mute while driving. End drive plays shutdown. The cockpit is a stylized first-person overlay with a separate sound profile. The lighting, skyline, ambience and particles vary by dimension. The menu stage stays at the sunset pass.

## Integration boundary

[session.ts](session.ts) calls [generate](../route-graph/graph.ts), [course](../jolt-vehicle-integration/track.ts), [create](../jolt-vehicle-integration/jolt.ts) and [Drive](../jolt-vehicle-integration/drive.ts). Drive exposes the signed pedal after assistance for shared audio and instrument telemetry. Physics advances at 120 Hz with the original 100 ms catch-up cap. Portal choice at the departure junction creates the destination world, disposes the old physics world and resumes on the first outgoing lane. The prototype preserves run totals and resets velocity at arrival. There is a loading screen during this discrete transition.

[scene.ts](scene.ts) owns camera easing and the WebGL renderer. [world.ts](world.ts) decorates the shared road surface and walls. [motor.ts](motor.ts) follows the chassis and four suspension samples. [hud.ts](hud.ts) uses actual speed, distance, junction and wheel slip. RPM and gears are display estimates. The minimap and HUD update less often than the 3D scene.

The session awards one point per metre, 100 per junction, 500 per portal and points for lateral slip above 1.25 m/s with at least two wheels loaded. Fuel decreases by distance and drains faster under nitro. Gates restore up to 32 percentage points. Empty fuel ends the run. Nitro recharges when released and applies a bounded forward impulse through the existing adapter. These rules are provisional.

## Validation

`npm test` builds and runs the three presentation and two Porsche Playwright tests on port 5202. `npm run measure` builds and runs two Chrome samples with the Porsche on 5203. Each saves new evidence to ignored test-results. The original [menu](evidence/menu.png), [garage](evidence/garage.png), [mobile menu](evidence/phone.png), [driving HUD](evidence/drive.png), [cockpit](evidence/cockpit.png) and [portal arrival](evidence/arrival.png) came from the first presentation tests.

### Measured on the laptop

Chrome 158 on Windows 11, i7-1255U, 16 GB RAM, Intel Iris Xe through ANGLE D3D11. One 20 s headless Chrome run per viewport and build, after a short idle warm-up. W was held with assist on and exit 1 selected. Each drive reached two junctions without a recorded hard impact. FPS and nearest-rank P95 use animation callback intervals. Task CPU is CDP thread ticks divided by elapsed wall time, relative to a single core.

| Build | Viewport | WebGL buffer | FPS | P95 ms | Main CPU |
| --- | --- | --- | ---: | ---: | ---: |
| Initial | 1080p | 1080p | 15.96 | 100.2 | 24.4% |
| Initial | 720p | 720p | 18.09 | 83.3 | 26.2% |
| Reduced | 1080p | 720p | 17.50 | 83.4 | 28.8% |
| Reduced | 720p | 720p | 19.23 | 83.3 | 29.2% |

[Initial readings](evidence/initial.json) and [reduced-detail readings](evidence/performance.json) record the full configuration. The lighter renderer caps pixel count at 1280 × 720 while preserving aspect ratio, disables MSAA, cuts particle and tree counts and removes backdrop filtering on HUD buttons. The HTML interface remains native resolution. The original screenshots above show the initial antialiased view.

Both provisional frame rate targets remain unmet. These short samples include compositing, HUD and scene work under uncontrolled background load. Their small differences cannot establish a cause. The physics benchmark used another workload. Profile foreground Chrome, CPU power state, compositor and GPU timing before setting production budgets. Map and portal transitions were checked for function separately. A portal starts a fresh world and can stall during initialization. The prototype does not promise streamed scenery or persistent physical momentum at transfers.
