import Link from 'next/link';
import { Backdrop } from '@/components/Hero';

export const metadata = { title: { absolute: 'Page not found | Resolvix AI' }, robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <section className="hero">
      <Backdrop />
      <div className="container notfound hero-in" style={{ position: 'relative', zIndex: 2 }}>
        <span className="pill pill--red">Error 404</span>
        <h1>Page <span className="gt">not found</span></h1>
        <p className="hero__text" style={{ marginInline: 'auto' }}>The page you are looking for does not exist or has moved.</p>
        <div className="btn-row" style={{ justifyContent: 'center' }}><Link className="btn btn-grad btn-lg" href="/">Go to Home</Link><Link className="btn btn-ghost btn-lg" href="/contact">Contact Us</Link></div>
      </div>
    </section>
  );
}
