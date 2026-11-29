import { normalizeSafeHttpUrl } from './safeExternalLink';
import {
  DeveloperLegalConfig,
  Language,
  LegalDocCustomText,
  LegalFaqCustomItem,
  LegalSupportCustomLocale,
} from '../types';

export type LegalPageType = 'privacy' | 'terms' | null;

export const DEFAULT_LEGAL_SUPPORT_EMAIL = 'charlesjj3186@gmail.com';
export const DEFAULT_LEGAL_SUPPORT_LEAD = 'Jackson Charles';
export const DEFAULT_LEGAL_SUPPORT_PORTAL_URL = 'https://omnichurch.download';

export const DEFAULT_LEGAL_CONFIG: DeveloperLegalConfig = {
  officialPrivacyUrl: '',
  officialTermsUrl: '',
  useExternalLinksOnClick: false,
  showStickyNavBar: true,
  showTableOfContents: true,
  showLanguageSwitcher: true,
  showPrintButton: true,
  showHumanSummary: true,
  showFaqSection: true,
  showSupportSection: true,
  supportEmail: DEFAULT_LEGAL_SUPPORT_EMAIL,
  supportLeadName: DEFAULT_LEGAL_SUPPORT_LEAD,
  supportPortalUrl: DEFAULT_LEGAL_SUPPORT_PORTAL_URL,
  customPrivacy: {},
  customTerms: {},
  customSupport: {},
};

const PRIVACY_ROUTE_SLUGS = new Set([
  'privacy',
  'privacy-policy',
  'policy-privacy',
  'privacy_policy',
  'policy_privacy',
  'politique-de-confidentialite',
  'politica-de-privacidad',
]);

const TERMS_ROUTE_SLUGS = new Set([
  'terms',
  'terms-of-service',
  'terms_of_service',
  'tos',
  'terms-and-conditions',
  'conditions-utilisation',
  'terminos-de-servicio',
]);

/**
 * Parses URL pathname, query parameters, or hash fragments to detect direct legal document links.
 * Supports:
 *  - /privacy-policy | /policy-privacy | /privacy
 *  - /terms-of-service | /terms | /tos
 *  - ?page=privacy | ?legal=privacy | ?privacy | #privacy | #privacy-policy
 *  - ?page=terms   | ?legal=terms   | ?terms   | #terms   | #terms-of-service
 */
