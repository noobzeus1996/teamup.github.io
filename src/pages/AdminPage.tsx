import React, { useState } from 'react';
import { PlayerAvatar } from '../components/ResilientImage';
import { useApp } from '../context/AppContext';
import {
  AccountModerationStatus,
  GameId,
  PermissionSet,
  PlatformRole,
  PlayerProfile,
  ReportStatus,
} from '../types';

type AdminTab = 'permissions' | 'users' | 'teams' | 'reports' | 'chat' | 'system';

export function AdminPage() {
  const {
    t,
    toDigits,
    lang,
    navigate,
    showToast,
    players,
    addPlayer,
    updatePlayer,
    setPlayerAccountStatus,
    setPlayerRole,
    deletePlayer,
    teams,
    createTeam,
    removeTeamMember,
    leaveTeam,
    requests,
    acceptRequest,
    declineRequest,
    deleteRequest,
    reports,
    updateReportStatus,
    threads,
    deleteChatMessage,
    sendAdminThreadNotice,
    rolePermissions,
    toggleRolePermission,
    grantAllRolePermissions,
    platformConfig,
    updatePlatformConfig,
    auditLogs,
    clearAuditLogs,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('permissions');

  // Users tab state
  const [userSearch, setUserSearch] = useState('');
  const [userGameFilter, setUserGameFilter] = useState<'all' | GameId>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | AccountModerationStatus>('all');
  const [playerModalOpen, setPlayerModalOpen] = useState(false);
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [formUsername, setFormUsername] = useState('');
  const [formGame, setFormGame] = useState<GameId>('codm');
  const [formRank, setFormRank] = useState<'legendary' | 'grandmaster' | 'master' | 'premier'>('legendary');
  const [formRole, setFormRole] = useState<'sniper' | 'rusher' | 'support' | 'igl' | 'awper'>('rusher');
  const [formMatchScore, setFormMatchScore] = useState(90);

  // Teams tab state
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamGame, setNewTeamGame] = useState<GameId>('codm');
  const [newTeamMeta, setNewTeamMeta] = useState('');

  // Reports tab state
  const [reportFilter, setReportFilter] = useState<'all' | ReportStatus>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Chat tab state
  const [selectedThreadId, setSelectedThreadId] = useState<string>(threads[0]?.id ?? 'obsidian-five');
  const [adminNoticeText, setAdminNoticeText] = useState('');

  // Broadcast state
  const [announceFa, setAnnounceFa] = useState(platformConfig.announcementFa);
  const [announceEn, setAnnounceEn] = useState(platformConfig.announcementEn);

  const openReportsCount = reports.filter(
    (r) => r.status === 'open' || r.status === 'investigating'
  ).length;
  const suspendedCount = players.filter((p) => p.accountStatus === 'suspended').length;
  const pendingRequestsCount = requests.filter((r) => r.status === 'incoming').length;

  const tabs: { id: AdminTab; icon: string; fa: string; en: string; count?: number }[] = [
    { id: 'permissions', icon: 'admin_panel_settings', fa: 'دسترسی‌ها و اطلاعیه', en: 'Permissions & Broadcast' },
    { id: 'users', icon: 'manage_accounts', fa: 'کاربران', en: 'Users', count: players.length },
    { id: 'teams', icon: 'groups', fa: 'تیم‌ها و درخواست‌ها', en: 'Teams & Requests', count: teams.length },
    { id: 'reports', icon: 'gavel', fa: 'گزارش‌ها و تخلفات', en: 'Reports', count: openReportsCount },
    { id: 'chat', icon: 'forum', fa: 'نظارت بر چت', en: 'Chat Moderation' },
    { id: 'system', icon: 'tune', fa: 'تنظیمات هسته و رویدادها', en: 'System & Audit Log' },
  ];

  const permissionColumns: { key: keyof PermissionSet; fa: string; en: string }[] = [
    { key: 'manageUsers', fa: 'مدیریت کاربران', en: 'Manage Users' },
    { key: 'banUsers', fa: 'مسدودسازی', en: 'Suspend / Ban' },
    { key: 'manageTeams', fa: 'مدیریت تیم‌ها', en: 'Manage Teams' },
    { key: 'moderateReports', fa: 'رسیدگی گزارش‌ها', en: 'Moderation Queue' },
    { key: 'moderateChat', fa: 'نظارت چت', en: 'Chat Moderation' },
    { key: 'manageSystem', fa: 'تنظیمات هسته', en: 'Core System' },
  ];

  const rolesList: { id: PlatformRole; fa: string; en: string; descFa: string; descEn: string }[] = [
    {
      id: 'super_admin',
      fa: 'مدیر کل (Super Admin)',
      en: 'Super Admin',
      descFa: 'دسترسی کامل به تمام ماژول‌ها، کاربران و تنظیمات هسته',
      descEn: 'Full root access to all modules, users, and system settings',
    },
    {
      id: 'moderator',
      fa: 'ناظر ارشد (Moderator)',
      en: 'Moderator',
      descFa: 'رسیدگی به تخلفات، مسدودسازی و نظارت بر گفتگوها',
      descEn: 'Handle reports, suspend accounts, and moderate threads',
    },
    {
      id: 'captain',
      fa: 'رهبر تیم (Captain)',
      en: 'Team Captain',
      descFa: 'مدیریت ترکیب اسکواد، دعوت و تایید هم‌تیمی‌ها',
      descEn: 'Manage squad rosters, invites, and teammate approvals',
    },
    {
      id: 'player',
      fa: 'بازیکن (Player)',
      en: 'Player',
      descFa: 'دسترسی استاندارد جستجو، ارسال درخواست و گفتگو',
      descEn: 'Standard discovery, team requests, and messaging access',
    },
  ];

  const filteredPlayers = players.filter((p) => {
    const status = p.accountStatus ?? 'active';
    if (userGameFilter !== 'all' && p.game !== userGameFilter) return false;
    if (userStatusFilter !== 'all' && status !== userStatusFilter) return false;
    if (userSearch.trim()) {
      const q = userSearch.trim().toLowerCase();
      const hay = `${p.username} ${p.rankLabel.fa} ${p.rankLabel.en} ${p.roleLabel.fa} ${p.roleLabel.en}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filteredReports = reports.filter((r) =>
    reportFilter === 'all' ? true : r.status === reportFilter
  );

  const selectedThread = threads.find((th) => th.id === selectedThreadId) ?? threads[0];

  const openAddPlayerModal = () => {
    setEditingPlayerId(null);
    setFormUsername('');
    setFormGame('codm');
    setFormRank('legendary');
    setFormRole('rusher');
    setFormMatchScore(90);
    setPlayerModalOpen(true);
  };

  const openEditPlayerModal = (p: PlayerProfile) => {
    setEditingPlayerId(p.id);
    setFormUsername(p.username);
    setFormGame(p.game);
    setFormRank(p.rankKey);
    setFormRole(p.roleKey);
    setFormMatchScore(p.matchScore);
    setPlayerModalOpen(true);
  };

  const handleSavePlayerModal = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formUsername.trim();
    if (!cleanName) return;

    const rankLabels: Record<typeof formRank, { fa: string; en: string }> = {
      legendary: { fa: 'لجندری', en: 'Legendary' },
      grandmaster: { fa: 'گرندمستر ۵', en: 'Grand Master V' },
      master: { fa: 'مستر ۴', en: 'Master IV' },
      premier: { fa: '۱۹,۰۰۰ پریمیر', en: '19,000 Premier' },
    };
    const roleLabels: Record<typeof formRole, { fa: string; en: string }> = {
      sniper: { fa: 'اسنایپر', en: 'Sniper' },
      rusher: { fa: 'راشر', en: 'Rusher' },
      support: { fa: 'ساپورت', en: 'Support' },
      igl: { fa: 'تاکتیکال (IGL)', en: 'Tactical (IGL)' },
      awper: { fa: 'AWPer', en: 'AWPer' },
    };

    if (editingPlayerId) {
      updatePlayer(editingPlayerId, {
        username: cleanName,
        game: formGame,
        rankKey: formRank,
        rankLabel: rankLabels[formRank],
        roleKey: formRole,
        roleLabel: roleLabels[formRole],
        matchScore: Number(formMatchScore) || 85,
      });
    } else {
      const initialChar = cleanName[0]?.toUpperCase() || 'P';
      addPlayer({
        username: cleanName,
        initial: { fa: initialChar, en: initialChar },
        initialColor: 'primary',
        status: 'online',
        game: formGame,
        rankKey: formRank,
        rankLabel: rankLabels[formRank],
        roleKey: formRole,
        roleLabel: roleLabels[formRole],
        matchScore: Number(formMatchScore) || 90,
        languageTag: { fa: 'فارسی / انگلیسی', en: 'Persian / English' },
        micStatus: 'active',
        micLabel: { fa: 'میکروفون فعال', en: 'Mic Active' },
        schedule: { fa: '۲۱:۰۰–۰۱:۰۰', en: '21:00–01:00' },
        isNightWindow: true,
        isCompetitive: true,
        isPersian: true,
        bio: {
          fa: 'حساب بازیکن ثبت‌شده از طریق پنل مدیریت TEAMUP.',
          en: 'Player profile registered through TEAMUP Admin Panel.',
        },
        region: { fa: 'ایران · سرور خاورمیانه', en: 'Iran · Middle East Server' },
        accountStatus: 'verified',
        platformRole: 'player',
      });
    }
    setPlayerModalOpen(false);
  };

  const handlePublishAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlatformConfig({
      announcementFa: announceFa.trim(),
      announcementEn: announceEn.trim() || announceFa.trim(),
    });
  };

  const handleClearAnnouncement = () => {
    setAnnounceFa('');
    setAnnounceEn('');
    updatePlatformConfig({ announcementFa: '', announcementEn: '' });
  };

  const handleCreateAdminTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    createTeam(newTeamName, newTeamGame, newTeamMeta.trim(), '');
    setNewTeamName('');
    setNewTeamMeta('');
    setTeamModalOpen(false);
  };

  const handleExportAuditJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      platformConfig,
      rolePermissions,
      totalPlayers: players.length,
      totalTeams: teams.length,
      totalReports: reports.length,
      auditLogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'teamup-admin-audit.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('فایل گزارش مدیریتی دانلود شد', 'Admin audit log exported');
  };

  const handleBanReportedTarget = (reportId: string, targetUsername?: string) => {
    if (targetUsername) {
      const targetPlayer = players.find(
        (p) => p.username.toLowerCase() === targetUsername.toLowerCase()
      );
      if (targetPlayer) {
        setPlayerAccountStatus(targetPlayer.id, 'suspended');
      }
    }
    updateReportStatus(
      reportId,
      'resolved',
      noteDrafts[reportId] ?? t('کاربر متخلف مسدود شد.', 'Reported user suspended.')
    );
  };

  return (
    <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-[1280px] w-full mx-auto flex flex-col gap-gutter-xl">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm text-body-sm text-on-surface-secondary">
            <span>{t('مدیریت کل سیستم', 'Root Administration')}</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-label">
              {t('دسترسی کامل فعال است', 'Full Access Enabled')}
            </span>
          </div>
          <h1 className="font-headline text-headline-md text-on-surface text-balance">
            {t('پنل مدیریت جامع TEAMUP', 'TEAMUP Super Admin Console')}
          </h1>
          <p className="font-body text-body-md text-on-surface-secondary max-w-2xl">
            {t(
              'کنترل کامل کاربران، سطوح دسترسی، تیم‌ها، درخواست‌ها، گزارش‌های تخلف، نظارت بر گفتگوها و تنظیمات هسته پلتفرم.',
              'Full control over users, role permissions, teams, requests, moderation reports, chat oversight, and core platform switches.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={handleExportAuditJson}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded bg-surface-elevated text-on-surface border border-outline hover:border-primary transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              download
            </span>
            <span className="font-label text-label-md">
              {t('خروجی JSON رویدادها', 'Export Audit JSON')}
            </span>
          </button>
          <button
            type="button"
            onClick={openAddPlayerModal}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded bg-primary text-on-primary hover:opacity-90 transition-all duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              person_add
            </span>
            <span className="font-label text-label-md">
              {t('افزودن بازیکن', 'Add Player')}
            </span>
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <section
        aria-label={t('آمار کل پلتفرم', 'Platform overview metrics')}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"
      >
        <div className="bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-secondary">
            {t('کل بازیکنان پلتفرم', 'Total Platform Players')}
          </span>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {toDigits(players.length)}
            </span>
            <span className="font-body text-body-sm text-on-surface-secondary tabular-nums">
              {suspendedCount > 0
                ? t(`${toDigits(suspendedCount)} مسدود`, `${suspendedCount} suspended`)
                : t('همه فعال', 'All active')}
            </span>
          </div>
        </div>

        <div className="bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-secondary">
            {t('تیم‌های فعال', 'Active Teams')}
          </span>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {toDigits(teams.length)}
            </span>
            <span className="font-body text-body-sm text-on-surface-secondary tabular-nums">
              {t(
                `${toDigits(teams.reduce((s, tm) => s + tm.members.length, 0))} عضو ثبت‌شده`,
                `${teams.reduce((s, tm) => s + tm.members.length, 0)} active members`
              )}
            </span>
          </div>
        </div>

        <div className="bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-secondary">
            {t('درخواست‌های همکاری', 'Team Requests')}
          </span>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {toDigits(requests.length)}
            </span>
            <span className="font-body text-body-sm text-on-surface-secondary tabular-nums">
              {t(`${toDigits(pendingRequestsCount)} در انتظار`, `${pendingRequestsCount} pending`)}
            </span>
          </div>
        </div>

        <div className="bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-secondary">
            {t('صف بررسی گزارش‌ها', 'Moderation Queue')}
          </span>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {toDigits(openReportsCount)}
            </span>
            <span
              className={`font-body text-body-sm tabular-nums ${
                openReportsCount > 0 ? 'text-warning' : 'text-success'
              }`}
            >
              {openReportsCount > 0
                ? t('نیازمند بررسی', 'Requires review')
                : t('صف پاک است', 'Queue clear')}
            </span>
          </div>
        </div>
      </section>

      {/* Admin Module Switcher */}
      <nav
        aria-label={t('بخش‌های پنل مدیریت', 'Admin sections')}
        className="flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded-md bg-surface-secondary border border-outline"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[38px] rounded-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-transparent text-on-surface-secondary hover:bg-surface-elevated hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {tab.icon}
              </span>
              <span className="font-label text-label-md">{t(tab.fa, tab.en)}</span>
              {typeof tab.count === 'number' && (
                <span className="font-label text-label-sm opacity-80 tabular-nums">
                  ({toDigits(tab.count)})
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: RBAC Permissions & Global Broadcast */}
      {activeTab === 'permissions' && (
        <div className="flex flex-col gap-gutter-lg">
          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline pb-gutter-sm">
              <div>
                <h2 className="font-title text-title-lg text-on-surface">
                  {t('ماتریس نقش‌ها و سطوح دسترسی (RBAC)', 'Role & Permission Matrix (RBAC)')}
                </h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  {t(
                    'تمام دسترسی‌های مدیریتی، نظارتی و سیستمی برای هر نقش به صورت زنده قابل تنظیم است.',
                    'Configure granular moderation, team, user, and core system permissions for every platform role.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => grantAllRolePermissions('super_admin')}
                className="px-gutter-md py-gutter-xs min-h-[36px] rounded bg-surface-elevated text-primary border border-outline hover:border-primary transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="font-label text-label-md">
                  {t('بازنشانی دسترسی کامل ادمین', 'Ensure Root Admin Access')}
                </span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-start border-collapse">
                <thead>
                  <tr className="border-b border-outline text-on-surface-secondary">
                    <th className="py-gutter-sm px-gutter-sm text-start font-label text-label-md">
                      {t('نقش کاربری', 'Role')}
                    </th>
                    {permissionColumns.map((col) => (
                      <th
                        key={col.key}
                        className="py-gutter-sm px-gutter-sm text-center font-label text-label-sm whitespace-nowrap"
                      >
                        {t(col.fa, col.en)}
                      </th>
                    ))}
                    <th className="py-gutter-sm px-gutter-sm text-end font-label text-label-sm">
                      {t('عملیات سریع', 'Quick Grant')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {rolesList.map((role) => {
                    const perms = rolePermissions[role.id];
                    const allEnabled = Object.values(perms).every(Boolean);
                    return (
                      <tr key={role.id} className="hover:bg-surface-secondary/60 transition-colors">
                        <td className="py-gutter-md px-gutter-sm">
                          <p className="font-label text-label-lg text-on-surface">{t(role.fa, role.en)}</p>
                          <p className="font-body text-body-sm text-on-surface-secondary">
                            {t(role.descFa, role.descEn)}
                          </p>
                        </td>
                        {permissionColumns.map((col) => {
                          const enabled = perms[col.key];
                          return (
                            <td key={col.key} className="py-gutter-md px-gutter-sm text-center">
                              <button
                                type="button"
                                role="switch"
                                aria-checked={enabled}
                                aria-label={`${t(role.fa, role.en)} - ${t(col.fa, col.en)}`}
                                onClick={() => toggleRolePermission(role.id, col.key)}
                                className={`inline-flex items-center justify-center w-9 h-9 rounded border transition-colors duration-state-change ${
                                  enabled
                                    ? 'bg-success-container text-on-success-container border-success/40'
                                    : 'bg-surface-secondary text-on-surface-secondary border-outline hover:text-on-surface'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                  {enabled ? 'check' : 'close'}
                                </span>
                              </button>
                            </td>
                          );
                        })}
                        <td className="py-gutter-md px-gutter-sm text-end">
                          <button
                            type="button"
                            disabled={allEnabled}
                            onClick={() => grantAllRolePermissions(role.id)}
                            className={`px-gutter-sm py-gutter-xs rounded font-label text-label-sm whitespace-nowrap border transition-colors ${
                              allEnabled
                                ? 'bg-surface-secondary text-on-surface-secondary border-outline opacity-60 cursor-default'
                                : 'bg-surface-elevated text-on-surface border-outline hover:border-primary'
                            }`}
                          >
                            {allEnabled ? t('دسترسی کامل', 'Full Access') : t('اعطای همه', 'Grant All')}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Global Broadcast Announcement */}
          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="border-b border-outline pb-gutter-sm">
              <h2 className="font-title text-title-lg text-on-surface">
                {t('انتشار اطلاعیه سراسری پلتفرم', 'Platform-Wide Broadcast Announcement')}
              </h2>
              <p className="font-body text-body-sm text-on-surface-secondary">
                {t(
                  'پیام منتشرشده در بالای تمام صفحات کاربران (مانند اطلاعیه تورنمنت یا به‌روزرسانی) نمایش داده می‌شود.',
                  'Published messages appear across the top of the workspace for all active players.'
                )}
              </p>
            </div>

            <form onSubmit={handlePublishAnnouncement} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('متن اطلاعیه (فارسی)', 'Announcement (Persian)')}
                </span>
                <input
                  type="text"
                  value={announceFa}
                  onChange={(e) => setAnnounceFa(e.target.value)}
                  placeholder={t(
                    'مثلاً: ثبت‌نام تورنمنت شبانه COD Mobile امشب ساعت ۲۱ آغاز می‌شود.',
                    'e.g., Nightly COD Mobile tournament opens at 21:00.'
                  )}
                  className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('متن اطلاعیه (انگلیسی)', 'Announcement (English)')}
                </span>
                <input
                  type="text"
                  value={announceEn}
                  onChange={(e) => setAnnounceEn(e.target.value)}
                  placeholder="e.g., COD Mobile nightly tournament registration opens at 21:00."
                  className="w-full min-h-[40px] px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus:outline-none"
                />
              </label>

              <div className="md:col-span-2 flex flex-wrap items-center justify-end gap-gutter-sm">
                {(platformConfig.announcementFa || announceFa) && (
                  <button
                    type="button"
                    onClick={handleClearAnnouncement}
                    className="min-h-[40px] px-gutter-md rounded bg-surface-elevated text-on-surface-secondary border border-outline hover:text-on-surface whitespace-nowrap"
                  >
                    <span className="font-label text-label-md">{t('حذف اطلاعیه', 'Clear Banner')}</span>
                  </button>
                )}
                <button
                  type="submit"
                  className="min-h-[40px] px-gutter-md rounded bg-primary text-on-primary hover:opacity-90 whitespace-nowrap"
                >
                  <span className="font-label text-label-md">{t('انتشار اطلاعیه', 'Publish Banner')}</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* TAB 2: Users Management */}
      {activeTab === 'users' && (
        <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline pb-gutter-md">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">
                {t('مدیریت کامل حساب‌های کاربری', 'Complete Player & Account Control')}
              </h2>
              <p className="font-body text-body-sm text-on-surface-secondary">
                {t(
                  'تغییر نقش، تایید هویت، ویرایش اطلاعات، مسدودسازی یا حذف حساب بازیکنان.',
                  'Assign roles, verify profiles, edit player details, suspend, or remove accounts.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={openAddPlayerModal}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[36px] rounded bg-primary text-on-primary whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-md">{t('بازیکن جدید', 'New Player')}</span>
            </button>
          </div>

          {/* Search & Filters */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-sm">
            <div className="md:col-span-6 relative flex items-center">
              <span
                className="material-symbols-outlined text-[18px] text-on-surface-secondary absolute start-3 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={t('جستجوی نام کاربری، رنک یا نقش...', 'Search username, rank, or role...')}
                className="w-full min-h-[40px] ps-10 pe-gutter-md rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus:outline-none"
              />
            </div>

            <select
              value={userGameFilter}
              onChange={(e) => setUserGameFilter(e.target.value as 'all' | GameId)}
              aria-label={t('فیلتر بازی', 'Filter game')}
              className="md:col-span-3 min-h-[40px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus:outline-none"
            >
              <option value="all">{t('همه بازی‌ها', 'All Games')}</option>
              <option value="codm">COD Mobile</option>
              <option value="cs2">Counter-Strike 2</option>
            </select>

            <select
              value={userStatusFilter}
              onChange={(e) => setUserStatusFilter(e.target.value as 'all' | AccountModerationStatus)}
              aria-label={t('فیلتر وضعیت حساب', 'Filter account status')}
              className="md:col-span-3 min-h-[40px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus:outline-none"
            >
              <option value="all">{t('همه وضعیت‌ها', 'All Statuses')}</option>
              <option value="verified">{t('تاییدشده', 'Verified')}</option>
              <option value="active">{t('فعال', 'Active')}</option>
              <option value="suspended">{t('مسدودشده', 'Suspended')}</option>
            </select>
          </div>

          {filteredPlayers.length === 0 ? (
            <div className="p-gutter-xl text-center border border-dashed border-outline rounded-md flex flex-col items-center gap-gutter-sm">
              <p className="font-title text-title-md text-on-surface">
                {t('هیچ کاربری با این فیلتر پیدا نشد', 'No matching users found')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setUserSearch('');
                  setUserGameFilter('all');
                  setUserStatusFilter('all');
                }}
                className="px-gutter-md py-gutter-xs rounded bg-surface-elevated text-on-surface border border-outline font-label text-label-md"
              >
                {t('نمایش همه', 'Reset filters')}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-start border-collapse">
                <thead>
                  <tr className="border-b border-outline text-on-surface-secondary">
                    <th className="py-gutter-sm px-gutter-sm text-start font-label text-label-sm">
                      {t('بازیکن', 'Player')}
                    </th>
                    <th className="py-gutter-sm px-gutter-sm text-start font-label text-label-sm">
                      {t('بازی · رنک · نقش', 'Game · Rank · Role')}
                    </th>
                    <th className="py-gutter-sm px-gutter-sm text-start font-label text-label-sm">
                      {t('نقش دسترسی', 'Access Role')}
                    </th>
                    <th className="py-gutter-sm px-gutter-sm text-start font-label text-label-sm">
                      {t('وضعیت حساب', 'Account State')}
                    </th>
                    <th className="py-gutter-sm px-gutter-sm text-end font-label text-label-sm">
                      {t('عملیات مدیریتی', 'Actions')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {filteredPlayers.map((p) => {
                    const accStatus = p.accountStatus ?? 'active';
                    const pRole = p.platformRole ?? 'player';
                    return (
                      <tr key={p.id} className="hover:bg-surface-secondary/50 transition-colors">
                        <td className="py-gutter-sm px-gutter-sm">
                          <div className="flex items-center gap-gutter-sm">
                            <PlayerAvatar
                              src={p.avatarUrl}
                              alt={p.username}
                              initial={t(p.initial)}
                              initialColor={p.initialColor}
                              sizeClass="w-9 h-9"
                              textClass="text-label-lg"
                            />
                            <div>
                              <button
                                type="button"
                                onClick={() => navigate('profile', { profileId: p.id })}
                                className="font-label text-label-lg text-on-surface hover:text-primary hover:underline"
                              >
                                {p.username}
                              </button>
                              <p className="font-body text-body-sm text-on-surface-secondary tabular-nums">
                                {t(`${toDigits(p.matchScore)}٪ تطبیق`, `${p.matchScore}% Match`)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-gutter-sm px-gutter-sm font-body text-body-sm text-on-surface-secondary">
                          {p.game === 'codm' ? 'COD M' : 'CS2'} · {t(p.rankLabel)} · {t(p.roleLabel)}
                        </td>
                        <td className="py-gutter-sm px-gutter-sm">
                          <select
                            value={pRole}
                            onChange={(e) => setPlayerRole(p.id, e.target.value as PlatformRole)}
                            aria-label={`${p.username} role`}
                            className="min-h-[34px] px-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline text-label-md focus:border-primary focus:outline-none"
                          >
                            <option value="player">{t('بازیکن', 'Player')}</option>
                            <option value="captain">{t('رهبر تیم', 'Captain')}</option>
                            <option value="moderator">{t('ناظر', 'Moderator')}</option>
                            <option value="super_admin">{t('ادمین کل', 'Super Admin')}</option>
                          </select>
                        </td>
                        <td className="py-gutter-sm px-gutter-sm">
                          {accStatus === 'suspended' ? (
                            <span className="inline-flex items-center gap-1 font-label text-label-sm text-error whitespace-nowrap">
                              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                                block
                              </span>
                              {t('مسدودشده', 'Suspended')}
                            </span>
                          ) : accStatus === 'verified' ? (
                            <span className="inline-flex items-center gap-1 font-label text-label-sm text-success whitespace-nowrap">
                              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                                verified
                              </span>
                              {t('تاییدشده', 'Verified')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-secondary whitespace-nowrap">
                              <span className="material-symbols-outlined text-[15px] text-success" aria-hidden="true">
                                check_circle
                              </span>
                              {t('فعال', 'Active')}
                            </span>
                          )}
                        </td>
                        <td className="py-gutter-sm px-gutter-sm">
                          <div className="flex items-center justify-end gap-gutter-xs">
                            <button
                              type="button"
                              onClick={() => openEditPlayerModal(p)}
                              title={t('ویرایش', 'Edit')}
                              className="px-gutter-sm py-1.5 rounded bg-surface-elevated text-on-surface border border-outline hover:border-primary font-label text-label-sm whitespace-nowrap"
                            >
                              {t('ویرایش', 'Edit')}
                            </button>
                            {accStatus !== 'verified' && (
                              <button
                                type="button"
                                onClick={() => setPlayerAccountStatus(p.id, 'verified')}
                                className="px-gutter-sm py-1.5 rounded bg-success-container text-on-success-container border border-success/30 font-label text-label-sm whitespace-nowrap"
                              >
                                {t('تایید', 'Verify')}
                              </button>
                            )}
                            {accStatus === 'suspended' ? (
                              <button
                                type="button"
                                onClick={() => setPlayerAccountStatus(p.id, 'active')}
                                className="px-gutter-sm py-1.5 rounded bg-surface-elevated text-success border border-outline hover:border-success font-label text-label-sm whitespace-nowrap"
                              >
                                {t('رفع مسدودی', 'Unban')}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPlayerAccountStatus(p.id, 'suspended')}
                                className="px-gutter-sm py-1.5 rounded bg-warning-container text-on-warning-container border border-outline font-label text-label-sm whitespace-nowrap"
                              >
                                {t('مسدود', 'Suspend')}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deletePlayer(p.id)}
                              aria-label={t('حذف کاربر', 'Delete user')}
                              className="w-8 h-8 rounded bg-error-container text-on-error-container border border-outline hover:opacity-90 inline-flex items-center justify-center shrink-0"
                            >
                              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                delete
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: Teams & Requests */}
      {activeTab === 'teams' && (
        <div className="flex flex-col gap-gutter-lg">
          {/* Teams Oversight */}
          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline pb-gutter-sm">
              <div>
                <h2 className="font-title text-title-lg text-on-surface">
                  {t('مدیریت کل تیم‌ها', 'All Platform Teams')}
                </h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  {t(
                    'ساخت تیم جدید، حذف اعضا از هر تیم یا انحلال کامل اسکوادها.',
                    'Create teams, remove members from any roster, or disband squads.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTeamModalOpen(true)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[36px] rounded bg-primary text-on-primary whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add
                </span>
                <span className="font-label text-label-md">{t('ساخت تیم جدید', 'Create Team')}</span>
              </button>
            </div>

            {teams.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-secondary py-gutter-md text-center">
                {t('هیچ تیمی ثبت نشده است.', 'No teams currently registered.')}
              </p>
            ) : (
              <div className="divide-y divide-outline">
                {teams.map((tm) => (
                  <div key={tm.id} className="py-gutter-md flex flex-col gap-gutter-sm">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-label-lg shrink-0">
                          {tm.badge}
                        </div>
                        <div>
                          <p className="font-title text-title-md text-on-surface">
                            {tm.name}{' '}
                            <span className="font-body text-body-sm text-on-surface-secondary tabular-nums">
                              · {toDigits(tm.members.length)}/{toDigits(tm.maxMembers)}
                            </span>
                          </p>
                          <p className="font-body text-body-sm text-on-surface-secondary">{t(tm.meta)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => leaveTeam(tm.id)}
                        className="px-gutter-sm py-gutter-xs rounded bg-error-container text-on-error-container border border-outline font-label text-label-sm whitespace-nowrap"
                      >
                        {t('انحلال / حذف تیم', 'Disband Team')}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                      {tm.members.map((m) => (
                        <div
                          key={m.id}
                          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded bg-surface-secondary border border-outline text-body-sm"
                        >
                          <span className="text-on-surface">{m.name}</span>
                          <span className="text-on-surface-secondary">· {t(m.shortRole)}</span>
                          <button
                            type="button"
                            onClick={() => removeTeamMember(tm.id, m.id)}
                            aria-label={`${t('حذف', 'Remove')} ${m.name}`}
                            className="text-error hover:opacity-80 ms-1"
                          >
                            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                              close
                            </span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* All Requests Queue */}
          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-on-surface border-b border-outline pb-gutter-sm">
              {t('کنترل درخواست‌های تیمی', 'All Collaboration Requests')}
            </h2>

            {requests.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-secondary py-gutter-md text-center">
                {t('درخواستی وجود ندارد.', 'No requests in queue.')}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-start border-collapse">
                  <thead>
                    <tr className="border-b border-outline text-on-surface-secondary">
                      <th className="py-gutter-sm px-gutter-sm text-start font-label text-label-sm">
                        {t('کاربر', 'Player')}
                      </th>
                      <th className="py-gutter-sm px-gutter-sm text-start font-label text-label-sm">
                        {t('مشخصات', 'Details')}
                      </th>
                      <th className="py-gutter-sm px-gutter-sm text-start font-label text-label-sm">
                        {t('وضعیت', 'Status')}
                      </th>
                      <th className="py-gutter-sm px-gutter-sm text-end font-label text-label-sm">
                        {t('عملیات ادمین', 'Admin Action')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {requests.map((req) => (
                      <tr key={req.id} className="hover:bg-surface-secondary/50 transition-colors">
                        <td className="py-gutter-sm px-gutter-sm font-label text-label-md text-on-surface">
                          {req.username}
                        </td>
                        <td className="py-gutter-sm px-gutter-sm font-body text-body-sm text-on-surface-secondary">
                          {t(req.subtitle)} · {t(req.timeAgo)}
                        </td>
                        <td className="py-gutter-sm px-gutter-sm font-label text-label-sm">
                          {req.status === 'accepted' && (
                            <span className="text-success">{t('تاییدشده', 'Accepted')}</span>
                          )}
                          {req.status === 'incoming' && (
                            <span className="text-primary">{t('دریافتی / منتظر', 'Incoming')}</span>
                          )}
                          {req.status === 'sent' && (
                            <span className="text-warning">{t('ارسال‌شده', 'Sent')}</span>
                          )}
                          {req.status === 'rejected' && (
                            <span className="text-error">{t('ردشده', 'Declined')}</span>
                          )}
                        </td>
                        <td className="py-gutter-sm px-gutter-sm">
                          <div className="flex items-center justify-end gap-gutter-xs">
                            {req.status !== 'accepted' && (
                              <button
                                type="button"
                                onClick={() => acceptRequest(req.id)}
                                className="px-gutter-sm py-1 rounded bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap"
                              >
                                {t('تایید اجباری', 'Force Accept')}
                              </button>
                            )}
                            {req.status !== 'rejected' && (
                              <button
                                type="button"
                                onClick={() => declineRequest(req.id)}
                                className="px-gutter-sm py-1 rounded bg-surface-elevated text-on-surface-secondary border border-outline font-label text-label-sm whitespace-nowrap"
                              >
                                {t('رد', 'Decline')}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteRequest(req.id)}
                              className="px-gutter-sm py-1 rounded bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap"
                            >
                              {t('حذف', 'Delete')}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: Reports & Moderation Queue */}
      {activeTab === 'reports' && (
        <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline pb-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">
                {t('مرکز رسیدگی به گزارش‌ها و تخلفات', 'Reports & Misconduct Queue')}
              </h2>
              <p className="font-body text-body-sm text-on-surface-secondary">
                {t(
                  'گزارش‌های ثبت‌شده توسط کاربران در اینجا نمایش داده می‌شوند و با امکان مسدودسازی مستقیم قابل مدیریت هستند.',
                  'User-submitted bug and misconduct reports appear here with direct suspension and resolution controls.'
                )}
              </p>
            </div>

            <div className="inline-flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded bg-surface-secondary border border-outline">
              {(
                [
                  { id: 'all', fa: 'همه', en: 'All' },
                  { id: 'open', fa: 'باز', en: 'Open' },
                  { id: 'investigating', fa: 'در حال بررسی', en: 'Investigating' },
                  { id: 'resolved', fa: 'حل‌شده', en: 'Resolved' },
                  { id: 'dismissed', fa: 'ردشده', en: 'Dismissed' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setReportFilter(f.id)}
                  className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm whitespace-nowrap transition-colors ${
                    reportFilter === f.id
                      ? 'bg-surface-elevated text-on-surface'
                      : 'text-on-surface-secondary hover:text-on-surface'
                  }`}
                >
                  {t(f.fa, f.en)}
                </button>
              ))}
            </div>
          </div>

          {filteredReports.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-secondary py-gutter-xl text-center">
              {t('گزارشی در این وضعیت وجود ندارد.', 'No reports in this filter.')}
            </p>
          ) : (
            <div className="divide-y divide-outline">
              {filteredReports.map((rep) => (
                <article key={rep.id} className="py-gutter-md flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-start justify-between gap-gutter-md">
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-gutter-sm text-body-sm">
                        <span className="font-label text-on-surface tabular-nums">
                          #{toDigits(rep.trackingCode)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`inline-flex items-center gap-1 font-label ${
                            rep.type === 'abuse' ? 'text-error' : 'text-warning'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                            {rep.type === 'abuse' ? 'gavel' : 'bug_report'}
                          </span>
                          {rep.type === 'abuse'
                            ? t('رفتار نادرست', 'Misconduct')
                            : t('خطای فنی', 'Technical Bug')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-on-surface-secondary">
                          {t('گزارش‌دهنده:', 'Reporter:')} {rep.reporter}
                        </span>
                        {rep.targetPlayer && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-primary">
                              {t('متهم:', 'Target:')} {rep.targetPlayer}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="text-on-surface-secondary tabular-nums">
                          {t(rep.createdAt)}
                        </span>
                      </div>
                      <h3 className="font-title text-title-md text-on-surface">{rep.reason}</h3>
                      <p className="font-body text-body-md text-on-surface-secondary">{rep.details}</p>
                    </div>

                    <span
                      className={`font-label text-label-sm whitespace-nowrap ${
                        rep.status === 'resolved'
                          ? 'text-success'
                          : rep.status === 'investigating'
                          ? 'text-warning'
                          : rep.status === 'dismissed'
                          ? 'text-on-surface-secondary'
                          : 'text-error'
                      }`}
                    >
                      {rep.status === 'open' && t('باز · نیازمند اقدام', 'Open')}
                      {rep.status === 'investigating' && t('در حال بررسی', 'Investigating')}
                      {rep.status === 'resolved' && t('بسته / حل‌شده', 'Resolved')}
                      {rep.status === 'dismissed' && t('ردشده', 'Dismissed')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                    <input
                      type="text"
                      value={noteDrafts[rep.id] ?? rep.adminNote ?? ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [rep.id]: e.target.value }))
                      }
                      placeholder={t('یادداشت ادمین (اختیاری)...', 'Admin resolution note (optional)...')}
                      className="flex-1 min-w-[220px] min-h-[36px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline text-body-sm placeholder:text-on-surface-secondary focus:border-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => updateReportStatus(rep.id, 'investigating', noteDrafts[rep.id])}
                      className="min-h-[36px] px-gutter-sm rounded bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap"
                    >
                      {t('بررسی', 'Investigate')}
                    </button>
                    {rep.targetPlayer && (
                      <button
                        type="button"
                        onClick={() => handleBanReportedTarget(rep.id, rep.targetPlayer)}
                        className="min-h-[36px] px-gutter-sm rounded bg-error text-on-error font-label text-label-sm whitespace-nowrap"
                      >
                        {t('مسدودسازی کاربر و بستن', 'Suspend User & Resolve')}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => updateReportStatus(rep.id, 'resolved', noteDrafts[rep.id])}
                      className="min-h-[36px] px-gutter-sm rounded bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap"
                    >
                      {t('حل‌شده', 'Resolve')}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReportStatus(rep.id, 'dismissed', noteDrafts[rep.id])}
                      className="min-h-[36px] px-gutter-sm rounded bg-surface-elevated text-on-surface-secondary border border-outline font-label text-label-sm whitespace-nowrap"
                    >
                      {t('رد', 'Dismiss')}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: Chat Moderation */}
      {activeTab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <section className="lg:col-span-4 bg-surface-card border border-outline rounded-md flex flex-col">
            <header className="p-gutter-md border-b border-outline">
              <h2 className="font-title text-title-md text-on-surface">
                {t('انتخاب گفتگو برای نظارت', 'Select Thread to Moderate')}
              </h2>
            </header>
            <div className="divide-y divide-outline">
              {threads.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setSelectedThreadId(th.id)}
                  className={`w-full text-start p-gutter-md flex items-center justify-between gap-gutter-sm transition-colors ${
                    selectedThread?.id === th.id
                      ? 'bg-surface-elevated text-on-surface'
                      : 'text-on-surface-secondary hover:bg-surface-secondary'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-label text-label-lg text-on-surface truncate">{t(th.name)}</p>
                    <p className="font-body text-body-sm text-on-surface-secondary tabular-nums">
                      {t(`${toDigits(th.messages.length)} پیام`, `${th.messages.length} messages`)}
                    </p>
                  </div>
                  <span className="font-label text-label-sm tabular-nums shrink-0">
                    {t(th.lastTime)}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {selectedThread && (
            <section className="lg:col-span-8 bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline pb-gutter-sm">
                <div>
                  <h2 className="font-title text-title-md text-on-surface">{t(selectedThread.name)}</h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    {t(selectedThread.subtitle)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('messages', { threadId: selectedThread.id })}
                  className="px-gutter-sm py-gutter-xs rounded bg-surface-elevated text-primary border border-outline font-label text-label-sm whitespace-nowrap"
                >
                  {t('باز کردن در پیام‌ها', 'Open in Messages')}
                </button>
              </header>

              {selectedThread.messages.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-secondary py-gutter-lg text-center">
                  {t('هیچ پیامی در این گفتگو باقی نمانده است.', 'No messages in this thread.')}
                </p>
              ) : (
                <div className="divide-y divide-outline">
                  {selectedThread.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="py-gutter-sm flex items-start justify-between gap-gutter-md"
                    >
                      <div className="min-w-0">
                        <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                          {msg.sender} · {t(msg.time)}
                        </p>
                        <p className="font-body text-body-md text-on-surface">{t(msg.text)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteChatMessage(selectedThread.id, msg.id)}
                        className="px-gutter-sm py-1 rounded bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap shrink-0"
                      >
                        {t('حذف پیام', 'Delete')}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!adminNoticeText.trim()) return;
                  sendAdminThreadNotice(selectedThread.id, adminNoticeText);
                  setAdminNoticeText('');
                }}
                className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-outline"
              >
                <input
                  type="text"
                  value={adminNoticeText}
                  onChange={(e) => setAdminNoticeText(e.target.value)}
                  placeholder={t(
                    'ارسال اخطار یا پیام رسمی مدیریت در این گفتگو...',
                    'Post official admin notice to this thread...'
                  )}
                  className="flex-1 min-w-[220px] min-h-[40px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-gutter-md rounded bg-primary text-on-primary font-label text-label-md whitespace-nowrap"
                >
                  {t('ارسال پیام مدیریت', 'Send Admin Notice')}
                </button>
              </form>
            </section>
          )}
        </div>
      )}

      {/* TAB 6: System Controls & Audit Log */}
      {activeTab === 'system' && (
        <div className="flex flex-col gap-gutter-lg">
          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-on-surface border-b border-outline pb-gutter-sm">
              {t('تنظیمات هسته و وضعیت سرویس‌ها', 'Core Platform Controls')}
            </h2>

            <div className="divide-y divide-outline">
              {(
                [
                  {
                    key: 'codmEnabled',
                    faTitle: 'فعال‌سازی بازی COD Mobile',
                    enTitle: 'Enable COD Mobile Matchmaking',
                    faDesc: 'نمایش و امکان جستجوی هم‌تیمی برای Call of Duty: Mobile در پلتفرم.',
                    enDesc: 'Allow teammate discovery and squads for Call of Duty: Mobile.',
                  },
                  {
                    key: 'cs2Enabled',
                    faTitle: 'فعال‌سازی بازی Counter-Strike 2',
                    enTitle: 'Enable Counter-Strike 2 Matchmaking',
                    faDesc: 'نمایش و امکان هماهنگی اسکواد برای Counter-Strike 2 Premier.',
                    enDesc: 'Allow teammate discovery and squads for Counter-Strike 2 Premier.',
                  },
                  {
                    key: 'allowSignups',
                    faTitle: 'باز بودن ثبت‌نام کاربران جدید',
                    enTitle: 'Allow New User Registrations',
                    faDesc: 'اجازه ساخت حساب جدید از صفحه ثبت‌نام برای بازیکنان تازه.',
                    enDesc: 'Allow new players to register accounts through the signup flow.',
                  },
                  {
                    key: 'requireGoogleVerify',
                    faTitle: 'اجباری بودن تایید هویت گوگل',
                    enTitle: 'Require Google Verification',
                    faDesc: 'جلوگیری از ساخت حساب جعلی با تایید ایمیل گوگل در مرحله اول ثبت‌نام.',
                    enDesc: 'Require Google verification in step 1 of onboarding to prevent fake accounts.',
                  },
                  {
                    key: 'chatProfanityFilter',
                    faTitle: 'فیلتر خودکار کلمات نامناسب در چت',
                    enTitle: 'Automatic Chat Moderation Filter',
                    faDesc: 'پایش خودکار پیام‌های تیمی و علامت‌گذاری موارد مشکوک.',
                    enDesc: 'Automatically screen team and direct chat messages for toxic behavior.',
                  },
                  {
                    key: 'maintenanceMode',
                    faTitle: 'حالت نگهداری پلتفرم (Maintenance Mode)',
                    enTitle: 'Platform Maintenance Notice',
                    faDesc: 'نمایش هشدار نگهداری سیستمی در بالای محیط کاربری.',
                    enDesc: 'Show an active maintenance notice banner across user workspaces.',
                  },
                ] as const
              ).map((flag) => (
                <label
                  key={flag.key}
                  className="flex items-center justify-between gap-gutter-md py-gutter-sm cursor-pointer"
                >
                  <div>
                    <p className="font-label text-label-lg text-on-surface">
                      {t(flag.faTitle, flag.enTitle)}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-secondary">
                      {t(flag.faDesc, flag.enDesc)}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={platformConfig[flag.key]}
                    onChange={(e) => updatePlatformConfig({ [flag.key]: e.target.checked })}
                    className="w-5 h-5 rounded bg-surface-secondary border-outline text-primary focus:ring-primary accent-primary shrink-0"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Audit Log */}
          <section className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline pb-gutter-sm">
              <div>
                <h2 className="font-title text-title-lg text-on-surface">
                  {t('گزارش رویدادهای مدیریتی (Audit Log)', 'Admin Audit Log')}
                </h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  {t(
                    'تمام تغییرات ادمین روی کاربران، دسترسی‌ها، گزارش‌ها و تنظیمات در اینجا ثبت می‌شوند.',
                    'Every administrative action on users, permissions, reports, and system settings is recorded here.'
                  )}
                </p>
              </div>
              {auditLogs.length > 0 && (
                <button
                  type="button"
                  onClick={clearAuditLogs}
                  className="px-gutter-sm py-gutter-xs rounded bg-surface-elevated text-on-surface-secondary border border-outline hover:text-error font-label text-label-sm whitespace-nowrap"
                >
                  {t('پاکسازی تاریخچه', 'Clear Log')}
                </button>
              )}
            </div>

            {auditLogs.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-secondary py-gutter-lg text-center">
                {t('رویدادی ثبت نشده است.', 'No audit entries yet.')}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-start border-collapse">
                  <thead>
                    <tr className="border-b border-outline text-on-surface-secondary">
                      <th className="py-gutter-sm px-gutter-sm text-start font-label text-label-sm">
                        {t('زمان', 'Time')}
                      </th>
                      <th className="py-gutter-sm px-gutter-sm text-start font-label text-label-sm">
                        {t('ادمین', 'Actor')}
                      </th>
                      <th className="py-gutter-sm px-gutter-sm text-start font-label text-label-sm">
                        {t('عملیات', 'Action')}
                      </th>
                      <th className="py-gutter-sm px-gutter-sm text-end font-label text-label-sm">
                        {t('هدف', 'Target')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-gutter-sm px-gutter-sm font-body text-body-sm text-on-surface-secondary tabular-nums whitespace-nowrap">
                          {t(log.time)}
                        </td>
                        <td className="py-gutter-sm px-gutter-sm font-label text-label-sm text-on-surface whitespace-nowrap">
                          {log.actor}
                        </td>
                        <td className="py-gutter-sm px-gutter-sm font-body text-body-sm text-on-surface">
                          {t(log.action)}
                        </td>
                        <td className="py-gutter-sm px-gutter-sm text-end font-label text-label-sm text-primary tabular-nums">
                          {log.target}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Add / Edit Player Modal */}
      {playerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-player-modal-title"
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-center justify-center p-gutter-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPlayerModalOpen(false);
          }}
        >
          <div className="w-full max-w-[460px] bg-surface-card border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between pb-gutter-sm border-b border-outline">
              <h2 id="admin-player-modal-title" className="font-title text-title-md text-on-surface">
                {editingPlayerId
                  ? t('ویرایش اطلاعات بازیکن', 'Edit Player Profile')
                  : t('افزودن بازیکن جدید', 'Add New Player')}
              </h2>
              <button
                type="button"
                onClick={() => setPlayerModalOpen(false)}
                aria-label={t('بستن', 'Close')}
                className="w-8 h-8 rounded text-on-surface-secondary hover:text-on-surface hover:bg-surface-elevated inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleSavePlayerModal} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('نام کاربری', 'Username')}
                </span>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  placeholder="e.g., Phoenix_IR"
                  className="w-full min-h-[40px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">{t('بازی', 'Game')}</span>
                  <select
                    value={formGame}
                    onChange={(e) => setFormGame(e.target.value as GameId)}
                    className="w-full min-h-[40px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus:outline-none"
                  >
                    <option value="codm">COD Mobile</option>
                    <option value="cs2">Counter-Strike 2</option>
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">{t('رنک', 'Rank')}</span>
                  <select
                    value={formRank}
                    onChange={(e) => setFormRank(e.target.value as typeof formRank)}
                    className="w-full min-h-[40px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus:outline-none"
                  >
                    <option value="legendary">{t('لجندری', 'Legendary')}</option>
                    <option value="grandmaster">{t('گرندمستر', 'Grand Master')}</option>
                    <option value="master">{t('مستر', 'Master')}</option>
                    <option value="premier">{t('پریمیر CS2', 'CS2 Premier')}</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">{t('نقش', 'Role')}</span>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as typeof formRole)}
                    className="w-full min-h-[40px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus:outline-none"
                  >
                    <option value="rusher">{t('راشر', 'Rusher')}</option>
                    <option value="sniper">{t('اسنایپر', 'Sniper')}</option>
                    <option value="support">{t('ساپورت', 'Support')}</option>
                    <option value="igl">{t('تاکتیکال (IGL)', 'Tactical (IGL)')}</option>
                    <option value="awper">AWPer</option>
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    {t('درصد تطبیق', 'Match %')}
                  </span>
                  <input
                    type="number"
                    min={50}
                    max={99}
                    value={formMatchScore}
                    onChange={(e) => setFormMatchScore(Number(e.target.value))}
                    className="w-full min-h-[40px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline tabular-nums focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => setPlayerModalOpen(false)}
                  className="min-h-[40px] px-gutter-md rounded bg-surface-elevated text-on-surface-secondary border border-outline"
                >
                  {t('انصراف', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-gutter-md rounded bg-primary text-on-primary font-label text-label-md"
                >
                  {editingPlayerId ? t('ذخیره تغییرات', 'Save Changes') : t('افزودن', 'Add Player')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Team Modal inside Admin */}
      {teamModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-team-modal-title"
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-center justify-center p-gutter-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTeamModalOpen(false);
          }}
        >
          <div className="w-full max-w-[440px] bg-surface-card border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between pb-gutter-sm border-b border-outline">
              <h2 id="admin-team-modal-title" className="font-title text-title-md text-on-surface">
                {t('ساخت تیم جدید (ادمین)', 'Create Team (Admin)')}
              </h2>
              <button
                type="button"
                onClick={() => setTeamModalOpen(false)}
                aria-label={t('بستن', 'Close')}
                className="w-8 h-8 rounded text-on-surface-secondary hover:text-on-surface hover:bg-surface-elevated inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <form onSubmit={handleCreateAdminTeam} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">{t('نام تیم', 'Team Name')}</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="e.g., Apex Legends Squad"
                  className="w-full min-h-[40px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">{t('بازی', 'Game')}</span>
                <select
                  value={newTeamGame}
                  onChange={(e) => setNewTeamGame(e.target.value as GameId)}
                  className="w-full min-h-[40px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus:outline-none"
                >
                  <option value="codm">COD Mobile</option>
                  <option value="cs2">Counter-Strike 2</option>
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">{t('توضیحات', 'Description')}</span>
                <input
                  type="text"
                  value={newTeamMeta}
                  onChange={(e) => setNewTeamMeta(e.target.value)}
                  placeholder={t('سرور خاورمیانه · رسمی', 'Middle East · Official')}
                  className="w-full min-h-[40px] px-gutter-md rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus:outline-none"
                />
              </label>
              <div className="flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setTeamModalOpen(false)}
                  className="min-h-[40px] px-gutter-md rounded bg-surface-elevated text-on-surface-secondary border border-outline"
                >
                  {t('انصراف', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-gutter-md rounded bg-primary text-on-primary font-label text-label-md"
                >
                  {t('ایجاد تیم', 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
