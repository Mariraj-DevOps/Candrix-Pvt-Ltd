import { GALLERY } from '../data/images.js';
import { usePageMeta } from '../lib/seo.js';
import { CASE_META } from '../data/pages.js';
import { CaseHero, NextProject, Boardroom3D } from '../components/CaseParts.jsx';
import { Reveal, SplitLines, Stage, useLightbox, InViewVideo } from '../components/ui.jsx';
import Icon from '../components/Icons.jsx';

const FACTS = [
  ['Client', 'V.O. Chidambaranar Port Authority'],
  ['Location', 'Thoothukudi, Tamil Nadu'],
  ['Room', '≈ 50 ft × 32 ft hall'],
  ['Table', '32 ft × 10 ft, 22 seats'],
  ['Delivered', 'In one month, Dec 2026'],
  ['Scope', 'Design → handover'],
];

const CHALLENGES = [
  ['Every seat sees the content', '22 people around a 32 ft table cannot all read one wall screen, so each seat needed its own display.'],
  ['Every voice is heard clearly', 'With 21 microphones and ceiling speakers in the same room, the system had to stay free of echo and feedback.'],
  ['Remote attendees are part of the room', 'Audio had to reach Zoom and Microsoft Teams cleanly over USB, with echo cancellation so remote people never hear themselves.'],
  ['A clean, premium look', 'Microphones and screens had to disappear into the table when not in use.'],
  ['Simple to run', 'Staff needed one easy control point, not a rack of devices.'],
];

const VIDEO = [
  <><b>MAXHUB 75″ interactive display</b> with built-in PC is the main source.</>,
  <>Its HDMI output goes to the <b>Crestron DM-NVX-E30</b> encoder.</>,
  <>The <b>NETGEAR PoE+ switch</b> carries the video to five DM-NVX-D30 decoders.</>,
  <><b>Two decoders</b> feed the 75″ main screens directly.</>,
  <><b>Three decoders</b> feed HD-DA8 splitters, which drive the 21 retractable table displays, 7 each.</>,
];
const AUDIO = [
  <>Delegate and chairman microphones connect to the <b>conference controller</b>.</>,
  <>Its balanced output feeds the <b>Stapes ST 0808 DSP</b>.</>,
  <>The DSP cleans and balances speech, then sends it to the <b>Bosch 240 W amplifier</b> and 9 ceiling speakers.</>,
  <>It also sends the room to the <b>MAXHUB PC over USB</b> for Zoom / Teams.</>,
  <>Remote voices return over USB to the ceiling speakers; <b>echo cancellation</b> keeps them out of the mic feed.</>,
];
const SOLUTION = [
  ['wave', 'Audio processing', 'Expander, parametric EQ and compression on every mic. Feedback control, echo cancellation and noise suppression. High-pass, 31-band room EQ and a limiter on the output.'],
  ['camera', 'Camera', 'A Crestron 1 Beyond IV-CAM-P20 PTZ camera with 20× optical zoom and AI auto-tracking keeps the active speaker in frame for remote participants.'],
  ['tablet', 'Control & network', 'A Crestron CP4N processor with an iPad interface runs displays, sources, camera and volume. A 24-port Gigabit PoE+ managed switch and two Wi-Fi access points form the backbone.'],
];
const TIMELINE = [
  ['Cabling', 'Balanced audio on Phoenix terminals, every wire checked for +, − and ground.'],
  ['Gain structure', 'Line level throughout, phantom power off on line sources, for a noise-free chain.'],
  ['Routing', 'DSP matrix set so the far end never hears an echo of itself.'],
  ['Mic processing', 'Expander for idle noise, EQ to remove boom, compression for steady levels.'],
  ['Feedback control', 'High-pass, ring-out on the 31-band EQ and a limiter: loud, clean, no squeal.'],
  ['Speaker layout', 'Placed away from mic pickup, 100 V taps keep the 240 W amp well within limits.'],
  ['Hybrid VC', 'USB audio between the DSP and PC, with echo cancellation and noise suppression.'],
  ['Handover', 'Live call tests, presets saved to the DSP, staff trained on the iPad.'],
];
const IN_ACTION = [
  ['Seat displays', 'Motorised screens rise at all 22 seats when the meeting starts and fold flush when it ends.'],
  ['Microphones', 'A retractable microphone at every seat, ready the moment someone speaks.'],
  ['75″ interactive screen', 'Wireless sharing, notes and the video call on the main wall.'],
  ['Conference camera', 'A PTZ camera that follows the speaker, so remote attendees see who is talking.'],
];
const EQUIP = [
  ['Display & distribution', [
    ['MAXHUB E7520C 75″ interactive, built-in PC', 1], ['75″ main displays', 2], ['Motorised retractable table displays', 21],
    ['Crestron DM-NVX-E30 encoder', 1], ['Crestron DM-NVX-D30 decoders', 5], ['Crestron HD-DA8-4K2-E 1×8 splitters', 3],
  ]],
  ['Microphones & audio', [
    ['Solvision HT6500M conference controller', 1], ['Solvision HT6500D motorised delegate / chairman units', 21],
    ['Stapes ST 0808 DSP, 8 in / 8 out, USB', 1], ['Bosch PLE-1ME240-3IN 240 W mixer amplifier', 1], ['Bosch 100 V ceiling speakers', 9],
  ]],
  ['Camera, control & network', [
    ['Crestron 1 Beyond IV-CAM-P20 20× PTZ, AI tracking', 1], ['Crestron CP4N control processor', 1], ['Apple iPad (A16) control interface', 1],
    ['NETGEAR GSM4230P 24-port PoE+ switch', 1], ['Wi-Fi access points', 2],
  ]],
];
const RESULTS = [
  ['Every seat is equal', 'Each of the 21 positions has its own retractable microphone and display.'],
  ['Clear speech, everywhere', 'Natural voice through the ceiling speakers and clean two-way audio on Zoom and Teams.'],
  ['Remote people feel present', 'The auto-tracking camera keeps the active speaker in frame.'],
  ['A premium, clear table', 'Microphones and screens retract out of sight between meetings.'],
  ['One-touch operation', 'Staff run displays, sources, camera and volume from a single iPad.'],
  ['Room to grow', 'The AV-over-IP design makes it simple to add displays or rooms later.'],
];

