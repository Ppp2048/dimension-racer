# Living Wilds · The Flooded Kingdom

**Trail update** · [Compare the foliage](comparison.html) · [Watch the wheels on dry and wet soil](evidence/tyre-spray.mp4) · [Review the surface tests and six timed drives](SURFACES.md)

On the Iris Xe, try [native rendering](http://127.0.0.1:5250/?wilds&native) with a 1280 × 720 viewport. This averaged 32.12–35.31 FPS across two runs. At 1080p, Auto averaged 24.47–38.84 FPS and native averaged 15.94–17.62 FPS. All settings still had hitches.

**Canopy update** · [Watch the macaws and falling leaves](evidence/wildlife.mp4) · [Compare the road shadows](comparison.html) · [Read the Iris Xe results](FOREST.md)

[**Sunlight study**](SUNLIGHT.md) · [Drag to compare the lighting](comparison.html) · [Chase view](evidence/sun-drive/gate.jpg)

For the new lighting, choose **Afternoon** and **After rain**. Use the same sky with **Dry** to compare stone roughness. The gate is at 1,436 m. The earlier measurements below predate these shader changes.

**18 December 2026** · [Visual refinement and timing results](REFINEMENT.md) · [Open the offline comparison slider](comparison.html). The older report and validation describe the previous build.

[Drive the rainforest](http://127.0.0.1:5250/?wilds) · [Native pixels](http://127.0.0.1:5250/?wilds&native) · [Valdora comparison](http://127.0.0.1:5250/) · [Technical report](REPORT.md)

Choose **Drive Living Wilds**. Use **Free drive** and hold **W** with the default steering assist for a quick tour. **F** switches assist, **A/D** steer, **S** brakes or reverses, **Space** slides, **C** cycles cameras, **Q/E** look sideways, **B** looks back, **R** recovers and **Esc** pauses. Choose **Controlled replay** in Driver for a repeatable pass. The original Valdora comparison remains available from the setup link.

![Actual chase view on the flooded crossing](evidence/drive-r3/lake.jpg)

## Run locally

Use the repository's Node 24 dependencies, hydrated Git LFS files, the existing Porsche runtime and reviewed Phase 6 kit. There is no new package or remote service. From the repository root with dependencies installed, run in PowerShell

```powershell
Set-Location experiments/wilds-journey
node prepare.mjs
../../node_modules/.bin/tsc.cmd -p tsconfig.json --noEmit
../../node_modules/.bin/vite.cmd build
../../node_modules/.bin/vite.cmd preview
```

The preview serves the compiled experiment on 127.0.0.1 port 5250. Keep the terminal running. The root game, other ports and earlier Blender previews do not serve this revision. Re-run prepare and build after changes. The generated folders are expendable. Prepare checks source digests and expected code fragments before it composes this variant. Investigate any failures against the pinned snapshot.

## Reproduce checks

Run one at a time in a second terminal from this folder. Keep Chrome in the foreground for timed runs. Use fresh JSON names, since timings are write-once. The geometry test verifies local source scans as well. In a new checkout run `node acquire.mjs` first for those five source sets.

```powershell
node --test --test-concurrency=1 entry.test.mjs verify.test.mjs forest.test.mjs surface.test.mjs
node --test --test-timeout=60000 gallery.test.mjs
node check.mjs work/local-720.json
node check.mjs 1080 auto work/local-auto.json
node check.mjs 1080 work/local-1080.json
node check.mjs lifecycle
node check.mjs earth lifecycle
node proof.mjs work/detail-review
```

`node play.mjs` drives with W, presses conflicting keys during the entrance and records the chase view and telemetry. Its defaults are `work/chase` and `work/chase.json`. Run `node compare.mjs work/review sky` for the 13 fixed cameras plus dry, rain and sunset at the gate. Capture time affects pacing. Use the check harness for timings.

## Asset sources

[Floodplain.blend](Floodplain.blend) extends the original library. [delta.glb](assets/delta.glb) contains the ten additions. The runtime loads both GLBs. The [inspection inventory](delta-library.json) records dimensions in metres. Run `& E:/Blender/blender.exe -b Floodplain.blend --disable-autoexec --python-exit-code 1 -P inspect_library.py` from the experiment folder to repeat the check in a working copy.

[LivingGates.blend](LivingGates.blend) is the new local editable component library. [sanctuary.glb](assets/sanctuary.glb) contains the geometry and UVs. **Use the game to review materials.** The renderer binds 16 external WebPs and specialized shaders before showing the world. A standalone GLB viewer will show unshaded defaults. [Source and licence record](PROVENANCE.md).

The existing Wilds.blend, wilds.glb and views folder are earlier studies retained locally. Use the two evidence folders for this revision. Working Blender files remain local under repository policy.

To regenerate art, work in a fresh sibling copy containing just the scripts and manifests with the same relative paths to refinement. The scripts write into their own folder. Use Blender 5.2.5 in background mode. The game needs none of these tools after asset generation.

```powershell
node acquire.mjs
node credits.mjs
foreach ($file in 'nursery.py','atelier.py','heirloom.py','delta.py') {
  & E:/Blender/blender.exe -b --factory-startup --disable-autoexec --python-exit-code 1 -t 4 -P $file
  if ($LASTEXITCODE) { throw $file }
}
```

Nursery packs the texture pairs and processes the scans. Atelier constructs the first asset library. Heirloom opens it and saves a separate library with arches, foliage, winged guardians and sanctuary pieces. The scene is assembled along the driving survey in the browser. No changes to the production entry or the original environment scenes are required.

Delta reads LivingGates.blend and reuses the construction helpers in atelier.py. It refuses to replace the new Blender scene or its GLB. Keep both original and extended libraries.

## Dimension SP linked arrival

This variant on `codex/05-living-wilds` extends the existing playable `codex/living-wilds` checkpoint. It keeps the 90 m entrance, 3 km forest survey, Porsche and return to Valdora. The linked visit starts inside The Mouth with the speed from Lost Ages. A single impulse through Jolt's centre of mass aligns the car to the tunnel. The assisted free drive then owns the controls. The direct setup and replay tools remain available at [the standalone preview](http://127.0.0.1:5250/?wilds).

From this experiment directory with Node 24 and Git LFS, run

```sh
(cd ../.. && npm ci && git lfs pull --include="experiments/wilds-journey/assets/**,experiments/human-dimension/public/**,experiments/visual-fidelity/kit/**,experiments/presentation-prototype/porsche/911.glb")
(cd ../jolt-vehicle-integration && npm ci)
node prepare.mjs
../../node_modules/.bin/tsc -p tsconfig.json --noEmit
node --test --test-concurrency=1 arrival.test.mjs entry.test.mjs forest.test.mjs surface.test.mjs
../../node_modules/.bin/vite build
../../node_modules/.bin/vite preview
```

Set `VITE_WILDS_URL=http://127.0.0.1:5250/` when building Lost Ages. Use a dedicated origin serving the root of this build and allow framing from the previous course. The linked mode requires the referring parent origin to match the journey parameter. The parent waits for readiness and a presented frame. A direct visit never waits for an arrival message.

### Shared vehicles and instruments

Open `?wilds&vehicle=rift` for the truck, `kestrel` for the rally car or `vesper` for the GT. The other choices are `porsche` (default), `gt` and `car`. Linked visits use the choice from Lost Ages. Keep the drive GLBs in sync with that branch. The three original vehicle generators and dimension sheets are under art/fleet in the Lost Ages experiment. The builds share vehicle visuals and individual wheel sizes. Jolt continues to simulate the existing chassis.

The radar follows the car's heading. Its elevation and creek colours come from the renderer. Press M or tap the radar to pause and open the full course. Gold marks the remaining drive. The 3,900 m course includes the 90 m entrance and 810 m return beyond the 3 km forest. After preparation, run `node --test instruments.test.mjs` for map checks.
