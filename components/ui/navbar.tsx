import React from 'react';
import { getLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import NavbarActions from './navbar-actions';
import { Link } from '@/i18n/navigation';

export default async function Navbar() {
  const locale = await getLocale();
  const isRTL = locale === 'ar';

  let profile = null;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from('profiles')
        .select('id, email, full_name, avatar_url')
        .eq('id', user.id)
        .maybeSingle();

      profile = data || {
        id: user.id,
        email: user.email || '',
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
        avatar_url: user.user_metadata?.avatar_url || null,
      };
    }
  } catch (error) {
    console.error('Navbar Supabase fetch failed:', error);
  }

  return (
    <nav
      dir={isRTL ? 'rtl' : 'ltr'}
      className="flex items-center justify-between px-6 py-4 border-b border-neutral-200/55 dark:border-neutral-800/55 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 transition-colors duration-300 shadow-sm"
    >
      {/* Brand / Logo */}
      <Link href={profile ? '/home' : '/'} className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-md shadow-purple-500/20">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4.5 w-4.5 text-white"
          >
            <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />
          </svg>
        </div>
        <span className="font-extrabold tracking-tight text-lg bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-300 dark:to-white bg-clip-text text-transparent">
          TrendMind AI
        </span>
      </Link>

      {/* Navigation Controls & Dropdown */}
      <NavbarActions profile={profile} />
    </nav>
  );
}