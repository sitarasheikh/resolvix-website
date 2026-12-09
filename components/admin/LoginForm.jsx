
'use client';

import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }

    window.location.href = '/admin';
  }

  return (
    <form className="rx-admin-login" onSubmit={submit}>
      <a className="rx-login-logo" href="/">
        <img
          src="/images/resolvix-ai-logo.png"
          alt="Resolvix AI"
        />
      </a>

      <div className="rx-login-heading">
        <span>ADMIN PORTAL</span>
        <h1>Welcome back</h1>
        <p>Sign in to manage your Resolvix AI dashboard.</p>
      </div>

      <label>
        Email address
        <input
          type="email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="username"
          placeholder="Enter your email"
        />
      </label>

      <label>
        Password
        <input
          type="password"
          required
          value={password}
          onChange={e => setPassword(e.target.value)}
          autoComplete="current-password"
          placeholder="Enter your password"
        />
      </label>

      {error && (
        <p role="alert" className="rx-admin-error">{error}</p>
      )}

      <button className="btn btn-grad" disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in to dashboard'}
      </button>

      <small className="rx-login-footer">
        Secure admin access · Resolvix AI
      </small>
    </form>
  );
}
