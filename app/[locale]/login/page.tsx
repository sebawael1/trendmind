'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import { FaGoogle, FaEnvelope, FaSpinner, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';

export default function LoginPage() {
  const t = useTranslations('Login');
  const locale = useLocale();
  const isRTL = locale === 'ar';

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Cooldown countdown timer
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t('errorInvalidEmail'));
      return;
    }

    setIsLoading(true);
    setError(null);

    const supabase = createClient();
    const origin = window.location.origin;

    const { error: signInError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${origin}/${locale}/auth/callback`,
      },
    });

    setIsLoading(false);

    if (signInError) {
      if (signInError.status === 429 || signInError.message.includes('rate limit')) {
        setError(t('errorRateLimit'));
        setCooldown(60); // 60s cooldown
      } else {
        setError(signInError.message || t('errorGeneric'));
      }
    } else {
      setSuccess(true);
      setCooldown(60); // disable email inputs/button for 60s too
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setError(null);

    const supabase = createClient();
    const origin = window.location.origin;

    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${origin}/${locale}/auth/callback`,
      },
    });

    if (signInError) {
      setIsGoogleLoading(false);
      setError(signInError.message || t('errorGeneric'));
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center p-6 min-h-[calc(100vh-80px)]">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-neutral-200/50 dark:border-neutral-800/50 bg-white/70 dark:bg-neutral-900/70 backdrop-blur-xl p-8 shadow-2xl transition-all duration-300">

        {/* Decorative Top Glow */}
        <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col space-y-6">

          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-800 dark:from-purple-300 dark:via-indigo-300 dark:to-white bg-clip-text text-transparent">
              {t('title')}
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              {t('subtitle')}
            </p>
          </div>

          {/* Success Check-Email State */}
          {success ? (
            <div className="flex flex-col items-center text-center space-y-4 p-4 rounded-xl bg-purple-500/5 border border-purple-500/20">
              <FaCheckCircle className="h-12 w-12 text-purple-500 animate-bounce" />
              <h2 className="text-lg font-semibold text-neutral-800 dark:text-neutral-200">
                {t('checkEmailTitle')}
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {t('checkEmailText', { email })}
              </p>
              {cooldown > 0 && (
                <span className="text-xs font-medium text-neutral-400">
                  {t('cooldownText', { seconds: cooldown })}
                </span>
              )}
            </div>
          ) : (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {t('emailLabel')}
                </label>
                <div className="relative">
                  <span className={`absolute inset-y-0 ${isRTL ? 'right-3' : 'left-3'} flex items-center text-neutral-400`}>
                    <FaEnvelope />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('emailPlaceholder')}
                    disabled={isLoading || cooldown > 0}
                    className={`w-full h-12 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/50 ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} text-sm outline-none transition-all duration-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 disabled:opacity-50`}
                  />
                </div>
              </div>

              {/* Email Submit Button */}
              <button
                type="submit"
                disabled={isLoading || cooldown > 0}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold text-sm shadow-lg shadow-purple-500/20 transition-all duration-200 hover:shadow-purple-500/35 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center space-x-2 disabled:opacity-50 disabled:pointer-events-none"
              >
                {isLoading ? (
                  <FaSpinner className="animate-spin h-5 w-5" />
                ) : cooldown > 0 ? (
                  <span>{t('cooldownText', { seconds: cooldown })}</span>
                ) : (
                  <span>{t('emailButton')}</span>
                )}
              </button>
            </form>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center space-x-2 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm">
              <FaExclamationCircle className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Divider */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-neutral-200 dark:border-neutral-800"></div>
            <span className="flex-shrink mx-4 text-xs text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
              or
            </span>
            <div className="flex-grow border-t border-neutral-200 dark:border-neutral-800"></div>
          </div>

          {/* Google Login Button */}
          <button
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading}
            className="w-full h-12 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white hover:bg-neutral-50 dark:bg-neutral-800 dark:hover:bg-neutral-700/80 text-neutral-700 dark:text-neutral-200 font-semibold text-sm shadow-sm transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {isGoogleLoading ? (
              <FaSpinner className="animate-spin h-5 w-5 text-neutral-500" />
            ) : (
              <>
                <FaGoogle className="h-5 w-5 text-rose-500" />
                <span>{t('googleButton')}</span>
              </>
            )}
          </button>

        </div>
      </div>
    </div>
  );
}
