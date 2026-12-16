# Project context

Dimension Racer is a desktop browser racing project. The long-term idea is to steer through portals into visually distinct worlds while maintaining speed and orientation. Each world has a connected road network with decisions at forks, reconnecting paths and repeatable loops. The intended viewpoint follows the vehicle in third person. Roads should support repeated laps without a forced ending. The precise transition mechanics and route selection rules remain open.

## What is decided

- Single-player first. Phone browsers are planned as optional companion controllers through QR pairing and WebSockets. Node.js can provide pairing and transport if needed. Initial mobile 3D gameplay is outside scope.
- Five current art studies cover jungle and overgrown ruins, ancient monumental landscapes, luminous floating cities, an unfinished drawing and a fractured digital world. These are the current prototypes. There is no fixed final order or dimension count.
- Scoring, collectibles, milestones, multiplayer, narrative and win conditions are undecided. Future portals have reserved space. No production driving, portal or phone controller implementation exists.
- The isolated [Phase 2 Route Lab](ROUTE_GRAPH.md) generates repeatable road loops and logical portal links across the five dimensions. Its placeholder layout is independent of authored tracks. Replay fixtures can support a later physics comparison.
- The production foundation uses Vite, strict TypeScript, Three.js and WebGL2. Playwright Test covers Chromium startup. The [architecture](../ARCHITECTURE.md) describes intended modules. The only production scene is a rotating cube. All five art studies and the physics test run independently.
- Target modern desktop Chrome and Edge first. Firefox and macOS Safari are additional compatibility targets. Later test Android Chrome and iOS Safari for phone control. No cross-browser parity claim.
- Evaluate Three.js WebGPURenderer with WebGL2 fallback. Styled previews still depend on custom WebGL shaders. The WebGPU viewer shows GLB content with basic lighting. Full renderer migration is open.

## Constraints and evidence

The only required baseline is Windows 10, i7-1255U, 16 GB RAM, integrated Intel Iris Xe, 1920 × 1080 display. Aim for 60 FPS at 1080p and at least 30 FPS at 720p with reduced settings. Report sustained movement and portal stalls separately. An Apple M3 can help with authoring and additional tests. An optional Ubuntu Ryzen 5 3600 with 16 GB and a GT 210 can run builds or lightweight services. Do not assume modern graphics support there.

Use modular Blender sources and seeded Python, named shared assets, separate runtime GLBs and collision proxies. The [pipeline](../experiments/refinement/WORKFLOW.md) uses Blender Meshopt, Basis KTX2, glTF Transform for proxy strips, material reuse, selective instancing, LOD and culling. Universal LOD chains and streaming remain future work. Record licensing for every new asset. Keep supplied references private unless separate redistribution rights are confirmed.

[Jolt and Rapier](../experiments/refinement/physics/COMPARISON.md) were compared on a standalone lane. Single-thread Jolt is the provisional candidate for the next handling test. Rapier remains relevant for its raycast vehicle controller. Neither engine belongs to the production dependencies. Test slopes, suspension, junction seams, input latency and camera clearance before choosing.

## Roadmap and present boundary

The roadmap goes from foundation through visual studies, technical prototype, a polished vertical slice with a transition, repeatable asset production, additional dimensions and release optimization. Art experiments have progressed beyond the cube. The [Phase 0 foreground baseline](PERFORMANCE_BASELINE.md) remains incomplete. The [environment measurements](../experiments/refinement/EXTENDED.md) are separate. No phase advances automatically from the existence of exported files.

Start with the [current status](ENVIRONMENT_STATUS.md) and [artist handoff](ENVIRONMENT_REFINEMENT_HANDOFF.md). The next useful technical evidence is a moving-camera profile on the baseline machine, especially through the Lost Ages gate and high-density canopy sections.
