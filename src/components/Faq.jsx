import { Reveal, SplitLines } from './ui.jsx';

/** Questions and answers as an accordion (plain <details>, so it works and reads well without JavaScript). */
export default function Faq({ items, eyebrow = 'Questions', lines = ['Questions we', 'are often asked.'] }) {
  return (
    <div className="container faq">
      <div className="section-head">
        <Reveal as="span" className="eyebrow">{eyebrow}</Reveal>
        <SplitLines lines={lines} className="display-m" />
      </div>
      <div className="faq-list">
        {items.map(([q, a], i) => (
          <Reveal as="details" className="faq-item" key={q} delay={(i % 4) * 0.05}>
            <summary><h3>{q}</h3><span className="faq-plus" aria-hidden="true" /></summary>
            <p>{a}</p>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
