'use client';
/* Advanced 3D scenes for the service pages.
   - FunnelScene / SphereScene: real 3D projection on <canvas> (perspective camera, depth sorting, pointer parallax)
   - VoiceCallScene / OmniScene: scripted CSS-3D scenes driven by a small timeline
   - CrmScene / SystemScene: layered CSS-3D scenes (pure CSS animation)
   All scenes pause when off-screen and respect prefers-reduced-motion. */
import { useEffect, useRef, useState } from 'react';
import Tilt from '../Tilt';
import Icon from '../Icon';

const TAU = Math.PI * 2;
const BLUE = [91, 184, 240], GREEN = [143, 211, 106], TEAL = [42, 157, 143], WHITE = [255, 255, 255], GREY = [140, 160, 182];
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a, b, u) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * u));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- tiny 3D camera: yaw + pitch rotation, perspective divide ---------- */
function project(S, yaw, pitch, x, y, z, oy = 0) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
  const k = 4.6 / (4.6 + z2);
  const sc = Math.min(S.w, S.h) * 0.215;
  return { x: S.w * 0.5 + x1 * sc * k, y: S.h * (0.5 + oy) + y2 * sc * k, k, z: z2 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

/* ---------- shared canvas loop (resize, DPR cap, pause off-screen, reduced motion) ---------- */
function useCanvasScene(ref, make) {
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return undefined;
    const ctx = cv.getContext('2d');
    if (!ctx) return undefined;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = { w: 0, h: 0, px: 0, py: 0, tx: 0, ty: 0 };
    const scene = make(S, cv);
    let raf = 0, last = 0, t = 0, visible = true;
    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      S.w = r.width; S.h = r.height;
      cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) scene.frame(ctx, S, 4, 0);
    };
    const onMove = (e) => { const r = cv.getBoundingClientRect(); S.tx = (e.clientX - r.left) / r.width - 0.5; S.ty = (e.clientY - r.top) / r.height - 0.5; };
    const onLeave = () => { S.tx = 0; S.ty = 0; };
    const loop = (now) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now; t += dt;
      S.px += (S.tx - S.px) * 0.06; S.py += (S.ty - S.py) * 0.06;
      scene.frame(ctx, S, t, dt);
      raf = requestAnimationFrame(loop);
    };
    resize();
    if (scene.warm) scene.warm(S);
    const ro = new ResizeObserver(resize); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(loop); }
    }, { threshold: 0.05 });
    io.observe(cv);
    const host = cv.parentElement;
    host.addEventListener('pointermove', onMove); host.addEventListener('pointerleave', onLeave);
    if (reduce) scene.frame(ctx, S, 4, 0); else { last = performance.now(); raf = requestAnimationFrame(loop); }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/* ---------- interval that only runs while the scene is on screen ---------- */
function useTicker(ms, mod, rootRef) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let id = 0;
    const start = () => { if (!id) id = setInterval(() => setN((v) => (v + 1) % mod), ms); };
    const stop = () => { clearInterval(id); id = 0; };
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) { start(); return stop; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); else stop(); }, { threshold: 0.1 });
    io.observe(el);
    return () => { stop(); io.disconnect(); };
  }, [ms, mod, rootRef]);
  return [n, setN];
}

/* =====================================================================
   1. LEAD GENERATION: 3D demand funnel
   Leads from five channels spiral down a glass funnel, unqualified ones
   fall away at the filter ring, qualified ones land as booked appointments.
   ===================================================================== */
const CHANNELS = ['Meta Ads', 'Google Ads', 'SEO', 'Cold Email', 'LinkedIn'];
const FY0 = -1.25, FY1 = 1.05;
const funnelR = (y) => { const u = clamp((y - FY0) / (FY1 - FY0), 0, 1); return 0.2 + 1.1 * Math.pow(1 - u, 1.55); };

