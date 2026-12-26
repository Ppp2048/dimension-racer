# Tour instruments and private play statistics

[720p dial](evidence-insights/driving-1280.jpg) · [1080p dial](evidence-insights/driving-1920.jpg) · [Test dashboard](evidence-insights/report.png) · [Mobile layout](evidence-insights/mobile.png)

## Try it locally

Use Node 24 in the Tour worktree. The earlier server can keep running on 5283 with stats disabled. To restart the local creator preview after closing port 5284, run these commands from the worktree root.

```powershell
node experiments/dimension-loop/run.mjs build
$env:TOUR_STATS='1'
node experiments/dimension-loop/run.mjs serve 5284
```

1. Open [the local game](http://127.0.0.1:5284/). Choose **Settings → Share play stats**. The initial setting is off.
2. Play, then pause. Open `experiments/dimension-loop/.local-insights/dashboard.html` directly in a browser. Refresh to see updates. The server regenerates the file after submissions. Only a user with filesystem access should be able to open it. The packed Tour has no local HTTP route for the report or database.
3. Turn the setting off to stop sending and remove this browser's ID. Disabling stats also stops other active tabs on that origin. Submitted summaries remain until expiry. A regular server launch without `TOUR_STATS` disables collection and hides the option.

The local SQLite file and report are ignored by Git. Keep them off web servers, including any development server that exposes the whole checkout. The [example](evidence-insights/report.png) contains automated test activity only.

## Interpret the counts

- Page views count participating page loads, including opting in mid-page. Each visit counts as one drive when a moving car first reaches 1 m/s. Browsing vehicles or starting the engine alone adds no drive. Each car counts once per drive when used. Assisted motion counts. The six most used vehicles appear first.
- Player counts use a random browser ID. Multiple devices, a shared browser and storage resets affect estimates. Repeat players drove on two or more visits. Returning players drove on different UTC days in the chosen window. The time ranges use visit start times.
- A completed lap follows all six world changes in order back to the starting dimension. The host counts first paint at entry plus the in-place Sphinx crossing. A restart breaks the sequence. Finishers count unique participating browsers with at least one such lap.
- Slow spots show intervals of at least 80 ms between moving frame callbacks, grouped by 250 m sections. The transition tab measures time from the driver's exit message to the destination's first paint message. Lost Ages and Living Wilds share a renderer, so the Sphinx tunnel remains in the road samples. Hidden pages, paused intervals and stationary time are excluded from the road timer. The numbers help locate problems. They do not identify the GPU or CPU cause.
- The host records aggregate sound tests, pauses and mid-drive swaps. No input log, precise trajectory, recording, account name or email goes into these tables. The database holds one cumulative snapshot per participating visit. Revisions prevent duplicates. Summaries are sent on changes such as the first drive, crossings and pause, at 15-second intervals when dirty, and on hiding/leaving. Closing abruptly or network failure can lose the last samples. New visits prune data older than 30 days.
- Public client reports are estimates and can be forged. Add hosted abuse limits before a public release. Reports refresh on demand and aggregate the latest 1, 7 and 30 UTC calendar days.

## ChatGPT Sites release handoff

The current Tour runs on Node locally. This change provides a Worker-compatible handler and D1 migration for the future Site. No Site was created, no hosted identity was assigned and no game assets or reports were uploaded.

1. Prepare the packed Tour for a server-backed Site. Preserve model compression and response headers, world URLs and film range serving. The local phone relay uses a LAN server and needs its own hosting solution. Exclude private audio with `$env:TOUR_SHARED_AUDIO='1'` before a full rebuild. Review game asset redistribution permissions separately.
2. Bind D1 as `DB`, put [the SQL migration](insights/drizzle/0000_tour.sql) in the Site's migration sequence and apply it through the Sites build. Keep `insights/local.mjs`, test reports and local data out of the server bundle.
3. In the Site's Worker, call `await sitesInsights(request, env)` from [store.mjs](insights/store.mjs) before static routing. Return any non-null response. Serve the game host HTML with `data-stats` on the html element after enabling the endpoints. Keep the client module at `/wilds/tour-stats.mjs` and the roster beside it.
4. While the Site is private, configure the server-only `CREATOR_ID` with the owner's authenticated ID for **that Site**. Use only the identity supplied by the Sites platform. Never derive it from visitor input or grant ownership to the first visitor. The server requires an exact owner match for every `GET /creator` and disables caching. Missing configuration, anonymous visitors and other accounts receive 403. Use Sites sign-in to access the report. The public write endpoint accepts bounded, validated same-origin submissions and returns no records.
5. Validate the hosted access rules with the owner, an unrelated account and an anonymous browser before publication. Confirm private routes cannot be served by a static fallback. Review the [Sites sign-in guidance](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites) and [privacy checklist](https://help.openai.com/en/articles/20001341-preparing-a-privacy-policy-for-your-chatgpt-site) for the release page.

## Verification

The shared speedometer has a lighter transparent face, larger numerals, an open arc and an unboxed gear. Metric ticks use 10 km/h steps and imperial ticks use 5 mph. The physical speed, cockpit calculation and drivetrain are unchanged.

The packed build, both driver type checks, four delivery tests, five analytics tests, root build, five route tests and two Chromium tests passed. The cockpit test verified braking in Valdora and Unfinished World in both units. The opt-in test ran twice at both sizes, checked gears 1–4, captured the dashboard, verified opt-out, and saw no browser errors. Locally simulated Sites requests tested an owner, a non-owner and missing identity. Completion logic used synthetic sequences. A hosted deployment and human six-world playthrough were outside this check.

[First run](evidence-insights/review.json) · [Repeat](evidence-insights/repeat.json). Windows, Chrome 159.0.8154.108, Intel Iris Xe D3D11, Porsche chase view in Valdora. These are short 4.5-second browser callback samples starting above 30 km/h with adaptive graphics. They measure callback cadence, not GPU presentation rate.

| Viewport | Callback rate, first / repeat | p95 interval | Longest gap |
| --- | --- | --- | --- |
| 1280 × 720 | 41 / 38 Hz | 34 / 50 ms | 300 / 333 ms |
| 1920 × 1080 | 39 / 41 Hz | 50 / 34 ms | 83 / 67 ms |

The dashboard detected hitches during the launch straight. This update did not fix those hitches. Vite still reports large bundles.

To repeat, start a separate server using `$env:TOUR_STATS='test'` and port 5285. From another terminal run the following.

```powershell
Set-Location experiments/dimension-loop
$env:TOUR_PORT='5285'
node --test insights/summary.test.mjs delivery.test.mjs
node tour-stats.test.mjs
node speed-shadow.test.mjs valdora-0 paper-3
```
