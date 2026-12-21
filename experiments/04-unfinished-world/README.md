# Unfinished World • The paper passage

**Linked Tour** · [The clock passage](TOUR.md) places Unfinished World after Glitched Reality and before Lost Ages in an isolated preview. The original standalone chapter and art are unchanged.

Chapter 04 is a standalone Vite entry in the `codex/unfinished-world` worktree. It starts at the last committed playable checkpoint `0baab70`. The uncommitted Living Wilds expansion, existing R2 assets and the sibling environment branches remain separate.

## Play

Use Node 24, Git LFS and Chrome with WebGL 2. From the repository root on a fresh checkout run

```powershell
git lfs pull
npm.cmd ci
npm.cmd ci --prefix experiments/jolt-vehicle-integration
npm.cmd ci --prefix experiments/physics-benchmark
Set-Location experiments/04-unfinished-world
& ../../node_modules/.bin/vite.cmd
```

Open [the local drive](http://127.0.0.1:5260/). Choose **Begin drive** and hold **W** with assist enabled. A full run takes about 66 seconds. The first 90 m model a standalone approach, so no other chapter needs to be installed to play. At the white flash the car turns into a drawing. Keep accelerating past the pencil impacts, Victorian terraces and toy display. Stay in Chase or Wide for the dragon, then follow the abrasive strips over three jumps. The clock is the exit. Without an onward URL the timed drive ends on the white page with a restart option.

- **W / S** or up / down accelerate and brake or reverse. Use **A / D** or left / right to steer. **Space** slides, **F** toggles assistance and **R** recovers.
- **C** cycles Chase, Wide, Hood, Bumper and Cockpit. **Q / E / B** look left, right and back. **L** controls lights. **V** toggles the existing vehicle mix.
- **M** shows the route. **Esc** pauses. The pause menu also restarts the drive. The standard gamepad and touch controls use the same Controls instance. The page has a native-resolution setting and an optional 720p cap.

## Test the real Tour exit

Glitched Reality (`335bb069ddaf5c77794415d1ddc04c5da54a504c`) is an independent app with a configurable destination. For a local pairing, start this entry on 5260 first. From a **separate**, hydrated Glitched Reality checkout run the following in `experiments/03-glitched-reality`. The variable name comes from that app and only applies to this terminal session.

```powershell
npm.cmd ci
$env:VITE_LOST_AGES_URL='http://127.0.0.1:5260/'
npm.cmd run dev -- --strictPort
```

Open [Tour](http://127.0.0.1:5193/), press Esc, choose **Approach black hole** and hold W. The existing Tour exit sends [arrival=rift](http://127.0.0.1:5260/?arrival=rift), mute, units, limited graphics and the car index. Muting and units are preserved, limited selects the cap, and this chapter always uses the requested Porsche. Press W again after navigation to drive and permit audio.

This is a page navigation. The source does not export a Jolt pose, engine state or speed. The receiver simulates its short entry under a whiteout, then reveals the Porsche in the void. The local Tour link requires that environment variable. There is no change to the collaborator's default destination. The second portal uses the same fixed-tick lock, with the clock at 3,840 m. To connect the next app later, set `VITE_LOST_AGES_URL` **in this chapter’s own terminal** to your collaborator’s approved entry URL before starting Vite or building. Keep it unset for standalone play. The target receives `arrival=paper`, `muted`, `metric`, `limited` and `car=0`. The default white runout ends at 3,880 m. No Lost Ages scene is included.

## Files and pipeline

- [journey.ts](journey.ts) binds the seed 2048 Sport session before Jolt initialization. The one-metre survey with ten alternating sweeps uses the pass ribbon, width, contact profiles, lane data and barrier topology. It rebuilds visual and physical strips from the same samples. The graph is intentionally a directed chapter with an end, so the global endless-graph validator would be inappropriate. The shared itinerary and choices functions check traversal. The lane cursor projects the three-metre exit commitment interval for smooth motion. Dimension ownership follows Drive. Two explicit portal edges reuse the Wilds lock duration and assisted entry policy.
- [main.ts](main.ts) uses the existing 120 Hz Session, Drive, Porsche rig, Cameras, Controls, Sound and FramePacer. No timestep is tied to a visible frame. A small shadow proxy replaces a second submission of the detailed vehicle. The test hook is installed only with `?test`.
- [folio.py](folio.py) reuses the first two collections from [bindery.py](bindery.py) and builds [Folio.blend](Folio.blend) and [folio.glb](folio.glb) in metres. Seven collections contain 23 modules. Vertex colour carries print density. [inspect_folio.py](inspect_folio.py) checks native and reimported meshes, names, UVs, vertex colours and dimensions. [Kit render](evidence2/library.jpg) and [inventory](evidence2/library.json).
- [street.py](street.py) adds the two Victorian buildings in [Crescent.shared.blend](Crescent.shared.blend) and [crescent.glb](crescent.glb). It uses the same stock helpers from `bindery.py`. [inspect_street.py](inspect_street.py) checks the saved scene and reimport, and renders a [side-by-side comparison](evidence3/library.jpg). [ink-sky.ts](ink-sky.ts) moves the ink with the simulation clock.
- [assembly.ts](assembly.ts) shades, outlines and reveals the original Porsche on its original pivots. [ramps.ts](ramps.ts) defines the profiles shared by the rendered and collision ribbons and records suspension telemetry. [flight.mjs](flight.mjs) drives three speed regimes and reports unloaded and fully extended wheel time.
- [drawing.ts](drawing.ts) draws original sketches into a seeded atlas. The shader reveals the ink by stroke height. [stock.ts](stock.ts) adds ruled lines, roughness, fibre, ground contact, directional shadows and a monochrome lens for standalone entry. [city.ts](city.ts) assembles instanced scenery by station, batches distant architecture when multi-draw is available, limits shadow detail and folds houses upward. [theatre.ts](theatre.ts) animates the impact tools, moving tips, craft and articulated dragon. [counter.ts](counter.ts) runs a separate Jolt tabletop. [pigment.ts](pigment.ts) builds the raised brushwork and granular height field. Both scenery GLBs are reusable libraries. Motion is authored in Three.js.
- [Validation and evidence](REPORT.md) include the limitations, checks and live frame statistics. [Art and source notes](SOURCES.md) cover asset rights.

Regeneration writes adjacent outputs. Preserve any hand-edited library by copying the scripts to a fresh candidate directory first. The [sanitized source](Folio.shared.blend) can be opened directly. The working blend is local and ignored. Rebuild it with Blender 5.2 using

```powershell
& E:/Blender/blender.exe -b --factory-startup -t 3 --python-exit-code 1 --python folio.py
& E:/Blender/blender.exe -b --factory-startup -t 3 --python-exit-code 1 --python inspect_folio.py
& E:/Blender/blender.exe -b --factory-startup -t 3 --python-exit-code 1 --python street.py
& E:/Blender/blender.exe -b --factory-startup -t 3 --python-exit-code 1 --python inspect_street.py
```

## Checks

Run the following from this folder with Vite on 5260 and Chrome installed. The drive check intercepts an explicit local exit request. The repeat check runs two rift arrivals and tests all five camera modes. Only the rift check needs the second server. Run foreground timing tests individually and leave Chrome focused. Output defaults to ignored `work/check`. Set `$env:BOOK_OUTPUT='work/candidate'` for a new run. Leave `evidence/`, `evidence2/` and `evidence3/` intact. The latest [report](REPORT.md) compares `evidence3/before/` with `evidence3/final/`. Run the root build and tests from the repository root.

```powershell
& ../../node_modules/.bin/tsc.cmd -p .
& ../../node_modules/.bin/vite.cmd build
node flight.mjs
node review.mjs drive 1080
node review.mjs ink 1080
node review.mjs cost 1080
node review.mjs repeat
node review.mjs controls
node review.mjs rift
node live.mjs
$env:BOOK_OUTPUT='work/compat'
node review.mjs fallback 720
```

The ink check compares fixed chase frames against a hidden-sky control. The cost check uses fixed poses and GPU timer queries where available. The fallback drive forces instancing on browsers with multi-draw. Run it in a different output directory to preserve native captures.

The optional `node review.mjs profile 720` and `node review.mjs profile 1080` modes are short, fixed-work probes with two ticks per rendered frame. Use the real-time drives from `live.mjs` for gameplay comparisons.
