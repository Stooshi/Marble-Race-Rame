// Big-screen mode's side cameras (Moses, 4 Dec 2026): on /tv/CODE a column of small live views beside the big picture,
// showing the race BEHIND the leaders: each one goes where something is happening (a bunched pack, an overtake, a
// pile-up, a drop), switches every 4–6 s, never at the same moment as another, never on the same spot as another.
// Worked out from the race's frames only (where each marble is, its speed, the standings): looks only, the race is
// never touched. Pure functions, no three.js: TrackScene.js drives a follow camera for each one.

export const SIDE = {
  max: 4, // views at most (the 4th only while the screen keeps up)
  start: 3, // views to begin with
  fps: 18, // each view is drawn this often (the big picture as often as the screen can)
  scale: 0.75, // …at this share of its box's pixels
  closer: 0.6, // its follow camera this much nearer its marble than the big view's
  ahead: 25, // metres: with nothing happening, the spot with the most marbles this far in front of it
  far: 900, // metres: a view draws nothing farther (it is small; the big picture draws to the horizon)
  hold: [4000, 6000], // ms on one spot before the next
  gap: 1000, // ms at least between two views' switches (never all at once)
  apart: 20, // metres at least between two views' marbles (never the same spot)
  leadZone: 18, // metres behind the leader that the big picture already shows
  pack: 7, // metres: marbles this close ahead of one are its pack
  pileUp: { slower: 0.55, within: 4, others: 2 }, // a pile-up: down to 55% of its speed 1 s before, with 2 others within 4 m
  drop: { ahead: 25, grade: -0.22 }, // a drop: the track falling at least 22% over the next 25 m
  overtakeMs: 1500, // a place gained in this long is an overtake
  startMs: 2500, // from GO: the field is one pack; the views spread out over it by place
};

const REASON = { pileUp: 'Pile-up', overtake: 'Overtake', drop: 'Drop', pack: 'Pack', field: 'Chasing' };

/** "7th" */
export function ordinal(n) {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th');
  return `${n}${s}`;
}

/**
 * What is happening around each marble behind the leaders: [{ index, metres, score, reason }], best first.
 * frame: { t, p (progress 0–1), v (speed m/s), s (standings: entry indexes, leader first) }; arc: the track's length
 * (metres); past: { v: speeds about 1 s ago, place: places about SIDE.overtakeMs ago } (index → value);
 * gradeAt(metres) → the track's rise per metre there (negative falling).
 */
export function happenings(frame, arc, past = {}, gradeAt = null) {
  const racing = [];
  const p = frame.p ?? [];
  for (let i = 0; i < p.length; i += 1) if (Number.isFinite(p[i]) && p[i] < 1) racing.push({ i, m: p[i] * arc });
  if (!racing.length) return [];
  const lead = Math.max(...racing.map((x) => x.m));
  const place = new Map((frame.s ?? []).map((i, k) => [i, k + 1]));
  const out = [];
  for (const { i, m } of racing) {
    if (lead - m < SIDE.leadZone) continue; // (the big picture's)
    const near = (lo, hi) => racing.filter((x) => x.i !== i && x.m - m >= lo && x.m - m <= hi).length;
    const ahead = near(0, SIDE.pack); // (the marble at the back of a pack: its camera sees the pack ahead of it)
    const around = near(-SIDE.pileUp.within, SIDE.pileUp.within);
    let score = ahead >= 2 ? 1 + ahead : 0;
    let reason = score ? 'pack' : null;
    const v = frame.v?.[i];
    const was = past.v?.[i];
    if (Number.isFinite(v) && Number.isFinite(was) && was > 2 && v < was * SIDE.pileUp.slower && around >= SIDE.pileUp.others) {
      score += 8;
      reason = 'pileUp';
    }
    const before = past.place?.[i];
    const now = place.get(i);
    if (now && before && now < before) {
      score += 5 + Math.min(3, before - now);
      if (reason !== 'pileUp') reason = 'overtake';
    }
    if (gradeAt) {
      const g = gradeAt(Math.min(arc, m + SIDE.drop.ahead / 2));
      if (g <= SIDE.drop.grade) {
        score += 4;
        if (!reason || reason === 'pack') reason = 'drop';
      }
    }
    out.push({ index: i, metres: m, score, reason: reason ?? 'field', place: now ?? null });
  }
  return out.sort((a, b) => b.score - a.score || b.metres - a.metres);
}

