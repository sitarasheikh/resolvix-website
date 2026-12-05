import Link from 'next/link';
import Icon from './Icon';
import { Logo } from './Header';
import { SITE } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="site-footer on-dark">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo dark />
          <p>Resolvix AI helps businesses automate their operations with AI-powered solutions, smart workflows, AI agents, and GoHighLevel automation. We help businesses save time, capture more leads, and grow efficiently.</p>
          <ul className="social" aria-label="Social media">
            {SITE.social.map((s) => <li key={s.name}><a href={s.href} aria-label={s.name} target="_blank" rel="noopener noreferrer"><Icon name={s.icon} /></a></li>)}
          </ul>
        </div>
        <div className="footer-col">
          <h2>Services</h2>
          <ul>
            <li><Link href="/lead-generation">Lead Generation</Link></li>
            <li><Link href="/ai-receptionist">AI Receptionist</Link></li>
            <li><Link href="/ai-receptionist/voice-ai">Voice AI</Link></li>
            <li><Link href="/ai-receptionist/conversational-ai">Conversational AI</Link></li>
            <li><Link href="/crm-automation">CRM &amp; Automation</Link></li>
            <li><Link href="/lead-to-appointment-system">Lead-to-Appointment System</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h2>Company</h2>
          <ul>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/our-services">Services</Link></li>
            <li><Link href="/portfolio">Case Studies</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h2>Contact</h2>
          <ul className="footer-contact">
            <li><Icon name="mail" /><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><Icon name="calendar" /><Link href="/contact#booking">Book Strategy Call</Link></li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>Copyright © 2026 Resolvix AI. All rights reserved.</p>
        <ul><li><Link href="/privacy-policy">Privacy Policy</Link></li><li><Link href="/terms-and-conditions">Terms &amp; Conditions</Link></li></ul>
      </div>
    </footer>
  );
}