function makeFunnel(S, cv) {
  const parts = [];
  let booked = 0, flash = 0;
  const spawn = (p, early) => {
    p.u = early ? Math.random() * 1.15 - 0.25 : -0.28 - Math.random() * 0.15;
    p.a = Math.random() * TAU; p.off = 0.25 + Math.random() * 0.7; p.sp = 0.1 + Math.random() * 0.08;
    p.col = [BLUE, GREEN, TEAL, WHITE, mix(BLUE, WHITE, 0.4)][(Math.random() * 5) | 0];
    p.fail = Math.random() < 0.42; p.out = 0; p.alive = true; p.px = null; p.py = null; p.size = 1.4 + Math.random() * 1.6;
    return p;
  };
  for (let i = 0; i < 64; i++) parts.push(spawn({}, true));
  const counter = cv.parentElement.querySelector('[data-count]');
  const step = (dt) => {
    for (const p of parts) {
      p.u += dt * p.sp;
      p.a += dt * (1.1 + 3.4 * clamp(p.u, 0, 1));
      if (p.fail && p.u > 0.55) p.out += dt * 1.1;
      if (p.u >= 1 || p.out > 1) {
        if (!(p.fail && p.out > 0)) { booked++; flash = 1; if (counter) counter.textContent = String(128 + booked); }
        spawn(p, false);
      }
    }
  };
  return {
    warm() { for (let i = 0; i < 90; i++) step(0.05); },
    frame(ctx, S2, t, dt) {
      step(dt);
      flash = Math.max(0, flash - dt * 1.8);
      const yaw = t * 0.28 + S2.px * 1.2, pitch = 0.42 + S2.py * 0.35;
      const P = (x, y, z) => project(S2, yaw, pitch, x, y, z, 0.02);
      ctx.clearRect(0, 0, S2.w, S2.h);
      ctx.globalCompositeOperation = 'lighter';
      // glow under the funnel
      const g = P(0, 1.3, 0);
      const rg = ctx.createRadialGradient(g.x, g.y, 2, g.x, g.y, S2.w * 0.3);
      rg.addColorStop(0, rgba(GREEN, 0.22 + flash * 0.35)); rg.addColorStop(1, rgba(GREEN, 0));
      ctx.fillStyle = rg; ctx.fillRect(0, 0, S2.w, S2.h);
      // funnel rings + ribs
      const rings = 13, seg = 56;
      for (let r = 0; r <= rings; r++) {
        const u = r / rings, y = FY0 + u * (FY1 - FY0), R = funnelR(y);
        const col = mix(BLUE, GREEN, Math.pow(u, 1.2));
        ctx.beginPath();
        for (let s = 0; s <= seg; s++) { const a = (s / seg) * TAU, q = P(Math.cos(a) * R, y, Math.sin(a) * R); if (s) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }
        ctx.strokeStyle = rgba(col, r === 7 ? 0.95 : 0.34); ctx.lineWidth = r === 7 ? 2 : 1; ctx.stroke();
      }
      for (let b = 0; b < 20; b++) {
        const a = (b / 20) * TAU;
        ctx.beginPath();
        for (let r = 0; r <= rings; r++) { const y = FY0 + (r / rings) * (FY1 - FY0), R = funnelR(y), q = P(Math.cos(a) * R, y, Math.sin(a) * R); if (r) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }
        ctx.strokeStyle = rgba(BLUE, 0.13); ctx.lineWidth = 1; ctx.stroke();
      }
      // particles (depth sorted)
      const pts = [];
      for (const p of parts) {
        const y = FY0 + clamp(p.u, -0.4, 1.05) * (FY1 - FY0);
        const R = funnelR(clamp(y, FY0, FY1)) * (p.u < 0 ? 1.1 : p.off) * (1 + p.out * 1.4);
        const q = P(Math.cos(p.a) * R, y + p.out * 0.35, Math.sin(p.a) * R);
        pts.push({ p, q });
      }
      pts.sort((a, b) => b.q.z - a.q.z);
      for (const { p, q } of pts) {
        const col = p.out > 0 ? mix(p.col, GREY, clamp(p.out * 2, 0, 1)) : p.col;
        const al = clamp(1 - p.out, 0, 1) * clamp((p.u + 0.3) * 4, 0, 1);
        if (p.px !== null) { ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(q.x, q.y); ctx.strokeStyle = rgba(col, 0.35 * al); ctx.lineWidth = 1.2 * q.k; ctx.stroke(); }
        p.px = q.x; p.py = q.y;
        ctx.beginPath(); ctx.arc(q.x, q.y, p.size * 3.2 * q.k, 0, TAU); ctx.fillStyle = rgba(col, 0.14 * al); ctx.fill();
        ctx.beginPath(); ctx.arc(q.x, q.y, p.size * 1.15 * q.k, 0, TAU); ctx.fillStyle = rgba(col, 0.95 * al); ctx.fill();
      }
      // landing disc
      const d0 = P(0, 1.18, 0);
      for (let i = 0; i < 3; i++) {
        const rr = (0.3 + i * 0.22 + ((t * 0.5 + i * 0.33) % 1) * 0.1), ring = [];
        ctx.beginPath();
        for (let s = 0; s <= 40; s++) { const a = (s / 40) * TAU, q = P(Math.cos(a) * rr, 1.18, Math.sin(a) * rr); if (s) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }
        ctx.strokeStyle = rgba(GREEN, 0.28 + flash * 0.4 - i * 0.07); ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(d0.x, d0.y, 4 + flash * 6, 0, TAU); ctx.fillStyle = rgba(GREEN, 0.9); ctx.fill();
      // channel chips orbiting the top of the funnel
      ctx.globalCompositeOperation = 'source-over';
      const chips = CHANNELS.map((label, i) => {
        const a = t * 0.38 + (i / CHANNELS.length) * TAU, q = P(Math.cos(a) * 1.5, FY0 - 0.3 + Math.sin(a * 2 + i) * 0.04, Math.sin(a) * 1.5);
        return { label, q };
      }).sort((a, b) => b.q.z - a.q.z);
      for (const { label, q } of chips) {
        const kk = clamp(q.k, 0.82, 1.08), fs = Math.max(9, S2.w * 0.021) * kk;
        ctx.font = `700 ${fs}px Arial, Helvetica, sans-serif`;
        const w = ctx.measureText(label).width + fs * 1.9, h = fs * 2.1;
        ctx.globalAlpha = clamp(0.45 + q.k * 0.55 - (q.z > 0 ? 0.25 : 0), 0.35, 1);
        roundRect(ctx, q.x - w / 2, q.y - h / 2, w, h, h / 2);
        ctx.fillStyle = 'rgba(12,32,56,.82)'; ctx.fill();
        ctx.strokeStyle = rgba(BLUE, 0.6); ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#eaf4fb'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, q.x, q.y + 0.5);
        ctx.globalAlpha = 1;
      }
    },
  };
}

export function FunnelScene() {
  const ref = useRef(null);
  useCanvasScene(ref, makeFunnel);
  return (
    <Tilt className="scene scene--stage" max={4} label="3D illustration of a lead generation funnel: leads from Meta Ads, Google Ads, SEO, cold email and LinkedIn spiral down, unqualified leads fall away and qualified leads become booked appointments">
      <div className="stage fx">
        <canvas ref={ref} aria-hidden="true" />
        <div className="stage__tag stage__tag--tl"><Icon name="target" /><span>Leads captured</span><b data-count>128</b></div>
        <div className="stage__tag stage__tag--br"><Icon name="calendar" /><span>Qualified &amp; booked</span><i className="live" /></div>
        <div className="stage__label stage__label--l">Filter: right audience only</div>
      </div>
    </Tilt>
  );
}

/* =====================================================================
   2. AI RECEPTIONIST: voice-reactive AI orb with orbit rings
   ===================================================================== */
function makeSphere() {
  const N = 1100, pts = [];
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963; pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, lat: Math.asin(y), lon: th }); }
  const rings = [{ R: 1.62, tx: 1.15, tz: 0.35, sp: 0.5, c: BLUE }, { R: 1.92, tx: 0.55, tz: -0.7, sp: -0.38, c: GREEN }, { R: 2.2, tx: -0.35, tz: 0.9, sp: 0.28, c: TEAL }];
  const speech = (t) => 0.05 + 0.2 * Math.pow(Math.max(0, Math.sin(t * 1.9) * Math.sin(t * 0.71 + 1.2)), 1.3);
  return {
    frame(ctx, S, t) {
      const amp = speech(t);
      const yaw = t * 0.45 + S.px * 1.3, pitch = 0.3 + S.py * 0.4;
      const P = (x, y, z) => project(S, yaw, pitch, x, y, z, 0);
      ctx.clearRect(0, 0, S.w, S.h);
      ctx.globalCompositeOperation = 'lighter';
      const c = P(0, 0, 0);
      const rg = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, S.w * 0.36);
      rg.addColorStop(0, rgba(BLUE, 0.3 + amp * 0.5)); rg.addColorStop(0.55, rgba(GREEN, 0.07)); rg.addColorStop(1, rgba(BLUE, 0));
      ctx.fillStyle = rg; ctx.fillRect(0, 0, S.w, S.h);
      // radial voice waveform behind the orb
      const bars = 72, base = Math.min(S.w, S.h) * 0.355;
      for (let i = 0; i < bars; i++) {
        const a = (i / bars) * TAU, e = 0.35 + 0.65 * Math.abs(Math.sin(a * 3 + t * 4.2) * Math.cos(a * 5 - t * 2.6)), len = 4 + amp * 110 * e;
        ctx.beginPath(); ctx.moveTo(c.x + Math.cos(a) * base, c.y + Math.sin(a) * base); ctx.lineTo(c.x + Math.cos(a) * (base + len), c.y + Math.sin(a) * (base + len));
        ctx.strokeStyle = rgba(mix(BLUE, GREEN, (Math.sin(a + t) + 1) / 2), 0.55); ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke();
      }
      // orbit rings: tilted polylines with a satellite each
      const back = [], front = [];
      rings.forEach((rg2, ri) => {
        const ct = Math.cos(rg2.tx), st = Math.sin(rg2.tx), cz = Math.cos(rg2.tz), sz = Math.sin(rg2.tz);
        const at = (a) => { let x = Math.cos(a) * rg2.R, y = 0, z = Math.sin(a) * rg2.R; const y1 = y * ct - z * st, z1 = y * st + z * ct; const x2 = x * cz - y1 * sz, y2 = x * sz + y1 * cz; return P(x2, y2, z1); };
        ctx.beginPath();
        for (let s = 0; s <= 90; s++) { const q = at((s / 90) * TAU); if (s) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }
        ctx.strokeStyle = rgba(rg2.c, 0.28); ctx.lineWidth = 1; ctx.stroke();
        const sat = at(t * rg2.sp * 2 + ri * 2); (sat.z > 0 ? back : front).push({ q: sat, c: rg2.c });
      });
      // dots of the orb, displaced by the "voice"
      const dots = [];
      for (const p of pts) {
        const d = 1 + amp * (0.45 * Math.sin(3 * p.lon + t * 3.1) * Math.cos(2 * p.lat - t * 2.3) + 0.2 * Math.sin(5 * p.lat + t * 4));
        dots.push({ q: P(p.x * d, p.y * d, p.z * d), y: p.y });
      }
      dots.sort((a, b) => b.q.z - a.q.z);
      const sats = (list) => list.forEach(({ q, c: col }) => { ctx.beginPath(); ctx.arc(q.x, q.y, 9 * q.k, 0, TAU); ctx.fillStyle = rgba(col, 0.18); ctx.fill(); ctx.beginPath(); ctx.arc(q.x, q.y, 3.4 * q.k, 0, TAU); ctx.fillStyle = rgba(col, 1); ctx.fill(); });
      sats(back);
      for (const { q, y } of dots) {
        const col = mix(GREEN, BLUE, (y + 1) / 2), al = clamp(0.25 + (1 - q.z) * 0.3, 0.12, 0.95);
        ctx.beginPath(); ctx.arc(q.x, q.y, 1.25 * q.k + amp * 1.5, 0, TAU); ctx.fillStyle = rgba(col, al); ctx.fill();
      }
      sats(front);
    },
  };
}

