import { requireAdmin, logAdminActivity } from '@/lib/admin-auth';
import { updateGoogleEvent, createGoogleEvent, getGoogleCalendar } from '@/lib/google-calendar';
import { BOOKING_DURATION, BOOKING_NOTICE_HOURS, BOOKING_TIMEZONE } from '@/lib/booking';
import { Resend } from 'resend';
const allowed=['confirmed','cancelled','completed','no_show'];
export const runtime='nodejs';
export async function PATCH(request,{params}) {
 const ctx=await requireAdmin();if(ctx.response)return ctx.response;
 const {id}=await params,body=await request.json().catch(()=>null);if(!body)return Response.json({error:'Invalid request.'},{status:400});
 const {data:old,error:loadError}=await ctx.db.from('bookings').select('*,contacts(full_name,email,phone)').eq('id',id).single();if(loadError||!old)return Response.json({error:'Booking not found.'},{status:404});
 const update={};
 if(body.status!==undefined){if(!allowed.includes(body.status))return Response.json({error:'Invalid booking status.'},{status:400});update.status=body.status;}
 if(body.notes!==undefined)update.notes=String(body.notes).slice(0,1000);
 if(body.starts_at!==undefined){const start=new Date(body.starts_at);if(!Number.isFinite(start.getTime())||start.getTime()<Date.now()+BOOKING_NOTICE_HOURS*3600000)return Response.json({error:'Choose a valid new time at least 2 hours ahead.'},{status:400});update.starts_at=start.toISOString();update.ends_at=new Date(start.getTime()+BOOKING_DURATION*60000).toISOString();update.timezone=BOOKING_TIMEZONE;update.reminder_email_sent_at=null;}
 if(!Object.keys(update).length)return Response.json({error:'No changes supplied.'},{status:400});
 const {data,error}=await ctx.db.from('bookings').update(update).eq('id',id).select('*').single();
 if(error)return Response.json({error:error.code==='23P01'?'That time conflicts with another booking.':'Could not update booking.'},{status:409});
 try {
   if(old.google_event_id && !(old.status==='cancelled' && data.status==='confirmed')){await updateGoogleEvent({eventId:old.google_event_id,name:old.contacts?.full_name||'Customer',email:old.contacts?.email||'',startsAt:data.starts_at,endsAt:data.ends_at,bookingId:id,cancelled:data.status==='cancelled'});await ctx.db.from('bookings').update({calendar_sync_status:'synced'}).eq('id',id);}
   else if(data.status==='confirmed'){const eventId=await createGoogleEvent({name:old.contacts?.full_name||'Customer',email:old.contacts?.email||'',startsAt:data.starts_at,endsAt:data.ends_at,bookingId:id});if(eventId)await ctx.db.from('bookings').update({google_event_id:eventId,calendar_sync_status:'synced'}).eq('id',id);}
 } catch(e){await ctx.db.from('bookings').update({calendar_sync_status:'failed'}).eq('id',id);console.error('Admin Google event update failed:',e.message);}
 if((update.starts_at||update.status==='cancelled')&&process.env.RESEND_API_KEY&&process.env.BOOKING_FROM_EMAIL&&old.contacts?.email){
  const resend=new Resend(process.env.RESEND_API_KEY);const message=update.status==='cancelled'?'Your Resolvix AI strategy call has been cancelled.':`Your Resolvix AI strategy call has been rescheduled to ${new Date(data.starts_at).toLocaleString('en-GB',{timeZone:BOOKING_TIMEZONE,dateStyle:'medium',timeStyle:'short'})} (${BOOKING_TIMEZONE}).`;
  await resend.emails.send({from:process.env.BOOKING_FROM_EMAIL,to:old.contacts.email,replyTo:process.env.BOOKING_REPLY_TO,subject:update.status==='cancelled'?'Your strategy call was cancelled':'Your strategy call was updated',html:`<p>Hi ${String(old.contacts.full_name||'there').replace(/[<>]/g,'')},</p><p>${message}</p><p>Best,<br/>Resolvix AI</p>`}).catch(e=>console.error('Booking update email failed:',e.message));
 }
 await logAdminActivity(ctx.db,ctx.admin,'booking.updated','booking',id,update);return Response.json({booking:data});
}
