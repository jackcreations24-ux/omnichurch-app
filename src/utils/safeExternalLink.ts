/**
 * Safely opens an external HTTP(S) or mailto URL without using window.open(),
 * avoiding popup blockers and iframe restrictions while blocking unsafe schemes (javascript:, data:, vbscript:).
 */
export function isSafeExternalUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed, 'https://omnichurch.download');
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

export function normalizeSafeHttpUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  let candidate = rawUrl.trim();
  if (!candidate) return null;

  const lower = candidate.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    return null;
  }

  if (!lower.startsWith('http://') && !lower.startsWith('https://') && !lower.startsWith('mailto:')) {
    candidate = `https://${candidate.replace(/^\/+/, '')}`;
  }

  return isSafeExternalUrl(candidate) ? candidate : null;
}

export const OFFICIAL_UPDATE_DOWNLOAD_URL = 'https://omnichurch.download';

/**
 * Strictly validates an update download URL, allowing HTTPS URLs only.
 * Falls back to OFFICIAL_UPDATE_DOWNLOAD_URL when empty, invalid, or non-HTTPS.
 */
export function sanitizeHttpsDownloadUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') return OFFICIAL_UPDATE_DOWNLOAD_URL;
  const trimmed = rawUrl.trim();
  if (!trimmed) return OFFICIAL_UPDATE_DOWNLOAD_URL;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || !parsed.hostname) {
      return OFFICIAL_UPDATE_DOWNLOAD_URL;
    }
    return parsed.toString().replace(/\/$/, '') === OFFICIAL_UPDATE_DOWNLOAD_URL
      ? OFFICIAL_UPDATE_DOWNLOAD_URL
      : parsed.toString();
  } catch {
    return OFFICIAL_UPDATE_DOWNLOAD_URL;
  }
}

export function openExternalUrlSafely(rawUrl: string | undefined | null): boolean {
  if (typeof document === 'undefined') return false;
  const safeUrl = normalizeSafeHttpUrl(rawUrl);
  if (!safeUrl) return false;

  const link = document.createElement('a');
  link.href = safeUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
