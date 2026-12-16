---
name: dimension-environment-prototyper
description: Prototype Dimension Racer environments from visual references using Blender Python, modular assets, GLB exports, and Three.js previews. Use when creating or iterating on a 3D racing environment or its road network.
---

# Dimension Environment Prototyper

Build the requested environment to a coherent, inspectable prototype, using supplied references and existing project conventions. This workflow applies across the proposed jungle, ancient, celestial, sketch and surreal dimensions as well as new directions. Treat those themes as possibilities, not finalized levels, ordering or story. Inspect relevant project files and assets first, and respect the requested scope.

## Reference and design

- Inspect the supplied images directly. Extract composition, silhouettes, palette, materials, lighting, atmosphere, scale and road cues. Separate visible evidence from assumptions and translate it into a small set of actionable visual priorities. If no reference is supplied, use the brief and identify visual assumptions.
- Plan a driveable spatial layout at an appropriate scale. Represent roads as connected routes with explicit junctions, branches and loops when requested. Check endpoints, widths, elevation transitions, intersections and clearance for continuity. Keep the route legible from a driving camera. Do not infer gameplay or progression from the artwork.
- Block out the terrain, roads and major landmarks before detailing. Use reusable modules and procedural parameters for architecture, vegetation and set dressing, with deliberate variation and readable silhouettes. Retain useful editability and reproducible generation, including a seed where randomness is used.

## Build and export

- Use Blender Python for scene generation and editing. Make a complete environment within the requested scope, including road surfaces, terrain, structures, vegetation and environmental detail as appropriate to the reference. Keep authored source files and scripts separate from runtime assets. Avoid one monolithic asset when modular pieces or chunks better support editing and streaming.
- Establish materials and lighting that reproduce the reference's hierarchy and mood. Use atmosphere with browser performance in mind. Blender-only shaders, lights and effects may not transfer to glTF or match Three.js, so plan supported materials and recreate or approximate unsupported effects in the preview. Note visible differences.
- Export GLB with the intended objects, transforms, scale, normals and material/texture assignments. Check orientation and units on import. Reuse geometry and materials, limit draw calls and texture memory, and use instancing, LOD, culling or compression when justified by measurement and supported by the pipeline. Avoid adding optimization tools or dependencies without a concrete need. Record external asset sources and licenses.

## Preview and iterate

- Integrate a Three.js browser preview using the existing Vite application or a suitably isolated preview when appropriate. Load the exported GLB, frame the environment from useful overview and road-level cameras, and handle resize and loading failures. Respect the project's WebGL 2 baseline and avoid changing game architecture for a preview.
- Render and inspect screenshots from both overview and driving viewpoints. Compare against the reference and brief for composition, route continuity, scale, lighting, material readability, repetition and visual defects. Make targeted improvements and inspect again until the requested result is achieved or a concrete limitation prevents it.
- Verify the export loads in the browser and check console errors, missing textures, clipping and road seams. When feasible, measure draw calls, memory, load time and frame timing on the Iris Xe laptop. State conditions and measurements without treating a simple preview as proof of full-game performance. Report deliverable paths, assumptions, verification and remaining limitations.