export default function VocCase() {
  usePageMeta({ path: '/work/voc-port-conference-hall', ...CASE_META['/work/voc-port-conference-hall'] });
  const [zoom, lightbox] = useLightbox();
  return (
    <>
      <CaseHero
        crumb="AV Integration · Smart Boardroom"
        image="/images/project/hall-front.webp"
        imageAlt="Conference hall at V.O. Chidambaranar Port, Thoothukudi, built by Candrix"
        lines={['Twenty-two seats.', 'One table that', <em key="e">disappears.</em>]}
        lead="We designed, installed and commissioned a complete hybrid-ready conference hall for V.O. Chidambaranar Port Authority, Thoothukudi. Every seat has its own motorised microphone and display, and both fold into the table when the meeting ends."
      />
      <div className="container">
        <Reveal className="facts-bar">
          {FACTS.map(([a, b]) => <div key={a}><span>{a}</span><strong>{b}</strong></div>)}
        </Reveal>
      </div>

      <Stage tone="light">
        <div className="container two-col">
          <div className="sticky">
            <Reveal as="span" className="eyebrow">The challenge</Reveal>
            <SplitLines className="display-m" lines={['One room for a full board', 'meeting and a hybrid call.']} />
            <Reveal as="p" className="lead">It was the first project our own team delivered end to end, for one of India’s major ports.</Reveal>
          </div>
          <ol className="challenge-list">
            {CHALLENGES.map(([h, p], i) => (
              <Reveal as="li" key={h} delay={i * 0.05}><span>0{i + 1}</span><div><h4>{h}</h4><p>{p}</p></div></Reveal>
            ))}
          </ol>
        </div>
      </Stage>

      <Boardroom3D />

      <Stage tone="light">
        <div className="container">
          <div className="section-head split">
            <div>
              <Reveal as="span" className="eyebrow">Our solution</Reveal>
              <SplitLines className="display" lines={[<>How the system <em>works</em></>]} />
            </div>
            <Reveal as="p" className="lead">A MAXHUB 75-inch interactive display with a built-in Windows PC is the heart of the room: the presentation source, the whiteboard and the video-conferencing PC. Everything else is built around it.</Reveal>
          </div>
          <div className="flows">
            {[['screen', 'Video path', VIDEO], ['wave', 'Audio path', AUDIO]].map(([ic, h, list]) => (
              <Reveal className="flow" key={h}>
                <h3><Icon name={ic} /> {h}</h3>
                <ol className="flow-steps">{list.map((x, i) => <li key={i}>{x}</li>)}</ol>
              </Reveal>
            ))}
          </div>
          <div className="why">
            {SOLUTION.map(([ic, h, p], i) => (
              <Reveal className="why-card" key={h} delay={i * 0.08}>
                <span className="tile-icon"><Icon name={ic} /></span>
                <h4>{h}</h4>
                <p>{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Stage>

      <Stage tone="dark">
        <div className="container video-split is-flipped">
          <Reveal className="video-frame">
            <InViewVideo
              src="/media/hall-in-action.mp4"
              poster="/images/project/hall-in-action-poster.webp"
              preload="none"
              aria-label="The finished V.O.C. Port conference hall: seat displays rising from the table, the 75-inch screen and the conference camera"
            />
          </Reveal>
          <div>
            <Reveal as="span" className="eyebrow">The hall in action</Reveal>
            <SplitLines className="display-m" lines={['Every screen rises.', 'Every seat is ready.']} />
            <ol className="timeline">
              {IN_ACTION.map(([h, p], i) => (
                <Reveal as="li" key={h} delay={(i % 2) * 0.06}><h4>{h}</h4><p>{p}</p></Reveal>
              ))}
            </ol>
          </div>
        </div>
      </Stage>

      <Stage tone="ivory">
        <div className="container">
          <div className="section-head">
            <Reveal as="span" className="eyebrow">Engineering drawings</Reveal>
            <SplitLines className="display-m" lines={['Planned on paper before', 'a single cable was pulled.']} />
          </div>
          <div className="diagrams">
            <Reveal as="figure" className="diagram-card">
              <img src="/images/project/layout-plan.webp" alt="Hall layout plan with seat, speaker and cable positions" loading="lazy" onClick={() => zoom('/images/project/layout-plan.webp')} />
              <figcaption>Hall layout: seats, microphones, ceiling speakers and cable routes.</figcaption>
            </Reveal>
            <Reveal as="figure" className="diagram-card" delay={0.1}>
              <img src="/images/project/sld-diagram.webp" alt="Single-line diagram of the conference hall AV system" loading="lazy" onClick={() => zoom('/images/project/sld-diagram.webp')} />
              <figcaption>Single-line diagram: source, AV-over-IP distribution, audio, camera and control.</figcaption>
            </Reveal>
          </div>
        </div>
      </Stage>

      <Stage tone="dark">
        <div className="container video-split">
          <Reveal className="video-frame">
            <InViewVideo src="/media/install-reel-v2.mp4" poster="/images/project/install-reel-poster.webp" preload="metadata" />
          </Reveal>
          <div>
            <Reveal as="span" className="eyebrow">Installation &amp; commissioning</Reveal>
            <SplitLines className="display-m" lines={['Our team handled every', 'step on site.']} />
            <ol className="timeline">
              {TIMELINE.map(([h, p], i) => (
                <Reveal as="li" key={h} delay={(i % 2) * 0.06}><h4>{h}</h4><p>{p}</p></Reveal>
              ))}
            </ol>
          </div>
        </div>
      </Stage>

      <Stage tone="light">
        <div className="container-wide">
          <div className="section-head container">
            <Reveal as="span" className="eyebrow">Gallery</Reveal>
            <SplitLines className="display-m" lines={['During and after.']} />
          </div>
          <div className="gallery">
            {GALLERY.map(([f, cap, w, alt], i) => (
              <Reveal as="figure" key={f} className={w || ''} delay={(i % 3) * 0.06}>
                <img src={`/images/project/${f}-800.webp`} alt={alt || cap} loading="lazy" onClick={() => zoom(`/images/project/${f}.webp`)} />
                <figcaption>{cap}</figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </Stage>

      <Stage tone="ivory">
        <div className="container">
          <div className="section-head split">
            <div>
              <Reveal as="span" className="eyebrow">Equipment</Reveal>
              <SplitLines className="display-m" lines={['What we installed']} />
            </div>
            <Reveal as="p" className="lead">Every component was chosen to fit the room, and every one is documented for future maintenance.</Reveal>
          </div>
          <div className="equip">
            {EQUIP.map(([h, items], i) => (
              <Reveal className="equip-col" key={h} delay={i * 0.08}>
                <h4>{h}</h4>
                <ul>{items.map(([n, q]) => <li key={n}><b>{n}</b><em>× {q}</em></li>)}</ul>
              </Reveal>
            ))}
          </div>
        </div>
      </Stage>

      <Stage tone="light">
        <div className="container">
          <div className="section-head">
            <Reveal as="span" className="eyebrow">Results</Reveal>
            <SplitLines className="display" lines={['One hall that works the', <><em>same</em> in person and online.</>]} />
          </div>
          <div className="results">
            {RESULTS.map(([h, p], i) => (
              <Reveal className="result" key={h} delay={(i % 3) * 0.07}><strong>{h}</strong><p>{p}</p></Reveal>
            ))}
          </div>
        </div>
      </Stage>
      <NextProject to="/work/geo-attendance-erp" title="GPS Attendance ERP" />
      {lightbox}
    </>
  );
}