export function SphereScene() {
  const ref = useRef(null);
  useCanvasScene(ref, makeSphere);
  return (
    <Tilt className="scene scene--stage" max={4} label="3D illustration of an AI receptionist orb reacting to a voice, with a phone call, a WhatsApp reply and a booked appointment around it">
      <div className="stage rs">
        <canvas ref={ref} aria-hidden="true" />
        <div className="stage__tag stage__tag--tl"><Icon name="phone" /><span>Incoming call</span><b>Answered</b></div>
        <div className="stage__tag stage__tag--tr"><Icon name="whatsapp" /><span>WhatsApp</span><b>Replied in 4s</b></div>
        <div className="stage__tag stage__tag--bl"><Icon name="calendar" /><span>Booked</span><b>Thu 10:30</b></div>
        <div className="stage__tag stage__tag--br"><Icon name="mail" /><span>Follow-up sent</span><i className="live" /></div>
      </div>
    </Tilt>
  );
}

/* =====================================================================
   3. VOICE AI: a live call is answered, qualified and booked
   ===================================================================== */
const CALL = [
  { at: 2, who: 'ai', text: 'Thanks for calling Bright Smile Dental. How can I help?' },
  { at: 5, who: 'caller', text: 'Hi, I’d like to book a check-up.' },
  { at: 7, who: 'ai', text: 'Of course. Do you prefer mornings or afternoons?' },
  { at: 9, who: 'caller', text: 'Thursday morning, if possible.' },
  { at: 11, who: 'ai', text: 'Thursday at 10:30 is open. Shall I book it?' },
  { at: 14, who: 'caller', text: 'Yes, please.' },
  { at: 15, who: 'ai', text: 'Done! Your check-up is booked. I’ve sent an SMS confirmation.' },
];
const CYCLE = 22;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const TIMES = ['09:30', '10:30', '11:30', '13:00'];
const BUSY = new Set(['0-1', '1-0', '1-2', '2-1', '3-0', '3-3', '4-2']);

