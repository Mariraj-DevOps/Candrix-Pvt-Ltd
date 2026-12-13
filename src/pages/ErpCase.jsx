import { usePageMeta } from '../lib/seo.js';
import ProductCase from './ProductCase.jsx';

const E = '/images/screens/erp/';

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
  phones: [
    [`${E}mobile-worker-geofence-checkin-800.webp`, 'Worker portal inside the worksite geofence with a Check In With GPS button'],
    [`${E}mobile-gps-attendance-800.webp`, 'GPS attendance queue on mobile with spot check button'],
    [`${E}mobile-dashboard-800.webp`, 'Admin analytics on mobile'],
  ],
  shots: [
    [`${E}desktop-gps-attendance-800.webp`, 'GPS attendance queue', 'GPS attendance queue: distance from site, accuracy, check-in times and one-tap approval.'],
    [`${E}desktop-executive-analytics-800.webp`, 'Executive analytics with turnout chart', 'Turnout this week against last, and a day-by-day breakdown.'],
    [`${E}desktop-daily-attendance-800.webp`, 'Daily attendance', 'Daily attendance with GPS check-ins and team muster rolls.'],
    [`${E}desktop-weekly-payment-report-800.webp`, 'Weekly payment report', 'Weekly payment report with deductions, advances and exports.'],
    [`${E}desktop-monthly-reports-800.webp`, 'Monthly reports', 'Monthly reports: cost KPIs, team and contractor totals, and labour-category usage.', true],
  ],
  techEyebrow: 'Technology',
  techTitle: ['Fast, light and works', 'on any phone.'],
  tech: 'A React web app that installs on phones through an Expo wrapper, backed by an Express API with a local database and optional cloud backup.',
  stack: ['React 19', 'Vite', 'Tailwind CSS', 'Leaflet maps', 'Express', 'SQLite', 'PostgreSQL sync', 'JWT auth', 'OTP login', 'jsPDF & Excel', 'Expo (Android / iOS)'],
  next: ['/work/buildpilot-ai-stock', 'BuildPilot'],
};

export default function ErpCase() {
  usePageMeta({
    path: '/work/geo-attendance-erp',
    title: 'GPS Geofence Attendance ERP for Construction & Solar Crews | Candrix',
    description: 'A workforce ERP built by Candrix: site crews check in from their phones inside a GPS geofence, supervisors see every site live, and the same data runs weekly wages, advances and reports.',
  });
  return <ProductCase d={ERP} />;
}
