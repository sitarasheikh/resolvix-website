import Link from 'next/link';
import Icon, { ICON_NAMES, hasIcon } from './Icon';
import Art, { ART_BY_VISUAL } from './Art';
import { SITE } from '@/lib/site';
import Reveal from './Reveal';
import Scene from './scenes/Scenes';
import LeadForm from './Forms';
import Calendar from './Calendar';
import Testimonials from './Testimonials';
import Counter from './Counter';
import ServiceCards from './ServiceCards';

/** Wraps the last two words of a plain-text title in the brand gradient (text itself is unchanged). */
export function gradTitle(html) {
  if (!html || /[<&]/.test(html)) return { __html: html };
  const w = html.split(' ');
  if (w.length < 4) return { __html: html };
  return { __html: `${w.slice(0, -2).join(' ')} <span class="gt">${w.slice(-2).join(' ')}</span>` };
}
const THUMB = { 'chat-dental': 'dental', 'chat-real-estate': 'home', 'chat-gyms': 'dumbbell', 'chat-home-services': 'home', flow: 'funnel', orbit: 'video' };

export function SectionHead({ b }) {
  return (
    <Reveal className={`section-head${b.left ? ' section-head--left' : ''}`}>
      {b.kicker ? <span className="pill">{b.kicker}</span> : null}
      <h2 dangerouslySetInnerHTML={gradTitle(b.title)} />
      {b.sub ? <p dangerouslySetInnerHTML={{ __html: b.sub }} /> : null}
    </Reveal>
  );
}

