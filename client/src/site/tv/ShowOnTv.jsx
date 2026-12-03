import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { SITE_URL } from '../canonical';
import { isNativeApp } from '../../app/native';

export const TV_HELP_WEB = "Open this on your TV's browser, or cast it with AirPlay or Chromecast from your browser.";
// (In the apps: the link only. Opening the phone's AirPlay or cast menu from the app needs a native plugin per
// platform, not a cheap change (Moses, 3 Dec 2026: native Chromecast is not part of this job).)
export const TV_HELP_APP = "Open this on your TV's browser, or on a computer you cast or AirPlay to your TV.";

export const tvLink = (code) => `${SITE_URL}/tv/${code}`;

/**
 * A friend room's "Show on TV" (Big-screen mode, Moses 3 Dec 2026): the room's /tv/CODE link, a QR code to open it
 * on a TV or tablet, and short help. The TV page needs no login and only watches.
 */
export default function ShowOnTv({ code }) {
  const [open, setOpen] = useState(false);
  const [qr, setQr] = useState(null);
  const [copied, setCopied] = useState(false);
  const link = tvLink(code);

  useEffect(() => {
    if (!open || qr) return undefined;
    let stop = false;
    QRCode.toDataURL(link, { margin: 1, width: 220, color: { dark: '#0B1020', light: '#FFFFFF' } }).then((u) => !stop && setQr(u)).catch(() => {});
    return () => { stop = true; };
  }, [open, qr, link]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* (the link is on screen to type) */ }
  };

  return (
    <div className="ms-tv-share" style={{ display: 'grid', gap: 10, width: '100%' }}>
      <button type="button" className="ms-btn ms-btn--sm" style={{ justifySelf: 'start' }} aria-expanded={open} aria-controls="tv-share" onClick={() => setOpen((o) => !o)}>
        {open ? 'Hide' : 'Show on TV'}
      </button>
      {open && (
        <div id="tv-share" style={{ display: 'grid', gap: 10, justifyItems: 'start' }}>
          <div className="ms-row" style={{ width: '100%', flexWrap: 'nowrap' }}>
            <div className="ms-field-like" title={link}>{link.replace(/^https?:\/\//, '')}</div>
            <button type="button" className="ms-btn ms-btn--sm" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
          {qr && <img src={qr} alt={`QR code to show room ${code} on a TV`} width={150} height={150} style={{ borderRadius: 12, background: '#fff' }} />}
          <p className="ms-note" style={{ margin: 0 }}>{isNativeApp() ? TV_HELP_APP : TV_HELP_WEB} The TV only watches: it doesn't take a place in the race.</p>
        </div>
      )}
    </div>
  );
}
