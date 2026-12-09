import { getSupabaseAdmin } from '@/lib/supabase/admin';
export const runtime = 'nodejs';
const json = (body, status = 200) => Response.json(body, { status });
const MAX = 2000;

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  if (!body || typeof body !== 'object') return json({ ok: false, error: 'Invalid request' }, 400);
  if (body.hp) return json({ ok: true });
  const fields = body.fields && typeof body.fields === 'object' ? body.fields : {};
  const clean = {};
  for (const [key, value] of Object.entries(fields)) clean[String(key).slice(0, 60)] = String(value ?? '').slice(0, MAX).trim();
  const name = clean.full_name || clean.name;
  const email = clean.email?.toLowerCase();
  if (!name) return json({ ok: false, error: 'Name is required' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) return json({ ok: false, error: 'Valid email is required' }, 400);
  try {
    const db = getSupabaseAdmin();
    const { data: contact, error } = await db.from('contacts').upsert({
      full_name: name, email, phone: clean.phone || clean.telephone || null,
      source: 'website', updated_at: new Date().toISOString(),
    }, { onConflict: 'email' }).select('id').single();
    if (error) throw error;
    const { error: leadError } = await db.from('leads').insert({
      contact_id: contact.id, source: 'website', form_name: String(body.formName || 'website').slice(0, 80),
      page_path: String(body.page || '').slice(0, 200), message: clean.message || clean.comments || null,
      form_data: clean, status: 'new',
    });
    if (leadError) throw leadError;
    return json({ ok: true });
  } catch (error) {
    console.error('Contact form save failed:', error.message);
    return json({ ok: false, error: 'Could not save your message. Please try again.' }, 500);
  }
}
