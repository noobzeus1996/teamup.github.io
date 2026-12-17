import React, { useEffect, useRef, useState } from 'react';
import { PlayerAvatar } from '../components/ResilientImage';
import { useApp } from '../context/AppContext';

export function MessagesPage() {
  const {
    t,
    toDigits,
    navigate,
    threads,
    activeThreadId,
    setActiveThreadId,
    sendChatMessage,
    markThreadRead,
    openReportModal,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [composerText, setComposerText] = useState('');
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  const activeThread = threads.find((th) => th.id === activeThreadId) ?? threads[0];

  const filteredThreads = threads.filter((th) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      th.name.fa.toLowerCase().includes(q) ||
      th.name.en.toLowerCase().includes(q) ||
      th.subtitle.fa.toLowerCase().includes(q) ||
      th.subtitle.en.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (activeThread && activeThread.unreadCount > 0) {
      markThreadRead(activeThread.id);
    }
  }, [activeThread?.id]);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length, activeThread?.id]);

  const handleSelectThread = (id: string) => {
    setActiveThreadId(id);
    markThreadRead(id);
  };

  const handleSend = () => {
    if (!activeThread || !composerText.trim()) return;
    sendChatMessage(activeThread.id, composerText);
    setComposerText('');
  };

  const handleComposerKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const insertQuickReply = (fa: string, en: string) => {
    setComposerText(t(fa, en));
  };

  const quickReplies = [
    { fa: 'آماده‌ام، بزن بریم!', en: "I'm ready, let's go!" },
    { fa: 'کد لابی: #TM-842', en: 'Lobby Code: #TM-842' },
    { fa: '۵ دقیقه دیگه میام', en: 'Joining in 5 mins' },
    { fa: 'نقشه رو عوض کنیم؟', en: 'Should we switch maps?' },
  ];

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-[1280px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
      {/* Conversation List */}
      <section
        aria-label={t('لیست گفتگوها', 'Conversation list')}
        className="lg:col-span-4 min-w-0 bg-surface-card border border-outline rounded-md flex flex-col"
      >
        <header className="p-gutter-md border-b border-outline flex flex-col gap-gutter-sm">
          <h1 className="font-title text-title-lg text-on-surface">{t('پیام‌ها', 'Messages')}</h1>
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[18px] text-on-surface-secondary absolute start-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('جستجو در گفتگوها...', 'Search conversations...')}
              className="w-full min-h-[36px] ps-10 pe-gutter-md py-gutter-xs rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
            />
          </div>
        </header>

        <div className="flex flex-col divide-y divide-outline">
          {filteredThreads.map((th) => {
            const isSelected = activeThread?.id === th.id;
            const lastMsg = th.messages[th.messages.length - 1];
            const previewText = lastMsg
              ? lastMsg.isMe
                ? `${t('شما', 'You')}: ${t(lastMsg.text)}`
                : th.badge
                ? `${lastMsg.sender}: ${t(lastMsg.text)}`
                : t(lastMsg.text)
              : '';

            return (
              <button
                key={th.id}
                type="button"
                onClick={() => handleSelectThread(th.id)}
                className={`w-full text-start p-gutter-md flex items-center justify-between gap-gutter-sm transition-colors duration-state-change ${
                  isSelected ? 'bg-surface-elevated' : 'hover:bg-surface-secondary'
                }`}
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  {th.badge ? (
                    <div className="w-10 h-10 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-label-lg shrink-0">
                      {th.badge}
                    </div>
                  ) : (
                    <div className="relative shrink-0">
                      <PlayerAvatar
                        src={th.avatarUrl}
                        alt={t(th.name)}
                        initial={t(th.name)[0] ?? 'P'}
                        sizeClass="w-10 h-10"
                        textClass="text-label-lg"
                      />
                      {th.isOnline && (
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-success ring-2 ring-surface-card" />
                      )}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-label text-label-lg text-on-surface truncate">{t(th.name)}</p>
                    <p className="font-body text-body-sm text-on-surface-secondary truncate">{previewText}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                    {t(th.lastTime)}
                  </span>
                  {th.unreadCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-primary text-on-primary text-label-sm tabular-nums">
                      {toDigits(th.unreadCount)}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Chat Thread */}
      {activeThread && (
        <section
          aria-label={t('گفتگوی فعال', 'Active conversation')}
          className="lg:col-span-8 min-w-0 bg-surface-card border border-outline rounded-md flex flex-col justify-between min-h-[560px]"
        >
          <header className="p-gutter-md border-b border-outline flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm min-w-0">
              {activeThread.badge ? (
                <div className="w-10 h-10 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-label-lg shrink-0">
                  {activeThread.badge}
                </div>
              ) : (
                <PlayerAvatar
                  src={activeThread.avatarUrl}
                  alt={t(activeThread.name)}
                  initial={t(activeThread.name)[0] ?? 'P'}
                  sizeClass="w-10 h-10"
                  textClass="text-label-lg"
                />
              )}
              <div className="min-w-0">
                <h2 className="font-title text-title-md text-on-surface truncate">
                  {t(activeThread.name)}
                </h2>
                <p className="font-body text-body-sm text-on-surface-secondary truncate">
                  {t(activeThread.subtitle)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => openReportModal('abuse')}
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-elevated text-error border border-outline hover:border-error transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  flag
                </span>
                <span className="font-label text-label-md">{t('گزارش رفتار', 'Report Behavior')}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('teams')}
                className="px-gutter-sm py-gutter-xs rounded bg-surface-elevated text-on-surface border border-outline hover:border-primary transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="font-label text-label-md">{t('اطلاعات تیم', 'Team Info')}</span>
              </button>
            </div>
          </header>

          {/* Messages Feed */}
          <div className="flex-1 p-gutter-md flex flex-col gap-gutter-md overflow-y-auto max-h-[420px]">
            {activeThread.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-1 max-w-lg ${
                  msg.isMe ? 'items-end self-end' : 'items-start'
                }`}
              >
                <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                  {msg.isMe ? t('شما', 'You') : msg.sender} · {t(msg.time)}
                </span>
                <div
                  className={`px-gutter-md py-gutter-sm rounded-md border ${
                    msg.isMe
                      ? 'bg-primary-container text-on-primary-container border-outline'
                      : 'bg-surface-secondary border-outline'
                  }`}
                >
                  <p className="font-body text-body-md text-on-surface">{t(msg.text)}</p>
                </div>
              </div>
            ))}
            <div ref={feedEndRef} />
          </div>

          {/* Composer */}
          <footer className="p-gutter-md border-t border-outline flex flex-col gap-gutter-sm">
            {/* Quick Gaming Replies */}
            <div className="flex flex-wrap items-center gap-gutter-xs" aria-label={t('پاسخ‌های سریع', 'Quick replies')}>
              {quickReplies.map((qr) => (
                <button
                  key={qr.en}
                  type="button"
                  onClick={() => insertQuickReply(qr.fa, qr.en)}
                  className="px-gutter-sm py-1 rounded-sm bg-surface-elevated text-on-surface-secondary border border-outline hover:border-primary hover:text-on-surface transition-colors duration-state-change whitespace-nowrap"
                >
                  <span className="font-label text-label-sm">{t(qr.fa, qr.en)}</span>
                </button>
              ))}
            </div>

            {/* Unified Input Box */}
            <div className="rounded-md bg-surface-secondary border border-outline focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/40 p-gutter-sm flex flex-col gap-gutter-sm transition-colors duration-state-change">
              <textarea
                rows={2}
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                onKeyDown={handleComposerKey}
                placeholder={t('پیام خود را بنویسید...', 'Write a message...')}
                className="w-full bg-transparent border-0 p-gutter-xs text-on-surface placeholder:text-on-surface-secondary focus:ring-0 focus:outline-none text-body-md resize-none"
              />
              <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-outline/60">
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    aria-label={t('پیوست فایل', 'Attach file')}
                    onClick={() =>
                      showToast(
                        'امکان پیوست تصویر در نسخه کامل فعال است',
                        'Image attachments are available in the full release'
                      )
                    }
                    className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-elevated text-on-surface-secondary border border-outline hover:text-on-surface transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      attach_file
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={t('ارسال دعوت لابی', 'Send lobby invite')}
                    onClick={() =>
                      insertQuickReply(
                        'دعوت به لابی رنکد · کد #TM-842',
                        'Ranked Lobby Invite · Code #TM-842'
                      )
                    }
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-sm h-9 rounded bg-surface-elevated text-on-surface-secondary border border-outline hover:border-primary hover:text-on-surface transition-colors duration-state-change whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                      sports_esports
                    </span>
                    <span className="font-label text-label-sm">{t('دعوت لابی', 'Lobby Invite')}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSend}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md min-h-[36px] rounded bg-primary text-on-primary hover:opacity-90 transition-all duration-state-change whitespace-nowrap"
                >
                  <span className="font-label text-label-md">{t('ارسال پیام', 'Send Message')}</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    send
                  </span>
                </button>
              </div>
            </div>
          </footer>
        </section>
      )}
    </main>
  );
}
