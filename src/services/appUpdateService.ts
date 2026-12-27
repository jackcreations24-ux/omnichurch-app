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
import { APP_BASE_VERSION } from '../version';
import {
  OFFICIAL_UPDATE_DOWNLOAD_URL,
  sanitizeHttpsDownloadUrl,
  openExternalUrlSafely,
} from '../utils/safeExternalLink';

export type AppPlatform = 'android' | 'desktop' | 'web';
export type TargetPlatform = 'all' | AppPlatform;
export type GitHubReleaseSyncStatus =
  | 'unconfigured'
  | 'synced'
  | 'up_to_date'
  | 'no_release'
  | 'error';

export interface GitHubReleaseInfo {
  tagName: string;
  version: string;
  releaseDate: string;
  htmlUrl: string;
  notes: string[];
  isDraft: boolean;
  isPrerelease: boolean;
  fetchedAt: number;
  repo: string;
  status: GitHubReleaseSyncStatus;
  errorMessage?: string;
}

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
  syncStatus: GitHubReleaseSyncStatus;
  repo: string | null;
}

export { OFFICIAL_UPDATE_DOWNLOAD_URL, sanitizeHttpsDownloadUrl };

export const CURRENT_APP_VERSION = APP_BASE_VERSION;
export const LATEST_APP_VERSION = APP_BASE_VERSION;

export const GITHUB_RELEASE_CACHE_KEY = 'omnichurch_github_release_cache_v1';
export const GITHUB_RELEASE_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
export const WEB_TOAST_NOTIFIED_SESSION_KEY = 'omnichurch_web_update_toast_session_v1';

export const UPDATE_DISMISSED_RECORD_KEY = 'omnichurch_update_dismissed_record_v2';
export const UPDATE_PROMPTED_SESSION_KEY = 'omnichurch_update_prompted_session_v1';
export const UPDATE_MANDATORY_DISMISSED_SESSION_KEY =
  'omnichurch_update_mandatory_dismissed_session_v1';
export const SESSION_BACKUP_STORAGE_KEY = 'omnichurch_session_preservation_backup_v1';

// Cooldown between non-mandatory update modal prompts on Android/Desktop: 3 days
export const DISMISSAL_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;

const GITHUB_REPO_SLUG_REGEX = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const DEFAULT_RELEASE_NOTES: Record<Language, string[]> = {
  ht: ['Nouvo vèsyon ofisyèl pibliye sou GitHub Releases.'],
  fr: ['Nouvelle version officielle publiée sur GitHub Releases.'],
  en: ['New official release published on GitHub Releases.'],
  es: ['Nueva versión oficial publicada en GitHub Releases.'],
};
const DEFAULT_RELEASE_NOTICE: Record<Language, string> = {
  ht: 'Sesyon w, legliz ou ak tout done w yo ap rete an sekirite 100%.',
  fr: 'Votre session, votre église et toutes vos données restent 100% préservées.',
  en: 'Your session, active church, and all data remain 100% preserved.',
  es: 'Su sesión, iglesia activa y todos sus datos permanecen 100% preservados.',
};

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
 * Validates and normalizes a GitHub repository slug (`owner/repo`).
 * Also accepts full `https://github.com/owner/repo` URLs.
 */
export function normalizeGitHubRepoSlug(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  let cleaned = raw.trim();
  if (!cleaned) return null;

  if (/^https?:\/\/github\.com\//i.test(cleaned)) {
    try {
      const parsed = new URL(cleaned);
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length < 2) return null;
      cleaned = `${parts[0]}/${parts[1].replace(/\.git$/i, '')}`;
    } catch {
      return null;
    }
  } else {
    cleaned = cleaned.replace(/^\/+|\/+$/g, '').replace(/\.git$/i, '');
  }

  return GITHUB_REPO_SLUG_REGEX.test(cleaned) ? cleaned : null;
}

/**
 * Reads the configured GitHub repository slug from `VITE_GITHUB_REPO`.
 * Returns `null` when unconfigured (no fake repo fallback).
 */
