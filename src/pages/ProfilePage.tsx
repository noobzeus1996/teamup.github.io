import React from 'react';
import { PlayerAvatar } from '../components/ResilientImage';
import { useApp } from '../context/AppContext';
import { ASSETS, RECENT_ACTIVE_PLAYERS } from '../data/mockData';

export function ProfilePage() {
  const {
    t,
    navigate,
    setSelectedProfileId,
    selectedProfileId,
    user,
    players,
    sentPlayerIds,
    sendPlayerRequest,
    openReportModal,
  } = useApp();

  const matchedPlayer = selectedProfileId
    ? players.find((p) => p.id === selectedProfileId)
    : undefined;

  const matchedRecent =
    !matchedPlayer && selectedProfileId
      ? RECENT_ACTIVE_PLAYERS.find((r) => r.id === selectedProfileId)
      : undefined;

  const isOwnProfile = !matchedPlayer && !matchedRecent;
  const isSent = matchedPlayer ? sentPlayerIds.includes(matchedPlayer.id) : false;

  const profileName = matchedPlayer
    ? matchedPlayer.username
    : matchedRecent
    ? matchedRecent.username
    : user.username;

  const profileAvatar = matchedPlayer
    ? matchedPlayer.avatarUrl
    : matchedRecent
    ? undefined
    : ASSETS.avatar1;

  const profileInitial = matchedPlayer
    ? t(matchedPlayer.initial)
    : matchedRecent
    ? matchedRecent.initial
    : t('آ', 'A');

  const profileBio = matchedPlayer
    ? t(matchedPlayer.bio)
    : matchedRecent
    ? t(matchedRecent.subtitle)
    : t(user.bio);

  const profileRegion = matchedPlayer ? t(matchedPlayer.region) : t(user.region);
  const profileLanguages = matchedPlayer ? t(matchedPlayer.languageTag) : t(user.languages);
  const showNoVoiceBadge = matchedPlayer
    ? matchedPlayer.micStatus === 'no-talk'
    : isOwnProfile
    ? user.preferNoVoice
    : false;

  const isOnline = matchedPlayer ? matchedPlayer.status === 'online' : isOwnProfile ? user.showOnline : true;

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-[1280px] w-full mx-auto flex flex-col gap-gutter-xl">
      {!isOwnProfile && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSelectedProfileId(null)}
            className="inline-flex items-center gap-gutter-xs text-primary hover:underline font-label text-label-md"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              person
            </span>
            <span>{t('بازگشت به پروفایل من (AriaK)', 'Back to My Profile (AriaK)')}</span>
          </button>
        </div>
      )}

      {/* Profile Header Card */}
      <section
        aria-label={t('مشخصات بازیکن', 'Player overview')}
        className="bg-surface-card border border-outline rounded-lg p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-lg"
      >
        <div className="flex items-center gap-gutter-md">
          <div className="relative shrink-0">
            <PlayerAvatar
              src={profileAvatar}
              alt={profileName}
              initial={profileInitial}
              initialColor="primary"
              sizeClass="w-20 h-20"
              textClass="text-headline-md"
            />
            <span
              aria-label={isOnline ? t('آنلاین', 'Online') : t('در حال بازی', 'In-Game')}
              className={`absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full ring-2 ring-surface-card ${
                isOnline ? 'bg-success' : 'bg-warning'
              }`}
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-md text-on-surface">{profileName}</h1>
              <span
                className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full border whitespace-nowrap ${
                  isOnline
                    ? 'bg-success-container text-on-success-container border-success/30'
                    : 'bg-warning-container text-on-warning-container border-warning/30'
                }`}
              >
                {isOnline ? t('آنلاین', 'Online') : t('در حال بازی', 'In-Game')}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-secondary max-w-prose text-balance">
              {profileBio}
            </p>
            <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs">
              <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-surface-elevated text-on-surface-secondary">
                {profileRegion}
              </span>
              <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-surface-elevated text-on-surface-secondary">
                {profileLanguages}
              </span>
              {showNoVoiceBadge && (
                <span className="font-label text-label-sm inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded-sm bg-surface-elevated text-on-surface-secondary border border-outline">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    mic_off
                  </span>
                  <span>{t('مایل به صحبت نیستم', 'Prefer not to talk')}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          {isOwnProfile ? (
            <button
              type="button"
              onClick={() => navigate('settings')}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded bg-surface-elevated text-on-surface border border-outline hover:border-primary transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="font-label text-label-lg">{t('ویرایش پروفایل', 'Edit Profile')}</span>
            </button>
          ) : (
            <>
              {matchedPlayer && (
                <button
                  type="button"
                  disabled={isSent}
                  onClick={() => sendPlayerRequest(matchedPlayer)}
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded transition-all duration-state-change whitespace-nowrap ${
                    isSent
                      ? 'bg-success-container text-on-success-container border border-success/30 cursor-default'
                      : 'bg-primary text-on-primary hover:opacity-90'
                  }`}
                >
                  <span className="font-label text-label-lg">
                    {isSent ? t('درخواست ارسال شد', 'Request Sent') : t('ارسال درخواست', 'Send Request')}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('messages', { threadId: matchedPlayer?.id === 'kurovex' ? 'kurovex' : matchedPlayer?.id === 'soramid' ? 'soramid' : 'obsidian-five' })}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded bg-surface-elevated text-on-surface border border-outline hover:border-primary transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="font-label text-label-lg">{t('ارسال پیام', 'Send Message')}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => openReportModal('abuse')}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded bg-surface-elevated text-error border border-outline hover:border-error transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              flag
            </span>
            <span className="font-label text-label-lg">{t('گزارش تخلف', 'Report Player')}</span>
          </button>
        </div>
      </section>

      {/* Stats & Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Game Profiles (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-md">
          <article className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline pb-gutter-sm">
              <h2 className="font-title text-title-lg text-on-surface">
                {t('آمار و نقش در COD Mobile', 'COD Mobile Stats & Role')}
              </h2>
              <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container">
                {matchedPlayer && matchedPlayer.game === 'codm'
                  ? t(matchedPlayer.rankLabel)
                  : t(user.codmRank)}
              </span>
            </header>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
              <div className="p-gutter-sm rounded bg-surface-secondary border border-outline">
                <p className="font-label text-label-sm text-on-surface-secondary">
                  {t('نقش اصلی', 'Primary Role')}
                </p>
                <p className="font-title text-title-md text-on-surface">
                  {matchedPlayer && matchedPlayer.game === 'codm'
                    ? t(matchedPlayer.roleLabel)
                    : t(user.codmRole)}
                </p>
              </div>
              <div className="p-gutter-sm rounded bg-surface-secondary border border-outline">
                <p className="font-label text-label-sm text-on-surface-secondary">
                  {t('نسبت K/D', 'K/D Ratio')}
                </p>
                <p className="font-title text-title-md text-on-surface tabular-nums">
                  {matchedPlayer?.kdRatio ?? user.codmKd}
                </p>
              </div>
              <div className="p-gutter-sm rounded bg-surface-secondary border border-outline">
                <p className="font-label text-label-sm text-on-surface-secondary">
                  {t('سبک بازی', 'Playstyle')}
                </p>
                <p className="font-title text-title-md text-on-surface">
                  {matchedPlayer?.playstyle ? t(matchedPlayer.playstyle) : t(user.codmStyle)}
                </p>
              </div>
              <div className="p-gutter-sm rounded bg-surface-secondary border border-outline">
                <p className="font-label text-label-sm text-on-surface-secondary">
                  {t('مود محبوب', 'Favorite Mode')}
                </p>
                <p className="font-title text-title-md text-on-surface">
                  {matchedPlayer?.favoriteMode ?? user.codmMode}
                </p>
              </div>
            </div>
          </article>

          <article className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline pb-gutter-sm">
              <h2 className="font-title text-title-lg text-on-surface">
                {t('آمار و نقش در Counter-Strike 2', 'Counter-Strike 2 Stats & Role')}
              </h2>
              <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-sm bg-surface-elevated text-on-surface tabular-nums">
                {matchedPlayer?.premierRating
                  ? t(matchedPlayer.premierRating)
                  : t(user.cs2Premier)}
              </span>
            </header>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md">
              <div className="p-gutter-sm rounded bg-surface-secondary border border-outline">
                <p className="font-label text-label-sm text-on-surface-secondary">
                  {t('نقش اصلی', 'Primary Role')}
                </p>
                <p className="font-title text-title-md text-on-surface">
                  {matchedPlayer && matchedPlayer.game === 'cs2'
                    ? t(matchedPlayer.roleLabel)
                    : t(user.cs2Role)}
                </p>
              </div>
              <div className="p-gutter-sm rounded bg-surface-secondary border border-outline">
                <p className="font-label text-label-sm text-on-surface-secondary">
                  {t('نقشه‌های محبوب', 'Favorite Maps')}
                </p>
                <p className="font-title text-title-md text-on-surface">
                  {matchedPlayer?.favoriteMaps ?? user.cs2Maps}
                </p>
              </div>
              <div className="p-gutter-sm rounded bg-surface-secondary border border-outline">
                <p className="font-label text-label-sm text-on-surface-secondary">
                  {t('شناسه استیم', 'Steam ID')}
                </p>
                <p className="font-body text-body-md text-primary tabular-nums">
                  {matchedPlayer?.steamId ?? user.steamId}
                </p>
              </div>
            </div>
          </article>
        </div>

        {/* Schedule & Comms (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-on-surface">
              {t('زمان‌بندی و ارتباطات', 'Schedule & Comms')}
            </h2>
            <ul className="flex flex-col gap-gutter-sm">
              <li className="flex items-center justify-between gap-gutter-sm py-gutter-xs border-b border-outline">
                <span className="font-body text-body-sm text-on-surface-secondary">
                  {t('ساعات بازی', 'Play Hours')}
                </span>
                <span className="font-label text-label-md text-on-surface tabular-nums">
                  {matchedPlayer?.playHours ? t(matchedPlayer.playHours) : t(user.playHours)}
                </span>
              </li>
              <li className="flex items-center justify-between gap-gutter-sm py-gutter-xs border-b border-outline">
                <span className="font-body text-body-sm text-on-surface-secondary">
                  {t('روزهای فعال', 'Active Days')}
                </span>
                <span className="font-label text-label-md text-on-surface">
                  {matchedPlayer?.activeDays ? t(matchedPlayer.activeDays) : t(user.activeDays)}
                </span>
              </li>
              <li className="flex items-center justify-between gap-gutter-sm py-gutter-xs border-b border-outline">
                <span className="font-body text-body-sm text-on-surface-secondary">
                  {t('میکروفون', 'Microphone')}
                </span>
                <span
                  className={`font-label text-label-md ${
                    showNoVoiceBadge ? 'text-on-surface-secondary' : 'text-success'
                  }`}
                >
                  {showNoVoiceBadge
                    ? t('مایل به صحبت نیستم', 'Prefer not to talk')
                    : t('فعال (دیسکورد / داخل بازی)', 'Active (Discord / In-Game)')}
                </span>
              </li>
              <li className="flex items-center justify-between gap-gutter-sm py-gutter-xs">
                <span className="font-body text-body-sm text-on-surface-secondary">
                  {t('ترجیح بازی', 'Game Preference')}
                </span>
                <span className="font-label text-label-md text-on-surface">
                  {matchedPlayer?.squadPreference
                    ? t(matchedPlayer.squadPreference)
                    : t(user.squadPreference)}
                </span>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
}
