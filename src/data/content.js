// All copy for the site lives here so pages stay about layout and motion.

export const HERO_STATS = [
  { n: 30, suffix: ' days', label: 'From empty hall to handover at V.O.C. Port' },
  { n: 22, suffix: ' seats', label: 'Each with its own retractable mic and display' },
  { n: 18, suffix: '', label: 'Services across AV, buildings and software' },
];

export const MARQUEE = [
  'Smart Boardrooms', 'AV over IP', 'Digital Twins', 'BIM & 3D Visualisation', 'IoT Automation',
  'Network Infrastructure', 'ERP Platforms', 'Mobile Apps', 'Cloud & DevOps', 'Energy Analytics',
];

// icon keys map to <ServiceIcon name=…/>
export const PRACTICES = [
  {
    key: 'av',
    no: '01',
    title: 'Smart Spaces & AV',
    lede: 'Boardrooms, conference halls and auditoriums that work the same for a room full of people and for a hybrid call.',
    visual: 'av',
    services: [
      { name: 'Audio-Visual Integration', icon: 'screen', idea: 'One source on every screen in the hall, switched from a single tap.', ask: 'AV integration & control' },
      { name: 'Smart Boardrooms & Conference Halls', icon: 'table', idea: 'Motorised mics and displays that rise from the table and vanish after.', ask: 'Smart boardroom / conference hall' },
      { name: 'AV Control & Automation', icon: 'tablet', idea: '“Start meeting” on an iPad: lights dim, screens wake, camera frames the chair.', ask: 'AV integration & control' },
      { name: 'Video Conferencing & Hybrid Rooms', icon: 'camera', idea: 'A PTZ camera that follows whoever is speaking, so remote guests feel present.', ask: 'Smart boardroom / conference hall' },
      { name: 'DSP Tuning & Acoustics', icon: 'wave', idea: 'Every voice clear at the back row, with no echo and no feedback.', ask: 'AV integration & control' },
      { name: 'AV over IP Distribution', icon: 'nodes', idea: 'Add a screen anywhere a network cable reaches, without new matrix hardware.', ask: 'AV integration & control' },
    ],
  },
  {
    key: 'twin',
    no: '02',
    title: 'Digital Twins & Smart Buildings',
    lede: 'A live 3D model of your building, connected to its sensors, so you can see, measure and manage everything in one place.',
    visual: 'twin',
    services: [
      { name: 'Smart Building Digital Twin', icon: 'cube', idea: 'Click a floor in 3D and see who is in it, what it costs and what needs fixing.', ask: 'Digital twin / 3D building visualisation' },
      { name: '3D Visualisation & BIM', icon: 'layers', idea: 'Walk your client through the building before the foundation is poured.', ask: 'Digital twin / 3D building visualisation' },
      { name: 'IoT Monitoring & Automation', icon: 'sensor', idea: 'AC that switches off when a room empties, and tells you it did.', ask: 'IoT, energy & building automation' },
      { name: 'Energy & Space Analytics', icon: 'chart', idea: 'See which floors burn power at 2 a.m. and which rooms are never booked.', ask: 'IoT, energy & building automation' },
      { name: 'Asset & Maintenance Management', icon: 'wrench', idea: 'Scan a QR on any pump or projector and get its full service history.', ask: 'Digital twin / 3D building visualisation' },
      { name: 'Construction Progress in 3D', icon: 'crane', idea: 'Each slab turns green in the model the day it is poured on site.', ask: 'Digital twin / 3D building visualisation' },
    ],
  },
  {
    key: 'soft',
    no: '03',
    title: 'Software & Product Engineering',
    lede: 'Web platforms, mobile apps and ERP systems built around how your team actually works, and designed to be a pleasure to use.',
    visual: 'soft',
    services: [
      { name: 'Custom Software', icon: 'code', idea: 'Replace the spreadsheet your whole office depends on with a real system.', ask: 'Software, web or mobile app' },
      { name: 'Websites', icon: 'globe', idea: 'A fast, beautiful site that turns visitors into enquiries, like this one.', ask: 'Software, web or mobile app' },
      { name: 'Mobile Apps', icon: 'phone', idea: 'An app your field crew actually opens, that works on a weak signal.', ask: 'Software, web or mobile app' },
      { name: 'ERP & Business Management', icon: 'grid', idea: 'Attendance, wages, stock and reports from one source of truth.', ask: 'ERP & business management' },
      { name: 'UI/UX Design', icon: 'pen', idea: 'Screens so obvious that nobody needs training to use them.', ask: 'Branding & UI/UX design' },
      { name: 'Logo & Brand Identity', icon: 'spark', idea: 'A mark, palette and type system that look right everywhere.', ask: 'Branding & UI/UX design' },
    ],
  },
  {
    key: 'infra',
    no: '04',
    title: 'Infrastructure, Cloud & Consulting',
    lede: 'The networks, servers and cloud platforms underneath everything, and the engineering advice to plan them properly.',
    visual: 'infra',
    services: [
      { name: 'Network Infrastructure', icon: 'router', idea: 'A managed, VLAN-segmented network where AV, CCTV and office traffic never collide.', ask: 'Network, IT infrastructure & cloud' },
      { name: 'IT Infrastructure & Integration', icon: 'server', idea: 'Racks, servers and systems that talk to each other, labelled and documented.', ask: 'Network, IT infrastructure & cloud' },
      { name: 'Cloud & DevOps', icon: 'cloud', idea: 'Ship updates every day with zero downtime and automatic backups.', ask: 'Network, IT infrastructure & cloud' },
      { name: 'Technical Consulting', icon: 'compass', idea: 'An honest second opinion on a vendor quote before you sign it.', ask: 'Something else' },
      { name: 'Structured Cabling & Wi-Fi', icon: 'wifi', idea: 'Wi-Fi that reaches the far corner of the warehouse, not just the office.', ask: 'Network, IT infrastructure & cloud' },
      { name: 'Annual Maintenance & Support', icon: 'shield', idea: 'One number to call, and someone who already knows your setup.', ask: 'Something else' },
    ],
  },
];

