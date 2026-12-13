import { usePageMeta } from '../lib/seo.js';
import ProductCase from './ProductCase.jsx';

const B = '/images/screens/buildpilot/';

const BP = {
  name: 'BuildPilot',
  crumb: 'AI · Construction · Inventory',
  lines: ['Never buy too early.', <>Never run <em>short.</em></>],
  lead: 'BuildPilot plans construction work, tracks stock on every site, and tells the team exactly what to buy and when. An AI assistant on every screen answers with real figures from the database.',
  heroDesktop: `${B}desktop-home-dashboard.webp`,
  heroPhone: `${B}mobile-home-800.webp`,
  facts: [
    ['Type', 'Web platform, phone-ready'], ['For', 'Builders & EPC contractors'], ['Engine', 'MRP buying plan'],
    ['AI', 'Assistant on every screen'], ['Site', 'Works offline'], ['Next', '3D building progress'],
  ],
  problemEyebrow: 'What it does',
  problemTitle: ['Five places in the menu.', 'Everything a site team needs.'],
  problem: 'Home, Projects, Materials, Buying and Site update, the same on a computer and a phone. Each company sees its own name, logo and colour.',
  features: [
    ['grid', 'Plan the work', 'Project workspaces with schedules, milestones, daily site updates, teams, work orders, BOQ and expenses.'],
    ['layers', 'Stock on every site', 'Stock in every store and site, with a full in/out history. Stock can never go below zero.'],
    ['chart', 'Buy at the right time', 'An MRP engine works out what to buy and by when, from task dates, stock, orders on the way, supplier lead times and minimum stock.'],
    ['shield', 'Three-step buying', 'What to buy, then requests a manager approves, then orders and deliveries received, plus a supplier list.'],
    ['spark', 'AI assistant', 'One-tap answers straight from the database, chat with function calling, voice input, and drafts from BOQs and invoices for an engineer to approve.'],
    ['cloud', 'Works offline', 'Daily site reports with photos are saved on the phone and sent when the connection comes back.'],
  ],
  screensTitle: ['Clear enough for site,', 'detailed enough for the office.'],
  phones: [
    [`${B}mobile-home-800.webp`, 'BuildPilot home on mobile'],
    [`${B}mobile-ai-assistant-800.webp`, 'AI assistant on mobile'],
    [`${B}mobile-buying-what-to-buy-800.webp`, 'What to buy on mobile'],
  ],
  shots: [
    [`${B}desktop-projects-800.webp`, 'Projects overview', 'Every project with status, progress, budget and finish date.'],
    [`${B}desktop-project-work-plan-800.webp`, 'Project work plan timeline', 'The work plan: a schedule timeline for each project.'],
    [`${B}desktop-materials-stock-800.webp`, 'Materials stock table', 'Stock now: in store, set aside, free, on the way and value.'],
    [`${B}desktop-buying-what-to-buy-800.webp`, 'What to buy list', 'What to buy: have, coming and need, with an order-by date.'],
    [`${B}desktop-ai-assistant-800.webp`, 'AI assistant answering what to buy', 'The AI assistant answers with cards and action buttons, and every number comes from the database.', true],
  ],
  techEyebrow: 'Roadmap',
  techTitle: ['Next: watch the building', 'rise in 3D.'],
  tech: 'We are connecting BuildPilot’s work plan to a 3D model of the building. Each floor and element will change colour as tasks are completed, so owners can see progress, delays and material use on the model itself: the first step towards a full digital twin.',
  stack: ['React 19', 'TypeScript', 'Express', 'PostgreSQL + Drizzle', 'Firebase Auth', 'Gemini AI', 'TanStack Query', 'Three.js (3D, planned)'],
  next: ['/work/voc-port-conference-hall', 'V.O.C. Port Conference Hall'],
};

export default function BuildPilotCase() {
  usePageMeta({
    path: '/work/buildpilot-ai-stock',
    title: 'BuildPilot: Construction Planning, Site Stock & AI Buying Plan | Candrix',
    description: 'BuildPilot by Candrix plans construction work, tracks stock on every site and tells the team what to buy and when, with an AI assistant on every screen. Works offline on the phone.',
  });
  return <ProductCase d={BP} />;
}
