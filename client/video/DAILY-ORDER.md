# Daily video order

Moses's standing order, given on 5 Nov 2026. It runs from 6 Nov 2026 until Moses says stop.

**Trigger:** Moses writes "videos today". Make the set below that day. Don't make videos without the trigger.

## The set

### 17:00 set (ready by 16:30 Stockholm time)

| Slot | Format | Opening |
|---|---|---|
| TikTok Short | vertical | NEW |
| Instagram Reel | vertical | OLD |
| YouTube Short | vertical, a copy of the 17:00 TikTok | |
| YouTube LONG | horizontal, about 1:40, on a track not used in that day's Shorts | |

The YouTube LONG video needs a proper thumbnail: a sharp shot of the pack with big, short text.

### 23:00 set

| Slot | Format | Opening |
|---|---|---|
| TikTok Short | vertical | OLD |
| Instagram Reel | vertical | NEW |
| YouTube Short | vertical, a copy of the 23:00 Instagram Reel | |

### Sunday 09:00 set (Moses, 8 Nov 2026: on Sundays, on top of the 17:00 and 23:00 sets; posted 9:00–10:00 Stockholm time, ready the evening before)

| Slot | Format | Opening |
|---|---|---|
| TikTok Short | vertical | NEW |
| Instagram Reel | vertical | OLD |
| YouTube Short | vertical, a copy of the 09:00 TikTok | |

- One of the two is a Grand Prix track on a seed never used on any Grand Prix track; the other a track not used in the last 7 days (and never Champion Shooter).
- The same rules as every other video (below): packs at the curves and the finish, the end card, fresh lines.
- The three sets in a row on one platform count for the theme rotation and the 7-day line rule, so the 09:00 set sits between the night before's 23:00 and the day's 17:00.

### Video type: speed montage (Moses, 8 Nov 2026)

Instead of one race, when Moses asks for it in a slot (the first: 8 Nov 23:00, all three platforms):
- **15–20 s of fast cuts**, 1.5–3 s each, from **at least 6 tracks, Grand Prix included** (never Champion Shooter): waterfall free falls, plunges, speed pads, loops, steep drops, the fastest straights.
- **Low, close chase camera** behind the busiest group through each (`plans.mjs speedShot`, `template.json speedMontage.chase`).
- **The race music** (one tune under the whole montage) and **the game's speed-pad whoosh** on each shot that crosses a pad.
- **Short on-screen lines**: e.g. "Fast." / "Faster." / "Everyone thinks their marble is the best.", and the end card "Which one is yours?" / "marblespins.com" / "Follow for a new race every day", held 3 s. **Never say or suggest that buying makes a marble faster** (`montageLine()` refuses buy, shop, pay, upgrade and money words).
- **One vertical file** for TikTok, the Instagram Reel and the YouTube Short.
- **Check every shot's frames before sending** (9 Nov: the low chase went into the ground or a wall on drops and in chutes). A shot list can give a shot its own `lead` (ms; negative starts after the group reaches the section) and `chase` (`up`, `back`, …: higher where the low camera would hit a bank), or the shot is replaced by another on the same series.
- Make it: one race per shot with `node scripts/video-pick.js <slug> --seeds 60 --top 1 --feature "<section>"` (Grand Prix tracks on seeds never used on a Grand Prix track), a shot list in `client/video/montages/<date>-speed.json`, then `cd client && node video/speed-montage.mjs video/montages/<date>-speed.json --tune 11 --out ~/videos/<slot>-speed-montage.mp4`. The montage counts as the slot's theme SPEED for the rotation; its lines go in the log, and its Grand Prix seeds in the seed list. Its tracks are not added to "Tracks already used" (a few seconds each, not a race).

### Video type: collision montage (Moses, 10 Nov 2026)

