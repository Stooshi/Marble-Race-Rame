import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { entryLabel } from '../shared/playerName';
import MarbleBall from './MarbleBall';

/**
 * Big-screen mode's side views (/tv/CODE; Moses, 4 Dec 2026): a column of small live views on the right of the big
 * picture, each following the race behind the leaders where something is happening (../three/sideCams.js). The boxes
 * are frames here; the scene draws each view into its box (TrackScene.setSideViews). How many: as many as the screen
 * keeps up with (TrackScene.sideCount: 3 to begin with, a 4th only on a screen with room to spare, down to 1).
 * Looks only.
 */
export default function SideViews({ sceneRef, ready, visible, entries, max = 4, fixed = null }) {
  const [count, setCount] = useState(0);
  const [info, setInfo] = useState([]);
  const boxes = useRef([]);

  // How many views, and what each shows (4 times a second: labels, not pictures).
  useEffect(() => {
    if (!ready || !visible) { setCount(0); return undefined; }
    let last = '';
    const poll = () => {
      const scene = sceneRef.current;
      if (!scene?.sideCount) return;
      setCount(Math.min(max, fixed ?? scene.sideCount()));
      const now = scene.sideInfo?.() ?? [];
      const key = JSON.stringify(now);
      if (key !== last) { last = key; setInfo(now); }
    };
    poll();
    const id = setInterval(poll, 250);
    return () => clearInterval(id);
  }, [ready, visible, max, fixed, sceneRef]);

  // Where each box is, for the scene (CSS pixels from the canvas's top left), whenever the screen changes size.
  useLayoutEffect(() => {
    const scene = sceneRef.current;
    if (!scene?.setSideViews) return undefined;
    if (!count) { scene.setSideViews([]); return undefined; }
    const canvas = scene.renderer?.domElement;
    const measure = () => {
      const c = canvas?.getBoundingClientRect();
      if (!c) return;
      scene.setSideViews(boxes.current.slice(0, count).filter(Boolean).map((el) => {
        const r = el.getBoundingClientRect();
        // (Inside the frame's border: the picture fills the box, the border is drawn over its edge.)
        return { x: Math.round(r.left - c.left), y: Math.round(r.top - c.top), width: Math.round(r.width), height: Math.round(r.height) };
      }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (canvas) observer.observe(canvas);
    for (const el of boxes.current.slice(0, count)) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [count, sceneRef]);
  useEffect(() => () => sceneRef.current?.setSideViews?.([]), [sceneRef]);

  if (!count) return null;
  return (
    <div className="sideviews" aria-label="More of the race">
      {Array.from({ length: count }, (_, k) => {
        const shown = info[k];
        const e = shown ? entries[shown.index] : null;
        return (
          <div key={k} ref={(el) => { boxes.current[k] = el; }} className={`sideviews__box${shown ? '' : ' is-empty'}`}>
            {shown && e && (
              <span className="sideviews__label">
                <MarbleBall marble={e.marble} size={14} />
                <span className="sideviews__name">{entryLabel(e)}</span>
                <span className="sideviews__why">{shown.label}</span>
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
