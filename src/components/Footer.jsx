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
              24B, T.R. Naidu Street,
              <br />
              Thoothukudi 628002, Tamil Nadu
            </p>
          </div>
          <div>
            <h5>Practices</h5>
            <ul>
              <li><Link to="/#services">Smart Spaces &amp; AV</Link></li>
              <li><Link to="/#services">Digital Twins</Link></li>
              <li><Link to="/#services">Software &amp; Apps</Link></li>
              <li><Link to="/#services">Infrastructure &amp; Cloud</Link></li>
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
              <li><a href="mailto:subashinioffcl@gmail.com">subashinioffcl@gmail.com</a></li>
              <li><a href="mailto:marirajoffcl@gmail.com">marirajoffcl@gmail.com</a></li>
              <li><a href="tel:+918056576125">+91 80565 76125</a></li>
              <li><a href="tel:+916381073542">+91 63810 73542</a></li>
              <li><a href="/company-profile.html">Company profile</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-giant">
          <div className="footer-couple">
            <span className="footer-heart" aria-hidden="true">♥</span>
            <BuddyStage cast={COUPLE} mode="couple" label="Mari and Candy, the founders' 3D characters, holding hands" />
          </div>
          {/* SVG text stretched to the exact width, so the whole word always fits (no clipped X) */}
          <svg viewBox="0 0 1000 170" aria-hidden="true">
            <defs>
              <linearGradient id="fgGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#cba97c" stopOpacity="0.6" />
                <stop offset="1" stopColor="#cba97c" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <text x="500" y="150" textAnchor="middle" textLength="990" lengthAdjust="spacingAndGlyphs" fontSize="190" fill="url(#fgGrad)">
              CANDRIX
            </text>
          </svg>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Candrix. All rights reserved.</span>
          <span>Engineering Smarter Spaces <small className="build-tag" title="Site version">· v{__BUILD__}</small></span>
        </div>
      </div>
    </footer>
  );
}
