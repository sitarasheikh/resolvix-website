import { requireAdmin } from '@/lib/admin-auth';
import { startGoogleCalendarWatch, syncGoogleCalendarChanges } from '@/lib/google-calendar';
export const runtime='nodejs';
export async function POST(){const ctx=await requireAdmin();if(ctx.response)return ctx.response;try{const result=await startGoogleCalendarWatch();const sync=await syncGoogleCalendarChanges();return Response.json({ok:true,expiration:result.expiration||null,sync});}catch(e){return Response.json({error:e.message||'Could not start Google Calendar sync.'},{status:400});}}
export async function PUT(){const ctx=await requireAdmin();if(ctx.response)return ctx.response;try{const result=await syncGoogleCalendarChanges();return Response.json({ok:true,...result});}catch(e){return Response.json({error:e.message||'Calendar sync failed.'},{status:500});}}
