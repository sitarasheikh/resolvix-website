import Tilt from '../Tilt';
import Icon from '../Icon';
import { FunnelScene, SphereScene, VoiceCallScene, OmniScene, CrmScene, SystemScene } from './AdvancedScenes';

/* ---------- Home hero: the conversion dashboard (from the design) ---------- */
export function DashboardScene() {
  return (
    <Tilt className="scene scene--dash" max={9} label="Illustration of the Resolvix conversion dashboard: a new lead is qualified by AI, followed up automatically and booked as an appointment">
      <div className="dash">
        <div className="dash__bar">
          <span className="dots"><i /><i /><i /></span>
          <span className="dash__title">RESOLVIX CONVERSION OS</span>
          <span className="agent"><b />AI Agent Active</span>
        </div>
        <div className="dash__grid">
          <div className="dc dc--lead">
            <div className="dc__row"><span className="mini mini--blue">New Lead</span><small className="blink">Just now</small></div>
            <div className="dc__who"><span className="av">JD</span><div><strong>Inbound Web Inquiry</strong><small>Source: Meta Ads • CRM Synced</small></div></div>
            <p className="dc__note"><Icon name="spark" />Instant SMS &amp; Email Triggered</p>
          </div>
          <div className="dc dc--qual">
            <div className="dc__row"><span className="mini mini--green">AI Qualified</span><Icon name="target" /></div>
            <strong>Intent: High Priority</strong>
            <small>AI verified budget, timeline &amp; service fit in 45s.</small>
            <div className="bar"><i /></div>
          </div>
          <div className="dc dc--follow">
            <div className="dc__row"><strong>Automated Follow-Up</strong><Icon name="refresh" /></div>
            <div className="line"><span>Old Lead Re-engagement</span><em>Active</em></div>
            <div className="line"><span>Missed Call Text-Back</span><em className="sent">Sent</em></div>
          </div>
          <div className="dc dc--book">
            <div className="dc__row"><small>BOOKED APPOINTMENT</small><Icon name="calendar" /></div>
            <strong>Tomorrow, 10:30 AM</strong>
            <span>Strategy Consultation • Confirmed</span>
            <p className="dc__note"><Icon name="check" />Calendar &amp; Reminder Synced</p>
          </div>
        </div>
      </div>
      <div className="chip3d"><span className="ico"><Icon name="chart" /></span><div><strong>Zero Leads Left Behind</strong><small>Connected CRM + AI Pipeline</small></div></div>
    </Tilt>
  );
}

