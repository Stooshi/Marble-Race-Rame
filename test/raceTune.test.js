'use strict';

// A shared race's tune (Moses, 5 Dec 2026: in a friend room every phone played a different race tune): the server
// picks one per room race and sends it with the race's stream header, so every screen plays the same one.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { TUNES, sharedTune, roomOrder } = require('../src/game/raceTune');
const raceService = require('../src/game/raceService');

test('the server and the apps use the same 12 tunes, every one a file the website serves', () => {
  assert.equal(TUNES.length, 12);
  for (const t of TUNES) assert.ok(fs.existsSync(path.join(__dirname, '..', 'client/public/audio', `${t}.m4a`)), t);
  const engine = fs.readFileSync(path.join(__dirname, '..', 'client/src/sound/engine.js'), 'utf8');
  assert.ok(engine.includes('export const RACE_TRACKS = [...raceTunes.tunes];'));
});

test('a room runs through all 12 tunes before any comes again, never the same one twice in a row', () => {
  for (const room of ['3f2a9c1e-0000-4000-8000-000000000001', 'b7d1e2f3-1111-4222-8333-444455556666', 'quick-room']) {
    const run = Array.from({ length: 36 }, (_, k) => sharedTune(room, k));
    for (let k = 1; k < run.length; k += 1) assert.notEqual(run[k], run[k - 1], `${room} race ${k}`);
    for (let r = 0; r < 3; r += 1) assert.equal(new Set(run.slice(r * 12, r * 12 + 12)).size, 12);
    assert.deepEqual(roomOrder(room), roomOrder(room)); // (the same after a restart)
  }
  // Rooms start on different tunes (12 rooms, more than a few first tunes).
  const firsts = new Set(Array.from({ length: 40 }, (_, k) => sharedTune(`room-${k}`, 0)));
  assert.ok(firsts.size >= 6, `${firsts.size} different first tunes`);
  assert.equal(sharedTune(null, 0), null);
  assert.equal(sharedTune('r', 'x'), sharedTune('r', 0));
});

test("a room race's header carries its tune for every screen; a solo race's carries none (each device's own shuffle)", () => {
  const race = { id: 'r', track_id: 't', track_slug: 's', track_name: 'T', length_m: '100', lane_count: 4, waypoints: [], obstacles: [] };
  const rows = [{ id: 'e1', lane: 0, is_bot: true, user_id: null, username: null, marble_id: 'm1', marble_name: 'Topaz' }];
  assert.equal(raceService.describeForClients(race, rows).tune, undefined);
  const roomRace = { ...race, room_id: 'room-a', room_seq: 4 };
  assert.equal(raceService.describeForClients(roomRace, rows).tune, sharedTune('room-a', 4));
  // (The race's place in its room comes from the database with the race itself.)
  const service = fs.readFileSync(path.join(__dirname, '..', 'src/game/raceService.js'), 'utf8');
  assert.ok(service.includes('(SELECT count(*)::int FROM races p WHERE p.room_id = r.room_id AND (p.created_at, p.id) < (r.created_at, r.id)) END AS room_seq'));
});