export const parseLegalRouteFromUrl = (
  search: string = typeof window !== 'undefined' ? window.location.search : '',
  hash: string = typeof window !== 'undefined' ? window.location.hash : '',
  pathname: string = typeof window !== 'undefined' ? window.location.pathname : ''
): LegalPageType => {
  try {
    // 1. Check clean URL pathname first (e.g. /privacy-policy, /policy-privacy, /terms-of-service)
    const cleanPath = String(pathname || '')
      .trim()
      .toLowerCase()
      .replace(/\/+$/, '')
      .replace(/^\/+/, '');
    if (cleanPath) {
      const lastSegment = cleanPath.split('/').pop() || cleanPath;
      if (PRIVACY_ROUTE_SLUGS.has(cleanPath) || PRIVACY_ROUTE_SLUGS.has(lastSegment)) {
        return 'privacy';
      }
      if (TERMS_ROUTE_SLUGS.has(cleanPath) || TERMS_ROUTE_SLUGS.has(lastSegment)) {
        return 'terms';
      }
    }

    // 2. Check query parameters (?page=privacy-policy, ?legal=privacy, ?privacy, etc.)
    const params = new URLSearchParams(search || '');
    const pageParam = (params.get('page') || params.get('legal') || '').trim().toLowerCase();

    if (
      PRIVACY_ROUTE_SLUGS.has(pageParam) ||
      params.has('privacy') ||
      params.has('privacy-policy') ||
      params.has('policy-privacy')
    ) {
      return 'privacy';
    }
    if (
      TERMS_ROUTE_SLUGS.has(pageParam) ||
      params.has('terms') ||
      params.has('terms-of-service') ||
      params.has('tos')
    ) {
      return 'terms';
    }

    // 3. Check hash fragments (#privacy-policy, #/privacy-policy, #terms-of-service, etc.)
    const normalizedHash = (hash || '').trim().toLowerCase().replace(/^#\/?/, '').replace(/\/+$/, '');
    const hashBase = normalizedHash.split('?')[0];
    if (PRIVACY_ROUTE_SLUGS.has(hashBase)) {
      return 'privacy';
    }
    if (TERMS_ROUTE_SLUGS.has(hashBase)) {
      return 'terms';
    }
  } catch {
    // Ignore malformed URLs safely
  }
  return null;
};

/**
 * Returns the canonical clean pathname for a legal document page:
 *  - 'privacy' -> '/privacy-policy'
 *  - 'terms'   -> '/terms-of-service'
 */
export const getLegalDocumentPath = (page: 'privacy' | 'terms'): string => {
  return page === 'privacy' ? '/privacy-policy' : '/terms-of-service';
};

/**
 * Builds a legal document URL strictly from an explicit official domain origin
 * using clean enterprise pathnames (/privacy-policy and /terms-of-service).
 * Returns "" when no explicit origin is supplied so temporary/dev preview URLs
 * never leak into configuration fields.
 */
export const getLegalDocumentUrl = (
  page: 'privacy' | 'terms',
  origin?: string
): string => {
  const trimmedOrigin = String(origin || '').trim();
  if (!trimmedOrigin) return '';
  const safeOrigin = normalizeSafeHttpUrl(trimmedOrigin);
  if (!safeOrigin) return '';
  const cleanOrigin = safeOrigin.replace(/\/+$/, '');
  return `${cleanOrigin}${getLegalDocumentPath(page)}`;
};

/**
 * Normalizes an administrator-entered official URL for Privacy Policy or Terms of Service.
 * Keeps empty strings as "" and rejects dangerous non-HTTP schemes.
 */
export const normalizeOfficialLegalUrl = (rawUrl?: string | null): string => {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  return normalizeSafeHttpUrl(trimmed) || '';
};

const SUPPORTED_LEGAL_LANGUAGES: Language[] = ['ht', 'fr', 'en', 'es'];

const sanitizeStringArray = (rawArr?: unknown): string[] | undefined => {
  if (!Array.isArray(rawArr)) return undefined;
  const cleaned = rawArr
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : undefined;
};

const sanitizeFaqArray = (rawFaqs?: unknown): LegalFaqCustomItem[] | undefined => {
  if (!Array.isArray(rawFaqs)) return undefined;
  const cleaned: LegalFaqCustomItem[] = [];
  for (const item of rawFaqs) {
    if (!item || typeof item !== 'object') continue;
    const q = typeof (item as LegalFaqCustomItem).question === 'string'
      ? (item as LegalFaqCustomItem).question.trim()
      : '';
    const a = typeof (item as LegalFaqCustomItem).answer === 'string'
      ? (item as LegalFaqCustomItem).answer.trim()
      : '';
    if (q && a) {
      cleaned.push({ question: q, answer: a });
    }
  }
  return cleaned.length > 0 ? cleaned : undefined;
};

const sanitizeCustomTextMap = (
  rawMap?: Partial<Record<Language, LegalDocCustomText>> | null
): Partial<Record<Language, LegalDocCustomText>> => {
  const result: Partial<Record<Language, LegalDocCustomText>> = {};
  if (!rawMap || typeof rawMap !== 'object') return result;

  for (const lang of SUPPORTED_LEGAL_LANGUAGES) {
    const entry = rawMap[lang];
    if (!entry || typeof entry !== 'object') continue;
    const title = typeof entry.title === 'string' ? entry.title.trim() : '';
    const lastUpdatedDate =
      typeof entry.lastUpdatedDate === 'string' ? entry.lastUpdatedDate.trim() : '';
    const content = typeof entry.content === 'string' ? entry.content.trim() : '';
    const humanSummaryHeading =
      typeof entry.humanSummaryHeading === 'string' ? entry.humanSummaryHeading.trim() : '';
    const humanSummarySub =
      typeof entry.humanSummarySub === 'string' ? entry.humanSummarySub.trim() : '';
    const humanPoints = sanitizeStringArray(entry.humanPoints);
    const faqHeading = typeof entry.faqHeading === 'string' ? entry.faqHeading.trim() : '';
    const faqSubtitle = typeof entry.faqSubtitle === 'string' ? entry.faqSubtitle.trim() : '';
    const faqs = sanitizeFaqArray(entry.faqs);

    if (
      title ||
      lastUpdatedDate ||
      content ||
      humanSummaryHeading ||
      humanSummarySub ||
      humanPoints ||
      faqHeading ||
      faqSubtitle ||
      faqs
    ) {
      result[lang] = {
        ...(title ? { title } : {}),
        ...(lastUpdatedDate ? { lastUpdatedDate } : {}),
        ...(content ? { content } : {}),
        ...(humanSummaryHeading ? { humanSummaryHeading } : {}),
        ...(humanSummarySub ? { humanSummarySub } : {}),
        ...(humanPoints ? { humanPoints } : {}),
        ...(faqHeading ? { faqHeading } : {}),
        ...(faqSubtitle ? { faqSubtitle } : {}),
        ...(faqs ? { faqs } : {}),
      };
    }
  }
  return result;
};

const sanitizeCustomSupportMap = (
  rawMap?: Partial<Record<Language, LegalSupportCustomLocale>> | null
): Partial<Record<Language, LegalSupportCustomLocale>> => {
  const result: Partial<Record<Language, LegalSupportCustomLocale>> = {};
  if (!rawMap || typeof rawMap !== 'object') return result;

  for (const lang of SUPPORTED_LEGAL_LANGUAGES) {
    const entry = rawMap[lang];
    if (!entry || typeof entry !== 'object') continue;
    const supportHeading =
      typeof entry.supportHeading === 'string' ? entry.supportHeading.trim() : '';
    const supportSubtitle =
      typeof entry.supportSubtitle === 'string' ? entry.supportSubtitle.trim() : '';
    const supportDirectTitle =
      typeof entry.supportDirectTitle === 'string' ? entry.supportDirectTitle.trim() : '';
    const supportDirectDesc =
      typeof entry.supportDirectDesc === 'string' ? entry.supportDirectDesc.trim() : '';
    const supportDataRightsTitle =
      typeof entry.supportDataRightsTitle === 'string' ? entry.supportDataRightsTitle.trim() : '';
    const supportDataRightsDesc =
      typeof entry.supportDataRightsDesc === 'string' ? entry.supportDataRightsDesc.trim() : '';
    const supportDataRightsSteps = sanitizeStringArray(entry.supportDataRightsSteps);
    const supportResponseTimeTitle =
      typeof entry.supportResponseTimeTitle === 'string'
        ? entry.supportResponseTimeTitle.trim()
        : '';
    const supportResponseTimeDesc =
      typeof entry.supportResponseTimeDesc === 'string'
        ? entry.supportResponseTimeDesc.trim()
        : '';

    if (
      supportHeading ||
      supportSubtitle ||
      supportDirectTitle ||
      supportDirectDesc ||
      supportDataRightsTitle ||
      supportDataRightsDesc ||
      supportDataRightsSteps ||
      supportResponseTimeTitle ||
      supportResponseTimeDesc
    ) {
      result[lang] = {
        ...(supportHeading ? { supportHeading } : {}),
        ...(supportSubtitle ? { supportSubtitle } : {}),
        ...(supportDirectTitle ? { supportDirectTitle } : {}),
        ...(supportDirectDesc ? { supportDirectDesc } : {}),
        ...(supportDataRightsTitle ? { supportDataRightsTitle } : {}),
        ...(supportDataRightsDesc ? { supportDataRightsDesc } : {}),
        ...(supportDataRightsSteps ? { supportDataRightsSteps } : {}),
        ...(supportResponseTimeTitle ? { supportResponseTimeTitle } : {}),
        ...(supportResponseTimeDesc ? { supportResponseTimeDesc } : {}),
      };
    }
  }
  return result;
};

export const sanitizeLegalConfig = (
  raw?: Partial<DeveloperLegalConfig> | null
): DeveloperLegalConfig => {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_LEGAL_CONFIG,
      customPrivacy: {},
      customTerms: {},
      customSupport: {},
    };
  }

  const rawEmail = typeof raw.supportEmail === 'string' ? raw.supportEmail.trim() : '';
  const rawLead = typeof raw.supportLeadName === 'string' ? raw.supportLeadName.trim() : '';
  const rawPortal = typeof raw.supportPortalUrl === 'string' ? raw.supportPortalUrl.trim() : '';
  const safePortal = rawPortal ? normalizeSafeHttpUrl(rawPortal) || DEFAULT_LEGAL_SUPPORT_PORTAL_URL : DEFAULT_LEGAL_SUPPORT_PORTAL_URL;

  return {
    officialPrivacyUrl: normalizeOfficialLegalUrl(raw.officialPrivacyUrl),
    officialTermsUrl: normalizeOfficialLegalUrl(raw.officialTermsUrl),
    useExternalLinksOnClick: Boolean(raw.useExternalLinksOnClick),
    showStickyNavBar: typeof raw.showStickyNavBar === 'boolean' ? raw.showStickyNavBar : true,
    showTableOfContents:
      typeof raw.showTableOfContents === 'boolean' ? raw.showTableOfContents : true,
    showLanguageSwitcher:
      typeof raw.showLanguageSwitcher === 'boolean' ? raw.showLanguageSwitcher : true,
    showPrintButton: typeof raw.showPrintButton === 'boolean' ? raw.showPrintButton : true,
    showHumanSummary: typeof raw.showHumanSummary === 'boolean' ? raw.showHumanSummary : true,
    showFaqSection: typeof raw.showFaqSection === 'boolean' ? raw.showFaqSection : true,
    showSupportSection:
      typeof raw.showSupportSection === 'boolean' ? raw.showSupportSection : true,
    supportEmail: rawEmail || DEFAULT_LEGAL_SUPPORT_EMAIL,
    supportLeadName: rawLead || DEFAULT_LEGAL_SUPPORT_LEAD,
    supportPortalUrl: safePortal,
    customPrivacy: sanitizeCustomTextMap(raw.customPrivacy),
    customTerms: sanitizeCustomTextMap(raw.customTerms),
    customSupport: sanitizeCustomSupportMap(raw.customSupport),
    lastLegalUpdatedAt:
      typeof raw.lastLegalUpdatedAt === 'string' ? raw.lastLegalUpdatedAt : undefined,
  };
};

