# Marble Spins: technical documentation

*One-page status for anyone taking over the code, such as a new CTO. Read this first, then the documents below. Last reviewed 27 Dec 2026, in the Sunday docs review that runs every week. Mirrored in the claude.ai project "Marble Race" under `cto/`.*

## Status, 27 Dec 2026

**What it is:** Marble Spins is a free online marble racing game. Players drop a marble into a live 20-marble race, decided on the server by real physics. Purchases only change how a marble looks (or, with track packs, which tracks a player can race), never how it races. Races are decided once, from a seed, and never change.

**Where it stands:**
- **Launched 1 Dec 2026** with the Holiday Season (the 31 holiday tracks as "Winter Wonders", the season pass). **The season ends 7 Jan 2027, 23:59 Swedish time**, by itself from the `seasons` row: the holiday tracks then open free to everyone, the pass and Winter 2026 marbles stop selling, and the top 100 get the season badge. There is no automatic website rebuild then: on or after 8 Jan press Redeploy in Vercel so the pre-rendered pages drop the holiday wording (runbook). The website shows the App Store and Google Play badges ("Now on iPhone and Android", since 4 Dec); the store releases themselves aren't recorded on Main.
- **Website:** marblespins.com (Vercel builds every push to `Main`; production at `f616611`, 5 Dec, Ready; no new code on Main since, checked 27 Dec). GA4 on (after cookie consent); the Meta Pixel off.
- **Server: last deployed 5 Dec 2026** (code fingerprint `d9f4909bf4f3`, Main at `9709427`, by Moses): big-screen mode (`/tv/CODE`, `TV_SCREENS_PER_ROOM`) and its side views. The deploy before, 29 Nov evening (`678286a8e867`), ran the 85 data updates up to `2027-10-10-…` and the server code since 17 Nov (device log, confirm-email reminders, MS-1001 as a test order, Google Play readiness, the CRM's new pages). **Open:** the 18 looks-only data updates `2027-10-11-…` (TV cameras, Pharaoh's Tomb's camels) were on Main at `9709427`, so the 5 Dec start-up should have run them, but `test/appliedDataUpdates.json` records that deploy as "no data updates": Moses to check the `data_updates` table, then `node test/appliedDataUpdates.test.js --print`. **No server deploy since (6–27 Dec).** **Waiting for the next deploy:** one race tune for every screen in a shared race (`src/game/raceTune.js`, 5 Dec evening).
- **Tracks: 266 live in 11 series** (the 5 Dec website build lists every track on Main; "260+ tracks"): the 42 Track and Field, Pinball and Arcade tracks, the two Coasters reserves and the four look-fixed World Tour tracks were switched on after the 29 Nov deploy, so **all 11 packs have 20 live tracks**. Every new track starts clear, has a big feature and a backward TV camera (`src/tracks/README.md`).
- **Wildness and track packs:** every live track is Easy / Wild / Extreme. 11 packs, **$6.99, or 1,990 coins + $4.99**; free set 15 tracks. **Locking and selling are off** (`TRACK_PACKS`, `PACKS_LIVE`); before they go on: the store products for the five newly complete packs and the Help Centre's pack answers.
- **Apps:** iPhone and Android (Capacitor), **1.0.2 (11)** on Main since 5 Dec evening (`client/app-version.json`); 1.0.1 (10) tested by the family on 5 Dec; built in GitHub Actions (`ios-testflight.yml`, `android-aab.yml`, by hand). New in 1.0.1/1.0.2: "Show on TV", the louder race music, a paid coin pack goes back to the shop, one race tune in shared races.
- **Big-screen mode (since 3 Dec):** a friend room on a TV at `/tv/CODE` (no login), with side views, kept in step with the phones; `/tv/check` tests whether a TV's browser can run it. Next steps agreed: pairing a TV with a code, then Google Cast.
- **Email:** on (Brevo), service emails and the confirm-email reminders. Marketing email built and approved, **sending off** (`MARKETING_SENDING`). Pass reminders wait for `PASS_REMINDERS_SENDING`.
- **Payments:** Stripe **live** since 16 Nov; our own receipts (K-…) and credit notes (KR-…). Google Play Billing and Apple in-app purchases built. On sale: coin packs and the Holiday Season pass.
- **Back office:** the CRM (billing, roles and audit, customers, support, email, marketing (off), Dashboard, Races & tracks, Tools, now with Race music). The classic pages keep working until Moses approves the move.
- **Legal texts:** all four approved and in effect since 1 Nov 2026 (updated 13–20 Nov).
- **Leagues part 1: on** (`LEAGUES=on`). **Part 2** (credits, the Pro League) is on branch `leagues-pro`, behind `LEAGUES_PRO`, waiting for a review.
- **Built, switched off:** push notifications, gift codes, pass reminder emails, marketing email, the guest deletion job (dry run), deleting old replays (`REPLAY_TRIM`), the landing page draft v2.
- **The sameness check over every track fails** (`test/samenessAllTracks.test.js`) with the same **3 problems** since 21–26 Nov (still so on 27 Dec), none of them on its list: Marble Stadium Sprint / Doha Desert Sprint, Zurich Golden Lap / Brussels Night Mile, Trinidad Parang Run / Pirate Plunder (an older track opens on a new clear-start track's start shots). Needs Moses's choice; the three new tracks are now live, so option (a) means re-tune data updates. The 3 known failures in its list are unchanged: Dubai, Frostmere and Elderglade Marble Grand Prix.
- **This week (21–27 Dec): a third quiet week on Main.** No commits, no deploys (server, website or apps), no new data updates, no app builds. Video work only, on branches: **speed clips 17–19** at 60 fps (21 Dec, `wip/speed-clips`), and a fourth championship, the **Marble Spins Christmas Championship** (25 Dec, `wip/championship-christmas`; 10 of the holiday tracks, measured for the liveliest races; an exception to the video track list and the no-holiday-content rule, this series only), complete and sent to Moses to publish by 27 Dec. None of the four video branches (`wip/championship-2`, `-3`, `-christmas`, `wip/speed-clips`) is merged. **Found this week:** Moses's video track list 2 (4 Dec, 9 more tracks, 22 in all) is in the project and on `wip/speed-clips`, but Main's `client/video/DAILY-ORDER.md` and `CLAUDE.md` still say 13; now in the decisions log. **Still on players' screens:** the shop and the Help Centre announce Handmade Heritage (8 Dec), Moonies & Glow (15 Dec) and Art Glass (22 Dec). All three dates have passed and none is built (`comingSoon` in `catalog.json`), so Moses needs to choose new dates or wording. Last week's open items are still open: the 18 `2027-10-11-…` data updates to check, the server deploy for the shared race tune, and TV check results. Details: `claude/changelog/2026-W52.md` in the project; the week before: `2026-W51.md`.

**How it runs:**

| Part | Where | Deploys |
|---|---|---|
| Website (`client/`, React 19 + Vite + three.js) | Vercel, marblespins.com | Automatically on every push to `Main` |
| Game server (`src/`, Node, Express, socket.io) | Railway, one instance | **By hand by Moses** (ZIP + `railway up`) |
| Database (PostgreSQL) | Railway | The schema (`docs/database_schema.sql`, adds only) and data updates (`docs/data_updates/`) apply themselves when the server starts |
| Apps (`client/ios`, `client/android`) | App Store, Google Play (badges on the website since 4 Dec; TestFlight and Play internal testing for test builds) | By hand: the release scripts on Moses's Mac, or the GitHub Actions workflows (`ios-testflight.yml`, `android-aab.yml`) |

**Rules that never bend** (`CLAUDE.md`):
- Race results never change, and looks never affect results. The race fingerprint tests guard this.
- Coins move only through `economy.change()`, which writes the coin ledger.
- The schema only adds. Row changes go in a new data update, and one that has run is never edited.
- Secrets never appear in code, docs or chat: only their variable names.
- Docs are updated in the same commit as the code.

**Watch out for:**
- **One server instance only:** race timers live in memory.
- **After a Railway variables change,** check `/health` shows the new code fingerprint. On 23 Oct a redeploy served an old build.
- **Rotating `JWT_SECRET` logs everyone out,** and guests lose their accounts.
- **After every server deploy,** add the data updates it ran to `test/appliedDataUpdates.json` (`node test/appliedDataUpdates.test.js --print`); a file listed there is never edited.

**Where the rest is:**
- **In the project:**
  - `claude/open-decisions.md`: what Moses still has to decide;
  - `claude/known-issues.md`: bugs and rough edges;
  - `claude/changelog/`: one file per week;
  - a PDF of these documents every Sunday, sent to Moses (for `cto/pdf/`: the project can only take it as an upload in claude.ai).
- **Plans and status per feature:** `claude/*`, for example `prelaunch-check`, `store-submission-drafts`, `rivers-status` and `holiday-season-plan`.

## The documents

| # | Document | What it answers |
|---|---|---|
| 1 | [Architecture](01-architecture.md) | The parts (website, server, database, payments, apps), how they talk to each other, environments and variables |
| 2 | [Code map](02-code-map.md) | Where everything is in the repository, and where to look to fix something |
| 3 | [Data model](03-data-model.md) | Every database table and column; how the coin ledger and First Editions work |
| 4 | [Game and economy rules](04-game-rules.md) | How a race is decided, coins, prices, rooms and Quick race, fairness checks, in plain English |
| 5 | [Operations runbook](05-runbook.md) | Deploying, data updates, rollback, backups, secret rotation, the admin 2-step reset, Stripe test/live, the app releases, Google Play and App Store setup, common problems |
| 6 | [Decisions log](06-decisions.md) | Key decisions, with the date and the reason for each |
| 7 | [Known gaps and roadmap](07-gaps-roadmap.md) | What isn't built or isn't finished yet |
| 8 | [Store rules](08-store-rules.md) | The App Store and Google Play rules checked against the app, account deletion, the age rating, App Privacy and Data safety answers |

**Other documentation in the repository:**
- `README.md`: the server's REST and socket API reference.
- `client/README.md`: the client and the apps.
- `client/APP-TESTING.md`: running the apps on your own phone.
- `src/tracks/README.md`: the track kit, for building new tracks.
- `store-assets/README.md`: the App Store and Google Play screenshots and feature graphic.
- `docs/database_schema.sql`: the schema itself, with comments.

**Conventions used in these documents:**
- Paths are relative to the repository root.
- "The server" means the Node app in `src/`. There is no `server/` folder: the server sits at the top level of the repository, next to `client/`.
- Variables are named but their values are never written here. Values live only in Railway, Vercel, Stripe, Google Play Console and App Store Connect. The Android upload key lives only on Moses's computer and its backups.
- **Every Sunday** a docs review checks every document against the code. It fixes what's out of date, writes the week's changelog, updates the open decisions and known issues, reports the sameness check's known failures (`test/samenessAllTracks.test.js`), and makes the PDF.
