# Working on Dimension Racer

## Before edits

1. Read [README](README.md), [architecture](ARCHITECTURE.md), [project context](docs/PROJECT_CONTEXT.md), [collaboration](docs/COLLABORATION.md), [environment status](docs/ENVIRONMENT_STATUS.md) and the [refinement handoff](docs/ENVIRONMENT_REFINEMENT_HANDOFF.md). Check [progress](experiments/refinement/REFINEMENT_PROGRESS.md) and the selected world's work log and report before environment work.
2. Inspect the branch, status including untracked files, LFS hydration and active Blender jobs. Preserve other work. Never reset, clean, force-push, interrupt jobs or replace a binary to resolve a conflict. Coordinate binary ownership first.
3. Use the project [environment skill](.agents/skills/dimension-environment-prototyper/SKILL.md) for scene work. Inspect all four matching reference images together. Keep the living forest, monumental stone, celestial observatories, drawn paper world and fractured digital architecture visually distinct.

## Scope and asset safety

- Keep production in `src/` strict TypeScript. The current app is a WebGL2 smoke test. Keep experimental JS, Blender, physics and rendering changes under experiments. No production integration, portals, cars, physics dependency or gameplay decisions as a side effect of an art task.
- Never overwrite original Blender files, GLBs, references, route manifests or accepted pilot/R2 evidence. Work in a versioned copy. Scripts may overwrite adjacent files. Follow the handoff to isolate runs. Keep procedural sources, seeds, object and collection names, material assignments, metres and axis transforms.
- Preserve road geometry, joins, loops, grade separation, lane widths, portal reserves and driving clearances. Any track change requires explicit owner approval first. Separate visual meshes from collider candidates.
- Keep heavy jobs sequential. Check Blender, Studio and Open Painter availability before authoring. Report missing integrations. Do not transmit project data or use someone else's account without authorization.
- Use Git LFS for binary assets. Ordinary working .blend files are ignored. Only publish reviewed sanitized *.shared.blend copies. Never stage credentials, personal paths, caches or backups.

## Verification and delivery

- Every new or changed model rendered by the six-chapter Tour must go through the Meshoptimizer build and delivery checks before preview or release. Use `node experiments/dimension-loop/run.mjs build`, serve with the same script, then run `node --test experiments/dimension-loop/delivery.test.mjs` with TOUR_PORT set to the server port. Register new model formats or folders in the packer, policy and tests. Require EXT_meshopt_compression for GLBs. For opaque binary models, compare exact round trips and keep the smaller representation. Preserve source assets. Reuse decoded buffers and instance animated geometry. Never re-encode geometry in the frame loop.

- Use Node 24 and lockfiles. Run `npm run build` and `npm test` for app changes. For assets run `npm run assets:setup` then `npm run assets:check`. Also run the dimension checker on the actual candidate and inspect the Blender scene, export and browser with matched camera renders. Review console errors, resizing, motion, lighting, textures, height and junctions.
- Compare performance at 1080p and 720p. Identify hardware, renderer, camera, timings and limitations. Keep historical measurements intact. No production or realism claims based on export alone.
- Update the affected report, status and progress. Check staged names, sizes, secrets and LFS pointers. Make focused Conventional Commits and use a reviewed PR. Never invent validation results or publish changes without authorization.
