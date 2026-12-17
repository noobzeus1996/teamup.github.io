import React, { useState } from 'react';
import { PlayerAvatar } from '../components/ResilientImage';
import { useApp } from '../context/AppContext';
import { GameId } from '../types';

export function MyTeamsPage() {
  const { t, toDigits, navigate, teams, removeTeamMember, leaveTeam, createTeam } = useApp();
  const [expandedSecondaryIds, setExpandedSecondaryIds] = useState<string[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGame, setNewGame] = useState<GameId>('codm');
  const [newMeta, setNewMeta] = useState('');
  const [newSlot, setNewSlot] = useState('');

  const primaryTeams = teams.filter((tm) => tm.isPrimary);
  const secondaryTeams = teams.filter((tm) => !tm.isPrimary);

  const toggleSecondary = (id: string) => {
    setExpandedSecondaryIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createTeam(newName, newGame, newMeta.trim(), newSlot.trim());
    setNewName('');
    setNewMeta('');
    setNewSlot('');
    setCreateOpen(false);
  };

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-[1280px] w-full mx-auto flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">
            {t('تیم‌های من', 'My Teams')}
          </h1>
          <p className="font-body text-body-md text-on-surface-secondary">
            {t('مدیریت ترکیب تیم، نقش اعضا و دعوت هم‌تیمی جدید', 'Manage team roster, member roles, and invite new teammates')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded bg-primary text-on-primary hover:opacity-90 transition-all duration-state-change whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">{t('ساخت تیم جدید', 'Create New Team')}</span>
        </button>
      </div>

      {/* Primary Team Rosters */}
      {primaryTeams.map((team) => (
        <section
          key={team.id}
          aria-label={team.name}
          className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
        >
          <header className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline">
            <div className="flex items-center gap-gutter-md">
              <div className="w-12 h-12 rounded-md bg-primary-container text-on-primary-container border border-outline flex items-center justify-center font-headline text-title-lg shrink-0">
                {team.badge}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h2 className="font-title text-title-lg text-on-surface">{team.name}</h2>
                  <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container border border-success/30 tabular-nums whitespace-nowrap">
                    {t(
                      `${toDigits(team.members.length)} از ${toDigits(team.maxMembers)} عضو`,
                      `${team.members.length} of ${team.maxMembers} Members`
                    )}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-secondary">{t(team.meta)}</p>
              </div>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('discover')}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[36px] rounded bg-primary text-on-primary hover:opacity-90 transition-all duration-state-change whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  person_add
                </span>
                <span className="font-label text-label-md">{t('دعوت عضو', 'Invite Member')}</span>
              </button>
              <button
                type="button"
                onClick={() => leaveTeam(team.id)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[36px] rounded bg-error-container text-on-error-container border border-outline hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap"
              >
                <span className="font-label text-label-md">{t('ترک تیم', 'Leave Team')}</span>
              </button>
            </div>
          </header>

          {/* Members List */}
          <div className="flex flex-col gap-gutter-sm">
            {team.members.map((member) => (
              <div
                key={member.id}
                className="p-gutter-md rounded bg-surface-secondary border border-outline flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-sm">
                  <PlayerAvatar
                    src={member.avatarUrl}
                    alt={member.name}
                    initial={member.initial}
                    initialColor={member.isLeader ? 'primary' : 'default'}
                    sizeClass="w-10 h-10"
                    textClass="text-label-lg"
                  />
                  <div>
                    <p className="font-label text-label-lg text-on-surface">
                      {member.name}{' '}
                      {member.isLeader && (
                        <span className="text-primary">{t('· رهبر تیم', '· Team Leader')}</span>
                      )}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-secondary">{t(member.subtitle)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  {member.status === 'online' ? (
                    <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container border border-success/30 whitespace-nowrap">
                      {t('آنلاین', 'Online')}
                    </span>
                  ) : (
                    <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container whitespace-nowrap">
                      {t('در حال بازی', 'In-Game')}
                    </span>
                  )}
                  {!member.isLeader && (
                    <button
                      type="button"
                      onClick={() => removeTeamMember(team.id, member.id)}
                      className="px-gutter-sm py-gutter-xs rounded bg-surface-elevated text-on-surface-secondary border border-outline hover:text-error transition-colors duration-state-change whitespace-nowrap"
                    >
                      <span className="font-label text-label-sm">{t('حذف عضو', 'Remove Member')}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Open Slot */}
            {team.members.length < team.maxMembers && (
              <div className="p-gutter-md rounded border border-dashed border-outline flex flex-wrap items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-on-surface-secondary">
                  {t(team.openSlotLabel)}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('discover')}
                  className="inline-flex items-center gap-gutter-xs text-primary hover:underline font-label text-label-md whitespace-nowrap"
                >
                  {t('یافتن بازیکن مناسب', 'Find Teammates')}
                </button>
              </div>
            )}
          </div>
        </section>
      ))}

      {/* Secondary Teams */}
      {secondaryTeams.map((team) => {
        const isExpanded = expandedSecondaryIds.includes(team.id);
        return (
          <section
            key={team.id}
            aria-label={team.name}
            className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <div className="w-12 h-12 rounded-md bg-surface-elevated text-on-surface border border-outline flex items-center justify-center font-headline text-title-lg shrink-0">
                  {team.badge}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <h2 className="font-title text-title-lg text-on-surface">{team.name}</h2>
                    <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-surface-elevated text-on-surface-secondary tabular-nums whitespace-nowrap">
                      {t(
                        `${toDigits(team.members.length)} از ${toDigits(team.maxMembers)} عضو`,
                        `${team.members.length} of ${team.maxMembers} Members`
                      )}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-secondary">{t(team.meta)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleSecondary(team.id)}
                className="px-gutter-md py-gutter-xs min-h-[36px] rounded bg-surface-elevated text-on-surface border border-outline hover:border-primary transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="font-label text-label-md">
                  {isExpanded ? t('بستن ترکیب', 'Hide Roster') : t('مشاهده ترکیب', 'View Roster')}
                </span>
              </button>
            </div>

            {isExpanded && (
              <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-outline">
                {team.members.map((member) => (
                  <div
                    key={member.id}
                    className="p-gutter-md rounded bg-surface-secondary border border-outline flex flex-wrap items-center justify-between gap-gutter-md"
                  >
                    <div className="flex items-center gap-gutter-sm">
                      <PlayerAvatar
                        src={member.avatarUrl}
                        alt={member.name}
                        initial={member.initial}
                        initialColor={member.isLeader ? 'primary' : 'default'}
                        sizeClass="w-10 h-10"
                        textClass="text-label-lg"
                      />
                      <div>
                        <p className="font-label text-label-lg text-on-surface">
                          {member.name}{' '}
                          {member.isLeader && (
                            <span className="text-primary">{t('· رهبر تیم', '· Team Leader')}</span>
                          )}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-secondary">
                          {t(member.subtitle)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap ${
                        member.status === 'online'
                          ? 'bg-success-container text-on-success-container border border-success/30'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {member.status === 'online' ? t('آنلاین', 'Online') : t('در حال بازی', 'In-Game')}
                    </span>
                  </div>
                ))}
                {team.members.length < team.maxMembers && (
                  <div className="p-gutter-md rounded border border-dashed border-outline flex flex-wrap items-center justify-between gap-gutter-md">
                    <span className="font-body text-body-md text-on-surface-secondary">
                      {t(team.openSlotLabel)}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('discover')}
                      className="font-label text-label-md text-primary hover:underline whitespace-nowrap"
                    >
                      {t('یافتن بازیکن مناسب', 'Find Teammates')}
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}

      {/* Create Team Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-team-title"
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-center justify-center p-gutter-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCreateOpen(false);
          }}
        >
          <div className="w-full max-w-[460px] bg-surface-card border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between pb-gutter-sm border-b border-outline">
              <h2 id="create-team-title" className="font-title text-title-md text-on-surface">
                {t('ساخت تیم جدید', 'Create New Team')}
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label={t('بستن', 'Close')}
                className="w-8 h-8 rounded text-on-surface-secondary hover:text-on-surface hover:bg-surface-elevated inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleCreateSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('نام تیم', 'Team Name')}
                </span>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={t('مثلاً: Shadow Squad', 'e.g., Shadow Squad')}
                  className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">{t('بازی', 'Game')}</span>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setNewGame('codm')}
                    className={`min-h-[40px] px-gutter-md rounded border font-label text-label-md ${
                      newGame === 'codm'
                        ? 'bg-primary-container text-on-primary-container border-primary'
                        : 'bg-surface-secondary text-on-surface-secondary border-outline'
                    }`}
                  >
                    COD Mobile
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewGame('cs2')}
                    className={`min-h-[40px] px-gutter-md rounded border font-label text-label-md ${
                      newGame === 'cs2'
                        ? 'bg-primary-container text-on-primary-container border-primary'
                        : 'bg-surface-secondary text-on-surface-secondary border-outline'
                    }`}
                  >
                    Counter-Strike 2
                  </button>
                </div>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('سرور و سبک بازی', 'Server & Schedule')}
                </span>
                <input
                  type="text"
                  value={newMeta}
                  onChange={(e) => setNewMeta(e.target.value)}
                  placeholder={t('سرور خاورمیانه · رنکد شبانه', 'Middle East · Night Ranked')}
                  className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('نقش مورد نیاز', 'Open Role Needed')}
                </span>
                <input
                  type="text"
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  placeholder={t('جایگاه خالی · ساپورت یا راشر', 'Open Slot · Support or Rusher')}
                  className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="min-h-[40px] px-gutter-md rounded bg-surface-elevated text-on-surface-secondary border border-outline"
                >
                  {t('انصراف', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-gutter-md rounded bg-primary text-on-primary font-label text-label-md"
                >
                  {t('ساخت تیم', 'Create Team')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
