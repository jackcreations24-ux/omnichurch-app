import { Capacitor } from '@capacitor/core';
import { Language } from '../types';
import {
  getSavedActiveChurchId,
  getSavedActiveRole,
  getSavedActiveMemberId,
  getSavedLanguage,
  saveToStorage,
  loadFromStorage,
} from '../utils/storage';
import {
  getDeveloperSettings,
  DEFAULT_DEVELOPER_APP_UPDATE_CONFIG,
  sanitizeAppUpdateConfig,
} from '../utils/developerStorage';
import { APP_BASE_VERSION } from '../version';
import {
  OFFICIAL_UPDATE_DOWNLOAD_URL,
  sanitizeHttpsDownloadUrl,
  openExternalUrlSafely,
} from '../utils/safeExternalLink';

export type AppPlatform = 'android' | 'desktop' | 'web';
export type TargetPlatform = 'all' | AppPlatform;

export interface AppVersionInfo {
  currentVersion: string;
  latestVersion: string;
  minRequiredVersion?: string;
  downloadUrl: string;
  hasUpdate: boolean;
  releaseDate: string;
  highlights: Record<Language, string[]>;
  importantNotice: Record<Language, string>;
  isMandatory?: boolean;
  channel?: string;
  targetPlatform?: TargetPlatform;
}

export { OFFICIAL_UPDATE_DOWNLOAD_URL, sanitizeHttpsDownloadUrl };

export const CURRENT_APP_VERSION = APP_BASE_VERSION;
export const LATEST_APP_VERSION = APP_BASE_VERSION;

export const UPDATE_DISMISSED_RECORD_KEY = 'omnichurch_update_dismissed_record_v2';
export const UPDATE_PROMPTED_SESSION_KEY = 'omnichurch_update_prompted_session_v1';
export const UPDATE_MANDATORY_DISMISSED_SESSION_KEY = 'omnichurch_update_mandatory_dismissed_session_v1';
export const SESSION_BACKUP_STORAGE_KEY = 'omnichurch_session_preservation_backup_v1';

// Cooldown between non-mandatory update prompts: 3 days
export const DISMISSAL_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;

export interface SessionBackupData {
  activeChurchId: string;
  userRole: string;
  activeMemberId: string;
  language: Language;
  timestamp: number;
}

export interface UpdateDismissalRecord {
  version: string;
  dismissedAt: number;
}

export interface UpdatePromptDecision {
  shouldPrompt: boolean;
  reason:
    | 'no_update'
    | 'already_latest'
    | 'platform_mismatch'
    | 'dismissed_in_cooldown'
    | 'already_prompted_this_session'
    | 'mandatory'
    | 'prompt_allowed';
  info: AppVersionInfo;
}

/**
 * Detects the active runtime platform using existing Capacitor / Electron signals.
 */
export function detectCurrentPlatform(): AppPlatform {
  try {
    if (typeof Capacitor?.isNativePlatform === 'function' && Capacitor.isNativePlatform()) {
      return 'android';
    }
  } catch {
    // Fallback to user-agent detection in non-browser runtimes
  }

  if (typeof window !== 'undefined') {
    const win = window as any;
    if (win.Capacitor?.isNativePlatform?.()) {
      return 'android';
    }
    if (win.process?.versions?.electron) {
      return 'desktop';
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string') {
    if (/electron\//i.test(navigator.userAgent)) {
      return 'desktop';
    }
  }

  return 'web';
}

/**
 * Checks whether an update targeting `targetPlatform` applies to `currentPlatform`.
 */
export function doesUpdateTargetCurrentPlatform(
  targetPlatform?: TargetPlatform,
  currentPlatform?: AppPlatform
): boolean {
  if (!targetPlatform || targetPlatform === 'all') return true;
  const active = currentPlatform ?? detectCurrentPlatform();
  return targetPlatform === active;
}

/**
 * Global update event bus so update changes propagate in real time.
 */
type UpdateListener = (info: AppVersionInfo) => void;
const updateListeners: Set<UpdateListener> = new Set();

export function subscribeToAppUpdates(listener: UpdateListener): () => void {
  updateListeners.add(listener);
  return () => {
    updateListeners.delete(listener);
  };
}

function notifyUpdateListeners(info: AppVersionInfo): void {
  updateListeners.forEach((listener) => {
    try {
      listener(info);
    } catch (e) {
      console.error('Error in app update listener', e);
    }
  });
}

export function notifyAppUpdateChanged(): void {
  const info = getAppVersionInfo();
  notifyUpdateListeners(info);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('omnichurch_app_update_changed', {
        detail: info,
      })
    );
  }
}

