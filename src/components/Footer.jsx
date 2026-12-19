import { LEADERS } from '../data/content.js';
import { SERVICE_PAGES } from '../data/services.js';
import { Link } from 'react-router-dom';
import BuddyStage from '../three/buddy/BuddyStage.jsx';

// the two founders, side by side and holding hands, standing on the big CANDRIX
const COUPLE = [
  { who: 'mari', x: -0.27, yaw: 0.18 },
  { who: 'candy', x: 0.27, yaw: -0.18 },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <img className="footer-logo" src="/brand/candrix-logo-full.svg" alt="Candrix — Engineering Smarter Spaces" />
            <p>Smart spaces, connected buildings and the software that runs them.</p>
            <p className="footer-addr">
              Thoothukudi, Tamil Nadu
            </p>
            <p className="footer-udyam">MSME registered (Udyam)<br /><span>UDYAM-TN-26-0108363</span></p>
            <ul className="footer-founders">
              {LEADERS.map((l) => (
                <li key={l.name}><a href={l.portfolio} target="_blank" rel="noopener">{l.name}</a>, {l.role}</li>
              ))}
            </ul>
          </div>
          <div>
            <h5>Practices</h5>
            <ul>
              {SERVICE_PAGES.map((s) => <li key={s.key}><Link to={s.path}>{s.nav}</Link></li>)}
            </ul>
          </div>
          <div>
            <h5>Work</h5>
            <ul>
              <li><Link to="/work/voc-port-conference-hall">V.O.C. Port Conference Hall</Link></li>
              <li><Link to="/work/geo-attendance-erp">GPS Attendance ERP</Link></li>
              <li><Link to="/work/buildpilot-ai-stock">BuildPilot</Link></li>
            </ul>
          </div>
          <div>
            <h5>Contact</h5>
            <ul>
              <li><a href="mailto:build@candrix.org">build@candrix.org</a></li>
              <li><a href="tel:+918056576125">+91 80565 76125</a></li>
              <li><a href="tel:+916381073542">+91 63810 73542</a></li>
              <li><a href="/company-profile.html">Company profile</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-giant">
          <div className="footer-couple">
            <BuddyStage cast={COUPLE} mode="couple" label="Mari and Suba, the founders' 3D characters, holding hands" />
          </div>
          {/* the word exactly as drawn in the logo, full width, fading out towards the bottom */}
          <img className="footer-word" src="/brand/candrix-wordmark-gold.svg" alt="" aria-hidden="true" />
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Candrix. All rights reserved.</span>
          <span>Engineering Smarter Spaces <small className="build-tag" title="Site version">· v{__BUILD__}</small></span>
        </div>
      </div>
    </footer>
  );
}
