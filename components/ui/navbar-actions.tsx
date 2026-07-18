'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname, Link } from '@/i18n/navigation';
import { useTheme } from 'next-themes';
import { FaSun, FaMoon, FaUser, FaSignOutAlt, FaCog } from 'react-icons/fa';
import { createClient } from '@/lib/supabase/client';

interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
}

interface NavbarActionsProps {
  profile: Profile | null;
}

export default function NavbarActions({ profile }: NavbarActionsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const t = useTranslations('Navbar');
  const currentLocale = useLocale();
  const isRTL = currentLocale === 'ar';

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle clicking outside the dropdown to close it
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle Escape key to close the dropdown
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const toggleLocale = () => {
    const newLocale = currentLocale === 'en' ? 'ar' : 'en';
    router.replace(pathname, { locale: newLocale });
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = `/${currentLocale}/login`;
  };

  const localeLabel = currentLocale === 'en' ? 'ع' : 'E';
  const localeTitle = currentLocale === 'en' ? 'Switch to Arabic' : 'Switch to English';
  const isDark = mounted && (theme === 'dark' || resolvedTheme === 'dark');

  // Generate initials for avatar fallback
  const getInitials = () => {
    if (profile?.full_name) {
      const parts = profile.full_name.trim().split(/\s+/);
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return parts[0][0].toUpperCase();
    }
    if (profile?.email) {
      return profile.email[0].toUpperCase();
    }
    return '?';
  };

  return (
    <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
      
      {/* Language Toggle */}
      <button
        onClick={toggleLocale}
        title={localeTitle}
        className="
          relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border
          border-neutral-200/50 dark:border-neutral-800/50 bg-white/70 dark:bg-neutral-900/70 backdrop-blur-xl shadow-sm
          transition-all duration-300 hover:scale-105 active:scale-95 text-base font-bold text-neutral-700 dark:text-neutral-200
        "
      >
        {localeLabel}
      </button>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        title={!mounted ? '' : (isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode')}
        className={`
          relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border backdrop-blur-xl shadow-sm
          transition-all duration-300 hover:scale-105 active:scale-95
          ${isDark
            ? 'border-neutral-800 bg-neutral-900 text-yellow-400 hover:bg-neutral-850'
            : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
          }
        `}
      >
        <span className="relative z-10">
          {!mounted ? <FaMoon size={16} /> : (isDark ? <FaSun size={16} /> : <FaMoon size={16} />)}
        </span>
      </button>

      {/* Auth state actions */}
      {profile ? (
        <div className="relative" ref={dropdownRef}>
          
          {/* Avatar Dropdown Trigger Button */}
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-haspopup="true"
            aria-expanded={dropdownOpen}
            className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-purple-500/50 rounded-full p-0.5"
          >
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name || 'User avatar'}
                className="h-9 w-9 rounded-full object-cover border border-neutral-300 dark:border-neutral-700 shadow-sm"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                {getInitials()}
              </div>
            )}
            <span className="hidden md:inline-block text-sm font-medium text-neutral-700 dark:text-neutral-200 max-w-[120px] truncate">
              {profile.full_name || profile.email}
            </span>
          </button>

          {/* Dropdown Menu (RTL mirrors alignment) */}
          {dropdownOpen && (
            <div
              className={`absolute top-12 z-50 w-56 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-2 shadow-xl animate-fade-in
                ${isRTL ? 'left-0 origin-top-left' : 'right-0 origin-top-right'}
              `}
            >
              {/* User summary */}
              <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800 mb-1">
                <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                  {profile.full_name || 'User'}
                </p>
                <p className="text-xs text-neutral-400 truncate">
                  {profile.email}
                </p>
              </div>

              {/* Profile Link */}
              <Link
                href="/profile"
                onClick={() => setDropdownOpen(false)}
                className={`flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors
                  ${isRTL ? 'text-right flex-row-reverse' : 'text-left flex-row'}
                `}
              >
                <FaUser className="opacity-75" />
                <span>{t('profile')}</span>
              </Link>

              {/* Sign out Button */}
              <button
                onClick={handleSignOut}
                className={`flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors
                  ${isRTL ? 'text-right flex-row-reverse' : 'text-left flex-row'}
                `}
              >
                <FaSignOutAlt className="opacity-75" />
                <span>{t('logout')}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <Link
          href="/login"
          className="h-10 px-5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium text-sm flex items-center justify-center shadow-md shadow-purple-500/10 hover:shadow-purple-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          {t('login')}
        </Link>
      )}

    </div>
  );
}