/**
 * Returns complete release details strictly compared against the build version (`package.json`).
 * Filters by `targetPlatform` and validates `downloadUrl` as HTTPS.
 */
export function getAppVersionInfo(overridePlatform?: AppPlatform): AppVersionInfo {
  let rawDevConfig = DEFAULT_DEVELOPER_APP_UPDATE_CONFIG;
  try {
    const devSettings = getDeveloperSettings();
    if (devSettings && devSettings.appUpdate) {
      rawDevConfig = devSettings.appUpdate;
    }
  } catch {
    // Fallback to default config
  }

  const devConfig = sanitizeAppUpdateConfig(rawDevConfig);
  const currentVersion = APP_BASE_VERSION;
  const latestVersion = devConfig.latestVersion;
  const minRequiredVersion = devConfig.minRequiredVersion || APP_BASE_VERSION;
  const targetPlatform: TargetPlatform = devConfig.targetPlatform || 'all';
  const matchesPlatform = doesUpdateTargetCurrentPlatform(targetPlatform, overridePlatform);

  const isEnabled = devConfig.enabled !== false;
  const hasUpdate = isEnabled && matchesPlatform && isVersionNewer(latestVersion, currentVersion);
  const isMandatory =
    hasUpdate &&
    (Boolean(devConfig.isMandatory) || isVersionNewer(minRequiredVersion, currentVersion));

  return {
    currentVersion,
    latestVersion,
    minRequiredVersion,
    downloadUrl: sanitizeHttpsDownloadUrl(devConfig.downloadUrl),
    hasUpdate,
    releaseDate: devConfig.releaseDate || DEFAULT_DEVELOPER_APP_UPDATE_CONFIG.releaseDate,
    highlights: devConfig.highlights || DEFAULT_DEVELOPER_APP_UPDATE_CONFIG.highlights,
    importantNotice:
      devConfig.importantNotice || DEFAULT_DEVELOPER_APP_UPDATE_CONFIG.importantNotice,
    isMandatory,
    channel: devConfig.channel || 'stable',
    targetPlatform,
  };
}

interface ParsedSemver {
  major: number;
  minor: number;
  patch: number;
  prerelease: string[];
}

function parseSemver(raw: string): ParsedSemver | null {
  const cleaned = raw.trim().replace(/^[vV]/, '').split('+')[0];
  if (!cleaned) return null;
  const dashIdx = cleaned.indexOf('-');
  const corePart = dashIdx === -1 ? cleaned : cleaned.slice(0, dashIdx);
  const prePart = dashIdx === -1 ? '' : cleaned.slice(dashIdx + 1);

  const coreSegments = corePart.split('.');
  if (coreSegments.length === 0 || coreSegments.length > 3) return null;

  const nums = [0, 0, 0];
  for (let i = 0; i < coreSegments.length; i += 1) {
    if (!/^\d+$/.test(coreSegments[i])) return null;
    nums[i] = parseInt(coreSegments[i], 10);
  }

  const prerelease = prePart
    ? prePart
        .split('.')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return {
    major: nums[0],
    minor: nums[1],
    patch: nums[2],
    prerelease,
  };
}

/**
 * SemVer 2.0 comparison including prerelease identifiers (e.g. 1.2.0 > 1.2.0-rc.1 > 1.2.0-beta.2).
 * Returns true strictly when `latest` > `current`.
 */
