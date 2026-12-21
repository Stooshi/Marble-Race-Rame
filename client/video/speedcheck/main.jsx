// Speed check (not committed): race 1 played by the game's own replay player (RaceReplayViewer, useReplay at speed 1).
import { createRoot } from 'react-dom/client';
import '../../src/styles.css';
import RaceReplayViewer from '../../src/components/RaceReplayViewer';
const q = new URLSearchParams(location.search);
const track = await (await fetch(`../../dev/.tracks/${q.get('track')}.json`)).json();
const race = await (await fetch(`../../dev/.tracks/${q.get('race')}.json`)).json();
const data = { track, entries: race.entries, frames: race.frames, results: race.results, tickMs: race.tickMs, durationMs: race.durationMs, start: race.start };
window.__data = { winnerMs: race.results[0].finishTimeMs };
createRoot(document.getElementById('root')).render(<RaceReplayViewer data={data} />);
