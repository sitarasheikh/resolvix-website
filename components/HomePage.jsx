import Link from 'next/link';
import Icon from './Icon';
import Reveal from './Reveal';
import Scene, { DashboardScene } from './scenes/Scenes';
import Testimonials from './Testimonials';
import Cta from './Cta';
import { Backdrop } from './Hero';

const INTEGRATIONS = [
  ['HubSpot', 'CRM & Inbound', 'hub'], ['Salesforce', 'Enterprise CRM', 'cloud'], ['GoHighLevel', 'Snapshot & CRM', 'rocket'], ['Zapier', 'Custom Webhooks', 'bolt'], ['Make', 'Complex Logic', 'grid'], ['WhatsApp', 'Business API', 'chat'],
  ['Pipedrive', 'Sales Pipeline', 'funnel'], ['ActiveCampaign', 'Omnichannel', 'mail'], ['Twilio', 'SMS & Voice AI', 'chat'], ['Calendly', 'Auto Booking', 'calendar'], ['Zoho CRM', 'CRM & Cloud Apps', 'grid'], ['Custom APIs', 'REST & Webhooks', 'code'],
];
const COSTS = [
  ['Missed Inquiries', 'After-hours calls, unmonitored social DMs, and web forms that sit unanswered mean prospects move on to competitors.', 'phone'],
  ['Delayed Follow-Ups', 'Manual outreach takes hours or days. By the time your team responds, the prospect’s initial buying intent has faded.', 'clock'],
  ['Unconverted Old Leads', 'Hundreds of past inquiries sit dormant in spreadsheets or CRMs with no structured re-engagement workflow.', 'users'],
  ['Disorganized Lead Management', 'Disconnected tools, scattered notes, and lack of pipeline visibility make it impossible to track where every lead stands.', 'layers'],
  ['Lost Appointment Opportunities', 'Friction-heavy scheduling, back-and-forth emails, and missing calendar reminders result in fewer booked calls and higher no-show rates.', 'calendar'],
];
const ENGINE = [
  ['1', 'Generate Leads', 'Attract high-intent prospects across search, social, and paid channels.', 'NEW LEADS', 'target'],
  ['2', 'Capture Leads', 'Centralize every form, call, and message into one unified CRM.', 'CRM CAPTURE', 'layers'],
  ['3', 'Nurture Prospects', 'Engage leads instantly with multi-channel SMS and email sequences.', 'AUTOMATED FOLLOW-UP', 'mail'],
  ['4', 'Recover Old & Missed Leads', 'Re-activate dormant contacts and missed calls automatically.', 'LEAD RECOVERY', 'refresh'],
  ['5', 'Qualify With AI', 'Conversational AI agents ask qualifying questions 24/7.', 'AI QUALIFICATION', 'spark'],
  ['6', 'Book Appointments', 'Qualified prospects self-schedule directly onto your team’s calendar.', 'BOOKED APPOINTMENTS', 'calendar'],
];
const JOURNEY = [
  ['hourglass', '1. Inactive / Missed Lead', 'Dormant contact or unanswered inquiry in your CRM'],
  ['chat', '2. Automated Re-Engagement', 'Personalized, human-like check-in via SMS, WhatsApp, or Email'],
  ['spark', '3. AI Qualification', 'AI agent answers questions and confirms current interest'],
  ['calendar', '4. Booked Appointment', 'Recovered prospect scheduled directly on your calendar'],
];
const ALWAYS = [
  ['bolt', 'Respond to Inquiries Instantly', 'Engage every lead within seconds across web chat, SMS, WhatsApp, and social channels.'],
  ['sliders', 'Qualify Leads Automatically', 'Gather key prospect details, budget, and timeline before your sales team ever steps in.'],
  ['chat', 'Manage Conversations', 'Handle FAQs, objections, and routing with context-aware conversational AI.'],
  ['calendar', 'Schedule & Follow Up', 'Book appointments directly on your calendar and send automated reminders to eliminate no-shows.'],
];
const FOCUS = [
  ['spark', 'Conversational AI Agents', '24/7 instant, human-like response across web chat, SMS, WhatsApp, and social media channels without human delays.', 'clock', '< 5s Response Time'],
  ['target', 'Autonomous Qualification', 'Dynamic question flows evaluate intent, budget, and readiness in real time, filtering out unqualified inquiries instantly.', 'check', 'Real-Time Scoring'],
  ['refresh', 'Smart Nurture & Recovery', 'Context-aware multi-channel follow-ups and missed-call text-backs that reactivate cold prospects and drive decisive action.', 'refresh', 'Zero Opportunity Loss'],
  ['calendar', 'Calendar Self-Booking', 'Frictionless scheduling embedded right into conversations, syncing with rep calendars and firing automated reminder sequences.', 'layers', 'Direct CRM Sync'],
];
const METHOD = [['01', 'Discover', 'We audit your current lead flow, CRM setup, and bottlenecks to identify missed opportunities.'], ['02', 'Strategize', 'We design a custom lead-to-appointment blueprint tailored to your sales cycle and goals.'], ['03', 'Implement', 'We build, integrate, and test your AI agents, CRM workflows, and booking pipelines.'], ['04', 'Optimize', 'We monitor performance, refine messaging, and continuously improve conversion rates.']];
const WHY = [
  ['hub', 'Connected Lead & Conversion Systems', 'Unified marketing, CRM, and AI automation working together as one cohesive engine.'],
  ['spark', 'Intelligent Automation', 'Smart workflows and AI agents that handle inquiries with speed and accuracy.'],
  ['refresh', 'Lead Follow-Up & Recovery', 'Dedicated systems to nurture new prospects and reactivate dormant database leads.'],
  ['code', 'CRM & Workflow Integration', 'Seamless connectivity across GoHighLevel, HubSpot, Salesforce, Zapier, and Make.'],
  ['calendar', 'Appointment-Focused Solutions', 'Every workflow is engineered with one clear goal: more qualified booked calls.'],
  ['sliders', 'Business-Specific Strategies', 'Tailored automation architectures built around your exact industry and customer journey.'],
];
export const FAQ = [
  ['How does Resolvix AI help generate and convert more leads?', 'Resolvix AI connects lead generation, CRM capture, AI qualification, nurturing and appointment booking into one automated system, so more inquiries get a fast response and more qualified prospects end up as booked appointments.'],
  ['How does missed and old lead recovery work?', 'Automated recovery workflows reconnect with old inquiries, unresponsive prospects, missed calls (with instant SMS text-back) and leads who never booked. A personalized check-in goes out by SMS, WhatsApp or email, an AI agent confirms interest, and interested prospects book directly on your calendar.'],
  ['Which CRMs and platforms do you integrate with?', 'GoHighLevel, HubSpot, Salesforce, Pipedrive, ActiveCampaign, Zoho CRM, Zapier, Make, Twilio, Calendly, the WhatsApp Business API, and custom APIs through REST and webhooks.'],
  ['What is an AI receptionist and how does it work?', 'An AI receptionist answers calls and messages for your business, replies instantly, asks qualifying questions and books appointments on your calendar. It works around the clock and hands over to your team when a person is needed. Learn more about our <a href="/ai-receptionist">AI receptionist</a>.'],
  ['Can an AI employee for my business answer calls, WhatsApp and Instagram messages?', 'Yes. We connect voice, WhatsApp, Instagram, Facebook Messenger, SMS and web chat to one AI agent that follows your rules and passes complex requests to your team, within each platform\'s messaging policies.'],
  ['How much does AI automation cost?', 'Pricing depends on the channels, volume and integrations you need, so we scope your project on a free strategy call and give a clear quote with no hidden fees.'],
  ['How long does it take to launch my automation system?', 'A typical deployment takes about two weeks: custom blueprint setup, multichannel workflow stress-testing and staff onboarding.'],
];
const INDUSTRY_CARDS = [
  ['pin', 'Real Estate AI Automation', 'Capture property leads, qualify buyers and book viewings automatically.', '/real-estate-ai-automation'],
  ['dental', 'AI Receptionist for Dental Clinics', 'Answer patient enquiries, book appointments and cut missed calls.', '/dental-clinics'],
  ['home', 'Home Service Businesses', 'Missed call text back, quote follow-up and automatic job booking.', '/home-services'],
  ['dumbbell', 'Gym Lead Automation', 'Book free trials and follow up every membership enquiry.', '/gyms-and-fitness'],
];
const TRUST = [
  ['shield', 'Zero Downtime Guarantee', '99.9% uptime SLA with active monitoring, continuous failover routing, and instant automated alert protocols.', 'clock', '99.9% Uptime SLA'],
  ['lock', 'End-to-End Encryption', 'SOC-2 aligned standards, securely vaulted API keys, GDPR-compliant handling, and privacy-first CRM integration.', 'shield', 'Bank-Grade Data Privacy'],
  ['bolt', 'Rapid 14-Day Deployment', 'Complete custom blueprint setup, multichannel workflow stress-testing, and staff onboarding in under two weeks.', 'cloud', 'Fast Production Rollout'],
  ['headset', 'Dedicated Growth Partner', 'Direct Slack or WhatsApp channel with your certified automation architect for continuous prompt and flow optimization.', 'chat', 'Direct Architect Access'],
];
const G = (t) => { const w = t.split(' '); return <>{w.slice(0, -2).join(' ')} <span className="gt">{w.slice(-2).join(' ')}</span></>; };
const Head = ({ pill, title, sub, tone, children }) => (
  <Reveal className="section-head">
    <span className={`pill${tone ? ` pill--${tone}` : ''}`}>{pill}</span>
    <h2>{children || G(title)}</h2>
    {sub ? <p>{sub}</p> : null}
  </Reveal>
);

