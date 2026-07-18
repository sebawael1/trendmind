import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ locale: string }> }
) {
  const { locale } = await params;
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? `/${locale}/categorySelector`;

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const user = data.user;

      // Check if profile already exists
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle();

      const isNewUser = !profile;

      if (isNewUser) {
        const fullName = user.user_metadata?.full_name || user.user_metadata?.name || '';
        const avatarUrl = user.user_metadata?.avatar_url || '';

        // Insert new profile record
        await supabase.from('profiles').insert({
          id: user.id,
          email: user.email!,
          full_name: fullName,
          avatar_url: avatarUrl,
        });
      }

      const redirectUrl = new URL(next, request.url);
      if (isNewUser) {
        redirectUrl.searchParams.set('welcome', '1');
      }
      return NextResponse.redirect(redirectUrl);
    }
  }

  // Redirect to login page with error code if exchange fails
  const loginUrl = new URL(`/${locale}/login`, request.url);
  loginUrl.searchParams.set('error', 'auth_failed');
  return NextResponse.redirect(loginUrl);
}