export function isVersionNewer(latest: string, current: string): boolean {
  if (!latest || !current) return false;
  const l = parseSemver(latest);
  const c = parseSemver(current);
  if (!l || !c) return false;

  if (l.major !== c.major) return l.major > c.major;
  if (l.minor !== c.minor) return l.minor > c.minor;
  if (l.patch !== c.patch) return l.patch > c.patch;

  // Same core version: stable release (no prerelease) is newer than any prerelease
  if (l.prerelease.length === 0 && c.prerelease.length > 0) return true;
  if (l.prerelease.length > 0 && c.prerelease.length === 0) return false;
  if (l.prerelease.length === 0 && c.prerelease.length === 0) return false;

  const maxLen = Math.max(l.prerelease.length, c.prerelease.length);
  for (let i = 0; i < maxLen; i += 1) {
    const a = l.prerelease[i];
    const b = c.prerelease[i];
    if (a === undefined) return false;
    if (b === undefined) return true;
    if (a === b) continue;

    const aNum = /^\d+$/.test(a);
    const bNum = /^\d+$/.test(b);
    if (aNum && bNum) {
      return parseInt(a, 10) > parseInt(b, 10);
    }
    if (aNum && !bNum) return false;
    if (!aNum && bNum) return true;
    return a.localeCompare(b) > 0;
  }

  return false;
}

/**
 * Evaluates whether the update modal should open automatically.
 * Mandatory updates ignore the 3-day cooldown, but can be dismissed for the current session
 * with a warning while keeping the top warning banner visible.
 */
export function evaluateUpdatePrompt(options?: {
  ignoreCooldown?: boolean;
  overridePlatform?: AppPlatform;
}): UpdatePromptDecision {
  const info = getAppVersionInfo(options?.overridePlatform);

  if (!info.hasUpdate) {
    return { shouldPrompt: false, reason: 'already_latest', info };
  }

  if (options?.ignoreCooldown) {
    return { shouldPrompt: true, reason: 'prompt_allowed', info };
  }

  if (info.isMandatory) {
    try {
      const dismissedMandatoryVer = sessionStorage.getItem(UPDATE_MANDATORY_DISMISSED_SESSION_KEY);
      if (dismissedMandatoryVer === info.latestVersion) {
        return { shouldPrompt: false, reason: 'already_prompted_this_session', info };
      }
    } catch {
      // ignore storage access issues
    }
    return { shouldPrompt: true, reason: 'mandatory', info };
  }

  try {
    const promptedThisSession = sessionStorage.getItem(UPDATE_PROMPTED_SESSION_KEY);
    if (promptedThisSession === info.latestVersion) {
      return { shouldPrompt: false, reason: 'already_prompted_this_session', info };
    }
  } catch {
    // ignore
  }

  if (isVersionDismissedInCooldown(info.latestVersion)) {
    return { shouldPrompt: false, reason: 'dismissed_in_cooldown', info };
  }

  return { shouldPrompt: true, reason: 'prompt_allowed', info };
}

function isVersionDismissedInCooldown(version: string): boolean {
  try {
    const raw = localStorage.getItem(UPDATE_DISMISSED_RECORD_KEY);
    if (!raw) return false;
    const record: UpdateDismissalRecord = JSON.parse(raw);
    if (record && record.version === version) {
      const elapsed = Date.now() - (Number(record.dismissedAt) || 0);
      return elapsed < DISMISSAL_COOLDOWN_MS;
    }
  } catch {
    // ignore malformed record
  }
  return false;
}

/**
 * Determines if the update modal should open automatically.
 */
export function shouldPromptUpdateModal(options?: {
  ignoreCooldown?: boolean;
  overridePlatform?: AppPlatform;
}): boolean {
  return evaluateUpdatePrompt(options).shouldPrompt;
}

/**
 * Returns true if the top update banner should be hidden.
 * Mandatory updates NEVER hide their compact warning banner.
 */
export function isUpdateBannerDismissed(overridePlatform?: AppPlatform): boolean {
  const info = getAppVersionInfo(overridePlatform);
  if (!info.hasUpdate) return true;
  if (info.isMandatory) return false;
  return isVersionDismissedInCooldown(info.latestVersion);
}

/**
 * Check if the user has dismissed the current non-mandatory update.
 */