/**
 * The side cameras' director: which marble each view follows, and why.
 * step(frame, { arc, gradeAt, count }) → [{ index, reason, label, cut }] (one per view; cut: it changed this step).
 * rng: () => 0–1 (the holds' lengths).
 */
export function createSideDirector({ rng = Math.random } = {}) {
  const slots = [];
  let lastSwitch = -Infinity;
  const speeds = []; // [{ t, v }] about the last second and a half
  const places = []; // [{ t, place }] about the last two seconds
  const holdFor = () => SIDE.hold[0] + rng() * (SIDE.hold[1] - SIDE.hold[0]);

  const pastAt = (list, t) => {
    let best = null;
    for (const x of list) if (x.t <= t) best = x;
    return best;
  };

  function remember(frame) {
    speeds.push({ t: frame.t, v: frame.v ? [...frame.v] : null });
    const place = {};
    (frame.s ?? []).forEach((i, k) => { place[i] = k + 1; });
    places.push({ t: frame.t, place });
    while (speeds.length && speeds[0].t < frame.t - 1500) speeds.shift();
    while (places.length && places[0].t < frame.t - SIDE.overtakeMs - 500) places.shift();
  }

  function labelOf(h) {
    return h.place ? `${REASON[h.reason]} · ${ordinal(h.place)}` : REASON[h.reason];
  }

  return {
    slots,
    reset() { slots.length = 0; speeds.length = 0; places.length = 0; lastSwitch = -Infinity; },
    step(frame, { arc, gradeAt = null, count = SIDE.start }) {
      if (!frame || !Number.isFinite(frame.t)) return slots;
      // (A replay scrubbed back: start again.)
      if (slots.length && frame.t < (slots[0].since ?? 0) - 1000) this.reset();
      remember(frame);
      const t = frame.t;
      const past = { v: pastAt(speeds, t - 1000)?.v ?? null, place: pastAt(places, t - SIDE.overtakeMs)?.place ?? null };
      const list = happenings(frame, arc, past, gradeAt);
      const byIndex = new Map(list.map((h) => [h.index, h]));
      while (slots.length > count) slots.pop();
      while (slots.length < count) slots.push({ index: null, until: -Infinity, since: t });
      for (const s of slots) s.cut = false;
      const metresOf = (i) => (Number.isFinite(frame.p?.[i]) ? frame.p[i] * arc : null);
      const others = (s) => slots.filter((o) => o !== s && o.index !== null);
      const clearOf = (s, h) => others(s).every((o) => o.index !== h.index && Math.abs((metresOf(o.index) ?? -1e9) - h.metres) >= SIDE.apart);
      const pick = (s) => {
        // The best spot no other view is on; else (the field still one pack, just after GO) the marble farthest
        // from the other views' marbles, so the views spread over the field.
        // (A view whose hold is over goes somewhere new: its own marble only if nothing else will do.)
        const fresh = (x) => x.index !== s.index;
        let h = list.find((x) => x.score > 0 && fresh(x) && clearOf(s, x)) ?? list.find((x) => x.score > 0 && clearOf(s, x));
        if (!h && list.length) {
          const taken = others(s).map((o) => metresOf(o.index)).filter((m) => m !== null);
          const lead = list[0] ? Math.max(...list.map((x) => x.metres)) + SIDE.leadZone : 0;
          const spread = (x) => Math.min(lead - x.metres, ...taken.map((m) => Math.abs(m - x.metres)), Infinity);
          const free = list.filter((x) => others(s).every((o) => o.index !== x.index));
          const pool = free.some(fresh) ? free.filter(fresh) : free;
          // (Of the spots clear of the other views, the one with the most marbles in front of it: a lone straggler
          // makes a dull picture.)
          const ahead = (x) => list.filter((y) => y.metres - x.metres > 0 && y.metres - x.metres <= SIDE.ahead).length;
          const clear = pool.filter((x) => spread(x) >= SIDE.apart);
          h = (clear.length ? clear.sort((a, b) => ahead(b) - ahead(a) || spread(b) - spread(a) || a.index - b.index) : pool.sort((a, b) => spread(b) - spread(a) || a.index - b.index))[0];
        }
        if (!h) return false;
        if (h.index !== s.index) s.cut = true;
        s.index = h.index;
        s.reason = h.reason;
        s.label = labelOf(h);
        s.since = t;
        s.until = t + holdFor();
        lastSwitch = t;
        return true;
      };
      // Who must move now (its marble home, caught up with the leaders or on another view's spot), then who is due.
      // At most one view cuts per SIDE.gap, so they never all switch at the same moment.
      const gone = (s) => s.index === null || !byIndex.has(s.index);
      const crowded = (s) => s.index !== null && others(s).some((o) => {
        const a = metresOf(o.index);
        const b = metresOf(s.index);
        return a !== null && b !== null && Math.abs(a - b) < SIDE.apart / 2 && o.since <= s.since;
      });
      const order = [...slots].sort((a, b) => Number(gone(b)) - Number(gone(a)) || Number(crowded(b)) - Number(crowded(a)) || a.until - b.until);
      for (const s of order) {
        const empty = s.index === null;
        const must = gone(s) || crowded(s);
        const due = t >= s.until;
        if (!must && !due) continue;
        // (Empty views fill at once, one after another; a view that must move waits only for a cut just made;
        // a view whose hold is over waits for the gap.)
        const wait = empty ? 0 : must ? 300 : SIDE.gap;
        if (t - lastSwitch < wait) continue;
        if (!pick(s) && gone(s)) { s.index = null; s.label = null; }
        if (!empty) break; // (one cut per step)
      }
      // The label follows its marble's place as it changes (the reason stays until the next cut).
      for (const s of slots) {
        const h = s.index !== null ? byIndex.get(s.index) : null;
        if (h?.place) s.label = `${REASON[s.reason]} · ${ordinal(h.place)}`;
      }
      return slots;
    },
  };
}