export type ParsedLegalBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

/**
 * Parses developer-edited plain text into clean, structured plain-HTML legal blocks
 * (headings, paragraphs, bullet lists) without any cards or fancy styling.
 */
export const parsePlainLegalBlocks = (rawContent: string): ParsedLegalBlock[] => {
  const normalized = String(rawContent || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const rawChunks = normalized
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  const blocks: ParsedLegalBlock[] = [];

  for (const chunk of rawChunks) {
    const lines = chunk
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length === 0) continue;

    // Group consecutive lines inside a chunk into headings / bullets / paragraphs
    let currentList: string[] = [];
    const flushList = () => {
      if (currentList.length > 0) {
        blocks.push({ type: 'list', items: [...currentList] });
        currentList = [];
      }
    };

    let currentParagraphLines: string[] = [];
    const flushParagraph = () => {
      if (currentParagraphLines.length > 0) {
        blocks.push({ type: 'paragraph', text: currentParagraphLines.join(' ') });
        currentParagraphLines = [];
      }
    };

    for (const line of lines) {
      if (line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• ')) {
        flushParagraph();
        currentList.push(line.slice(2).trim());
        continue;
      }

      if (line.startsWith('## ')) {
        flushList();
        flushParagraph();
        blocks.push({ type: 'heading', text: line.slice(3).trim() });
        continue;
      }

      if (/^\d+\.\s+.{2,100}$/.test(line) && !line.endsWith('.')) {
        flushList();
        flushParagraph();
        blocks.push({ type: 'heading', text: line });
        continue;
      }

      flushList();
      currentParagraphLines.push(line);
    }

    flushList();
    flushParagraph();
  }

  return blocks;
};
