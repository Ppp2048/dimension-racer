# Valdora · Human Dimension

[Local preview](http://127.0.0.1:5230/) · [Inventory](ASSET-INVENTORY.md) · [Credits and conversion ledger](UPSTREAM_PROVENANCE.md) · [Measurements](performance.json)

![Porsche passing the village](views/village.jpg)

## Drive the pass

Use Node 24, installed Chrome and Git LFS. On a fresh checkout run these commands in PowerShell at the repository root. Skip the install steps on an already prepared checkout.

```powershell
git lfs pull --include="experiments/human-dimension/**,experiments/presentation-prototype/porsche/911.glb"
npm ci
npm ci --prefix experiments/jolt-vehicle-integration
```

Build and serve from the repository root. Use the production preview so the local Basis transcoder is present.

```powershell
Set-Location experiments/human-dimension
node compose.mjs
../../node_modules/.bin/tsc.cmd
../../node_modules/.bin/vite.cmd build
../../node_modules/.bin/vite.cmd preview --port 5230 --strictPort
```

Open [Valdora](http://127.0.0.1:5230/), choose **Free drive** or **Controlled replay**, then **Drive Valdora**. Use W/S for throttle and braking or reverse, A/D to steer, Space for handbrake, C to cycle Chase, Wide, Hood, Bumper and Cockpit, Q/E to look, B for rear, M for the edge map, L for lights, F for assist, R to recover and Esc to pause. The first load can take several seconds. Audio starts on user interaction. The default caps the drawing buffer near 720p. Use [?native](http://127.0.0.1:5230/?native) for one drawing pixel per CSS pixel. The unchanged Phase 4 lab uses port 5220.

## What runs

This slice uses the 3,900 m pass from Phase 4 commit `0fe37d301f00fb913a10b8e24ce98d5a04156064`. Its ten edges form one directed scenic drive with a terminal runout. No extra fork, portals, traffic or rivals were added. The roadway is 9.17 m across with a crowned, banked profile that rises from 36 m to about 94 m and returns to the lake. Edge-centred driving queries still use the active lane, local distance and chosen next lane. The terrain uses a cumulative distance for placement only.

| Section | In-game captures | Inspection |
|---|---|---|
| First straight | [Approach](views/approach.jpg) · [Verge](views/roadside.jpg) | Guardrail, low plants, trees and mountain skyline |
| 190–430 m | [Village](views/village.jpg) · [Cockpit](views/windows.jpg) | Plaster, shutters, street lamps and planters with a low curb |
| 520–760 m | [Viaduct](views/bridge.jpg) · [Lake](views/lake.jpg) | Original truss fitted to the roadway, with water and distant ridges beyond |
| Forest ascent | [Forest](views/forest.jpg) · [Tunnel approach](views/mountains.jpg) | Roadside stone, mixed canopies and the bore entrance |
| 1,210–1,380 m | [Interior](views/tunnel.jpg) · [Exit](views/exit.jpg) | Tiled walls, continuous markings, lit tubes and daylight recovery |
| Upper road | [Canopy](views/canopy.jpg) · [Observatory](views/summit.jpg) · [Hairpin](views/hairpin.jpg) | Summit landmark at 1,850 m and signed banked turn |
| Return | [Descent](views/descent.jpg) · [Valley](views/valley.jpg) | Sweeps and fast lakeside straight |

The first reviews exposed a terrain overhang, cut-off banks, dark tunnel surfaces and a heavy tree canopy. Narrower terrain sections, waterline skirts, abutment faces, separate civil detail maps, lit fixtures, masked crowns and earlier use of tree cards improved those views. The distant peaks use a panorama. Distant water, horizon blending, the observatory foundation, repeated housing, tree card transitions, rock contacts and the hard terrain edges at structural joins still need art review. Golden-hour menu staging is inherited from the lab. The on-road region uses a different daylight rig. The low curb represents the continuous barrier collision in town. The visible curb height does not match that barrier, and scenery has no independent building or tree collision. The road check below covers the driving surface only.

Side views show the [lakeside](views/ridge.jpg), [village façades](views/facade.jpg) and [water below the truss](views/waterfront.jpg). Looking perpendicular to the road exposes a sparse backdrop through gaps between houses. Extend the uphill settlement behind that first row in the next art pass.

## Integration boundaries

- `compose.mjs` derives an entry point, scene host, asphalt and interface in ignored `work/` from the existing lab. It fails on missing source hooks. Review these hooks when updating Phase 4. The original project files and five-world definitions stay intact.
- `layout.ts` gives this private pass a runtime Human namespace, including hubs and the exit. The upstream TypeScript dimension union is unchanged. Before exposing Human to the global game, register it explicitly and reconcile the old dimension roster. This prototype uses the playable lab's lane cursor. It does not create a second global route generator.
- `library.ts` handles two concurrent module jobs and a two-worker KTX2 loader. `region.ts` retains common kits and the road, streams village, viaduct, tunnel and observatory with hysteresis and retires instance groups. At most nine 100 m chunks are active. Near and middle cutovers use 82 m and 212 m to chunk centre. Distant trees use crossed atlas planes. The landmark plays four authored clips. The surroundings are visual only.
- `scenery.ts` and `finishes.ts` fit the civil meshes to the same graph samples used by the Jolt ribbon, construct roadside surfaces and apply local shaders. The raw structural GLBs are reusable rest-space modules. Load through this adapter to see their curved positions, material cells and detail maps. WebGL 2, the Porsche, 120 Hz Jolt, comparison modes, controls, pacing, HUD and audio come from Phase 4.

## Laptop measurements

One controlled baseline A run per size, 720p first, same headless Chrome 158.0.8127.108 process with fresh pages, ANGLE Direct3D 11 on Intel Iris Xe, i7-1255U, 16 GB RAM, Windows 11 Home Single Language as detected. Local built preview, seed 2048, Porsche, default chase camera, original audio backend, native buffer verified, no frame limit requested. No screenshot recording during timing. The two sequential runs can differ in shader and filesystem cache warmth.

| Metric | 1280 × 720 | 1920 × 1080 |
|---|---:|---:|
| Recorded seconds | 88.80 | 88.78 |
| Average FPS | 31.42 | 30.47 |
| Presented interval median / p95 / p99, ms | 33.3 / 50.1 / 83.4 | 33.3 / 50.2 / 67.6 |
| Worst interval, ms | 1,083.4 | 166.6 |
| Intervals over 50 ms | 163 | 207 |
| Page ready / start-to-drive, s | 1.51 / 16.58 | 1.86 / 6.49 |
| Physics tick median / p95, ms | 0.4 / 1.1 | 0.4 / 1.2 |
| Draw calls median / sampled maximum | 264 / 366 | 263 / 366 |
| Triangles median / sampled maximum | 1,160,557 / 1,624,121 | 1,156,495 / 1,624,121 |
| Peak sampled geometries / textures | 331 / 30 | 333 / 30 |
| Peak reported JS heap, MiB | 174.8 | 183.3 |

Frame intervals are differences between rendered requestAnimationFrame timestamps, not GPU timer queries. Resource counts and Chrome's approximate heap reading were sampled twice per second. GPU texture bytes were unavailable. The approximately 31.9 MB on disk for the 13 GLBs and seven companion textures is a transfer budget, not a VRAM measurement.

Both traces traversed all ten edges, reached 301.62 km/h and completed 10,653 ticks with no recoveries or recorded impacts. Their vehicle-row hashes excluding timing matched each other and the Phase 4 trace. Both built 189 groups and retired 184 with five still visible at the end. Peak loader concurrency was two. The 720p average clears 30 FPS, but a one-second hitch and the p95 times preclude a sustained 30 FPS claim. 1080p is below 60 FPS. Prioritize profiling first-use shader compilation and chunk creation, then reduce shadow submissions and smooth LOD handoffs. The timing run does not isolate a cause.

## Repeat validation

Run from this directory in a second terminal with the preview active. The browser checks use installed Chrome via Playwright. The last command saves a new timing file and refuses to overwrite an existing one.

```powershell
node --test validate.test.mjs
node lifecycle.mjs
node drive.mjs --shots
node drive.mjs --look
node drive.mjs work/benchmark-2.json
```

The screenshot pass limits animation-clock gaps during readback and disables sound. Timing runs use unmodified timestamps and audio. The asset suite checks manifest membership, SHA-256, Meshopt payloads, bounds, transforms, normals, required UV attributes, image payloads and mipmaps. Two seeded generations matched across 11,963 unique placement records. The indexed render ribbon matched the fixture. Jolt raycasts at all 46,800 triangle centres had a worst height difference of 0.000044 m.

The 960 × 540 Playwright lifecycle check drove forward, exercised Q/E/B and all five cameras, then loaded and exited four times. One automatic pause was resumed through the UI. Each return to setup left **210 geometries and 12 textures**, zero active region chunks, no retained kit entries and equal build and release counters. No browser errors were recorded in the passing run. These counters cover visible renderer resources only. They cannot rule out every JS, GPU driver or WASM leak.

### Regression results

The isolated strict TypeScript and Vite builds, root build, asset setup and repository asset check passed. The bundler warned about chunk size and the Jolt compatibility module's browser-external Node import. Both browser drives completed. The new environment uses the checks above. The older five-world refinement scripts use different manifests and cameras.

| Suite | Passed |
|---|---:|
| Human asset, placement, road and recorded-run checks | 4 |
| Existing vehicle, pacing, physics and replay tests | 21 |
| Existing Phase 4 audio and pass tests | 11 |
| Root graph tests | 5 |
| Browser tests for adopted input, presentation, Handling Lab and root | 1 + 7 + 7 + 2 |

The browser checks above are additional to the two measured traversals, four-cycle lifecycle test and screenshot sessions. All screenshots were taken from the playable WebGL preview. No manual driving evaluation or final fidelity certification is implied.

## Rebuild editable assets

The preview uses committed runtime assets. Regeneration is optional. Use a fresh working directory or back up local edits to `work/adapted` and `public/kits` first. Set the reference path to the pinned checkout shown in [provenance](UPSTREAM_PROVENANCE.md). From this folder with Blender 5.2.5 LTS and Node 24 run the following.

```powershell
$ref = 'E:/strada-reference'
if ((git -C $ref rev-parse HEAD) -ne '49c6e860c5370dbeac152e8b1a59f57cb88c219a') { throw 'Wrong source revision' }
$blender = 'E:/Blender/blender.exe'
$options = @('-b','--factory-startup','--disable-autoexec','--python-exit-code','1','-t','4')
npm ci --prefix ../refinement --ignore-scripts
& $blender @options -P inspect_library.py -- "$ref/art"
& $blender @options -P adapt.py -- "$ref/art"
node pack.mjs $ref
node catalog.mjs
& $blender @options -P reopen.py
node --test validate.test.mjs
```

Rebuild the preview after regenerating. The scanner uses Blender plus Python AST inspection, with embedded scripts disabled. The Studio asset validation script also checked the village scene locally. Adaptations ran in background Blender Python. No live Studio bridge or Open Painter session was used. The original packed maps were sufficient for this pass.

`work/faithful` contains byte-checked scene copies and pre-edit selection exports. The Blender copies preserve the reference shading. Standard GLB alone cannot represent all original shader nodes. `work/adapted` contains editable variants and exchange files. These local working sets, generated host, logs and build output are intentionally ignored. The 13 adapted scenes reopened with the expected objects and mesh materials. Source hashes were rechecked. Git LFS stores the runtime binaries and screenshots.
