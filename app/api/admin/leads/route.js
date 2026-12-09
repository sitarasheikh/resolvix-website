import { requireAdmin } from '@/lib/admin-auth';
export async function GET(request) {
 const ctx=await requireAdmin(); if(ctx.response)return ctx.response;
 const url=new URL(request.url), status=url.searchParams.get('status');
 let query=ctx.db.from('leads').select('id,source,form_name,page_path,message,form_data,status,created_at,contacts(id,full_name,email,phone)',{count:'exact'}).order('created_at',{ascending:false}).limit(300);
 if(status && status!=='all') query=query.eq('status',status);
 const {data,error,count}=await query; if(error)return Response.json({error:'Could not load leads.'},{status:500});
 return Response.json({leads:data||[],count:count??(data||[]).length});
}
