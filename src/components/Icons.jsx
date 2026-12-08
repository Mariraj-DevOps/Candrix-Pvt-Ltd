// Line icons for the service tiles (24×24, stroke = currentColor).
const P = {
  screen: <><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M8 20h8M12 16v4" /></>,
  table: <><ellipse cx="12" cy="12" rx="9" ry="4.5" /><path d="M5 9.5V7M19 9.5V7M12 7.5V5M8 8V6M16 8V6" /></>,
  tablet: <><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="17.5" r=".8" /><path d="M9 7h6M9 10h6M9 13h3" /></>,
  camera: <><rect x="3" y="7" width="12" height="10" rx="2" /><path d="M15 10.5l6-3.5v10l-6-3.5" /></>,
  wave: <path d="M2 12h2M6 8v8M10 5v14M14 8v8M18 10v4M22 12h-2" />,
  nodes: <><circle cx="5" cy="12" r="2" /><circle cx="19" cy="5" r="2" /><circle cx="19" cy="19" r="2" /><circle cx="12" cy="12" r="2" /><path d="M7 12h3M13.5 10.5L17.5 6.5M13.5 13.5l4 4" /></>,
  cube: <><path d="M12 2l9 5v10l-9 5-9-5V7z" /><path d="M12 12l9-5M12 12v10M12 12L3 7" /></>,
  layers: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5M3 17.5l9 5 9-5" opacity=".6" /></>,
  sensor: <><circle cx="12" cy="12" r="2.5" /><path d="M7.8 7.8a6 6 0 000 8.4M16.2 7.8a6 6 0 010 8.4M5 5a10 10 0 000 14M19 5a10 10 0 010 14" /></>,
  chart: <><path d="M3 20h18" /><path d="M6 16v-4M10 16V8M14 16v-6M18 16V5" /></>,
  wrench: <path d="M14.5 5.5a4 4 0 00-5.3 5.3L3 17v4h4l6.2-6.2a4 4 0 005.3-5.3l-2.6 2.6-2.9-.4-.4-2.9z" />,
  crane: <><path d="M5 21V4h14M5 4l4 4M9 4v4M19 4v6" /><rect x="16.5" y="10" width="5" height="4" /><path d="M2 21h8" /></>,
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="M11 18.5h2" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  pen: <><path d="M4 20l4-1L19 8l-3-3L5 16z" /><path d="M14 7l3 3" /></>,
  spark: <path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" />,
  router: <><rect x="3" y="13" width="18" height="7" rx="1.5" /><path d="M7 16.5h.01M11 16.5h.01M8 9a6 6 0 018 0M5.5 6.5a10 10 0 0113 0" /></>,
  server: <><rect x="4" y="3" width="16" height="6" rx="1" /><rect x="4" y="11" width="16" height="6" rx="1" /><path d="M8 6h.01M8 14h.01M12 20v1M8 21h8" /></>,
  cloud: <path d="M7 18h10a4 4 0 00.6-8A6 6 0 006.2 9.5 4.3 4.3 0 007 18z" />,
  compass: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>,
  wifi: <path d="M2 8.5a15 15 0 0120 0M5.5 12a10 10 0 0113 0M9 15.5a5 5 0 016 0M12 19h.01" />,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
};

export default function Icon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name]}
    </svg>
  );
}
