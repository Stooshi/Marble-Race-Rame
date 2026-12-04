# Speed clips (Moses, 3 and 4 Dec 2026)

Three short marketing videos, vertical 1080×1920, 30 fps, H.264 High + AAC 48 kHz stereo. **Not posted**: they wait for Moses's OK.

| File | Length | Lines | Music |
|---|---|---|---|
| `speed-clip-1.mp4` | 15.7 s | "Is your marble the fastest?" → "Race your friends" | race tune 6 (152 bpm) |
| `speed-clip-2.mp4` | 16.0 s | "Make a league" → "Race your friends" → "Crown a champion" | race tune 14 (136 bpm) |
| `speed-clip-3.mp4` | 15.0 s | "20 marbles. One winner." → "Is yours the fastest?" | race tune 12 (129 bpm) |

Each one: a 1.2 s intro (black, the logo drops in spinning, both official badges under it), 11–12 s of speed footage (five shots of 1.9–2.8 s, hard cuts on the tune's beats, real game footage at 1.0x, no finish, results or podium), and a 2.5 s end card (black, the logo, "Download now", "On the App Store and Google Play", the badges larger). Text stays out of the top 250 px and the bottom 400 px. The badges are the official SVGs (`client/video/launch/badges/`), unchanged, the same height, with at least a quarter of their height clear on every side.

**Tracks** (only the 13, a different track in each shot, never named on screen):

| Video | Shots, in order (race seed) |
|---|---|
| 1 | São Paulo Rain Circuit (1295951), Seoul Namsan Run (1010867), Everest Icefall Run (900001), Irrawaddy Balloon Dawn (1295951), Stockholm Marble Grand Prix (9856356) |
| 2 | Frostmere Marble Grand Prix (9924680), Hong Kong Crossing (987110), Bavarian Castle Run (1169247), Mekong Market Spins (931677), Lake Como Villa Run (1193004) |
| 3 | Nairobi Marble Grand Prix (9858381), Kopaonik Spins (1090057), Okavango Park (939596), São Paulo Rain Circuit (1295951), Seoul Namsan Run (1161328) |

The races were picked by `scripts/collision-pick.js --hard` (the biggest pile-ups; `--race-ms 2000`), on the sections in `client/video/speed-clips/make.mjs`'s notes, filmed with `client/video/launch/shot.mjs` (3 s, lead 1000 ms, camera `{"back":7,"up":3,"ahead":4,"fov":64}`; Seoul in video 3 from 1100 ms after the pick's moment, where the camera clears the start gantry). Cut together by `node client/video/speed-clips/make.mjs <1|2|3> <clips> <cards> <out>` from `videos.json` (the shots and lines) and `beats.json` (the tunes' beats); the intro and end card by `cards.mjs`.

Stills (`stills/`): per video, the intro, the middle, the last speed shot and the end card.

The game's own billboards appear in some shots ("MARBLE SPINS", "NEW MARBLES: Fresh colours and finishes every season", "CLIMB THE LADDER"): no prices, codes or free coins.

## Videos 4–6 (4 Dec 2026): the backward-facing camera

| File | Length | Lines | Music |
|---|---|---|---|
| `speed-clip-4.mp4` | 14.9 s | "Here they come 👀" → "Is your marble in front?" | RACE MUSIC 11 (`tune-11`, 136 bpm) |
| `speed-clip-5.mp4` | 14.0 s | "Race your friends" → "Make it a championship" | RACE MUSIC 8 (`tune-8`, 144 bpm) |
| `speed-clip-6.mp4` | 15.1 s | "Who's leading your league?" → "Find out tonight" | RACE MUSIC 14 (`tune-14`, 136 bpm) |

The music (Moses, 4 Dec 2026): three of RACE MUSIC 8–14, the fastest and steadiest for speed footage; every cut on a beat (within 16 ms). The same intro, end card, badges and rules as videos 1–3. Each has one backward-facing shot (3.4–3.8 s): the camera rides on the track 20 m ahead of the race's front marble, 3 m above it, looking back as all 20 marbles race at the lens in the first seconds of the race; video 4 opens on it. The other shots are the biggest pile-ups in the first part of a race (`collision-pick.js --hard --p 0.04-0.22`), the chase camera as before, hard cuts on the beat.

| Video | Shots, in order (race seed) |
|---|---|
| 4 | **Lake Como Villa Run, backward (1002948)**, Everest Icefall Run (923758), Irrawaddy Balloon Dawn (1010867), Stockholm Marble Grand Prix (10742543) |
| 5 | Frostmere Marble Grand Prix (11088032), Hong Kong Crossing (1264275), **Okavango Park, backward (915839)**, Bavarian Castle Run (1248437) |
| 6 | Nairobi Marble Grand Prix (11029652), **Mekong Market Spins, backward (1137571)**, Kopaonik Spins (1026705), São Paulo Rain Circuit (995029) |

Stills: `clip4-…` to `clip6-…` (intro, the backward shot, the last speed shot, the end card).
