# Marble Spins: technical documentation

*One-page status for anyone taking over the code, such as a new CTO. Read this first, then the documents below. Last reviewed 29 Nov 2026, in the Sunday docs review that runs every week. Mirrored in the claude.ai project "Marble Race" under `cto/`.*

## Status, 29 Nov 2026

**What it is:** Marble Spins is a free online marble racing game. Players drop a marble into a live 20-marble race, decided on the server by real physics. Purchases only change how a marble looks (or, with track packs, which tracks a player can race), never how it races. Races are decided once, from a seed, and never change.

**Where it stands:**
- **Website:** live at marblespins.com (Vercel builds every push to `Main`; production is at `a10fb38`, 28 Nov, Ready). Soft start (social media, a daily set of videos, invited test pilots) since the week of 26 Oct. **Official launch 1 Dec 2026**, with the Holiday Season, the season pass (pre-sale since 28 Nov) and the apps. GA4 on since 31 Oct (after cookie consent); the Meta Pixel off.
- **Server: last deployed 29 Nov 2026, evening** (code fingerprint `678286a8e867`, by Moses). It applied every data update up to `2027-10-10-…` (the 85 waiting since 17 Nov; now in `test/appliedDataUpdates.json`), with the server code since 17 Nov: the device and browser log (`user_devices`), the confirm-email reminders (then `CONFIRM_REMINDERS=on`), MS-1001 as a test order (`payments.is_test`), Google Play's purchase readiness on `/health`, the CRM's Dashboard, Races & tracks and Tools. **18 data updates wait for the next deploy** (`2027-10-11-…`, looks only: TV cameras clear of the banks or added for the pack shot on 17 Pinball, Arcade and Track and Field tracks, and Pharaoh's Tomb's resting camels).
- **Tracks: 187 live in ten series** (since 17 Nov). **42 more deployed 29 Nov** (21–28 Nov); Moses: 37 of them live since that deploy: twelve Track and Field, fifteen Pinball, fifteen Arcade, so **Track and Field, Pinball and Arcade each have 20 paid tracks** once deployed and switched on (229 live then). Every new track starts clear (Moses, 21 Nov); since 28 Nov a clear-start Pinball or Arcade track may repeat another's opening (`REPEAT_OPENING_FAMILIES`), still differing in its first 20 seconds and layout. Coasters has 18 of 20 (two reserves for a later Coasters 2); Cappadocia, Hallstatt, Lake Bled and Santorini (World Tour) stay off until their look fixes are approved. The 31 holiday tracks are on but hidden until 1 Dec 00:00 Swedish time.
- **Wildness and track packs:** every live track is Easy / Wild / Extreme, shown as a badge and a picker filter. 11 packs, **$6.99, or 1,990 coins + $4.99** (coins at most 30%), on the website (Stripe live) and Google Play (products for the complete packs); the App Store products are made by a workflow (`app-store-iap.yml`, 23 Nov; its run isn't recorded on Main). **Free set: 15 tracks.** **Complete packs:** Blocks 2, Grand Prix, Rivers, Canyons, Peaks, Blocks 1 (Track and Field, Pinball, Arcade after the deploy). **Locking and selling are off** (`TRACK_PACKS`); the website says every track is free until `PACKS_LIVE`.
- **Apps:** iPhone and Android (Capacitor), **1.0.2 (11)** on Main since 5 Dec, evening (one race tune in shared races; `client/app-version.json`); 1.0.1 (10) tested by the family on 5 Dec; Play internal testing 1.0.0 (8). Since 23 Nov both can be built in GitHub Actions (`ios-testflight.yml`, `android-aab.yml`, run by hand); **the first iPhone build reached TestFlight on 25 Nov**. Android build 8 is in Play internal testing (sound fixed, 19 Nov). Not submitted to either store yet (not recorded on Main).
- **Email:** on since 1 Nov (Brevo), service emails only. Marketing email built, texts approved, **sending off** (`MARKETING_SENDING`; soft opt-in only from `MARKETING_SOFT_OPT_IN_FROM`). Confirm-email reminders approved, on after the deploy. Pass reminders wait for `PASS_REMINDERS_SENDING`.
- **Payments:** Stripe **live** since 16 Nov. Our own receipts (K-…) and credit notes (KR-…) as pages and A4 PDFs. Google Play Billing and Apple in-app purchases are built. On sale: coin packs, the Holiday Season pass (pre-sale from 28 Nov) and, once switched on, track packs.
- **Back office:** the CRM (billing, roles and audit, customers, support, email templates and log, marketing (off), Dashboard, Races & tracks, Tools). The classic pages keep working until Moses approves the move.
- **Legal texts:** all four approved and in effect since 1 Nov 2026; updated since: the terms of sale's track-pack section (16 Nov), the privacy policy's "How you found us", "Emails" and "Device and browser" (13–20 Nov).
- **Leagues part 1: on** since 27 Oct (`LEAGUES=on`). **Part 2** (credits, the Pro League) is on branch `leagues-pro`, behind `LEAGUES_PRO`, waiting for a review.
- **Built, switched off:** push notifications (first app update, December), gift codes, the pass reminder emails, marketing email, the guest deletion job (dry run), deleting old replays (`REPLAY_TRIM`), the landing page draft v2 (`/preview/landing-v2`).
- **The sameness check over every track fails** (`test/samenessAllTracks.test.js`), now with **3 problems** not on its list, all the same kind: an older track opens on the same start shots as a new clear-start track behind a different gate (Marble Stadium Sprint / Doha Desert Sprint and Zurich Golden Lap / Brussels Night Mile since 21 Nov; **Trinidad Parang Run / Pirate Plunder since 26 Nov**). Needs Moses's choice (`claude/known-issues.md`). The 3 known failures listed in the test are unchanged: Dubai, Frostmere and Elderglade Marble Grand Prix.
- **This week (23–29 Nov):** 34 new tracks (Track and Field to 20, Pinball and Arcade from 5 to 20 each, all switched off), the app builds in GitHub Actions and the first iPhone build on TestFlight, the App Store in-app purchase workflow and its review screenshots, two new video clips. No server deploy. Details: `claude/changelog/2026-W48.md` in the project.

**How it runs:**

| Part | Where | Deploys |
|---|---|---|
| Website (`client/`, React 19 + Vite + three.js) | Vercel, marblespins.com | Automatically on every push to `Main` |
| Game server (`src/`, Node, Express, socket.io) | Railway, one instance | **By hand by Moses** (ZIP + `railway up`) |
| Database (PostgreSQL) | Railway | The schema (`docs/database_schema.sql`, adds only) and data updates (`docs/data_updates/`) apply themselves when the server starts |
| Apps (`client/ios`, `client/android`) | App Store, Google Play (not yet submitted; iPhone on TestFlight, Android in internal testing) | By hand: the release scripts on Moses's Mac, or the GitHub Actions workflows (`ios-testflight.yml`, `android-aab.yml`) |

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
- **Store submission is no longer blocked by the legal texts:** all four (terms of use, terms of sale, privacy policy, cookie policy) are approved and in effect from 1 Nov 2026, with no DRAFT banner; email is on since 1 Nov. See `claude/open-decisions.md` in the project.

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
