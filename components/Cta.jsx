import Link from 'next/link';
import Reveal from './Reveal';
import Icon from './Icon';

const titleParts = (t) => { const w = t.split(' '); return w.length < 4 ? [t, ''] : [w.slice(0, -2).join(' '), w.slice(-2).join(' ')]; };

export default function Cta({ text, title }) {
  const tp = title ? titleParts(title) : null;
  return (
    <section className="cta-band on-dark" aria-labelledby="cta-title">
      <span className="hero-cubes" aria-hidden="true"><i /><i /><i /></span>
      <div className="container">
        <Reveal className="cta-box">
          {tp ? <h2 id="cta-title">{tp[1] ? <>{tp[0]} <span className="gt">{tp[1]}</span></> : tp[0]}</h2> : <h2 id="cta-title">Let’s Build a Smarter System <span className="gt">for Your Business</span></h2>}
          <p>{text}</p>
          <div className="btn-row">
            <Link className="btn btn-grad btn-lg" href="/contact#booking">Book A Discovery Call <Icon name="arrow" /></Link>
            <Link className="btn btn-light btn-lg" href="/contact">Contact US</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
