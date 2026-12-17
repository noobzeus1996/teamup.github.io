export type Language = 'fa' | 'en';
export type GameId = 'codm' | 'cs2';
export type AppRoute =
  | 'dashboard'
  | 'discover'
  | 'requests'
  | 'teams'
  | 'messages'
  | 'profile'
  | 'settings'
  | 'admin'
  | 'login'
  | 'signup'
  | 'forgot-password';

export type PlayerStatus = 'online' | 'in-game' | 'offline';
export type AccountModerationStatus = 'active' | 'verified' | 'suspended';
export type PlatformRole = 'super_admin' | 'moderator' | 'captain' | 'player';
export type ReportType = 'bug' | 'abuse';
export type ReportStatus = 'open' | 'investigating' | 'resolved' | 'dismissed';

export interface BilingualText {
  fa: string;
  en: string;
}

export interface PlayerProfile {
  id: string;
  username: string;
  displayName?: BilingualText;
  avatarUrl?: string;
  initial: BilingualText;
  initialColor?: 'primary' | 'secondary' | 'default';
  status: PlayerStatus;
  game: GameId;
  rankKey: 'legendary' | 'grandmaster' | 'master' | 'premier';
  rankLabel: BilingualText;
  roleKey: 'sniper' | 'rusher' | 'support' | 'igl' | 'awper';
  roleLabel: BilingualText;
  matchScore: number;
  languageTag: BilingualText;
  micStatus: 'active' | 'discord' | 'no-talk';
  micLabel: BilingualText;
  schedule: BilingualText;
  isNightWindow: boolean;
  isCompetitive: boolean;
  isPersian: boolean;
  bio: BilingualText;
  region: BilingualText;
  kdRatio?: string;
  playstyle?: BilingualText;
  favoriteMode?: string;
  premierRating?: BilingualText;
  favoriteMaps?: string;
  steamId?: string;
  playHours?: BilingualText;
  activeDays?: BilingualText;
  squadPreference?: BilingualText;
  accountStatus?: AccountModerationStatus;
  platformRole?: PlatformRole;
}

export interface ModerationReport {
  id: string;
  trackingCode: string;
  type: ReportType;
  reason: string;
  details: string;
  reporter: string;
  targetPlayer?: string;
  status: ReportStatus;
  createdAt: BilingualText;
  adminNote?: string;
}

export interface PermissionSet {
  manageUsers: boolean;
  banUsers: boolean;
  manageTeams: boolean;
  moderateReports: boolean;
  moderateChat: boolean;
  manageSystem: boolean;
}

export type RolePermissionsMap = Record<PlatformRole, PermissionSet>;

export interface PlatformConfig {
  codmEnabled: boolean;
  cs2Enabled: boolean;
  allowSignups: boolean;
  requireGoogleVerify: boolean;
  chatProfanityFilter: boolean;
  maintenanceMode: boolean;
  announcementFa: string;
  announcementEn: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: BilingualText;
  target: string;
  category: 'users' | 'teams' | 'reports' | 'chat' | 'permissions' | 'system';
  time: BilingualText;
}

export interface RecentPlayerItem {
  id: string;
  username: string;
  initial: string;
  subtitle: BilingualText;
  timeAgo: BilingualText;
}

export type RequestStatus = 'incoming' | 'sent' | 'accepted' | 'rejected';

export interface TeamRequest {
  id: string;
  playerId: string;
  username: string;
  avatarUrl?: string;
  initial: string;
  subtitle: BilingualText;
  matchScore?: number;
  message?: BilingualText;
  tags: BilingualText[];
  timeAgo: BilingualText;
  status: RequestStatus;
  teamNote?: BilingualText;
}

export interface TeamMember {
  id: string;
  name: string;
  initial: string;
  avatarUrl?: string;
  isLeader?: boolean;
  subtitle: BilingualText;
  shortRole: BilingualText;
  status: PlayerStatus;
}

export interface TeamInfo {
  id: string;
  name: string;
  badge: string;
  game: GameId;
  maxMembers: number;
  meta: BilingualText;
  openSlotLabel: BilingualText;
  openSlotShort: BilingualText;
  members: TeamMember[];
  isPrimary?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: string;
  isMe: boolean;
  time: BilingualText;
  text: BilingualText;
}

export interface ChatThread {
  id: string;
  name: BilingualText;
  subtitle: BilingualText;
  badge?: string;
  avatarUrl?: string;
  isOnline?: boolean;
  unreadCount: number;
  lastTime: BilingualText;
  messages: ChatMessage[];
}

export interface UserAccount {
  username: string;
  displayName: BilingualText;
  email: string;
  codmUid: string;
  steamId: string;
  bio: BilingualText;
  region: BilingualText;
  languages: BilingualText;
  playHours: BilingualText;
  activeDays: BilingualText;
  squadPreference: BilingualText;
  showOnline: boolean;
  notifyRequests: boolean;
  notifyMessages: boolean;
  preferNoVoice: boolean;
  primaryGame: GameId;
  codmRank: BilingualText;
  codmRole: BilingualText;
  codmKd: string;
  codmStyle: BilingualText;
  codmMode: string;
  cs2Premier: BilingualText;
  cs2Role: BilingualText;
  cs2Maps: string;
}
