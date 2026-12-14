// One page per practice: the copy here is written for people (and search engines) looking for that
// kind of work in Thoothukudi and across Tamil Nadu. Kept free of JSX so the build script can read it too.
import { PRACTICES } from './content.js';

const practice = (key) => PRACTICES.find((p) => p.key === key);

export const SERVICE_PAGES = [
  {
    key: 'av',
    slug: 'smart-boardrooms-av',
    nav: 'Smart Boardrooms & AV',
    seoTitle: 'Smart Boardroom & Conference Hall AV, Tamil Nadu | Candrix',
    description:
      'Candrix designs, installs and supports smart boardrooms, conference halls and auditoriums in Thoothukudi and across Tamil Nadu: AV integration, video conferencing, motorised mics and displays, DSP tuning and AV over IP.',
    lines: ['Smart boardrooms', '& conference halls.'],
    lead: 'We design, install and support boardrooms, conference halls and auditoriums in Thoothukudi, Tirunelveli, Madurai and across Tamil Nadu: rooms that work the same for everyone at the table and everyone on the call.',
    image: '/images/project/hall-front.webp',
    facts: [
      ['Based in', 'Thoothukudi'], ['Serving', 'Tamil Nadu & India'], ['Rooms', 'Boardrooms, halls, auditoriums'],
      ['Platforms', 'Zoom, Teams, Meet'], ['Scope', 'Design to handover'], ['Flagship', 'V.O.C. Port hall'],
    ],
    introTitle: ['Rooms that just work,', 'from the first meeting.'],
    intro:
      'A good meeting room should feel effortless. We plan the layout, the sound, the screens, the cameras and the network together, install and programme everything ourselves, and hand over a room that anyone can start with one tap.',
    details: {
      'Audio-Visual Integration': 'Displays, projectors, video walls, switching and control designed as one system, so any source reaches any screen in the room.',
      'Smart Boardrooms & Conference Halls': 'Retractable microphones and displays at every seat, cable-free tables and a clean finish, from small boardrooms to 50-seat halls.',
      'AV Control & Automation': 'One touch panel or iPad that starts the meeting: lights, screens, camera presets, volume and recording in a single tap.',
      'Video Conferencing & Hybrid Rooms': 'PTZ cameras that follow the speaker, ceiling or table microphones and certified kits for Zoom, Microsoft Teams and Google Meet.',
      'DSP Tuning & Acoustics': 'Gain structure, echo cancellation and room tuning so every voice is clear at the back row and on the far end of the call.',
      'AV over IP Distribution': 'Video and audio carried over a managed network, so adding a screen later is a cable run, not a new matrix switcher.',
    },
    related: ['/work/voc-port-conference-hall'],
    faq: [
      ['Do you set up conference halls and boardrooms outside Thoothukudi?', 'Yes. We are based in Thoothukudi and work across Tamil Nadu, including Tirunelveli, Madurai and Chennai, and take on projects elsewhere in India.'],
      ['How long does a conference hall AV installation take?', 'It depends on the room. Our 22-seat hall for V.O.C. Port Authority went from an empty room to handover in one month, including cabling, installation, programming, tuning and training.'],
      ['Will the room work with Zoom, Microsoft Teams and Google Meet?', 'Yes. We design hybrid rooms around the platforms you use, with cameras, microphones and speakers that work with Zoom, Teams and Meet, and test live calls before handover.'],
      ['Can you upgrade our existing meeting room instead of starting again?', 'Often, yes. We survey what you already have, keep what still works and replace or add only what is needed, such as a better camera, microphones or a control panel.'],
      ['Do you provide support after installation?', 'Yes. Every room is handed over with documentation and staff training, and we offer annual maintenance and on-call support.'],
    ],
  },
  {
    key: 'twin',
    slug: 'digital-twins-smart-buildings',
    nav: 'Digital Twins & Smart Buildings',
    seoTitle: 'Digital Twins, BIM & Smart Buildings, Tamil Nadu | Candrix',
    description:
      'Candrix builds digital twins of buildings and sites in Tamil Nadu: live 3D models connected to IoT sensors, BIM and 3D visualisation, energy and space analytics, asset maintenance and construction progress in 3D.',
    lines: ['Digital twins', '& smart buildings.'],
    lead: 'A live 3D model of your building or site, connected to its sensors and systems, so you can see, measure and manage everything in one place. For offices, campuses, factories and construction projects across Tamil Nadu.',
    image: '/images/project/layout-plan.webp',
    shade: true, // light drawing: darken it so the headline reads
    facts: [
      ['Based in', 'Thoothukudi'], ['Serving', 'Tamil Nadu & India'], ['For', 'Buildings, campuses, sites'],
      ['Built on', '3D, BIM & IoT'], ['Shows', 'Energy, space, assets'], ['Scope', 'Model to dashboard'],
    ],
    introTitle: ['See your building,', 'not just its drawings.'],
    intro:
      'A digital twin turns drawings and data into something you can explore: click a floor to see who is in it, what it costs to run and what needs fixing. We model the space, connect it to sensors and systems, and give you a dashboard your team will actually use.',
    details: {
      'Smart Building Digital Twin': 'An interactive 3D model of your building linked to live data, from occupancy and temperature to equipment status.',
      '3D Visualisation & BIM': 'Accurate 3D models and walkthroughs from your drawings, for approvals, client presentations and coordination before work starts.',
      'IoT Monitoring & Automation': 'Sensors and controllers for lighting, air-conditioning, energy and security, with rules that act automatically.',
      'Energy & Space Analytics': 'See where power is wasted and which rooms are never used, with reports that turn into real savings.',
      'Asset & Maintenance Management': 'Every pump, panel and projector on the model with its documents and service history, reachable from a QR code.',
      'Construction Progress in 3D': 'Track work on site against the plan in 3D, so owners and contractors see the same picture every day.',
    },
    related: ['/work/buildpilot-ai-stock', '/work/voc-port-conference-hall'],
    faq: [
      ['What is a digital twin of a building?', 'It is a live 3D model of a building or site connected to real data from sensors, meters and systems, so you can see how the building is used, what it costs to run and what needs maintenance, all in one place.'],
      ['Do we need BIM models to start?', 'No. We can start from your architectural drawings or a site survey and build the 3D model, then connect it to the data you already have.'],
      ['Can a digital twin help reduce electricity costs?', 'Yes. By showing which floors, rooms and equipment use power and when, it highlights waste, and automation rules can switch things off when spaces are empty.'],
      ['Can you show construction progress in 3D?', 'Yes. Work completed on site can be marked on the 3D model, so owners, contractors and engineers follow progress against the plan without site visits.'],
    ],
  },
  {
    key: 'soft',
    slug: 'software-erp-mobile-apps',
    nav: 'Software, ERP & Apps',
    seoTitle: 'Software, ERP & Mobile App Development, Thoothukudi | Candrix',
    description:
      'Candrix builds custom software, ERP systems, mobile apps and websites for businesses in Thoothukudi and across Tamil Nadu, plus UI/UX design and brand identity. GPS attendance ERP and construction platforms already in use.',
    lines: ['Software, ERP', '& mobile apps.'],
    lead: 'Web platforms, mobile apps, ERP systems and websites, built in Thoothukudi around how your team actually works, and designed so nobody needs training to use them.',
    image: '/images/screens/erp/desktop-dashboard.webp',
    shade: true, // light screenshot: darken it so the headline reads
    facts: [
      ['Based in', 'Thoothukudi'], ['Serving', 'Tamil Nadu & India'], ['Builds', 'Web, mobile, ERP'],
      ['Stack', 'React, Node, PostgreSQL'], ['Also', 'UI/UX & branding'], ['In use', 'ERP & BuildPilot'],
    ],
    introTitle: ['Software built around', 'how you actually work.'],
    intro:
      'We start with how your team works today, the spreadsheets, the phone calls and the paperwork, and build the system that replaces them. Clean screens on a computer and a phone, reports in PDF and Excel, and data you can trust.',
    details: {
      'Custom Software': 'Web applications built for your process, replacing spreadsheets and manual work with one reliable system.',
      'Websites': 'Fast, modern company websites that look premium, load quickly on phones and turn visitors into enquiries.',
      'Mobile Apps': 'Android and iOS apps for staff in the field and for your customers, designed to work on a weak signal.',
      'ERP & Business Management': 'Attendance, payroll, stock, purchasing and reports in one platform, like our GPS attendance ERP for site crews.',
      'UI/UX Design': 'Clear, attractive screens and user journeys, designed and tested before a line of code is written.',
      'Logo & Brand Identity': 'Logos, colour palettes and type systems that look right on a website, a visiting card and a site board.',
    },
    related: ['/work/geo-attendance-erp', '/work/buildpilot-ai-stock'],
    faq: [
      ['Do you build custom ERP software for small and medium businesses?', 'Yes. We build ERP systems around your actual process, for example attendance with GPS check-in, wages, stock, purchasing and reports, and they work on both computers and phones.'],
      ['Can you build both the mobile app and the web dashboard?', 'Yes. Our platforms usually have a mobile app for people on site and a web dashboard for managers, sharing the same data.'],
      ['Do you design and build business websites?', 'Yes. We design and develop fast, modern websites, set up the domain, email and search engine basics, and can maintain them for you.'],
      ['What technologies do you use?', 'Mainly React and React Native, Node.js, PostgreSQL and Python, deployed on modern cloud platforms such as AWS and Vercel.'],
      ['Who owns the software after it is built?', 'You do. We hand over the source code, documentation and access, and can continue to support and improve it if you wish.'],
    ],
  },
  {
    key: 'infra',
    slug: 'network-it-cloud',
    nav: 'Network, IT & Cloud',
    seoTitle: 'Network, Wi-Fi, IT & Cloud Services, Thoothukudi | Candrix',
    description:
      'Candrix plans and installs network infrastructure, structured cabling, Wi-Fi, servers and cloud platforms for offices, factories and sites in Thoothukudi and across Tamil Nadu, with technical consulting and annual maintenance.',
    lines: ['Network, IT', '& cloud.'],
    lead: 'The networks, cabling, Wi-Fi, servers and cloud platforms underneath everything, planned properly, installed neatly and documented, for offices, factories, campuses and sites across Tamil Nadu.',
    image: '/images/project/rack-programming-1.webp',
    facts: [
      ['Based in', 'Thoothukudi'], ['Serving', 'Tamil Nadu & India'], ['For', 'Offices, plants, sites'],
      ['Covers', 'LAN, Wi-Fi, servers'], ['Cloud', 'AWS, Docker, Kubernetes'], ['Support', 'Annual maintenance'],
    ],
    introTitle: ['The network everything', 'else depends on.'],
    intro:
      'AV systems, CCTV, access control, office computers and cloud software all ride on the same network. We design it with proper segmentation and room to grow, install and label every cable, and stay on call when you need us.',
    details: {
      'Network Infrastructure': 'Managed switches, routers and firewalls with VLANs, so AV, CCTV and office traffic never get in each other’s way.',
      'IT Infrastructure & Integration': 'Racks, servers, storage and systems installed, connected and documented, ready for the next engineer to follow.',
      'Cloud & DevOps': 'Cloud hosting on AWS and similar platforms, with Docker, Kubernetes, automatic backups and zero-downtime updates.',
      'Technical Consulting': 'Independent advice on technology plans and vendor quotes before you commit, from a team that also builds.',
      'Structured Cabling & Wi-Fi': 'Neat, tested and labelled cabling, and Wi-Fi planned to cover every floor, warehouse and campus corner.',
      'Annual Maintenance & Support': 'One number to call and a team that already knows your setup, with planned maintenance and quick fixes.',
    },
    related: ['/work/voc-port-conference-hall'],
    faq: [
      ['Do you install office networks and Wi-Fi in Thoothukudi?', 'Yes. We design and install structured cabling, managed switches, firewalls and Wi-Fi for offices, factories, campuses and sites in Thoothukudi and across Tamil Nadu.'],
      ['Can you help move our software to the cloud?', 'Yes. We plan and set up cloud hosting on platforms such as AWS, with containers, automatic backups and monitoring, and can manage it for you afterwards.'],
      ['Do you offer annual maintenance contracts (AMC)?', 'Yes. We offer annual maintenance and support for networks, AV systems and IT infrastructure, with planned visits and on-call help.'],
      ['Can you review a quotation we received from another vendor?', 'Yes. Our technical consulting gives you an independent second opinion on equipment, design and pricing before you sign.'],
    ],
  },
].map((s) => ({ ...s, path: `/services/${s.slug}`, practice: practice(s.key) }));

export const servicePage = (key) => SERVICE_PAGES.find((s) => s.key === key);

/** Questions people ask before they contact us (home page FAQ). */
export const GENERAL_FAQ = [
  ['What does Candrix do?', 'Candrix is an engineering and technology company from Thoothukudi, Tamil Nadu. We design and build smart boardrooms and conference halls, AV and network systems, digital twins of buildings, and custom software, ERP systems, mobile apps and websites.'],
  ['Where is Candrix based, and which areas do you serve?', 'We are based in Thoothukudi (Tuticorin), Tamil Nadu, and work across Tamil Nadu, including Tirunelveli, Madurai and Chennai, and on projects elsewhere in India.'],
  ['Who founded Candrix?', 'Candrix was founded by Gnana Subashini R (Founder & CEO) and Mariraj M (Co-Founder & COO).'],
  ['Can one company handle the AV, the network and the software?', 'Yes, that is the point of Candrix. The same team designs the room, installs the AV, builds the network and writes the software, so you have one accountable partner and one number to call.'],
  ['How do we start a project with Candrix?', 'Send us a message through the contact form or email build@candrix.org. We usually reply within one working day and start with a site survey or a short call to understand what you need.'],
];
