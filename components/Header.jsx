'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from './Icon';
import { SERVICES, SERVICE_PATHS } from '@/lib/site';

export function Logo({ dark }) {
  return (
    <Link href="/" className={`logo${dark ? ' on-dark' : ''}`} aria-label="Resolvix AI, home">
      <img src="/images/icon-192.png" width="40" height="40" alt="" />
      <span>RESOLVIX <b>AI</b></span>
    </Link>
  );
}

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState(false);
  const [sub2, setSub2] = useState(false);
  const [closed, setClosed] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const first = useRef(true);
  useEffect(() => {
    setOpen(false); setSub(false); setSub2(false);
    if (first.current) { first.current = false; return; }
    setClosed(true); // after navigating, keep the dropdown shut until the pointer leaves
  }, [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') { setOpen(false); setSub(false); setSub2(false); } };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, []);

  const cur = (href) => (path === href ? 'page' : undefined);
  const services = path === '/our-services' || SERVICE_PATHS.includes(path);
  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container header-inner">
        <Logo />
        <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="nav-panel" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
        <div className={`nav-panel${open ? ' is-open' : ''}`} id="nav-panel">
          <nav aria-label="Primary">
            <ul className="nav-list">
              <li><Link className="nav-link" href="/" aria-current={cur('/')}>Home</Link></li>
              <li><Link className="nav-link" href="/about" aria-current={cur('/about')}>About</Link></li>
              <li className={`has-sub${closed ? ' is-closed' : ''}`} onMouseLeave={() => setClosed(false)} onClick={(e) => { if (e.target.closest && e.target.closest('a')) { setClosed(true); setSub(false); setSub2(false); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } }}>
                <div className="sub-row">
                  <Link className="nav-link" href="/our-services" aria-current={services ? 'page' : undefined}>Services</Link>
                  <button type="button" className="sub-toggle" aria-expanded={sub} aria-controls="sub-services" aria-label="Show Services submenu" onClick={() => setSub(!sub)}><Icon name="chevron" /></button>
                </div>
                <ul className={`sub${sub ? ' is-open' : ''}`} id="sub-services">
                  {SERVICES.map((s) => (
                    s.children ? (
                      <li key={s.href} className="has-sub2">
                        <div className="sub-row sub-row--2">
                          <Link href={s.href} aria-current={cur(s.href)}>{s.label}</Link>
                          <button type="button" className="sub-toggle sub-toggle--2" aria-expanded={sub2} aria-label={`Show ${s.label} submenu`} onClick={() => setSub2(!sub2)}><Icon name="chevron" /></button>
                        </div>
                        <ul className={`sub2${sub2 ? ' is-open' : ''}`}>
                          {s.children.map((c) => <li key={c.href}><Link href={c.href} aria-current={cur(c.href)}>{c.label}</Link></li>)}
                        </ul>
                      </li>
                    ) : <li key={s.href}><Link href={s.href} aria-current={cur(s.href)}>{s.label}</Link></li>
                  ))}
                </ul>
              </li>
              <li><Link className="nav-link" href="/portfolio" aria-current={cur('/portfolio')}>Case Studies</Link></li>
              <li><Link className="nav-link" href="/contact" aria-current={cur('/contact')}>Contact</Link></li>
            </ul>
          </nav>
          <Link className="btn btn-grad header-cta" href="/contact#booking">Book a Free Strategy Call</Link>
        </div>
      </div>
    </header>
  );
}
