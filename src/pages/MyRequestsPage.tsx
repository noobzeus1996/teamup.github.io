import React, { useState } from 'react';
import { PlayerAvatar } from '../components/ResilientImage';
import { useApp } from '../context/AppContext';
import { RequestStatus } from '../types';

export function MyRequestsPage() {
  const { t, toDigits, navigate, requests, acceptRequest, declineRequest, cancelSentRequest } = useApp();
  const [activeTab, setActiveTab] = useState<RequestStatus>('incoming');

  const counts: Record<RequestStatus, number> = {
    incoming: requests.filter((r) => r.status === 'incoming').length,
    sent: requests.filter((r) => r.status === 'sent').length,
    accepted: requests.filter((r) => r.status === 'accepted').length,
    rejected: requests.filter((r) => r.status === 'rejected').length,
  };

  const tabs: { id: RequestStatus; fa: string; en: string }[] = [
    { id: 'incoming', fa: 'دریافتی', en: 'Incoming' },
    { id: 'sent', fa: 'ارسال‌شده', en: 'Sent' },
    { id: 'accepted', fa: 'تاییدشده', en: 'Accepted' },
    { id: 'rejected', fa: 'ردشده', en: 'Declined' },
  ];

  const visibleRequests = requests.filter((r) => r.status === activeTab);

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-[1280px] w-full mx-auto flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">
            {t('درخواست‌های من', 'My Requests')}
          </h1>
          <p className="font-body text-body-md text-on-surface-secondary">
            {t(
              'مدیریت درخواست‌های همکاری دریافتی، ارسال‌شده، تاییدشده و ردشده',
              'Manage incoming, sent, accepted, and declined team requests'
            )}
          </p>
        </div>
      </div>

      {/* Tabs Component */}
      <div className="flex flex-col gap-gutter-md">
        <div
          role="tablist"
          aria-label={t('وضعیت درخواست‌ها', 'Request status')}
          className="inline-flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded bg-surface-secondary border border-outline self-start"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-gutter-md py-gutter-xs rounded-sm transition-colors duration-state-change whitespace-nowrap ${
                  active
                    ? 'bg-surface-elevated text-on-surface'
                    : 'bg-transparent text-on-surface-secondary hover:text-on-surface'
                }`}
              >
                <span className="font-label text-label-md tabular-nums">
                  {t(tab.fa, tab.en)} ({toDigits(counts[tab.id])})
                </span>
              </button>
            );
          })}
        </div>

        {visibleRequests.length === 0 ? (
          <div className="bg-surface-card border border-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[32px] text-on-surface-secondary" aria-hidden="true">
              inbox
            </span>
            <p className="font-title text-title-md text-on-surface">
              {t('موردی در این بخش وجود ندارد', 'Nothing in this tab yet')}
            </p>
            <button
              type="button"
              onClick={() => navigate('discover')}
              className="mt-gutter-xs px-gutter-md py-gutter-xs min-h-[36px] rounded bg-primary text-on-primary font-label text-label-md"
            >
              {t('یافتن هم‌تیمی', 'Find Teammate')}
            </button>
          </div>
        ) : (
          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {visibleRequests.map((req) => (
              <article
                key={req.id}
                className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
              >
                <header className="flex items-start justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <PlayerAvatar
                      src={req.avatarUrl}
                      alt={req.username}
                      initial={req.initial}
                      initialColor="primary"
                    />
                    <div className="min-w-0">
                      <h2 className="font-title text-title-md text-on-surface truncate">{req.username}</h2>
                      <p className="font-body text-body-sm text-on-surface-secondary tabular-nums truncate">
                        {t(req.subtitle)}
                      </p>
                    </div>
                  </div>

                  {req.status === 'incoming' && req.matchScore && (
                    <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container border border-primary/30 tabular-nums shrink-0 whitespace-nowrap">
                      {t(`${toDigits(req.matchScore)}٪ تطبیق`, `${req.matchScore}% Match`)}
                    </span>
                  )}
                  {req.status === 'sent' && (
                    <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container shrink-0 whitespace-nowrap">
                      {t('در انتظار پاسخ', 'Pending')}
                    </span>
                  )}
                  {req.status === 'accepted' && (
                    <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container border border-success/30 shrink-0 whitespace-nowrap">
                      {t('تاییدشده', 'Accepted')}
                    </span>
                  )}
                  {req.status === 'rejected' && (
                    <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-error-container text-on-error-container shrink-0 whitespace-nowrap">
                      {t('ردشده', 'Declined')}
                    </span>
                  )}
                </header>

                {req.message && (
                  <p className="font-body text-body-md text-on-surface-secondary">{t(req.message)}</p>
                )}

                {req.tags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    {req.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-surface-elevated text-on-surface-secondary"
                      >
                        {t(tag)}
                      </span>
                    ))}
                    <span className="font-body text-body-sm text-on-surface-secondary tabular-nums">
                      {t(req.timeAgo)}
                    </span>
                  </div>
                )}

                {req.status === 'incoming' && (
                  <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-outline">
                    <button
                      type="button"
                      onClick={() => navigate('profile', { profileId: req.playerId })}
                      className="px-gutter-md py-gutter-xs min-h-[36px] rounded bg-surface-elevated text-on-surface border border-outline hover:bg-surface-secondary transition-colors duration-state-change whitespace-nowrap"
                    >
                      <span className="font-label text-label-md">{t('مشاهده پروفایل', 'View Profile')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => acceptRequest(req.id)}
                      className="flex-1 py-gutter-xs px-gutter-md min-h-[36px] rounded bg-primary text-on-primary hover:opacity-90 transition-all duration-state-change whitespace-nowrap"
                    >
                      <span className="font-label text-label-md">{t('قبول درخواست', 'Accept Request')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => declineRequest(req.id)}
                      className="py-gutter-xs px-gutter-md min-h-[36px] rounded bg-error-container text-on-error-container border border-outline hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap"
                    >
                      <span className="font-label text-label-md">{t('رد', 'Decline')}</span>
                    </button>
                  </footer>
                )}

                {req.status === 'sent' && (
                  <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline">
                    <span className="font-body text-body-sm text-on-surface-secondary tabular-nums">
                      {t(req.timeAgo)}
                    </span>
                    <button
                      type="button"
                      onClick={() => cancelSentRequest(req.id)}
                      className="px-gutter-md py-gutter-xs min-h-[36px] rounded bg-surface-elevated text-on-surface-secondary border border-outline hover:text-on-surface transition-colors duration-state-change whitespace-nowrap"
                    >
                      <span className="font-label text-label-md">{t('لغو درخواست', 'Cancel Request')}</span>
                    </button>
                  </footer>
                )}

                {req.status === 'accepted' && (
                  <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline">
                    <span className="font-body text-body-sm text-on-surface-secondary">
                      {req.teamNote ? t(req.teamNote) : t('آماده هماهنگی', 'Ready to squad up')}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('messages', { threadId: 'obsidian-five' })}
                      className="px-gutter-md py-gutter-xs min-h-[36px] rounded bg-primary text-on-primary hover:opacity-90 transition-all duration-state-change whitespace-nowrap"
                    >
                      <span className="font-label text-label-md">{t('ارسال پیام', 'Send Message')}</span>
                    </button>
                  </footer>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