export function Card({ c, kind, i, dark }) {
  const iconName = hasIcon(c.icon) ? c.icon : ICON_NAMES[i % ICON_NAMES.length];
  const inner = (
    <>
      {kind === 'work' ? <div className="thumb thumb--art"><Art kind={ART_BY_VISUAL[c.visual] || 'lifestyle'} /></div> : null}
      <div className={kind === 'work' ? 'card__body' : undefined}>
        {c.meta ? <div className="work-meta"><span>{c.meta[0]}</span><span>{c.meta[1]}</span></div> : null}
        {c.icon && kind !== 'work' ? <span className="card__ico"><Icon name={iconName} /></span> : null}
        {c.num && kind !== 'work' ? <span className="card__num">{c.num}</span> : null}
        {c.kicker ? <span className="card__kicker" dangerouslySetInnerHTML={{ __html: c.kicker }} /> : null}
        {c.title ? <h3 dangerouslySetInnerHTML={{ __html: c.title }} /> : null}
        {c.text ? <p dangerouslySetInnerHTML={{ __html: c.text }} /> : null}
        {(c.more || []).map((t, k) => <p key={k} dangerouslySetInnerHTML={{ __html: t }} />)}
        {c.list ? (c.listKind === 'bullets' ? <ul className="bullets">{c.list.map((t, k) => <li key={k} dangerouslySetInnerHTML={{ __html: t }} />)}</ul> : <ul className="checks checks--plain">{c.list.map((t, k) => <li key={k} dangerouslySetInnerHTML={{ __html: t }} />)}</ul>) : null}
        {c.tags && c.tags.length ? <div className="tags">{c.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div> : null}
        {c.link ? <Link className="card__link" href={c.link.href}>{c.link.label}</Link> : null}
      </div>
    </>
  );
  return <Reveal delay={(i % 4) * 0.08} className="rvcard"><article className={`card${kind === 'work' ? ' card--work' : ''}`}>{inner}</article></Reveal>;
}

export function Blocks({ blocks, dark }) {
  return blocks.map((b, i) => <Block key={i} b={b} i={i} dark={dark} />);
}

function Block({ b, i, dark }) {
  switch (b.t) {
    case 'head': return <SectionHead b={b} />;
    case 'kicker': return <span className="pill" dangerouslySetInnerHTML={{ __html: b.html }} />;
    case 'h': {
      const H = `h${Math.min(4, b.l)}`;
      return <Reveal as={H} dangerouslySetInnerHTML={b.l <= 2 ? gradTitle(b.html) : { __html: b.html }} />;
    }
    case 'p': return <p className={b.cls || undefined} dangerouslySetInnerHTML={{ __html: b.html }} />;
    case 'checks': return (
      <Reveal as="ul" className={`checks${b.plain ? ' checks--plain' : ''}`}>
        {b.items.map((it, k) => <li key={k}>{it.sub ? <><strong dangerouslySetInnerHTML={{ __html: it.title }} /><span dangerouslySetInnerHTML={{ __html: it.sub }} /></> : <span style={{ color: 'inherit', fontSize: 'inherit' }} dangerouslySetInnerHTML={{ __html: it.title }} />}</li>)}
      </Reveal>
    );
    case 'bullets': return <Reveal as="ul" className="bullets">{b.items.map((t, k) => <li key={k} dangerouslySetInnerHTML={{ __html: t }} />)}</Reveal>;
    case 'tags': return <div className="tags">{b.items.map((t) => <span className="tag" key={t}>{t}</span>)}</div>;
    case 'stats': return <div className="stats">{b.items.map((s, k) => <div className="stat" key={k}><strong><Counter value={s.v} /></strong><span dangerouslySetInnerHTML={{ __html: s.l }} /></div>)}</div>;
    case 'buttons': return (
      <div className="btn-row">
        {b.items.map((x, k) => (
          <Link key={k} href={x.href} className={`btn ${x.v === 'outline' ? 'btn-ghost' : 'btn-grad'}`} {...(x.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            <span dangerouslySetInnerHTML={{ __html: x.label }} />
          </Link>
        ))}
      </div>
    );
    case 'cards': {
      const cols = b.cols === 4 ? 'grid--4' : b.cols === 3 ? 'grid--3' : 'grid--2';
      return <div className={`grid ${cols}`}>{b.items.map((c, k) => <Card key={k} c={c} kind={b.kind} i={k} dark={dark} />)}</div>;
    }
    case 'flow': return <div className={`flow ${b.items.length === 5 ? 'flow--5' : 'flow--row'}`}>{b.items.map((c, k) => <Card key={k} c={{ ...c, num: String(k + 1) }} kind="step" i={k} />)}</div>;
    case 'split': return (
      <div className={`split${b.reverse ? ' split--rev' : ''}`}>
        {b.cols.map((col, k) => <div key={k} className="stack"><Blocks blocks={col} dark={dark} /></div>)}
      </div>
    );
    case 'visual': return <Reveal><Scene kind={b.kind} /></Reveal>;
    case 'prose': return <div className={`prose${b.center ? ' prose--center' : ''} stack`}><Blocks blocks={b.blocks} dark={dark} /></div>;
    case 'panel': return <Reveal className="panel stack"><Blocks blocks={b.blocks} dark /></Reveal>;
    case 'form': return <Reveal><LeadForm name={b.name} heading={b.heading} fields={b.fields} button={b.button} /></Reveal>;
    case 'shot': return <Reveal><article className="card shot"><strong>{b.kicker}</strong><p dangerouslySetInnerHTML={{ __html: b.text }} /></article></Reveal>;
    case 'testimonials': return <Reveal><Testimonials /></Reveal>;
    case 'calendar': return <Reveal><Calendar /></Reveal>;
    case 'faq': return (
      <div className="faq">
        {b.items.map((it, k) => (
          <Reveal as="details" key={k} delay={k * 0.05}>
            <summary>{it.q}<Icon name="chevron" /></summary>
            <div className="ans" dangerouslySetInnerHTML={{ __html: it.a }} />
          </Reveal>
        ))}
      </div>
    );
    case 'svccards': return <ServiceCards items={b.items} />;
    case 'contactcards': return <ContactCards />;
    case 'html': return null;
    default: return null;
  }
}

function ContactCards() {
  return (
    <div className="contact-grid3">
      <Reveal className="rvcard"><article className="ccard">
        <span className="ccard__ico"><Icon name="phone" /></span><h3>Call or WhatsApp</h3><p>Tap an icon to reach us directly.</p>
        <div className="ccard__acts">
          <a className="iconbtn iconbtn--call" href={`tel:${SITE.phoneHref}`} aria-label={`Call Resolvix AI on ${SITE.phone}`} title="Call us"><Icon name="phone" /><span>Call</span></a>
          <a className="iconbtn iconbtn--wa" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`Message Resolvix AI on WhatsApp ${SITE.phone}`} title="Chat on WhatsApp"><Icon name="whatsapp" /><span>WhatsApp</span></a>
        </div>
      </article></Reveal>
      <Reveal delay={0.08} className="rvcard"><article className="ccard">
        <span className="ccard__ico"><Icon name="mail" /></span><h3>Email Us</h3><p>Contact Our Team</p>
        <div className="ccard__acts">
          <a className="iconbtn iconbtn--mail" href={`mailto:${SITE.email}`} aria-label={`Email Resolvix AI at ${SITE.email}`} title="Send an email"><Icon name="mail" /><span>Email</span></a>
        </div>
      </article></Reveal>
      <Reveal delay={0.16} className="rvcard"><article className="ccard">
        <span className="ccard__ico"><Icon name="clock" /></span><h3>Working Hours</h3><p>24/7 Support</p><p>24/7 hours full time supports</p>
      </article></Reveal>
    </div>
  );
}
