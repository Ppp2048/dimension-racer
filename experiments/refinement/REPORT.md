# Dimension Racer • environment quality pilot

> Historical R2 and pilot notes. Read the [current clone and replay instructions](../../docs/ENVIRONMENT_REFINEMENT_HANDOFF.md) before running any generator. Original paths refer to the authoring machine. Binary links target sanitized copies.

**Living Wilds has an offline refinement pilot. The requested Open Painter Assistant connection is unverified.** Celestial Divide, Unfinished World, Lost Ages and Glitched Reality are audited and awaiting the connected pilot, in that order. The original five Blender files and their five GLBs matched the SHA-256 fingerprints taken at intake. No production changes.

## Tool check and next step

- Blender 5.2.5 LTS and Blender Agent Studio 0.6.4 passed native and fresh-import checks through their CLI workflows. Studio's bundled Poly Haven integration searched the texture and HDRI catalogs, verified downloaded file sizes and hashes, and wrote CC0 manifests.
- Open Painter 0.15.1 exists in the Blender extensions directory. Fresh Blender background sessions reported it absent from enabled add-ons and online access off. The [pilot material](living-wilds/Weathering.shared.blend) was made with the actual supplied Open Painter package registered for the build process. Its [reload check](living-wilds/review/open-painter.json) verified the editable texture set, 10 layers and 11 masks. The Material Director panel registered. The desktop Codex login is separate. No Assistant interaction, plan or connected model list was verified. Live window inspection timed out.
- In Blender, enable **Edit → Preferences → Add-ons → Open Painter** and **Preferences → System → Allow Online Access**. If the extension does not appear, use the add-ons menu's **Install from Disk** on `E:/open_painter-0.15.1-windows-x64.zip`. Keep the unsaved scene intact by opening [Weathering.blend](living-wilds/Weathering.shared.blend) in a separate Blender instance. Switch an editor to **Open Painter**, press **N**, choose **Assistant → Sign in with ChatGPT**, and finish the browser authorization. The extension manages its own pinned Codex runtime. A populated model list is the connection checkpoint. Enable **Share Material Context with Codex** for the selected Monsoon granite set before sending an instruction. Keep previews disabled if you do not want them shared.
- The remaining pilot step is to inspect the Assistant's proposal for the selected material in Plan mode, preserve manual layer edits and check the revised renders, seam hashes and frame times. The other four upgrades have not been run.

## Source audit

[Blender and GLB inventory](inventory.json) records source paths, hashes, shader nodes, image sizes, lights, UV coverage and runtime maps. The triangle totals below count mesh occurrences and agree between the source and export. All five initial projects have zero animation actions and zero GLB clips. None of the initial GLBs has normal, metallic-roughness, occlusion or emissive texture maps. Emissive factors and preview shaders are separate.

| Original project | Mesh objects with UVs | Triangles | Materials | Lighting and image evidence |
|---|---:|---:|---:|---|
| [Living Wilds](../environments/living-wilds/blender/Wilds.shared.blend) | 0 / 294 | 744,282 | 25 | Cycles, two suns, no maps |
| [Celestial Divide](../environments/celestial-divide/Celestial.shared.blend) | 0 / 183 | 114,266 | 19 | Cycles, two suns, emissive strength extension, no maps |
| [Unfinished World](../environments/unfinished-world/Unfinished.shared.blend) | 0 / 144 | 233,490 | 10 | Cycles, two suns, no maps |
| [Lost Ages](../lost-ages/LostAges.shared.blend) | 64 / 68 | 688,770 | 4 | Eevee, one sun, three packed 1K stone images |
| [Glitched Reality](../environments/glitched-reality/Glitched.shared.blend) | 39 / 62 | 275,084 | 8 | Cycles, three suns, three packed 1K maps plus a 3072 × 1536 environment image |

The [Lost Ages avenue](../lost-ages/Avenue.jpg) and [shrine](../lost-ages/Shrine.jpg) show architectural rhythm and legible worn stone at road height. The [Glitched Reality chase view](../environments/glitched-reality/Chase.jpg) separates a dark driving surface and bright edge accents from the atmosphere. The pilot keeps the jungle's restrained cyan lines and uses the fig and stairway as the primary landmark.

## Living Wilds results

