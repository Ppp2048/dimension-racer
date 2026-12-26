# The garage, Bifrost and black-hole descent

This is a local change to the six-world Tour. Run the packed server with the new phone relay. [Start the Tour](http://127.0.0.1:5281/) or [preview the flight](http://127.0.0.1:5281/?start=paper&flight=preview). Set `car=0` through `car=9` in the preview URL to choose a rig. Turn off reduced motion for this shot.

## Driving and inspection

- **Lost Ages.** [Damage](damage.ts) ignores inherited punctures, new strikes and repair requests on the desert roads, including the Sphinx tunnel. R still recovers the car. The same driver moves onto the forest lane and becomes vulnerable again without respawning. Glitched Reality keeps its earlier exemption. Paper's first drawn plate still allows damage.
- **Valdora.** The [garage kit](garage-kit.mjs) now places the ceiling at 6.65 m instead of 5.4 m. The central softboxes rose by 0.95 m. Columns, lifting gear and suspension cables follow. [Garage zoom](garage.ts) uses a bounded lens, including the reflected view. Scroll, use the plus and minus keys or tap the controls for 72–124%. Press 0, click the readout or tap **Fit car** on the phone to reset. The camera remains outside the rig. The new pit model packs to 1,290,144 bytes from 2,615,860 with Meshoptimizer.
- **Bifrost.** [The shared tunnel shader](threshold.mjs) carries warm gold and violet into lapis, pearl and ivory. The animated bands ease apart at different distances over the first observatory arches. The outgoing frame stays behind the incoming view during the 305 ms dissolve. Reduced motion keeps its short blend. Last Gate was declined. The live electric crossing remains in place.
- **Flight.** [The 5.7 s shot](space-flight.ts) uses the selected car, a procedural lens distortion, a folded accretion disc, a warm reflection band and a cool rim. The star field and light bending are artistic approximations. A temporary 256 × 128 HDR reflection map and multisampled vehicle layer preserve paint, wheels and glazing. The vehicle banks past the disc, fades into graphite and settles on the existing road. The original materials, transforms, visibility and renderer state are restored. Physics resumes at 63% of the shot. The existing voice clip is unchanged. No new film, music or external media is required.

[Garage zoom](evidence-horizon/lens.jpg) · [Wide view](evidence-horizon/wide.jpg) · [Controller](evidence-horizon/phone.png) · [Bifrost](evidence-horizon/bifrost.jpg) · [Flight sequence](evidence-horizon/flight.jpg) · [All ten cars](evidence-horizon/cars.jpg) · [1080p frame](evidence-horizon/orbit.jpg)

## Checks

Chrome 159.0.8154.108 on the Windows i7-1255U laptop with Iris Xe. The [720p preview checks](evidence-horizon/fleet-720.json) used real UI clicks and one car per browser page. Every model reached the road with the existing voice started and ticks resumed. No page or console errors were recorded. Mean rates ranged from 51.08 to 59.65 FPS. The Porsche test took more screenshots than the other cars, so these measurements cannot rank the cars. They include capture overhead and cover only the flight.

The [native 1080p Porsche preview](evidence-horizon/porsche-1080.json) averaged 50.62 FPS with a 17.1 ms p95 frame interval. As in the 720p run, capture stalls can affect the average. These are single short headless measurements, not an estimate of sustained gameplay.

The [real-time 720p assisted crossing](evidence-horizon/crossing.json) reported the incoming world ready about 62 seconds before the exit. First paint was reported 60 ms after exit. [The host fade](evidence-horizon/fade.json) kept an opaque frame behind the new one with no loading card. Its recorded intervals ranged from about 16 to 33 ms. The outgoing driver reported a maximum 567 ms interval across the full chapter. The trace does not identify the location of that interval. A separate accelerated test reached the exit roughly nine seconds before the next world was ready. Driving faster than background preparation can still hold the outgoing view.

An [accelerated journey](evidence-horizon/descent-timings.json) from Celestial Divide through Glitched Reality confirmed the spoken cue and entry into the drawing with the 911. The [shared motor counter](evidence-horizon/descent-audio.json) recorded zero block gaps. This check measures the processor, not physical speaker output.

The Jolt checks steered both ways into the rails. Lost Ages and Glitched Reality reported zero damage events. Celestial Divide still registered both hits and one puncture. The desert and forest retained one Jolt body across the Sphinx at both entry speeds, with no recovery. The damage unit test checks the return of tyre wear after crossing.

Desktop Chrome exercised the mouse wheel, keyboard limits, fit control, swipe, car changes and ignition. A second Chrome context decoded the QR and changed the actual garage view on the laptop. The test exercised both zoom directions, **Fit car**, lights, ignition, steering, pedals, reconnect and disconnect pause. A separate handset and Wi-Fi latency remain untested.

## Repeat locally

Run these from the integration worktree. Use the [Tour prerequisites](README.md). Start a fresh server to pick up the additional controller commands.

```powershell
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5281
```

From a second terminal, with the pairing slot free, run sequentially.

```powershell
$env:TOUR_PORT='5281'
node --test --test-concurrency=1 experiments/dimension-loop/damage.test.mjs experiments/dimension-loop/delivery.test.mjs
node experiments/dimension-loop/physics.mjs
node experiments/dimension-loop/grid.test.mjs
node experiments/dimension-loop/phone/check.mjs
node experiments/dimension-loop/pause.test.mjs
node experiments/dimension-loop/flight.test.mjs --fleet
node experiments/dimension-loop/flight.test.mjs --1080
node experiments/dimension-loop/travel.mjs repeat-horizon 0 1 5281 valdora --portals
node experiments/dimension-loop/travel.mjs repeat-descent 720 2 5281 celestial --portals --thunder
```
