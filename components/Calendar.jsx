'use client';
import { useEffect, useMemo, useState } from 'react';

const pad = n => String(n).padStart(2, '0');
function dateKey(date) { return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(date); }
function addDays(date, n) { return new Date(date.getTime()+n*86400000); }
function dateFromKey(key) { return new Date(`${key}T12:00:00Z`); }
export default function Calendar() {
  const [selectedDate, setSelectedDate] = useState(dateKey(new Date()));
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [monthOffset, setMonthOffset] = useState(0);
  const [form, setForm] = useState({ name:'', email:'', phone:'' });
  const [status, setStatus] = useState({ type:'', message:'' });
  const [booking, setBooking] = useState(false);
  const today = new Date();
  const todayKey = dateKey(today);
  const todayParts = todayKey.split('-').map(Number);
  const month = new Date(Date.UTC(todayParts[0], todayParts[1]-1+monthOffset, 1, 12));
  const days = useMemo(() => {
    const first = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), 1, 12));
    const offset = (first.getUTCDay()+6)%7;
    const count = new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+1,0)).getUTCDate();
    return [...Array(offset).fill(null), ...Array.from({length:count},(_,i)=>new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth(),i+1,12)))];
  }, [month.getUTCFullYear(), month.getUTCMonth()]);
  useEffect(() => {
    let live = true; setLoading(true); setSelectedSlot(null); setStatus({type:'',message:''});
    fetch(`/api/bookings/availability?date=${selectedDate}`).then(r=>r.json()).then(data=>{ if(live) setSlots(data.slots || []); }).catch(()=>{if(live)setSlots([])}).finally(()=>{if(live)setLoading(false)});
    return ()=>{live=false};
  }, [selectedDate]);
  function chooseDate(d) { if (!d) return; const key=dateKey(d); if (key < todayKey || key > dateKey(addDays(today,60))) return; setSelectedDate(key); }
  async function submit(e) {
    e.preventDefault(); if (!selectedSlot) return;
    setBooking(true); setStatus({type:'',message:''});
    try {
      const response=await fetch('/api/bookings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,startsAt:selectedSlot})});
      const result=await response.json(); if(!response.ok) throw new Error(result.error || 'Booking failed.');
      setStatus({type:'success',message:'Your strategy call is confirmed. A confirmation email will be sent if email delivery is configured.'});
      setSelectedSlot(null); setForm({name:'',email:'',phone:''});
    } catch(error) { setStatus({type:'error',message:error.message}); }
    finally {setBooking(false)}
  }
  return <section className="rx-booking" aria-label="Book a strategy call">
    <div className="rx-booking__intro"><span className="rx-booking__eyebrow">FREE 30-MINUTE STRATEGY CALL</span><h3>Choose a time that works for you</h3><p>Select an available date and time. All times are shown in Pakistan Standard Time (PKT).</p></div>
    <div className="rx-booking__grid">
      <div className="rx-booking__calendar"><div className="rx-booking__month"><button type="button" aria-label="Previous month" onClick={()=>setMonthOffset(v=>Math.max(0,v-1))} disabled={monthOffset===0}>‹</button><strong>{month.toLocaleDateString('en-GB',{timeZone:'UTC',month:'long',year:'numeric'})}</strong><button type="button" aria-label="Next month" onClick={()=>setMonthOffset(v=>Math.min(2,v+1))} disabled={monthOffset===2}>›</button></div>
        <div className="rx-booking__days">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><span key={d} className="rx-booking__weekday">{d}</span>)}{days.map((d,i)=>{const key=d&&dateKey(d);const disabled=!d||key<dateKey(today)||key>dateKey(addDays(today,60));return <button key={key||`blank-${i}`} type="button" className={key===selectedDate?'is-selected':''} disabled={disabled} onClick={()=>chooseDate(d)}>{d?.getUTCDate()||''}</button>})}</div>
        <p className="rx-booking__timezone">Time zone: Asia/Karachi (PKT) · 30 minutes</p>
      </div>
      <div className="rx-booking__times"><h4>Available times</h4><p>{dateFromKey(selectedDate).toLocaleDateString('en-GB',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'})}</p>{loading?<p>Checking availability…</p>:slots.length?<div className="rx-booking__slots">{slots.map(slot=><button type="button" key={slot.start} className={selectedSlot===slot.start?'is-selected':''} onClick={()=>setSelectedSlot(slot.start)}>{slot.label}</button>)}</div>:<p className="rx-booking__empty">No available times on this date. Please choose another day.</p>}</div>
    </div>
    {selectedSlot&&<form className="rx-booking__form" onSubmit={submit}><h4>Your details</h4><div className="rx-booking__fields"><label>Full name<input required maxLength="120" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} autoComplete="name"/></label><label>Email address<input required type="email" maxLength="254" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} autoComplete="email"/></label><label>Phone number<input required type="tel" maxLength="40" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} autoComplete="tel"/></label></div><button className="btn btn-grad" disabled={booking}>{booking?'Confirming…':'Confirm booking'}</button></form>}
    {status.message&&<p className={`rx-booking__status ${status.type}`} role="status">{status.message}</p>}
  </section>;
}
