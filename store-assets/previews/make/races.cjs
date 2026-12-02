// Runs one friend-room race per track on the local copy (demo accounts only) and prints the race ids.
const API = 'http://localhost:5000';
const post = async (p, body, tok) => { const r = await fetch(API + p, { method: 'POST', headers: { 'content-type': 'application/json', ...(tok ? { authorization: `Bearer ${tok}` } : {}) }, body: JSON.stringify(body ?? {}) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${p}: ${r.status} ${JSON.stringify(j).slice(0, 200)}`); return j; };
const fs = require('fs'); const TF = __dirname + '/tokens.json'; const TOK = fs.existsSync(TF) ? JSON.parse(fs.readFileSync(TF, 'utf8')) : {};
const login = async (name) => { if (TOK[name]) return TOK[name]; const t = await login0(name); TOK[name] = t; fs.writeFileSync(TF, JSON.stringify(TOK)); return t; };
const login0 = async (name) => { try { return (await post('/api/auth/login', { login: name, password: process.env.DEMO_PASSWORD })).token; } catch { return (await post('/api/auth/register', { username: name, email: `${name.toLowerCase()}@example.com`, password: process.env.DEMO_PASSWORD, birth_year: 1990, birth_month: 5 })).token; } };
(async () => {
  const tracks = process.argv.slice(2);
  const all = await (await fetch(`${API}/api/tracks`)).json();
  const list = all.tracks ?? all;
  const out = [];
  let k = Number(process.env.K0 || 0);
  for (const slug of tracks) {
    k += 1;
    const host = await login(`RaceHost${k}`);
    const tid = list.find((t) => t.slug === slug)?.id;
    if (!tid) { console.error('no track', slug); continue; }
    const room = await post('/api/rooms', { track_id: tid }, host);
    for (const n of [`RaceMate${k}a`, `RaceMate${k}b`, `RaceMate${k}c`]) await post(`/api/rooms/${room.room.code}/join`, {}, await login(n)).catch((e) => console.error(e.message));
    const s = await post(`/api/rooms/${room.room.code}/start`, {}, host);
    out.push({ slug, race: s.race.id });
    console.log(slug, s.race.id);
  }
})().catch((e) => { console.error(e); process.exit(1); });
