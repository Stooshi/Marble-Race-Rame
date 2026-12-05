import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useRaceStream } from '../../hooks/useRaceStream';
import LiveRaceViewer3D from '../../components/LiveRaceViewer3D';
import MarbleBall from '../../components/MarbleBall';
import { prepare as prepareSound, raceEnd, soundReport, unlock } from '../../sound/engine';
import { entryLabel } from '../../shared/playerName';
import { applyMeta } from '../pageMeta';
import { SITE_URL } from '../canonical';
import { formatTime } from '../../utils/format';
import './tv.css';

// Big-screen mode (Moses, 3 Dec 2026; claude/leagues-plan.md "Big-screen mode"): /tv/CODE shows a friend room's live
// races full screen on a TV, laptop or tablet, in a browser, with no login and nothing to press. Between races, the
// waiting room (the players and their marbles, the next track, the start timer); during a race, the broadcast view
// (the leader camera with the TV moments, the live position tower, the finish), in step with the phones (the same race
// stream and clock); then the podium, and the next race by itself. A screen never joins a race: the 20 marbles stay
// as they are. The server lets at most TV_SCREENS_PER_ROOM screens watch a room (socket tv:watch). Looks only.

const FPS_PARAM = typeof window !== 'undefined' && /[?&]fps=1\b/.test(window.location?.search ?? '');

/**
 * The server's clock less this screen's (ms), from a room fetch sent at `sentAt` and answered at `gotAt` (Date.now()),
 * the server's time taken as the middle of the round trip; `best` keeps the sample from the quickest round trip (the
 * most accurate). A TV's own clock can be seconds off; this is only for showing the delay (?fps=1) and the countdown.
 */
export function clockSample(best, serverNow, sentAt, gotAt) {
  const server = new Date(serverNow).getTime();
  if (!Number.isFinite(server) || !(gotAt >= sentAt)) return best;
  const rtt = gotAt - sentAt;
  if (best && best.rtt <= rtt) return best;
  return { skew: Math.round(server - (sentAt + rtt / 2)), rtt };
}

const PODIUM_AFTER_MS = 9000; // (the game's own finish show and ceremony first, then the podium…)
const PODIUM_MS = 12000; // (…held this long, then the room's next race)

