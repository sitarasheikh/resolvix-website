'use client';
import { useRef } from 'react';

const ITEMS = [
  { n: 'Ashwin Santiago', r: 'CEO & Founder', i: 'AS', q: 'The automation capabilities are incredible. We’ve saved countless hours and improved our customer engagement significantly. Thanks to Resolvix-AI.' },
  { n: 'Kaden Scott', r: 'Sales Manager', i: 'KS', q: 'The analytics and reporting features give us insights we never had before. Our conversion rates have improved by 40%.' },
  { n: 'Zara Bush', r: 'Marketing Director', i: 'ZB', q: 'The platform shines specifically for high-touch service providers like dental clinics, real estate agencies, salons, contractors, and healthcare practices.' },
];

export default function Testimonials() {
  const ref = useRef(null);
  const go = (d) => { const t = ref.current; if (t && t.firstElementChild) t.scrollBy({ left: d * (t.firstElementChild.getBoundingClientRect().width + 20), behavior: 'smooth' }); };
  return (
    <div>
      <div className="t-track" ref={ref} role="region" aria-label="Testimonials" tabIndex={0}>
        {ITEMS.map((t) => (
          <article className="t-card" key={t.n}>
            <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
            <blockquote><p>“{t.q}”</p></blockquote>
            <div className="t-person"><span className="avatar" aria-hidden="true">{t.i}</span><div><strong>{t.n}</strong><span>{t.r}</span></div></div>
          </article>
        ))}
      </div>
      <div className="t-nav"><button type="button" onClick={() => go(-1)} aria-label="Previous testimonial">←</button><button type="button" onClick={() => go(1)} aria-label="Next testimonial">→</button></div>
    </div>
  );
}