Instead of one race, when Moses asks for it in a slot (the first: 10 Nov 17:00 and 23:00, all three platforms):
- **15–20 s of cuts**, 1.5–3 s each, from **at least 6 tracks in at least 3 series, Grand Prix included** (Pinball, Blocks, Grand Prix, Canyons, …; never Champion Shooter); different tracks in each montage of the day.
- **Satisfying collisions**: marbles bouncing off each other, off pegs, pinball bumpers and flippers, splitter tips and obstacles, packs bumping through tight bends.
- **Some shots in slow motion** (at least 2, at 0.5x, so each hit is clear), mixed with normal speed.
- **Low, close chase camera** on the pack (the speed montage's `speedShot`).
- **Sound:** the game's own click (marble on marble) and bump (marble on obstacle) up front, on each real hit as it happens in the shot (later in slow motion), louder the harder; the race music low under them (`template.json` `collisionMontage`).
- **Very little text**: e.g. "So satisfying." / "Click. Clack.", and the end card "Which one is yours?" / "marblespins.com" / "Follow for a new race every day". The second montage of the day gets its own lines on the same idea. No buy, shop, pay or upgrade words (`montageLine()`).
- **One vertical file per slot** for TikTok, the Instagram Reel and the YouTube Short.
- **Check every shot's frames before sending** (as the speed montage), and that each shot really has hits and clicks (the report beside the file lists them).
- Make it: one race per shot with `node scripts/collision-pick.js <slug> --p <a>-<b> --race-ms <ms> --seeds 60` (`--hard` for the hardest hits and biggest pile-ups, Moses 11 Nov 2026; for marbles big in frame a closer camera per shot, `"chase": { "back": 5, "up": 1.9, "ahead": 4, "fov": 62 }`, as on 11 Nov) (the stretch with the pegs, bumpers or splitter; `--race-ms` 1200 for a 2.4 s shot at 0.5x, 2000 for a 2 s shot; Grand Prix tracks with `--first 3000001` or later, on seeds never used on a Grand Prix track), a shot list `client/video/montages/<date>-<slot>-collision.json` (`{ "type": "collision", "shots": [...] }`, `"speed": 0.5` on the slow shots), then `cd client && node video/speed-montage.mjs video/montages/<file> --tune 11 --out ~/videos/<date>-<slot>-collision-montage.mp4`. The montage counts as the slot's theme COLLISIONS for the rotation; its lines go in the log, and its Grand Prix seeds in the seed list. Its tracks are not added to "Tracks already used" (a few seconds each, not a race).

### Video type: track montage (Moses, 13 Nov 2026)

One track's big moments from **one race**, cut together, when Moses asks for it (the first: Nevada Drag Strip, 13 Nov 23:00):
- **15–20 s**, at least 4 shots of 1.5–3 s, in the order of the track; Moses names the shots and the lines.
- Shots: `"start": true` (the game's own countdown camera and start lights, from `"startAt"` ms before GO), a low chase from where the group reaches `"p"` on the track, or `"follow": "leader"` (the game's camera on the leader, where a wide section spreads the group too far for the low chase, e.g. a half-pipe); `"padP"` puts the speed-pad whoosh on the pad.
- **Two formats** when asked: vertical (TikTok, the Instagram Reel, the YouTube Short) and `--format wide` (1920 × 1080, YouTube), the same shot list.
- Make it: `node scripts/video-pick.js <slug> --seeds 300 --first <fresh> --feature "<section>"`, a shot list `client/video/montages/<date>-<slot>-<track>.json` (`{ "type": "track", "shots": [...] }`), then `cd client && node video/speed-montage.mjs <list> --tune 11 [--format wide] --out ~/videos/<file>.mp4`. Its seed goes in the Grand Prix seed list on a Grand Prix track; the track goes in "Tracks already used". The same line rules (`montageLine()`: no buy, shop, pay, upgrade or money words).

### Video type: pack battle (Moses, 18 Nov 2026)

12 s, tall 1080 × 1920 and wide 1920 × 1080 from the same race:
- **The race:** won by under 0.05 s, with 4–6 marbles side by side and the most lead changes in the last 9 s (a new leader counts once it holds the lead 0.3 s). Seeds searched with a scratch scorer (the last 9–11 s before the winner crosses; "side by side" = within 6 m of the leader for 60% of the window). Lead changes this close to the line are rare: 1–2 at best.
- **The clip:** the last 9 s before the winner crosses, from mid-battle; cameras riding with the pack (fixed ones stand inside half-pipe walls and under coaster decks): in front of it looking back (the pack racing at the lens) cut with a camera beside and above the leaders; no follow from behind; the last shot in front of the pack into the line, then a 1 s freeze on the line with the real gap; a 2 s end card ("Create a league. Race your friends." / "marblespins.com", joined part-way so its lines are in).
- **Texts:** "N marbles. 1 gap." for 0–2 s (N: the marbles side by side), a small yellow "Lead changes: N" that ticks up at the real moments, the gap on the freeze; the mark in a corner; text inside TikTok's and Reels' safe area.
- **Sound:** the race music and the pack's own clicks and bumps.
- Make it: `node scripts/video-pick.js <slug> --seed <n>`, then `cd client && node video/oneoff/pack-battle.mjs <slug> <race> tall|wide ~/videos/<file>.mp4 6`.

### Video type: chase (Moses, 19 Nov 2026)

12 s, tall 1080 × 1920 and wide 1920 × 1080 from the same race (the first: Atlas Kasbah Run, 19 Nov 2026):
- **The race:** a pack of 5–8 at the front for the last 9.6 s before the winner crosses (within 6 m of the leader for 60% of it), at least 2 clear overtakes in it (a pair in the pack swapping order, the new order held 0.6 s, the passer 0.4 m+ ahead), 1–2 visible collisions (pack marbles hitting each other, at least 0.35 on the game's scale; hits within 0.7 s count once), and a close finish: 2nd within 0.08 s and 3rd within 0.25 s of the winner. Seeds searched with a scratch scorer; such races are rare (1 in 4,000 on Atlas Kasbah).
- **The clip:** a camera close and low behind the pack from its back right, following it (riding behind the pack's middle, never on one marble; about 8.5 m back, 4.4 m up, 0.8 m right), 5–8 marbles and some track ahead in frame; for the last 1.5 s a camera at the line, 16 m ahead of the pack looking back at it as it crosses (closer, the leader filled the lens) (one standing by the line stood inside the finish arch's posts); a 0.4 s freeze on the line; a 2 s end card (logo, "Invite your friends. Race them." / "marblespins.com").
- **Texts from the first frame, big, one line at a time:** 0 s "Think you'd win this?", 3 s "Race your friends", 6 s "Create a league", 9 s "Who crosses first?" (to the freeze); each cut in at full strength with no fade (`cut` in the plan's texts: with the usual fades the frame at each change was blank); the mark in a corner. Checked on stills at 0, 3, 6 and 9 s: 5+ marbles, the text readable.
- **Sound:** the race music and the pack's own clicks and bumps.
- Make it: `node scripts/video-pick.js <slug> --seed <n>`, then `cd client && node video/oneoff/chase.mjs <slug> <race> tall|wide ~/videos/<file>.mp4 <pack entry indexes, comma-separated> [stills]`.
- **Per track** (20 Nov 2026, Quebec Château Run): `CHASE_CAMS='{"chaseCam":{…},"lineCam":{…},"lineMembers":[…]}'` before the command changes the cameras. The line camera stands still where the shot starts (16 m ahead of the pack): on a fast finish the pack passes it before the line, so put it further (Quebec: 24 m). `lineMembers`: the first finishers, when one of them came from outside the pack (else the camera rides with the pack's middle and the leaders pass under the lens). Lamps or posts beside the track and a trailing marble under the lens: the chase camera higher and in the middle, close (Quebec: tall `{"side":0,"up":6.5,"back":5,"ahead":5,"fov":56}`, wide `{"side":0,"up":6.5,"back":5.5,"ahead":5,"fov":46}`; the line camera `{"back":-24}` with `"lineMembers":[17,7,3,4]`). The video's camera eases in, so it sits further back than a still shows: check the video's own frames. Check stills across the whole clip, not only at 0/3/6/9 s.

### Video type: thrill (Moses, 22 Nov 2026; other words with `THRILL_TEXT`, 24 Nov)

12 s, tall 1080 × 1920 and wide 1920 × 1080 from the same race, for adrenaline (the first: Neon Grid, 22 Nov 2026, 20:00):
- **The track:** the most dramatic live Extreme track with a big drop, loop or jump.
- **The race:** a pack of 5–8 through the feature and again for the last ~6 s before the line, at least 2 overtakes and 1–2 collisions over the two, and a photo finish (2nd within 0.08 s, 3rd within 0.25 s). Searched with a scratch scorer over thousands of seeds (close finishes are about 1 race in 100; with the packs, about 1 in 700 on Neon Grid).
- **The clip, fast cuts:** the pack through the feature (2.7 s, the chase camera behind it; on a loop, cut before the camera goes inside the loop), a hard cut to the last stretch (the chase camera close and low behind the pack from its back right), then the camera at the line with the first finishers (`lineMembers`), the last 0.5 s of race in slow motion (×0.3), a 0.3 s freeze on the line, the 2 s end card.
- **Texts from the first frame, big, one at a time, cut in:** 0 s "Is your marble good enough to cross the line first?", 4 s "Race your friends", 8 s "Who wins?". Checked on stills at 0, 4 and 8 s: 5+ marbles, readable.
- **Sound:** the race music (lifted on the feature and the finish), the crowd's roar over the feature and the finish, the pack's own clicks and bumps.
- Make it: `node scripts/video-pick.js <slug> --seed <n>`, then `cd client && node video/oneoff/thrill.mjs <slug> <race> tall|wide ~/videos/<file>.mp4 <pack> <feature start ms> <feature pack> [stills]` (`THRILL_CAMS` as `CHASE_CAMS`, with `featureCam`).

### Video type: pack breakout (Moses, 27 Nov 2026)

15–20 s, tall 1080 × 1920 only (the first: Helsinki Tower Lap, 27 Nov 2026, 20:00):
- **The track:** of the candidates Moses names, the one whose clear opening keeps the tightest pack. Seeds searched with a scratch scorer (the top 10's spread in metres, how many within 8 m, place swaps) and a breakout: one marble 2.5 m+ clear of the pack between 11 and 17 s, under 1 m clear 3 s before and 3 m+ clear 1.5 s after.
- **The clip:** only the pack in the clear opening, then the breakout, ending on it: the chase camera close and above, behind the pack from its back right, following its middle, 6–10 marbles in view (`{back: 9, up: 7, ahead: 2, side: 1.2, fov: 58}`); the breakout at half speed for 1.2–1.5 s of race (`PACK_SLOW_MS`), starting once the leader is ~3.4 m clear (from behind, a 2.5 m gap hardly shows), a 0.4 s freeze, the 2.6 s end card (logo, "Pick your marble." / "marblespins.com"). The small logo in a corner throughout.
- **Start the clip once the pack is clear of the start building** (Helsinki: at 3.4 s; from 1.5–3 s the start's wall filled the lens).
- **Texts from the first frame, big, cut in:** 0 s "20 marbles. One pack.", 6 s "Who breaks out first?", 12 s "Is it yours?" (other words with `PACK_TEXT`). Checked on stills at 0, 6 and 12 s: 6+ marbles, readable.
- **Sound:** the race music (lifted on the breakout), the crowd, the pack's own clicks and bumps.
- Make it: `node scripts/video-race.js <slug> --seed <n>`, then `cd client && node video/oneoff/packbreak.mjs <slug> <race> ~/videos/<file>.mp4 <pack entry indexes> <from ms> <breakout ms> [stills]` (`PACK_CAM` changes the camera).

### Video type: teaser (Moses, 17 Nov 2026)

One race from the start to a cliffhanger, when Moses asks for it (the first: Quebec Château Run, 17 Nov 2026, for 20:00):
- **20 s from the start**, ending right as the leaders reach the track's feature (the cliff edge): the last 1.5 s of the countdown (the start lights and beeps), the start wide, then the pack through the director's cuts (2–4 s) with TV-style chase cameras, the leading group from behind for the last 2.8 s.
- **No text, no overlay, no corner mark, no end card.** The race sound: the race music (cut short at the end), the beeps and launch, and the game's own click and bump on the pack's hits.
- **Two formats from the same race:** tall 1080 × 1920 (TikTok, the Instagram Reel, the YouTube Short) and wide 1920 × 1080 (YouTube).
- **Picking the race:** 300 seeds, scored on the first stretch only: the pack close until the feature (the top 8's spread, the marbles within 12 m of the leader), the overtakes among the top 8, and how many arrive at the feature together; the leader's time to the feature sets `--at`.
- Make it: `node scripts/video-pick.js <slug> --seed <n> --feature "<section>"` (the race file), then `cd client && node video/record.mjs <slug> <race> --kind teaser --at <race ms> --lead 1.5 --dur 2.8 --tune 11 --format tall|wide --out ~/videos/<file>.mp4`. The track goes in "Tracks already used".

## Rules for every video

- **Picking the race:**
  - search 300 seeds for each race;
  - keep packs of 3–4 through the curves and at the finish.
- **Feature and layout:**
  - show the track's signature feature properly;
  - follow the `template.json` rules, see `README.md`.
- **Champion Shooter** appears nowhere: not in the field, not on the standings or results boards. Its trademark check is still open; `houseLooksExclude` handles this.
- **End card:** "Follow for a new race every day".
- **Tracks:** only the 13 tracks (next section; Moses, 3 Dec 2026). It replaces the two points below, kept for the record:
  - use live tracks only;
  - use only tracks never used in a video before (list below), except Grand Prix tracks (next point);
  - every day includes at least one Grand Prix track: Sahara on 7 Nov 2026, the last one never used. From 8 Nov a Grand Prix track may be used again, always on a new seed: **never a seed already used on any Grand Prix track** (list below; the shared-layout tracks run the same race on the same seed). Add every Grand Prix video's seed to the list (Moses, 6 Nov 2026).
- **Dubai and Frostmere Marble Grand Prix still share one layout** (the other Grand Prix kit tracks have their own since 6–8 Nov 2026). On the same seed they run the same race; only the looks differ. The seed rule above stays for every Grand Prix track (Moses, 6 Nov 2026).
  - On these tracks the TV cameras film from under the raised track, which shows empty hills.
  - Film the feature with a close camera behind the pack instead.

## Delivery and report

- Send each file to Moses as soon as it is checked.
- For each video, report:
  - file;
  - slot;
  - track;
  - opening;
  - winner and gate;
  - winning gap;
  - how close the pack was at the finish (e.g. "3 within 0.107 s").
- Report each video's theme and its on-screen lines too.
- Mention anything else that matters: a seed that was replaced, a changed opening line, or a commit to the video tools.
- **After each day,** add that day's tracks to the list below in the same commit as any tool changes, so the next session doesn't reuse them.

## On-screen text (Moses, 5 Nov 2026)

Every video gets fresh on-screen text written from the themes below. No line repeats within 7 days on the same platform (check the log at the end of this file).

**Line rules:**
- at most 6 words (the tool refuses longer lines);
- in the template's safe zone (the top band);
- readable in under 2 seconds.

**Theme rotation:** no two videos in a row on the same platform use the same theme. The YouTube Shorts are copies, so they share a theme with their source video; the YouTube long video rotates on its own.

**Themes and example lines:**
1. **SPEED:** "60 km/h into the first bend." / "Flat out to the line." / "No brakes. Only physics." / "Faster than you can blink."
2. **WINNING:** "Only one takes the gold." / "Decided by a hundredth." / "Leader to last in one bend." / "From gate 17 to the win."
3. **RACING FRIENDS:** "Race your friends. Free." / "Send a code. Race together." / "Who in your group wins?" / "Your crew vs. 20 marbles."
4. **CHALLENGE:** "Pick one. Watch it win." / "Bet you picked wrong." / "Can you call the winner?"
5. **THE TRACK:** one line about the track's own feature, e.g. "Through a loop over the sea."

**Content rules:**
- Use the race's real facts where they fit: the real gap, the real winning gate, and the real speed if it can be measured. A speed line needs a measured number; never guess one.
- Never claim a marble is faster because of its looks or rarity.
- Never say "win money" or mention prizes (the tool refuses money and prize words).
- The end card stays as it is: "Play free", marblespins.com, "Follow for a new race every day".

**How to set the lines:**
- **Shorts** (`--kind raceTall`): always pass all three flags. A flag left out falls back to the template's fixed line (e.g. "Side by side through the bends."), which breaks the 7-day rule.
  - `--hook "<line>"` is the opening line: the frozen frame on the OLD opening, frame 1 on the NEW one.
  - `--curve "<line>"` is the line over the curves.
  - `--feature-line "<line>"` is over the signature feature.
- **Long video:** write its hook lines and captions as that video's own set (`broadcast.captionSets.<slug>` in `template.json`: the captions, plus `hookLines` and `introSub` so its opening words are its own too), using the same themes and rules.
- After rendering, add every line the video used to the log below.

## On-screen text log

One row per video. Keep at least the last 7 days. The YouTube Shorts copies count as YouTube.

| Date | Slot | Platform | Track | Theme | Lines used |
|---|---|---|---|---|---|
| 2026-11-05 | 17:00 | TikTok + YouTube Short | Sydney Marble Grand Prix | (before the rule) | "Off the Harbour Bridge." / "Side by side through the bends." |
| 2026-11-05 | 17:00 | Instagram | Final Level | (before the rule) | "Who wins? Pick one." / "Side by side through the bends." |
| 2026-11-05 | 23:00 | TikTok | Greenland Expedition | (before the rule) | "Who wins? Pick one." / "Side by side through the bends." |
| 2026-11-05 | 23:00 | Instagram + YouTube Short | Lagos Marble Grand Prix | (before the rule) | "Lagos, flat out." / "Side by side through the bends." |
| 2026-11-06 | 17:00 | TikTok + YouTube Short | Nairobi Marble Grand Prix | WINNING | "Decided by 0.007 seconds." / "From gate 10 to the win." / "Only one takes the gold." |
| 2026-11-06 | 17:00 | Instagram | London Steeplechase | CHALLENGE | "Can you call the winner?" / "Pick one. Watch it win." / "Bet you picked wrong." |
| 2026-11-06 | 17:00 | YouTube long | Paris Eiffel Tower Run | THE TRACK | hook "One thousandth of a second." / "Pick your marble for Paris." / "Back to Montmartre. Watch."; intro "Twenty marbles across Paris."; captions "From Montmartre to the Seine." / "Twenty gates above Montmartre." / "Down the Montmartre plunge." / "Elbow to elbow in Paris." / "Every bend reshuffles Paris." / "Tour Eiffel watching every bounce." / "The whole city on one track." / "Still backing your Paris pick?" / "A new leader in Paris." / "Last plunge to the Seine." / "Paris, raced by real physics." |
| 2026-11-06 | 23:00 | TikTok | Thames Bridges Run | RACING FRIENDS | "Your crew's pick?" / "Send a code. Race together." / "Race your friends. Free." |
| 2026-11-06 | 23:00 | Instagram + YouTube Short | Singapore Block Gardens | THE TRACK | "Into Singapore's block gardens." / "Bending through the garden city." / "Through the dome waterfall." |
| 2026-11-07 | 17:00 | all | (reposts of the 6 Nov 17:00 videos: Buffer did not send them) | | (no new lines) |
| 2026-11-07 | 23:00 | TikTok | Hong Kong Crossing | THE TRACK | "Who wins the harbour crossing?" / "Swooping over Victoria Harbour." / "Forty-five metres above the sea." |
| 2026-11-07 | 23:00 | Instagram + YouTube Short | Pudong Marble Grand Prix | WINNING | "Decided by 0.003 seconds." / "Three marbles, one gold." / "Round the loop for gold." |
| 2026-11-08 | 09:00 | TikTok + YouTube Short | Sahara Marble Grand Prix | CHALLENGE | "Pick your marble. Now." / "Still happy with your pick?" / "Over the dunes. Still yours?" |
| 2026-11-08 | 09:00 | Instagram | Ha Long Bay Spins | RACING FRIENDS | "Your group's pick?" / "Your crew vs. 20 marbles." / "Round the islands with friends." |
| 2026-11-08 | 23:00 | TikTok + Instagram + YouTube Short | Speed montage: Sydney, Cotahuasi Free Fall, Pudong, Lagos, Elderglade, Nairobi, Sahara (17.4 s) | SPEED | "Fast." / "Faster." / "Everyone thinks their marble is the best." / end "Which one is yours? marblespins.com" |
| 2026-11-09 | 17:00 | TikTok + Instagram + YouTube Short | Speed montage: Waimea Free Fall, Amazon Water Run, Stockholm Marble Grand Prix, Zambezi Falls Run, Magma Core, Everest Icefall Run (15.8 s) | SPEED | "Blink…" / "…and you miss it." / "Can your marble keep up?" / end "Pick yours. marblespins.com" |
| 2026-11-09 | 23:00 | TikTok + Instagram + YouTube Short | Speed montage: Dubai Marble Grand Prix, Verdon Burst, Saint-Tropez, Danube Night Run, Chiang Mai, Alaska Tidewater Run (15.8 s) | SPEED | "Look away…" / "…it's already over." / "Can yours hold the pace?" / end "Find yours. marblespins.com" |
| 2026-11-10 | 17:00 | TikTok + Instagram + YouTube Short | Collision montage: Flipper Spins (0.5x), Combo Drop, Colca Spin (0.5x), Delhi Red Fort Marble Grand Prix, Yangtze Lock Run (0.5x), Kill Screen, Tilt (18.2 s) | COLLISIONS | "So satisfying." / "Click. Clack." / end "Which one is yours? marblespins.com" |
| 2026-11-10 | 23:00 | TikTok + Instagram + YouTube Short | Collision montage: Multiball Manor (0.5x), Sunstone Temple, Wyrmwood Hollow Marble Grand Prix (0.5x), Tiger Leaping Spins, Aconcagua Penitentes (0.5x), Wizard Mode, Slingshot Spins (18.2 s) | COLLISIONS | "Hear that?" / "Bump. Bounce. Repeat." / end "Spot yours. marblespins.com" |
| 2026-11-11 | 17:00 | TikTok + Instagram + YouTube Short | Collision montage (hardest hits): Thames Bridges Run (0.5x), Baikal Clear Ice, Lagos Marble Grand Prix (0.5x), Roraima Cloud Falls, Wadi Mujib Burst (0.5x), Final Round Spin, Replay (18.2 s) | COLLISIONS | "SMASH." / "CRASH." / "Nobody's safe." / end "Which one survives? marblespins.com" |
| 2026-11-11 | 23:00 | TikTok + Instagram + YouTube Short | Collision montage (hardest hits): Volga Port Burst (0.5x), Tre Cime Cube Towers, Sydney Marble Grand Prix (0.5x), Everest Icefall Run, Yarlung Tsangpo Spins (0.5x), Pyramid Run, Grand Champion (18.2 s) | COLLISIONS | "Crash out." / "Smash through." / "Last one standing?" / end "Who makes it out? marblespins.com" |
| 2026-11-13 | 23:00 | TikTok + Instagram + YouTube Short (vertical) and YouTube (16:9) | Track montage: Nevada Drag Strip, seed 7388592 (start lights and the low camera in front of the field, the full-width speed pads, the half-pipe twice, the loop; 16.6 s) | THE TRACK | "Lights out…" / "…full send" / end "Nevada Drag Strip. marblespins.com" |
| 2026-11-14 | 23:00 | TikTok + Instagram + YouTube Short (vertical) and YouTube (16:9) | Track montage: Iguazú Devil's Throat, seed 7977166 (the start, the catwalks, the field down the Devil's Throat in two shots, the low chase then the leader's camera looking back up the falls, the split round the island, the finish; 19.6 s with the end card). Winner Berry Oxblood (gate 11) by 0.176 s, 4 within 0.213 s | THE TRACK | "Into the Devil's Throat…" / "…who comes out first?" / end "Iguazú Devil's Throat. marblespins.com" |
| 2026-11-12 | 23:00 | TikTok + Instagram + YouTube Short | Wildness montage "EASY OR EXTREME?": Easy Redwood Forest Run, Kyoto Block Gardens, Fuji Cinder Sunrise (calm, higher camera); Extreme Pudong Marble Grand Prix (the loop), Huascarán Turquoise Lakes (the first fall), San Francisco (Russian Hill crest), Stockholm 1912 Relay (pile-up) (17.8 s) | WILDNESS | "Easy…" / "…or EXTREME?" / "Which one do you race?" / end "Easy. Wild. Extreme. marblespins.com" |
| 2026-11-19 | (Moses's order) | TikTok + Instagram + YouTube Short (vertical) and YouTube (16:9) | Chase: Atlas Kasbah Run, seed 19618079 | INVITE | "Think you'd win this?" · "Race your friends" · "Create a league" · "Who crosses first?" · end card "Invite your friends. Race them." / "marblespins.com" |
| 2026-11-20 | 20:00 (Moses's order) | TikTok + Instagram + YouTube Short (vertical) and YouTube (16:9) | Chase: Seoul Namsan Run, seed 54937441 (the only one of 5,000 with a pack of 5 and 3 crossing together); winner Cat's Eye (gate 11) by 0.007 s, 3 within 0.009 s; 5 overtakes, 3 clear collisions | INVITE | the same four lines and end card as 19 Nov (Moses's order) |
| 2026-11-20 | 23:00 (Moses's order) | TikTok + Instagram + YouTube Short (vertical) and YouTube (16:9) | Chase: Quebec Château Run, seed 65988971 (12 of 2,500 passed); winner Bumblebee (gate 19) by 0.044 s, 3 within 0.071 s (4 within 0.116 s); 10 overtakes, 1 collision; per-track cameras (`CHASE_CAMS`) | INVITE | the same four lines and end card (Moses's order) |
| 2026-11-22 | 20:00 (Moses's order) | TikTok + Instagram + YouTube Short (vertical) and YouTube (16:9) | Thrill: Neon Grid, seed 86059733 (6 of 8,800 seeds passed on Neon Grid and Moon Base, none on Moon Base); the loop, then the last stretch; winner Berry Aggie (gate 5) by 0.004 s, 3 within 0.018 s (5 within 0.088 s); 10 overtakes, 5 collision moments | INVITE | "Is your marble good enough to cross the line first?" · "Race your friends" · "Who wins?" · end card "Invite your friends. Race them." / "marblespins.com" |
| 2026-11-23 | 20:00 (Moses's order) | TikTok + Instagram + YouTube Short (vertical only) | Thrill: Abisko Aurora Run, seed 94959897 (1 of 4,600 seeds passed: Abisko's field strings out, so close finishes with a pack are rare); the second banked switchbacks down the fell, then the last stretch; winner gate 14 by 0.021 s, 3 within 0.081 s (5 within 0.237 s); 4 overtakes, 3 collision moments | INVITE | "Is your marble good enough to cross the line first?" · "Race your friends" · "Who wins?" · end card "Invite your friends. Race them." / "marblespins.com" |
| 2026-11-24 | 20:00 (Moses's order) | TikTok + Instagram + YouTube Short (vertical only) | Thrill: Munich Tent Roof Run, seed 50490979 (1 of 1,600 seeds passed); the loop by the tower with 8 marbles, then the last stretch; winner gate 18 by 0.003 s, 3 within 0.036 s (5 within 0.396 s); 4 overtakes, 2 collision moments | LEAGUE | "Pick your marble. Trust your gut." · "Your friends think they'd win…" · "Prove them wrong." · end card "Start a league. Race your friends." / "marblespins.com" |
| 2026-11-27 | 20:00 (Moses's order) | TikTok + Instagram + YouTube Short (vertical only) | Pack breakout: Helsinki Tower Lap, seed 1956749 (60 seeds on each of Helsinki, Rome, Brussels and Doha; Munich left out, used 24 Nov): the front 9 within ~12 m, 10 place swaps, then one marble (entry 3) breaks out from 13.3 s; race 3.4–14.5 s, then 1.5 s of it at half speed (the gap 3.4 → 4.6 m), 17.1 s in all | PACK | "20 marbles. One pack." · "Who breaks out first?" · "Is it yours?" · end card "Pick your marble." / "marblespins.com" |

## The 13 tracks (Moses, 3 Dec 2026, standing for ALL videos and ads), and list 2 (4 Dec 2026)

Every video and ad uses **only these 13 tracks**, never one picked at random. The exact names in the game, with their slugs:

1. Everest Icefall Run (`everest-icefall-run`)
2. Lake Como Villa Run (`lake-como-villa-run`)
3. Irrawaddy Balloon Dawn (`irrawaddy-balloon-dawn`)
4. São Paulo Rain Circuit (`sao-paulo-rain-circuit`)
5. Bavarian Castle Run (`bavarian-castle-run`)
6. Frostmere Marble Grand Prix (`frostmere-marble-grand-prix`)
7. Okavango Park (`okavango-park`)
8. Hong Kong Crossing (`hong-kong-crossing`)
9. Seoul Namsan Run (`seoul-namsan-run`)
10. Mekong Market Spins (`mekong-market-spins`)
11. Kopaonik Spins (`kopaonik-spins`)
12. Stockholm Marble Grand Prix (`stockholm-marble-grand-prix`)
13. Nairobi Marble Grand Prix (`nairobi-marble-grand-prix`)

**List 2 (Moses, 4 Dec 2026): tracks 14–22**, used the same way and under the same rules (list 1 and list 2 together make the tracks allowed in videos and ads):

14. Niagara Cube Falls (`niagara-cube-falls`)
15. Vatnajökull Blue Cave (`vatnajokull-blue-cave`)
16. Rwenzori Moss Glaciers (`rwenzori-moss-glaciers`)
17. Marrakesh Cube Souk (`marrakesh-cube-souk`)
18. Yellowstone Frost Run (`yellowstone-frost-run`)
19. Wadi Mujib Burst (`wadi-mujib-burst`)
20. Taroko Marble Gorge (`taroko-marble-gorge`)
21. Amalfi Coast Run (`amalfi-coast-run`)
22. Congo Rapids Burst (`congo-rapids-burst`)

- **Within a video,** each shot is on a different track from the list.
- **Across videos,** rotate through the list so the same few don't keep coming back. The last section, "Tracks already used in a video", is the rotation log: add each video's tracks to it.
- **Each track's best moments:** its flyover highlight, the section named in its track file (`claude/flyover-highlights.md` in the project), plus the start, the packs and the finish.
- **If a track isn't live or doesn't work for a shot,** tell Moses. Never swap in a track from outside the list.
- **Tracks are never shown or named** in videos and ads: no name on screen, in a caption, on a board or in a tower.
- **What this replaces:** the earlier track rules under "Rules for every video" (only tracks never used before; a Grand Prix track every day). The Grand Prix seed rule still holds: never a seed already used on any Grand Prix track.

## Tracks already used in a video

Any slot counts: Shorts, long videos, the Spotlight, and planned social clips.

- **The 13 tracks, rotation** (newest first; take the least recently used next):
  - Speed clips 17–19, 21 Dec 2026 (60 fps), each track once (★ backward):
    - 17: Marrakesh Cube Souk ★, Hong Kong Crossing, Seoul Namsan Run, Rwenzori Moss Glaciers;
    - 18: Niagara Cube Falls ★, Wadi Mujib Burst, Kopaonik Spins ★, Congo Rapids Burst;
    - 19: Okavango Park ★, Irrawaddy Balloon Dawn, Vatnajökull Blue Cave, Taroko Marble Gorge.
    - Not used (no clean shot, the third time): Bavarian Castle Run. First next: Bavarian Castle Run (if a later section gives a clean shot), then the least used: Everest Icefall Run, Lake Como Villa Run, Frostmere Marble Grand Prix, Mekong Market Spins, Nairobi Marble Grand Prix, São Paulo Rain Circuit, Stockholm Marble Grand Prix, Amalfi Coast Run, Yellowstone Frost Run.
  - Speed clips 12–16, 5 Dec 2026, lists 1 and 2, each track at most once (★ backward):
    - 12: Lake Como Villa Run ★, Everest Icefall Run, Niagara Cube Falls ★, Congo Rapids Burst;
    - 13: Okavango Park ★, Frostmere Marble Grand Prix, Taroko Marble Gorge, Wadi Mujib Burst;
    - 14: Mekong Market Spins ★, Rwenzori Moss Glaciers, Yellowstone Frost Run ★;
    - 15: Amalfi Coast Run ★, Kopaonik Spins, Seoul Namsan Run, São Paulo Rain Circuit;
    - 16: Marrakesh Cube Souk ★, Nairobi Marble Grand Prix, Stockholm Marble Grand Prix, Vatnajökull Blue Cave.
    - Not used (no good shot in two tries): Hong Kong Crossing, Bavarian Castle Run, Irrawaddy Balloon Dawn; first next.
  - Speed clips 7–11, 4 Dec 2026, list 2 only (`marketing/speed-clips/`, branch `wip/speed-clips`; the backward shot marked):
    - 7: Marrakesh Cube Souk (backward, seed 2242543), Niagara Cube Falls, Wadi Mujib Burst, Amalfi Coast Run;
    - 8: Vatnajökull Blue Cave, Congo Rapids Burst, Taroko Marble Gorge, Yellowstone Frost Run;
    - 9: Rwenzori Moss Glaciers, Amalfi Coast Run (backward, seed 1737571), Marrakesh Cube Souk, Yellowstone Frost Run;
    - 10: Yellowstone Frost Run (backward, seed 4511789), Rwenzori Moss Glaciers, Congo Rapids Burst, Taroko Marble Gorge;
    - 11: Niagara Cube Falls (backward, seed 3027627), Wadi Mujib Burst, Amalfi Coast Run, Yellowstone Frost Run.
    - List 2, first next (least used): Vatnajökull Blue Cave, then Congo Rapids Burst, Taroko Marble Gorge, Rwenzori Moss Glaciers, Marrakesh Cube Souk, Niagara Cube Falls, Wadi Mujib Burst, then Amalfi Coast Run (3 times), Yellowstone Frost Run (4 times).
  - Speed clips 4–6, 4 Dec 2026 (`marketing/speed-clips/`, branch `wip/speed-clips`; the backward shot marked):
    - 4: Lake Como Villa Run (backward, seed 1002948), Everest Icefall Run, Irrawaddy Balloon Dawn, Stockholm Marble Grand Prix (seed 10742543);
    - 5: Frostmere Marble Grand Prix (seed 11088032), Hong Kong Crossing, Okavango Park (backward, seed 915839), Bavarian Castle Run;
    - 6: Nairobi Marble Grand Prix (seed 11029652), Mekong Market Spins (backward, seed 1137571), Kopaonik Spins, São Paulo Rain Circuit.
  - Speed clips, 3 Dec 2026 (`marketing/speed-clips/`, branch `wip/speed-clips`):
    - 1: São Paulo Rain Circuit, Seoul Namsan Run, Everest Icefall Run, Irrawaddy Balloon Dawn, Stockholm Marble Grand Prix (seed 9856356);
    - 2: Frostmere Marble Grand Prix (seed 9924680), Hong Kong Crossing, Bavarian Castle Run, Mekong Market Spins, Lake Como Villa Run;
    - 3: Nairobi Marble Grand Prix (seed 9858381), Kopaonik Spins, Okavango Park, São Paulo Rain Circuit, Seoul Namsan Run.
  - Launch videos, 3 Dec 2026 (`marketing/launch-videos/`):
    - 1: Everest Icefall Run, Irrawaddy Balloon Dawn, Stockholm Marble Grand Prix (seed 9329652), Frostmere Marble Grand Prix (seed 9263353);
    - 2: Hong Kong Crossing;
    - 3: Bavarian Castle Run (seed 11276804);
    - 4: Mekong Market Spins, Lake Como Villa Run, Nairobi Marble Grand Prix (seed 9315839), Kopaonik Spins, Okavango Park.
  - First next (least recently used): Seoul Namsan Run, then Everest Icefall Run, Irrawaddy Balloon Dawn, Stockholm Marble Grand Prix, Lake Como Villa Run, then Frostmere Marble Grand Prix, Hong Kong Crossing, Okavango Park, Bavarian Castle Run, then Nairobi Marble Grand Prix, Mekong Market Spins, Kopaonik Spins, São Paulo Rain Circuit.

- **Grand Prix** (none left unused since Sahara on 8 Nov 09:00; from then every Grand Prix video reuses a track, on a new seed. On 7 Nov Sahara, Nairobi, Delhi and Wyrmwood Hollow got new layouts, not yet deployed that day, and Moses ruled out the re-laid tracks, so Pudong was that day's Grand Prix track on a new seed. The four new layouts were deployed on 8 Nov just after midnight,)
  - Dubai;
  - Delhi;
  - Elderglade;
  - Frostmere;
  - Istanbul (planned clip);
  - Lagos;
  - Nevada Drag Strip (13 Nov 23:00, track montage);
  - Nairobi;
  - Pudong;
  - Sydney;
  - Wyrmwood Hollow.
- **Grand Prix seeds used** (never again on any Grand Prix track): speed clips 4–6, 4 Dec 2026: Stockholm 10742543, Frostmere 11088032, Nairobi 11029652; speed clips 3 Dec 2026: Stockholm 9856356, Frostmere 9924680, Nairobi 9858381; launch videos 3 Dec 2026: Stockholm 9329652, Frostmere 9263353, Nairobi 9315839; Elderglade 1113814; Frostmere 2467963; Lagos 2784723; Nairobi 2539234; Pudong 1945309, 2832237, 2665938 (7 Nov 23:00); Sahara 2760966 (8 Nov 09:00, its new layout); speed montage 8 Nov 23:00: Sydney 1026705, Pudong 907920, Lagos 1272194, Elderglade 1074219, Nairobi 1280113, Sahara 1335546; speed montages 9 Nov: Stockholm 1137571 (17:00), Dubai 915839 (23:00); collision montages 10 Nov: Delhi 3007920 (17:00), Wyrmwood Hollow 3253409 (23:00); collision montages 11 Nov: Lagos 3840518 (17:00), Sydney 3745490 (23:00); wildness montage 12 Nov 23:00: Pudong 4527627; track montage 13 Nov 23:00: Nevada Drag Strip 7388592; Stockholm 1604792 (the Spotlight); Sydney 2507558; Wyrmwood Hollow 2357097. Not known: the planned clips and the earlier Dubai, Delhi and Istanbul videos; their seeds were not recorded.
- **Other tracks:** helsinki-tower-lap (27 Nov 20:00, pack breakout, seed 1956749), munich-tent-roof-run (24 Nov 20:00, thrill, seed 50490979), abisko-aurora-run (23 Nov 20:00, thrill, seed 94959897), neon-grid (22 Nov 20:00, thrill, seed 86059733), seoul-namsan-run (20 Nov 20:00, chase, seed 54937441), quebec-chateau-run again (20 Nov 23:00, chase, seed 65988971, Moses's order), atlas-kasbah-run (19 Nov, chase, seed 19618079), jodhpur-blue-city-run (18 Nov 17:00, pack battle, seed 17642741), bavarian-castle-run (18 Nov 23:00, pack battle, seed 21605352), quebec-chateau-run (17 Nov 20:00, teaser, seed 10842181; and 20:00 v2 with lines), iguazu-devils-throat (14 Nov 23:00, track montage), beijing-nest-200, bullet-hell (planned clip), checkpoint-rush, chobe, cotahuasi, danube, Final Level, flipper-spins, grand-canyon-burst, grand-champion (planned clip), Greenland Expedition, ha-long-bay-spins (8 Nov), hong-kong-crossing (7 Nov), irrawaddy, k2, kali-gandaki, Kirkjufell Block Falls, London Steeplechase, marble-stadium-sprint, nanjing, niagara (Cube Falls), Paris Eiffel Tower Run, phantom-peak, pyramid-run, redwood, Rhine Castle Run, saint-tropez, san-francisco, Singapore Block Gardens, sky-islands (planned clip), sognefjord, stockholm, Thames Bridges Run, the-stack, tokyo (planned clip), Venice Cube Canals, Verdon Burst, waimea (planned clip), zambezi, zurich.
