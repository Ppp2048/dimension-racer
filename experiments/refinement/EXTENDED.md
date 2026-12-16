# Extended animated preview samples

Chrome WebGL2 on Intel Iris Xe. Each row uses 60 warm-up frames followed by 300 requestAnimationFrame intervals at each size. Scene startup is separate. Values use the compressed web asset in a local preview. The 720p setting lowers resolution and applies shorter detail distances where implemented. Actual per-frame GPU execution time was not measured. See [short matched comparisons](MEASUREMENTS.md) for the original, exchange and web assets.

| Dimension and raw data | Camera | 1080p FPS | Mean ms | p95 ms | 720p FPS | Mean ms | p95 ms | GLB load ms | Ready ms | 1080p JS MiB |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| [living-wilds](living-wilds/v2/review/Web-extended.json) | Fork | 59.80 | 16.72 | 16.90 | 60.00 | 16.67 | 16.80 | 941 | 3198 | 172.4 |
| [celestial-divide](celestial-divide/v2/review/Web-extended.json) | Causeway | 60.00 | 16.67 | 16.90 | 60.00 | 16.67 | 16.90 | 437 | 2316 | 65.4 |
| [unfinished-world](unfinished-world/v2/review/Web-extended.json) | Fork | 60.00 | 16.67 | 16.80 | 60.00 | 16.67 | 16.90 | 410 | 1964 | 56.8 |
| [lost-ages](lost-ages/v2/review/Web-extended.json) | Avenue | 47.49 | 21.06 | 33.70 | 60.00 | 16.67 | 16.90 | 577 | 3086 | 130.1 |
| [glitched-reality](glitched-reality/v2/review/Web-extended.json) | Chase | 59.02 | 16.94 | 17.70 | 57.70 | 17.33 | 17.00 | 1408 | 7598 | 118.7 |
