import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import DashboardClient from '@/components/admin/DashboardClient';
export const metadata={title:'Admin CRM | Resolvix AI',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function AdminPage(){
 const auth=await createSupabaseServerClient();const {data:{user}}=await auth.auth.getUser();if(!user)redirect('/admin/login');
 const db=getSupabaseAdmin();const {data:admin}=await db.from('admin_users').select('email,role').eq('user_id',user.id).maybeSingle();
 if(!admin)return <main className="rx-admin-shell"><section className="rx-admin-panel" style={{maxWidth:620,margin:'10vh auto'}}><h1>Access not enabled</h1><p>Your Supabase user is signed in, but it has not been added to the Resolvix AI admin allowlist. Add this user to <code>admin_users</code> in Supabase.</p><p>{user.email}</p><a className="btn btn-grad" href="/admin/login">Return to login</a></section></main>;
 return <DashboardClient email={admin.email}/>;
}
