'use client';
import { useEffect, useRef, useState } from 'react';

/** Counts a leading number up when it scrolls into view, e.g. "50+", "80%", "5x", "<60s". */
export default function Counter({ value }) {
  const m = String(value).match(/^([^0-9]*)([0-9]+)(.*)$/);
  const ref = useRef(null);
  const [n, setN] = useState(m ? Number(m[2]) : 0);
  useEffect(() => {
    if (!m || !ref.current || !('IntersectionObserver' in window)) return;
    const end = Number(m[2]); setN(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const tick = (t) => { const p = Math.min(1, (t - t0) / 1200); setN(Math.round(end * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [value]);
  if (!m) return <span>{value}</span>;
  return <span ref={ref}>{m[1]}{n}{m[3]}</span>;
}
