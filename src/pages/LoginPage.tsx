import React, { useState } from 'react';
import { AuthShell } from '../components/AuthShell';
import { useApp } from '../context/AppContext';

export function LoginPage() {
  const { t, navigate, showToast, updateUser } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = identifier.trim();
    if (cleanId && !cleanId.includes('@')) {
      updateUser({ username: cleanId });
    } else if (cleanId && cleanId.includes('@')) {
      updateUser({ email: cleanId });
    }
    showToast('با موفقیت وارد حساب TEAMUP شدید', 'Signed in to TEAMUP');
    navigate('dashboard');
  };

  const handleGoogleLogin = () => {
    showToast('ورود سریع با حساب گوگل انجام شد', 'Signed in with Google');
    navigate('dashboard');
  };

  return (
    <AuthShell
      headerActionRoute="signup"
      headerActionLabelFa="ساخت حساب جدید"
      headerActionLabelEn="Create Account"
      footerVariant="login"
    >
      <section
        aria-labelledby="login-title"
        className="w-full max-w-[460px] bg-surface-card border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-lg"
      >
        <header className="flex flex-col gap-gutter-xs">
          <h1 id="login-title" className="font-headline text-headline-md text-on-surface">
            {t('ورود به TEAMUP', 'Sign In to TEAMUP')}
          </h1>
          <p className="font-body text-body-md text-on-surface-secondary text-balance">
            {t(
              'برای دسترسی به تیم‌ها، پیام‌ها و پیدا کردن هم‌تیمی جدید وارد حساب خود شوید.',
              'Sign in to access your teams, messages, and find new teammates.'
            )}
          </p>
        </header>

        {/* Google OAuth Quick Login */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded bg-surface-elevated text-on-surface border border-outline hover:border-primary inline-flex items-center justify-center gap-gutter-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.6-5.5 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
            />
          </svg>
          <span className="font-label text-label-lg">
            {t('ورود سریع با حساب گوگل', 'Quick Sign In with Google')}
          </span>
        </button>

        <div className="flex items-center gap-gutter-sm">
          <div className="h-px flex-1 bg-outline" />
          <span className="font-body text-body-sm text-on-surface-secondary">
            {t('یا با نام کاربری و رمز', 'or with username & password')}
          </span>
          <div className="h-px flex-1 bg-outline" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              {t('نام کاربری یا ایمیل', 'Username or Email')}
            </span>
            <input
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={t('AriaK یا ariak.gg@gmail.com', 'AriaK or ariak.gg@gmail.com')}
              className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              {t('رمز عبور', 'Password')}
            </span>
            <div className="relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('رمز عبور خود را وارد کنید', 'Enter your password')}
                className="w-full min-h-[40px] ps-gutter-md pe-10 py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={t('نمایش رمز عبور', 'Show password')}
                className="absolute end-3 text-on-surface-secondary hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </label>

          <div className="flex items-center justify-between gap-gutter-sm">
            <label className="inline-flex items-center gap-gutter-xs cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded-sm bg-surface-secondary border-outline text-primary focus:ring-primary accent-primary"
              />
              <span className="font-body text-body-sm text-on-surface-secondary">
                {t('مرا به خاطر بسپار', 'Remember me')}
              </span>
            </label>
            <button
              type="button"
              onClick={() => navigate('forgot-password')}
              className="font-label text-label-md text-primary hover:underline"
            >
              {t('فراموشی رمز عبور؟', 'Forgot password?')}
            </button>
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded bg-primary text-on-primary inline-flex items-center justify-center gap-gutter-xs hover:opacity-90 transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card mt-gutter-xs"
          >
            <span className="font-label text-label-lg">
              {t('ورود به حساب کاربری', 'Sign In')}
            </span>
          </button>
        </form>
      </section>
    </AuthShell>
  );
}
