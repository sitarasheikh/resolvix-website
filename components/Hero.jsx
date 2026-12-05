import Link from 'next/link';
import { Blocks, gradTitle } from './Blocks';
import Scene from './scenes/Scenes';
import LeadForm from './Forms';
import Counter from './Counter';

export function Backdrop() {
  return (
    <>
      <span className="blob blob--a" aria-hidden="true" /><span className="blob blob--b" aria-hidden="true" />
      <span className="hero-cubes" aria-hidden="true"><i /><i /><i /></span>
    </>
  );
}

export function Crumbs({ trail }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link href="/">Home</Link>{trail.map((t, i) => <span key={i}> / {t.href ? <Link href={t.href}>{t.label}</Link> : t.label}</span>)}
    </nav>
  );
}

const SCENE_BY_PATH = {
  '/our-services': 'services', '/lead-generation': 'adv-funnel', '/ai-receptionist': 'adv-receptionist',
  '/ai-receptionist/voice-ai': 'adv-voice', '/ai-receptionist/conversational-ai': 'adv-omni',
  '/crm-automation': 'adv-crm', '/lead-to-appointment-system': 'adv-system',
  '/about': 'orbit', '/portfolio': 'stack', '/contact': 'contact',
  '/lead-generation-system': 'flow', '/webinar-registration': 'webinar', '/blog': 'orbit',
};

export default function Hero({ page, trail }) {
  const bl = page.hero.blocks;
  const kIdx = bl.findIndex((b) => b.t === 'kicker');
  const hIdx = bl.findIndex((b) => b.t === 'h' && b.l === 1);
  const kicker = kIdx >= 0 && kIdx < hIdx ? bl[kIdx] : null;
  const techLabel = kIdx > hIdx ? bl[kIdx] : null;
  const h1 = bl[hIdx];
  const paras = bl.filter((b) => b.t === 'p' && b.cls !== 'small');
  const small = bl.filter((b) => b.t === 'p' && b.cls === 'small');
  const checks = bl.find((b) => b.t === 'checks');
  const buttons = bl.find((b) => b.t === 'buttons');
  const stats = bl.find((b) => b.t === 'stats');
  const tags = bl.find((b) => b.t === 'tags');
  const form = bl.find((b) => b.t === 'form');
  const panel = bl.find((b) => b.t === 'panel');
  const scene = SCENE_BY_PATH[page.path];
  const center = page.hero.center;
  const showScene = !form && scene && !center;
  return (
    <section className={`hero${center ? ' hero--center' : ''}${scene && scene.startsWith('adv-') ? ' hero--svc' : ''}`}>
      <Backdrop />
      <div className="container hero__grid">
        <div className="hero-in">
          <Crumbs trail={trail} />
          {kicker ? <span className="pill" dangerouslySetInnerHTML={{ __html: kicker.html }} /> : null}
          <h1 dangerouslySetInnerHTML={gradTitle(h1.html)} />
          {paras.map((p, i) => <p key={i} className="hero__text" dangerouslySetInnerHTML={{ __html: p.html }} />)}
          {checks ? <ul className="checks">{checks.items.map((it, i) => <li key={i}>{it.sub ? <><strong dangerouslySetInnerHTML={{ __html: it.title }} /><span dangerouslySetInnerHTML={{ __html: it.sub }} /></> : <span dangerouslySetInnerHTML={{ __html: it.title }} />}</li>)}</ul> : null}
          {techLabel ? <p style={{ margin: '1.4rem 0 .4rem' }}><span className="pill">{techLabel.html}</span></p> : null}
          {tags ? <div className="tags">{tags.items.map((t) => <span className="tag" key={t}>{t}</span>)}</div> : null}
          {buttons ? (
            <div className="btn-row">
              {buttons.items.map((x, i) => (
                <Link key={i} href={x.href} className={`btn btn-lg ${x.v === 'outline' ? 'btn-ghost' : 'btn-grad'}`} {...(x.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}><span dangerouslySetInnerHTML={{ __html: x.label }} /></Link>
              ))}
            </div>
          ) : null}
          {stats ? <div className="stats">{stats.items.map((s, i) => <div className="stat" key={i}><strong><Counter value={s.v} /></strong><span dangerouslySetInnerHTML={{ __html: s.l }} /></div>)}</div> : null}
          {small.map((p, i) => <p key={i} className="small" dangerouslySetInnerHTML={{ __html: p.html }} />)}
        </div>
        {form ? <div className="hero-in"><LeadForm name={form.name} heading={form.heading} fields={form.fields} button={form.button} /></div> : null}
        {showScene ? (
          <div className="hero-scene">
            <Scene kind={scene} />
            {panel ? <div className="glass stack" style={{ marginTop: '1rem' }}><Blocks blocks={panel.blocks} /></div> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
