
import { googleOAuthClient } from '@/lib/google-calendar';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');

  const cookieStore = await cookies();
  const saved = cookieStore.get('google_oauth_state')?.value;

  if (!code || !state || !saved || state !== saved) {
    return NextResponse.redirect(
      new URL('/admin?calendar=error', url.origin)
    );
  }

  try {
    const auth = googleOAuthClient();
    const { tokens } = await auth.getToken(code);
    auth.setCredentials(tokens);

    const { google } = await import('googleapis');
    const oauth2 = google.oauth2({ version: 'v2', auth });
    const profile = await oauth2.userinfo.get();

    const db = getSupabaseAdmin();

    const { error } = await db
      .from('calendar_connections')
      .upsert({
        provider: 'google',
        calendar_id: process.env.GOOGLE_CALENDAR_ID || 'primary',
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        token_expiry: tokens.expiry_date
          ? new Date(tokens.expiry_date).toISOString()
          : null,
        connected_email: profile.data.email,
        updated_at: new Date().toISOString()
      }, { onConflict: 'provider' });

    if (error) throw error;

    const response = NextResponse.redirect(
      new URL('/admin?calendar=connected', url.origin)
    );

    response.cookies.set('google_oauth_state', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/google',
      maxAge: 0
    });

    return response;

  } catch (error) {
    console.error('Google OAuth callback failed:', error);

    return NextResponse.redirect(
      new URL('/admin?calendar=error', url.origin)
    );
  }
}
