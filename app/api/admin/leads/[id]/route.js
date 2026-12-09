import { requireAdmin, logAdminActivity } from '@/lib/admin-auth';
const statuses=['new','contacted','qualified','unqualified','converted','closed'];
export async function PATCH(request,{params}) {
 const ctx=await requireAdmin(); if(ctx.response)return ctx.response;
 const {id}=await params, body=await request.json().catch(()=>null); if(!body)return Response.json({error:'Invalid request.'},{status:400});
 const update={}; if(body.status!==undefined){if(!statuses.includes(body.status))return Response.json({error:'Invalid lead status.'},{status:400});update.status=body.status;}
 if(body.message!==undefined)update.message=String(body.message).slice(0,2000);
 const {data,error}=await ctx.db.from('leads').update(update).eq('id',id).select('*').single();
 if(error)return Response.json({error:'Could not update lead.'},{status:400});
 await logAdminActivity(ctx.db,ctx.admin,'lead.updated','lead',id,update);return Response.json({lead:data});
}
export async function DELETE(request,{params}) {
 const ctx=await requireAdmin();if(ctx.response)return ctx.response;const {id}=await params;
 const {error}=await ctx.db.from('leads').delete().eq('id',id);if(error)return Response.json({error:'Could not delete lead.'},{status:400});
 await logAdminActivity(ctx.db,ctx.admin,'lead.deleted','lead',id);return Response.json({ok:true});
}
