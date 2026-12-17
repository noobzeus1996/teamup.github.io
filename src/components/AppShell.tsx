import React from 'react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/mockData';
import { AppRoute } from '../types';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const {
    lang,
    setLang,
    t,
    toDigits,
    activeGame,
    setActiveGame,
    route,
    navigate,
    user,
    notifOpen,
    setNotifOpen,
    openReportModal,
    mobileNavOpen,
    setMobileNavOpen,
    incomingCount,
    unreadMessagesCount,
    openReportsCount,
    platformConfig,
    showToast,
  } = useApp();

  const navItems: {
    id: AppRoute;
    icon: string;
    labelFa: string;
    labelEn: string;
    badge?: number;
    badgeHighlight?: boolean;
  }[] = [
    { id: 'dashboard', icon: 'home', labelFa: 'خانه', labelEn: 'Home' },
    { id: 'discover', icon: 'person_search', labelFa: 'کشف بازیکنان', labelEn: 'Discover Players' },
    {
      id: 'requests',
      icon: 'move_to_inbox',
      labelFa: 'درخواست‌های من',
      labelEn: 'My Requests',
      badge: incomingCount,
      badgeHighlight: true,
    },
    { id: 'teams', icon: 'groups', labelFa: 'تیم‌های من', labelEn: 'My Teams' },
    {
      id: 'messages',
      icon: 'chat_bubble',
      labelFa: 'پیام‌ها',
      labelEn: 'Messages',
      badge: user.notifyMessages ? unreadMessagesCount : 0,
      badgeHighlight: route === 'messages',
    },
    { id: 'profile', icon: 'person', labelFa: 'پروفایل', labelEn: 'Profile' },
    { id: 'settings', icon: 'settings', labelFa: 'تنظیمات', labelEn: 'Settings' },
    {
      id: 'admin',
      icon: 'admin_panel_settings',
      labelFa: 'پنل مدیریت',
      labelEn: 'Admin Panel',
      badge: openReportsCount,
      badgeHighlight: route === 'admin',
    },
  ];

  const renderSidebarContent = () => (
    <>
      <div className="flex flex-col gap-gutter-lg p-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="flex items-center px-gutter-xs py-gutter-xs rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <img
              src={ASSETS.logo}
              alt={t('TEAMUP — هم‌تیمی خودت را پیدا کن', 'TEAMUP — Find Your Teammate')}
              referrerPolicy="no-referrer"
              className="h-13 max-w-full w-auto object-contain rounded-sm"
            />
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label={t('بستن منو', 'Close Menu')}
            className="lg:hidden w-9 h-9 rounded bg-surface-elevated text-on-surface-secondary hover:text-on-surface inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <nav aria-label={t('منوی اصلی', 'Main Navigation')} className="flex flex-col gap-gutter-xs">
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-gutter-md py-gutter-sm rounded transition-colors duration-state-change ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-secondary hover:bg-surface-elevated hover:text-on-surface'
                }`}
              >
                <span className="flex items-center gap-gutter-sm min-w-0">
                  <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="font-label text-label-lg whitespace-nowrap truncate">
                    {t(item.labelFa, item.labelEn)}
                  </span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    role="status"
                    className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full tabular-nums shrink-0 ${
                      item.badgeHighlight
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-elevated text-on-surface border border-outline'
                    }`}
                  >
                    <span className="font-label text-label-sm">{toDigits(item.badge)}</span>
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false);
              openReportModal('bug');
            }}
            className="w-full flex items-center justify-between px-gutter-md py-gutter-sm rounded text-on-surface-secondary hover:bg-error-container/50 hover:text-error transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
          >
            <span className="flex items-center gap-gutter-sm min-w-0">
              <span className="material-symbols-outlined text-[20px] text-error shrink-0" aria-hidden="true">
                flag
              </span>
              <span className="font-label text-label-lg whitespace-nowrap truncate">
                {t('گزارش خطا یا تخلف', 'Report Bug / Abuse')}
              </span>
            </span>
          </button>
        </nav>
      </div>

      {/* Sidebar User Summary */}
      <div className="p-gutter-md border-t border-outline flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => navigate('profile')}
          className="relative shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
        >
          <div className="w-9 h-9 rounded-full bg-surface-elevated border border-outline flex items-center justify-center font-headline text-label-lg text-primary">
            {t('آ', 'A')}
          </div>
          {user.showOnline && (
            <span
              role="status"
              aria-label={t('آنلاین', 'Online')}
              className="absolute bottom-0 right-0 inline-block w-2.5 h-2.5 rounded-full bg-success ring-2 ring-surface-secondary"
            />
          )}
        </button>
        <div className="min-w-0 flex-1">
          <p className="font-label text-label-lg text-on-surface truncate">{user.username}</p>
          <p className="font-body text-body-sm text-on-surface-secondary tabular-nums truncate">
            {activeGame === 'codm'
              ? `${t(user.codmRank)} · ${t(user.codmRole)}`
              : `${t(user.cs2Premier)} · ${t(user.cs2Role)}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('login')}
          aria-label={t('خروج از حساب', 'Sign Out')}
          title={t('خروج از حساب', 'Sign Out')}
          className="w-9 h-9 rounded bg-error-container text-on-error-container border border-error/40 hover:bg-error hover:text-on-error inline-flex items-center justify-center shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            logout
          </span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:flex w-[240px] shrink-0 min-h-screen bg-surface-secondary border-e border-outline flex-col justify-between sticky top-0 h-screen overflow-y-auto">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-surface/80 backdrop-blur-sm flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
        >
          <aside className="w-[260px] max-w-[82vw] min-h-screen bg-surface-secondary border-e border-outline flex flex-col justify-between overflow-y-auto">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="h-16 px-gutter-md lg:px-gutter-lg bg-surface-secondary border-b border-outline flex items-center justify-between gap-gutter-sm lg:gap-gutter-md sticky top-0 z-30">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label={t('باز کردن منو', 'Open Menu')}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface-card text-on-surface-secondary border border-outline hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                menu
              </span>
            </button>

            {/* Game Context Switcher */}
            <div
              role="tablist"
              aria-label={t('بازی فعال', 'Active Game')}
              className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded bg-surface border border-outline"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeGame === 'codm'}
                onClick={() => {
                  if (!platformConfig.codmEnabled && route !== 'admin') {
                    showToast('بخش COD Mobile موقتاً توسط مدیریت متوقف شده است', 'COD Mobile is temporarily paused by Admin');
                    return;
                  }
                  setActiveGame('codm');
                }}
                className={`inline-flex items-center gap-gutter-xs px-gutter-sm sm:px-gutter-md py-gutter-xs rounded-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                  activeGame === 'codm'
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-transparent text-on-surface-secondary hover:text-on-surface'
                } ${!platformConfig.codmEnabled ? 'opacity-50' : ''}`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  sports_esports
                </span>
                <span className="font-label text-label-md">COD M</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeGame === 'cs2'}
                onClick={() => {
                  if (!platformConfig.cs2Enabled && route !== 'admin') {
                    showToast('بخش CS2 موقتاً توسط مدیریت متوقف شده است', 'CS2 is temporarily paused by Admin');
                    return;
                  }
                  setActiveGame('cs2');
                }}
                className={`inline-flex items-center gap-gutter-xs px-gutter-sm sm:px-gutter-md py-gutter-xs rounded-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                  activeGame === 'cs2'
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-transparent text-on-surface-secondary hover:text-on-surface'
                } ${!platformConfig.cs2Enabled ? 'opacity-50' : ''}`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  target
                </span>
                <span className="font-label text-label-md">CS2</span>
              </button>
            </div>
          </div>

          {/* Global Actions */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            {/* Language Toggle */}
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

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={t('اعلان‌ها', 'Notifications')}
                aria-expanded={notifOpen}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded bg-surface-card text-on-surface-secondary border border-outline transition-colors duration-state-change hover:bg-surface-elevated hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  notifications
                </span>
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
              </button>

              {notifOpen && (
                <div className="fixed top-16 end-4 sm:end-6 z-50 w-80 bg-surface-card border border-outline rounded-lg p-gutter-md shadow-xl flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between pb-gutter-xs border-b border-outline">
                    <span className="font-title text-title-md text-on-surface">
                      {t('اعلان‌ها', 'Notifications')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      aria-label={t('بستن', 'Close')}
                      className="text-on-surface-secondary hover:text-on-surface"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        close
                      </span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('requests')}
                    className="w-full text-start p-gutter-sm rounded bg-surface-secondary hover:bg-surface-elevated border border-outline flex flex-col gap-1 transition-colors"
                  >
                    <span className="font-label text-label-md text-on-surface">
                      {t('درخواست جدید از RoshanHunter', 'New request from RoshanHunter')}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-secondary tabular-nums">
                      {t('۱۵ دقیقه پیش · ۹۲٪ تطبیق', '15 min ago · 92% Match')}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('messages', { threadId: 'obsidian-five' })}
                    className="w-full text-start p-gutter-sm rounded bg-surface-secondary hover:bg-surface-elevated border border-outline flex flex-col gap-1 transition-colors"
                  >
                    <span className="font-label text-label-md text-on-surface">
                      {t('پیام جدید در گروه Obsidian Five', 'New message in Obsidian Five')}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-secondary tabular-nums">
                      {t('۲۱:۴۵ · آماده رنکد شبانه', '21:45 · Ready for nightly ranked')}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Primary Header CTA (hidden on Discover Players screen as in Stitch design) */}
            {route !== 'discover' && (
              <button
                type="button"
                onClick={() => navigate('discover')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-sm sm:px-gutter-md py-gutter-sm min-h-[40px] rounded bg-primary text-on-primary transition-all duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  person_search
                </span>
                <span className="hidden sm:inline font-label text-label-lg">
                  {t('یافتن هم‌تیمی', 'Find Teammate')}
                </span>
              </button>
            )}
          </div>
        </header>

        {/* Global Maintenance or Admin Announcement Banner */}
        {(platformConfig.maintenanceMode ||
          platformConfig.announcementFa.trim() !== '' ||
          platformConfig.announcementEn.trim() !== '') && (
          <div
            role="status"
            className={`px-gutter-md lg:px-gutter-lg py-gutter-xs border-b flex flex-wrap items-center justify-between gap-gutter-sm ${
              platformConfig.maintenanceMode
                ? 'bg-warning-container text-on-warning-container border-warning/35'
                : 'bg-primary-container/60 text-on-primary-container border-primary/30'
            }`}
          >
            <div className="flex items-center gap-gutter-xs min-w-0">
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                {platformConfig.maintenanceMode ? 'engineering' : 'campaign'}
              </span>
              <span className="font-label text-label-md truncate">
                {platformConfig.maintenanceMode
                  ? t(
                      'حالت تعمیر و نگهداری فعال است — دسترسی عمومی محدود شده و کنترل کامل از پنل مدیریت برقرار است.',
                      'Maintenance mode is active — public matchmaking is limited while Admin access remains active.'
                    )
                  : t(platformConfig.announcementFa, platformConfig.announcementEn)}
              </span>
            </div>
            {route !== 'admin' && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="font-label text-label-sm underline shrink-0 hover:opacity-80"
              >
                {t('تنظیمات مدیریت', 'Admin Controls')}
              </button>
            )}
          </div>
        )}

        {/* Main Screen Workspace */}
        {children}
      </div>
    </div>
  );
}