export default function TvPage() {
  const { code: raw } = useParams();
  const code = String(raw ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const { socket } = useAuth();
  const [view, setView] = useState(null);
  const [error, setError] = useState(null);
  const [full, setFull] = useState(null);
  const [clockBest, setClockBest] = useState(null);
  const skew = clockBest?.skew ?? 0;
  const [shown, setShown] = useState(null); // the race on screen (its id), from its countdown to the podium's end

  useEffect(() => {
    applyMeta({ title: `Room ${code} on TV · Marble Spins`, description: 'A Marble Spins friend room on the big screen.', noindex: true });
    document.documentElement.classList.add('is-tv');
    return () => document.documentElement.classList.remove('is-tv');
  }, [code]);

  const load = useCallback(async () => {
    try {
      const sentAt = Date.now();
      const v = await api.room(code);
      const gotAt = Date.now();
      if (v?.race?.serverNow) setClockBest((b) => clockSample(b, v.race.serverNow, sentAt, gotAt));
      setView(v);
      setError(null);
    } catch (e) {
      setError(e);
    }
  }, [code]);
  useEffect(() => { load(); }, [load]);

  // Live: watching the room as a big screen (counted against the room's limit), and a slow poll in case the
  // connection drops.
  useEffect(() => {
    if (!socket) return undefined;
    const watch = () => socket.emit('tv:watch', { code }, (r) => {
      if (r?.ok) setFull(null);
      else if (r?.error === 'full') setFull(r.limit ?? true);
    });
    const onUpdate = (p) => { if (p?.code === code) load(); };
    watch();
    socket.on('connect', watch);
    socket.on('room:updated', onUpdate);
    const poll = setInterval(load, 10000);
    return () => {
      socket.emit('tv:unwatch', {});
      socket.off('connect', watch);
      socket.off('room:updated', onUpdate);
      clearInterval(poll);
    };
  }, [socket, code, load]);

  // The race goes on screen from its countdown and stays there through the podium, even after the room has moved on to
  // its next race.
  const race = view?.race;
  useEffect(() => {
    if (race && (race.status === 'countdown' || race.status === 'running') && shown !== race.id) setShown(race.id);
  }, [race?.id, race?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const sound = useSoundStart();

  if (full) return <TvMessage title="This room has enough screens" text={`At most ${typeof full === 'number' ? full : 'a few'} screens can watch one room. Close one of the others, then reload this page.`} />;
  if (error) {
    return <TvMessage title={error.status === 404 ? 'No room with that code' : 'Can\'t reach the room'} text={error.status === 404 ? `Check the code: ${code}.` : 'Trying again…'} retry={error.status === 404 ? null : load} />;
  }
  if (!view) return <TvMessage title="Marble Spins" text="Finding the room…" />;
  if (view.room.status !== 'open' && !shown) return <TvMessage title="This room has closed" text="Make a new room on your phone, then open its TV link." />;

  return (
    <div className="tv">
      {shown
        ? <TvRace key={shown} raceId={shown} skew={skew} onDone={() => setShown(null)} />
        : <WaitingRoom view={view} code={code} skew={skew} />}
      {!sound && <div className="tv__sound">Press any key or click for sound</div>}
    </div>
  );
}

/** Whether the sound has started; the first key press, click or tap starts it (browsers need one). */
function useSoundStart() {
  const [started, setStarted] = useState(() => Boolean(soundReport().started));
  useEffect(() => {
    if (started) return undefined;
    const go = () => { unlock(); setStarted(Boolean(soundReport().started)); };
    window.addEventListener('keydown', go);
    window.addEventListener('pointerdown', go);
    const t = setInterval(() => setStarted(Boolean(soundReport().started)), 1000);
    return () => { window.removeEventListener('keydown', go); window.removeEventListener('pointerdown', go); clearInterval(t); };
  }, [started]);
  return started;
}

function TvMessage({ title, text, retry = null }) {
  useEffect(() => {
    if (!retry) return undefined;
    const t = setInterval(retry, 5000);
    return () => clearInterval(t);
  }, [retry]);
  return (
    <div className="tv tv--message">
      <Logo />
      <h1 className="tv__title">{title}</h1>
      <p className="tv__text">{text}</p>
    </div>
  );
}

function Logo() {
  return <div className="tv__logo" aria-label="Marble Spins">marblesp<span className="tv__logo-i">ı<span className="tv__logo-dot" /></span>ns</div>;
}

/** Between races: the room, its players and their marbles, the next track, and how to join. */
function WaitingRoom({ view, code, skew }) {
  const link = `${SITE_URL}/r/${code}`;
  const [qr, setQr] = useState(null);
  useEffect(() => {
    let stop = false;
    QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: '#0B1020', light: '#FFFFFF' } }).then((u) => !stop && setQr(u)).catch(() => {});
    return () => { stop = true; };
  }, [link]);
  const race = view.race;
  const players = view.players ?? [];
  const startsAt = race?.startsAt ? new Date(race.startsAt).getTime() - skew : null;
  const left = useCountdown(startsAt);
  const track = race?.track;
  return (
    <div className="tv-wait">
      <header className="tv-wait__top">
        <Logo />
        <div className="tv-wait__room">Room <strong>{code}</strong></div>
      </header>
      <section className="tv-wait__main">
        <div className="tv-wait__track">
          {track?.slug && <img className="tv-wait__pic" src={`/tracks/${track.slug}@2x.webp`} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
          <div className="tv-wait__next">
            <span className="tv__eyebrow">Next race</span>
            <h1 className="tv__title">{track?.name ?? 'A surprise track'}</h1>
            <p className="tv-wait__when">{left !== null ? <>Starts in <strong>{left}</strong></> : 'Waiting for the host to start'}</p>
          </div>
        </div>
        <div className="tv-wait__players">
          <span className="tv__eyebrow">{players.length} {players.length === 1 ? 'player' : 'players'}{players.length < view.room.size ? ` · ${view.room.size - players.length} computer marbles join at the start` : ''}</span>
          <ul className="tv-wait__list">
            {players.map((p) => (
              <li key={p.userId} className="tv-wait__player">
                <MarbleBall marble={p.marble} size={64} />
                <span className="tv-wait__name">{p.name}</span>
                {p.host && <span className="tv-wait__host">Host</span>}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <footer className="tv-wait__join">
        {qr && <img className="tv-wait__qr" src={qr} alt="" />}
        <div>
          <span className="tv__eyebrow">Join the race on your phone</span>
          <div className="tv-wait__link">{link.replace(/^https?:\/\//, '')}</div>
        </div>
      </footer>
    </div>
  );
}

function useCountdown(at) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!at) return undefined;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [at]);
  if (!at) return null;
  const s = Math.max(0, Math.ceil((at - now) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** One race on the big screen: the broadcast view in step with the phones, then the podium, then onDone. */
function TvRace({ raceId, skew = 0, onDone }) {
  // (Live: in step with the phones, never held back; Moses, 5 Dec 2026, a TV far behind the phones.)
  const stream = useRaceStream(raceId, { live: true, skew });
  const [details, setDetails] = useState(null);
  useEffect(() => { prepareSound(raceId); return () => raceEnd(raceId); }, [raceId]);
  useEffect(() => {
    let stop = false;
    api.race(raceId).then((d) => api.track(d.race.track_id).then((t) => !stop && setDetails({ ...d, track: t?.track })).catch(() => !stop && setDetails(d))).catch(() => {});
    return () => { stop = true; };
  }, [raceId]);
  // The decided entry list (computer marbles, lanes) once the countdown starts.
  useEffect(() => {
    if (stream.status !== 'countdown') return;
    api.race(raceId).then((d) => setDetails((x) => ({ ...(x ?? {}), ...d }))).catch(() => {});
  }, [stream.status, raceId]);

  const finished = stream.status === 'finished';
  const [podium, setPodium] = useState(false);
  useEffect(() => {
    if (!finished) return undefined;
    const a = setTimeout(() => setPodium(true), PODIUM_AFTER_MS);
    const b = setTimeout(onDone, PODIUM_AFTER_MS + PODIUM_MS);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps
  // A race that was cancelled, or already over when the screen opened: straight back to the room.
  useEffect(() => {
    if (stream.status === 'cancelled') onDone();
  }, [stream.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const known = details?.track;
  const preload = known?.physics ? {
    id: known.id, slug: known.slug, name: known.name, length_m: Number(known.length_m), lane_count: known.lane_count,
    waypoints: known.waypoints, obstacles: known.obstacles, physics: known.physics,
  } : null;
  const meta = stream.meta;
  const top = useMemo(() => podiumOf(meta, stream.finishes), [meta, stream.finishes]);

  return (
    <div className="tv-race">
      {meta ? (
        <LiveRaceViewer3D
          key={raceId}
          broadcast
          raceId={raceId}
          meta={meta}
          track={preload}
          holdBack={stream.holdBack}
          lagNow={stream.lagNow}
          takeStreamed={stream.takeStreamed}
          sample={stream.sample}
          frame={stream.frame}
          startsAt={stream.startsAt}
          countdownMs={meta?.countdownMs ?? details?.race?.countdown_ms ?? 5000}
          finishes={stream.finishes}
          complete={finished}
          clock={stream.clock}
        />
      ) : (
        <TvMessage title="Marble Spins" text="The race is starting…" />
      )}
      {podium && top.length > 0 && <Podium top={top} />}
      {FPS_PARAM && meta && <LiveDelay info={stream.liveInfo} />}
    </div>
  );
}

/**
 * ?fps=1: how far this screen is behind the race (by the server's clock, beyond the playback buffer every screen
 * keeps): about 0.0–0.2 s when in step with the phones. And how late its frames come in (a busy screen).
 */
function LiveDelay({ info }) {
  const [v, setV] = useState(null);
  useEffect(() => {
    const t = setInterval(() => setV(info()), 500);
    return () => clearInterval(t);
  }, [info]);
  if (!v) return null;
  const s = (ms) => (ms === null ? '–' : `${(ms / 1000).toFixed(1)} s`);
  const inStep = v.behind !== null && Math.abs(v.behind) <= 500;
  return (
    <div className={`tv-delay${inStep ? ' is-ok' : ' is-late'}`} data-testid="tv-delay">
      Behind the race: {s(v.behind)}{v.held > 0 ? ` (held ${s(v.held)})` : ''} · frames late {v.late === null ? '–' : `${v.late} ms`}
    </div>
  );
}

/** The top three: the finish times by entry index (the stream merges the official results into them). */
export function podiumOf(meta, finishes) {
  if (!meta?.entries || !finishes) return [];
  const byIndex = new Map(meta.entries.map((e) => [e.index, e]));
  return Object.entries(finishes).map(([i, ms]) => ({ entry: byIndex.get(Number(i)), ms }))
    .filter((x) => x.entry && Number.isFinite(x.ms)).sort((a, b) => a.ms - b.ms).slice(0, 3).map((x, k) => ({ ...x, place: k + 1 }));
}

function Podium({ top }) {
  const first = top[0]?.ms ?? 0;
  const col = (x) => x && (
    <div className={`tv-podium__col tv-podium__col--${x.place}`} key={x.place}>
      <MarbleBall marble={x.entry.marble} size={x.place === 1 ? 168 : 128} />
      <div className="tv-podium__name">{entryLabel(x.entry)}</div>
      <div className="tv-podium__time">{x.place === 1 ? formatTime(x.ms) : `+${((x.ms - first) / 1000).toFixed(3)} s`}</div>
      <div className="tv-podium__step"><span>{x.place}</span></div>
    </div>
  );
  return (
    <div className="tv-podium" role="dialog" aria-label="The podium">
      <span className="tv__eyebrow">Results</span>
      <h1 className="tv__title">The podium</h1>
      <div className="tv-podium__row">{col(top[1])}{col(top[0])}{col(top[2])}</div>
    </div>
  );
}
