# Store screenshots and graphics

The store pictures were made fresh on 29 Nov 2026 from the real game (a local copy of the site and server with demo players; no
real players' data). Each picture is a real screen at the device's size with a short caption and a yellow subcaption on top,
on the brand background (navy gradient), the screen in a rounded card. No device frames. Left out of every picture: the site
header and footer, prices (money and coins), codes (the friend room's code, link and QR code), countdowns, website-only payment
text, the Champion Shooter, the three old Classic tracks of the local copy and the holiday tracks (the pass page shows the
pass, not its tracks). The races are San Francisco.

`overview.jpg` shows every picture of the five slots below on one sheet.

## Files

| Folder | Size (px) | Store slot |
|---|---|---|
| `app-store/iphone-6.9/` | 1320 × 2868 | App Store, iPhone 6.9" (required) |
| `app-store/ipad-13/` | 2064 × 2752 | App Store, iPad 13" (required) |
| `google-play/phone/` | 1080 × 1920 | Google Play, phone |
| `google-play/tablet-7/` | 1080 × 1920 | Google Play, 7" tablet |
| `google-play/tablet-10/` | 2560 × 1440 | Google Play, 10" tablet (landscape) |
| `app-store/iphone-6.5/` | 1284 × 2778 | App Store, iPhone 6.5" (optional; still the old 16 Oct set with "90+ tracks": don't upload, Apple scales the 6.9" set) |
| `google-play/phone-landscape/` | 1920 × 1080 | Google Play, phone (landscape, for featuring: 6 pictures, 19 Oct) |
| `google-play/feature-graphic-1024x500.png` | 1024 × 500 | Google Play feature graphic |
| `google-play/app-icon-512.png` | 512 × 512 (32-bit PNG) | Google Play app icon (from `client/assets/icon-only.png`) |

The five slots above the line have the same 7 pictures, in this order, which is also the upload order in both stores:

| File | Caption | Subcaption | Scene |
|---|---|---|---|
| `01-race-live.png` | Race 20 marbles, live | Real physics in every race | The pack early in a race, the live top 5 |
| `02-photo-finish.png` | Photo finish | Decided at the line | The winner crossing the line, second place right behind |
| `03-tracks.png` | 220+ tracks | Ten series, from Grand Prix to Pinball | The track picker (224 tracks live on 29 Nov 2026) |
| `04-collect.png` | Collect classic marbles | Looks only, never speed | The shop: Schoolyard Classics, no prices |
| `05-track-packs.png` | Track packs | 20 tracks of a series, yours for good | The shop's track packs, on sale (UNLOCK), no prices |
| `06-race-friends.png` | Race your friends | Make a room, pick the track | A friend room with four players, no code |
| `07-holiday-pass.png` | Holiday Season pass | 31 holiday tracks, 1 Dec to 7 Jan | The pass page, no price, countdown or payment text; swap out after 7 Jan 2027 |

Captions are in English only.

## In-app purchase review screenshots (`app-store/iap-review/`)

Made on 23 Nov 2026 for App Store Connect's in-app purchase review (one per complete track pack, used for both of its products): `trackpack_<pack>.png`, 1320 × 2868 (iPhone 6.9"), the pack's page from the real game (a local copy of the site and server, a demo account), as the iPhone app shows it: no price, no website-only payment text, no footer. The workflow "App Store: create in-app purchases" (`client/scripts/asc-iap.mjs`) uploads them to any pack product that has no review screenshot yet. A new complete pack needs its picture here before the workflow runs. Pinball, Arcade and Track and Field added 29 Nov 2026 (the same way: the local copy with the three packs switched on, the demo account RacerMika).


`coins.png` (the coin packs' review picture) and `holiday_pass_2026.png` (the pass's) are the old `04-shop.png` and `10-holiday-pass.png` of the 16 Oct iPhone 6.9" set, moved here on 29 Nov 2026 when that set was replaced.

## Store preview videos (`previews/`)

Made on 2 Dec 2026 (branch `wip/app-previews`). Real game footage only: the game's own race replay viewer (`/preview/3d/race/<id>`) filled to the screen and filmed frame by frame at real speed (1.0x, 30 fps), on a local copy of the site and server with demo accounts. The app screens are the real friend room, league creation and results pages, with no room code, link, QR, prices or holiday tracks. Captions are in Lilita One. The music is the game's own race music (RACE MUSIC 11 and 6), with no voice.

| File | For | Size | Length |
|---|---|---|---|
| `race-your-friends-iphone-886x1920.mp4` | App Store, iPhone 6.9"/6.5" | 886 × 1920 | 25.1 s |
| `race-your-friends-ipad-1200x1600.mp4` | App Store, iPad 13"/12.9" | 1200 × 1600 | 25.1 s |
| `your-own-championship-iphone-886x1920.mp4` | App Store, iPhone 6.9"/6.5" | 886 × 1920 | 24.7 s |
| `your-own-championship-ipad-1200x1600.mp4` | App Store, iPad 13"/12.9" | 1200 × 1600 | 24.7 s |
| `race-your-friends-google-play-1920x1080.mp4` | Google Play (unlisted YouTube video) | 1920 × 1080 | 38.1 s |

- **Video 1, "Race your friends":** Delhi Red Fort Marble Grand Prix (top 3 within 0.09 s). It shows the pack at the gates, the start, overtakes, the 3-way finish and the end card.
- **Video 2, "Your own championship":** friend room, then league creation, then Tokyo Photo Finish (top 3 within 0.06 s), then the results podium and the end card.
- **Encoding:** H.264 High profile, level 4.0, 30 fps, AAC stereo 256 kbps at 48 kHz, faststart. Apple's spec: 15–30 s, at most 30 fps, at most 500 MB.
- **Poster frames:** `*-poster.png`. Video 1 uses 16.2 s and video 2 uses 16.5 s. App Store Connect picks the poster time itself (5 s by default), so set it there.
- **Stills:** `stills/*-stills.jpg`, 4 per video.
- **How they were made:** `make/`, kept as a record. `races.cjs` runs friend-room races, with the demo password taken from `DEMO_PASSWORD`. `capture.cjs` films one race. `screens.cjs` takes the app screens. `compose.mjs <spec.json>` cuts, captions and adds the music.
