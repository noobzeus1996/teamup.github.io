import React, { useState } from 'react';
import { PlayerAvatar } from '../components/ResilientImage';
import { useApp } from '../context/AppContext';

export function DiscoverPlayersPage() {
  const { t, toDigits, navigate, players, sentPlayerIds, sendPlayerRequest, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [rankFilter, setRankFilter] = useState<'all' | 'legendary' | 'grandmaster' | 'master' | 'premier'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'sniper' | 'rusher' | 'support' | 'igl' | 'awper'>('all');
  const [micOnly, setMicOnly] = useState(false);
  const [quickFilters, setQuickFilters] = useState<{
    persian: boolean;
    night: boolean;
    competitive: boolean;
    onlineOnly: boolean;
    noTalk: boolean;
  }>({
    persian: false,
    night: false,
    competitive: false,
    onlineOnly: false,
    noTalk: false,
  });

  const toggleQuickFilter = (key: keyof typeof quickFilters) => {
    setQuickFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activePlayers = players.filter((p) => p.accountStatus !== 'suspended');

  const filteredPlayers = activePlayers.filter((p) => {
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = [
        p.username,
        p.rankLabel.fa,
        p.rankLabel.en,
        p.roleLabel.fa,
        p.roleLabel.en,
        p.playstyle?.fa ?? '',
        p.playstyle?.en ?? '',
        p.bio.fa,
        p.bio.en,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (rankFilter !== 'all' && p.rankKey !== rankFilter) return false;
    if (roleFilter !== 'all' && p.roleKey !== roleFilter) return false;
    if (micOnly && p.micStatus === 'no-talk') return false;
    if (quickFilters.persian && !p.isPersian) return false;
    if (quickFilters.night && !p.isNightWindow) return false;
    if (quickFilters.competitive && !p.isCompetitive) return false;
    if (quickFilters.onlineOnly && p.status !== 'online') return false;
    if (quickFilters.noTalk && p.micStatus !== 'no-talk') return false;

    return true;
  });

  const hasAnyFilter =
    search.trim() !== '' ||
    rankFilter !== 'all' ||
    roleFilter !== 'all' ||
    micOnly ||
    Object.values(quickFilters).some(Boolean);

  const resetFilters = () => {
    setSearch('');
    setRankFilter('all');
    setRoleFilter('all');
    setMicOnly(false);
    setQuickFilters({
      persian: false,
      night: false,
      competitive: false,
      onlineOnly: false,
      noTalk: false,
    });
  };

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-[1280px] w-full mx-auto flex flex-col gap-gutter-xl">
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">
            {t('کشف بازیکنان', 'Discover Players')}
          </h1>
          <p className="font-body text-body-md text-on-surface-secondary">
            {t(
              'جستجو و فیلتر هم‌تیمی‌های مناسب بر اساس رنک، نقش، زمان بازی و وضعیت میکروفون',
              'Search and filter compatible teammates by rank, role, schedule, and mic status'
            )}
          </p>
        </div>
        <span className="font-label text-label-md px-gutter-md py-gutter-xs rounded-sm bg-surface-card border border-outline text-on-surface-secondary tabular-nums">
          {hasAnyFilter
            ? t(`${toDigits(filteredPlayers.length)} بازیکن یافت شد`, `${filteredPlayers.length} Players Found`)
            : t(`${toDigits(activePlayers.length)} بازیکن آماده`, `${activePlayers.length} Players Ready`)}
        </span>
      </div>

      {/* Search & Filter Bar */}
      <section aria-label={t('فیلترهای جستجو', 'Search filters')} className="bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-md">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-sm items-end">
          <div className="md:col-span-5 min-w-0">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">{t('جستجو', 'Search')}</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-[18px] text-on-surface-secondary absolute start-3 pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('نام کاربری، نقش یا سبک بازی...', 'Username, role, or playstyle...')}
                  className="w-full min-h-[40px] ps-10 pe-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                />
              </div>
            </label>
          </div>

          <div className="md:col-span-2 min-w-0 flex flex-col gap-gutter-xs">
            <label htmlFor="filter-rank" className="font-label text-label-md text-on-surface">
              {t('رنک', 'Rank')}
            </label>
            <select
              id="filter-rank"
              value={rankFilter}
              onChange={(e) => setRankFilter(e.target.value as typeof rankFilter)}
              className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
            >
              <option value="all">{t('همه رنک‌ها', 'All Ranks')}</option>
              <option value="legendary">{t('لجندری', 'Legendary')}</option>
              <option value="grandmaster">{t('گرندمستر', 'Grand Master')}</option>
              <option value="master">{t('مستر', 'Master')}</option>
              <option value="premier">{t('پریمیر CS2', 'CS2 Premier')}</option>
            </select>
          </div>

          <div className="md:col-span-2 min-w-0 flex flex-col gap-gutter-xs">
            <label htmlFor="filter-role" className="font-label text-label-md text-on-surface">
              {t('نقش', 'Role')}
            </label>
            <select
              id="filter-role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
              className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
            >
              <option value="all">{t('همه نقش‌ها', 'All Roles')}</option>
              <option value="sniper">{t('اسنایپر', 'Sniper')}</option>
              <option value="rusher">{t('راشر', 'Rusher')}</option>
              <option value="support">{t('ساپورت', 'Support')}</option>
              <option value="igl">{t('تاکتیکال (IGL)', 'Tactical (IGL)')}</option>
              <option value="awper">AWPer</option>
            </select>
          </div>

          <div className="md:col-span-3 min-w-0 flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                setMicOnly((prev) => !prev);
                showToast('فیلتر میکروفون فعال/غیرفعال شد', 'Microphone filter toggled');
              }}
              aria-pressed={micOnly}
              className={`flex-1 inline-flex items-center justify-center gap-gutter-xs min-h-[40px] px-gutter-sm rounded bg-surface-elevated text-on-surface border transition-colors duration-state-change whitespace-nowrap ${
                micOnly ? 'border-primary bg-primary-container/40' : 'border-outline hover:border-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                mic
              </span>
              <span className="font-label text-label-md">{t('میکروفون', 'Microphone')}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                showToast(
                  `${toDigits(filteredPlayers.length)} بازیکن هماهنگ نمایش داده شد`,
                  `Showing ${filteredPlayers.length} matching players`
                )
              }
              className="min-h-[40px] px-gutter-md rounded bg-primary text-on-primary hover:opacity-90 transition-all duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-md">{t('اعمال', 'Apply')}</span>
            </button>
          </div>
        </div>

        {/* Quick Filter Chips */}
        <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs border-t border-outline">
          <span className="font-label text-label-sm text-on-surface-secondary">
            {t('فیلتر سریع:', 'Quick Filters:')}
          </span>
          {(
            [
              { key: 'persian', fa: 'زبان فارسی', en: 'Persian' },
              { key: 'night', fa: 'بازه شبانه (۲۰–۰۲)', en: 'Night Window (20–02)' },
              { key: 'competitive', fa: 'سبک رقابتی', en: 'Competitive' },
              { key: 'onlineOnly', fa: 'فقط آنلاین', en: 'Online Only' },
              { key: 'noTalk', fa: 'مایل به صحبت نیستم', en: 'Prefer not to talk' },
            ] as const
          ).map((chip) => {
            const active = quickFilters[chip.key];
            return (
              <button
                key={chip.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleQuickFilter(chip.key)}
                className={`px-gutter-sm py-gutter-xs rounded-sm border transition-colors duration-state-change whitespace-nowrap ${
                  active
                    ? 'bg-primary-container text-on-primary-container border-primary/50'
                    : 'bg-surface-elevated text-on-surface-secondary border-transparent hover:text-on-surface'
                }`}
              >
                <span className="font-label text-label-sm">{t(chip.fa, chip.en)}</span>
              </button>
            );
          })}

          {hasAnyFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-gutter-sm py-gutter-xs rounded-sm text-primary hover:underline font-label text-label-sm ms-auto"
            >
              {t('پاک کردن فیلترها', 'Reset filters')}
            </button>
          )}
        </div>
      </section>

      {/* Player Results Grid */}
      {filteredPlayers.length === 0 ? (
        <div className="bg-surface-card border border-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-[32px] text-on-surface-secondary" aria-hidden="true">
            person_search
          </span>
          <p className="font-title text-title-md text-on-surface">
            {t('بازیکنی با این فیلترها یافت نشد', 'No players match your active filters')}
          </p>
          <p className="font-body text-body-sm text-on-surface-secondary">
            {t('فیلترهای رنک یا میکروفون را تغییر دهید تا نتایج بیشتری ببینید.', 'Try clearing or adjusting a filter to see more teammates.')}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-gutter-xs px-gutter-md py-gutter-xs min-h-[36px] rounded bg-primary text-on-primary font-label text-label-md"
          >
            {t('نمایش همه بازیکنان', 'Show All Players')}
          </button>
        </div>
      ) : (
        <section aria-label={t('نتایج بازیکنان', 'Player results')} className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-gutter-md items-stretch">
          {filteredPlayers.map((player) => {
            const isSent = sentPlayerIds.includes(player.id);
            return (
              <article
                key={player.id}
                className="card-action bg-surface-card text-on-surface-card border border-outline rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md"
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <div className="relative shrink-0">
                      <PlayerAvatar
                        src={player.avatarUrl}
                        alt={player.username}
                        initial={t(player.initial)}
                        initialColor={player.initialColor}
                      />
                      <span
                        aria-label={
                          player.status === 'online' ? t('آنلاین', 'Online') : t('در حال بازی', 'In-Game')
                        }
                        className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-surface-card ${
                          player.status === 'online' ? 'bg-success' : 'bg-warning'
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-title text-title-md text-on-surface-card truncate">
                        {player.username}
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-secondary tabular-nums truncate">
                        {player.game === 'codm' ? 'COD M' : 'CS2'} · {t(player.rankLabel)} · {t(player.roleLabel)}
                      </p>
                    </div>
                  </div>
                  <span className="font-label text-label-md shrink-0 px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container border border-primary/30 tabular-nums whitespace-nowrap">
                    {t(`${toDigits(player.matchScore)}٪ تطبیق`, `${player.matchScore}% Match`)}
                  </span>
                </header>

                <div className="flex flex-wrap items-center gap-gutter-xs">
                  <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-surface-elevated text-on-surface-secondary">
                    {t(player.languageTag)}
                  </span>
                  {player.micStatus === 'no-talk' ? (
                    <span className="font-label text-label-sm inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded-sm bg-surface-elevated text-on-surface-secondary border border-outline">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        mic_off
                      </span>
                      <span>{t(player.micLabel)}</span>
                    </span>
                  ) : (
                    <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-surface-elevated text-on-surface-secondary">
                      {t(player.micLabel)}
                    </span>
                  )}
                  <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-surface-elevated text-on-surface-secondary tabular-nums">
                    {t(player.schedule)}
                  </span>
                </div>

                <footer className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-outline">
                  <button
                    type="button"
                    onClick={() => navigate('profile', { profileId: player.id })}
                    className="flex-1 inline-flex items-center justify-center px-gutter-md py-gutter-xs min-h-[36px] rounded bg-surface-elevated text-on-surface-elevated border border-outline hover:bg-surface-secondary transition-colors duration-state-change whitespace-nowrap"
                  >
                    <span className="font-label text-label-md">{t('مشاهده پروفایل', 'View Profile')}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSent}
                    onClick={() => sendPlayerRequest(player)}
                    className={`flex-1 inline-flex items-center justify-center px-gutter-md py-gutter-xs min-h-[36px] rounded transition-all duration-state-change whitespace-nowrap ${
                      isSent
                        ? 'bg-success-container text-on-success-container border border-success/30 cursor-default'
                        : 'bg-primary text-on-primary hover:opacity-90'
                    }`}
                  >
                    <span className="font-label text-label-md">
                      {isSent ? t('ارسال شد', 'Sent') : t('ارسال درخواست', 'Send Request')}
                    </span>
                  </button>
                </footer>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
