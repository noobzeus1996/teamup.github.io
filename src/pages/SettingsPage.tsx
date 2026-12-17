import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Language } from '../types';

export function SettingsPage() {
  const { lang, setLang, t, navigate, user, updateUser, showToast } = useApp();

  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [codmUid, setCodmUid] = useState(user.codmUid);
  const [playHoursFa, setPlayHoursFa] = useState(user.playHours.fa);
  const [selectedLang, setSelectedLang] = useState<Language>(lang);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({
      username: username.trim() || user.username,
      email: email.trim() || user.email,
      codmUid: codmUid.trim() || user.codmUid,
      playHours: {
        fa: playHoursFa.trim() || user.playHours.fa,
        en: playHoursFa.trim() || user.playHours.en,
      },
    });
    if (selectedLang !== lang) {
      setLang(selectedLang);
    }
    showToast('تنظیمات با موفقیت ذخیره شد', 'Settings saved successfully');
  };

  return (
    <main className="flex-1 p-gutter-lg max-w-[960px] w-full mx-auto flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-md text-on-surface">
          {t('تنظیمات حساب', 'Account Settings')}
        </h1>
        <p className="font-body text-body-md text-on-surface-secondary">
          {t(
            'مدیریت مشخصات کاربری، حریم خصوصی، اعلان‌ها، زبان و امنیت',
            'Manage account details, privacy, notifications, language, and security'
          )}
        </p>
      </div>

      {/* Account & Profile Info */}
      <form
        onSubmit={handleSave}
        aria-label={t('اطلاعات حساب', 'Account Info')}
        className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <h2 className="font-title text-title-md text-on-surface border-b border-outline pb-gutter-sm">
          {t('اطلاعات حساب و پروفایل', 'Account & Profile Info')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              {t('نام کاربری', 'Username')}
            </span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              {t('ایمیل', 'Email')}
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              {t('شناسه COD Mobile (UID)', 'COD Mobile UID')}
            </span>
            <input
              type="text"
              value={codmUid}
              onChange={(e) => setCodmUid(e.target.value)}
              className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              {t('زبان رابط کاربری', 'Interface Language')}
            </span>
            <select
              value={selectedLang}
              onChange={(e) => {
                const next = e.target.value as Language;
                setSelectedLang(next);
                setLang(next);
              }}
              className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
            >
              <option value="fa">{t('فارسی (RTL)', 'Persian (RTL)')}</option>
              <option value="en">English (LTR)</option>
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs md:col-span-2">
            <span className="font-label text-label-md text-on-surface">
              {t('ساعات بازی', 'Play Hours')}
            </span>
            <input
              type="text"
              value={playHoursFa}
              onChange={(e) => setPlayHoursFa(e.target.value)}
              className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none tabular-nums"
            />
          </label>
        </div>
        <div className="flex justify-end pt-gutter-xs">
          <button
            type="submit"
            className="px-gutter-md py-gutter-sm min-h-[40px] rounded bg-primary text-on-primary hover:opacity-90 transition-all duration-state-change whitespace-nowrap"
          >
            <span className="font-label text-label-md">{t('ذخیره تغییرات', 'Save Changes')}</span>
          </button>
        </div>
      </form>

      {/* Privacy & Notifications */}
      <section
        aria-label={t('حریم خصوصی و اعلان‌ها', 'Privacy & Notifications')}
        className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <h2 className="font-title text-title-md text-on-surface border-b border-outline pb-gutter-sm">
          {t('حریم خصوصی و اعلان‌ها', 'Privacy & Notifications')}
        </h2>

        <label className="flex items-center justify-between gap-gutter-md py-gutter-xs cursor-pointer">
          <div>
            <p className="font-label text-label-lg text-on-surface">
              {t('نمایش وضعیت آنلاین', 'Show Online Status')}
            </p>
            <p className="font-body text-body-sm text-on-surface-secondary">
              {t(
                'سایر بازیکنان می‌توانند آماده بودن شما برای بازی را ببینند.',
                'Other players can see when you are ready to play.'
              )}
            </p>
          </div>
          <input
            type="checkbox"
            checked={user.showOnline}
            onChange={(e) => updateUser({ showOnline: e.target.checked })}
            className="w-5 h-5 rounded bg-surface-secondary border-outline text-primary focus:ring-primary accent-primary shrink-0"
          />
        </label>

        <label className="flex items-center justify-between gap-gutter-md py-gutter-xs border-t border-outline cursor-pointer">
          <div>
            <p className="font-label text-label-lg text-on-surface">
              {t('اعلان درخواست تیمی جدید', 'New Team Request Alerts')}
            </p>
            <p className="font-body text-body-sm text-on-surface-secondary">
              {t(
                'دریافت هشدار هنگام ارسال درخواست همکاری یا دعوت به تیم.',
                'Receive alerts when someone sends a team request or invite.'
              )}
            </p>
          </div>
          <input
            type="checkbox"
            checked={user.notifyRequests}
            onChange={(e) => updateUser({ notifyRequests: e.target.checked })}
            className="w-5 h-5 rounded bg-surface-secondary border-outline text-primary focus:ring-primary accent-primary shrink-0"
          />
        </label>

        <label className="flex items-center justify-between gap-gutter-md py-gutter-xs border-t border-outline cursor-pointer">
          <div>
            <p className="font-label text-label-lg text-on-surface">
              {t('اعلان پیام‌های مستقیم', 'Direct Message Alerts')}
            </p>
            <p className="font-body text-body-sm text-on-surface-secondary">
              {t(
                'نمایش شمارنده پیام‌های خوانده‌نشده در نوار کناری.',
                'Show unread message badge in the sidebar.'
              )}
            </p>
          </div>
          <input
            type="checkbox"
            checked={user.notifyMessages}
            onChange={(e) => updateUser({ notifyMessages: e.target.checked })}
            className="w-5 h-5 rounded bg-surface-secondary border-outline text-primary focus:ring-primary accent-primary shrink-0"
          />
        </label>

        <label className="flex items-center justify-between gap-gutter-md py-gutter-xs border-t border-outline cursor-pointer">
          <div>
            <p className="font-label text-label-lg text-on-surface">
              {t('مایل به صحبت نیستم (بدون ویس چت)', 'Prefer not to talk (No Voice Chat)')}
            </p>
            <p className="font-body text-body-sm text-on-surface-secondary">
              {t(
                'به هم‌تیمی‌ها نشان می‌دهد که ترجیح می‌دهید از طریق پیام متنی هماهنگ شوید.',
                'Lets teammates know you prefer text coordination.'
              )}
            </p>
          </div>
          <input
            type="checkbox"
            checked={user.preferNoVoice}
            onChange={(e) => updateUser({ preferNoVoice: e.target.checked })}
            className="w-5 h-5 rounded bg-surface-secondary border-outline text-primary focus:ring-primary accent-primary shrink-0"
          />
        </label>
      </section>

      {/* Security & Logout */}
      <section
        aria-label={t('امنیت و خروج', 'Security & Sign Out')}
        className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div>
          <h2 className="font-title text-title-md text-on-surface">
            {t('امنیت و خروج از حساب', 'Security & Sign Out')}
          </h2>
          <p className="font-body text-body-sm text-on-surface-secondary">
            {t(
              'تغییر رمز عبور یا خروج از نشست فعلی TEAMUP.',
              'Change your password or sign out of your current TEAMUP session.'
            )}
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('forgot-password')}
            className="px-gutter-md py-gutter-sm min-h-[40px] rounded bg-surface-elevated text-on-surface border border-outline hover:border-primary transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="font-label text-label-md">{t('تغییر رمز عبور', 'Change Password')}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('login')}
            className="px-gutter-md py-gutter-sm min-h-[40px] rounded bg-error-container text-on-error-container border border-outline hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap"
          >
            <span className="font-label text-label-md">{t('خروج از حساب', 'Sign Out')}</span>
          </button>
        </div>
      </section>
    </main>
  );
}
