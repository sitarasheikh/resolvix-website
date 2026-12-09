'use client';
import { useState } from 'react';

/** Lead / contact form. Posts to /api/contact (Vercel function) which saves the contact and enquiry directly in Supabase. */
export default function LeadForm({ name, heading, fields, button }) {
  const [state, setState] = useState({ s: 'idle', msg: '' });
  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = { formName: name, page: window.location.pathname, fields: {} };
    new FormData(form).forEach((v, k) => { if (k === 'company_website') data.hp = v; else data.fields[k] = v; });
    setState({ s: 'sending', msg: 'Sending...' });
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error('bad');
      form.reset();
      setState({ s: 'ok', msg: 'Thank you. Your message has been sent. We will get back to you as soon as possible.' });
    } catch {
      setState({ s: 'err', msg: 'Sorry, something went wrong. Please try again or email us directly.' });
    }
  }
  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      {heading ? <h2 dangerouslySetInnerHTML={{ __html: heading }} /> : null}
      {fields.map((f) => (
        <div className="field" key={f.name}>
          <label htmlFor={`${name}-${f.name}`}>{f.label}{f.req ? ' *' : ''}</label>
          {f.type === 'textarea'
            ? <textarea id={`${name}-${f.name}`} name={f.name} placeholder={f.ph} required={f.req} />
            : <input id={`${name}-${f.name}`} name={f.name} type={f.type} placeholder={f.ph} required={f.req} autoComplete={f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : undefined} />}
        </div>
      ))}
      <div className="hp" aria-hidden="true"><label>Leave this field empty<input type="text" name="company_website" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="btn btn-grad btn-block" type="submit" disabled={state.s === 'sending'}>{button}</button>
      <p className={`form-status ${state.s === 'ok' ? 'ok' : state.s === 'err' ? 'err' : ''}`} role="status" aria-live="polite">{state.msg}</p>
    </form>
  );
}
