import { motion } from 'motion/react';

/* Each practice card carries a small, living picture of what that practice delivers. */

const spots = [
  { x: 18, y: 64, label: 'Retractable mic + display', d: 0 },
  { x: 52, y: 30, label: '3 × 75″ wall displays', d: 0.6 },
  { x: 80, y: 18, label: 'Auto-tracking PTZ camera', d: 1.2 },
  { x: 64, y: 72, label: '22 seats, one iPad', d: 1.8 },
];

function AvVisual() {
  return (
    <div className="pv pv-av">
      <img src="/images/project/hall-seats-displays-800.webp" alt="Conference hall with retractable displays at every seat" loading="lazy" />
      <div className="pv-shade" />
      {spots.map((s) => (
        <div className="hotspot" key={s.label} style={{ left: `${s.x}%`, top: `${s.y}%`, '--d': `${s.d}s` }}>
          <i />
          <span>{s.label}</span>
        </div>
      ))}
      <div className="pv-panel">
        <b>Start meeting</b>
        <span>Displays up · Mics live · Camera on chair</span>
      </div>
    </div>
  );
}

function TwinVisual() {
  // isometric tower that builds floor by floor, with live data chips
  const floors = [0, 1, 2, 3, 4, 5];
  return (
    <div className="pv pv-twin">
      <svg viewBox="0 0 400 320" className="iso">
        <defs>
          <linearGradient id="twL" x1="0" x2="1"><stop offset="0" stopColor="#dec39c" /><stop offset="1" stopColor="#cba97c" /></linearGradient>
          <linearGradient id="twR" x1="0" x2="1"><stop offset="0" stopColor="#3c4a44" /><stop offset="1" stopColor="#303c37" /></linearGradient>
        </defs>
        <path d="M200 300 L350 225 L200 150 L50 225Z" fill="none" stroke="#cba97c" strokeOpacity=".35" strokeDasharray="4 6" />
        {floors.map((f) => {
          const y = 250 - f * 30;
          return (
            <motion.g
              key={f}
              initial={{ opacity: 0, y: -40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.4 }}
              transition={{ delay: 0.15 * f, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <path d={`M110 ${y} L200 ${y + 45} L200 ${y + 75} L110 ${y + 30}Z`} fill="url(#twL)" />
              <path d={`M200 ${y + 45} L290 ${y} L290 ${y + 30} L200 ${y + 75}Z`} fill="url(#twR)" />
              <path d={`M110 ${y} L200 ${y - 45} L290 ${y} L200 ${y + 45}Z`} fill={f === 5 ? '#eedfc7' : '#f6f1e8'} stroke="#cba97c" strokeOpacity=".5" />
              {[0, 1, 2].map((w) => (
                <path key={w} d={`M${215 + w * 24} ${y + 40 - w * 12} l14 -7 v12 l-14 7z`} fill="#eedfc7" opacity={f === 3 && w === 1 ? 1 : 0.18} className={f === 3 && w === 1 ? 'blink' : ''} />
              ))}
            </motion.g>
          );
        })}
        <rect className="scan" x="100" y="40" width="200" height="3" rx="1.5" fill="#cba97c" />
      </svg>
      <div className="chip c1"><i /> Floor 4 · 24.1 °C</div>
      <div className="chip c2"><i className="ok" /> Occupancy 68%</div>
      <div className="chip c3"><i className="warn" /> AHU-2 service due</div>
    </div>
  );
}

function SoftVisual() {
  return (
    <div className="pv pv-soft">
      <img className="fan f1" src="/images/screens/erp/desktop-executive-analytics-800.webp" alt="ERP analytics dashboard" loading="lazy" />
      <img className="fan f2" src="/images/screens/buildpilot/desktop-ai-assistant-800.webp" alt="BuildPilot AI assistant" loading="lazy" />
      <div className="fan f3 phone-sm"><img src="/images/screens/erp/mobile-worker-geofence-checkin-800.webp" alt="Geofence check-in on mobile" loading="lazy" /></div>
      <div className="fan f4 phone-sm"><img src="/images/screens/buildpilot/mobile-buying-what-to-buy-800.webp" alt="BuildPilot buying plan on mobile" loading="lazy" /></div>
    </div>
  );
}

function InfraVisual() {
  const nodes = [
    { x: 200, y: 50, l: 'Cloud' },
    { x: 200, y: 140, l: 'Core switch' },
    { x: 80, y: 230, l: 'AV VLAN' },
    { x: 200, y: 250, l: 'Office' },
    { x: 320, y: 230, l: 'CCTV' },
    { x: 40, y: 300, l: '' },
    { x: 120, y: 305, l: '' },
    { x: 280, y: 305, l: '' },
    { x: 360, y: 300, l: '' },
  ];
  const links = [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [2, 6], [4, 7], [4, 8]];
  return (
    <div className="pv pv-infra">
      <svg viewBox="0 0 400 340">
        {links.map(([a, b], i) => (
          <g key={i}>
            <line x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="#cba97c" strokeOpacity=".35" />
            <line className="flow" style={{ animationDelay: `${i * 0.3}s` }} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="#dec39c" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        ))}
        {nodes.map((n, i) => (
          <g key={i}>
            <circle className="ping" style={{ animationDelay: `${i * 0.4}s` }} cx={n.x} cy={n.y} r={i < 5 ? 14 : 8} fill="none" stroke="#cba97c" />
            <circle cx={n.x} cy={n.y} r={i < 5 ? 9 : 5} fill={i === 1 ? '#cba97c' : '#f6f1e8'} stroke="#cba97c" strokeWidth="1.5" />
            {n.l && <text x={n.x} y={n.y - 18} textAnchor="middle">{n.l}</text>}
          </g>
        ))}
      </svg>
      <div className="chip c2"><i className="ok" /> 99.98% uptime</div>
      <div className="chip c3"><i /> 1 Gbps to every rack</div>
    </div>
  );
}

export default function PracticeVisual({ kind }) {
  if (kind === 'av') return <AvVisual />;
  if (kind === 'twin') return <TwinVisual />;
  if (kind === 'soft') return <SoftVisual />;
  return <InfraVisual />;
}