export function VoiceCallScene() {
  const root = useRef(null);
  const [sec] = useTicker(1000, CYCLE, root);
  const phase = sec < 2 ? 'ring' : sec < 19 ? 'live' : 'done';
  const lines = CALL.filter((l) => l.at <= sec).slice(-3);
  const last = CALL.filter((l) => l.at <= sec).slice(-1)[0];
  const speaking = phase === 'live' && last && sec - last.at < 2 ? last.who : 'none';
  const t = Math.max(0, sec - 2), mm = `0${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const scanning = sec >= 10 && sec < 13, proposed = sec >= 11, booked = sec >= 15;
  return (
    <Tilt className="scene scene--stage" max={5} label="3D illustration of a Voice AI receptionist answering a phone call, checking the calendar and booking an appointment, then sending an SMS confirmation and updating the CRM">
      <div ref={root} className={`stage vc is-${phase} is-speak-${speaking}`}>
        <div className="vc__floor" aria-hidden="true">{Array.from({ length: 56 }, (_, i) => <i key={i} style={{ '--a': `${(360 / 56) * i}deg`, '--d': `${(i % 9) * -0.17}s` }} />)}</div>
        <div className="vc__rig">
          <div className="vc__phone">
            <div className="vc__notch" />
            {phase === 'ring' ? (
              <div className="vc__screen vc__screen--ring">
                <span className="vc__ping" /><span className="vc__ping vc__ping--2" />
                <span className="vc__avatar"><Icon name="phone" /></span>
                <strong>Incoming call</strong><small>New enquiry • Mobile</small>
                <div className="vc__btns"><i className="no"><Icon name="phone" /></i><i className="yes"><Icon name="phone" /></i></div>
              </div>
            ) : phase === 'live' ? (
              <div className="vc__screen vc__screen--live">
                <div className="vc__top"><span className="vc__ai"><Icon name="spark" /></span><div><strong>Resolvix Voice AI</strong><small>On call • {mm}</small></div></div>
                <div className="vc__wave" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ '--i': i, '--h': `${30 + ((i * 37) % 60)}%` }} />)}</div>
                <div className="vc__lines">{lines.map((l) => <p key={l.at} className={`vc__line vc__line--${l.who}`}><small>{l.who === 'ai' ? 'AI' : 'Caller'}</small>{l.text}</p>)}</div>
              </div>
            ) : (
              <div className="vc__screen vc__screen--done">
                <span className="vc__avatar vc__avatar--ok"><Icon name="check" /></span>
                <strong>Call completed</strong><small>Lead booked in 0:{String(Math.max(0, 15 - 2)).padStart(2, '0')}</small>
                <ul><li><span>Service</span><b>Check-up</b></li><li><span>When</span><b>Thu 10:30</b></li><li><span>Next step</span><b>Reminder queued</b></li></ul>
              </div>
            )}
          </div>
          <div className="vc__cal">
            <div className="vc__calhead"><Icon name="calendar" /><strong>This week</strong><small>Live calendar</small></div>
            <div className="vc__grid">
              {DAYS.map((d) => <span key={d} className="vc__day">{d}</span>)}
              {TIMES.map((tm, r) => DAYS.map((d, c) => {
                const key = `${c}-${r}`, isSlot = c === 3 && r === 1, busy = BUSY.has(key);
                return <span key={key} className={`vc__slot${busy ? ' is-busy' : ''}${scanning && !busy ? ' is-scan' : ''}${isSlot && proposed ? ' is-prop' : ''}${isSlot && booked ? ' is-booked' : ''}`} style={{ '--n': c + r * 5 }}>{isSlot && booked ? <Icon name="check" /> : tm}</span>;
              }))}
            </div>
            <div className={`vc__tag${booked ? ' is-on' : ''}`}><Icon name="check" />Thu 10:30 • Check-up booked</div>
          </div>
          <div className="vc__intent">
            <small>AI qualification</small>
            <p className={sec >= 5 ? 'is-on' : ''}><span>Intent</span><b>Book appointment</b></p>
            <p className={sec >= 7 ? 'is-on' : ''}><span>Service</span><b>Check-up</b></p>
            <p className={sec >= 9 ? 'is-on' : ''}><span>When</span><b>Thursday AM</b></p>
          </div>
        </div>
        <div className={`stage__tag stage__tag--bl vc__toast${sec >= 16 && phase !== 'ring' ? ' is-on' : ''}`}><Icon name="send" /><span>SMS confirmation sent</span></div>
        <div className={`stage__tag stage__tag--br vc__toast${sec >= 17 && phase !== 'ring' ? ' is-on' : ''}`}><Icon name="layers" /><span>CRM updated</span></div>
      </div>
    </Tilt>
  );
}

/* =====================================================================
   4. CONVERSATIONAL AI: one agent on every channel (3D carousel)
   ===================================================================== */
const OMNI = [
  { id: 'whatsapp', label: 'WhatsApp', icon: 'whatsapp', msgs: [['u', 'Hi, is the 3-bed apartment still available?'], ['a', 'Yes! Are you buying or renting, and what is your budget?'], ['u', 'Buying, around 2.5 crore.'], ['a', 'Great. I can book a viewing Saturday 11:00.']], done: 'Viewing booked' },
  { id: 'sms', label: 'SMS', icon: 'send', msgs: [['a', 'Sorry we missed your call! How can we help?'], ['u', 'My AC stopped cooling.'], ['a', 'We can send a technician today. What is your area?'], ['u', 'DHA Phase 6.']], done: 'Job booked 4:00 PM' },
  { id: 'web', label: 'Web Chat', icon: 'chat', msgs: [['u', 'Do you offer free consultations?'], ['a', 'Yes! Is this for whitening, braces or a check-up?'], ['u', 'Whitening.'], ['a', 'Perfect. Thursday 10:30 or Friday 2:00?']], done: 'Consult booked' },
  { id: 'instagram', label: 'Instagram', icon: 'instagram', msgs: [['u', 'Saw your ad. How much is the facial?'], ['a', 'Thanks for reaching out! Our facials start with a free skin check.'], ['u', 'Can I come this week?'], ['a', 'Sure! Wednesday 3:00 PM works.']], done: 'Visit booked' },
  { id: 'email', label: 'Email', icon: 'mail', msgs: [['u', 'Subject: Roof repair quote'], ['a', 'Hello! Thanks for your email. Can you share your address and a photo?'], ['u', 'Sent. Leak above the kitchen.'], ['a', 'Thank you. An inspection is booked for Tuesday 9:00.']], done: 'Inspection booked' },
];

export function OmniScene() {
  const root = useRef(null);
  const [idx, setIdx] = useTicker(5200, OMNI.length, root);
  return (
    <Tilt className="scene scene--stage" max={5} label="3D illustration of one conversational AI agent replying on WhatsApp, SMS, web chat, Instagram and email, and booking an appointment in each conversation">
      <div ref={root} className="stage om">
        <div className="om__floor" aria-hidden="true"><i /><i /><i /></div>
        <div className="om__label"><Icon name="spark" />One AI agent • every channel</div>
        <div className="om__view">
          <div className="om__ring">
            {OMNI.map((c, i) => {
              const d = ((i - idx + 7) % OMNI.length) - 2;
              return (
              <article key={c.id} className={`om__card om__card--${c.id}${i === idx ? ' is-active' : ''}`} style={{ '--d': d, '--ad': Math.abs(d), zIndex: 5 - Math.abs(d) }} aria-hidden={i === idx ? undefined : 'true'}>
                <header><span className="om__ico"><Icon name={c.icon} /></span><strong>{c.label}</strong><small><i />AI online</small></header>
                <div className="om__msgs">{c.msgs.map(([w, t], k) => <p key={k} className={`om__m om__m--${w}`} style={{ '--n': k }}>{t}</p>)}</div>
                <footer className="om__done"><Icon name="calendar" />{c.done}</footer>
              </article>
              );
            })}
          </div>
        </div>
        <div className="om__dots" role="tablist" aria-label="Channels">
          {OMNI.map((c, i) => <button key={c.id} type="button" role="tab" aria-selected={i === idx} aria-label={c.label} className={i === idx ? 'is-on' : ''} onClick={() => setIdx(i)}><Icon name={c.icon} /></button>)}
        </div>
      </div>
    </Tilt>
  );
}

/* =====================================================================
   5. CRM & AUTOMATION: exploded 3-layer system
   ===================================================================== */
export function CrmScene() {
  const cols = [['New', 2], ['Contacted', 1], ['Qualified', 2], ['Booked', 1]];
  const rules = [['New lead', 'Send SMS + email'], ['No reply in 24h', 'Follow up'], ['Appointment booked', 'Send reminder']];
  const apps = [['calendar', 'Calendar'], ['mail', 'Email'], ['send', 'SMS'], ['code', 'Webhook'], ['grid', 'Forms']];
  return (
    <Tilt className="scene scene--stage" max={5} label="3D exploded view of a CRM system: a sales pipeline layer where a lead moves to booked, an automation layer with follow-up rules, and an integrations layer connecting calendar, email, SMS, webhooks and forms">
      <div className="stage cx">
        <div className="cx__rig">
          <div className="cx__layer cx__layer--3"><b className="cx__name">Integrations</b><div className="cx__apps">{apps.map(([ic, l], i) => <span key={l} style={{ '--i': i }}><Icon name={ic} />{l}</span>)}</div></div>
          <div className="cx__layer cx__layer--2"><b className="cx__name">Automation</b>
            {rules.map(([a, b], i) => <div className="cx__rule" key={a} style={{ '--i': i }}><span className="cx__tog" /><span>If <em>{a}</em></span><Icon name="arrow" /><span>{b}</span><i className="cx__run" /></div>)}
          </div>
          <div className="cx__layer cx__layer--1"><b className="cx__name">CRM pipeline</b>
            <div className="cx__board">
              {cols.map(([n, c], i) => (
                <div className="cx__col" key={n}><small>{n}</small>{Array.from({ length: c }, (_, k) => <i key={k} className="cx__skel" />)}</div>
              ))}
              <div className="cx__lead"><b>Sarah K.</b><span className="s1">New lead</span><span className="s2">Contacted</span><span className="s3">Qualified</span><span className="s4">Booked ✓</span></div>
            </div>
          </div>
          <i className="cx__beam cx__beam--a" /><i className="cx__beam cx__beam--b" /><i className="cx__beam cx__beam--c" />
        </div>
      </div>
    </Tilt>
  );
}

/* =====================================================================
   6. COMPLETE SYSTEM: five rising towers, a lead orb travels to "Booked"
   ===================================================================== */
const SYS = [
  { x: 14, y: 78, h: 34, label: 'Lead Generation', icon: 'target' },
  { x: 33, y: 62, h: 54, label: 'Capture & CRM', icon: 'layers' },
  { x: 52, y: 46, h: 74, label: 'AI Response', icon: 'spark' },
  { x: 71, y: 30, h: 96, label: 'Follow-up', icon: 'refresh' },
  { x: 88, y: 14, h: 124, label: 'Booked', icon: 'calendar' },
];
export function SystemScene() {
  return (
    <Tilt className="scene scene--stage" max={5} label="3D illustration of the complete lead-to-appointment system: lead generation, capture and CRM, AI response, follow-up and a booked appointment, with a lead travelling from the first stage to the last">
      <div className="stage sy">
        <div className="sy__view">
          <div className="sy__plane">
            <i className="sy__grid" />
            {SYS.slice(1).map((n, i) => {
              const A = SYS[i], dx = n.x - A.x, dy = n.y - A.y;
              return <span key={i} className="sy__rail" style={{ left: `${A.x}%`, top: `${A.y}%`, width: `${Math.hypot(dx, dy)}%`, transform: `translateY(-50%) rotate(${Math.atan2(dy, dx)}rad)` }}><b style={{ animationDelay: `${i * 0.55}s` }} /></span>;
            })}
            {SYS.map((n, i) => (
              <div key={n.label} className="sy__tower" style={{ left: `${n.x}%`, top: `${n.y}%`, '--h': `${n.h}px`, '--i': i }}>
                <i className="t" /><i className="f" /><i className="r" />
                <div className="sy__bb" style={{ '--h': `${n.h}px` }}><span className="ico"><Icon name={n.icon} /></span><strong>{n.label}</strong></div>
                {i === SYS.length - 1 ? <span className="sy__burst" /> : null}
              </div>
            ))}
            <span className="sy__orb"><i /></span>
          </div>
        </div>
        <div className="stage__tag stage__tag--tl"><Icon name="bolt" /><span>New lead enters the system</span></div>
        <div className="stage__tag stage__tag--br sy__booked"><Icon name="check" /><span>Appointment booked</span><b>Thu 10:30</b></div>
      </div>
    </Tilt>
  );
}
