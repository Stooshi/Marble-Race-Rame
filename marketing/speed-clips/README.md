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

## Videos 7–11 (4 Dec 2026): list 2's tracks

| File | Length | Lines | Music |
|---|---|---|---|
| `speed-clip-7.mp4` | 14.8 s | "Pick your marble" → "Beat your friends" | RACE MUSIC 9 (`tune-9`, 140 bpm) |
| `speed-clip-8.mp4` | 12.9 s | "Every race is a fight for first" → "Are you in?" | RACE MUSIC 10 (`tune-10`, 124 bpm) |
| `speed-clip-9.mp4` | 15.9 s | "Your friends. Your league." → "Your championship" | RACE MUSIC 12 (`tune-12`, 129 bpm) |
| `speed-clip-10.mp4` | 13.6 s | "Only one marble wins" → "Will it be yours?" | RACE MUSIC 13 (`tune-13`, 140 bpm) |
| `speed-clip-11.mp4` | 15.1 s | "Race. Compete. Win." → "Bragging rights on the line" | RACE MUSIC 14 (`tune-14`, 136 bpm) |

Only the 9 tracks of list 2 (`client/video/DAILY-ORDER.md`, tracks 14–22), each in at least one video, a different track in each shot, never named on screen. The music (Moses, 4 Dec 2026): RACE MUSIC 8–14, a different tune in each video, 8, 11 and 14 avoided where the others cut well: with five videos and four others, RACE MUSIC 14 comes back once (the steadiest of the three), from a different part of the tune than videos 2 and 6. RACE MUSIC 9, 10 and 13 got constant beat grids (`beats.json`: their tempo and phase fitted to the onsets; librosa's tracker drifted on 10 and 13). Every cut on a beat. The same intro, end card, badges and rules as before. Longer lines go on two rows at full size (`videos.json` `twoRows`), still one line at a time. Four videos have a backward-facing shot (3.0–3.7 s); the other shots are the biggest pile-ups in the first part of a race (`collision-pick.js --hard`), chase camera, 1.7–2.9 s.

| Video | Shots, in order (race seed) |
|---|---|
| 7 | **Marrakesh Cube Souk, backward (2242543)**, Niagara Cube Falls (1666300), Wadi Mujib Burst (1351384), Amalfi Coast Run (979191) |
| 8 | Vatnajökull Blue Cave (1090057), Congo Rapids Burst (1343465), Taroko Marble Gorge (3742543, "The narrows"), Yellowstone Frost Run (900001) |
| 9 | Rwenzori Moss Glaciers (1137571, from the pile-up's moment: the camera clears a gantry), **Amalfi Coast Run, backward (1737571)**, Marrakesh Cube Souk (3305895, past the souk arcade), Yellowstone Frost Run (1666300) |
| 10 | **Yellowstone Frost Run, backward (4511789)**, Rwenzori Moss Glaciers (1800923, after the gantry), Congo Rapids Burst (1571272), Taroko Marble Gorge (3179191, "Drop to the river") |
| 11 | **Niagara Cube Falls, backward (3027627)**, Wadi Mujib Burst (3750462), Amalfi Coast Run (3948437), Yellowstone Frost Run (3607920) |

Left out after a look: shots where the chase camera passes through Marrakesh's souk arcade, Vatnajökull's ice cave or Rwenzori's gantry at the start, thin shots on Taroko and Niagara, and backward shots where the leader had broken away (Wadi Mujib's boost launch, Taroko, Vatnajökull, Congo).

Stills: `clip7-…` to `clip11-…` (the intro, the backward shot or the middle, the last speed shot, the end card).

## Videos 12–16 (5 Dec 2026): the fast intro, both angles in every video

Moses's changes: a 0.5 s intro (a flash of black, the logo dropping in and both badges popping up under it: `cards.mjs --fast`, cards in their own folder), 10–15 s per video, only drops and pile-ups at high speed, chase and backward-facing shots mixed in every video (every cut 1.5–3 s: `videos.json` `quick`), the 22 tracks of lists 1 and 2 spread evenly (none more than twice; here each at most once), a different tune each from RACE MUSIC 8–14, new short lines. The same end card and rules.

| File | Length | Music (first beat) | Lines |
|---|---|---|---|
| `speed-clip-12.mp4` | 11.1 s | RACE MUSIC 9 (10.1 s) | "Full speed. No brakes." → "Bring your friends" |
| `speed-clip-13.mp4` | 11.2 s | RACE MUSIC 11 (39.8 s) | "Who crashes out first?" → "Race them and find out" |
| `speed-clip-14.mp4` | 10.7 s | RACE MUSIC 10 (37.0 s) | "Your friends think they're faster" → "Prove it" |
| `speed-clip-15.mp4` | 12.0 s | RACE MUSIC 8 (6.9 s) | "One race. Twenty marbles." → "Who takes the win?" |
| `speed-clip-16.mp4` | 11.1 s | RACE MUSIC 13 (12.0 s) | "Drop in. Hold on." → "Win it with friends" |

| Video | Shots, in order (race seed; ★ backward) |
|---|---|
| 12 | Lake Como Villa Run ★ (5218786), Everest Icefall Run (5440518), Niagara Cube Falls ★ (5361328), Congo Rapids Burst (5488032) |
| 13 | Okavango Park ★ (5503870), Frostmere Marble Grand Prix (5147515), Taroko Marble Gorge (5226705, from 0.4 s after the pile-up: the camera clear of the arch), Wadi Mujib Burst (5535546) |
| 14 | Mekong Market Spins ★ (5472194), Rwenzori Moss Glaciers (5290057), Yellowstone Frost Run ★ (5393004) |
| 15 | Amalfi Coast Run ★ (5639596), Kopaonik Spins (5551384), Seoul Namsan Run (5797976), São Paulo Rain Circuit (5829652) |
| 16 | Marrakesh Cube Souk ★ (5480113), Nairobi Marble Grand Prix (5464275), Stockholm Marble Grand Prix (5567222), Vatnajökull Blue Cave (5480113) |

Not used after two tries each, the shots too thin or the camera inside a structure: Hong Kong Crossing, Bavarian Castle Run, Irrawaddy Balloon Dawn (so video 14 has three shots, longer ones). Stills: `clip12-…` to `clip16-…` (the intro, a backward shot, a chase shot, the end card).

## Videos 17–19 (21 Dec 2026): 60 fps, for tonight

Moses's order: 60 fps (the speed fix from the All-Terrain Championship; never 30 fps again), 10–15 s, the fast 0.5 s intro and the same end card, drops, pile-ups and packs at high speed with chase and backward-facing shots in every video, quick cuts on the beat, real speed, no finish line. Tracks: Hong Kong Crossing, Bavarian Castle Run and Irrawaddy Balloon Dawn first (logged "first next"), then the least used; no track twice across the three. A different tune each from RACE MUSIC 8–14. `cards.mjs` and `make.mjs` are now 60 fps (H.264 High, level 4.2), and every shot was filmed with `VIDEO_FPS=60`.

| File | Length | Music (first beat) | Lines |
|---|---|---|---|
| `speed-clip-17.mp4` | 11.9 s | RACE MUSIC 12 (8.94 s) | "Friday night? Every night is race night" → "Race your friends" |
| `speed-clip-18.mp4` | 12.6 s | RACE MUSIC 14 (11.87 s) | "20 marbles. Zero mercy." → "Who's your pick?" |
| `speed-clip-19.mp4` | 12.4 s | RACE MUSIC 13 (12.03 s) | "Make a league before New Year" → "Crown your champion" |

| Video | Shots, in order (race seed; ★ backward) |
|---|---|
| 17 | Marrakesh Cube Souk ★ (6229652), Hong Kong Crossing (6674219, from 12% of the track, closer camera), Seoul Namsan Run (6523758, from 14%, closer camera), Rwenzori Moss Glaciers (closer camera, past the gantry) |
| 18 | Niagara Cube Falls ★, Wadi Mujib Burst, Kopaonik Spins ★, Congo Rapids Burst |
| 19 | Okavango Park ★, Irrawaddy Balloon Dawn, Vatnajökull Blue Cave, Taroko Marble Gorge (closer camera) |

The picks: `collision-pick.js --hard --p 0.04-0.22 --race-ms 2000 --seeds 30 --first 6000001` (Hong Kong and Seoul `--p 0.10-0.35 --first 6500001`: their first picks put the chase camera under the start structures). Not used: Bavarian Castle Run (the third time without a clean 1.5 s: the camera under the track at the start and again under a crossing), so Kopaonik Spins (least recently used of the next group) took its place, as a backward shot (its chase shot ran under the track).

Speed: every shot plays its race 1:1 (3 s of race in 180 frames at 60 fps, speed 1). The game's own replay player at 1x plays all 12 races at 0.999–1.003 race seconds per real second (`client/video/speedcheck/`, sampling noise with two checks running at once). Stills: `clip17-…` to `clip19-…` (the intro, the backward shot, a chase shot, the end card).
