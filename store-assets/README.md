# Store screenshots and graphics

Made on 16 Oct 2026 (Google Play's `03-tracks`, `09-stadiums` and `10-holiday-pass` on 19 Oct) from the real game (a local copy of the site and server with demo players; no
real players' data). Each picture is a real screen at the device's size with a short caption on top,
on the brand background. No device frames. The site header and footer are left out ("[streak]" and
"App Store · soon" are not shown), and so is the scoreboard's "Season [3]" line; the friend room link
shows marblespins.com.

`overview.jpg` shows every picture on one sheet.

## Files

| Folder | Size (px) | Store slot |
|---|---|---|
| `app-store/iphone-6.9/` | 1320 × 2868 | App Store, iPhone 6.9" (required) |
| `app-store/iphone-6.5/` | 1284 × 2778 | App Store, iPhone 6.5" |
| `app-store/ipad-13/` | 2064 × 2752 | App Store, iPad 13" (required) |
| `google-play/phone/` | 1080 × 1920 | Google Play, phone |
| `google-play/tablet-7/` | 1080 × 1920 | Google Play, 7" tablet |
| `google-play/tablet-10/` | 2560 × 1440 | Google Play, 10" tablet (landscape) |
| `google-play/phone-landscape/` | 1920 × 1080 | Google Play, phone (landscape, for featuring: 6 pictures, 19 Oct) |
| `google-play/feature-graphic-1024x500.png` | 1024 × 500 | Google Play feature graphic |
| `google-play/app-icon-512.png` | 512 × 512 (32-bit PNG) | Google Play app icon (from `client/assets/icon-only.png`) |

Every device folder has the same 8 pictures, in this order:

| File | Caption | Scene |
|---|---|---|
| `01-race-live.png` | Race 20 marbles, live | A pack of marbles mid-race (Sydney Marble Grand Prix) |
| `02-finish.png` | Cheer your marble to the line | The finish ceremony (winner banner, or the podium on the 10" tablet) |
| `03-tracks.png` | Dozens of tracks to race | The track picker with pictures |
| `04-shop.png` | Collect 50 classic marbles | The shop: Schoolyard Classics |
| `05-friend-room.png` | Race your friends with a code | A friend room with four players and its code |
| `06-scoreboard.png` | Climb the scoreboard | This season's scoreboard |
| `07-canyon.png` | Drop into the canyons | A Canyon track (Grand Canyon Burst) |
| `08-blocks.png` | Race through block worlds | A Block track (Line Clear) |
| `09-stadiums.png` | Into the stadiums | A Track and Field race (Marble Stadium Sprint) |
| `10-holiday-pass.png` | The Holiday Season pass | The pass page, no price or countdown; swap out after 7 Jan 2027 |

`03-tracks.png` says "90+ tracks to race" in every set since 19 Oct; `09-stadiums` and `10-holiday-pass` are in the App Store sets too. App Store upload order: 01, 02, 03, 09, 07, 08, 05, 04, 10, 06.

`google-play/phone-landscape/` (19 Oct, night): 01-race-live (San Francisco), 02-canyons, 03-coasters (Hong Kong Crossing), 04-track-and-field, 05-pinball (Flipper Spins), 06-blocks (Line Clear).
Google Play upload order (8 per slot): 01, 02, 03, 09, 07, 08, 05, 10 (project doc `claude/store-submission-drafts.md`, 6.1b).

Captions are in English only. The Block Series and Track and Field are live (19 Oct 2026).

## In-app purchase review screenshots (`app-store/iap-review/`)

Made on 23 Nov 2026 for App Store Connect's in-app purchase review (one per complete track pack, used for both of its products): `trackpack_<pack>.png`, 1320 × 2868 (iPhone 6.9"), the pack's page from the real game (a local copy of the site and server, a demo account), as the iPhone app shows it: no price, no website-only payment text, no footer. The workflow "App Store: create in-app purchases" (`client/scripts/asc-iap.mjs`) uploads them to any pack product that has no review screenshot yet. A new complete pack needs its picture here before the workflow runs. Pinball, Arcade and Track and Field added 29 Nov 2026 (the same way: the local copy with the three packs switched on, the demo account RacerMika).

