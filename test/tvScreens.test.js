'use strict';

// Big-screen mode (/tv/CODE, Moses 3 Dec 2026): the socket side. A TV screen watches a friend room (tv:watch):
// it hears the room's news, can watch its races, never takes a place in a race, and at most
// TV_SCREENS_PER_ROOM screens watch one room. Against a real database (ROOMS_TEST_DATABASE_URL), like rooms.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');

const DB = process.env.ROOMS_TEST_DATABASE_URL;
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.DATABASE_URL = DB || process.env.DATABASE_URL || 'postgres://localhost:1/unused';
process.env.TV_SCREENS_PER_ROOM = '2';

test('a TV screen watches a friend room: news, the limit, never a racer', { skip: !DB }, async () => {
  const http = require('node:http');
  const { io: connect } = require('socket.io-client');
  const { createApp } = require('../src/app');
  const { createSocketServer, tvScreens } = require('../src/sockets');
  const db = require('../src/db');
  const server = http.createServer(createApp());
  const io = createSocketServer(server);
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}/api`;
  const call = async (path, { method = 'GET', body, token } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  const sockets = [];
  const screen = async () => {
    const s = connect(`http://127.0.0.1:${port}`, { transports: ['websocket'], forceNew: true }); // (no login)
    sockets.push(s);
    await new Promise((r, j) => { s.once('connect', r); s.once('connect_error', j); });
    return s;
  };
  const ask = (s, event, payload) => new Promise((r) => s.emit(event, payload, r));
  const entries = async (raceId) => Number((await db.query('SELECT count(*) FROM race_entries WHERE race_id = $1', [raceId])).rows[0].count);

  try {
    // A room with 20 players: full.
    const guests = [];
    for (let i = 0; i < 20; i += 1) guests.push((await call('/auth/guest', { method: 'POST' })).body.token);
    const made = (await call('/rooms', { method: 'POST', body: {}, token: guests[0] })).body;
    const { code } = made.room;
    for (const g of guests.slice(1, 19)) assert.equal((await call(`/rooms/${code}/join`, { method: 'POST', token: g })).status, 200);
    const raceId = made.race.id;
    assert.equal(await entries(raceId), 19);

    // Not a code, or no such room.
    const tv1 = await screen();
    assert.deepEqual(await ask(tv1, 'tv:watch', { code: 'nope' }), { ok: false, error: 'Not a room code' });
    assert.equal((await ask(tv1, 'tv:watch', { code: 'ABCDEF' })).ok, false);

    // Two screens watch (any case, as typed); the third is turned away; the room's news reaches the screens.
    const w1 = await ask(tv1, 'tv:watch', { code: code.toLowerCase() });
    assert.deepEqual(w1, { ok: true, screens: 1, status: 'open' });
    assert.equal((await ask(tv1, 'tv:watch', { code })).screens, 1, 'the same screen again is not counted twice');
    const tv2 = await screen();
    assert.equal((await ask(tv2, 'tv:watch', { code })).screens, 2);
    const tv3 = await screen();
    assert.deepEqual(await ask(tv3, 'tv:watch', { code }), { ok: false, error: 'full', limit: 2 });

    const news = new Promise((r) => tv1.once('room:updated', r));
    assert.equal((await call(`/rooms/${code}/join`, { method: 'POST', token: guests[19] })).status, 200);
    assert.deepEqual(await news, { code });

    // Watching took no place: the race has the 20 players, the room lists 20, and the screens can watch the race.
    assert.equal(await entries(raceId), 20);
    const view = (await call(`/rooms/${code}`)).body; // (as the TV page loads it: no login)
    assert.equal(view.players.length, 20);
    assert.equal(view.me, null);
    const watched = await ask(tv2, 'race:watch', { raceId });
    assert.equal(watched.ok, true);
    assert.equal(await entries(raceId), 20);
    // A 21st player still can't join.
    const extra = (await call('/auth/guest', { method: 'POST' })).body.token;
    assert.notEqual((await call(`/rooms/${code}/join`, { method: 'POST', token: extra })).status, 200);

    // A screen that goes away frees its place; tv:unwatch does too.
    tv2.disconnect();
    await new Promise((r) => setTimeout(r, 100));
    assert.equal(tvScreens.get(code).size, 1);
    assert.equal((await ask(tv3, 'tv:watch', { code })).ok, true);
    assert.deepEqual(await ask(tv3, 'tv:unwatch'), { ok: true });
    assert.equal(tvScreens.get(code).size, 1);
    tv1.disconnect();
    await new Promise((r) => setTimeout(r, 100));
    assert.equal(tvScreens.has(code), false);
  } finally {
    for (const s of sockets) s.disconnect();
    io.close();
    server.close();
    await db.pool?.end?.();
  }
});
