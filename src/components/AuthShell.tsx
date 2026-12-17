import React from 'react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/mockData';
import { AppRoute } from '../types';

interface AuthShellProps {
  children: React.ReactNode;
  showTagline?: boolean;
  headerActionRoute: AppRoute;
  headerActionLabelFa: string;
  headerActionLabelEn: string;
  footerVariant?: 'login' | 'onboarding';
}

export function AuthShell({
  children,
  showTagline = false,
  headerActionRoute,
  headerActionLabelFa,
  headerActionLabelEn,
  footerVariant = 'onboarding',
}: AuthShellProps) {
  const { lang, setLang, t, navigate } = useApp();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface">
      {/* Minimal Auth Top Bar */}
      <header className="h-16 px-gutter-md lg:px-gutter-lg border-b border-outline bg-surface-secondary flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-gutter-sm rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <img
            src={ASSETS.logo}
            alt={t('TEAMUP — هم‌تیمی خودت را پیدا کن', 'TEAMUP — Find Your Teammate')}
            referrerPolicy="no-referrer"
            className="h-9 w-auto object-contain rounded-sm"
          />
          {showTagline && (
            <>
              <span className="hidden sm:inline-block h-5 w-px bg-outline" aria-hidden="true" />
              <span className="hidden sm:inline font-body text-body-sm text-on-surface-secondary">
                {t('پلتفرمی برای پیدا کردن همتیمی', 'A platform to find your teammate')}
              </span>
            </>
          )}
        </button>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <div
            className="inline-flex items-center p-gutter-xs rounded bg-surface border border-outline"
            role="group"
            aria-label={t('زبان', 'Language')}
          >
            <button
              type="button"
              onClick={() => setLang('fa')}
              className={`px-gutter-sm py-gutter-xs rounded-sm transition-colors duration-state-change ${
                lang === 'fa'
                  ? 'bg-surface-elevated text-on-surface'
                  : 'bg-transparent text-on-surface-secondary hover:text-on-surface'
              }`}
            >
              <span className="font-label text-label-sm">فا</span>
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-gutter-sm py-gutter-xs rounded-sm transition-colors duration-state-change ${
                lang === 'en'
                  ? 'bg-surface-elevated text-on-surface'
                  : 'bg-transparent text-on-surface-secondary hover:text-on-surface'
              }`}
            >
              <span className="font-label text-label-sm">EN</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate(headerActionRoute)}
            className="px-gutter-md py-gutter-xs min-h-[36px] rounded bg-surface-elevated text-on-surface border border-outline hover:border-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            <span className="font-label text-label-md">{t(headerActionLabelFa, headerActionLabelEn)}</span>
          </button>
        </div>
      </header>

      {/* Centered Auth Workspace */}
      <main className="flex-1 teamup-hero-glow flex items-center justify-center p-gutter-lg lg:p-gutter-xl">
        {children}
      </main>

      {/* Minimal Auth Footer */}
      <footer className="py-gutter-md px-gutter-lg border-t border-outline bg-surface-secondary flex flex-wrap items-center justify-between gap-gutter-sm text-on-surface-secondary">
        <span className="font-body text-body-sm">
          {footerVariant === 'login'
            ? t('TEAMUP · پلتفرم هم‌تیمی گیمینگ', 'TEAMUP · Gaming Teammate Platform')
            : t('TEAMUP · پلتفرم تخصصی یافتن هم‌تیمی گیمینگ', 'TEAMUP · Competitive Gaming Teammate Platform')}
        </span>
        <span className="font-body text-body-sm">
          {t('پشتیبانی از COD Mobile و Counter-Strike 2', 'Supporting COD Mobile and Counter-Strike 2')}
        </span>
      </footer>
    </div>
  );
}
