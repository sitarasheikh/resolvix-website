import { requireAdmin, logAdminActivity } from '@/lib/admin-auth';
export const runtime = 'nodejs';
export async function GET(request) {
  const ctx = await requireAdmin(); if (ctx.response) return ctx.response;
  const url = new URL(request.url); const q = (url.searchParams.get('q') || '').trim();
  let query = ctx.db.from('contacts').select('id,full_name,email,phone,source,created_at,updated_at',{count:'exact'}).order('created_at', { ascending: false }).limit(250);
  if (q) query = query.or(`full_name.ilike.%${q.replace(/[,%()]/g, '')}%,email.ilike.%${q.replace(/[,%()]/g, '')}%,phone.ilike.%${q.replace(/[,%()]/g, '')}%`);
  const { data, error, count } = await query; if (error) return Response.json({ error: 'Could not load contacts.' }, { status: 500 });
  return Response.json({ contacts: data || [], count: count ?? (data || []).length });
}
export async function POST(request) {
  const ctx = await requireAdmin(); if (ctx.response) return ctx.response;
  const body = await request.json().catch(() => null); if (!body) return Response.json({ error: 'Invalid request.' }, { status: 400 });
  const full_name = String(body.full_name || '').trim().slice(0,120), email = String(body.email || '').trim().toLowerCase().slice(0,254), phone = String(body.phone || '').trim().slice(0,40);
  if (!full_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: 'Name and a valid email are required.' }, { status: 400 });
  const { data, error } = await ctx.db.from('contacts').upsert({ full_name,email,phone:phone || null,source:String(body.source || 'admin').slice(0,80),updated_at:new Date().toISOString() }, { onConflict:'email' }).select('*').single();
  if (error) return Response.json({ error: 'Could not save contact. Check whether this email already exists.' }, { status: 400 });
  await logAdminActivity(ctx.db,ctx.admin,'contact.saved','contact',data.id,{email});
  return Response.json({ contact:data });
}
