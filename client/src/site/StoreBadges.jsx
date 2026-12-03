import { isNativeApp } from '../app/native';
import storeLinks from '../shared/storeLinks.json';

// The official App Store and Google Play badges (public/badges/: Apple's and Google's own files, unchanged), on the
// website only: never inside the iPhone and Android apps. Both stand the same height, with each company's clear space
// (a quarter of the badge's height on every side, so half its height between the two). The phone's own store comes
// first (an iPhone: Apple's; an Android phone: Google's); a computer shows Apple's, then Google's. A badge whose link
// isn't set (src/shared/storeLinks.json) isn't shown.
const BADGES = {
  apple: { href: storeLinks.appStore, src: '/badges/app-store.svg', alt: 'Download on the App Store', ratio: 119.66407 / 40 },
  google: { href: storeLinks.googlePlay, src: '/badges/google-play.svg', alt: 'Get it on Google Play', ratio: 238.96 / 70.87 },
};

/** Which store the visitor's phone uses: 'apple', 'google', or null on a computer. */
export function phoneStore(ua = typeof navigator === 'undefined' ? '' : navigator.userAgent, touch = typeof navigator === 'undefined' ? 0 : navigator.maxTouchPoints) {
  if (/android/i.test(ua)) return 'google';
  // (An iPad asks for the desktop site and says "Macintosh"; it still has a touch screen.)
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && touch > 1)) return 'apple';
  return null;
}

/** The badges in the order to show them. */
export function badgeOrder(store = phoneStore()) {
  const order = store === 'google' ? ['google', 'apple'] : ['apple', 'google'];
  return order.filter((k) => /^https:\/\//.test(BADGES[k].href ?? ''));
}

/** The badges, with "Now on iPhone and Android" (`line`) above them; `height` is the badges' height in px. */
export default function StoreBadges({ height = 48, line = true, className = '' }) {
  if (isNativeApp()) return null;
  const keys = badgeOrder();
  if (!keys.length) return null;
  const clear = Math.round(height / 4);
  return (
    <div className={`ms-stores ${className}`.trim()}>
      {line && <span className="ms-stores__line">Now on iPhone and Android</span>}
      <div className="ms-stores__row" style={{ gap: clear * 2, padding: clear, margin: -clear }}>
        {keys.map((k) => (
          <a key={k} href={BADGES[k].href} target="_blank" rel="noopener noreferrer" className="ms-stores__badge">
            <img src={BADGES[k].src} alt={BADGES[k].alt} height={height} width={Math.round(height * BADGES[k].ratio)} style={{ height, width: 'auto' }} />
          </a>
        ))}
      </div>
    </div>
  );
}
