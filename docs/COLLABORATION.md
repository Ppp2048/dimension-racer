# Collaboration

## First checkout

The GitHub repository is private. Accept repository access using your own GitHub account. Use the HTTPS remote with the Git credential manager or GitHub CLI. Never put a token into the URL. Install Git, Git LFS, Node 24 and a current desktop browser. Blender is needed only to author or inspect native files. Follow the [root setup](../README.md) and run the checks below from the repository root.

```sh
git remote -v
git lfs ls-files
git lfs fsck
npm run build
npx playwright install chromium
npm test
npm run assets:check
```

If a GLB opens as a small text pointer, check your account access and run `git lfs pull` followed by `npm run assets:setup`. Stop on missing LFS objects or quota errors. Do not save over pointers in Blender. Playwright needs port 4173. The gallery uses port 5192. Chrome is required by the separate historical capture scripts.

## Ownership

- Coordinate in a GitHub issue or PR before editing. Record the dimension, scene revision, target cameras and who will edit the binary. One active editor per scene avoids unmergeable changes.
- The owner approves new track layouts, route changes, production integration and major dependency choices. A dimension contributor owns the generator, materials, evidence and report for that contribution. Ask another contributor to review shared runtime, packaging and collision changes.
- Keep the shared project skill in `.agents/skills/`. User-specific Codex settings, local Blender extensions, sign-ins, machine caches and assistant credentials stay on each machine.

## Work on a branch

Start from a clean checkout. Save unrelated edits on their own branch first. Use one topic per branch and the project Codex prefix for agent work.

```sh
git switch main
git pull --ff-only origin main
git lfs pull
git switch -c codex/living-wilds-canopy
```

Follow the [refinement handoff](ENVIRONMENT_REFINEMENT_HANDOFF.md). Preserve earlier revisions. Never use a force push, rewrite shared history, or resolve a binary conflict by silently choosing one version. Coordinate, keep both files under different names, then regenerate from the reviewed script or reconcile in Blender.

## Commit and review

1. Stage explicit paths. Use Conventional Commits, for example `feat(environments): vary fig crown silhouettes` or `test(environments): check temple clearances`. Separate authored changes, validation and evidence when meaningful.
2. Check `git diff --cached --stat`, `git diff --cached --check`, `git diff --cached` and `git lfs status`. Review sizes, author identity, licenses, private data and generated files. Never bypass LFS hooks. Plain working Blender files are ignored by design.
3. After committing run `git lfs fsck` and `git status --short`. Push with `git push -u origin HEAD` when authorized. Open a draft PR to main and request review.
4. Include changed paths, matching camera pairs, seed, new asset sources and licenses, results and hardware, route and clearance checks, file-size impact and remaining risks. Require review before merging. Prefer a fresh clone check if LFS files or the dependency graph changed.

## Blender publishing

Keep the editable working source outside tracked paths or as an ignored .blend file. Never edit accepted *.shared.blend files in place. With Python 3.14, `python tools/share_blend.py path/to/NewRevision.blend` creates a new *.shared.blend beside a supported Blender 5.2 seekable Zstandard file. It clears the saved Windows Documents directory, checks frame integrity and refuses to overwrite an existing destination. On a Mac or another unsupported layout, inspect the binary and produce a clean separate copy before publication. Inspect packed metadata, external images, scripts and text blocks regardless of platform. Check the result with Blender and verify its LFS pointer. The helper is not needed to play or edit the included scenes. For new revisions, add an input hash entry only if a legacy script actually requires a local alias. Do not replace the historical hash evidence.
