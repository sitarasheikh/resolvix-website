import { requireAdmin, logAdminActivity } from '@/lib/admin-auth';
export const runtime = 'nodejs';
export async function PATCH(request, { params }) {
  const ctx = await requireAdmin(); if (ctx.response) return ctx.response;
  const { id } = await params; const body = await request.json().catch(() => null); if (!body) return Response.json({ error:'Invalid request.' },{status:400});
  const update = {};
  if (body.full_name !== undefined) update.full_name = String(body.full_name).trim().slice(0,120);
  if (body.email !== undefined) update.email = String(body.email).trim().toLowerCase().slice(0,254);
  if (body.phone !== undefined) update.phone = String(body.phone).trim().slice(0,40) || null;
  if (body.source !== undefined) update.source = String(body.source).trim().slice(0,80);
  update.updated_at = new Date().toISOString();
  if (update.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(update.email)) return Response.json({error:'Invalid email.'},{status:400});
  const { data,error } = await ctx.db.from('contacts').update(update).eq('id',id).select('*').single();
  if (error) return Response.json({error:'Could not update contact.'},{status:400});
  await logAdminActivity(ctx.db,ctx.admin,'contact.updated','contact',id,update); return Response.json({contact:data});
}
export async function DELETE(request,{params}) {
  const ctx = await requireAdmin(); if (ctx.response) return ctx.response;
  const {id}=await params;
  const {data,error}=await ctx.db.from('contacts').delete().eq('id',id).select('id').maybeSingle();
  if(error) return Response.json({error:'Could not delete contact. Contacts with booking history must be retained.'},{status:409});
  await logAdminActivity(ctx.db,ctx.admin,'contact.deleted','contact',id); return Response.json({ok:true});
}
