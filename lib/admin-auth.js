import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export async function requireAdmin() {
  const auth = await createSupabaseServerClient();
  const { data: { user }, error } = await auth.auth.getUser();
  if (error || !user) return { user: null, admin: null, response: Response.json({ error: 'Authentication required.' }, { status: 401 }) };
  const db = getSupabaseAdmin();
  const { data: admin, error: adminError } = await db.from('admin_users').select('user_id,email,role').eq('user_id', user.id).maybeSingle();
  if (adminError || !admin) return { user, admin: null, response: Response.json({ error: 'Admin access required.' }, { status: 403 }) };
  return { user, admin, db };
}

export async function logAdminActivity(db, admin, action, entityType, entityId, details = {}) {
  await db.from('activity_logs').insert({ actor_email: admin?.email || null, action, entity_type: entityType, entity_id: entityId || null, details });
}
