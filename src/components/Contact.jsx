import { useEffect, useRef, useState } from 'react';
import { CONTACT_SERVICES } from '../data/content.js';
import { useLenis, scrollToId } from '../lib/smooth.jsx';
import { Reveal, SplitLines, Arrow } from './ui.jsx';

export default function Contact() {
  const [service, setService] = useState(CONTACT_SERVICES[0]);
  const [flash, setFlash] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [fallback, setFallback] = useState('');
  const msg = useRef(null);
  const lenis = useLenis();

  useEffect(() => {
    const on = (e) => {
      const { service: s, note } = e.detail || {};
      if (s) setService(s);
      if (note && msg.current && !msg.current.value) msg.current.value = note;
      scrollToId(lenis, 'contact');
      setFlash(true);
      setTimeout(() => setFlash(false), 1800);
    };
    window.addEventListener('candrix:ask', on);
    return () => window.removeEventListener('candrix:ask', on);
  }, [lenis]);

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const body = [
      `Name: ${f.get('name')}`,
      `Organisation: ${f.get('org') || '-'}`,
      `Email: ${f.get('email')}`,
      `Phone: ${f.get('phone') || '-'}`,
      `Service: ${service}`,
      '',
      f.get('message'),
    ].join('\n');
    const subject = `Enquiry: ${service} (${f.get('name')})`;
    const mailto = `mailto:subashinioffcl@gmail.com,marirajoffcl@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(f), service }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) throw new Error(out.error || 'send failed');
      setStatus('sent');
      form.reset();
    } catch {
      // the email service is unreachable: offer the visitor's own email app instead
      setFallback(mailto);
      setStatus('error');
    }
  };

  return (
    <div className="container contact-grid">
      <div>
        <Reveal as="span" className="eyebrow">Start a project</Reveal>
        <SplitLines lines={['Let’s build your', 'smarter space.']} className="display" />
        <Reveal as="p" className="lead">Tell us about the room, the building or the problem. We usually reply within one working day.</Reveal>
        <Reveal className="contact-lines">
          <div>
            <span>Email</span>
            <a href="mailto:subashinioffcl@gmail.com">subashinioffcl@gmail.com</a>
            <a href="mailto:marirajoffcl@gmail.com">marirajoffcl@gmail.com</a>
          </div>
          <div>
            <span>Phone / WhatsApp</span>
            <a href="tel:+918056576125">+91 80565 76125</a>
            <a href="tel:+916381073542">+91 63810 73542</a>
          </div>
          <div>
            <span>Office</span>
            <p>24B, T.R. Naidu Street, Thoothukudi 628002, Tamil Nadu, India</p>
          </div>
        </Reveal>
      </div>
      <Reveal as="form" className={`contact-form ${flash ? 'flash' : ''}`} onSubmit={submit} delay={0.1}>
        <div className="row">
          <label>Your name<input name="name" required autoComplete="name" /></label>
          <label>Organisation<input name="org" autoComplete="organization" /></label>
        </div>
        <div className="row">
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
          <label>Phone<input name="phone" type="tel" autoComplete="tel" /></label>
        </div>
        <label>
          What do you need?
          <select value={service} onChange={(e) => setService(e.target.value)}>
            {CONTACT_SERVICES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Tell us about it<textarea ref={msg} name="message" rows="5" required /></label>
        {/* honeypot for bots; hidden from people and screen readers */}
        <input name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" className="hp" />
        <button className="btn btn-dark" type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send enquiry'} <Arrow />
        </button>
        <small className={`form-status ${status}`} role="status" aria-live="polite">
          {status === 'sent' && 'Thank you! Your enquiry has been sent. We usually reply within one working day.'}
          {status === 'error' && (
            <>Sorry, we couldn’t send that just now. <a href={fallback}>Send it from your email app instead</a>.</>
          )}
          {(status === 'idle' || status === 'sending') && 'We reply from our team inbox, usually within one working day.'}
        </small>
      </Reveal>
    </div>
  );
}
