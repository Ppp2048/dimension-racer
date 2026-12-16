
# Dimension Racer — Architecture

## 1. Project Overview

A browser-only, immersive 3D racing game featuring multiple visually distinct dimensions connected through portals.

The initial experience targets single-player gameplay. Phone-based companion controls are supported through QR pairing and WebSockets.

## 2. Technology Stack

- Language: TypeScript
- Build tool: Vite
- 3D rendering: Three.js
- Physics: Rapier and Jolt (under evaluation)
- 3D authoring: Blender
- Asset format: GLB / glTF
- Geometry optimization: Meshopt
- Texture compression: KTX2 / Basis
- Controller communication: WebSocket
- Backend services: Node.js where required

## 3. Browser Rendering Strategy

WebGL 2 is the initial compatibility baseline.

WebGPU will be evaluated as an optional rendering path.

The rendering architecture should avoid unnecessary dependence on experimental browser features.

## 4. Initial Browser Support

Desktop game:
- Chrome: Latest stable and previous major version.
- Edge: Latest stable and previous major version.
- Firefox: Latest stable.
- Safari: Latest stable on macOS.

Phone controller:
- Chrome on Android.
- Safari on iOS.

Mobile 3D gameplay is not part of the initial release target.

## 5. Initial Performance Targets

Target devices:
- Apple Silicon MacBook.
- Intel Iris Xe integrated graphics class.

Performance objectives:
- Target: 60 FPS at 1080p.
- Minimum acceptable target: 30 FPS at reduced graphics settings and 720p.
- Avoid major frame-time spikes during portal transitions.
- Measure memory usage, loading time and draw calls.

These are provisional targets and must be validated through Phase 2.

## 6. Project Structure

The following is the proposed production layout. The isolated [Phase 2 graph](docs/ROUTE_GRAPH.md) lives under `experiments/route-graph/`. Its plain TypeScript data flows into the Three.js viewer and can supply identical replay inputs to future physics adapters.

src/
- app/
- core/
- rendering/
- vehicle/
- physics/
- worlds/
- portals/
- input/
- controller/
- ui/

assets/
- source/
- processed/
- environments/
- vehicles/
- textures/
- audio/

docs/
- architecture/
- game-design/
- art-direction/

## 7. Asset Conventions

- Blender source files remain editable.
- GLB/glTF files are used for runtime 3D assets.
- Optimize geometry and textures before integration.
- Repeated environment objects should use instancing where appropriate.
- Maintain a record of asset source and licensing.
- Keep source assets separate from processed runtime assets.

## 8. Code Conventions

- Use TypeScript.
- Enable strict type checking.
- Keep rendering, physics, input and gameplay systems modular.
- Avoid unnecessarily coupling dimensions to each other.
- Use reusable components for common environment elements.
- Use Git branches for isolated changes.
- Merge reviewed changes through pull requests.

## 9. Performance Principles

- Level of Detail (LOD).
- Instanced rendering.
- Frustum and distance culling.
- Texture compression.
- Geometry optimization.
- Selective post-processing.
- World and asset streaming.
- Proper disposal of unused Three.js resources.

## 10. Scope Guardrails

- Browser-only delivery.
- Single-player first.
- Multiplayer remains undecided.
- Dimension count and final game objectives remain flexible.
- Renderer decisions must be validated through prototypes.
