# Vehicle tuning and sound study

The [Wavey Dynamics discussion of geometric and elastic weight transfer](https://waveydynamics.com/blog/weight-transfer-rc/) informed the separation of contact load and body roll. The [PhysX vehicle discussion](https://forums.developer.nvidia.com/t/physx-3-2-4-vehicles-how-to-interpret-values-from-pxvehiclewheelsdyndata-gettirelatslip-and-pxv/34462) provides background on tire slip. This experiment uses a two-axle approximation with smoothed acceleration, a bounded combined force on each axle, nonlinear slip response, steering assist, damped roll and pitch, and spring compression estimates. A normal impulse reduces impact energy and damage limits available power. The model assumes a stationary barrier and suppresses backwards rebound. It does not compute panel deformation or resolve intervehicle contacts. Grip, spring rates, masses, gearing and effective power are gameplay estimates. Terrain coefficients describe broad surface types. Individual route adapters may use only the tuning multipliers and their native physics.

See [current recorded engine layers](../public/ENGINE-CREDITS.txt) and [verification](../REVIEW.md). The section below describes the underlying fallback.

The audio generator uses a periodic wave with harmonics at engine orders. A four-stroke engine firing evenly produces one pulse per cylinder every two crank revolutions. The two cross-plane V8 designs also use half orders. The throttle drives amplitude, low-pass cutoff and optional turbo or electric whine. No manufacturer recordings are bundled. Search returned video metadata and descriptions. Playback and audio were unavailable, so the timbres have not been verified by ear against these clips.

| Vehicle | Design basis | Listening reference for later comparison |
| --- | --- | --- |
| Black coupe | The exact donor is unknown. [GR Supra](https://www.toyota.com/content/dam/toyota/brochures/pdf/2023/grsupra_ebrochure.pdf#page=5) inspired the turbo inline-six. | [A90 acceleration](https://www.youtube.com/watch?v=IR7HB2Fub6s) |
| Mustang | [Ford Mustang history](https://www.ford.com/mustang/), big-block V8 interpretation | [Retro Classic Car, Mach 1 428](https://www.youtube.com/watch?v=6hlcIT7_kqU) |
| Carbon and gold | [Koenigsegg flat-plane turbo V8](https://www.koenigsegg.com/technical-specifications-jesko-attack). The photo does not establish chassis identity. | [Gold and carbon example](https://www.youtube.com/watch?v=k4xfZsgoUtk) |
| Pagani | [Zonda F](https://www.pagani.com/zonda-f/) naturally aspirated V12 | [Revs and accelerations](https://www.youtube.com/watch?v=bzd-ggV5mKA) |
| Lamborghini | [Aventador Roadster family](https://www.lamborghini.com/en-en/history/aventador-superveloce-roadster) V12 | [Aventador S Roadster](https://www.youtube.com/watch?v=2itoJ1LascI) |
| AMG | [Mercedes-AMG GT3](https://www.mercedes-amg.com/en/mercedes-amg-gt3) naturally aspirated 6.3 V8 | [Track audio](https://www.youtube.com/watch?v=P0wJZkjgNUY) |
| All-terrain hybrid | Fictional six-cylinder and electric drive | No verified production equivalent |
| Ferrari | [Daytona SP3 technical specifications](https://www.ferrari.com/content/dam/ferrari-fcom/news/corporate/2025/07/pdf/CS_Ferrari_Daytona_SP3_Tailor_Made_auction_gbr.pdf#page=4), high-revving V12 | [Ferrari presentation](https://www.youtube.com/watch?v=MLUEcoyXvjE) |

From the parent directory run `node --test series/dynamics.test.js` and `node series/check-sound.mjs` with Playwright and Chrome. The first test checks all 48 car/surface pairs for forward acceleration, braking, steering, load conservation, a handbrake slide and recovery, and a glancing impact. The second renders one second per voice in Chrome OfflineAudioContext at 3,600 rpm and 75% power. All eight had distinct RMS levels and positive peaks under 0.12. These isolated tests do not establish in-game behavior, force accuracy, hardware performance or audio fidelity.

## Route integration

Celestial Divide, Glitched Reality and Lost Ages apply per-vehicle tuning directly to their existing route solvers. The portal pull, collisions, route limits and desert winds still use their native logic. These routes adjust thrust, braking, drag, turn response, grip and engine limits. They do not replace the native solver with the independent suspension experiment above. The selected voice mixes into the existing delay chain and follows pause and mute. The stock motor bed remains at 19% for tire and collision noise, so a faint original motor can remain audible. The Glitched Reality audio bridge transfers the same voice to the paper stage and desert when active.

Run `node --test series/native.test.js` in each of these three experiments. This test supplies the vehicle key via a stand-in document dataset and calls the actual route integration functions. It tests speed, steering, braking, slip recovery and a forced contact for every car. Each experiment also checks speed variation across the fleet. The 27 checks across the three routes passed on Node 24. No GPU, garage or browser portal is exercised by this test.

## Real figures since 26 December 2026

The tables above describe the earlier tuning. The cars now use the figures in `cars.js` through `physics.js`: power, mass, gears, shift time, weight split, height of the centre of gravity, tyre grip and the slip angle where the tyre peaks. `CARS.md` says which of them are estimates.