/**
 * How many side views the screen keeps up with (Moses, 4 Dec 2026): it begins with SIDE.start; under 45 frames a
 * second (or three quarters of what the screen managed before the views came on, if that was less: a 30 Hz screen)
 * for 2 s, one fewer, down to 1, and never back up; the 4th only after 6 s at the screen's full rate with three,
 * and only once: back to three for good if that drops under 52 (or 0.87 of the screen's rate).
 * step(now ms, fps over the last second) → views.
 */
export function createSidePace({ max = SIDE.max, start = SIDE.start, refresh = 60 } = {}) {
  let count = Math.min(max, start);
  let since = null; // when the current count began (settling)
  let lowFrom = null;
  let goodFrom = null;
  let tried = false; // the 4th tried once
  let trial = false; // …and on now
  let dropped = false;
  const low = () => Math.min(45, refresh * 0.75);
  const backLow = () => Math.min(52, refresh * 0.87);
  return {
    get count() { return count; },
    get refresh() { return refresh; },
    setRefresh(r) { if (Number.isFinite(r) && r > 0) refresh = r; },
    step(now, fps) {
      if (since === null) since = now;
      if (now - since < 2000 || !Number.isFinite(fps)) return count; // (just after a change: the rate settling)
      if (trial) {
        if (fps < backLow()) { count -= 1; trial = false; since = now; lowFrom = null; return count; }
        if (now - since > 6000) trial = false; // (kept: four it is)
      }
      if (fps < low()) {
        lowFrom ??= now;
        if (now - lowFrom >= 2000 && count > 1) { count -= 1; dropped = true; since = now; lowFrom = null; goodFrom = null; }
        return count;
      }
      lowFrom = null;
      if (!tried && !dropped && count < max && fps >= refresh * 0.95) {
        goodFrom ??= now;
        if (now - goodFrom >= 6000) { count += 1; tried = true; trial = true; since = now; goodFrom = null; }
      } else goodFrom = null;
      return count;
    },
  };
}
