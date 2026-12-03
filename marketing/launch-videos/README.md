# Launch videos

Made on 2 and 3 Dec 2026 for the apps' launch (branch `wip/launch-videos`). **Nothing is posted until both apps are live.**

**The end cards carry the official badges** (3 Dec 2026): Apple's black "Download on the App Store" and Google's "Get it on Google Play". They are the files as Apple and Google publish them, unchanged, in `client/video/launch/badges/`. Both stand the same height (124 px on the vertical videos, 104 px on the landscape ones), half a badge height apart, so each keeps its clear space of a quarter of its height.

All six videos: H.264 High at 30 fps, AAC stereo 256 kbps at 48 kHz, real game footage at real speed (1.0x). There are no track names, prices, codes, free coins or holiday tracks, and nothing says a bought marble races faster. On the vertical videos no text sits in the top 250 px or the bottom 400 px.

| File | Size | Length | What |
|---|---|---|---|
| `launch-vertical-1080x1920.mp4` | 1080 × 1920 | 17.5 s | 1. Launch video |
| `launch-landscape-1920x1080.mp4` | 1920 × 1080 | 17.5 s | 1. Launch video, landscape |
| `race-your-friends-vertical-1080x1920.mp4` | 1080 × 1920 | 23.9 s | 2. "Race your friends" |
| `one-race-vertical-1080x1920.mp4` | 1080 × 1920 | 73.8 s | 3. One full race |
| `were-live-vertical-1080x1920.mp4` | 1080 × 1920 | 17.6 s | 4. "We're live" |
| `were-live-landscape-1920x1080.mp4` | 1920 × 1080 | 17.6 s | 4. "We're live", landscape (YouTube) |

`stills/` has 4 stills per video: the intro, the middle, the finish and the end card.

## 1. Launch video

The busiest moments of four series, clean footage with no game overlays, and the intro song (tune-7).

| Seconds | Series | Moment | Text |
|---|---|---|---|
| 0–7 | Coasters | Lined up at the gates, the gates open, the plunge down the first drop | "Live marble races", then "20 marbles. Real physics." |
| 7–10 | Blocks | The pack bunched together, an overtake | "Race your friends" |
| 10–12 | Grand Prix | Close-up of the pack, an overtake for the lead | none |
| 12–14.5 | Canyons | The photo finish, won by 0.006 s | none |
| 14.5–17.5 | end card | The logo, "Now on iPhone and Android", both badges | |

The races are championship races 6, 7, 1 and 2, rendered again for these videos.

## 2. "Race your friends"

One real friend room on the local copy, with demo accounts. The host MarbleMaven made the room on a Coasters track, and RubyRoller, DashDiamond and PebblePop joined. The friends took the whole podium: RubyRoller won by 0.044 s from MarbleMaven, and DashDiamond was third. The room was one of 45 tried for a close finish.

1. **"Make a room":** the Race with friends card, then the new room.
2. **"Invite your friends":** the invite card, then the room filling to 4 players. The room code, its link, its QR code and the track's name are blurred.
3. **"Race for the win":** the start, in the app's own viewer from the host's seat.
4. **The finish:** the host and RubyRoller side by side to the line.
5. **The results:** the podium.
6. **End card:** the logo, "Create your own championship", both badges.

The viewer's overlays are moved out of the apps' bands. The music is RACE MUSIC 9.

## 3. One full race

Championship race 4 (Rivers). The top three finished within 0.055 s: RocketRuby, then MossyMarble (+0.042 s), then SpinDoctor7 (+0.055 s).

- "One race. 20 marbles. Who wins?" over the marbles at the gates.
- The race whole, at real speed, to the 10th marble home, then the photo finish replay, as in the championship episodes. The tower names the series only, and no caption or board names the track.
- The podium, with no points.
- The end card: the logo and both badges.

Sound: the race's own sound (RACE MUSIC 4), then the ceremony song.

A whole race runs 64 s from the gates to the 10th marble home, plus the 5.6 s replay, so the video is 73.8 s rather than about 60.

## 4. "We're live"

The music is the ceremony song. The text is big, one line at a time.

| Seconds | Footage | Text |
|---|---|---|
| 0–2.4 | Track and Field: the winner flying over the finish line. This is the app's own race viewer from the winner's seat, in a friend room on the local copy won by 0.033 s | none |
| 2.1–4.9 | The game's own ceremony: the "You win!" flash and the confetti | "It's here." |
| 4.6–9.2 | Rivers: the gates opening on the pack. Blocks: the chute dropping with the pack still together | "Marble Spins is live" |
| 9.2–14.5 | Rivers: the chute full of marbles dropping toward the falls. Blocks: the pack at the line, won by 0.012 s | "on iPhone and Android" |
| 14.2–17.6 | End card: the logo, "Download now", both badges | |

The cuts are championship races 4 and 7, rendered again clean.

## How they are made (`client/video/launch/`)

- `compose.mjs` builds a video from a spec: the scenes, captions in Lilita One kept out of the bands, the end card with the badges, and the sound.
- `VIDEO_LAUNCH=race|clean` (in `champLive`, `client/video/plans.mjs`) renders a championship race with no track named (`race`), or with no overlays at all (`clean`). Looks only.
- **Video 1:**
  - Render the clips listed in `v1.mjs` (`CLIPS`).
  - Then run `node video/launch/v1.mjs <clips dir> <out dir>`.
- **Video 2:** `room/` holds the local-copy scripts:
  - `flow.cjs` makes the rooms and takes the room shots;
  - `pages.cjs` takes the friends and results pages;
  - `capture.cjs` captures the app's viewer frame by frame.
  - Then run `node video/launch/v2.mjs <room dir> <frames dir> <out.mp4> 48 1653`.
- **Video 3:**
  - Render the race as described at the top of `v3.mjs`.
  - Then run `node video/launch/v3.mjs <race.mp4> <marbles dir> <out.mp4>`.
- **Video 4:**
  - Capture the room race's finish with `room/capture.cjs <race id> <dir> 540 960 15 51` (`960 540` for landscape).
  - Render the clips listed in `v4.mjs` (`CLIPS`).
  - Then run `node video/launch/v4.mjs <tall|wide> <finish frames dir> <clips dir> <out.mp4>`.
- `compose.mjs` also takes captions on the whole video's clock (`spec.captions`), so a line can run across a cut, and a bigger caption size (`spec.capSize`).
