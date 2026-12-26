# On-road car changes and tyre marks

Press **Esc → Change car** while driving. Select a model by click, tap or arrow keys and Enter. Esc backs out of the picker. The checked row is the current car. Selection resumes driving automatically when the replacement is drawn. The simulation stays frozen during loading. Stop before opening the menu to stay parked. If you pause at speed, you retain that speed. The choice is hidden during the space flight, brief locked crossings and end screens.

The Jolt body, survey, gearbox, condition, camera and run clock survive the swap. Damage stays with the run. To repair, use the existing repair controls. Only the visual rig changes. The ten cars share one handling setup and the selected engine sound comes from the Tour motor bus. A failed model fetch keeps the original rig and offers another choice.

## Implementation

- `pause.ts` and `pause.css` extend each chapter's existing menu. `vehicle.ts` shares the garage's model loader and retains the original root used by the scene. Released geometry, maps and materials are disposed separately from chapter lighting.
- `speedometer.ts` and `instruments.ts` bind to the new body. Two headlight beams stay in the lighting pass even in bumper view and when dimmed to zero. This avoids expensive light-count shader changes. The selected model's first draw completes before the pause menu closes.
- `link.ts` and `host.mjs` also update a warmed successor. A pending chapter acknowledges its fitted car before entry. The two drivers live in `../wilds-journey/prepare.mjs` and `../04-unfinished-world/main.ts`. The paper reveal, space reflections, tunnel lights and tidal distortion need new material references after a change.
- `rubber.ts` estimates rear slip from lateral velocity and yaw rate at the rear axle. A wheel needs suspension contact and a valid surface normal. The mark builds above roughly 6° of slip, 1.35 m/s sideways and 5 m/s longitudinally. Turning, braking or holding Space by itself does not trigger it.
- The soft-edged strips use the road hit point and bank. They remain fixed as the camera moves. Marks fade after nine simulation seconds and vanish by 24 seconds. A single circular buffer holds at most 1,024 segments for both tracks, recycling the oldest first. Valdora, Celestial Divide, Unfinished World and Living Wilds use them. Lost Ages and Glitched Reality do not.

## Reproduce

From the repository root build with `node experiments/dimension-loop/run.mjs build` and serve with `node experiments/dimension-loop/run.mjs serve 5283`. In a second PowerShell terminal run these checks one at a time.

```powershell
Set-Location experiments/dimension-loop
$env:TOUR_PORT='5283'
node --test delivery.test.mjs rubber.test.mjs
node swap.test.mjs
node parked.test.mjs
```

## Browser checks

On Windows with the i7-1255U, 16 GB and Iris Xe, Chrome 159.0.8154.108 used ANGLE D3D11. The full host ran in headless Playwright. Every chapter passed a stop or near-idle swap from the 911, acceleration, straight-line check, handbrake turn, rear look, then a return to the 911 in cockpit view while moving. All 12 changes matched the position vector, orientation quaternion, station, tick, speed, gear, condition, assistance, camera index, recovery count and lights at menu close. Each selected model changed the geometry count, and the host reported the correct sound profile. Audio was muted. These are representative combinations, not every permutation.

| Chapter | First replacement | Segments sampled during drift |
| --- | --- | ---: |
| [Valdora](evidence-swaps/valdora-back.jpg) | Mustang | 38 |
| [Celestial Divide](evidence-swaps/celestial-back.jpg) | AMG GT3 | 42 |
| Glitched Reality | Zonda R | 0 |
| [Unfinished World](evidence-swaps/paper-back.jpg) | Koenigsegg | 62 |
| Lost Ages | Aventador | 0 |
| [Living Wilds](evidence-swaps/wilds-back.jpg) | Daytona SP3 | 70 |

Segment counts depend on input timing. I inspected the road captures, [selection menu](evidence-swaps/valdora-menu.jpg) and [replacement cockpit](evidence-swaps/celestial-cockpit.jpg). The marks are deliberately light, especially on dark forest roads. The automated checks also cover lift-off, low speed, recovery breaks, expiry and buffer reuse.

### Valdora parking and native resolution

An Obsidian GT accelerated in chase view, braked past station 116 m and opened the picker near rest. Cancelling returned to pause. The 720p case deliberately aborted the Supra request once and checked that the GT remained selected. Retrying via Enter worked. Both runs verified that the same Celestial iframe adopted the new model before the crossing. This check stops before driving through the gate.

| Native size | FPS | Median / p95 frame ms | Station and speed on pause | Replacement | Select to close |
| --- | ---: | --- | --- | --- | ---: |
| 1280 × 720 | 58.7 | 16.7 / 17.0 | 246.33 m at 0.44 m/s | Supra | 2.57 s |
| 1920 × 1080 | 43.5 | 16.8 / 34.4 | 247.33 m at 0.39 m/s | All-Terrain Hybrid | 1.16 s |

[Recorded results](evidence-swaps/parked.json) cover one 4.5-second moving sample per resolution using submitted HUD frame timestamps before braking. Selection time includes fetching, preparing and presenting the rig, and varies by model, cache and load. Treat these as short driving checks. They do not measure the overhead of drift marks in isolation or establish sustained 60 FPS.