export const CONTACT_SERVICES = [
  'Smart boardroom / conference hall',
  'AV integration & control',
  'Digital twin / 3D building visualisation',
  'IoT, energy & building automation',
  'Software, web or mobile app',
  'ERP & business management',
  'Network, IT infrastructure & cloud',
  'Branding & UI/UX design',
  'Something else',
];

export const WORK = [
  {
    to: '/work/voc-port-conference-hall',
    tags: ['AV Integration', 'Smart Boardroom', 'Network'],
    title: 'Conference Hall, V.O. Chidambaranar Port Authority',
    text: 'A hybrid-ready hall in Thoothukudi where every seat has its own motorised microphone and display, both folding into the table when the meeting ends.',
    facts: [['22', 'seats'], ['3 × 75″', 'wall displays'], ['1 month', 'delivery']],
    image: '/images/project/hall-main-screen.webp',
    cta: 'Read the case study',
  },
  {
    to: '/work/geo-attendance-erp',
    tags: ['Mobile App', 'ERP', 'GPS'],
    title: 'GPS Attendance & Workforce ERP',
    text: 'Site crews mark attendance from their phones with a verified GPS location. Managers see every site live, and wages, advances and reports follow from the same data.',
    facts: [['Live', 'location tracking'], ['Web + App', 'one platform'], ['PDF / Excel', 'reports']],
    desktop: '/images/screens/erp/desktop-dashboard-800.webp',
    phone: '/images/screens/erp/mobile-dashboard-800.webp',
    cta: 'See the platform',
  },
  {
    to: '/work/buildpilot-ai-stock',
    tags: ['AI', 'Construction', 'Inventory'],
    title: 'BuildPilot: AI Stock & Work Progress',
    text: 'Plans construction work, tracks stock on every site and tells the team what to buy and when. An AI assistant answers with exact figures from the database. 3D progress views are next.',
    facts: [['AI', 'assistant'], ['MRP', 'buying plan'], ['3D', 'progress (next)']],
    desktop: '/images/screens/buildpilot/desktop-home-dashboard-800.webp',
    phone: '/images/screens/buildpilot/mobile-home-800.webp',
    cta: 'See the platform',
  },
];

export const PROCESS = [
  ['Survey', 'We measure the space, the network and how people will use it, before we suggest any equipment.'],
  ['Design', 'Layout plans, signal-flow diagrams and a clear bill of materials, with no vague line items.'],
  ['Build', 'Supply, cabling, installation and programming by our own team, tested as each part goes in.'],
  ['Tune', 'Gain structure, DSP processing, echo cancellation and live call tests until it sounds right.'],
  ['Hand over', 'Saved presets, documentation and hands-on staff training, then support when you need it.'],
];

export const WHY = [
  ['One team, end to end', 'Hardware, network and software under one roof, so you have one number to call.'],
  ['Built to grow', 'Network-based AV and open software mean you can add screens, rooms or users later without starting again.'],
  ['Documented properly', 'Every project ships with drawings, signal flows, settings and an equipment list your next engineer can follow.'],
  ['Simple to run', 'One touch panel, not a rack of remotes. If staff need a manual to start a meeting, we have not finished.'],
  ['Ready for 3D', 'We think in digital twins: your rooms and sites can become live 3D models you can monitor and manage.'],
  ['Premium finish', 'Cable-free tables, hidden equipment and clean interfaces. The technology should disappear into the room.'],
];

export const LEADERS = [
  {
    crest: 'Founder',
    role: 'Chief Executive Officer',
    name: 'Gnana Subashini R',
    photo: '/images/team/ceo-royal.webp',
    buddy: 'candy', // her 3D character, also on her portfolio
    buddySeat: [0.79, 0.595], // where it sits on the photo (her shoulder), as fractions of the picture
    quote: 'A room should feel effortless to the people in it. All the engineering is there so that nobody has to think about it.',
    bio: 'Subashini founded Candrix to put rooms, buildings and the software that runs them under one accountable team. She sets the company’s direction, leads every client relationship and owns delivery from the first site visit to handover. On the V.O.C. Port conference hall she was on site through installation, programming and the final live call tests. Her grounding in software and data lets her speak to the boardroom and the engineers in the same meeting.',
    email: 'subashini@candrix.org',
    phone: '+91 80565 76125',
    tel: '+918056576125',
    github: 'https://github.com/Gnana-Subashini',
    portfolio: 'https://subashini.candrix.org/',
  },
  {
    crest: 'Co-Founder',
    role: 'Co-Founder & Chief Operating Officer',
    name: 'Mariraj M',
    photo: '/images/team/director-royal.webp',
    buddy: 'mari', // his 3D character, also on his portfolio
    buddySeat: [0.76, 0.6], // where it sits on the photo (his shoulder), as fractions of the picture
    quote: 'We build the network, the room and the software ourselves, so every part fits together.',
    bio: 'Mariraj runs operations and engineering across AV, networking and software, and leads the product team behind the GPS attendance ERP and the BuildPilot construction platform. He works across full-stack development (React, Node.js, PostgreSQL) and cloud and DevOps (AWS, Docker, Kubernetes, Terraform).',
    email: 'mariraj@candrix.org',
    phone: '+91 63810 73542',
    tel: '+916381073542',
    github: 'https://github.com/Mariraj-DevOps',
    portfolio: 'https://mariraj.candrix.org/',
  },
];
