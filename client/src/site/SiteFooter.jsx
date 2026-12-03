import { Link } from 'react-router-dom';
import { openCookieSettings } from './consent/consent';
import { isNativeApp } from '../app/native';
import { CONTACT_PATH, OPERATED_BY } from './company';
import SocialLinks from './SocialLinks';
import StoreBadges from './StoreBadges';


export default function SiteFooter() {
  const app = isNativeApp();
  return (
    <footer className="ms-footer">
      <div className="ms-footer__inner">
        <span className="ms-logo" style={{ fontSize: 26 }}>marblespins</span>
        <nav aria-label="Footer" className="ms-footer__nav">
          <Link to="/help">Help Centre</Link><Link to="/shop">Shop</Link><Link to="/legal#use">Terms</Link><Link to="/legal#privacy">Privacy</Link><Link to="/cookies">Cookies</Link><Link to="/tracks">Tracks</Link><Link to="/marbles">Marbles</Link><Link to={CONTACT_PATH}>Contact us</Link>
          {/* (The apps: Settings, with "Delete my account", one tap from every page, for guests too. App Store 5.1.1(v), Google Play account deletion.) */}
          {app && <Link to="/settings">Settings</Link>}
          {!app && <button type="button" className="ms-footer__link" onClick={openCookieSettings}>Cookie settings</button>}
        </nav>
        <SocialLinks />
        <p className="ms-footer__company">{OPERATED_BY} · <Link to={CONTACT_PATH}>Contact us</Link> · <Link to="/legal#contact">Legal</Link></p>
        {/* (Which build this is: the apps and the website alike; vite.config.js BUILD_STAMP.) */}
        <p className="ms-footer__build">Build {import.meta.env.VITE_BUILD_STAMP || 'dev'}{app ? ' · app' : ''}</p>
        {/* (The official store badges: the website only, never inside the apps; StoreBadges.jsx.) */}
        <StoreBadges height={40} className="ms-footer__stores" />
      </div>
    </footer>
  );
}
