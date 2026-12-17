import React, { useState } from 'react';
import { AuthShell } from '../components/AuthShell';
import { useApp } from '../context/AppContext';

export function ForgotPasswordPage() {
  const { t, lang, navigate, showToast } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passError, setPassError] = useState(false);

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setEmail('ariak.gg@gmail.com');
    }
    showToast('کد تایید به ایمیل شما ارسال شد', 'Verification code sent to your email');
    setStep(2);
  };

  const handleNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      setPassError(true);
      return;
    }
    setPassError(false);
    setStep(3);
  };

  const displayEmail = email.trim() || 'ariak.gg@gmail.com';

  return (
    <AuthShell
      headerActionRoute="login"
      headerActionLabelFa="ورود به حساب"
      headerActionLabelEn="Sign In"
      footerVariant="onboarding"
    >
      <div className="w-full max-w-[480px] flex flex-col gap-gutter-lg">
        {/* Step 1: Request Reset Email */}
        {step === 1 && (
          <section
            aria-labelledby="fp1-title"
            className="bg-surface-card border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-lg"
          >
            <header className="flex flex-col gap-gutter-xs">
              <div className="w-11 h-11 rounded-md bg-primary-container text-on-primary-container border border-outline flex items-center justify-center mb-gutter-xs">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  lock_reset
                </span>
              </div>
              <h1 id="fp1-title" className="font-headline text-headline-md text-on-surface">
                {t('فراموشی رمز عبور', 'Forgot Password')}
              </h1>
              <p className="font-body text-body-md text-on-surface-secondary text-balance">
                {t(
                  'ایمیل ثبت‌شده حساب خود را وارد کنید تا کد تایید بازیابی رمز عبور برای شما ارسال شود.',
                  'Enter your registered email address to receive a password recovery code.'
                )}
              </p>
            </header>

            <form onSubmit={handleSendCode} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('ایمیل حساب کاربری', 'Account Email')}
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ariak.gg@gmail.com"
                  className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                />
              </label>

              <button
                type="submit"
                className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded bg-primary text-on-primary inline-flex items-center justify-center gap-gutter-xs hover:opacity-90 transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card"
              >
                <span className="font-label text-label-lg">
                  {t('ارسال کد بازیابی', 'Send Recovery Code')}
                </span>
              </button>
            </form>

            <footer className="pt-gutter-md border-t border-outline flex items-center justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('login')}
                className="inline-flex items-center gap-gutter-xs text-on-surface-secondary hover:text-on-surface transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {lang === 'fa' ? 'arrow_forward' : 'arrow_back'}
                </span>
                <span className="font-label text-label-md">
                  {t('بازگشت به صفحه ورود', 'Back to Login')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('signup')}
                className="font-label text-label-md text-primary hover:underline"
              >
                {t('ساخت حساب جدید', 'Create Account')}
              </button>
            </footer>
          </section>
        )}

        {/* Step 2: Verify Code & Set New Password */}
        {step === 2 && (
          <section
            aria-labelledby="fp2-title"
            className="bg-surface-card border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-lg"
          >
            <header className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-primary">
                {t('مرحله ۲ از ۲', 'Step 2 of 2')}
              </span>
              <h1 id="fp2-title" className="font-headline text-headline-md text-on-surface">
                {t('تایید کد و رمز جدید', 'Verify Code & New Password')}
              </h1>
              <p className="font-body text-body-md text-on-surface-secondary text-balance">
                {t('کد ۶ رقمی ارسال‌شده به ایمیل', 'Enter the 6-digit code sent to')}{' '}
                <span className="text-on-surface" dir="ltr">
                  {displayEmail}
                </span>{' '}
                {t('را وارد کرده و رمز جدید بسازید.', 'and create a new password.')}
              </p>
            </header>

            <form onSubmit={handleNewPassword} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('کد تایید ۶ رقمی', '6-Digit Verification Code')}
                </span>
                <input
                  type="text"
                  required
                  minLength={6}
                  maxLength={6}
                  inputMode="numeric"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={t('۱۲۳۴۵۶', '123456')}
                  className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('رمز عبور جدید', 'New Password')}
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showNew ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPass}
                    onChange={(e) => {
                      setNewPass(e.target.value);
                      if (passError) setPassError(false);
                    }}
                    placeholder={t('حداقل ۸ کاراکتر', 'Minimum 8 characters')}
                    className="w-full min-h-[40px] ps-gutter-md pe-10 py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((p) => !p)}
                    aria-label={t('نمایش رمز عبور', 'Show password')}
                    className="absolute end-3 text-on-surface-secondary hover:text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {showNew ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('تکرار رمز عبور جدید', 'Confirm New Password')}
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPass}
                    onChange={(e) => {
                      setConfirmPass(e.target.value);
                      if (passError) setPassError(false);
                    }}
                    placeholder={t('رمز عبور جدید را دوباره وارد کنید', 'Re-enter new password')}
                    className="w-full min-h-[40px] ps-gutter-md pe-10 py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    aria-label={t('نمایش تکرار رمز عبور', 'Show confirm password')}
                    className="absolute end-3 text-on-surface-secondary hover:text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {showConfirm ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {passError && (
                  <span role="alert" className="font-body text-body-sm text-error">
                    {t('رمز عبور و تکرار آن یکسان نیستند.', 'Passwords do not match.')}
                  </span>
                )}
              </label>

              <div className="flex items-center gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-elevated text-on-surface border border-outline hover:bg-surface-secondary transition-colors duration-state-change whitespace-nowrap shrink-0"
                >
                  <span className="font-label text-label-md">{t('تغییر ایمیل', 'Change Email')}</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[40px] px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:opacity-90 transition-all duration-state-change"
                >
                  <span className="font-label text-label-lg">{t('تغییر رمز عبور', 'Change Password')}</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Step 3: Reset Success */}
        {step === 3 && (
          <section
            aria-labelledby="fp3-title"
            className="bg-surface-card border border-outline rounded-lg p-gutter-xl flex flex-col items-center text-center gap-gutter-md"
          >
            <div className="w-12 h-12 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                check_circle
              </span>
            </div>
            <h1 id="fp3-title" className="font-headline text-headline-md text-on-surface">
              {t('رمز عبور تغییر کرد', 'Password Updated')}
            </h1>
            <p className="font-body text-body-md text-on-surface-secondary text-balance">
              {t(
                'رمز عبور جدید شما با موفقیت ثبت شد. اکنون می‌توانید وارد حساب TEAMUP خود شوید.',
                'Your new password has been saved. You can now sign in to your TEAMUP account.'
              )}
            </p>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded bg-primary text-on-primary inline-flex items-center justify-center hover:opacity-90 transition-all duration-state-change mt-gutter-xs"
            >
              <span className="font-label text-label-lg">
                {t('ورود به حساب کاربری', 'Sign In')}
              </span>
            </button>
          </section>
        )}
      </div>
    </AuthShell>
  );
}
