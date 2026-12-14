import { E, ERP_PHONES, ERP_SHOTS } from '../data/images.js';
import { usePageMeta } from '../lib/seo.js';
import { CASE_META } from '../data/pages.js';
import ProductCase from './ProductCase.jsx';

const ERP = {
  name: 'GPS Attendance ERP',
  crumb: 'Mobile App · ERP · GPS',
  lines: ['Attendance you can', <><em>trust,</em> wages that</>, 'add up.'],
  lead: 'A workforce ERP for construction and solar site crews. Workers check in from their phones inside a GPS geofence, supervisors see every site live, and the same data runs weekly wages, advances and reports.',
  heroDesktop: `${E}desktop-dashboard.webp`,
  heroPhone: `${E}mobile-dashboard-800.webp`,
  facts: [
    ['Type', 'Web platform + mobile app'], ['Users', 'Admins, supervisors, workers'], ['Location', 'Geofenced GPS check-in'],
    ['Payroll', 'Weekly, with advances'], ['Exports', 'PDF & Excel'], ['Built by', 'Candrix product team'],
  ],
  problemEyebrow: 'The problem',
  problemTitle: ['Paper muster rolls and phone', 'calls do not scale across sites.'],
  problem: 'Contractors running many crews across many sites had no reliable way to know who was actually on site, and every week’s wages meant hours of manual tallying. We replaced the whole chain, from the worker’s phone to the final payment report.',
  features: [
    ['sensor', 'Geofenced check-in', 'Workers check in and out with GPS. Distance and accuracy are checked, and anything outside the site radius is flagged.'],
    ['compass', 'Random spot checks', 'Supervisors can ask a worker for a fresh GPS fix at any time. No answer within 30 minutes and it is flagged.'],
    ['grid', 'Muster rolls & approvals', 'Daily team rolls with per-category rates, overtime and extra charges, approved through a queue with a full audit trail.'],
    ['chart', 'Weekly wages', 'Saturday-to-Friday payment reports with deductions and advances, team merges, and one-click PDF or Excel export.'],
    ['spark', 'Executive analytics', 'Turnout trends against last week, wage totals and outstanding payments, at a glance for the management team.'],
    ['shield', 'Roles & branches', 'Master admin, branch admins with limited permissions, supervisors and workers. Workers sign in with a mobile OTP.'],
  ],
  screensTitle: ['On the desk and', 'in the pocket.'],
  phones: ERP_PHONES,
  shots: ERP_SHOTS,
  techEyebrow: 'Technology',
  techTitle: ['Fast, light and works', 'on any phone.'],
  tech: 'A React web app that installs on phones through an Expo wrapper, backed by an Express API with a local database and optional cloud backup.',
  stack: ['React 19', 'Vite', 'Tailwind CSS', 'Leaflet maps', 'Express', 'SQLite', 'PostgreSQL sync', 'JWT auth', 'OTP login', 'jsPDF & Excel', 'Expo (Android / iOS)'],
  next: ['/work/buildpilot-ai-stock', 'BuildPilot'],
};

export default function ErpCase() {
  usePageMeta({ path: '/work/geo-attendance-erp', ...CASE_META['/work/geo-attendance-erp'] });
  return <ProductCase d={ERP} />;
}
