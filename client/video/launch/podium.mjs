// A race's top three as the video shows them: each house marble dressed as the recorder dresses it (dressEntries over
// the video looks, template.json houseLooksExclude kept out), named by its look (lookName), and its picture as the shop
// paints it (the championship's marbles.mjs way: badge.js lookOf, paint.js rasterize, the game's shine on top).
//   node video/launch/podium.mjs <race name> <out dir>  → <out dir>/podium.json and <out dir>/<look>.png for the three
// Looks only: nothing here touches a race.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(here, '..', '..');
const N = 512;

export async function podium(raceName, out) {
  fs.mkdirSync(out, { recursive: true });
  const race = JSON.parse(fs.readFileSync(path.join(CLIENT, 'dev', '.tracks', `${raceName}.json`), 'utf8'));
  const T = JSON.parse(fs.readFileSync(path.join(CLIENT, 'video', 'template.json'), 'utf8'));
  const server = await createServer({ root: CLIENT, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
  try {
    const marbles = await server.ssrLoadModule('/src/shared/marbles/index.js').catch(() => server.ssrLoadModule('/src/shared/marbles.js'));
    const paint = await server.ssrLoadModule('/src/shared/marbles/paint.js');
    const badge = await server.ssrLoadModule('/src/shared/marbles/badge.js');
    const looks = marbles.HOUSE_LOOKS.filter((slug) => !(T.houseLooksExclude ?? []).some((d) => slug.startsWith(`${d}-`)));
    const entries = marbles.dressEntries(race.entries, raceName, looks);
    const top = race.results.filter((r) => Number.isFinite(r.finishTimeMs)).sort((a, b) => a.finishTimeMs - b.finishTimeMs).slice(0, 3)
      .map((r, k) => { const look = entries[r.index].marble.look; return { place: k + 1, ms: r.finishTimeMs, look, name: marbles.lookName(look) ?? entries[r.index].marble.name }; });
    const gloss = paint.toBytes(paint.rasterize(badge.GLOSS_LAYERS, N, { ss: 2 }));
    for (const { look: slug } of top) {
      const look = badge.lookOf(slug);
      const px = paint.toBytes(paint.rasterize(look.layers, N, { ss: 2 }));
      for (let k = 0; k < px.length; k += 4) {
        const a = gloss[k + 3] / 255;
        if (a <= 0) continue;
        const b = px[k + 3] / 255;
        const oa = a + b * (1 - a);
        for (let i = 0; i < 3; i += 1) px[k + i] = Math.round((gloss[k + i] * a + px[k + i] * b * (1 - a)) / oa);
        px[k + 3] = Math.round(oa * 255);
      }
      for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) {
        const d = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) - (N / 2 - 1.5);
        px[(y * N + x) * 4 + 3] = Math.round(px[(y * N + x) * 4 + 3] * Math.max(0, Math.min(1, 0.5 - d)));
      }
      await sharp(Buffer.from(px), { raw: { width: N, height: N, channels: 4 } }).png().toFile(path.join(out, `${slug}.png`));
    }
    fs.writeFileSync(path.join(out, 'podium.json'), JSON.stringify(top, null, 1));
    return top;
  } finally { await server.close(); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(await podium(process.argv[2], path.resolve(process.argv[3]))));
}
