# Launch videos

Made on 2 and 3 Dec 2026 for the apps' launch (branch `wip/launch-videos`). **Nothing is posted until both apps are live.**

**The end cards carry the official badges** (3 Dec 2026): Apple's black "Download on the App Store" and Google's "Get it on Google Play". They are the files as Apple and Google publish them, unchanged, in `client/video/launch/badges/`. Both stand the same height (124 px on the vertical videos, 104 px on the landscape ones), half a badge height apart, so each keeps its clear space of a quarter of its height.

All six videos: H.264 High at 30 fps, AAC stereo 256 kbps at 48 kHz, real game footage at real speed (1.0x). There are no track names, prices, codes, free coins or holiday tracks, and nothing says a bought marble races faster. On the vertical videos no text sits in the top 250 px or the bottom 400 px.

**Only the 13 tracks** (Moses, 3 Dec 2026; `client/video/DAILY-ORDER.md`, "The 13 tracks"). The videos were re-cut that day so every track comes from the list, each used once:

| Video | Tracks |
|---|---|
| 1 | Everest Icefall Run, Irrawaddy Balloon Dawn, Stockholm Marble Grand Prix, Frostmere Marble Grand Prix |
| 2 | Hong Kong Crossing |
| 3 | Bavarian Castle Run |
| 4 | Mekong Market Spins, Lake Como Villa Run, Nairobi Marble Grand Prix, Kopaonik Spins, Okavango Park |

Not used yet, so first in the next videos: São Paulo Rain Circuit and Seoul Namsan Run.

| File | Size | Length | What |
|---|---|---|---|
| `launch-vertical-1080x1920.mp4` | 1080 × 1920 | 18.0 s | 1. Launch video |
| `launch-landscape-1920x1080.mp4` | 1920 × 1080 | 18.0 s | 1. Launch video, landscape |
| `race-your-friends-vertical-1080x1920.mp4` | 1080 × 1920 | 23.9 s | 2. "Race your friends" |
| `one-race-vertical-1080x1920.mp4` | 1080 × 1920 | 77.3 s | 3. One full race |
| `were-live-vertical-1080x1920.mp4` | 1080 × 1920 | 17.2 s | 4. "We're live" |
| `were-live-landscape-1920x1080.mp4` | 1920 × 1080 | 17.2 s | 4. "We're live", landscape (YouTube) |

`stills/` has 4 stills per video: the intro, the middle, the finish and the end card.

## 1. Launch video

Four tracks' busiest moments, clean footage with no game overlays, and the intro song (tune-7). Each race was picked with `scripts/video-pick.js`: packs through the curves, a close finish, the track's signature section.

| Seconds | Track | Moment | Text |
|---|---|---|---|
| 0–7 | Everest Icefall Run | Lined up at the gates, the gates open, the pack down the icefall | "Live marble races", then "20 marbles. Real physics." |
| 6.7–9.7 | Irrawaddy Balloon Dawn | The pack among the balloons (the signature), a low chase | "Race your friends" |
| 9.4–12.4 | Stockholm Marble Grand Prix | The Slussen drop (the signature) | none |
| 12.1–15.1 | Frostmere Marble Grand Prix | Into the finish gate, won by 0.002 s | none |
| 14.8–18.0 | end card | The logo, "Now on iPhone and Android", both badges | |

## 2. "Race your friends"

One real friend room on the local copy, with demo accounts, on Hong Kong Crossing. The host GigglyGecko made the room; VelvetVortex, NimbleNoodle and SnazzySnail joined. A computer player won by 0.218 s from GigglyGecko, who started 20th; SnazzySnail was 3rd and VelvetVortex 4th. The room was the best of 40 tried on four of the 13 tracks.

1. **"Make a room":** the Race with friends card, then the new room.
2. **"Invite your friends":** the invite card, then the room filling to 4 players. The room code, its link, its QR code and the track's name are blurred.
3. **"Race for the win":** the start, in the app's own viewer from the host's seat.
4. **The finish:** the host's marble chasing the winner to the line.
5. **The results:** the podium.
6. **End card:** the logo, "Create your own championship", both badges.

The viewer's overlays are moved out of the apps' bands. The music is RACE MUSIC 9.

## 3. One full race

Bavarian Castle Run, the closest of 300 races searched: Ocean Flame Swirl won from Ocean Clearie (+0.038 s) and Sunset Oxblood (+0.042 s).

- "One race. 20 marbles. Who wins?" over the marbles at the gates.
- The race whole, at real speed, to the 10th marble home, then the photo finish replay, as in the championship episodes. The tower names the series only ("COASTERS"), and no caption or board names the track.
- The podium, with no points.
- The end card: the logo and both badges.

Sound: the race's own sound (RACE MUSIC 4), then the ceremony song.

A whole race runs about 66 s from the gates to the 10th marble home, plus the 5.6 s replay, so the video is 77 s rather than about 60.

## 4. "We're live"

The music is the ceremony song. The text is big, one line at a time.

| Seconds | Footage | Text |
|---|---|---|
| 0–2.4 | Mekong Market Spins: the winner flying over the finish line, won by 0.001 s. This is the app's own race viewer, in a friend room on the local copy | none |
| 2.1–4.9 | The game's own ceremony: the WINNER flash and the confetti | "It's here." |
| 4.6–9.2 | Lake Como Villa Run: the pack out of the gates. Nairobi Marble Grand Prix: the pack over the speed pad and into the Expressway loop | "Marble Spins is live" |
| 9.2–14.1 | Kopaonik Spins: round the watermill spin. Okavango Park: the pack side by side down the final stretch (won by 0.007 s) | "on iPhone and Android" |
| 13.8–17.2 | End card: the logo, "Download now", both badges | |

## How they are made (`client/video/launch/`)

- `compose.mjs` builds a video from a spec: the scenes, captions in Lilita One kept out of the bands, the end card with the badges, and the sound.
- `VIDEO_LAUNCH=race|clean` (in `champLive`, `client/video/plans.mjs`) renders any race with no track named (`race`), or with no overlays at all (`clean`). Looks only.
- `shot.mjs` renders one shot with the speed montage's low chase behind the busiest group (`chase` for a higher camera where the low one would dip into a drop). `podium.mjs` gives a race's top three as the race shows them, with their marble pictures.
- **Video 1:**
  - Render the clips listed in `v1.mjs` (`CLIPS`).
  - Then run `node video/launch/v1.mjs <clips dir> <out dir>`.
- **Video 2:** `room/` holds the local-copy scripts:
  - `flow.cjs` makes the rooms and takes the room shots;
  - `pages.cjs` takes the friends and results pages;
  - `capture.cjs` captures the app's viewer frame by frame.
  - Then run `node video/launch/v2.mjs <room dir> <frames dir> <out.mp4> 48 1605`.
- **Video 3:**
  - Render the race as described at the top of `v3.mjs`.
  - Then run `node video/launch/v3.mjs <race.mp4> <race name> <out.mp4>`.
- **Video 4:**
  - Capture the room race's finish with `room/capture.cjs <race id> <dir> 540 960 15 49` (`960 540` for landscape).
  - Render the clips listed in `v4.mjs` (`CLIPS`).
  - Then run `node video/launch/v4.mjs <tall|wide> <finish frames dir> <clips dir> <out.mp4>`.
- `compose.mjs` also takes captions on the whole video's clock (`spec.captions`), so a line can run across a cut, and a bigger caption size (`spec.capSize`).
