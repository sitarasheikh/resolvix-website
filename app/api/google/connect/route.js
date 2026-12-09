
import { googleOAuthClient } from '@/lib/google-calendar';
import { createHmac } from 'crypto';
import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const auth = await createSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();

    if (!user) {
      return NextResponse.redirect(
        new URL('/admin/login', process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000')
      );
    }

    const { data: admin } = await getSupabaseAdmin()
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!admin) {
      return NextResponse.json(
        { error: 'Admin access required.' },
        { status: 403 }
      );
    }

    if (!process.env.GOOGLE_OAUTH_STATE_SECRET) {
      return NextResponse.json(
        { error: 'OAuth state secret is missing.' },
        { status: 500 }
      );
    }

    const state = createHmac('sha256', process.env.GOOGLE_OAUTH_STATE_SECRET)
      .update(`${Date.now()}-${crypto.randomUUID()}`)
      .digest('hex');

    const googleUrl = googleOAuthClient().generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: [
        'https://www.googleapis.com/auth/calendar',
        'https://www.googleapis.com/auth/userinfo.email'
      ],
      state
    });

    const response = NextResponse.redirect(googleUrl);

    response.cookies.set('google_oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/google',
      maxAge: 600
    });

    return response;

  } catch (error) {
    console.error('Google connect error:', error);

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
