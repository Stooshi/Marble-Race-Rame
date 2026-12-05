'use strict';

/**
 * A shared race's tune (Moses, 5 Dec 2026: in a friend room every phone played a different race tune). Every race in a
 * room (friend rooms, Quick race, League Night; the TV page watches the same race) gets one tune, the same on every
 * screen: sent with the race's stream header (meta.tune, raceService.describeForClients). Solo races get none and keep
 * each device's own shuffle (client/src/sound/engine.js).
 *
 * The tunes of a room run through a shuffled round of all of them, the order fixed by the room's id, one per race in
 * the order the room made them (`seq`: how many races the room made before this one). So a room never plays the same
 * tune twice in a row, hears all 12 before any comes again, and a race's tune is the same after a server restart.
 * Sound only: it never touches the race (decided before, from its seed).
 */
const TUNES = require('../../client/src/shared/raceTunes.json').tunes;

/** A 32-bit hash of a string (FNV-1a). */
function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** A small seeded random number generator (mulberry32): the same numbers for the same seed. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A room's round of tunes: all of them, shuffled by the room's id. */
function roomOrder(roomId) {
  const order = [...TUNES];
  const random = seeded(hash(String(roomId)));
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** The tune of a room's race: the `seq`-th race the room made (0 for its first). */
function sharedTune(roomId, seq) {
  if (!roomId) return null;
  const order = roomOrder(roomId);
  const n = Number.isFinite(Number(seq)) && Number(seq) >= 0 ? Math.floor(Number(seq)) : 0;
  return order[n % order.length];
}

module.exports = { TUNES, sharedTune, roomOrder };
