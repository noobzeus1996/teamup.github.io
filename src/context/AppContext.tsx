import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_PLATFORM_CONFIG,
  INITIAL_PLAYERS,
  INITIAL_REPORTS,
  INITIAL_REQUESTS,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_TEAMS,
  INITIAL_THREADS,
  INITIAL_USER,
} from '../data/mockData';
import {
  AccountModerationStatus,
  AppRoute,
  AuditLogEntry,
  BilingualText,
  ChatThread,
  GameId,
  Language,
  ModerationReport,
  PermissionSet,
  PlatformConfig,
  PlatformRole,
  PlayerProfile,
  ReportStatus,
  ReportType,
  RolePermissionsMap,
  TeamInfo,
  TeamRequest,
  UserAccount,
} from '../types';

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (text: BilingualText | string, enFallback?: string) => string;
  toDigits: (val: number | string) => string;
  activeGame: GameId;
  setActiveGame: (game: GameId) => void;
  route: AppRoute;
  navigate: (route: AppRoute, options?: { profileId?: string; threadId?: string }) => void;
  selectedProfileId: string | null;
  setSelectedProfileId: (id: string | null) => void;
  activeThreadId: string;
  setActiveThreadId: (id: string) => void;
  user: UserAccount;
  updateUser: (partial: Partial<UserAccount>) => void;
  players: PlayerProfile[];
  sentPlayerIds: string[];
  sendPlayerRequest: (player: PlayerProfile) => void;
  requests: TeamRequest[];
  acceptRequest: (requestId: string) => void;
  declineRequest: (requestId: string) => void;
  cancelSentRequest: (requestId: string) => void;
  teams: TeamInfo[];
  removeTeamMember: (teamId: string, memberId: string) => void;
  leaveTeam: (teamId: string) => void;
  createTeam: (name: string, game: GameId, metaFa: string, slotFa: string) => void;
  threads: ChatThread[];
  sendChatMessage: (threadId: string, text: string) => void;
  markThreadRead: (threadId: string) => void;
  toastMessage: string | null;
  showToast: (msgFa: string, msgEn?: string) => void;
  notifOpen: boolean;
  setNotifOpen: React.Dispatch<React.SetStateAction<boolean>>;
  reportModalOpen: boolean;
  reportModalType: ReportType;
  openReportModal: (type?: ReportType) => void;
  closeReportModal: () => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: React.Dispatch<React.SetStateAction<boolean>>;
  incomingCount: number;
  unreadMessagesCount: number;
  openReportsCount: number;
  reports: ModerationReport[];
  submitReport: (type: ReportType, reason: string, details: string, targetPlayer?: string) => string;
  updateReportStatus: (reportId: string, status: ReportStatus, adminNote?: string) => void;
  rolePermissions: RolePermissionsMap;
  toggleRolePermission: (role: PlatformRole, key: keyof PermissionSet) => void;
  grantAllRolePermissions: (role: PlatformRole) => void;
  platformConfig: PlatformConfig;
  updatePlatformConfig: (partial: Partial<PlatformConfig>) => void;
  auditLogs: AuditLogEntry[];
  clearAuditLogs: () => void;
  addPlayer: (player: Omit<PlayerProfile, 'id'>) => void;
  updatePlayer: (playerId: string, partial: Partial<PlayerProfile>) => void;
  setPlayerAccountStatus: (playerId: string, status: AccountModerationStatus) => void;
  setPlayerRole: (playerId: string, role: PlatformRole) => void;
  deletePlayer: (playerId: string) => void;
  deleteRequest: (requestId: string) => void;
  deleteChatMessage: (threadId: string, messageId: string) => void;
  sendAdminThreadNotice: (threadId: string, text: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  lang: 'teamup_lang',
  game: 'teamup_game',
  user: 'teamup_user_v1',
  players: 'teamup_players_v1',
  requests: 'teamup_requests_v1',
  teams: 'teamup_teams_v1',
  threads: 'teamup_threads_v1',
  sentIds: 'teamup_sent_ids_v1',
  reports: 'teamup_reports_v1',
  permissions: 'teamup_permissions_v1',
  config: 'teamup_config_v1',
  audit: 'teamup_audit_v1',
};

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function formatDigits(value: number | string, lang: Language): string {
  const str = String(value);
  if (lang === 'en') {
    return str.replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)));
  }
  return str.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.lang);
      return saved === 'en' ? 'en' : 'fa';
    } catch {
      return 'fa';
    }
  });

  const [activeGame, setActiveGameState] = useState<GameId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.game);
      return saved === 'cs2' ? 'cs2' : 'codm';
    } catch {
      return 'codm';
    }
  });

  const [route, setRoute] = useState<AppRoute>(() => {
    const hash = window.location.hash.replace('#/', '').split('?')[0] as AppRoute;
    const valid: AppRoute[] = [
      'dashboard',
      'discover',
      'requests',
      'teams',
      'messages',
      'profile',
      'settings',
      'admin',
      'login',
      'signup',
      'forgot-password',
    ];
    return valid.includes(hash) ? hash : 'dashboard';
  });

  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string>('obsidian-five');
  const [user, setUser] = useState<UserAccount>(() => readStorage(STORAGE_KEYS.user, INITIAL_USER));
  const [players, setPlayers] = useState<PlayerProfile[]>(() =>
    readStorage(STORAGE_KEYS.players, INITIAL_PLAYERS)
  );
  const [sentPlayerIds, setSentPlayerIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.sentIds, ['kurovex'])
  );
  const [requests, setRequests] = useState<TeamRequest[]>(() =>
    readStorage(STORAGE_KEYS.requests, INITIAL_REQUESTS)
  );
  const [teams, setTeams] = useState<TeamInfo[]>(() => readStorage(STORAGE_KEYS.teams, INITIAL_TEAMS));
  const [threads, setThreads] = useState<ChatThread[]>(() =>
    readStorage(STORAGE_KEYS.threads, INITIAL_THREADS)
  );
  const [reports, setReports] = useState<ModerationReport[]>(() =>
    readStorage(STORAGE_KEYS.reports, INITIAL_REPORTS)
  );
  const [rolePermissions, setRolePermissions] = useState<RolePermissionsMap>(() =>
    readStorage(STORAGE_KEYS.permissions, INITIAL_ROLE_PERMISSIONS)
  );
  const [platformConfig, setPlatformConfig] = useState<PlatformConfig>(() =>
    readStorage(STORAGE_KEYS.config, INITIAL_PLATFORM_CONFIG)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    readStorage(STORAGE_KEYS.audit, INITIAL_AUDIT_LOGS)
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportModalType, setReportModalType] = useState<ReportType>('bug');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    const titles: Record<AppRoute, BilingualText> = {
      dashboard: { fa: 'داشبورد اصلی — TEAMUP', en: 'Main Dashboard — TEAMUP' },
      discover: { fa: 'کشف بازیکنان — TEAMUP', en: 'Discover Players — TEAMUP' },
      requests: { fa: 'درخواست‌های من — TEAMUP', en: 'My Requests — TEAMUP' },
      teams: { fa: 'تیم‌های من — TEAMUP', en: 'My Teams — TEAMUP' },
      messages: { fa: 'پیام‌ها — TEAMUP', en: 'Messages — TEAMUP' },
      profile: { fa: 'پروفایل بازیکن — TEAMUP', en: 'Player Profile — TEAMUP' },
      settings: { fa: 'تنظیمات — TEAMUP', en: 'Settings — TEAMUP' },
      admin: { fa: 'پنل مدیریت — TEAMUP', en: 'Admin Panel — TEAMUP' },
      login: { fa: 'ورود به حساب — TEAMUP', en: 'Sign In — TEAMUP' },
      signup: { fa: 'شروع و ثبت‌نام — TEAMUP', en: 'Get Started & Sign Up — TEAMUP' },
      'forgot-password': { fa: 'فراموشی رمز عبور — TEAMUP', en: 'Forgot Password — TEAMUP' },
    };
    document.title = titles[route][lang];
  }, [route, lang]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#/', '').split('?')[0] as AppRoute;
      if (hash) setRoute(hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const setLang = (nextLang: Language) => {
    setLangState(nextLang);
  };

  const setActiveGame = (game: GameId) => {
    setActiveGameState(game);
    try {
      localStorage.setItem(STORAGE_KEYS.game, game);
    } catch {
      // ignore
    }
  };

  const t = (text: BilingualText | string, enFallback?: string): string => {
    if (typeof text === 'string') {
      return lang === 'en' && enFallback ? enFallback : text;
    }
    return text[lang];
  };

  const toDigits = (val: number | string) => formatDigits(val, lang);

  const showToast = (msgFa: string, msgEn?: string) => {
    const text = lang === 'en' && msgEn ? msgEn : msgFa;
    setToastMessage(text);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  };

  const navigate = (
    nextRoute: AppRoute,
    options?: { profileId?: string; threadId?: string }
  ) => {
    if (nextRoute === 'profile') {
      setSelectedProfileId(options?.profileId ?? null);
    }
    if (options?.threadId) {
      setActiveThreadId(options.threadId);
    }
    setRoute(nextRoute);
    setNotifOpen(false);
    setMobileNavOpen(false);
    window.location.hash = `#/${nextRoute}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateUser = (partial: Partial<UserAccount>) => {
    setUser((prev) => {
      const next = { ...prev, ...partial };
      writeStorage(STORAGE_KEYS.user, next);
      return next;
    });
  };

  const sendPlayerRequest = (player: PlayerProfile) => {
    if (sentPlayerIds.includes(player.id)) return;
    const nextSent = [...sentPlayerIds, player.id];
    setSentPlayerIds(nextSent);
    writeStorage(STORAGE_KEYS.sentIds, nextSent);

    const newReq: TeamRequest = {
      id: `req-${Date.now()}`,
      playerId: player.id,
      username: player.username,
      avatarUrl: player.avatarUrl,
      initial: player.initial.en,
      subtitle: {
        fa: `${player.game === 'codm' ? 'COD Mobile' : 'CS2'} · ${player.rankLabel.fa} · ${player.roleLabel.fa}`,
        en: `${player.game === 'codm' ? 'COD Mobile' : 'CS2'} · ${player.rankLabel.en} · ${player.roleLabel.en}`,
      },
      tags: [],
      timeAgo: { fa: 'ارسال‌شده در همین لحظه', en: 'Sent just now' },
      status: 'sent',
    };
    setRequests((prev) => {
      const next = [newReq, ...prev];
      writeStorage(STORAGE_KEYS.requests, next);
      return next;
    });
    showToast(`درخواست همکاری برای ${player.username} ارسال شد`, `Team request sent to ${player.username}`);
  };

  const acceptRequest = (requestId: string) => {
    const req = requests.find((r) => r.id === requestId);
    setRequests((prev) => {
      const next = prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'accepted' as const,
              teamNote: { fa: 'عضو تیم Obsidian Five', en: 'Obsidian Five Member' },
            }
          : r
      );
      writeStorage(STORAGE_KEYS.requests, next);
      return next;
    });
    if (req) {
      setTeams((prev) => {
        const next = prev.map((team) => {
          if (team.id !== 'obsidian-five') return team;
          if (team.members.length >= team.maxMembers) return team;
          if (team.members.some((m) => m.name === req.username)) return team;
          return {
            ...team,
            members: [
              ...team.members,
              {
                id: `m-${Date.now()}`,
                name: req.username,
                initial: req.initial,
                avatarUrl: req.avatarUrl,
                subtitle: req.subtitle,
                shortRole: { fa: 'راشر', en: 'Rusher' },
                status: 'online' as const,
              },
            ],
          };
        });
        writeStorage(STORAGE_KEYS.teams, next);
        return next;
      });
    }
    showToast('درخواست تایید شد', 'Request accepted');
  };

  const declineRequest = (requestId: string) => {
    setRequests((prev) => {
      const next = prev.map((r) =>
        r.id === requestId ? { ...r, status: 'rejected' as const } : r
      );
      writeStorage(STORAGE_KEYS.requests, next);
      return next;
    });
    showToast('درخواست رد شد', 'Request declined');
  };

  const cancelSentRequest = (requestId: string) => {
    const target = requests.find((r) => r.id === requestId);
    setRequests((prev) => {
      const next = prev.filter((r) => r.id !== requestId);
      writeStorage(STORAGE_KEYS.requests, next);
      return next;
    });
    if (target) {
      setSentPlayerIds((prev) => {
        const next = prev.filter((id) => id !== target.playerId);
        writeStorage(STORAGE_KEYS.sentIds, next);
        return next;
      });
    }
    showToast('درخواست لغو شد', 'Request canceled');
  };

  const removeTeamMember = (teamId: string, memberId: string) => {
    setTeams((prev) => {
      const next = prev.map((team) =>
        team.id === teamId
          ? { ...team, members: team.members.filter((m) => m.id !== memberId) }
          : team
      );
      writeStorage(STORAGE_KEYS.teams, next);
      return next;
    });
    showToast('عضو از ترکیب حذف شد', 'Member removed from roster');
  };

  const leaveTeam = (teamId: string) => {
    setTeams((prev) => {
      const next = prev.filter((team) => team.id !== teamId);
      writeStorage(STORAGE_KEYS.teams, next);
      return next;
    });
    showToast('درخواست ترک تیم ثبت شد', 'You left the team');
  };

  const createTeam = (name: string, game: GameId, metaFa: string, slotFa: string) => {
    const initials = name
      .trim()
      .split(/\s+/)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2) || 'TM';

    const newTeam: TeamInfo = {
      id: `team-${Date.now()}`,
      name: name.trim(),
      badge: initials,
      game,
      maxMembers: 5,
      isPrimary: teams.length === 0,
      meta: {
        fa: metaFa || (game === 'codm' ? 'COD Mobile · سرور خاورمیانه · رنکد' : 'Counter-Strike 2 · پریمیر · رنکد'),
        en: game === 'codm' ? 'COD Mobile · Middle East · Ranked' : 'Counter-Strike 2 · Premier · Ranked',
      },
      openSlotLabel: {
        fa: slotFa || 'جایگاه خالی · راشر / ساپورت',
        en: 'Open Slot · Rusher / Support',
      },
      openSlotShort: {
        fa: 'جایگاه خالی · هم‌تیمی',
        en: 'Open Slot · Teammate',
      },
      members: [
        {
          id: `leader-${Date.now()}`,
          name: `${user.displayName.fa} (${user.username})`,
          initial: user.username[0]?.toUpperCase() || 'آ',
          isLeader: true,
          subtitle: {
            fa: `${user.codmRank.fa} · ${user.codmRole.fa}`,
            en: `${user.codmRank.en} · ${user.codmRole.en}`,
          },
          shortRole: user.codmRole,
          status: 'online',
        },
      ],
    };

    setTeams((prev) => {
      const next = [newTeam, ...prev];
      writeStorage(STORAGE_KEYS.teams, next);
      return next;
    });
    showToast(`تیم ${name.trim()} ساخته شد`, `Team ${name.trim()} created`);
  };

  const markThreadRead = (threadId: string) => {
    setThreads((prev) => {
      const target = prev.find((th) => th.id === threadId);
      if (!target || target.unreadCount === 0) return prev;
      const next = prev.map((th) => (th.id === threadId ? { ...th, unreadCount: 0 } : th));
      writeStorage(STORAGE_KEYS.threads, next);
      return next;
    });
  };

  const sendChatMessage = (threadId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setThreads((prev) => {
      const next = prev.map((th) => {
        if (th.id !== threadId) return th;
        return {
          ...th,
          unreadCount: 0,
          lastTime: { fa: 'الان', en: 'Now' },
          messages: [
            ...th.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'شما',
              isMe: true,
              time: { fa: 'الان', en: 'Now' },
              text: { fa: clean, en: clean },
            },
          ],
        };
      });
      writeStorage(STORAGE_KEYS.threads, next);
      return next;
    });
  };

  const openReportModal = (type: ReportType = 'bug') => {
    setReportModalType(type);
    setReportModalOpen(true);
  };

  const closeReportModal = () => {
    setReportModalOpen(false);
  };

  const appendAudit = (
    category: AuditLogEntry['category'],
    actionFa: string,
    actionEn: string,
    target: string
  ) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hh}:${mm}`;
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor: `${user.username} (Super Admin)`,
      action: { fa: actionFa, en: actionEn },
      target,
      category,
      time: { fa: formatDigits(timeStr, 'fa'), en: timeStr },
    };
    setAuditLogs((prev) => {
      const next = [entry, ...prev].slice(0, 50);
      writeStorage(STORAGE_KEYS.audit, next);
      return next;
    });
  };

  const submitReport = (
    type: ReportType,
    reason: string,
    details: string,
    targetPlayer?: string
  ): string => {
    const codeNum = 4821 + reports.length;
    const trackingCode = `RPT-${codeNum}`;
    const newReport: ModerationReport = {
      id: `rep-${Date.now()}`,
      trackingCode,
      type,
      reason,
      details: details.trim(),
      reporter: user.username,
      targetPlayer,
      status: 'open',
      createdAt: { fa: 'همین الان', en: 'Just now' },
    };
    setReports((prev) => {
      const next = [newReport, ...prev];
      writeStorage(STORAGE_KEYS.reports, next);
      return next;
    });
    return trackingCode;
  };

  const updateReportStatus = (reportId: string, status: ReportStatus, adminNote?: string) => {
    const target = reports.find((r) => r.id === reportId);
    setReports((prev) => {
      const next = prev.map((r) =>
        r.id === reportId
          ? { ...r, status, ...(adminNote !== undefined ? { adminNote } : {}) }
          : r
      );
      writeStorage(STORAGE_KEYS.reports, next);
      return next;
    });
    if (target) {
      appendAudit(
        'reports',
        `تغییر وضعیت گزارش به ${status === 'resolved' ? 'حل‌شده' : status === 'investigating' ? 'در حال بررسی' : status === 'dismissed' ? 'ردشده' : 'باز'}`,
        `Updated report status to ${status}`,
        `#${target.trackingCode}`
      );
    }
    showToast('وضعیت گزارش به‌روزرسانی شد', 'Report status updated');
  };

  const toggleRolePermission = (role: PlatformRole, key: keyof PermissionSet) => {
    setRolePermissions((prev) => {
      const next: RolePermissionsMap = {
        ...prev,
        [role]: {
          ...prev[role],
          [key]: !prev[role][key],
        },
      };
      writeStorage(STORAGE_KEYS.permissions, next);
      return next;
    });
    appendAudit('permissions', 'تغییر سطح دسترسی نقش', 'Updated role permission', `${role}.${key}`);
    showToast('سطح دسترسی به‌روزرسانی شد', 'Role permission updated');
  };

  const grantAllRolePermissions = (role: PlatformRole) => {
    setRolePermissions((prev) => {
      const next: RolePermissionsMap = {
        ...prev,
        [role]: {
          manageUsers: true,
          banUsers: true,
          manageTeams: true,
          moderateReports: true,
          moderateChat: true,
          manageSystem: true,
        },
      };
      writeStorage(STORAGE_KEYS.permissions, next);
      return next;
    });
    appendAudit('permissions', 'اعطای دسترسی کامل به نقش', 'Granted full permissions to role', role);
    showToast('تمامی دسترسی‌ها فعال شد', 'Full permissions granted');
  };

  const updatePlatformConfig = (partial: Partial<PlatformConfig>) => {
    setPlatformConfig((prev) => {
      const next = { ...prev, ...partial };
      writeStorage(STORAGE_KEYS.config, next);
      return next;
    });
    appendAudit('system', 'به‌روزرسانی تنظیمات هسته پلتفرم', 'Updated platform core settings', Object.keys(partial).join(', '));
    showToast('پیکربندی پلتفرم ذخیره شد', 'Platform configuration saved');
  };

  const clearAuditLogs = () => {
    setAuditLogs([]);
    writeStorage(STORAGE_KEYS.audit, []);
    showToast('تاریخچه رویدادها پاک شد', 'Audit log cleared');
  };

  const addPlayer = (playerData: Omit<PlayerProfile, 'id'>) => {
    const newPlayer: PlayerProfile = {
      ...playerData,
      id: `pl-${Date.now()}`,
      accountStatus: playerData.accountStatus ?? 'verified',
      platformRole: playerData.platformRole ?? 'player',
    };
    setPlayers((prev) => {
      const next = [newPlayer, ...prev];
      writeStorage(STORAGE_KEYS.players, next);
      return next;
    });
    appendAudit('users', 'افزودن بازیکن جدید توسط ادمین', 'Created player profile', newPlayer.username);
    showToast(`بازیکن ${newPlayer.username} اضافه شد`, `Player ${newPlayer.username} added`);
  };

  const updatePlayer = (playerId: string, partial: Partial<PlayerProfile>) => {
    const target = players.find((p) => p.id === playerId);
    setPlayers((prev) => {
      const next = prev.map((p) => (p.id === playerId ? { ...p, ...partial } : p));
      writeStorage(STORAGE_KEYS.players, next);
      return next;
    });
    if (target) {
      appendAudit('users', 'ویرایش اطلاعات بازیکن', 'Edited player profile', target.username);
    }
    showToast('اطلاعات بازیکن ذخیره شد', 'Player details updated');
  };

  const setPlayerAccountStatus = (playerId: string, status: AccountModerationStatus) => {
    const target = players.find((p) => p.id === playerId);
    setPlayers((prev) => {
      const next = prev.map((p) => (p.id === playerId ? { ...p, accountStatus: status } : p));
      writeStorage(STORAGE_KEYS.players, next);
      return next;
    });
    if (target) {
      const faAction =
        status === 'suspended'
          ? 'مسدودسازی حساب بازیکن'
          : status === 'verified'
          ? 'تایید حساب بازیکن'
          : 'بازگردانی وضعیت عادی حساب';
      appendAudit('users', faAction, `Set account status to ${status}`, target.username);
    }
    showToast(
      status === 'suspended'
        ? 'حساب بازیکن مسدود شد'
        : status === 'verified'
        ? 'حساب بازیکن تایید شد'
        : 'حساب بازیکن فعال شد',
      `Account status set to ${status}`
    );
  };

  const setPlayerRole = (playerId: string, role: PlatformRole) => {
    const target = players.find((p) => p.id === playerId);
    setPlayers((prev) => {
      const next = prev.map((p) => (p.id === playerId ? { ...p, platformRole: role } : p));
      writeStorage(STORAGE_KEYS.players, next);
      return next;
    });
    if (target) {
      appendAudit('permissions', `تغییر نقش کاربر به ${role}`, `Changed user role to ${role}`, target.username);
    }
    showToast('نقش کاربری تغییر یافت', 'User role updated');
  };

  const deletePlayer = (playerId: string) => {
    const target = players.find((p) => p.id === playerId);
    setPlayers((prev) => {
      const next = prev.filter((p) => p.id !== playerId);
      writeStorage(STORAGE_KEYS.players, next);
      return next;
    });
    if (target) {
      appendAudit('users', 'حذف دائمی حساب بازیکن', 'Permanently removed player', target.username);
    }
    showToast('حساب بازیکن حذف شد', 'Player account removed');
  };

  const deleteRequest = (requestId: string) => {
    const target = requests.find((r) => r.id === requestId);
    setRequests((prev) => {
      const next = prev.filter((r) => r.id !== requestId);
      writeStorage(STORAGE_KEYS.requests, next);
      return next;
    });
    if (target) {
      appendAudit('teams', 'حذف درخواست تیمی توسط ادمین', 'Purged team request', target.username);
    }
    showToast('درخواست حذف شد', 'Request removed');
  };

  const deleteChatMessage = (threadId: string, messageId: string) => {
    setThreads((prev) => {
      const next = prev.map((th) =>
        th.id === threadId
          ? { ...th, messages: th.messages.filter((m) => m.id !== messageId) }
          : th
      );
      writeStorage(STORAGE_KEYS.threads, next);
      return next;
    });
    appendAudit('chat', 'حذف پیام توسط ناظر', 'Deleted message via moderation', threadId);
    showToast('پیام حذف شد', 'Message deleted');
  };

  const sendAdminThreadNotice = (threadId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setThreads((prev) => {
      const next = prev.map((th) => {
        if (th.id !== threadId) return th;
        return {
          ...th,
          lastTime: { fa: 'الان', en: 'Now' },
          messages: [
            ...th.messages,
            {
              id: `msg-adm-${Date.now()}`,
              sender: 'Admin Notice',
              isMe: false,
              time: { fa: 'الان', en: 'Now' },
              text: { fa: `[پیام مدیریت] ${clean}`, en: `[Admin Notice] ${clean}` },
            },
          ],
        };
      });
      writeStorage(STORAGE_KEYS.threads, next);
      return next;
    });
    appendAudit('chat', 'ارسال اخطار / پیام مدیریت در گفتگو', 'Sent admin notice to thread', threadId);
    showToast('پیام مدیریت در گفتگو ثبت شد', 'Admin notice posted to thread');
  };

  const incomingCount = requests.filter((r) => r.status === 'incoming').length;
  const unreadMessagesCount = threads.reduce((acc, th) => acc + th.unreadCount, 0);
  const openReportsCount = reports.filter(
    (r) => r.status === 'open' || r.status === 'investigating'
  ).length;

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t,
        toDigits,
        activeGame,
        setActiveGame,
        route,
        navigate,
        selectedProfileId,
        setSelectedProfileId,
        activeThreadId,
        setActiveThreadId,
        user,
        updateUser,
        players,
        sentPlayerIds,
        sendPlayerRequest,
        requests,
        acceptRequest,
        declineRequest,
        cancelSentRequest,
        teams,
        removeTeamMember,
        leaveTeam,
        createTeam,
        threads,
        sendChatMessage,
        markThreadRead,
        toastMessage,
        showToast,
        notifOpen,
        setNotifOpen,
        reportModalOpen,
        reportModalType,
        openReportModal,
        closeReportModal,
        mobileNavOpen,
        setMobileNavOpen,
        incomingCount,
        unreadMessagesCount,
        openReportsCount,
        reports,
        submitReport,
        updateReportStatus,
        rolePermissions,
        toggleRolePermission,
        grantAllRolePermissions,
        platformConfig,
        updatePlatformConfig,
        auditLogs,
        clearAuditLogs,
        addPlayer,
        updatePlayer,
        setPlayerAccountStatus,
        setPlayerRole,
        deletePlayer,
        deleteRequest,
        deleteChatMessage,
        sendAdminThreadNotice,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
