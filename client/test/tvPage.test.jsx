// Big-screen mode (/tv/CODE, Moses 3 Dec 2026): a friend room's races on a TV. The page's own rules; the live
// two-browser run is report/tvTwoBrowsers.mjs, the socket side test/tvScreens.test.js (the server's tests).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { podiumOf } from '../src/site/tv/TvPage';
import { TV_HELP_WEB, tvLink } from '../src/site/tv/ShowOnTv';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

describe('Big-screen mode', () => {
  it('the podium: the first three home, by official time', () => {
    const meta = { entries: ['a', 'b', 'c', 'd'].map((name, index) => ({ index, name })) };
    const top = podiumOf(meta, { 0: 47100, 1: 45200, 3: 45900, 2: 46000 });
    expect(top.map((p) => [p.entry.name, p.ms, p.place])).toEqual([['b', 45200, 1], ['d', 45900, 2], ['c', 46000, 3]]);
    expect(podiumOf(meta, {})).toEqual([]);
  });

  it('the room\'s "Show on TV": the /tv/CODE link on the website\'s address, a QR code and the help', () => {
    expect(tvLink('K7QF2M')).toMatch(/^https:\/\/marblespins\.com\/tv\/K7QF2M$/);
    expect(TV_HELP_WEB).toBe("Open this on your TV's browser, or cast it with AirPlay or Chromecast from your browser.");
    const room = src('src/site/pages/RoomPage.jsx');
    expect(room).toContain('{open && !quick && <ShowOnTv code={code} />}');
  });

  it('a page of its own: no header, footer or menus; hidden from search engines', () => {
    const app = src('src/App.jsx');
    expect(app).toMatch(/if \(pathname\.startsWith\('\/tv\/'\)\) \{\s*return \(\s*<ErrorBoundary/);
    expect(app.indexOf("pathname.startsWith('/tv/')")).toBeLessThan(app.indexOf('<SiteHeader />'));
    expect(src('src/site/tv/TvPage.jsx')).toContain('noindex: true');
    expect(src('public/robots.txt')).toContain('Disallow: /tv/');
    const vercel = JSON.parse(src('vercel.json'));
    expect(vercel.rewrites.every((r) => r.source.includes('|tv)'))).toBe(true);
    expect(vercel.headers.find((h) => h.source === '/tv/(.*)').headers).toEqual([{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]);
  });

  it('the race on the TV: the broadcast view, nothing to press', () => {
    const page = src('src/site/tv/TvPage.jsx');
    expect(page).toContain('<LiveRaceViewer3D');
    expect(page).toContain('broadcast');
    const viewer = src('src/components/LiveRaceViewer3D.jsx');
    expect(viewer).toContain('{!broadcast && <SkipToResults');
    expect(viewer).toContain("hidden={broadcast || phase !== 'race'}");
  });
});
