import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The TV check, marblespins.com/tv/check (Moses, 5 Dec 2026): one plain file a TV's own browser opens, so it must stay
// readable by old TV browsers (2016–2021 Samsung and LG sets run Chrome 38–79 engines): no build step, and only
// old-style JavaScript, so it reports what a TV can't do instead of showing a blank page.

const root = new URL('..', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const html = read('public/tv/check.html');
const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
// The code without its strings and comments: the newer syntax the check *tries* sits inside strings, on purpose.
const code = script
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g, "''")
  .replace(/\/\/[^\n]*/g, '')
  .replace(/\/(?:[^/\\\n]|\\.)+\/[gimsuy]*/g, '/x/');

describe('the TV check page', () => {
  it('is one file, served at /tv/check, not for search engines, loading nothing from other sites', () => {
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).not.toMatch(/<script[^>]+src=|<link[^>]+stylesheet/);
    expect(JSON.parse(read('vercel.json')).cleanUrls).toBe(true); // (public/tv/check.html → /tv/check)
  });

  it('uses only old-style JavaScript (var, function, XMLHttpRequest), so old TV browsers can read it', () => {
    expect(() => new Function(script)).not.toThrow();
    for (const [what, re] of [
      ['=>', /=>/], ['template strings', /`/], ['let', /\blet\b/], ['const', /\bconst\b/], ['class', /\bclass\b/],
      ['?.', /\?\./], ['??', /\?\?/], ['async/await', /\b(async|await)\b/], ['spread', /\.\.\./], ['fetch', /\bfetch\(/],
      ['for…of', /\bfor\s*\([^;)]*\bof\b/],
    ]) expect(code, what).not.toMatch(re);
  });

  it('asks the live server for a race to play, and turns on the race page\'s frame counter', () => {
    const api = JSON.parse(read('app-api.json')).api;
    expect(script).toContain(`var API = '${api}';`);
    expect(script).toContain("API + '/api/races/showcase'");
    expect(readFileSync(new URL('../src/routes/races.js', root), 'utf8')).toContain("router.get('/showcase'");
    const meterKey = /const KEY = '([^']+)'/.exec(read('src/components/FrameMeter.jsx'))[1];
    expect(script).toContain(`localStorage.setItem('${meterKey}', '1')`);
    expect(script).toContain("'/race/' + encodeURIComponent(realId) + '?fps=1'");
  });

  it('plays sound files that exist', () => {
    for (const m of script.matchAll(/new Audio\('([^']+)'\)/g)) expect(() => readFileSync(new URL(`public${m[1]}`, root))).not.toThrow();
  });
});
