import { requireAdmin } from '@/lib/admin-auth';
export async function GET(request) {
 const ctx=await requireAdmin();if(ctx.response)return ctx.response;
 const url=new URL(request.url),status=url.searchParams.get('status'),range=url.searchParams.get('range');
 let query=ctx.db.from('bookings').select('id,starts_at,ends_at,status,timezone,notes,google_event_id,google_meet_link,calendar_sync_status,confirmation_email_sent_at,reminder_email_sent_at,created_at,contacts(id,full_name,email,phone),services(name)',{count:'exact'}).order('starts_at',{ascending:true}).limit(500);
 if(status&&status!=='all')query=query.eq('status',status);
 if(range==='upcoming')query=query.gte('starts_at',new Date().toISOString());
 const [result,confirmedResult,upcomingResult]=await Promise.all([query,ctx.db.from('bookings').select('id',{count:'exact',head:true}).eq('status','confirmed'),ctx.db.from('bookings').select('id',{count:'exact',head:true}).eq('status','confirmed').gte('starts_at',new Date().toISOString())]);
 const {data,error,count}=result;if(error||confirmedResult.error||upcomingResult.error)return Response.json({error:'Could not load bookings.'},{status:500});return Response.json({bookings:data||[],count:count??(data||[]).length,confirmedCount:confirmedResult.count||0,upcomingCount:upcomingResult.count||0});
}