export default function HomePage() {
  return (
    <>
      {/* 1. HERO */}
      <section className="hero">
        <Backdrop />
        <div className="container hero__grid">
          <div className="hero-in">
            <span className="pill">AI Solutions, Marketing &amp; Automation</span>
            <h1>AI Automation Agency That Turns More Leads Into <span className="gt">Booked Appointments</span></h1>
            <p className="hero__text">From generating new leads to recovering missed opportunities, nurturing old prospects and booking appointments, Resolvix AI, an AI automation agency, helps businesses build a smarter customer acquisition system with an AI receptionist, automated follow-up and CRM workflows.</p>
            <div className="btn-row">
              <Link className="btn btn-grad btn-lg" href="/contact#booking">Book a Free Strategy Call <Icon name="arrow" /></Link>
              <Link className="btn btn-ghost btn-lg" href="/our-services">Explore Our Solutions</Link>
            </div>
            <div className="hero-trust"><span><Icon name="clock" />24/7 Available</span><span><Icon name="hub" />All Channels Covered</span><span><Icon name="bolt" />Live In Under 30 Days</span></div>
          </div>
          <DashboardScene />
        </div>
      </section>

      {/* 2. INTEGRATIONS */}
      <section className="section" style={{ paddingBlock: '3.5rem', background: '#fff', borderBlock: '1px solid var(--line)' }}>
        <div className="container">
          <Reveal className="split" style={{ marginBottom: '1.5rem' }}>
            <div><span className="pill">Native Ecosystem Connectivity</span><h2 style={{ fontSize: 'clamp(1.4rem,2.6vw,1.9rem)', marginTop: '.8rem' }}>Seamless CRM, Messaging &amp; Automation Integrations</h2></div>
            <p style={{ color: 'var(--muted)', maxWidth: '26rem' }}>Plug Resolvix directly into your tech stack without disrupting ongoing sales or lead pipelines.</p>
          </Reveal>
          <div className="int-grid">
            {INTEGRATIONS.map(([n, s, ic], i) => <Reveal key={n} delay={(i % 6) * 0.05} className="int"><span className="card__ico"><Icon name={ic} /></span><div><b>{n}</b><small>{s}</small></div></Reveal>)}
          </div>
        </div>
      </section>

      {/* 3. COST OF MANUAL OPERATIONS */}
      <section className="section">
        <div className="container">
          <Head pill="The Cost of Manual Operations" tone="red" sub="Generating interest is only half the battle. Without an automated, connected system, valuable opportunities slip through the cracks every single day.">Why Businesses Need a <span className="gt">Structured Lead Conversion System</span></Head>
          <div className="grid grid--3">
            {COSTS.map(([t, d, ic], i) => <Reveal key={t} delay={(i % 3) * 0.08} className="rvcard"><article className="card"><span className="card__ico" style={{ background: 'var(--red-bg)', color: 'var(--red)', borderColor: '#f5d3d5' }}><Icon name={ic} /></span><h3>{t}</h3><p>{d}</p></article></Reveal>)}
          </div>
        </div>
      </section>

      {/* 4. ENGINE */}
      <section className="section section--tint">
        <div className="container">
          <Head pill="Central Conversion Architecture" sub="We help businesses generate new leads, recover missed opportunities, nurture existing prospects and convert more leads into booked appointments."><span className="gt">Our Connected Lead-to-Appointment Engine</span></Head>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(10.5rem,1fr))' }}>
            {ENGINE.map(([n, t, d, tag, ic], i) => (
              <Reveal key={t} delay={i * 0.07} className="rvcard">
                <article className="card" style={i === 5 ? { background: 'var(--grad-diag)', color: '#fff', borderColor: 'transparent' } : undefined}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}><span className="card__num" style={{ margin: 0, ...(i === 5 ? { background: '#fff', color: 'var(--ink)' } : {}) }}>{n}</span><span style={{ width: 20, height: 20, color: i === 5 ? '#fff' : 'var(--blue)' }}><Icon name={ic} /></span></div>
                  <h3 style={i === 5 ? { color: '#fff' } : undefined}>{t}</h3>
                  <p style={i === 5 ? { color: '#eaf6e2' } : undefined}>{d}</p>
                  <span className="card__kicker" style={i === 5 ? { color: '#fff' } : undefined}>{tag}</span>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. REACTIVATION */}
      <section className="section">
        <div className="container split">
          <Reveal className="stack">
            <span className="pill pill--green">Database Reactivation</span>
            <h2>Your Next Customer Might <span className="gt" style={{ background: 'none', color: 'var(--blue)', WebkitTextFillColor: 'var(--blue)' }}>Already Be in Your Database.</span></h2>
            <p style={{ color: 'var(--muted)' }}>Before spending more on ads, unlock the revenue sitting in your existing CRM. Our automated recovery workflows reconnect with:</p>
            <ul className="checks">
              {['Old inquiries that never received a proper follow-up', 'Unresponsive prospects who went quiet mid-conversation', 'Missed phone calls with instant automated SMS text-back', 'Leads who clicked or inquired but never booked a call', 'Previous customers ready for repeat services or referrals'].map((t) => <li key={t}><span style={{ color: 'inherit', fontSize: 'inherit' }}>{t}</span></li>)}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="journey">
            <p className="journey__label">AUTOMATED RECOVERY JOURNEY</p>
            {JOURNEY.map(([ic, t, d], i) => (
              <div key={t}>
                <div className={`jstep${i === 3 ? ' jstep--last' : ''}`}><span className="card__ico"><Icon name={ic === 'hourglass' ? 'clock' : ic} /></span><div><strong>{t}</strong><small>{d}</small></div></div>
                {i < 3 ? <span className="jarrow"><Icon name="chevron" /></span> : null}
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 6. ALWAYS-ON (dark) */}
      <section className="section section--dark on-dark">
        <div className="container split">
          <div className="stack">
            <Reveal><span className="pill">Always-On Operations</span></Reveal>
            <Reveal><h2 style={{ fontSize: 'clamp(1.9rem,4vw,3rem)' }}><span className="gt">AI-Powered Business Automation That Works 24/7</span></h2></Reveal>
            <Reveal><p style={{ color: '#b4c4d6', fontSize: '1.05rem' }}>Free your team from repetitive manual tasks. Our intelligent AI agents and smart workflows operate around the clock to keep your pipeline moving.</p></Reveal>
            <Reveal><Scene kind="workflow" /></Reveal>
          </div>
          <div className="grid grid--2">
            {ALWAYS.map(([ic, t, d], i) => <Reveal key={t} delay={i * 0.08} className="rvcard"><article className="card"><span className="card__ico"><Icon name={ic} /></span><h3>{t}</h3><p>{d}</p></article></Reveal>)}
          </div>
        </div>
      </section>

      {/* 7. SPECIALIZED FOCUS */}
      <section className="section">
        <div className="container">
          <Head pill="Specialized Focus" sub="One unified, intelligent system designed to capture, qualify, nurture, and convert inquiries into booked appointments on 100% autopilot.">An AI Employee for Business That <span className="gt">Converts Leads 24/7</span></Head>
          <div className="grid grid--4">
            {FOCUS.map(([ic, t, d, ic2, foot], i) => <Reveal key={t} delay={i * 0.08} className="rvcard"><article className="card"><span className="card__ico"><Icon name={ic} /></span><h3>{t}</h3><p>{d}</p><p style={{ borderTop: '1px solid var(--line)', paddingTop: '.8rem', marginTop: '1rem', color: 'var(--blue)', fontWeight: 800, fontSize: '.78rem', display: 'flex', gap: '.5rem', alignItems: 'center' }}><span style={{ width: 16, height: 16 }}><Icon name={ic2} /></span>{foot}</p></article></Reveal>)}
          </div>
          <Reveal className="btn-row" style={{ justifyContent: 'center', alignItems: 'center', marginTop: '2.5rem' }}>
            <Link className="btn btn-grad btn-lg" href="/ai-receptionist">See AI Automation in Action <Icon name="arrow" /></Link>
            <span className="btn btn-ghost" style={{ cursor: 'default' }}><b>99.4% Qualification Accuracy</b>&nbsp;Across All Deployments</span>
          </Reveal>
        </div>
      </section>

      {/* 8. METHODOLOGY */}
      <section className="section section--tint">
        <div className="container">
          <Head pill="Our Methodology" sub="A structured, transparent approach to building your automated lead conversion system.">How Our <span className="gt">AI Automation Process Works</span></Head>
          <div className="grid grid--4">
            {METHOD.map(([n, t, d], i) => <Reveal key={t} delay={i * 0.08} className="rvcard"><article className="card"><span className="card__num">{n}</span><h3>{t}</h3><p>{d}</p></article></Reveal>)}
          </div>
        </div>
      </section>

      {/* 9. WHY */}
      <section className="section">
        <div className="container">
          <Head pill="The Resolvix Advantage"><>Why Businesses Choose <span className="gt" style={{ background: 'none', color: 'var(--blue)', WebkitTextFillColor: 'var(--blue)' }}>Resolvix AI</span></></Head>
          <div className="grid grid--3">
            {WHY.map(([ic, t, d], i) => <Reveal key={t} delay={(i % 3) * 0.08} className="rvcard"><article className="card"><span className="card__ico"><Icon name={ic} /></span><h3>{t}</h3><p>{d}</p></article></Reveal>)}
          </div>
        </div>
      </section>

      {/* 10. TESTIMONIALS */}
      <section className="section section--tint">
        <div className="container">
          <Head pill="Client Feedback" tone="green" sub="Real feedback from businesses we’ve helped transform with intelligent automation.">Client Feedback &amp; <span className="gt">Featured Solutions</span></Head>
          <Reveal><Testimonials /></Reveal>
        </div>
      </section>

      {/* INDUSTRIES */}
      <section className="section section--tint">
        <div className="container">
          <Head pill="Industries We Serve" sub="Purpose-built AI receptionist and lead follow-up systems for businesses that run on enquiries and appointments.">AI Automation for <span className="gt">Appointment-Based Businesses</span></Head>
          <div className="grid grid--4">
            {INDUSTRY_CARDS.map(([ic, t, d, href], i) => <Reveal key={t} delay={i * 0.08} className="rvcard"><article className="card"><span className="card__ico"><Icon name={ic} /></span><h3><Link href={href}>{t}</Link></h3><p>{d}</p></article></Reveal>)}
          </div>
        </div>
      </section>

      {/* 11. FAQ */}
      <section className="section">
        <div className="container">
          <Head pill="Common Questions"><>Frequently Asked <span className="gt">Questions</span></></Head>
          <div className="faq">
            {FAQ.map(([q, a], i) => (
              <Reveal as="details" key={q} delay={i * 0.06}>
                <summary>{q}<Icon name="chevron" /></summary>
                <div className="ans" dangerouslySetInnerHTML={{ __html: a }} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 12. CTA band */}
      <section className="cta-band on-dark">
        <span className="hero-cubes" aria-hidden="true"><i /><i /><i /></span>
        <div className="container">
          <Reveal className="cta-box">
            <h2>Stop Losing Leads. <span className="gt">Start Booking More Opportunities.</span></h2>
            <p>Let’s build an intelligent lead conversion system that helps your business capture, nurture and convert more opportunities.</p>
            <div className="btn-row"><Link className="btn btn-grad btn-lg" href="/contact#booking">Book Your Free Strategy Call <Icon name="arrow" /></Link></div>
          </Reveal>
        </div>
      </section>

      {/* 13. ENTERPRISE-GRADE */}
      <section className="section">
        <div className="container">
          <Head pill="Enterprise-Grade Confidence" sub="Engineered for scaling businesses that cannot afford missed appointments, lost leads, or system outages.">Guaranteed System Performance &amp; <span className="gt">Peace of Mind</span></Head>
          <div className="grid grid--4">
            {TRUST.map(([ic, t, d, ic2, foot], i) => <Reveal key={t} delay={i * 0.08} className="rvcard"><article className="card"><span className="card__ico"><Icon name={ic} /></span><h3>{t}</h3><p>{d}</p><p style={{ borderTop: '1px solid var(--line)', paddingTop: '.8rem', marginTop: '1rem', color: 'var(--blue)', fontWeight: 800, fontSize: '.78rem', display: 'flex', gap: '.5rem', alignItems: 'center' }}><span style={{ width: 16, height: 16 }}><Icon name={ic2} /></span>{foot}</p></article></Reveal>)}
          </div>
        </div>
      </section>
    </>
  );
}
