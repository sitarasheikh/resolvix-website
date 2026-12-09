
'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';

const nav=[['overview','Overview'],['contacts','Contacts'],['leads','Leads'],['bookings','Bookings'],['availability','Availability'],['notifications','Notifications']];
const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

async function api(url,options={}){
 const response=await fetch(url,{...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.error||'Request failed.');
 return data;
}

function dateTime(value){
 return value?new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',dateStyle:'medium',timeStyle:'short'}).format(new Date(value)):'—';
}

function localInput(value){
 if(!value)return '';
 const d=new Date(value);
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d);
 const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));
 return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

function localToIso(value){
 const [date,time]=value.split('T');
 const [y,m,d]=date.split('-').map(Number),[h,min]=time.split(':').map(Number);
 let guess=Date.UTC(y,m-1,d,h,min);
 for(let i=0;i<3;i++){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(guess)).map(x=>[x.type,Number(x.value)]));
  guess+=Date.UTC(y,m-1,d,h,min)-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute);
 }
 return new Date(guess).toISOString();
}

export default function DashboardClient({email}){
 const [tab,setTab]=useState('overview'),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [contacts,setContacts]=useState([]),[leads,setLeads]=useState([]),[bookings,setBookings]=useState([]),[rules,setRules]=useState([]),[blocked,setBlocked]=useState([]),[notifications,setNotifications]=useState([]),[connection,setConnection]=useState(null),[stats,setStats]=useState({contacts:0,leads:0,bookings:0,upcoming:0});
 const [search,setSearch]=useState(''),[leadFilter,setLeadFilter]=useState('all'),[bookingFilter,setBookingFilter]=useState('all');
 const [contactForm,setContactForm]=useState({full_name:'',email:'',phone:''}),[editingContact,setEditingContact]=useState(null);
 const [blockForm,setBlockForm]=useState({title:'Unavailable',starts_at:'',ends_at:''});

 const load=useCallback(async()=>{
  setLoading(true);
  setError('');
  try{
   const [c,l,b,a,bt,n]=await Promise.all([
    api('/api/admin/contacts'),
    api('/api/admin/leads'),
    api('/api/admin/bookings'),
    api('/api/admin/availability'),
    api('/api/admin/blocked-times'),
    api('/api/admin/notifications')
   ]);
   setContacts(c.contacts||[]);
   setLeads(l.leads||[]);
   setBookings(b.bookings||[]);
   setRules(a.rules||[]);
   setBlocked(bt.blockedTimes||[]);
   setNotifications(n.notifications||[]);
   setStats({contacts:c.count??c.contacts?.length??0,leads:l.count??l.leads?.length??0,bookings:b.confirmedCount??0,upcoming:b.upcomingCount??0});
  }catch(e){
   setError(e.message);
  }finally{
   setLoading(false);
  }
 },[]);

 useEffect(()=>{
  load();
  api('/api/admin/calendar/status').then(x=>setConnection(x.connection)).catch(()=>{});
 },[load]);

 const filteredContacts=useMemo(()=>contacts.filter(c=>`${c.full_name} ${c.email} ${c.phone||''}`.toLowerCase().includes(search.toLowerCase())),[contacts,search]);

 const filteredLeads=useMemo(()=>leads.filter(l=>(leadFilter==='all'||l.status===leadFilter)&&`${l.contacts?.full_name||''} ${l.contacts?.email||''} ${l.form_name||''}`.toLowerCase().includes(search.toLowerCase())),[leads,leadFilter,search]);

 const filteredBookings=useMemo(()=>bookings.filter(b=>(bookingFilter==='all'||b.status===bookingFilter)&&`${b.contacts?.full_name||''} ${b.contacts?.email||''}`.toLowerCase().includes(search.toLowerCase())),[bookings,bookingFilter,search]);

 async function run(fn){
  setBusy(true);
  setError('');
  setNotice('');
  try{
   await fn();
   await load();
  }catch(e){
   setError(e.message);
  }finally{
   setBusy(false);
  }
 }

 async function saveContact(e){
  e.preventDefault();
  await run(async()=>{
   await api(editingContact?`/api/admin/contacts/${editingContact}`:'/api/admin/contacts',{
    method:editingContact?'PATCH':'POST',
    body:JSON.stringify(contactForm)
   });
   setContactForm({full_name:'',email:'',phone:''});
   setEditingContact(null);
   setNotice('Contact saved.');
  });
 }

 function editContact(c){
  setEditingContact(c.id);
  setContactForm({full_name:c.full_name,email:c.email,phone:c.phone||''});
  setTab('contacts');
  window.scrollTo({top:0,behavior:'smooth'});
 }

 async function leadStatus(id,status){
  await run(async()=>{
   await api(`/api/admin/leads/${id}`,{method:'PATCH',body:JSON.stringify({status})});
  });
 }

 async function bookingUpdate(id,payload){
  await run(async()=>{
   await api(`/api/admin/bookings/${id}`,{method:'PATCH',body:JSON.stringify(payload)});
   setNotice('Booking updated.');
  });
 }

 async function saveRules(){
  await run(async()=>{
   await api('/api/admin/availability',{method:'PUT',body:JSON.stringify({rules})});
   setNotice('Availability saved.');
  });
 }

 async function addBlocked(e){
  e.preventDefault();
  await run(async()=>{
   await api('/api/admin/blocked-times',{
    method:'POST',
    body:JSON.stringify({title:blockForm.title,starts_at:localToIso(blockForm.starts_at),ends_at:localToIso(blockForm.ends_at)})
   });
   setBlockForm({title:'Unavailable',starts_at:'',ends_at:''});
   setNotice('Unavailable period added.');
  });
 }

 async function markRead(id){
  await run(async()=>{
   await api('/api/admin/notifications',{method:'PATCH',body:JSON.stringify(id?{id}:{all:true})});
  });
 }

 async function syncCalendar(){
  await run(async()=>{
   await api('/api/admin/calendar/watch',{method:'PUT'});
   setNotice('Google Calendar changes synchronized.');
  });
 }

 async function startWatch(){
  await run(async()=>{
   await api('/api/admin/calendar/watch',{method:'POST'});
   setNotice('Google Calendar push sync enabled.');
  });
 }

 async function signOut(){
  await api('/api/admin/logout',{method:'POST'});
  window.location.href='/admin/login';
 }

 const unread=notifications.filter(n=>!n.read_at).length;

 return (
  <main className="rx-crm">
   <aside className="rx-crm-sidebar">

    {/* Resolvix AI Logo */}
 <a className="rx-crm-brand" href="/">
  <img
    src="/images/resolvix-ai-logo.png"
    alt="Resolvix AI"
  />
</a>

    <div className="rx-crm-nav-label">WORKSPACE</div>

    {nav.map(([key,label])=>(
     <button
      key={key}
      className={tab===key?'active':''}
      onClick={()=>{setTab(key);setSearch('');}}
     >
      {label}
      {key==='notifications'&&unread>0&&<i>{unread}</i>}
     </button>
    ))}

    <div className="rx-crm-sidebar-bottom">
     <small>{email}</small>
     <button onClick={signOut}>Sign out ↗</button>
    </div>
   </aside>

   <section className="rx-crm-main">
    <header className="rx-crm-top">
     <div>
      <span className="rx-admin-eyebrow">RESOLVIX AI / CRM</span>
      <h1>{nav.find(x=>x[0]===tab)?.[1]}</h1>
      <p>Manage your contacts, sales pipeline and strategy-call bookings.</p>
     </div>

     <div className="rx-crm-top-actions">
      <button className="rx-crm-secondary" onClick={load} disabled={loading}>↻ Refresh</button>
      <a className="btn btn-grad" href="/api/google/connect">
       {connection?.connected_email?'Reconnect Calendar':'Connect Calendar'}
      </a>
     </div>
    </header>

    {error&&<div className="rx-crm-alert error" role="alert">{error}</div>}
    {notice&&<div className="rx-crm-alert success" role="status">{notice}</div>}

    {loading?
     <div className="rx-crm-panel">Loading your CRM data…</div>
    :
    <>
     {tab==='overview'&&<>
      <div className="rx-crm-stats">
       <article><span>Total contacts</span><strong>{stats.contacts}</strong><small>All customer records</small></article>
       <article><span>Total leads</span><strong>{stats.leads}</strong><small>Website enquiries</small></article>
       <article><span>Confirmed bookings</span><strong>{stats.bookings}</strong><small>All confirmed calls</small></article>
       <article><span>Upcoming calls</span><strong>{stats.upcoming}</strong><small>Future appointments</small></article>
      </div>

      <div className="rx-crm-two">
       <section className="rx-crm-panel">
        <div className="rx-crm-panel-head">
         <h2>Upcoming bookings</h2>
         <button onClick={()=>setTab('bookings')}>View all →</button>
        </div>
        <DataTable
         columns={['Customer','Date & time','Status']}
         rows={bookings.filter(b=>b.status==='confirmed'&&new Date(b.starts_at)>new Date()).slice(0,7).map(b=>[
          <b>{b.contacts?.full_name||'Customer'}<small>{b.contacts?.email}</small></b>,
          dateTime(b.starts_at),
          <em className="rx-pill green">Confirmed</em>
         ])}
        />
       </section>

       <section className="rx-crm-panel">
        <div className="rx-crm-panel-head">
         <h2>Recent leads</h2>
         <button onClick={()=>setTab('leads')}>View all →</button>
        </div>
        <DataTable
         columns={['Contact','Source','Status']}
         rows={leads.slice(0,7).map(l=>[
          <b>{l.contacts?.full_name||'Contact'}<small>{l.contacts?.email}</small></b>,
          l.form_name||l.source,
          <em className="rx-pill">{l.status}</em>
         ])}
        />
       </section>
      </div>

      <section className="rx-crm-panel">
       <div className="rx-crm-panel-head">
        <h2>Calendar connection</h2>
        <span className={`rx-pill ${connection?.connected_email?'green':'orange'}`}>
         {connection?.connected_email?'Connected':'Not connected'}
        </span>
       </div>
       <p>
        {connection?.connected_email
         ?`Connected as ${connection.connected_email}`
         :'Connect your Google Calendar to check busy times and synchronize appointments.'}
       </p>
       <div className="rx-crm-actions">
        <button className="rx-crm-secondary" onClick={syncCalendar} disabled={busy}>Sync now</button>
        <button className="rx-crm-secondary" onClick={startWatch} disabled={busy}>Enable automatic sync</button>
       </div>
      </section>
     </>}

     {tab==='contacts'&&<>
      <section className="rx-crm-panel">
       <h2>{editingContact?'Edit contact':'Add a contact'}</h2>
       <form className="rx-crm-form" onSubmit={saveContact}>
        <input required placeholder="Full name" value={contactForm.full_name} onChange={e=>setContactForm({...contactForm,full_name:e.target.value})}/>
        <input required type="email" placeholder="Email address" value={contactForm.email} onChange={e=>setContactForm({...contactForm,email:e.target.value})}/>
        <input placeholder="Phone number" value={contactForm.phone} onChange={e=>setContactForm({...contactForm,phone:e.target.value})}/>
        <button className="btn btn-grad" disabled={busy}>{editingContact?'Save changes':'Add contact'}</button>
        {editingContact&&<button type="button" className="rx-crm-secondary" onClick={()=>{setEditingContact(null);setContactForm({full_name:'',email:'',phone:''});}}>Cancel</button>}
       </form>
      </section>

      <section className="rx-crm-panel">
       <PanelTools search={search} setSearch={setSearch} count={filteredContacts.length}/>
       <DataTable
        columns={['Name','Email','Phone','Source','Actions']}
        rows={filteredContacts.map(c=>[
         <b>{c.full_name}</b>,
         c.email,
         c.phone||'—',
         c.source,
         <div className="rx-crm-actions">
          <button onClick={()=>editContact(c)}>Edit</button>
          <button className="danger" onClick={()=>{if(confirm('Delete this contact? Contacts with booking history cannot be deleted.'))run(()=>api(`/api/admin/contacts/${c.id}`,{method:'DELETE'}));}}>Delete</button>
         </div>
        ])}
       />
      </section>
     </>}

     {tab==='leads'&&
      <section className="rx-crm-panel">
       <PanelTools search={search} setSearch={setSearch} count={filteredLeads.length}/>
       <div className="rx-crm-filter">
        <label>Lead status
         <select value={leadFilter} onChange={e=>setLeadFilter(e.target.value)}>
          {['all','new','contacted','qualified','unqualified','converted','closed'].map(s=><option key={s} value={s}>{s==='all'?'All statuses':s}</option>)}
         </select>
        </label>
       </div>
       <DataTable
        columns={['Contact','Form / source','Message','Created','Status']}
        rows={filteredLeads.map(l=>[
         <b>{l.contacts?.full_name||'Contact'}<small>{l.contacts?.email}</small></b>,
         l.form_name||l.source,
         <span className="rx-truncate">{l.message||'—'}</span>,
         dateTime(l.created_at),
         <select aria-label="Lead status" value={l.status} onChange={e=>leadStatus(l.id,e.target.value)}>
          {['new','contacted','qualified','unqualified','converted','closed'].map(s=><option key={s}>{s}</option>)}
         </select>
        ])}
       />
      </section>
     }

     {tab==='bookings'&&
      <section className="rx-crm-panel">
       <PanelTools search={search} setSearch={setSearch} count={filteredBookings.length}/>
       <div className="rx-crm-filter">
        <label>Booking status
         <select value={bookingFilter} onChange={e=>setBookingFilter(e.target.value)}>
          {['all','confirmed','cancelled','completed','no_show'].map(s=><option key={s}>{s==='all'?'all':s}</option>)}
         </select>
        </label>
       </div>
       <DataTable
        columns={['Customer','Appointment (PKT)','Status','Calendar','Actions']}
        rows={filteredBookings.map(b=>[
         <b>{b.contacts?.full_name||'Customer'}<small>{b.contacts?.email}</small></b>,
         <div>{dateTime(b.starts_at)}<small>{b.services?.name||'30-minute strategy call'}</small></div>,
         <select value={b.status} onChange={e=>bookingUpdate(b.id,{status:e.target.value})}>
          {['confirmed','cancelled','completed','no_show'].map(s=><option key={s}>{s}</option>)}
         </select>,
         <em className={`rx-pill ${b.calendar_sync_status==='synced'?'green':'orange'}`}>{b.calendar_sync_status||'—'}</em>,
         
<div className="rx-crm-actions">
  {b.google_meet_link && (
    <a
      className="btn btn-grad"
      href={b.google_meet_link}
      target="_blank"
      rel="noopener noreferrer"
      style={{ textDecoration: 'none' }}
    >
      Join Google Meet ↗
    </a>
  )}

  <button
    onClick={() => {
      const value = prompt(
        'Enter new date and time in Pakistan time (YYYY-MM-DDTHH:mm):',
        localInput(b.starts_at)
      );

      if (value) {
        bookingUpdate(b.id, {
          starts_at: localToIso(value)
        });
      }
    }}
  >
    Reschedule
  </button>

  {b.status !== 'cancelled' && (
    <button
      className="danger"
      onClick={() => {
        if (confirm('Cancel this booking?')) {
          bookingUpdate(b.id, { status: 'cancelled' });
        }
      }}
    >
      Cancel
    </button>
  )}
</div>

        ])}
       />
      </section>
     }

     {tab==='availability'&&<>
      <section className="rx-crm-panel">
       <div className="rx-crm-panel-head">
        <div>
         <h2>Weekly working hours</h2>
         <p>Timezone: Asia/Karachi · 30-minute appointments · 2-hour minimum notice</p>
        </div>
        <button className="btn btn-grad" onClick={saveRules} disabled={busy}>Save hours</button>
       </div>
       <div className="rx-hours">
        {days.map((day,i)=>{
         const rule=rules.find(r=>r.weekday===i)||{weekday:i,start_time:'09:00:00',end_time:'17:00:00',is_active:false};
         return (
          <div key={i}>
           <label>
            <input type="checkbox" checked={rule.is_active} onChange={e=>setRules(old=>[...old.filter(x=>x.weekday!==i),{...rule,is_active:e.target.checked}].sort((a,b)=>a.weekday-b.weekday))}/>
            {day}
           </label>
           <input type="time" disabled={!rule.is_active} value={rule.start_time.slice(0,5)} onChange={e=>setRules(old=>[...old.filter(x=>x.weekday!==i),{...rule,start_time:e.target.value}].sort((a,b)=>a.weekday-b.weekday))}/>
           <span>to</span>
           <input type="time" disabled={!rule.is_active} value={rule.end_time.slice(0,5)} onChange={e=>setRules(old=>[...old.filter(x=>x.weekday!==i),{...rule,end_time:e.target.value}].sort((a,b)=>a.weekday-b.weekday))}/>
          </div>
         );
        })}
       </div>
      </section>

      <section className="rx-crm-panel">
       <h2>Block dates and times</h2>
       <form className="rx-crm-form" onSubmit={addBlocked}>
        <input required placeholder="Reason (e.g. Holiday)" value={blockForm.title} onChange={e=>setBlockForm({...blockForm,title:e.target.value})}/>
        <label>Start (PKT)
         <input required type="datetime-local" value={blockForm.starts_at} onChange={e=>setBlockForm({...blockForm,starts_at:e.target.value})}/>
        </label>
        <label>End (PKT)
         <input required type="datetime-local" value={blockForm.ends_at} onChange={e=>setBlockForm({...blockForm,ends_at:e.target.value})}/>
        </label>
        <button className="btn btn-grad" disabled={busy}>Add blocked time</button>
       </form>
       <DataTable
        columns={['Reason','Starts (PKT)','Ends (PKT)','Action']}
        rows={blocked.map(x=>[
         x.title,
         dateTime(x.starts_at),
         dateTime(x.ends_at),
         <button className="danger" onClick={()=>run(()=>api(`/api/admin/blocked-times/${x.id}`,{method:'DELETE'}))}>Remove</button>
        ])}
       />
      </section>
     </>}

     {tab==='notifications'&&
      <section className="rx-crm-panel">
       <div className="rx-crm-panel-head">
        <h2>Activity notifications <span className="rx-pill">{unread} unread</span></h2>
        <button onClick={()=>markRead(null)} disabled={!unread||busy}>Mark all read</button>
       </div>
       {notifications.length?
        notifications.map(n=>(
         <article className={`rx-notification ${n.read_at?'':'unread'}`} key={n.id}>
          <div>
           <b>{n.title}</b>
           <p>{n.message}</p>
           <small>{dateTime(n.created_at)}</small>
          </div>
          {!n.read_at&&<button onClick={()=>markRead(n.id)}>Mark read</button>}
         </article>
        ))
        :
        <p>No notifications yet.</p>
       }
      </section>
     }
    </>
    }
   </section>
  </main>
 );
}

function PanelTools({search,setSearch,count}){
 return (
  <div className="rx-crm-panel-head">
   <h2>Records <span className="rx-pill">{count}</span></h2>
   <input className="rx-crm-search" placeholder="Search records…" value={search} onChange={e=>setSearch(e.target.value)}/>
  </div>
 );
}

function DataTable({columns,rows}){
 return (
  <div className="rx-crm-table-wrap">
   <table className="rx-crm-table">
    <thead>
     <tr>{columns.map(c=><th key={c}>{c}</th>)}</tr>
    </thead>
    <tbody>
     {rows.length?
      rows.map((row,i)=>(
       <tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>
      ))
      :
      <tr><td colSpan={columns.length} className="rx-crm-empty">No records found.</td></tr>
     }
    </tbody>
   </table>
  </div>
 );
}
