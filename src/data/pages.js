// Titles and descriptions for pages that are not generated from data (home and case studies).
// Read by the pages at run time and by scripts/prerender.mjs at build time.
export const SITE_URL = 'https://www.candrix.org';

export const HOME_META = {
  path: '/',
  title: 'Candrix | Smart Boardrooms, AV, Digital Twins & Software',
  description:
    'Candrix, Thoothukudi: smart boardrooms and conference halls, AV and video conferencing, digital twins of buildings, networks and cloud, and custom software, ERP and mobile apps across Tamil Nadu.',
};

export const CASE_META = {
  '/work/voc-port-conference-hall': {
    title: 'V.O.C. Port Conference Hall, Thoothukudi | Candrix',
    description: 'How Candrix designed, installed and commissioned a hybrid-ready 22-seat conference hall for V.O. Chidambaranar Port Authority, Thoothukudi: motorised microphones and displays at every seat, AV-over-IP and conferencing.',
    image: '/images/project/hall-main-screen.webp',
  },
  '/work/geo-attendance-erp': {
    title: 'GPS Attendance ERP for Construction Crews | Candrix',
    description: 'A workforce ERP built by Candrix: site crews check in from their phones inside a GPS geofence, supervisors see every site live, and the same data runs weekly wages, advances and reports.',
    image: '/images/screens/erp/desktop-dashboard.webp',
  },
  '/work/buildpilot-ai-stock': {
    title: 'BuildPilot: Construction Stock & AI Buying Plan | Candrix',
    description: 'BuildPilot by Candrix plans construction work, tracks stock on every site and tells the team what to buy and when, with an AI assistant on every screen. Works offline on the phone.',
    image: '/images/screens/buildpilot/desktop-home-dashboard.webp',
  },
};
