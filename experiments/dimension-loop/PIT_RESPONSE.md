# Garage response, instruments and exhaust

Open the [Tour](http://127.0.0.1:5283/) and choose **Open garage**. Use the arrows, selector or swipe to change cars. **T** plays two throttle pulls. **E** queues ignition if the road is still preparing.

## On the laptop

Windows, Core i7-1255U, 16 GB, Chrome 159.0.8154.108 under Playwright, ANGLE Intel Iris Xe D3D11. Local packed server, default graphics, 1× browser scale, Porsche selected initially. The desktop film stays at its original framing and resolution. The garage draws up to 2.1 million pixels internally, including supersampling on smaller windows.

| Viewport | Menu click to garage | Median change | Slowest change | Longest frame callback gap during changes | Dropped film frames |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 before | 22.711 s | 698 ms | 5,199 ms | 4,899 ms | 110 / 581 |
| 1280 × 720 updated | 4.606 s | 33.5 ms | 187 ms | 135 ms | 13 / 137 |
| 1920 × 1080 before | 9.743 s | 554 ms | 629 ms | 368 ms | 3 / 291 |
| 1920 × 1080 updated | 4.485 s | 46 ms | 294 ms | 159 ms | 0 / 135 |

One paired run at each size. The 720p page ran first within each browser. The 1080p page could reuse GPU resources and filesystem caches. Background load, driver caches and first shader compilation matter. Earlier iterations varied by seconds. A garage opening ends when the host receives the garage-ready message after drawing. Each page makes 12 sequential car selections, starting with Obsidian and wrapping through the fleet, 700 ms apart after each result. The timer runs from the button click until the animation frame after the new heading appears. This measures application response and includes preparation on a cache miss. It cannot measure physical display scanout. A separate rapid three-arrow check verifies the last car wins. Chrome counts dropped video frames during opening only. The largest observed video callback gap went from 1,733 to 350 ms at 720p and from 150 to 50 ms at 1080p.

**Remaining wait.** In a separate 720p run selecting the Supra at home, hitting E immediately took 12.533 s until the garage overlay was removed, including road preparation and the starting animation. This work now overlaps browsing. The bar uses surface and shader progress. A stationary car while it fills is expected. These measurements do not establish driving FPS or guarantee stutter-free first loads.

[Timings and test samples](evidence-pit/) · [Supra in Valdora](evidence-pit/driving.jpg) · [Miles per hour in Unfinished World](evidence-pit/paper.jpg)

## Implementation

- The garage decodes the kit and selected car together. It shares the first car's geometry with a separate display rig while the road prepares. Two Meshopt workers handle compatible machines. A worker decodes Valdora's surface images in pairs with the existing atlas alpha convention and mip sizing. The original image path remains available. The film can play throughout setup and is released before driving.
- Neighboring models are prepared ahead, with hover intent, shared pending requests, asynchronous shader compilation and a four-entry resident display cache. Input targets the latest requested car. A stale load cannot change the sound or vehicle. Fewer lights run per pixel, the floor uses a smaller reflection target, and the single-sample HDR pass filters high contrast edges. The environment probe and original meshes stay intact. Some fine edges can shimmer more than with 4× multisampling.
- Meshoptimizer covers all **36 distinct GLBs** served by this Tour. Five were already compressed, 31 were repacked. Total GLB size fell from 131,635,648 to 89,992,456 bytes. The 14 other model buffers use 13 gzip encodings and one Meshopt byte stream, from 10,298,641 to 7,247,238 bytes. No new media downloads or geometry were added. Movies, audio, image maps, HUD graphics and live shader frames are outside the mesh codec.
- A 173 px desktop dial at 720p and 216 px at 1080p uses a translucent background, finer subdivisions, a warm sweep, a separate gear indicator and unit-specific markings. The cockpit and HUD still use one speed reading.
- The eight recorded profiles have individual saturation, resonant exhaust bands, harmonic gain and intake response that follow load, drift and release. The Porsche and Obsidian signal paths retain their original tuning. The Carbon, Supra and Hybrid add original pressure-dependent flutter. A sustained pedal carries pressure through an automatic shift. Idle, a cut with the pedal released and a stale clock suppress the effect. In the garage, select the Supra and press **T**. On the road, accelerate, then release **W**.
- The sixteen [credited source excerpts](fleet/3c683b8/ENGINE-CREDITS.txt) are unchanged. Some cars use related engines, including a McLaren P1 for Carbon, a later Mach 1 for the Mustang, a Huayra for the Zonda and an A80 Supra for the GR. These are sound designs based on recorded donors. Exact recordings for every trim remain unavailable.

## Repeat checks

Run the Tour build from the repository root, then serve the packed game on 5283. Use a second terminal for the tests. The response script writes under test-results. Choose a fresh run name.

```powershell
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5283
```

```powershell
Set-Location experiments/dimension-loop
$env:TOUR_PORT='5283'
node --test delivery.test.mjs response.test.mjs
node pit-latency.mjs review
node pit-entry.test.mjs
node opening.test.mjs
node engines.test.mjs
node speed-shadow.test.mjs valdora-0 paper-3
node grid.test.mjs
```

The Tour build, both driver type checks, three delivery checks and 16 response checks passed. The application build, five graph checks and two app Playwright tests passed. Chrome checks covered five menu layouts, swipe and arrow controls, film looping and release, rapid selection, the early ignition queue, ten garage audio profiles, restoring mute, driving, pause and cockpit synchronization in both units. The on-road Supra emitted a single 0.76 s release sample after accelerating past 109 km/h and lifting. Audio assertions measure the live graph and sampled levels. A listener should judge timbre on the intended speakers. Vite continues to warn about large JavaScript chunks.
