# Tour opens and plays

Share the [game](https://dimension-racer.leaflessmacaw256.chatgpt.site/). Bookmark [creator totals](https://dimension-racer.leaflessmacaw256.chatgpt.site/creator) separately. Use the ChatGPT account that owns the Site. The sign-in is for the report. Anyone with the game link can open the Tour. **Refresh totals** reads the live database. **Save offline copy** downloads an HTML snapshot that can be opened on the laptop. The snapshot contains aggregate numbers, so keep it private.

The Site collects while the laptop is off. No laptop server, firewall exception, database key or public dashboard is needed. A local test game writes only to its own local SQLite file.

## How to interpret the numbers

- An **open** is the first time the top-level Tour page is visible. An actual **play** starts at 1 m/s in a live chapter. Browsing the garage and starting the engine alone do not count.
- Each page increments each counter at most once. Pauses, chapter changes and switching cars on the same page add no plays. Assisted driving can count. Inspection and standalone flight previews are excluded.
- These are events. A person can reload, reopen or use several devices. The creator's own visits, bots and forged requests can count too. Offline requests and blockers may cause undercounts. An open and its play can fall on different UTC dates.
- Only UTC day, opens and plays are stored by the counter. There is no persistent player identifier, per-visit record, fingerprint, location, car choice or driving trace. No analytics cookie is set. The former test switch and browser ID are retired. See Settings → Credits & privacy on the public Tour.
- View all-time totals, the current seven UTC days and active days over the last 30 days. Do not interpret the numbers as unique or returning people.

## Deployment

`insights/worker.mjs` accepts only same-origin empty POST increments at `/tour-stats`. The hosted D1 database uses the DB binding and the schema in `insights/drizzle/0001_counts.sql`. No visitor identity is required for increments. The creator routes require the trusted Sites identity and the configured owner email in the server-only TOUR_CREATOR_EMAIL variable. Do not serve this Worker behind a proxy that accepts untrusted identity headers. Keep the exported report, DB and credentials outside public assets.

The standalone Sites distribution uses the project's shared audio bank. Private recordings and the private flight dialogue stay local. The [phone controller](phone/README.md) uses a temporary per-game link on the public Site and the original LAN relay in the local build. Manufacturer and livery permissions and some model additions remain unverified as noted in [Fleet](FLEET.md) and the vehicle credits.

## Reproduce the local checks

From the Tour worktree, using Node 24 and the existing locked dependencies, run the following.

```powershell
$env:TOUR_SHARED_AUDIO='1'
node experiments/dimension-loop/run.mjs build
$env:TOUR_STATS='test'
node experiments/dimension-loop/run.mjs serve 5287
```

From a second terminal in the same worktree run the tests.

```powershell
Set-Location experiments/dimension-loop
$env:TOUR_SHARED_AUDIO='1'
$env:TOUR_PORT='5287'
node --test insights/summary.test.mjs delivery.test.mjs
node tour-stats.test.mjs
```

Test reports are in `test-results/plays-preview/`. For ordinary local play omit TOUR_STATS. Open `.local-insights/dashboard.html` from disk and refresh after activity. The local counts are separate. Use its private live link for the published game. Start a fresh server after changing server code.

The release is staged from the packed shared build with `node insights/stage.mjs` after setting the existing Site project ID using the Sites helper in an isolated `.site-build` folder. Run `node build.mjs` there, then `node insights/release.test.mjs` from this folder. The release check serves the distribution with a local in-memory database and drives one start in each world. The upload helper `insights/batches.mjs` prepares cumulative slices of a reviewed, Git-indexed distribution within the per-push limit. Only publish the complete tree. Preserve existing remote history for updates.

## Verification

Chrome on the Iris Xe laptop recorded one open and one play at each of 1280 × 720 and 1920 × 1080. The release simulation recorded six opens and six plays from six separate launches covering all six worlds. The access checks used synthetic Sites identities. The published account's actual sign-in requires the owner.

[Earlier speed dial and opt-in test results](INSIGHTS-PREVIEW.md) are archived. The historical actions and measurements there describe the old preview only.

### Published release

Sites version 1 uses tree 77378ab9cd06fb209a36977db099af1ef526a231, source commit 4b1757bd6812b127668d2434d1eeacb97da2e019. The separate Sites repository uses three incremental upload commits because of the 64 MiB push limit. Only the verified complete version was published. A signed-out Chrome run on the deployed URL loaded the opening video, launched the garage and drove in Valdora. The server returned HTTP 204 for both increments and D1 showed the play. Signed-out dashboard and download requests redirected to sign-in. Launch checks and automatic previews can contribute to the initial totals.

Sites version 2 restores [public phone control](phone/README.md). Pairing requests use a separate temporary table. Loading a controller page does not increment the game counters.
