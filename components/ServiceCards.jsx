import Link from 'next/link';
import Icon from './Icon';
import Reveal from './Reveal';
import Tilt from './Tilt';

/* Mini animated artwork (pure CSS) that sits on the front layer of each 3D service card */
function Art({ k }) {
  if (k === 'leadgen') {
    return (
      <div className="sa sa--funnel" aria-hidden="true">
        <i className="b1" /><i className="b2" /><i className="b3" />
        {Array.from({ length: 7 }, (_, i) => <b key={i} style={{ '--i': i }} />)}
      </div>
    );
  }
  if (k === 'receptionist') {
    return (
      <div className="sa sa--voice" aria-hidden="true">
        <span className="ring" /><span className="ring r2" /><span className="core"><Icon name="phone" /></span>
        <div className="eq">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
      </div>
    );
  }
  if (k === 'crm') {
    return (
      <div className="sa sa--board" aria-hidden="true">
        {[0, 1, 2, 3].map((c) => <span key={c} className="col"><i /><i /></span>)}
        <em className="card" />
      </div>
    );
  }
  return (
    <div className="sa sa--path" aria-hidden="true">
      <span className="line" />
      {[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ '--i': i }} />)}
      <em className="orb" /><span className="ok"><Icon name="check" /></span>
    </div>
  );
}

/** 3D, animated service cards for the main Services page (hover/pointer tilt, layered depth) */
export default function ServiceCards({ items }) {
  return (
    <div className="svc3d-grid">
      {items.map((s, i) => (
        <Reveal key={s.key} delay={i * 0.08} className="rvcard">
          <Tilt className="svc3d" max={8}>
            <article className={`svc3d__card svc3d__card--${s.key}`}>
              {s.flag ? <span className="svc3d__flag">{s.flag}</span> : null}
              <div className="svc3d__art"><Art k={s.key} /></div>
              <span className="svc3d__ico"><Icon name={s.icon} /></span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <ul className="svc3d__list">{s.list.map((t) => <li key={t}>{t}</li>)}</ul>
              <Link className="svc3d__link" href={s.href}>{s.label}</Link>
            </article>
          </Tilt>
        </Reveal>
      ))}
    </div>
  );
}
