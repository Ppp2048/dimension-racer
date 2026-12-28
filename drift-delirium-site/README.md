# Drift Delirium, ready to publish

The finished game, built from this branch with `experiments/04-lost-ages/site/pack.mjs`. Do not edit these files by hand: build again.

- `dist/client`: the static files.
- `dist/server/index.js`: the worker. It serves the files through `env.ASSETS` and introduces a phone to the game at `/phone-link`.
- `migrations`: the one table the worker needs, in a D1 database bound as `DB`.
- `SHA256SUMS`: run `git lfs pull`, then `shasum -a 256 -c --quiet SHA256SUMS` in this folder. No output means every file is complete.
