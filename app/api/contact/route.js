/**
 * POST /api/contact  (Next.js Route Handler, runs on Node.js)
 * Validates the form, rejects spam via a honeypot, and forwards to your GoHighLevel webhook.
 * The webhook URL is read from the environment variable GHL_WEBHOOK_URL (never exposed to the browser).
 */
export const runtime = 'nodejs';

const MAX = 2000;
const json = (body, status = 200) => Response.json(body, { status });

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  if (!body || typeof body !== 'object') return json({ ok: false, error: 'Invalid request' }, 400);

  // Honeypot: real visitors never fill this hidden field.
  if (body.hp) return json({ ok: true });

  const fields = body.fields && typeof body.fields === 'object' ? body.fields : {};
  const clean = {};
  for (const [k, v] of Object.entries(fields)) clean[String(k).slice(0, 60)] = String(v).slice(0, MAX).trim();

  if (!clean.full_name && !clean.name) return json({ ok: false, error: 'Name is required' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email || '')) return json({ ok: false, error: 'Valid email is required' }, 400);

  const webhook = process.env.GHL_WEBHOOK_URL;
  if (!webhook) return json({ ok: false, error: 'Webhook is not configured' }, 500);

  try {
    const r = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ form: String(body.formName || 'website').slice(0, 80), page: String(body.page || '').slice(0, 200), submittedAt: new Date().toISOString(), ...clean }),
    });
    if (!r.ok) throw new Error(`Webhook responded ${r.status}`);
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: 'Could not deliver the message' }, 502);
  }
}