export function getConfiguredGitHubRepo(): string | null {
  try {
    const envVal = (import.meta as any)?.env?.VITE_GITHUB_REPO;
    return normalizeGitHubRepoSlug(typeof envVal === 'string' ? envVal : null);
  } catch {
    return null;
  }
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
 * Extracts concise plain-text bullet lines from a GitHub Release markdown body.
 * Strips HTML tags and markdown syntax safely without rendering raw HTML.
 */
function extractReleaseNotesLines(rawBody: unknown): string[] {
  if (typeof rawBody !== 'string' || !rawBody.trim()) return [];
  return rawBody
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/<[^>]*>/g, '')
        .replace(/^[\s#>*\-•]+/, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[`*_~]+/g, '')
        .trim()
    )
    .filter((line) => line.length >= 3)
    .slice(0, 6)
    .map((line) => (line.length > 220 ? `${line.slice(0, 217)}...` : line));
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
 * Parses a GitHub Releases API `/releases/latest` JSON payload into a validated record.
 * Strictly ignores drafts, prereleases, and non-SemVer tags.
 */
export function parseGitHubReleasePayload(
  payload: any,
  repo: string,
  fetchedAt: number = Date.now()
): GitHubReleaseInfo | null {
  if (!payload || typeof payload !== 'object') return null;
  if (payload.draft === true || payload.prerelease === true) return null;

  const tagName = typeof payload.tag_name === 'string' ? payload.tag_name.trim() : '';
  const parsed = parseSemver(tagName);
  if (!tagName || !parsed) return null;

  const version = tagName.replace(/^[vV]/, '').split('+')[0];
  const fallbackReleaseUrl = `https://github.com/${repo}/releases/latest`;
  const rawHtmlUrl = typeof payload.html_url === 'string' ? payload.html_url : fallbackReleaseUrl;
  const htmlUrl = sanitizeHttpsDownloadUrl(rawHtmlUrl);
  const safeUrl =
    htmlUrl === OFFICIAL_UPDATE_DOWNLOAD_URL && !rawHtmlUrl.includes('omnichurch.download')
      ? fallbackReleaseUrl
      : htmlUrl;

  const rawDate =
    typeof payload.published_at === 'string' && payload.published_at.trim()
      ? payload.published_at.trim().split('T')[0]
      : '';

  return {
    tagName,
    version,
    releaseDate: rawDate,
    htmlUrl: safeUrl,
    notes: extractReleaseNotesLines(payload.body),
    isDraft: false,
    isPrerelease: false,
    fetchedAt,
    repo,
    status: isVersionNewer(version, APP_BASE_VERSION) ? 'synced' : 'up_to_date',
  };
}

/**
 * Reads cached GitHub Release info for the given repo slug.
 */
export function getCachedGitHubRelease(
  repo?: string | null,
  allowStale = false,
  now = Date.now()
): GitHubReleaseInfo | null {
  const targetRepo = repo === undefined ? getConfiguredGitHubRepo() : normalizeGitHubRepoSlug(repo);
  if (!targetRepo) return null;

  try {
    const raw = localStorage.getItem(GITHUB_RELEASE_CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as GitHubReleaseInfo;
    if (!cached || cached.repo !== targetRepo) return null;
    if (!allowStale && now - (Number(cached.fetchedAt) || 0) > GITHUB_RELEASE_CACHE_TTL_MS) {
      return null;
    }
    if (cached.status === 'synced' || cached.status === 'up_to_date') {
      return {
        ...cached,
        status: isVersionNewer(cached.version, APP_BASE_VERSION) ? 'synced' : 'up_to_date',
      };
    }
    return cached;
  } catch {
    return null;
  }
}

function saveCachedGitHubRelease(info: GitHubReleaseInfo): void {
  try {
    localStorage.setItem(GITHUB_RELEASE_CACHE_KEY, JSON.stringify(info));
  } catch {
    // ignore storage quota errors
  }
}

export function clearGitHubReleaseCache(): void {
  try {
    localStorage.removeItem(GITHUB_RELEASE_CACHE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Returns the synchronous snapshot of the latest GitHub Release sync state.
 */
export function getGitHubReleaseSyncState(overrideRepo?: string | null): GitHubReleaseInfo {
  const repo =
    overrideRepo === undefined ? getConfiguredGitHubRepo() : normalizeGitHubRepoSlug(overrideRepo);

  if (!repo) {
    return {
      tagName: '',
      version: APP_BASE_VERSION,
      releaseDate: '',
      htmlUrl: OFFICIAL_UPDATE_DOWNLOAD_URL,
      notes: [],
      isDraft: false,
      isPrerelease: false,
      fetchedAt: 0,
      repo: '',
      status: 'unconfigured',
    };
  }

  const cached = getCachedGitHubRelease(repo, true);
  if (cached) return cached;

  return {
    tagName: '',
    version: APP_BASE_VERSION,
    releaseDate: '',
    htmlUrl: `https://github.com/${repo}/releases/latest`,
    notes: [],
    isDraft: false,
    isPrerelease: false,
    fetchedAt: 0,
    repo,
    status: 'up_to_date',
  };
}

let inflightSyncPromise: Promise<GitHubReleaseInfo> | null = null;

/**
 * Automatically checks the configured GitHub repository's latest published release.
 * Respects a 30-minute local cache and deduplicates concurrent requests.
 * Never invents or announces a version when the repo is unconfigured, empty, or unreachable.
 */
export async function syncLatestGitHubRelease(options?: {
  force?: boolean;
  repo?: string | null;
  fetchImpl?: typeof fetch;
  now?: number;
}): Promise<GitHubReleaseInfo> {
  const now = options?.now ?? Date.now();
  const repo =
    options?.repo === undefined ? getConfiguredGitHubRepo() : normalizeGitHubRepoSlug(options.repo);

  if (!repo) {
    const unconfigured: GitHubReleaseInfo = {
      tagName: '',
      version: APP_BASE_VERSION,
      releaseDate: '',
      htmlUrl: OFFICIAL_UPDATE_DOWNLOAD_URL,
      notes: [],
      isDraft: false,
      isPrerelease: false,
      fetchedAt: now,
      repo: '',
      status: 'unconfigured',
    };
    notifyAppUpdateChanged();
    return unconfigured;
  }

  if (!options?.force) {
    const freshCache = getCachedGitHubRelease(repo, false, now);
    if (freshCache) {
      return freshCache;
    }
  }

  if (inflightSyncPromise && !options?.force && !options?.fetchImpl) {
    return inflightSyncPromise;
  }

  const fetchFn = options?.fetchImpl ?? (typeof fetch === 'function' ? fetch : null);
  if (!fetchFn) {
    return getGitHubReleaseSyncState(repo);
  }

  const runFetch = async (): Promise<GitHubReleaseInfo> => {
    const apiUrl = `https://api.github.com/repos/${repo}/releases/latest`;
    try {
      const response = await fetchFn(apiUrl, {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      });

      if (response.status === 404) {
        const noRelease: GitHubReleaseInfo = {
          tagName: '',
          version: APP_BASE_VERSION,
          releaseDate: '',
          htmlUrl: `https://github.com/${repo}/releases`,
          notes: [],
          isDraft: false,
          isPrerelease: false,
          fetchedAt: now,
          repo,
          status: 'no_release',
        };
        saveCachedGitHubRelease(noRelease);
        notifyAppUpdateChanged();
        return noRelease;
      }

      if (!response.ok) {
        const errInfo: GitHubReleaseInfo = {
          tagName: '',
          version: APP_BASE_VERSION,
          releaseDate: '',
          htmlUrl: `https://github.com/${repo}/releases`,
          notes: [],
          isDraft: false,
          isPrerelease: false,
          fetchedAt: now,
          repo,
          status: 'error',
          errorMessage: `GitHub API HTTP ${response.status}`,
        };
        saveCachedGitHubRelease(errInfo);
        notifyAppUpdateChanged();
        return errInfo;
      }

      const payload = await response.json();
      const parsed = parseGitHubReleasePayload(payload, repo, now);
      if (!parsed) {
        const noOfficial: GitHubReleaseInfo = {
          tagName: '',
          version: APP_BASE_VERSION,
          releaseDate: '',
          htmlUrl: `https://github.com/${repo}/releases`,
          notes: [],
          isDraft: false,
          isPrerelease: false,
          fetchedAt: now,
          repo,
          status: 'no_release',
        };
        saveCachedGitHubRelease(noOfficial);
        notifyAppUpdateChanged();
        return noOfficial;
      }

      saveCachedGitHubRelease(parsed);
      notifyAppUpdateChanged();
      return parsed;
    } catch (err: any) {
      const errInfo: GitHubReleaseInfo = {
        tagName: '',
        version: APP_BASE_VERSION,
        releaseDate: '',
        htmlUrl: `https://github.com/${repo}/releases`,
        notes: [],
        isDraft: false,
        isPrerelease: false,
        fetchedAt: now,
        repo,
        status: 'error',
        errorMessage: err?.message || 'Network error',
      };
      notifyAppUpdateChanged();
      return errInfo;
    } finally {
      if (!options?.fetchImpl) {
        inflightSyncPromise = null;
      }
    }
  };

  if (!options?.fetchImpl) {
    inflightSyncPromise = runFetch();
    return inflightSyncPromise;
  }

  return runFetch();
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
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(
      new CustomEvent('omnichurch_app_update_changed', {
        detail: info,
      })
    );
  }
}

/**
 * Returns release details strictly derived from the synced GitHub Release vs `package.json`.
 * Never announces a version from manual Firestore entries.
 */
export function getAppVersionInfo(
  overridePlatform?: AppPlatform,
  overrideRepo?: string | null
): AppVersionInfo {
  const syncState = getGitHubReleaseSyncState(overrideRepo);
  const currentVersion = APP_BASE_VERSION;
  const hasSyncedRelease =
    (syncState.status === 'synced' || syncState.status === 'up_to_date') &&
    Boolean(syncState.tagName) &&
    !syncState.isDraft &&
    !syncState.isPrerelease;

  const latestVersion = hasSyncedRelease ? syncState.version : currentVersion;
  const hasUpdate = hasSyncedRelease && isVersionNewer(latestVersion, currentVersion);
  const notes = hasSyncedRelease && syncState.notes.length > 0 ? syncState.notes : null;

  const highlights: Record<Language, string[]> = notes
    ? { ht: notes, fr: notes, en: notes, es: notes }
    : DEFAULT_RELEASE_NOTES;

  return {
    currentVersion,
    latestVersion,
    minRequiredVersion: currentVersion,
    downloadUrl: sanitizeHttpsDownloadUrl(syncState.htmlUrl),
    hasUpdate,
    releaseDate: syncState.releaseDate,
    highlights,
    importantNotice: DEFAULT_RELEASE_NOTICE,
    isMandatory: false,
    channel: 'stable',
    targetPlatform: 'all',
    syncStatus: syncState.status,
    repo: syncState.repo || null,
  };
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
 * Evaluates whether the full update modal should open automatically.
 * Web NEVER auto-opens the modal (it uses a lightweight auto-dismissing toast instead).
 * Android & Desktop open the modal when a newer GitHub Release exists and isn't in cooldown.
 */
export function evaluateUpdatePrompt(options?: {
  ignoreCooldown?: boolean;
  overridePlatform?: AppPlatform;
  overrideRepo?: string | null;
}): UpdatePromptDecision {
  const activePlatform = options?.overridePlatform ?? detectCurrentPlatform();
  const info = getAppVersionInfo(activePlatform, options?.overrideRepo);

  if (!info.hasUpdate) {
    return { shouldPrompt: false, reason: 'already_latest', info };
  }

  if (activePlatform === 'web' && !options?.ignoreCooldown) {
    return { shouldPrompt: false, reason: 'platform_mismatch', info };
  }

  if (options?.ignoreCooldown) {
    return { shouldPrompt: true, reason: 'prompt_allowed', info };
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

/**
 * Determines if the update modal should open automatically.
 */
export function shouldPromptUpdateModal(options?: {
  ignoreCooldown?: boolean;
  overridePlatform?: AppPlatform;
  overrideRepo?: string | null;
}): boolean {
  return evaluateUpdatePrompt(options).shouldPrompt;
}

/**
 * Returns true if the top update banner should be hidden.
 * Web NEVER displays the top update banner.
 */
export function isUpdateBannerDismissed(
  overridePlatform?: AppPlatform,
  overrideRepo?: string | null
): boolean {
  const activePlatform = overridePlatform ?? detectCurrentPlatform();
  if (activePlatform === 'web') return true;

  const info = getAppVersionInfo(activePlatform, overrideRepo);
  if (!info.hasUpdate) return true;
  if (info.isMandatory) return false;
  return isVersionDismissedInCooldown(info.latestVersion);
}

/**
 * Returns true when Web should display its lightweight auto-dismissing update toast.
 * Fires once per session per release version.
 */
export function shouldShowWebUpdateToast(
  overridePlatform?: AppPlatform,
  overrideRepo?: string | null
): boolean {
  const activePlatform = overridePlatform ?? detectCurrentPlatform();
  if (activePlatform !== 'web') return false;

  const info = getAppVersionInfo(activePlatform, overrideRepo);
  if (!info.hasUpdate) return false;

  try {
    return sessionStorage.getItem(WEB_TOAST_NOTIFIED_SESSION_KEY) !== info.latestVersion;
  } catch {
    return true;
  }
}

export function markWebUpdateToastShown(version: string): void {
  try {
    sessionStorage.setItem(WEB_TOAST_NOTIFIED_SESSION_KEY, version);
  } catch {
    // ignore
  }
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
 * Dismiss the current update alert (starts the 3-day cooldown for Android/Desktop).
 */
export function dismissCurrentUpdate(version?: string): void {
  try {
    const info = getAppVersionInfo();
    const versionToDismiss = version || info.latestVersion;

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
 * Reset dismissed flags so alerts can be shown again on next check.
 */
export function resetDismissedUpdate(): void {
  try {
    localStorage.removeItem(UPDATE_DISMISSED_RECORD_KEY);
    sessionStorage.removeItem(UPDATE_PROMPTED_SESSION_KEY);
    sessionStorage.removeItem(UPDATE_MANDATORY_DISMISSED_SESSION_KEY);
    sessionStorage.removeItem(WEB_TOAST_NOTIFIED_SESSION_KEY);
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
 * Safely trigger update download using the validated HTTPS release URL.
 */
export function executeAppUpdateDownload(customUrl?: string): string {
  preserveSessionBeforeUpdate();
  const safeUrl = sanitizeHttpsDownloadUrl(customUrl ?? getAppVersionInfo().downloadUrl);
  if (typeof window !== 'undefined') {
    openExternalUrlSafely(safeUrl);
  }
  return safeUrl;
}