/* ---------- Isometric platform with connected nodes ---------- */
const ISO = {
  workflow: { nodes: [{ x: 12, y: 78, label: 'New Lead', sub: 'Form • Ads • DM', icon: 'users' }, { x: 34, y: 44, label: 'AI Agent', sub: 'Replies in seconds', icon: 'spark' }, { x: 62, y: 72, label: 'CRM', sub: 'Pipeline updated', icon: 'layers' }, { x: 86, y: 34, label: 'Booked', sub: 'Calendar synced', icon: 'calendar' }], links: [[0, 1], [1, 2], [2, 3]] },
  pipeline: { nodes: [{ x: 12, y: 30, label: 'New Lead', sub: 'Captured', icon: 'funnel' }, { x: 36, y: 64, label: 'Contacted', sub: 'Auto follow-up', icon: 'send' }, { x: 62, y: 32, label: 'Qualified', sub: 'Workflow', icon: 'target' }, { x: 86, y: 70, label: 'Booked', sub: 'Calendar', icon: 'calendar' }], links: [[0, 1], [1, 2], [2, 3]] },
  flow: { nodes: [{ x: 8, y: 82, label: 'Apollo', sub: 'Prospecting', icon: 'search' }, { x: 27, y: 46, label: 'Instantly', sub: 'Outbound', icon: 'send' }, { x: 48, y: 76, label: 'Make', sub: 'Automation', icon: 'hub' }, { x: 69, y: 38, label: 'GoHighLevel', sub: 'CRM & Sales', icon: 'layers' }, { x: 90, y: 66, label: 'Calendar', sub: 'Booking', icon: 'calendar' }], links: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  webinar: { nodes: [{ x: 12, y: 74, label: 'Landing Page', sub: 'Story & offer', icon: 'grid' }, { x: 36, y: 40, label: 'Register', sub: 'Form submit', icon: 'users' }, { x: 62, y: 72, label: 'Remind', sub: 'Email & SMS', icon: 'mail' }, { x: 86, y: 34, label: 'Follow-up', sub: 'Attended / No show', icon: 'refresh' }], links: [[0, 1], [1, 2], [2, 3]] },
};
const ISO_LABEL = { workflow: 'Illustration of an automation workflow: a new lead is answered by an AI agent, saved in the CRM and booked on the calendar', pipeline: 'Illustration of a GoHighLevel pipeline from new lead to contacted, qualified and booked', flow: 'Illustration of a lead generation system connecting Apollo, Instantly, Make, GoHighLevel and a booking calendar', webinar: 'Illustration of a webinar journey from landing page to registration, reminders and follow-up' };
export function IsoScene({ kind = 'workflow' }) {
  const cfg = ISO[kind] || ISO.workflow;
  return (
    <Tilt className="scene scene--iso" max={7} label={ISO_LABEL[kind]}>
      <div className="iso">
        <div className="iso__plane">
          <i className="iso__grid" />
          {cfg.links.map(([a, b], i) => {
            const A = cfg.nodes[a], B = cfg.nodes[b];
            const dx = B.x - A.x, dy = B.y - A.y;
            return <span key={i} className="iso__link" style={{ left: `${A.x}%`, top: `${A.y}%`, width: `${Math.hypot(dx, dy)}%`, transform: `translateY(-50%) rotate(${Math.atan2(dy, dx)}rad)` }}><b style={{ animationDelay: `${i * 0.7}s` }} /></span>;
          })}
          {cfg.nodes.map((n, i) => (
            <div key={n.label} className="iso__node" style={{ left: `${n.x}%`, top: `${n.y}%`, '--i': i }}>
              <span className="iso__base" />
              <div className="iso__bb"><span className="ico"><Icon name={n.icon} /></span><strong>{n.label}</strong><small>{n.sub}</small></div>
            </div>
          ))}
        </div>
      </div>
    </Tilt>
  );
}

/* ---------- Growth: 3D bar chart ---------- */
export function GrowthScene() {
  const bars = [34, 52, 44, 72, 62, 92, 112];
  return (
    <Tilt className="scene scene--growth" max={8} label="Illustration of a rising 3D bar chart showing organic traffic, local search and paid ads growth">
      <div className="g3d">
        <div className="g3d__floor" />
        {bars.map((h, i) => (
          <div key={i} className="bar3d" style={{ '--h': `${h * 1.5}px`, '--x': `${i * 46}px`, '--i': i }}>
            <i className="f" /><i className="s" /><i className="t" />
          </div>
        ))}
        <div className="g3d__chip g3d__chip--a"><Icon name="search" /><span>Top 3 Local Search</span></div>
        <div className="g3d__chip g3d__chip--b"><Icon name="chart" /><span>Organic traffic</span><b>↑</b></div>
        <div className="g3d__chip g3d__chip--c"><Icon name="target" /><span>Paid ads • Social</span></div>
      </div>
    </Tilt>
  );
}

/* ---------- Orbit: logo core with orbiting chips ---------- */
export function OrbitScene({ items = ['AI', 'CRM', 'SEO', 'Ads', 'Email', 'Booking'], label }) {
  const n = items.length;
  return (
    <Tilt className="scene scene--orbit" max={8} label={label || `Illustration of the Resolvix AI logo surrounded by ${items.join(', ')}`}>
      <div className="orb">
        <div className="orb__core"><img src="/images/icon-192.png" width="96" height="96" alt="" /><i className="orb__pulse" /></div>
        <div className="orb__ring orb__ring--1">{items.map((t, i) => <span key={t} className="orb__chip" style={{ '--a': `${(360 / n) * i}deg` }}><i><Icon name={['bolt', 'layers', 'search', 'target', 'mail', 'calendar', 'chat', 'shield'][i % 8]} />{t}</i></span>)}</div>
        <div className="orb__ring orb__ring--2" />
        <div className="orb__ring orb__ring--3" />
        <span className="orb__dot orb__dot--a" /><span className="orb__dot orb__dot--b" />
      </div>
    </Tilt>
  );
}

/* ---------- Phone chat (industries) ---------- */
const CHATS = {
  dental: { name: 'Clinic AI Receptionist', msgs: [['u', 'Hi, do you have appointments this week?'], ['a', 'Hello! Yes, I can help. Is this for a check-up or something else?'], ['u', 'A check-up please.'], ['a', 'Great. Thursday 10:30 or Friday 2:00?']], chip: ['calendar', 'Appointment booked', 'Thursday 10:30'] },
  'real-estate': { name: 'Property AI Assistant', msgs: [['u', 'Is the 3-bed apartment still available?'], ['a', 'Yes! Are you looking to buy or rent, and what is your budget range?'], ['u', 'Buy, around 2.5 crore.'], ['a', 'Thanks! I can arrange a viewing. Saturday 11:00?']], chip: ['pin', 'Viewing scheduled', 'Saturday 11:00'] },
  'home-services': { name: 'Service AI Assistant', msgs: [['u', 'My kitchen sink is leaking.'], ['a', 'Sorry to hear that. What is your area and how urgent is it?'], ['u', 'Gulshan, today if possible.'], ['a', 'A technician is available at 4:00 PM. Confirm?']], chip: ['check', 'Job booked', 'Today 4:00 PM'] },
  gyms: { name: 'Membership AI Assistant', msgs: [['u', 'Do you offer a free trial?'], ['a', 'Yes! What is your main goal: weight loss, strength or fitness?'], ['u', 'Strength.'], ['a', 'Perfect. Trial session tomorrow at 6:00 PM?']], chip: ['calendar', 'Trial booked', 'Tomorrow 6:00 PM'] },
};
export function ChatScene({ kind = 'dental' }) {
  const c = CHATS[kind] || CHATS.dental;
  return (
    <Tilt className="scene scene--chat" max={9} label={`Illustration of a phone chat where the ${c.name} replies instantly and books the customer`}>
      <div className="phone">
        <div className="phone__top"><span className="av">AI</span><div><strong>{c.name}</strong><small><i />online</small></div></div>
        <div className="phone__body">
          {c.msgs.map(([w, t], i) => <p key={i} className={`m m--${w}`} style={{ animationDelay: `${i * 1.7}s` }}>{t}</p>)}
          <p className="m m--a typing" style={{ animationDelay: `${c.msgs.length * 1.7}s` }}><i /><i /><i /></p>
        </div>
      </div>
      <div className="chip3d chip3d--b"><span className="ico"><Icon name={c.chip[0]} /></span><div><strong>{c.chip[1]}</strong><small>{c.chip[2]}</small></div></div>
      <div className="chip3d chip3d--c"><span className="ico"><Icon name="bolt" /></span><div><strong>Replied in 4s</strong><small>24/7 • All channels</small></div></div>
    </Tilt>
  );
}

/* ---------- Fanned project cards (portfolio) ---------- */
export function StackScene({ items = [['Real Estate', 'home'], ['Dental Clinics', 'dental'], ['Lead Generation', 'funnel']] }) {
  return (
    <Tilt className="scene scene--stack" max={9} label="Illustration of fanned project cards for real estate, dental clinics and lead generation automation">
      <div className="stk">
        {items.map(([t, ic], i) => (
          <div key={t} className="stk__card" style={{ '--i': i }}>
            <span className="ico"><Icon name={ic} /></span><strong>{t}</strong>
            <div className="stk__lines"><i /><i /><i /></div>
            <small>Live • Running 24/7</small>
          </div>
        ))}
      </div>
    </Tilt>
  );
}

/* ---------- Selector ---------- */
export default function Scene({ kind }) {
  if (!kind) return null;
  if (kind.startsWith('chat-')) return <ChatScene kind={kind.slice(5)} />;
  switch (kind) {
    case 'dashboard': return <DashboardScene />;
    case 'workflow': case 'pipeline': case 'flow': case 'webinar': return <IsoScene kind={kind} />;
    case 'growth': return <GrowthScene />;
    case 'stack': return <StackScene />;
    case 'support': return <OrbitScene items={['Workflows', 'CRM', 'Bug Fixes', 'Support']} />;
    case 'strategy': return <OrbitScene items={['Strategy', 'Data', 'Growth', 'Brand']} />;
    case 'services': return <OrbitScene items={['AI', 'SEO', 'GHL', 'Creative', 'Consulting', 'Support']} />;
    case 'contact': return <OrbitScene items={['Chat', 'Email', 'Call', 'Booking']} />;
    case 'adv-funnel': return <FunnelScene />;
    case 'adv-receptionist': return <SphereScene />;
    case 'adv-voice': return <VoiceCallScene />;
    case 'adv-omni': return <OmniScene />;
    case 'adv-crm': return <CrmScene />;
    case 'adv-system': return <SystemScene />;
    default: return <OrbitScene />;
  }
}
