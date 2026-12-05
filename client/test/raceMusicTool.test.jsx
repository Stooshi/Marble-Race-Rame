// The back office's Race music tool (Moses, 4 Dec 2026): every tune the races pick from, from the game's own list,
// each with a player, so the music can be checked by ear.
import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import '../src/admin/Crm'; // (first, as in the back office: Crm and CrmTools import each other)
import { ToolsPage, TOOLS } from '../src/admin/CrmTools';
import { RACE_TRACKS } from '../src/sound/engine';

describe('Race music (back office, Tools)', () => {
  it('lists RACE MUSIC 3 to 14, each with a player on its file', () => {
    expect(TOOLS.find((t) => t.key === 'music')).toEqual({ key: 'music', title: 'Race music', need: 'reports:read' });
    const html = renderToString(<MemoryRouter><ToolsPage tab="music" can={() => true} /></MemoryRouter>);
    for (let n = 3; n <= 14; n += 1) expect(html).toContain(`<b>RACE MUSIC ${n}</b>`);
    expect([...html.matchAll(/<audio[^>]*src="([^"]+)"/g)].map((m) => m[1])).toEqual(RACE_TRACKS.map((t) => `/audio/${t}.m4a`));
  });

  it('every tune in the shuffle has both files in public/audio', () => {
    for (const t of RACE_TRACKS) for (const ext of ['webm', 'm4a']) expect(existsSync(new URL(`../public/audio/${t}.${ext}`, import.meta.url)), `${t}.${ext}`).toBe(true);
    // (The list lives in shared/raceTunes.json since 5 Dec 2026: the server picks shared races' tunes from it too.)
    expect(readFileSync(new URL('../src/sound/engine.js', import.meta.url), 'utf8')).toContain('export const RACE_TRACKS = [...raceTunes.tunes];');
    expect(JSON.parse(readFileSync(new URL('../src/shared/raceTunes.json', import.meta.url), 'utf8')).tunes).toEqual(['tune-3', 'tune-4', 'tune-5', 'tune-6', 'tune-7', 'tune-8', 'tune-9', 'tune-10', 'tune-11', 'tune-12', 'tune-13', 'tune-14']);
  });
});
