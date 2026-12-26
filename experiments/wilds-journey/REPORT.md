# Living Wilds corrective pass • 17 December 2026

[Play locally](http://127.0.0.1:5250/?wilds) · [Setup and controls](README.md) · [Licences and asset lineage](PROVENANCE.md) · [Test data and performance](VALIDATION.md)

This is an isolated playable correction on the Phase 6 branch. The car starts inside the Lost Ages exit, crosses three kilometres of forest and returns to the lake district. The immediate goals were a jungle canopy over the car, a worn earth and stone road, a readable crossing under an organic arch and uninterrupted driving. The original production entry and collaborator worlds are unchanged.

## Audit and response

The earlier build inherited the visual language of the Valdora pass. The road ribbon carried the surface shader's asphalt, signs and fixture batches. The original elevated span came with its own bridge geometry. The open lake horizon, mountain backdrop, ordinary tree distribution, buildings within view distance and exposed road edges kept reading as the same location. Increasing the number of props alone left these cues intact.

The road contract and the visual assets can change independently. The Wilds variant keeps the shared 9.17 m tyre surface and replaces how it is shaded and surrounded. The worker omits the fixture pass, authored joints and conventional signage. The original bridge loader is inactive. The new vaulted structure ends beneath the deck and has no parapets. Existing invisible collision limits remain. The worker packet test checks the entire survey for hard works, signs and rail data. The normal, bridge and elevated camera views were inspected separately.

I found no persistent clay override in the playable colour pass. Depth-only overrides are part of the shadow rendering. The asset library GLB intentionally omits materials, so opening it in isolation does not reproduce this world. The client awaits the mesh bank and every colour/normal pair, then assigns material shaders before drawing. Browser captures show the result with surface colour, directional shadows, creeks, wet reflections and foliage. There is no grey proxy mode selected for this evidence.

## What the driver encounters

| Section and approximate survey station | Composition and gameplay evidence |
| --- | --- |
| 13–90 m | [The Mouth](evidence/drive/mouth.jpg) uses the entrance tunnel with carved side pieces, bronze animals and an opening into greenery. This is a short representation of the exit, without replacing the Lost Ages project. |
| 90–300 m | [First reveal](evidence/drive/reveal.jpg), [spray](evidence/drive/falls.jpg), [root arch](evidence/drive/arch.jpg) and [dense grove](evidence/drive/grove.jpg). Water and arches recur at different scales. |
| 300–760 m | [First gateway](evidence/drive/temple.jpg) and [unrailed crossing](evidence/drive/crossing.jpg). A 240 m viaduct has twelve bays, hanging vines and freestanding arches. |
| 760–1,350 m | [Waterfall valley](evidence/drive/mist.jpg) and [forest shrines](evidence/drive/shrines.jpg). Water sources centre at 152, 949 and 2,392 m. |
| 1,350–2,100 m | [Guardian avenue](evidence/drive/guardians.jpg), [aqueduct approach](evidence/drive/aqueduct.jpg), [ruins](evidence/drive/city.jpg) and [switchback](evidence/drive/switchback.jpg). |
| 2,100–2,990 m | [Rapids](evidence/drive/rapids.jpg) give way to [broken paving and root cover](evidence/drive/causeway.jpg). |
| 2,990–3,090 m | [Approach](evidence/drive/approach.jpg), [activation](evidence/drive/activation.jpg) and [entry](evidence/drive/entry.jpg). The surrounding vegetation stays in place until the crossing. |
| 3,090–3,900 m | [Crossing](evidence/drive/through.jpg), [wake](evidence/drive/wake.jpg) and [Valdora](evidence/drive/valdora.jpg). The destination village is prepared offscreen and visible only on the destination side. |

These are live Chrome WebGL canvas captures with the regular chase camera. The DOM instruments are outside the captured canvas. [play.json](play.json) records the actual stations, ticks and controls. Capture thresholds are requested positions and actual frames may be later.

## Material and composition inspection

The following images are separate fixed viewpoints in the same rendering code. They hide the Porsche and use the test camera to inspect detail. They do not contribute to driving timings.

[Forest floor](evidence/detail/floor.jpg) · [Leaf detail](evidence/detail/leaf.jpg) · [Roots](evidence/detail/roots.jpg) · [Overhead canopy](evidence/detail/vault.jpg) · [Hanging vines](evidence/detail/braid.jpg) · [Spray and rocks](evidence/detail/rapids.jpg) · [Wet road](evidence/detail/wet.jpg) · [Rain](evidence/detail/rain.jpg) · [Bridge side](evidence/detail/bridge-side.jpg) · [Lions](evidence/detail/lion.jpg) · [Guardians](evidence/detail/sanctuary.jpg) · [Terraces](evidence/detail/city.jpg) · [Portal](evidence/detail/living.jpg)

The references for big trees and portal shape drove the overlapping arch and supporting trunks. The portal material and action frames informed the plants, irregular luminous inner edge, airborne motes and ribbons alongside the Porsche. The exit and track images informed the shift from shaded tunnel to damp stone and soil. The built structures and small object studies informed the ruined stairs, terraced forms and reliefs. The images themselves are absent from the game.

## Implementation boundaries

- [journey.ts](journey.ts) binds a fresh copy of the seed 2048 pass before session initialization. It splits ownership of the first road at 90 m and uses the existing 3,090 m join. Two zero-length graph portals connect coincident endpoints. The graph's choices and itinerary checks resolve exits. The checked-out pass has no exported RouteCursor class, so a small cursor reads the current Drive lane, longitudinal distance and next exit. [region.ts](region.ts) updates the dimension and selects the renderer. The six-world order constrains the seams. Only this portion of the itinerary is playable here.
- [entry.ts](entry.ts) gates the return edge only. Activation light builds over the final 100 m. Input capture starts on positive forward travel within the smaller of 16 m and 0.21 seconds of travel. The shared control sample is gated before each 120 Hz physics step. The entry requests existing pursuit steering, removes manual throttle, braking, handbrake, steering, boost, recovery and route choice, and eases from applied throttle to a modest forward drive. The controller continues integrating position, contacts and velocity. There is no car transform reset. The switch happens when Drive changes lane. The lock lasts 72 simulated ticks by default and expires even on a missed crossing. It unlocks on simulation exceptions. The one-shot latch resets with a new session.
- [threshold.mjs](threshold.mjs) renders an irregular translucent light field, 460 points and two car-local currents. The field follows the root silhouette. Charge also affects bark, flowers and road illumination. A short reversible field-of-view pulse accompanies the crossing. No new sound, camera mode, traffic, pickup logic or vehicle equation was added.
- [trail.glsl](trail.glsl) combines distorted stone courses, weathered edges, soil, silt, twin wear zones, moss and wetness using distance and lateral coordinates. [catchment.mjs](catchment.mjs) limits opposing banks at bends. [trees.js](trees.js) places emergent trees and reserves openings. [grove.mjs](grove.mjs) combines the leaf, root and architectural meshes with the worker vegetation. Materials use sRGB albedo, normal maps, packed roughness, alpha cutouts, wind, leaf backlighting and world-space weathering. Moisture and the sky respond to the selected weather and time of day.
- The WebGL2 renderer retains the reviewed Strada optics, sky machinery, shadow cache, reflections, streaming and fidelity controls. The jungle has its own low forest horizon and warmer humidity treatment. Cascades reuse the original animation and spray. The distant lagoon uses approximate reflected sky and banks. The controlled approach keeps the lake-district skyline and houses hidden through the forest.
- Worker chunks follow the reviewed pass survey. Plant and structure placements are deterministic. Visible instances are packed by mesh every four metres, with shorter ranges for smaller assets. Reflection passes use the nearest portion of each batch. Auto varies internal pixels and interleaves auxiliary work. The new library has 41 mesh objects in a 4,016,396 byte GLB. Materials are shared across instances using 512 and 1,024 pixel WebPs. Original Blender sources, older exports and comparison entries remain separate.

## Remaining visual work

The screenshots show a distinct wooded passage and a continuous playable causeway. They also show less variation and fine detail than the supplied images. Some foliage reads as cards, branches and arch silhouettes recur, and reliefs, guardians and terraces still show simplified shapes. Stone courses can look regular at speed. The water edges, distant lagoon, bridge piers and contact between vines and masonry need closer art direction. The lighting approximates humidity without a physically simulated volume. The tunnel uses the current boundary geometry and decoration, without a newly sculpted Pharaoh head. A hero sculpt, additional canopy and temple variants, more local leaf litter, better LOD transitions and more even frame pacing are still needed for the requested photorealism.