[Editable pilot](living-wilds/blender/Wilds_Pilot.shared.blend) · [Interchange GLB](living-wilds/exports/Wilds.glb) · [Web GLB](living-wilds/exports/Wilds-web.glb) · [Build notes](living-wilds/README.md) · [Preview on local Vite](http://127.0.0.1:5192/experiments/refinement/living-wilds/)

[Original fork](../environments/living-wilds/renders/Fork.png) · [Revised fork](living-wilds/renders/Fork.png) · [Native fork](living-wilds/renders/Fork0001.png) · [Native sanctuary](living-wilds/renders/Sanctuary0001.png) · [Browser sanctuary](living-wilds/renders/Sanctuary.png) · [Root vault](living-wilds/renders/Roots.png) · [Bridge](living-wilds/renders/Bridge.png) · [Junction](living-wilds/renders/Junction.png) · [Route plan](living-wilds/renders/Layout.png)

The first render showed pale pavement, reddish cliffs and strong polygon outlines. Later passes added tile-scale UVs, layered granite pigment and roughness, scanned rock relief, rain-darkened masonry bands, leaf sprays, bank ferns, hanging vines, a ripple normal, forest lighting and animated splash banks. All eleven browser views and both final Cycles renders were inspected. Rock and road grain are much clearer. The broad tree silhouettes, repeated waterfall ribbons and terrain intersections still read as blockout geometry. The distant canopy and the water need more work before this matches the intended fidelity. No photorealism or production-readiness claim.

- [Native](living-wilds/review/metrics-blend.json) and [GLB](living-wilds/review/metrics-glb.json) inspections passed with 444 mesh objects with UVs, 965,758 triangles and 36 materials. The added geometry costs 221,476 triangles counting repeated instances. The texture coordinates tile and overlap deliberately. They are unsuitable for a unique whole-scene lightmap.
- [Road hashes](living-wilds/review/roads.json) match for the names, transforms, vertex coordinates and connectivity of all original road and junction objects. The layout manifest is byte-identical. Blender's default Meshopt precision initially moved endpoints. Raising the session-local exponential filter to 24 bits resolved this without changing the source layout. This is high precision, not a guarantee of bitwise losslessness for all attributes. Both GLBs passed all 24 edge matches within 1 mm, 30,193 probes and 12 laps with no unintended crossings. Probes are sampled tests, not collision or vehicle validation.
- Interchange GLB is 71.50 MB with Meshopt. The web GLB is 53.32 MB with Meshopt plus 23 mipmapped KTX2 UASTC images. Three.js loads both decoders locally. Distance culling reduces secondary vegetation. There is no general multi-tier mesh LOD chain yet. Six glTF transform clips animate plunge-pool spray. The browser animates river normal offsets and supplies haze, water reflections, camera-specific cached shadows and detail culling. These effects require renderer code. WebGPU was not tested.
- Blender reported a blocked Windows thumbnail cache write and an exporter warning about choosing the first sampler on a combined input. The saved files reopened. Browser testing found no missing material errors. Shadows are cached per preset and will not update correctly for arbitrary long camera travel.

### Iris Xe sample

[Raw observations](living-wilds/review/chrome.json) from headless Chrome 158.0.8127.108, ANGLE D3D11 on Intel Iris Xe, local Vite. All eleven presets opened, 1100 × 700 resize succeeded, the spray transform changed and no page or console errors were captured.

| Fixed camera, animated water | Samples | Mean frame interval | FPS |
|---|---:|---:|---:|
| Overview at 1440 × 900 | 90 | 16.86 ms | 59.32 |
| Fork at 1920 × 1080 | 120 | 17.78 ms | 56.25 |
| Fork at 1280 × 720 | 120 | 16.67 ms | 60.00 |

The overview submitted 865 calls and 738,642 triangles after warm-up, without shadows. The fork used a cached shadow map. The 1080p sample is below the provisional 60 FPS goal. These are short requestAnimationFrame intervals with a fixed camera and no gameplay. Initial overview runs ranged from 45.76 FPS before KTX2 and culling to 53.85 FPS in an intermediate build. Conditions and materials changed, so the gains cannot be attributed to a single optimization. CPU, RAM, GPU memory and sustained performance were not measured.

## Material sourcing and next dimensions

Powered by Poly Haven. [CC0 asset license](https://polyhaven.com/license) · [Studio search results](catalog.json). Each downloaded directory under [textures](living-wilds/textures) includes a source and checksum manifest. The pilot uses [bark](https://polyhaven.com/a/bark_brown_02), [mossy masonry](https://polyhaven.com/a/brick_moss_001), [cliff](https://polyhaven.com/a/cliff_side), [cobblestones](https://polyhaven.com/a/cobblestone_03), [grass and rock](https://polyhaven.com/a/aerial_grass_rock), [forest litter](https://polyhaven.com/a/forest_leaves_02) and [Ahornsteig HDRI](https://polyhaven.com/a/ahornsteig). Forest Ground 06 was tested and retained as an unused candidate.

After the connected pilot, test marble and sunrise lighting for Celestial, preserving its spectral spans. Unfinished World needs physical paper and graphite masks with the existing ink meshes preserved. The wallpaper search result is unsuitable for paper. Test scanned rock and dry limestone wear on Lost Ages, then asphalt and cold night lighting on Glitched Reality. These are candidates only.
