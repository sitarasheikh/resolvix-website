'use client';
import { useRef } from 'react';

/** Mouse-driven 3D tilt: sets --rx / --ry CSS variables that the scenes use to rotate. */
export default function Tilt({ className = '', children, max = 10, label }) {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current;
    if (!el || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', `${(x * max * 1.6).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-y * max).toFixed(2)}deg`);
  };
  const leave = () => { const el = ref.current; if (el) { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); } };
  return <div ref={ref} className={className} role={label ? 'img' : undefined} aria-label={label} onPointerMove={move} onPointerLeave={leave}>{children}</div>;
}
