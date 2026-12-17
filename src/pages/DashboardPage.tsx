import React from 'react';
import { BannerImage, PlayerAvatar } from '../components/ResilientImage';
import { useApp } from '../context/AppContext';
import { ASSETS, RECENT_ACTIVE_PLAYERS } from '../data/mockData';

export function DashboardPage() {
  const {
    t,
    toDigits,
    lang,
    activeGame,
    navigate,
    user,
    players,
    sentPlayerIds,
    sendPlayerRequest,
    requests,
    acceptRequest,
    declineRequest,
    teams,
  } = useApp();

  const incomingRequests = requests.filter((r) => r.status === 'incoming');
  const currentTeam = teams.find((tm) => tm.game === activeGame) ?? teams[0];

  const recommendedPlayers = players
    .filter((p) => p.accountStatus !== 'suspended')
    .sort((a, b) => {
      if (a.game === activeGame && b.game !== activeGame) return -1;
      if (a.game !== activeGame && b.game === activeGame) return 1;
      return b.matchScore - a.matchScore;
    })
    .slice(0, 4);

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-[1280px] w-full mx-auto flex flex-col gap-gutter-xl">
      {/* Welcome & Selected Game Row */}
      <section aria-label={t('نمای کلی', 'Overview')} className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Welcome Card */}
        <div className="lg:col-span-8 bg-surface-card teamup-hero-glow border border-primary/25 rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container border border-success/30"
              >
                <span className="w-2 h-2 rounded-full bg-success animate-pulse" aria-hidden="true" />
                <span className="font-label text-label-sm">{t('آماده بازی', 'Ready to Play')}</span>
              </span>
              <span className="font-body text-body-sm text-on-surface-secondary tabular-nums">
                {t(`بازه شبانه · ${user.playHours.fa}`, `Night Window · ${user.playHours.en}`)}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-on-surface text-balance">
              {t(`خوش آمدی، ${user.displayName.fa}`, `Welcome back, ${user.displayName.en}`)}
            </h1>
            <p className="font-body text-body-md text-on-surface-secondary max-w-prose text-pretty">
              {activeGame === 'codm'
                ? t(
                    '۱۴ هم‌تیمی هماهنگ برای COD M با میکروفون فعال در سرور خاورمیانه آنلاین هستند.',
                    '14 compatible COD M teammates with active mics are online in Middle East.'
                  )
                : t(
                    '۹ هم‌تیمی هماهنگ برای CS2 با پینگ مناسب در سرور دبی و اروپا آنلاین هستند.',
                    '9 compatible CS2 teammates with low ping are online in Dubai & EU servers.'
                  )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => navigate('settings')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-surface-elevated text-on-surface-elevated border border-outline transition-colors duration-state-change hover:bg-surface-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="font-label text-label-lg">{t('ویرایش زمان بازی', 'Edit Play Hours')}</span>
            </button>
          </div>
        </div>

        {/* Selected Game Card */}
        <article className="lg:col-span-4 bg-surface-card border border-outline rounded-lg overflow-hidden flex flex-col justify-between">
          <div className="relative h-28 w-full overflow-hidden">
            <BannerImage
              src={ASSETS.codmBanner}
              alt={t('تصویر فضای تاکتیکی بازی', 'Tactical game banner')}
              fallbackTitle={activeGame === 'codm' ? 'COD Mobile' : 'Counter-Strike 2'}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-card via-surface-card/40 to-transparent" />
          </div>
          <div className="p-gutter-md flex flex-col gap-gutter-xs">
            <h2 className="font-title text-title-lg text-on-surface">
              {activeGame === 'codm' ? 'COD Mobile' : 'Counter-Strike 2'}
            </h2>
            <p className="font-body text-body-sm text-on-surface-secondary tabular-nums">
              {activeGame === 'codm'
                ? t(
                    `${user.codmRank.fa} · ${user.codmRole.fa} · خاورمیانه`,
                    `${user.codmRank.en} · ${user.codmRole.en} · Middle East`
                  )
                : t(
                    `${user.cs2Premier.fa} · ${user.cs2Role.fa} · اروپای شرقی`,
                    `${user.cs2Premier.en} · ${user.cs2Role.en} · Eastern EU`
                  )}
            </p>
          </div>
        </article>
      </section>

      {/* Main Content + Right Context Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 8 Columns: Recommended Players & Recently Active */}
        <div className="xl:col-span-8 flex flex-col gap-gutter-lg">
          {/* Recommended Players */}
          <section aria-labelledby="recommended-heading" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-md">
              <div className="flex flex-wrap items-baseline gap-gutter-sm">
                <h2 id="recommended-heading" className="font-title text-title-lg text-on-surface">
                  {t('بازیکنان پیشنهادی', 'Recommended Players')}
                </h2>
                <span className="font-body text-body-sm text-on-surface-secondary">
                  {t('تطبیق بر اساس رنک، نقش و زمان بازی', 'Matched by rank, role, and play schedule')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('discover')}
                className="inline-flex items-center gap-gutter-xs text-primary hover:underline whitespace-nowrap shrink-0"
              >
                <span className="font-label text-label-md">{t('مشاهده همه', 'View All')}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {lang === 'fa' ? 'arrow_back' : 'arrow_forward'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
              {recommendedPlayers.map((player) => {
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
                          <h3 className="font-title text-title-md text-on-surface-card truncate">
                            {player.username}
                          </h3>
                          <p className="font-body text-body-sm text-on-surface-secondary tabular-nums truncate">
                            {player.game === 'cs2' ? 'CS2 · ' : ''}
                            {t(player.rankLabel)} · {t(player.roleLabel)}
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
            </div>
          </section>

          {/* Recently Active Players */}
          <section
            aria-labelledby="recent-heading"
            className="bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-md">
              <h2 id="recent-heading" className="font-title text-title-lg text-on-surface">
                {t('بازیکنان فعال اخیر', 'Recently Active Players')}
              </h2>
              <span className="font-body text-body-sm text-on-surface-secondary">
                {t('۳۰ دقیقه گذشته', '30 min ago')}
              </span>
            </div>
            <div className="divide-y divide-outline">
              {RECENT_ACTIVE_PLAYERS.map((rp) => (
                <div key={rp.id} className="py-gutter-sm flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <div className="w-9 h-9 rounded-full bg-surface-elevated border border-outline flex items-center justify-center font-headline text-label-lg text-on-surface shrink-0">
                      {rp.initial}
                    </div>
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface truncate">{rp.username}</p>
                      <p className="font-body text-body-sm text-on-surface-secondary tabular-nums truncate">
                        {t(rp.subtitle)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-md shrink-0">
                    <span className="hidden sm:inline font-body text-body-sm text-on-surface-secondary tabular-nums">
                      {t(rp.timeAgo)}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('profile', { profileId: rp.id })}
                      className="px-gutter-sm py-gutter-xs rounded bg-surface-elevated text-on-surface border border-outline hover:border-secondary transition-colors duration-state-change whitespace-nowrap"
                    >
                      <span className="font-label text-label-md">{t('پروفایل', 'Profile')}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right 4 Columns: Incoming Requests & My Current Team */}
        <aside aria-label={t('فعالیت تیم', 'Team Activity')} className="xl:col-span-4 flex flex-col gap-gutter-lg">
          {/* Incoming Collaboration Requests */}
          <section className="bg-surface-card text-on-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-on-surface-card">
                {t('درخواست‌های دریافتی', 'Incoming Requests')}
              </h2>
              <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container border border-primary/30 tabular-nums whitespace-nowrap">
                {t(`${toDigits(incomingRequests.length)} در انتظار`, `${incomingRequests.length} Pending`)}
              </span>
            </header>

            {incomingRequests.length === 0 ? (
              <div className="p-gutter-md rounded bg-surface-secondary border border-outline text-center flex flex-col gap-gutter-xs">
                <p className="font-body text-body-sm text-on-surface-secondary">
                  {t('درخواست جدیدی در انتظار پاسخ نیست.', 'No pending requests right now.')}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('requests')}
                  className="font-label text-label-md text-primary hover:underline"
                >
                  {t('مشاهده تاریخچه درخواست‌ها', 'View request history')}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {incomingRequests.slice(0, 2).map((req) => (
                  <div
                    key={req.id}
                    className="p-gutter-sm rounded bg-surface-secondary border border-outline flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="min-w-0">
                        <p className="font-label text-label-lg text-on-surface truncate">{req.username}</p>
                        <p className="font-body text-body-sm text-on-surface-secondary tabular-nums truncate">
                          {t(req.subtitle)}
                          {req.matchScore
                            ? ` · ${t(`${toDigits(req.matchScore)}٪ تطبیق`, `${req.matchScore}% Match`)}`
                            : ''}
                        </p>
                      </div>
                      <span className="font-body text-body-sm text-on-surface-secondary tabular-nums shrink-0">
                        {t(req.timeAgo)}
                      </span>
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => acceptRequest(req.id)}
                        className="flex-1 py-gutter-xs px-gutter-sm rounded bg-primary text-on-primary hover:opacity-90 transition-all duration-state-change"
                      >
                        <span className="font-label text-label-md">{t('قبول', 'Accept')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => declineRequest(req.id)}
                        className="flex-1 py-gutter-xs px-gutter-sm rounded bg-surface-elevated text-on-surface-secondary border border-outline hover:text-on-surface transition-colors duration-state-change"
                      >
                        <span className="font-label text-label-md">{t('رد', 'Decline')}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* My Current Team */}
          {currentTeam ? (
            <section className="bg-surface-card text-on-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-md">
              <header className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-title text-title-md text-on-surface-card">{currentTeam.name}</h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    {t(
                      `تیم فعلی من · ${currentTeam.game === 'codm' ? 'COD Mobile' : 'CS2'}`,
                      `My Current Team · ${currentTeam.game === 'codm' ? 'COD Mobile' : 'CS2'}`
                    )}
                  </p>
                </div>
                <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container border border-success/30 tabular-nums whitespace-nowrap">
                  {t(
                    `${toDigits(currentTeam.members.length)} از ${toDigits(currentTeam.maxMembers)} آماده`,
                    `${currentTeam.members.length} of ${currentTeam.maxMembers} Ready`
                  )}
                </span>
              </header>

              <ul className="flex flex-col gap-gutter-xs">
                {currentTeam.members.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-center justify-between py-gutter-xs px-gutter-sm rounded bg-surface-secondary"
                  >
                    <span className="font-body text-body-md text-on-surface truncate">
                      {member.name}{' '}
                      {member.isLeader && (
                        <span className="text-primary">{t('(رهبر)', '(Leader)')}</span>
                      )}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-secondary shrink-0">
                      {t(member.shortRole)}
                    </span>
                  </li>
                ))}
                {currentTeam.members.length < currentTeam.maxMembers && (
                  <li className="flex items-center justify-between py-gutter-xs px-gutter-sm rounded border border-dashed border-outline">
                    <span className="font-body text-body-sm text-on-surface-secondary">
                      {t(currentTeam.openSlotShort)}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('discover')}
                      className="font-label text-label-sm text-primary hover:underline whitespace-nowrap"
                    >
                      {t('جذب بازیکن', 'Recruit')}
                    </button>
                  </li>
                )}
              </ul>

              <button
                type="button"
                onClick={() => navigate('teams')}
                className="w-full inline-flex items-center justify-center gap-gutter-xs py-gutter-sm px-gutter-md rounded bg-surface-elevated text-on-surface-elevated border border-outline hover:bg-surface-secondary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  groups
                </span>
                <span className="font-label text-label-md">{t('مدیریت تیم', 'Manage Team')}</span>
              </button>
            </section>
          ) : (
            <section className="bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-sm text-center">
              <p className="font-body text-body-sm text-on-surface-secondary">
                {t('هنوز تیم فعالی ندارید.', 'No active team yet.')}
              </p>
              <button
                type="button"
                onClick={() => navigate('teams')}
                className="w-full py-gutter-sm px-gutter-md rounded bg-primary text-on-primary font-label text-label-md"
              >
                {t('ساخت یا مدیریت تیم‌ها', 'Create or Manage Teams')}
              </button>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}