export function isUpdateDismissed(): boolean {
  const decision = evaluateUpdatePrompt();
  return (
    decision.reason === 'dismissed_in_cooldown' ||
    decision.reason === 'already_prompted_this_session'
  );
}

/**
 * Record that the modal was prompted during this active browser session.
 */
export function recordUpdatePromptedThisSession(version?: string): void {
  try {
    const ver = version || getAppVersionInfo().latestVersion;
    sessionStorage.setItem(UPDATE_PROMPTED_SESSION_KEY, ver);
  } catch {
    // ignore
  }
}

/**
 * Dismiss the current update alert:
 * - For non-mandatory updates: starts the 3-day cooldown (hides modal and banner).
 * - For mandatory updates: remembers dismissal for the current session only (modal closes,
 *   while the warning banner remains visible).
 */
export function dismissCurrentUpdate(version?: string): void {
  try {
    const info = getAppVersionInfo();
    const versionToDismiss = version || info.latestVersion;

    if (info.isMandatory) {
      sessionStorage.setItem(UPDATE_MANDATORY_DISMISSED_SESSION_KEY, versionToDismiss);
      return;
    }

    const record: UpdateDismissalRecord = {
      version: versionToDismiss,
      dismissedAt: Date.now(),
    };
    localStorage.setItem(UPDATE_DISMISSED_RECORD_KEY, JSON.stringify(record));
    sessionStorage.setItem(UPDATE_PROMPTED_SESSION_KEY, versionToDismiss);
  } catch (err) {
    console.error('Error dismissing update', err);
  }
}

/**
 * Reset dismissed flags so users see the notification again on next check.
 */
export function resetDismissedUpdate(): void {
  try {
    localStorage.removeItem(UPDATE_DISMISSED_RECORD_KEY);
    sessionStorage.removeItem(UPDATE_PROMPTED_SESSION_KEY);
    sessionStorage.removeItem(UPDATE_MANDATORY_DISMISSED_SESSION_KEY);
  } catch (err) {
    console.error('Error resetting update dismissal', err);
  }
}

/**
 * Preserve active user session state before opening an external download URL.
 */
export function preserveSessionBeforeUpdate(): SessionBackupData {
  const sessionData: SessionBackupData = {
    activeChurchId: getSavedActiveChurchId(),
    userRole: getSavedActiveRole(),
    activeMemberId: getSavedActiveMemberId(),
    language: getSavedLanguage(),
    timestamp: Date.now(),
  };

  saveToStorage(SESSION_BACKUP_STORAGE_KEY, sessionData);

  try {
    sessionStorage.setItem(SESSION_BACKUP_STORAGE_KEY, JSON.stringify(sessionData));
  } catch {
    // Ignore if storage is disabled
  }

  return sessionData;
}

/**
 * Restore session keys from backup if missing after an update or reload.
 */
export function verifyAndRestoreSessionIntegrity(): void {
  const backup = loadFromStorage<SessionBackupData | null>(SESSION_BACKUP_STORAGE_KEY, null);
  if (!backup) return;

  const currentChurchId = getSavedActiveChurchId();
  if (!currentChurchId && backup.activeChurchId) {
    localStorage.setItem('app_legiz_active_church_id_v1', backup.activeChurchId);
  }

  const currentRole = getSavedActiveRole();
  if (!currentRole && backup.userRole) {
    localStorage.setItem('app_legiz_active_role_v1', backup.userRole);
  }

  const currentMember = getSavedActiveMemberId();
  if (!currentMember && backup.activeMemberId) {
    localStorage.setItem('app_legiz_active_member_id_v1', backup.activeMemberId);
  }
}

/**
 * Safely trigger update download using the validated HTTPS URL.
 */
export function executeAppUpdateDownload(customUrl?: string): string {
  preserveSessionBeforeUpdate();
  const safeUrl = sanitizeHttpsDownloadUrl(customUrl ?? getAppVersionInfo().downloadUrl);
  if (typeof window !== 'undefined') {
    openExternalUrlSafely(safeUrl);
  }
  return safeUrl;
}
