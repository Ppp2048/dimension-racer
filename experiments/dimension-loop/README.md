# Dimension Racer · Jolt Tour

[Public game](https://dimension-racer.leaflessmacaw256.chatgpt.site/) · [Pair a phone](phone/README.md)

[Tour opens and plays](INSIGHTS.md) · [Previous local dashboard](INSIGHTS-PREVIEW.md)

[Local engine recordings and Supra flutter](LOCAL_ENGINES.md) · [Garage response, instruments and exhaust](PIT_RESPONSE.md)

[Change cars in place and review drift marks](SWAPS.md)

[Live speedometers and moving shadows](INSTRUMENTS.md) · [Skyline opening film](SKYLINE.md) · [Previous film and engine mixes](OPENING.md) · [Car sounds and new interiors](ENGINES.md) · [Garage lens, desert damage and space flight](HORIZON.md) · [Celestial lighting, controller and audio checks](SUN_VAULT.md) · [Ten-car garage, damage rules and Bifrost measurements](FLEET.md) · [Tunnel timings, R repair and optional space flight](TRANSIT.md) · [Garage selection, handoffs, damage and cameras](TOUR-REVIEW.md) · [Garage, portal views, tunnel and frame times](LENS.md) · [Handling, portal captures and measurements](HANDLING.md) · [Pit garage and clock road](PADDOCK.md) · [Earlier crossings](CROSSINGS.md) · [Earlier festival build](FESTIVAL.md) · [Sphinx passage and grip tests](PASSAGE.md) · [Play the current Tour](http://127.0.0.1:5273/) · [Energy road](http://127.0.0.1:5273/?start=glitched) · [Archive tunnel](http://127.0.0.1:5273/?start=paper) · [Checks and timings](LUNATION.md)

Run `node experiments/dimension-loop/run.mjs build` then `node experiments/dimension-loop/run.mjs serve 5273` for these links. Always use the packed Tour server. Static models must pass the Meshoptimizer build before drawing. The linked Unfinished World uses a 720p cap on Auto. A direct start there prepares the joined desert and forest before driving. Celestial Divide and Glitched Reality adapt the render budget between 0.52 and 0.92 megapixels on larger displays. Use `?native` to disable that limit.

[Celestial Divide](http://127.0.0.1:5273/?start=celestial) · [Obsidian GT](http://127.0.0.1:5273/?car=1) · [Earlier art and timings](CELESTIAL.md) · [Driving checks](CHECKS.md)

The 12-second **Skyline** film loops on the home page and continues during initial loading. **Reduce motion** uses a still. [Earlier ten-engine comparison](evidence-opening/engines.mp3) in garage order, 4.5 seconds each. [Recording credits](fleet/3c683b8/ENGINE-CREDITS.txt).

Select a vehicle and starting world, then choose **Start Tour**. Valdora opens the garage on a fresh start. Choose any of ten cars with the strip below the name, side arrows, left and right keys or a swipe across the name. Drag on the car to orbit. Use the wheel or **− / +** to zoom. Click the percentage or press **0** to reset. Use **H** or **Lights** to preview the headlights. Press **T** or choose **Test sound** in the garage or on your paired phone to rev the selected engine for 5.5 seconds. Press again to stop. This one-off test plays through the laptop even when driving is muted. Press **E** or tap **Start engine**. The default drive begins on the original Valdora lakeside launch straight at 13 m with the 911, Chase camera and manual steering. Progressive assist is available with **F** or in Settings. Hold **W** or **↑** to drive. Use **A/D** to steer, **S** to brake, **C** to cycle views, **Q/E** to look sideways, **B** for rear view, **F** for assist and **Esc** to pause. Use **Space** for deliberate slides. Glitched Reality and Lost Ages disable body and tyre damage. **R** still recovers the vehicle there. Damage returns on the first Living Wilds road after the Sphinx. On other roads, after a hard rail strike, press **R** to recover and repair, click **Repair** to stay on your current line, or drive for 15 seconds without another strike to recover. A flat tyre makes a speed-dependent thump. The chase and wide views pan at selected landmarks. Reduced motion disables the new pans. Direct chapter links bypass the title menu. A return to Valdora mid-Tour keeps driving. Use Escape for Resume, Restart chapter, Settings, Controls or Main menu.

| Chapter | Handoff |
| --- | --- |
| 01 Valdora | Drive the original 3.9 km pass. The Bifrost runs along the final straight. Its ribbons cool to ice blue and pearl beneath the first Celestial arches. |
| 02 Celestial Divide | The electric gate opens into a 224 m tunnel. Blue arcs gradually straighten, descend and whiten into the Glitched road markings. |
| 03 Glitched Reality | A 14.5 m driving surface carries five reactor sequences with matching luminous tiles. The car becomes translucent and splits into spectral echoes at the black hole. Jolt keeps contact through the approach. Space flight plays by default after the black hole. Turn it off in Settings or enable **Reduce motion** to skip it. [Preview the flight](http://127.0.0.1:5273/?start=paper&flight=preview). |
| 04 Unfinished World | A vermilion origami dragon flies over the folded grove. The clock tower opens into a lamp-lit stone vault with bronze ribs, lapis inlays and a desert daylight exit. |
| 05 Lost Ages | Follow the central dune corridor through the open Sphinx mouth, around two bends and along the straight into Living Wilds in a single Jolt session. |
| 06 Living Wilds | Cross the forest and El Dorado. The original return leads back to Valdora without a screen effect. |

## Keyboard or phone

Keyboard is the default. To drive with a phone, join the laptop's trusted Wi-Fi and choose **Phone** in the [start menu](http://127.0.0.1:5273/). Scan the QR, click **Start Tour** on the laptop and use the phone arrows in the Valdora garage to select your car. Try **− / Fit car / +** to frame it, then tap **Start engine**. The fullscreen icon expands the device you tap. Use **Sound** on the phone or **V** on the laptop to toggle audio. [Controller setup and checks](phone/README.md)

## Run the experiment

Use Node 24 and Chrome with WebGL 2. From the integration worktree run the following. Rebuild after changing models. Missing or stale packed models are refused.

```powershell
git lfs pull
npm.cmd ci
foreach ($dir in 'physics-benchmark','jolt-vehicle-integration','01-alpine-pass','02-celestial-divide','03-glitched-reality','04-lost-ages','dimension-loop/phone') {
  npm.cmd ci --prefix "experiments/$dir"
}
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5273
```

Use `?muted` to start silently or `?limited` for reduced motion where supported. The default laptop profile limits secondary renders and internal pixel count. In Valdora it also uses the compact distant texture mips and [a two-pass finish](lens.mjs) with the original atmospheric shading and a simpler edge filter. This trades temporal smoothing, glare and motion blur for less GPU work. Use `?native` to test 1:1 buffers at DPR 1 on a 720p or 1080p viewport. Choose a smaller window on integrated graphics. Refresh after rebuilding.

## Ownership and handoffs

- [run.mjs](run.mjs) serves the Jolt build from wilds-journey for five chapters and the existing paper Jolt build for Unfinished World. The three additional public asset paths supply scenery. The standalone Alpine game is never served. [prepare.mjs](../wilds-journey/prepare.mjs) regenerates the ignored working copy. Edit the generator or adapters and rebuild.
- [roads.ts](roads.ts) samples the Celestial and Glitched road surveys and the Lost Ages terrain into metre-spaced Jolt surfaces, side walls and lookahead data for the existing assist. Open sand is 14 m wide and tapers to 10.7 m at the vault and Sphinx. A constant vertical offset keeps negative elevations above the recovery plane. [scenery.mjs](scenery.mjs) undoes it for drawing. [bifrost.mjs](bifrost.mjs) projects the bridge onto Valdora. The scenic adapters in sky, rift and sand only draw the worlds and effects.
- The Tour uses the project's fixed 120 Hz Jolt simulation, controls and cameras. [Road stability](stability.ts) limits excessive roll, counters spins and protects the chassis at the road edges. Manual mode turns off lane following. Edge protection and speed limits for crests and bends stay active. [vehicle.ts](vehicle.ts) attaches the Obsidian GT and eight additional rigs to the same chassis and four suspension rays. The standalone chapter controllers, menus, chase cameras, black-hole flight and desert handling are outside the active path.
- [chapters.mjs](chapters.mjs) sets the order. [host.mjs](host.mjs) prepares the next sibling frame during the drive and checks the sending window and origin. The host retains the last opaque driving view until the destination reports its first draw. It then blends in the next chase view. Slow preparation can hold the outgoing image. Failed loads still offer Retry. The outgoing frame is released after transfer, except while it owns a held touch accelerator.
- Lost Ages and Living Wilds share one frame and a continuous road. The host updates the title in place. See [the passage survey and tests](PASSAGE.md).
- At the other boundaries [link.ts](link.ts) carries the car, view, preferences, forward speed and held keys. [jolt.ts](jolt.ts) applies forward momentum at the receiving chassis centre, capped at 83 m/s and the new lane's safe entry speed. The receiving gearbox inherits the gear, RPM and shift state. The Tour carries one engine worklet across chapter frames and ducks it for the flight. Suspension, lateral movement and slip restart locally except for the archive handoff. Reapply touch steering on arrival. Use the keyboard for the tested route.

## Source inventory

| Runtime | Local source |
| --- | --- |
| Valdora | Phase 6 `473462d` via the local Valdora / Wilds wrapper |
| [Eight additional garage vehicles](FLEET.md) | `origin/cars` at `22e428efa970e9b875aada7b668d404001cd9417` |
| Original pass reference and Obsidian GT | `origin/codex/01-alpine-pass-3km` at `3e9078efc19cf1689b0930613061bb2493df9a4d` |
| Celestial Divide | `origin/codex/02-celestial-divide-3km` at `44aba43ce557cf645a423989383fe1dcb3a1ec6b` |
| Glitched Reality | `origin/codex/03-glitched-reality` at `7ae1c6dd01afe012c7321c9d9a0b4aea4041da46` |
| Unfinished World | `codex/unfinished-world` at `c82c15e` |
| Lost Ages | `origin/codex/04-lost-ages` at `6407a25c142ca2fefa5fa4cf1b64e3e154278963` |
| Living Wilds | `codex/living-wilds` at `0baab70` with the local [El Dorado expansion](../wilds-journey/EL_DORADO.md) |

The numbered folders retain upstream names, including 04-lost-ages for chapter 05. The source checkouts, accepted Blender work and production smoke app are separate. Glitched Reality preparation reads the shared experiments/refinement/glitched-reality/v2/Gneiss.png texture.
