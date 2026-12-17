import React, { useState } from 'react';
import { AuthShell } from '../components/AuthShell';
import { useApp } from '../context/AppContext';
import { GameId } from '../types';

export function SignupPage() {
  const { t, toDigits, lang, navigate, updateUser, setActiveGame, showToast, platformConfig } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(platformConfig.requireGoogleVerify ? 1 : 2);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passError, setPassError] = useState(false);
  const [starterGame, setStarterGame] = useState<GameId>('codm');
  const [starterRank, setStarterRank] = useState('legendary');
  const [starterRole, setStarterRole] = useState('sniper');
  const [voicePref, setVoicePref] = useState<'active' | 'none'>('active');

  const steps = [
    { id: 1 as const, labelFa: 'تایید گوگل', labelEn: 'Google Verify' },
    { id: 2 as const, labelFa: 'نام کاربری و رمز', labelEn: 'Username & Password' },
    { id: 3 as const, labelFa: 'تکمیل پروفایل', labelEn: 'Complete Profile' },
  ];

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setPassError(true);
      return;
    }
    setPassError(false);
    if (username.trim()) {
      updateUser({ username: username.trim() });
    }
    setStep(3);
  };

  const applyOnboardingProfile = (targetRoute: 'profile' | 'dashboard') => {
    const rankMap: Record<string, { fa: string; en: string }> = {
      legendary: { fa: 'رنک لجندری', en: 'Legendary Rank' },
      grandmaster: { fa: 'گرندمستر ۵', en: 'Grand Master V' },
      master: { fa: 'مستر ۴', en: 'Master IV' },
      pro: { fa: 'پرو', en: 'Pro' },
    };
    const roleMap: Record<string, { fa: string; en: string }> = {
      sniper: { fa: 'اسنایپر', en: 'Sniper' },
      rusher: { fa: 'راشر', en: 'Rusher' },
      igl: { fa: 'تاکتیکال (IGL)', en: 'Tactical (IGL)' },
      support: { fa: 'ساپورت', en: 'Support' },
    };

    setActiveGame(starterGame);
    updateUser({
      ...(username.trim() ? { username: username.trim() } : {}),
      primaryGame: starterGame,
      codmRank: rankMap[starterRank] ?? rankMap.legendary,
      codmRole: roleMap[starterRole] ?? roleMap.sniper,
      preferNoVoice: voicePref === 'none',
    });
    showToast('پروفایل شما ذخیره شد', 'Your gaming profile was saved');
    navigate(targetRoute);
  };

  return (
    <AuthShell
      showTagline
      headerActionRoute="login"
      headerActionLabelFa="ورود به حساب"
      headerActionLabelEn="Sign In"
      footerVariant="onboarding"
    >
      <div className="w-full max-w-[540px] flex flex-col gap-gutter-lg">
        {!platformConfig.allowSignups ? (
          <section className="bg-surface-card border border-outline rounded-lg p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <span className="material-symbols-outlined text-[36px] text-warning" aria-hidden="true">
              person_off
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">
              {t('ثبت‌نام موقتاً بسته است', 'Registrations Temporarily Closed')}
            </h1>
            <p className="font-body text-body-md text-on-surface-secondary">
              {t(
                'پذیرش حساب جدید توسط مدیریت پلتفرم به صورت موقت متوقف شده است. اگر حساب دارید وارد شوید یا به داشبورد بازگردید.',
                'New account registration has been temporarily paused by platform administration.'
              )}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('login')}
                className="min-h-[40px] px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md"
              >
                {t('ورود به حساب', 'Sign In')}
              </button>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-elevated text-on-surface border border-outline font-label text-label-md"
              >
                {t('پنل مدیریت', 'Admin Panel')}
              </button>
            </div>
          </section>
        ) : (
          <>
        {/* Stepper Header */}
        <nav aria-label={t('مراحل ثبت‌نام', 'Registration steps')} className="bg-surface-card border border-outline rounded-md p-gutter-md">
          <ol className="grid grid-cols-3 gap-gutter-sm">
            {steps.map((s) => {
              const isCurrent = step === s.id;
              const isDone = step > s.id;
              return (
                <li
                  key={s.id}
                  className={`flex items-center gap-gutter-xs p-gutter-xs rounded ${
                    isCurrent
                      ? 'bg-primary-container text-on-primary-container'
                      : isDone
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-surface-secondary text-on-surface-secondary'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full inline-flex items-center justify-center font-label text-label-sm tabular-nums shrink-0 ${
                      isCurrent
                        ? 'bg-primary text-on-primary'
                        : isDone
                        ? 'bg-success text-on-success'
                        : 'bg-surface-elevated text-on-surface-secondary border border-outline'
                    }`}
                  >
                    {toDigits(s.id)}
                  </span>
                  <span className="font-label text-label-sm truncate">{t(s.labelFa, s.labelEn)}</span>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Step 1: Google Verification */}
        {step === 1 && (
          <section
            aria-labelledby="step1-title"
            className="bg-surface-card border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-lg"
          >
            <header className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-primary">
                {t('مرحله ۱ از ۳', 'Step 1 of 3')}
              </span>
              <h1 id="step1-title" className="font-headline text-headline-md text-on-surface">
                {t('شروع و تایید هویت با گوگل', 'Start & Verify with Google')}
              </h1>
              <p className="font-body text-body-md text-on-surface-secondary text-balance">
                {t(
                  'برای ساخت حساب امن در TEAMUP و جلوگیری از حساب‌های جعلی، ابتدا ایمیل خود را با سرویس گوگل تایید کنید.',
                  'To create a verified TEAMUP account and prevent fake profiles, verify your email with Google first.'
                )}
              </p>
            </header>

            <div className="p-gutter-md rounded-md bg-surface-secondary border border-outline flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-[20px] text-primary shrink-0 mt-0.5" aria-hidden="true">
                verified_user
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <p className="font-label text-label-md text-on-surface">
                  {t('تایید سریع و بدون نیاز به کد پیامکی', 'Fast verification without SMS codes')}
                </p>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  {t(
                    'پس از تایید گوگل، نام کاربری گیمینگ و رمز عبور خود را تنظیم می‌کنید.',
                    'After Google verification, you will set your gaming username and password.'
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full min-h-[48px] px-gutter-md py-gutter-sm rounded bg-primary text-on-primary inline-flex items-center justify-center gap-gutter-sm hover:opacity-90 transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span className="font-label text-label-lg">
                {t('تایید و ادامه با حساب گوگل', 'Verify & Continue with Google')}
              </span>
            </button>

            <footer className="pt-gutter-md border-t border-outline flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-on-surface-secondary">
                {t('قبلاً ثبت‌نام کرده‌اید؟', 'Already have an account?')}
              </span>
              <button
                type="button"
                onClick={() => navigate('login')}
                className="font-label text-label-md text-primary hover:underline"
              >
                {t('ورود به حساب کاربری', 'Sign In')}
              </button>
            </footer>
          </section>
        )}

        {/* Step 2: Username & Password */}
        {step === 2 && (
          <section
            aria-labelledby="step2-title"
            className="bg-surface-card border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-lg"
          >
            <header className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-primary">
                  {t('مرحله ۲ از ۳', 'Step 2 of 3')}
                </span>
                <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container border border-success/30 inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span>{t('گوگل تایید شد (ariak.gg@gmail.com)', 'Google Verified (ariak.gg@gmail.com)')}</span>
                </span>
              </div>
              <h1 id="step2-title" className="font-headline text-headline-md text-on-surface">
                {t('تنظیم نام کاربری و رمز عبور', 'Set Username & Password')}
              </h1>
              <p className="font-body text-body-md text-on-surface-secondary">
                {t(
                  'نام کاربری شما در جستجوی بازیکنان و کارت‌های تیمی نمایش داده می‌شود.',
                  'Your username is shown in player search and team cards.'
                )}
              </p>
            </header>

            <form onSubmit={handleCredentialsSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('نام کاربری (Username)', 'Username')}
                </span>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={t('مثلاً: AriaK_SNIPER', 'e.g., AriaK_SNIPER')}
                  className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                />
                <span className="font-body text-body-sm text-on-surface-secondary">
                  {t('حداقل ۳ کاراکتر انگلیسی، عدد یا آندرلاین.', 'Minimum 3 letters, numbers, or underscores.')}
                </span>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('رمز عبور', 'Password')}
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passError) setPassError(false);
                    }}
                    placeholder={t('حداقل ۸ کاراکتر', 'Minimum 8 characters')}
                    className="w-full min-h-[40px] ps-gutter-md pe-10 py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    aria-label={t('نمایش رمز عبور', 'Show password')}
                    className="absolute end-3 text-on-surface-secondary hover:text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {showPass ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('تکرار رمز عبور', 'Confirm Password')}
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (passError) setPassError(false);
                    }}
                    placeholder={t('رمز عبور را دوباره وارد کنید', 'Re-enter password')}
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
                  <span className="font-label text-label-md">{t('مرحله قبل', 'Previous Step')}</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[40px] px-gutter-md py-gutter-sm rounded bg-primary text-on-primary inline-flex items-center justify-center gap-gutter-xs hover:opacity-90 transition-all duration-state-change"
                >
                  <span className="font-label text-label-lg">
                    {t('ثبت و رفتن به تکمیل پروفایل', 'Save & Complete Profile')}
                  </span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Step 3: Guide to Profile Completion */}
        {step === 3 && (
          <section
            aria-labelledby="step3-title"
            className="bg-surface-card border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-lg"
          >
            <header className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-success inline-flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  check_circle
                </span>
                <span>{t('حساب کاربری با موفقیت ساخته شد', 'Account Created Successfully')}</span>
              </span>
              <h1 id="step3-title" className="font-headline text-headline-md text-on-surface">
                {t('تکمیل پروفایل گیمینگ', 'Complete Gaming Profile')}
              </h1>
              <p className="font-body text-body-md text-on-surface-secondary text-balance">
                {t(
                  'برای اینکه سیستم تطبیق بهترین هم‌تیمی‌ها را به شما پیشنهاد دهد، بازی اصلی، رنک و نقش خود را مشخص کنید.',
                  'Set your primary game, rank, and role so our matching system can recommend the best teammates.'
                )}
              </p>
            </header>

            <div className="flex flex-col gap-gutter-md">
              {/* Game Selection */}
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('انتخاب بازی اصلی', 'Select Primary Game')}
                </span>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setStarterGame('codm')}
                    className={`p-gutter-md rounded-md text-start flex flex-col gap-gutter-xs transition-colors duration-state-change border ${
                      starterGame === 'codm'
                        ? 'bg-primary-container text-on-primary-container border-primary'
                        : 'bg-surface-secondary text-on-surface border-outline hover:border-secondary'
                    }`}
                  >
                    <span className="font-title text-title-md">COD Mobile</span>
                    <span className="font-body text-body-sm text-on-surface-secondary">
                      {t('اسنایپر، راشر، ساپورت', 'Sniper, Rusher, Support')}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStarterGame('cs2')}
                    className={`p-gutter-md rounded-md text-start flex flex-col gap-gutter-xs transition-colors duration-state-change border ${
                      starterGame === 'cs2'
                        ? 'bg-primary-container text-on-primary-container border-primary'
                        : 'bg-surface-secondary text-on-surface border-outline hover:border-secondary'
                    }`}
                  >
                    <span className="font-title text-title-md">Counter-Strike 2</span>
                    <span className="font-body text-body-sm text-on-surface-secondary">
                      {t('پریمیر، AWPer، انتری', 'Premier, AWPer, Entry')}
                    </span>
                  </button>
                </div>
              </div>

              {/* Role & Rank */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    {t('رنک فعلی', 'Current Rank')}
                  </span>
                  <select
                    value={starterRank}
                    onChange={(e) => setStarterRank(e.target.value)}
                    className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                  >
                    <option value="legendary">{t('لجندری (Legendary)', 'Legendary')}</option>
                    <option value="grandmaster">{t('گرندمستر (Grand Master)', 'Grand Master')}</option>
                    <option value="master">{t('مستر (Master)', 'Master')}</option>
                    <option value="pro">{t('پرو (Pro)', 'Pro')}</option>
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    {t('نقش ترجیحی', 'Preferred Role')}
                  </span>
                  <select
                    value={starterRole}
                    onChange={(e) => setStarterRole(e.target.value)}
                    className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                  >
                    <option value="sniper">{t('اسنایپر (Sniper)', 'Sniper')}</option>
                    <option value="rusher">{t('راشر (Rusher)', 'Rusher')}</option>
                    <option value="igl">{t('تاکتیکال (IGL)', 'Tactical (IGL)')}</option>
                    <option value="support">{t('ساپورت (Support)', 'Support')}</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('وضعیت ارتباط صوتی', 'Voice Comms Preference')}
                </span>
                <select
                  value={voicePref}
                  onChange={(e) => setVoicePref(e.target.value as 'active' | 'none')}
                  className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                >
                  <option value="active">
                    {t('میکروفون فعال (دیسکورد / داخل بازی)', 'Mic Active (Discord / In-Game)')}
                  </option>
                  <option value="none">
                    {t('مایل به صحبت نیستم (هماهنگی متنی)', 'Prefer not to talk (Text coordination)')}
                  </option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => applyOnboardingProfile('profile')}
                className="flex-1 min-h-[44px] px-gutter-md py-gutter-sm rounded bg-primary text-on-primary inline-flex items-center justify-center gap-gutter-xs hover:opacity-90 transition-all duration-state-change whitespace-nowrap"
              >
                <span className="font-label text-label-lg">
                  {t('ذخیره و ورود به پروفایل', 'Save & Go to Profile')}
                </span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {lang === 'fa' ? 'arrow_back' : 'arrow_forward'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => applyOnboardingProfile('dashboard')}
                className="min-h-[44px] px-gutter-md py-gutter-sm rounded bg-surface-elevated text-on-surface-secondary border border-outline inline-flex items-center justify-center hover:text-on-surface transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="font-label text-label-md">{t('تکمیل بعدی', 'Continue')}</span>
              </button>
            </div>
          </section>
        )}
          </>
        )}
      </div>
    </AuthShell>
  );
}
