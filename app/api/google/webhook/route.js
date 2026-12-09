import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { syncGoogleCalendarChanges } from '@/lib/google-calendar';
export const runtime='nodejs';
export async function POST(request){
 const db=getSupabaseAdmin();const channel=request.headers.get('x-goog-channel-id'),token=request.headers.get('x-goog-channel-token'),resource=request.headers.get('x-goog-resource-id');
 if(!channel||!token||!resource||!process.env.GOOGLE_WEBHOOK_SECRET||token!==process.env.GOOGLE_WEBHOOK_SECRET)return new Response(null,{status:401});
 const {data:connection}=await db.from('calendar_connections').select('watch_channel_id,watch_resource_id').eq('provider','google').maybeSingle();
 if(!connection||connection.watch_channel_id!==channel||connection.watch_resource_id!==resource)return new Response(null,{status:404});
 try{await syncGoogleCalendarChanges(request.headers.get('x-goog-resource-state'));return new Response(null,{status:200});}catch(error){console.error('Google webhook sync failed:',error.message);return new Response(null,{status:500});}
}
