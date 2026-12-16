# First session after cloning

Use the [setup commands](../README.md) and [collaboration workflow](COLLABORATION.md). Read [status](ENVIRONMENT_STATUS.md), the [project skill](../.agents/skills/dimension-environment-prototyper/SKILL.md) and the selected world's work log. Run `npm run assets:check` before editing. The root app shows a cube. The [gallery](http://127.0.0.1:5192/experiments/refinement/) shows the five actual studies. Drag the divider and open a styled scene. Use the preset buttons, orbit, pan and zoom. Compare ?asset=Before, ?asset=Exchange and the default Web asset. The [WebGPU viewer](http://127.0.0.1:5192/experiments/refinement/gpu.html#living-wilds) omits custom preview shaders.

## Source map

All paths below are relative to experiments. Under references at the repository root, replace each hyphen in the dimension ID with an underscore. Inspect all four PNGs for the chosen world. Preserve their original resolution and keep source attribution with any new external assets.

| ID | Original folder and generator | Native scene | Views to compare |
|---|---|---|---|
| living-wilds | environments/living-wilds/scripts/build.py | [Wilds](../experiments/environments/living-wilds/blender/Wilds.shared.blend) | Fork, Sanctuary, Roots, Falls |
| celestial-divide | environments/celestial-divide/build.py | [Celestial](../experiments/environments/celestial-divide/Celestial.shared.blend) | Causeway, Crown, Fork |
| unfinished-world | environments/unfinished-world/build.py | [Unfinished](../experiments/environments/unfinished-world/Unfinished.shared.blend) | Fork, Abbey, Bridge |
| lost-ages | lost-ages/build.py | [LostAges](../experiments/lost-ages/LostAges.shared.blend) | Avenue, Shrine, Falls |
| glitched-reality | environments/glitched-reality/build.py | [Glitched](../experiments/environments/glitched-reality/Glitched.shared.blend) | Chase, Parallax, Vault |

The original exports use the same stem as the Blender source without .shared. Wilds.glb lives under exports. Reviews of original scenes sit beside their generators or under review. For all five, start from `experiments/refinement/<id>/v2/`. Refined.shared.blend is the reviewed result. Source.blend is an earlier generator input restored by setup. Wilds starts from the pilot, the other four from their original scenes. Never replay the whole art.py on an already refined result. It would duplicate assets.

## Make a candidate safely

1. Pick a dimension and agree on a narrow scope. For direct modelling open its Refined.shared.blend and immediately use Save As to a new, untracked revision filename in a new revision folder. Keep transforms, names, hierarchy, editability and metric scale. For a procedural pass keep the seed and extend the existing art.py in an isolated copy.
2. The historical scripts write directly beside their inputs. Use a separate disposable clone for replay. Run the normal LFS and npm setup there. Keep the accepted checkout untouched. In the replay clone, save old outputs separately before generating, use a new revision name for accepted changes and copy only reviewed results back to your topic branch. The original scaffold generators write original scene and GLB names. **Do not run them in the accepted checkout.** R2 build.py reads Source.blend and writes Refined.blend and Exchange.glb. Do not point it at the accepted originals.
3. For exact R2 replay use Node 24 and Blender 5.2.5 on PATH. From the replay clone's experiments/refinement folder run the following sequence for one ID. Substitute the executable if needed, for example /Applications/Blender.app/Contents/MacOS/Blender on macOS. Keep the whole repository tree because scripts resolve sibling paths.

```sh
node freeze.mjs
node stage.mjs living-wilds
blender -b --factory-startup --disable-autoexec -t 4 --python-exit-code 1 -P build.py -- living-wilds
node pack.mjs living-wilds
node proxy.mjs living-wilds
node living-wilds/v2/check.mjs
node living-wilds/v2/check.mjs Exchange.glb
```

For Lost Ages and Glitched Reality also run `node links.mjs <id>` after stage and before building. Their sample arrays use a different coordinate order. For either world keep routes.json and review/links.json. For the other three keep layout.json. Stage recreates preview and checker code from source templates. Preserve edits in those templates or in a versioned script. Never let regeneration erase a hand edit. Use the [complete workflow](../experiments/refinement/WORKFLOW.md) for capture, proxy limitations and Studio checks.

4. Blender Agent Studio 0.6.4 was used through its local CLI workflows. The skill is committed, external plugins are not. Playback and core rebuilding use bundled source maps and do not require an AI login. For new texture work verify the installed Open Painter 0.15.1 and Blender online access. Use your own account and obtain authorization before sharing context. Check the active model and scope. Use a visible Painter viewport for Plan/Create/Refine. The recorded R2 advice came via Explain. Bake AO, curvature, normal, world normal, position and thickness for the assigned mesh before dependent operations. The pilot's plane bakes are local to that tile.
5. Living Wilds includes Weathering, Monsoon and WetGranite shared authoring tiles. Some Open Painter generated output buffers have empty filenames. The baked maps are packed and exported granite PNGs are included. Re-evaluate the layer stack in Open Painter if a tile preview is empty. See tile.py and the offline steps in WORKFLOW.md. Do not run material.py for ordinary replay. Reference plugin paths and absolute machine paths in old reports are historical examples.

## Art constraints

- **Living Wilds** — keep the humid canopy, hero fig, cyan route cues and temple stair. Break up blocky crowns, vary leaf size and river edges, preserve the vegetation exclusion zone and keep spray below clearances.
- **Celestial Divide** — preserve soft cosmic depth, pearl stone, gold, luminous crystals, floating islands and the spectral crossing. Keep full road surfaces and legible markings under reflection.
- **Unfinished World** — retain intentional blank space, ink outlines, ruled paper, loose construction and alternating solid and line work. Direct realism toward fibres, grain and shadows. Keep complete driving surfaces even where adjacent scenery stops.
- **Lost Ages** — preserve the monumental gate-to-guardian sequence, dry stratified escarpments, aged stone and warm reflected light. Profile the depth pass with the same camera before increasing detail.
- **Glitched Reality** — preserve the dark roadway, floating fragments, coral horizon and prismatic glass. Keep interference controlled and avoid applying refraction twice. Protect the lower Vault crossing.

## Evidence required for review

Run Blender jobs sequentially. Check the build fingerprint, route files, end sockets, forks, merges, alternate paths, reserves and headroom. Never fix an obstruction by moving the track. Correct scenery and rerun checks. Compare named meshes and animations after a fresh GLB import. Keep the 24-bit Meshopt precision used for junctions. Preserve editable sources, compressed web GLB, interchange GLB, separately named proxy, scripts, material sources, seed and license records.

Use the Vite server at 5192 in the replay clone only. In experiments/refinement run `node measure.mjs living-wilds Fork Sanctuary Roots Falls` with the chosen world's ID and camera names, then `node gpu-test.mjs living-wilds` with that ID. These scripts use installed Chrome. Check the actual images, browser console, resize and motion. Inspect both road-level and wide views. Verify the selected version in the URL and report draw calls, GLB and ready times, memory method, mean and p95 intervals, resolution and test hardware. The local asset checker reads prior browser and Studio evidence and decodes GLBs. Fresh browser measurements and native inspections are separate. Preserve previous evidence, include candidate results with your PR and record limitations.

## Suggested first Codex request

> Read AGENTS.md and the linked handoff. Audit Living Wilds R2 and its four references. Start with a versioned copy and propose one canopy silhouette improvement. Preserve all tracks and accepted assets. Compare Fork, Roots and Sanctuary, run the clearance and export checks, and report new and previous frame times separately. Keep production unchanged.
