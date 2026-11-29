import React, { useState, useEffect } from 'react';
import {
  DeveloperLegalConfig,
  DeveloperSettings,
  Language,
  LegalFaqCustomItem,
} from '../../types';
import {
  sanitizeLegalConfig,
  normalizeOfficialLegalUrl,
  DEFAULT_LEGAL_CONFIG,
} from '../../utils/legalRoutes';
import {
  PRIVACY_DEFAULT_CONTENT,
  TERMS_DEFAULT_CONTENT,
  LEGAL_TRUST_CENTER_EXTRA,
  formatLegalLocaleToPlainText,
  resolveLegalTrustCenterView,
} from '../legal/legalDefaults';
import { useToast } from '../../context/ToastContext';
import {
  FileText,
  ExternalLink,
  Copy,
  Check,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  HelpCircle,
  Headphones,
  Compass,
  BookOpen,
  Sparkles,
  Mail,
  Globe,
  UserCheck,
} from 'lucide-react';

export interface DevLegalTrustCenterSectionProps {
  settings: DeveloperSettings;
  onUpdateSettings: (updated: Partial<DeveloperSettings>) => Promise<void>;
  language?: Language;
  onOpenPrivacyPolicy?: () => void;
  onOpenTermsOfService?: () => void;
}

type LegalEditorSubTab = 'nav_links' | 'clauses_summary' | 'faq_manager' | 'support_desk';

export const DevLegalTrustCenterSection: React.FC<DevLegalTrustCenterSectionProps> = ({
  settings,
  onUpdateSettings,
  language = 'ht',
  onOpenPrivacyPolicy,
  onOpenTermsOfService,
}) => {
  const toast = useToast();
  const [legalDraft, setLegalDraft] = useState<DeveloperLegalConfig>(() =>
    sanitizeLegalConfig(settings.legalConfig)
  );
  const [subTab, setSubTab] = useState<LegalEditorSubTab>('faq_manager');
  const [editingDocType, setEditingDocType] = useState<'privacy' | 'terms'>('privacy');
  const [editingLang, setEditingLang] = useState<Language>(language || 'ht');
  const [isSavingLegal, setIsSavingLegal] = useState<boolean>(false);
  const [copiedLegalKey, setCopiedLegalKey] = useState<'privacy' | 'terms' | null>(null);

  useEffect(() => {
    setLegalDraft(sanitizeLegalConfig(settings.legalConfig));
  }, [settings.legalConfig]);

  const defaultDocLocale =
    editingDocType === 'privacy'
      ? PRIVACY_DEFAULT_CONTENT[editingLang]
      : TERMS_DEFAULT_CONTENT[editingLang];
  const defaultExtraLocale = LEGAL_TRUST_CENTER_EXTRA[editingLang] || LEGAL_TRUST_CENTER_EXTRA.ht;
  const resolvedLiveView = resolveLegalTrustCenterView(editingDocType, editingLang, legalDraft);

  const currentDocMap =
    editingDocType === 'privacy' ? legalDraft.customPrivacy || {} : legalDraft.customTerms || {};
  const currentLangEntry = currentDocMap[editingLang] || {};
  const currentSupportEntry = (legalDraft.customSupport || {})[editingLang] || {};

  const defaultFaqsForDoc =
    editingDocType === 'privacy' ? defaultExtraLocale.privacyFaqs : defaultExtraLocale.termsFaqs;
  const defaultHumanPointsForDoc =
    editingDocType === 'privacy'
      ? defaultExtraLocale.privacyHumanPoints
      : defaultExtraLocale.termsHumanPoints;
  const defaultFaqSubtitleForDoc =
    editingDocType === 'privacy'
      ? defaultExtraLocale.faqSubtitlePrivacy
      : defaultExtraLocale.faqSubtitleTerms;

  const handleCopyLegalUrl = (page: 'privacy' | 'terms') => {
    const raw = page === 'privacy' ? legalDraft.officialPrivacyUrl : legalDraft.officialTermsUrl;
    const clean = normalizeOfficialLegalUrl(raw);
    if (!clean) {
      toast.warning('Chan Vid', 'Antre lyen ofisyèl ou a dabò avan ou kopye l.');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(clean).catch(() => {});
    }
    setCopiedLegalKey(page);
    toast.success(
      page === 'privacy' ? 'Lyen Konfidansyalite Kopye' : 'Lyen Kondisyon Itilizasyon Kopye',
      clean
    );
    setTimeout(() => setCopiedLegalKey(null), 2200);
  };

  const updateCurrentDocEntry = (patch: Partial<typeof currentLangEntry>) => {
    setLegalDraft((prev) => {
      const targetKey = editingDocType === 'privacy' ? 'customPrivacy' : 'customTerms';
      const existingMap = { ...(prev[targetKey] || {}) };
      const existingEntry = { ...(existingMap[editingLang] || {}), ...patch };
      existingMap[editingLang] = existingEntry;
      return {
        ...prev,
        [targetKey]: existingMap,
      };
    });
  };

  const updateCurrentSupportEntry = (patch: Partial<typeof currentSupportEntry>) => {
    setLegalDraft((prev) => {
      const existingMap = { ...(prev.customSupport || {}) };
      const existingEntry = { ...(existingMap[editingLang] || {}), ...patch };
      existingMap[editingLang] = existingEntry;
      return {
        ...prev,
        customSupport: existingMap,
      };
    });
  };

  // Clauses & Human Summary helpers
  const handleLoadDefaultClausesAndSummary = () => {
    updateCurrentDocEntry({
      title: currentLangEntry.title?.trim() || defaultDocLocale.title,
      lastUpdatedDate:
        currentLangEntry.lastUpdatedDate?.trim() || defaultDocLocale.lastUpdatedDate,
      humanSummaryHeading:
        currentLangEntry.humanSummaryHeading?.trim() || defaultExtraLocale.humanSummaryHeading,
      humanSummarySub:
        currentLangEntry.humanSummarySub?.trim() || defaultExtraLocale.humanSummarySub,
      humanPoints:
        currentLangEntry.humanPoints && currentLangEntry.humanPoints.length > 0
          ? [...currentLangEntry.humanPoints]
          : [...defaultHumanPointsForDoc],
      content: formatLegalLocaleToPlainText(defaultDocLocale),
    });
    toast.info(
      'Tèks & Rezime Imen Chaje',
      'Kounye a ou ka modifye rezime an mo senp lan oswa nenpòt atik epi klike Anrejistre.'
    );
  };

  const handleResetClausesAndSummaryToDefault = () => {
    setLegalDraft((prev) => {
      const targetKey = editingDocType === 'privacy' ? 'customPrivacy' : 'customTerms';
      const existingMap = { ...(prev[targetKey] || {}) };
      const existingEntry = { ...(existingMap[editingLang] || {}) };
      delete existingEntry.title;
      delete existingEntry.lastUpdatedDate;
      delete existingEntry.content;
      delete existingEntry.humanSummaryHeading;
      delete existingEntry.humanSummarySub;
      delete existingEntry.humanPoints;
      if (Object.keys(existingEntry).length === 0) {
        delete existingMap[editingLang];
      } else {
        existingMap[editingLang] = existingEntry;
      }
      return {
        ...prev,
        [targetKey]: existingMap,
      };
    });
    toast.info('Reyinisyalize', 'Atik yo ak rezime imen an retounen sou vèsyon ofisyèl pa defo a.');
  };

  const activeEditableHumanPoints =
    currentLangEntry.humanPoints && currentLangEntry.humanPoints.length > 0
      ? currentLangEntry.humanPoints
      : defaultHumanPointsForDoc;

  const handleUpdateHumanPoint = (idx: number, val: string) => {
    const next = [...activeEditableHumanPoints];
    next[idx] = val;
    updateCurrentDocEntry({ humanPoints: next });
  };

  const handleAddHumanPoint = () => {
    const next = [
      ...activeEditableHumanPoints,
      'Nouvo angajman klè e 100% imen pou legliz la ak manm yo.',
    ];
    updateCurrentDocEntry({ humanPoints: next });
  };

  const handleRemoveHumanPoint = (idx: number) => {
    if (activeEditableHumanPoints.length <= 1) {
      toast.warning('Minimum 1 Pwen', 'Bwat rezime imen an dwe gen omwen yon angajman.');
      return;
    }
    const next = activeEditableHumanPoints.filter((_, i) => i !== idx);
    updateCurrentDocEntry({ humanPoints: next });
  };

  // FAQ Manager helpers
  const activeEditableFaqs: LegalFaqCustomItem[] =
    currentLangEntry.faqs && currentLangEntry.faqs.length > 0
      ? currentLangEntry.faqs
      : defaultFaqsForDoc;

  const isUsingCustomFaqs = Boolean(
    currentLangEntry.faqs && currentLangEntry.faqs.length > 0
  );

  const handleLoadDefaultFaqsForEditing = () => {
    updateCurrentDocEntry({
      faqHeading: currentLangEntry.faqHeading?.trim() || defaultExtraLocale.faqHeading,
      faqSubtitle: currentLangEntry.faqSubtitle?.trim() || defaultFaqSubtitleForDoc,
      faqs: defaultFaqsForDoc.map((item) => ({ ...item })),
    });
    toast.info(
      'FAQ Chaje pou Modifikasyon',
      'Ou ka modifye nenpòt kesyon/repons oswa ajoute nouvo kesyon.'
    );
  };

  const handleAddFaqItem = () => {
    const baseList = activeEditableFaqs.map((item) => ({ ...item }));
    baseList.push({
      question:
        editingLang === 'fr'
          ? 'Nouvelle question fréquente (100% humaine) ?'
          : editingLang === 'en'
          ? 'New frequently asked question (100% human)?'
          : editingLang === 'es'
          ? '¿Nueva pregunta frecuente (100% humana)?'
          : 'Nouvo kesyon itilizatè yo poze souvan ?',
      answer:
        editingLang === 'fr'
          ? 'Réponse claire, directe et humaine expliquant le fonctionnement concret pour l’église et ses membres.'
          : editingLang === 'en'
          ? 'Clear, direct, human-written answer explaining how this works for your church and members.'
          : editingLang === 'es'
          ? 'Respuesta clara, directa y humana explicando el funcionamiento para su iglesia y miembros.'
          : 'Repons klè, dirèk e 100% imen ki eksplike kijan sa fonksyone pou legliz ou ak manm ou yo.',
    });
    updateCurrentDocEntry({ faqs: baseList });
  };

  const handleUpdateFaqItem = (
    idx: number,
    field: 'question' | 'answer',
    value: string
  ) => {
    const baseList = activeEditableFaqs.map((item) => ({ ...item }));
    if (!baseList[idx]) return;
    baseList[idx] = {
      ...baseList[idx],
      [field]: value,
    };
    updateCurrentDocEntry({ faqs: baseList });
  };

  const handleMoveFaqItem = (idx: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= activeEditableFaqs.length) return;
    const baseList = activeEditableFaqs.map((item) => ({ ...item }));
    const temp = baseList[idx];
    baseList[idx] = baseList[targetIdx];
    baseList[targetIdx] = temp;
    updateCurrentDocEntry({ faqs: baseList });
  };

  const handleRemoveFaqItem = (idx: number) => {
    if (activeEditableFaqs.length <= 1) {
      toast.warning('Minimum 1 Kesyon', 'Seksyon FAQ la dwe gen omwen yon kesyon aktif.');
      return;
    }
    const baseList = activeEditableFaqs
      .map((item) => ({ ...item }))
      .filter((_, i) => i !== idx);
    updateCurrentDocEntry({ faqs: baseList });
  };

  const handleResetFaqsToDefault = () => {
    setLegalDraft((prev) => {
      const targetKey = editingDocType === 'privacy' ? 'customPrivacy' : 'customTerms';
      const existingMap = { ...(prev[targetKey] || {}) };
      const existingEntry = { ...(existingMap[editingLang] || {}) };
      delete existingEntry.faqHeading;
      delete existingEntry.faqSubtitle;
      delete existingEntry.faqs;
      if (Object.keys(existingEntry).length === 0) {
        delete existingMap[editingLang];
      } else {
        existingMap[editingLang] = existingEntry;
      }
      return {
        ...prev,
        [targetKey]: existingMap,
      };
    });
    toast.info('FAQ Reyinisyalize', 'Seksyon FAQ la retounen sou 6 kesyon/repons ofisyèl yo.');
  };

  // Support Desk helpers
  const activeSupportSteps =
    currentSupportEntry.supportDataRightsSteps &&
    currentSupportEntry.supportDataRightsSteps.length > 0
      ? currentSupportEntry.supportDataRightsSteps
      : defaultExtraLocale.supportDataRightsSteps;

  const handleLoadDefaultSupportLocale = () => {
    updateCurrentSupportEntry({
      supportHeading: defaultExtraLocale.supportHeading,
      supportSubtitle: defaultExtraLocale.supportSubtitle,
      supportDirectTitle: defaultExtraLocale.supportDirectTitle,
      supportDirectDesc: defaultExtraLocale.supportDirectDesc,
      supportDataRightsTitle: defaultExtraLocale.supportDataRightsTitle,
      supportDataRightsDesc: defaultExtraLocale.supportDataRightsDesc,
      supportDataRightsSteps: [...defaultExtraLocale.supportDataRightsSteps],
      supportResponseTimeTitle: defaultExtraLocale.supportResponseTimeTitle,
      supportResponseTimeDesc: defaultExtraLocale.supportResponseTimeDesc,
    });
    toast.info('Tèks Sipò Chaje', 'Ou ka modifye tout detay Sant Sipò & Dwa sou Done yo.');
  };

  const handleResetSupportLocale = () => {
    setLegalDraft((prev) => {
      const existingMap = { ...(prev.customSupport || {}) };
      delete existingMap[editingLang];
      return {
        ...prev,
        customSupport: existingMap,
      };
    });
    toast.info('Sipò Reyinisyalize', 'Tèks Sant Sipò pou lang sa a retounen sou vèsyon ofisyèl la.');
  };

  const handleUpdateSupportStep = (idx: number, val: string) => {
    const next = [...activeSupportSteps];
    next[idx] = val;
    updateCurrentSupportEntry({ supportDataRightsSteps: next });
  };

  const handleAddSupportStep = () => {
    updateCurrentSupportEntry({
      supportDataRightsSteps: [
        ...activeSupportSteps,
        'Nouvo etap verifikasyon oswa tretman demann done pèsonèl.',
      ],
    });
  };

  const handleRemoveSupportStep = (idx: number) => {
    if (activeSupportSteps.length <= 1) return;
    updateCurrentSupportEntry({
      supportDataRightsSteps: activeSupportSteps.filter((_, i) => i !== idx),
    });
  };

  const handleSaveLegalConfig = async () => {
    const cleanPrivacyUrl = legalDraft.officialPrivacyUrl.trim()
      ? normalizeOfficialLegalUrl(legalDraft.officialPrivacyUrl)
      : '';
    const cleanTermsUrl = legalDraft.officialTermsUrl.trim()
      ? normalizeOfficialLegalUrl(legalDraft.officialTermsUrl)
      : '';

    if (legalDraft.officialPrivacyUrl.trim() && !cleanPrivacyUrl) {
      toast.error(
        'Lyen Envalid',
        'Lyen Politik Konfidansyalite a pa gen yon fòma URL valid (https://...).'
      );
      return;
    }
    if (legalDraft.officialTermsUrl.trim() && !cleanTermsUrl) {
      toast.error(
        'Lyen Envalid',
        'Lyen Kondisyon Itilizasyon an pa gen yon fòma URL valid (https://...).'
      );
      return;
    }

    setIsSavingLegal(true);
    try {
      const sanitized = sanitizeLegalConfig({
        ...legalDraft,
        officialPrivacyUrl: cleanPrivacyUrl,
        officialTermsUrl: cleanTermsUrl,
        lastLegalUpdatedAt: new Date().toISOString(),
      });
      await onUpdateSettings({ legalConfig: sanitized });
      setLegalDraft(sanitized);
      toast.success(
        'Legal & Trust Center Sove ✓',
        'Tout mizajou nan Politik, Kondisyon, FAQ, Sant Sipò ak Sistèm Navigasyon an pibliye an tan reyèl.'
      );
    } catch (err: any) {
      toast.error('Erè Sovgad', err?.message || 'Pa t ka anrejistre paramèt legal yo.');
    } finally {
      setIsSavingLegal(false);
    }
  };

  return (
    <div className="p-6 rounded-3xl bg-[#0B1120] border border-amber-500/30 shadow-xl space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400 shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-sm sm:text-base text-white">
                Sant Kontwòl Legal & Trust Center (Politik, Kondisyon, FAQ, Sipò & Navigasyon)
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                100% IMEN • 4 LANG (HT/FR/EN/ES)
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Jere nouvo sistèm navigasyon gwo platfòm lan, bwat rezime an mo senp lan, kesyon/repons FAQ yo, guichet sipò & dwa sou done pèsonèl yo, ak tèks ofisyèl yo an tan reyèl.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs shrink-0">
          {onOpenPrivacyPolicy && (
            <button
              type="button"
              id="dev-security-open-privacy"
              onClick={onOpenPrivacyPolicy}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 hover:text-amber-200 font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Wè Politik Konfidansyalite</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
          {onOpenTermsOfService && (
            <button
              type="button"
              id="dev-security-open-terms"
              onClick={onOpenTermsOfService}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 hover:text-amber-200 font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Wè Kondisyon Itilizasyon</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live Telemetry Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800">
          <div className="text-[11px] text-slate-400 font-semibold flex items-center justify-between">
            <span>Sistèm Navigasyon</span>
            <Compass className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="font-extrabold text-white text-sm mt-1">
            {legalDraft.showStickyNavBar !== false && legalDraft.showTableOfContents !== false
              ? 'Top Bar + Somè Rechèch Aktif'
              : 'Navigasyon Pèsonalize'}
          </div>
          <div className="text-[10px] text-emerald-400 mt-0.5">
            Fon Blan (#ffffff) • Tèks Nwa (#000000)
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800">
          <div className="text-[11px] text-slate-400 font-semibold flex items-center justify-between">
            <span>FAQ 100% Imen ({editingLang.toUpperCase()})</span>
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="font-extrabold text-white text-sm mt-1">
            {
              resolveLegalTrustCenterView('privacy', editingLang, legalDraft).faqs.length
            }{' '}
            Konfidansyalite •{' '}
            {
              resolveLegalTrustCenterView('terms', editingLang, legalDraft).faqs.length
            }{' '}
            Kondisyon
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {legalDraft.showFaqSection !== false ? 'Seksyon FAQ Vizib ✓' : 'Seksyon FAQ Kache'}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800">
          <div className="text-[11px] text-slate-400 font-semibold flex items-center justify-between">
            <span>Sant Sipò & Dwa Done</span>
            <Headphones className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="font-mono font-bold text-white text-xs mt-1 truncate">
            {legalDraft.supportEmail || 'charlesjj3186@gmail.com'}
          </div>
          <div className="text-[10px] text-sky-300 mt-0.5 truncate">
            Responsab : {legalDraft.supportLeadName || 'Jackson Charles'}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800">
          <div className="text-[11px] text-slate-400 font-semibold flex items-center justify-between">
            <span>Dat Piblikasyon ({editingLang.toUpperCase()})</span>
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="font-extrabold text-white text-sm mt-1 truncate">
            {resolvedLiveView.lastUpdatedDate}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {legalDraft.lastLegalUpdatedAt
              ? `Sove ${new Date(legalDraft.lastLegalUpdatedAt).toLocaleTimeString()}`
              : 'Vèsyon Ofisyèl Aktif'}
          </div>
        </div>
      </div>

      {/* 4 Sub-Tab Switcher + Global Document/Language Selector Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 p-3 rounded-2xl bg-slate-950 border border-slate-800">
        {/* Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab('faq_manager')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              subTab === 'faq_manager'
                ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>1. Jesyon FAQ (100% Imen)</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('support_desk')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              subTab === 'support_desk'
                ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>2. Sant Sipò & Dwa Done</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('clauses_summary')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              subTab === 'clauses_summary'
                ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>3. Rezime Imen & Atik Ofisyèl</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('nav_links')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              subTab === 'nav_links'
                ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>4. Sistèm Navigasyon & Lyen</span>
          </button>
        </div>

        {/* Document Type & 4-Language Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {subTab !== 'support_desk' && subTab !== 'nav_links' && (
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setEditingDocType('privacy')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  editingDocType === 'privacy'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Politik Konfidansyalite
              </button>
              <button
                type="button"
                onClick={() => setEditingDocType('terms')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  editingDocType === 'terms'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Kondisyon Itilizasyon
              </button>
            </div>
          )}

          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            {(['ht', 'fr', 'en', 'es'] as Language[]).map((langCode) => (
              <button
                key={langCode}
                type="button"
                onClick={() => setEditingLang(langCode)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold uppercase cursor-pointer transition-colors ${
                  editingLang === langCode
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {langCode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SUB-TAB 1: FAQ MANAGER (100% HUMAN-WRITTEN FAQ ACCORDION EDITOR)      */}
      {/* ===================================================================== */}
      {subTab === 'faq_manager' && (
        <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-extrabold text-white">
                  Jesyon FAQ —{' '}
                  {editingDocType === 'privacy'
                    ? 'Politik Konfidansyalite'
                    : 'Kondisyon Itilizasyon'}{' '}
                  ({editingLang.toUpperCase()})
                </h4>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    isUsingCustomFaqs
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {isUsingCustomFaqs
                    ? `${activeEditableFaqs.length} FAQ Pèsonalize Aktif`
                    : `${activeEditableFaqs.length} FAQ Ofisyèl 100% Imen Aktif`}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Ajoute, modifye oswa raranje kesyon ak repons itilizatè yo wè nan seksyon #legal-faq-section sou paj la.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAddFaqItem}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajoute Kesyon FAQ</span>
              </button>
              {!isUsingCustomFaqs && (
                <button
                  type="button"
                  onClick={handleLoadDefaultFaqsForEditing}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold cursor-pointer"
                >
                  Chaje pou Modifye
                </button>
              )}
              <button
                type="button"
                onClick={handleResetFaqsToDefault}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>FAQ Pa Defo</span>
              </button>
            </div>
          </div>

          {/* FAQ Section Heading & Subtitle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Tit Seksyon FAQ la ({editingLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={currentLangEntry.faqHeading ?? ''}
                onChange={(e) => updateCurrentDocEntry({ faqHeading: e.target.value })}
                placeholder={defaultExtraLocale.faqHeading}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Sou-tit Eksplikasyon FAQ la ({editingLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={currentLangEntry.faqSubtitle ?? ''}
                onChange={(e) => updateCurrentDocEntry({ faqSubtitle: e.target.value })}
                placeholder={defaultFaqSubtitleForDoc}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Interactive FAQ Cards */}
          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {activeEditableFaqs.map((faqItem, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-950 border border-slate-700 text-amber-300 font-mono text-[11px] font-bold">
                    FAQ #{idx + 1} • {editingDocType === 'privacy' ? 'Konfidansyalite' : 'Kondisyon'} ({editingLang.toUpperCase()})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleMoveFaqItem(idx, 'up')}
                      disabled={idx === 0}
                      title="Monte kesyon an"
                      className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveFaqItem(idx, 'down')}
                      disabled={idx === activeEditableFaqs.length - 1}
                      title="Desann kesyon an"
                      className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveFaqItem(idx)}
                      title="Efase kesyon sa a"
                      className="p-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Kesyon Itilizatè a :
                    </label>
                    <input
                      type="text"
                      value={faqItem.question}
                      onChange={(e) => handleUpdateFaqItem(idx, 'question', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-semibold text-xs focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Repons Klè (100% Imen) :
                    </label>
                    <textarea
                      rows={3}
                      value={faqItem.answer}
                      onChange={(e) => handleUpdateFaqItem(idx, 'answer', e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 text-xs leading-relaxed focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 2: SUPPORT, ASSISTANCE & PERSONAL DATA RIGHTS DESK MANAGER    */}
      {/* ===================================================================== */}
      {subTab === 'support_desk' && (
        <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
            <div>
              <h4 className="text-sm font-extrabold text-white">
                Sant Sipò, Asistans Teknik & Guichet Dwa sou Done Pèsonèl
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Jere kontak dirèk ekip enjenyè a (imèl, responsab, pòtay ofisyèl) ak tèks eksplikasyon dwa sou done yo nan tout 4 lang yo.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadDefaultSupportLocale}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold cursor-pointer"
              >
                Chaje Tèks Sipò ({editingLang.toUpperCase()})
              </button>
              <button
                type="button"
                onClick={handleResetSupportLocale}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Pa Defo</span>
              </button>
            </div>
          </div>

          {/* Global Support Contact Credentials */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>Responsab Platfòm & Konfidansyalite</span>
              </label>
              <input
                type="text"
                value={legalDraft.supportLeadName ?? 'Jackson Charles'}
                onChange={(e) =>
                  setLegalDraft((prev) => ({
                    ...prev,
                    supportLeadName: e.target.value,
                  }))
                }
                placeholder="Jackson Charles"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                <span>Imèl Ofisyèl Sipò & Demann Done</span>
              </label>
              <input
                type="email"
                value={legalDraft.supportEmail ?? 'charlesjj3186@gmail.com'}
                onChange={(e) =>
                  setLegalDraft((prev) => ({
                    ...prev,
                    supportEmail: e.target.value,
                  }))
                }
                placeholder="charlesjj3186@gmail.com"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-sky-400" />
                <span>Sit Ofisyèl & Pòtay Telechajman</span>
              </label>
              <input
                type="url"
                value={legalDraft.supportPortalUrl ?? 'https://omnichurch.download'}
                onChange={(e) =>
                  setLegalDraft((prev) => ({
                    ...prev,
                    supportPortalUrl: e.target.value,
                  }))
                }
                placeholder="https://omnichurch.download"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Localized Support Section Texts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Tit Seksyon Sipò a ({editingLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={currentSupportEntry.supportHeading ?? ''}
                onChange={(e) =>
                  updateCurrentSupportEntry({ supportHeading: e.target.value })
                }
                placeholder={defaultExtraLocale.supportHeading}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Sou-tit Seksyon Sipò a ({editingLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={currentSupportEntry.supportSubtitle ?? ''}
                onChange={(e) =>
                  updateCurrentSupportEntry({ supportSubtitle: e.target.value })
                }
                placeholder={defaultExtraLocale.supportSubtitle}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Direct Support Card Copy */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <div className="font-bold text-amber-300 text-xs">
                Kat 1 : Asistans Dirèk & Sipò Teknik ({editingLang.toUpperCase()})
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Tit Kat Asistans Dirèk :
                </label>
                <input
                  type="text"
                  value={currentSupportEntry.supportDirectTitle ?? ''}
                  onChange={(e) =>
                    updateCurrentSupportEntry({ supportDirectTitle: e.target.value })
                  }
                  placeholder={defaultExtraLocale.supportDirectTitle}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Mesaj Asistans Imen :
                </label>
                <textarea
                  rows={3}
                  value={currentSupportEntry.supportDirectDesc ?? ''}
                  onChange={(e) =>
                    updateCurrentSupportEntry({ supportDirectDesc: e.target.value })
                  }
                  placeholder={defaultExtraLocale.supportDirectDesc}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {/* Personal Data Rights Desk Copy */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <div className="font-bold text-emerald-300 text-xs">
                Kat 2 : Guichet Dwa sou Done Pèsonèl ({editingLang.toUpperCase()})
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Tit Kat Dwa sou Done :
                </label>
                <input
                  type="text"
                  value={currentSupportEntry.supportDataRightsTitle ?? ''}
                  onChange={(e) =>
                    updateCurrentSupportEntry({ supportDataRightsTitle: e.target.value })
                  }
                  placeholder={defaultExtraLocale.supportDataRightsTitle}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Deskripsyon Dwa sou Done :
                </label>
                <textarea
                  rows={3}
                  value={currentSupportEntry.supportDataRightsDesc ?? ''}
                  onChange={(e) =>
                    updateCurrentSupportEntry({ supportDataRightsDesc: e.target.value })
                  }
                  placeholder={defaultExtraLocale.supportDataRightsDesc}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
          </div>

          {/* Data Rights Procedure Steps */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-300">
                Etap pou Soumèt yon Demann Done Pèsonèl ({editingLang.toUpperCase()})
              </label>
              <button
                type="button"
                onClick={handleAddSupportStep}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Ajoute Etap</span>
              </button>
            </div>
            <div className="space-y-2">
              {activeSupportSteps.map((step, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-amber-400 font-mono font-bold text-xs w-5">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={step}
                    onChange={(e) => handleUpdateSupportStep(idx, e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                  {activeSupportSteps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSupportStep(idx)}
                      className="p-1.5 rounded-lg bg-rose-950/50 text-rose-300 hover:bg-rose-900/60 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Response Time Guarantee */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Tit Delè Repons ({editingLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={currentSupportEntry.supportResponseTimeTitle ?? ''}
                onChange={(e) =>
                  updateCurrentSupportEntry({ supportResponseTimeTitle: e.target.value })
                }
                placeholder={defaultExtraLocale.supportResponseTimeTitle}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Angajman Delè Repons Imen ({editingLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={currentSupportEntry.supportResponseTimeDesc ?? ''}
                onChange={(e) =>
                  updateCurrentSupportEntry({ supportResponseTimeDesc: e.target.value })
                }
                placeholder={defaultExtraLocale.supportResponseTimeDesc}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 3: PLAIN-LANGUAGE HUMAN SUMMARY & OFFICIAL CLAUSES EDITOR     */}
      {/* ===================================================================== */}
      {subTab === 'clauses_summary' && (
        <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
            <div>
              <h4 className="text-sm font-extrabold text-white">
                Rezime an Mo Senp (100% Imen) & Atik Ofisyèl —{' '}
                {editingDocType === 'privacy'
                  ? 'Politik Konfidansyalite'
                  : 'Kondisyon Itilizasyon'}{' '}
                ({editingLang.toUpperCase()})
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Modifye tit dokiman an, dat dènye mizajou a, bwat rezime an mo senp lan ak tèks konplè atik yo.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadDefaultClausesAndSummary}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold cursor-pointer"
              >
                Chaje Tèks Aktyèl la pou Modifye
              </button>
              <button
                type="button"
                onClick={handleResetClausesAndSummaryToDefault}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Pa Defo</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Tit Dokiman ({editingLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={currentLangEntry.title ?? ''}
                onChange={(e) => updateCurrentDocEntry({ title: e.target.value })}
                placeholder={defaultDocLocale.title}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Dat Dènye Mizajou ({editingLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={currentLangEntry.lastUpdatedDate ?? ''}
                onChange={(e) => updateCurrentDocEntry({ lastUpdatedDate: e.target.value })}
                placeholder={defaultDocLocale.lastUpdatedDate}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Plain-Language Human Commitment Box Editor */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-300">
                Bwat « Rezime an Mo Senp / 100% Human Commitment » (#legal-human-summary)
              </span>
              <button
                type="button"
                onClick={handleAddHumanPoint}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Ajoute Angajman</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Tit Bwat Rezime Imen an :
                </label>
                <input
                  type="text"
                  value={currentLangEntry.humanSummaryHeading ?? ''}
                  onChange={(e) =>
                    updateCurrentDocEntry({ humanSummaryHeading: e.target.value })
                  }
                  placeholder={defaultExtraLocale.humanSummaryHeading}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Entwodiksyon Rezime Imen an :
                </label>
                <input
                  type="text"
                  value={currentLangEntry.humanSummarySub ?? ''}
                  onChange={(e) =>
                    updateCurrentDocEntry({ humanSummarySub: e.target.value })
                  }
                  placeholder={defaultExtraLocale.humanSummarySub}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-slate-300">
                Pwen Angajman Klè yo :
              </label>
              {activeEditableHumanPoints.map((pt, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold mt-2">•</span>
                  <textarea
                    rows={2}
                    value={pt}
                    onChange={(e) => handleUpdateHumanPoint(idx, e.target.value)}
                    className="flex-1 p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveHumanPoint(idx)}
                    className="p-1.5 mt-1 rounded-lg bg-rose-950/50 text-rose-300 hover:bg-rose-900/60 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Official Clauses Full Textarea */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-300">
              Tèks Atik Ofisyèl yo ({editingDocType === 'privacy' ? 'Konfidansyalite' : 'Kondisyon'} • {editingLang.toUpperCase()})
            </label>
            <textarea
              id="dev-textarea-legal-content"
              rows={10}
              value={currentLangEntry.content ?? ''}
              onChange={(e) => updateCurrentDocEntry({ content: e.target.value })}
              placeholder="Kite l vid pou itilize 8 atik ofisyèl pa defo yo (ki mache ak somè navigasyon sou kote a), oubyen klike 'Chaje Tèks Aktyèl la pou Modifye' pou w pèsonalize atik yo (itilize '## Tit Seksyon' ak '- Pwen lis')."
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs leading-relaxed focus:outline-none focus:border-amber-400 font-sans"
            />
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 4: BIG-PLATFORM NAVIGATION SYSTEM & OFFICIAL DOMAIN URLS      */}
      {/* ===================================================================== */}
      {subTab === 'nav_links' && (
        <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-5">
          <div>
            <h4 className="text-sm font-extrabold text-white">
              Sistèm Navigasyon Legal & Trust Center + Lyen Domèn Ofisyèl
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Aktive oswa dezaktive chak eleman nan sistèm navigasyon modèn nan sou paj Politik ak Kondisyon yo.
            </p>
          </div>

          {/* 7 Navigation & Trust Center Toggles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <label className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="font-bold text-white">
                  1. Ba Navigasyon Fiks Anlè (3-Zone Sticky Top Bar)
                </div>
                <div className="text-[11px] text-slate-400">
                  Chanje rapid ant Politik Konfidansyalite, Kondisyon, FAQ ak Sipò
                </div>
              </div>
              <input
                type="checkbox"
                checked={legalDraft.showStickyNavBar !== false}
                onChange={(e) =>
                  setLegalDraft((prev) => ({
                    ...prev,
                    showStickyNavBar: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-amber-400 rounded cursor-pointer shrink-0"
              />
            </label>

            <label className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="font-bold text-white">
                  2. Somè sou Kote & Rechèch an Tan Reyèl (TOC & Live Search)
                </div>
                <div className="text-[11px] text-slate-400">
                  Plan dokiman sou kote agoch ak filtè rechèch mo kle nan atik ak FAQ
                </div>
              </div>
              <input
                type="checkbox"
                checked={legalDraft.showTableOfContents !== false}
                onChange={(e) =>
                  setLegalDraft((prev) => ({
                    ...prev,
                    showTableOfContents: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-amber-400 rounded cursor-pointer shrink-0"
              />
            </label>

            <label className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="font-bold text-white">
                  3. Selektè 4 Lang (HT · FR · EN · ES)
                </div>
                <div className="text-[11px] text-slate-400">
                  Pèmèt vizitè yo li Politik ak Kondisyon yo nan Kreyòl, Franse, Angle oswa Panyòl
                </div>
              </div>
              <input
                type="checkbox"
                checked={legalDraft.showLanguageSwitcher !== false}
                onChange={(e) =>
                  setLegalDraft((prev) => ({
                    ...prev,
                    showLanguageSwitcher: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-amber-400 rounded cursor-pointer shrink-0"
              />
            </label>

            <label className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="font-bold text-white">
                  4. Bouton Enprime / Sove PDF
                </div>
                <div className="text-[11px] text-slate-400">
                  Bouton anlè adwat pou enprime dokiman legal la sou papye blan
                </div>
              </div>
              <input
                type="checkbox"
                checked={legalDraft.showPrintButton !== false}
                onChange={(e) =>
                  setLegalDraft((prev) => ({
                    ...prev,
                    showPrintButton: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-amber-400 rounded cursor-pointer shrink-0"
              />
            </label>

            <label className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="font-bold text-white">
                  5. Bwat « Rezime an Mo Senp » (100% Human Commitment Box)
                </div>
                <div className="text-[11px] text-slate-400">
                  Rezime klè anlè dokiman an ki eksplike angajman nou anvè legliz yo
                </div>
              </div>
              <input
                type="checkbox"
                checked={legalDraft.showHumanSummary !== false}
                onChange={(e) =>
                  setLegalDraft((prev) => ({
                    ...prev,
                    showHumanSummary: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-amber-400 rounded cursor-pointer shrink-0"
              />
            </label>

            <label className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="font-bold text-white">
                  6. Seksyon Kesyon yo Poze Souvan (Interactive FAQ)
                </div>
                <div className="text-[11px] text-slate-400">
                  Akòdeyon kesyon ak repons 100% imen anba atik ofisyèl yo
                </div>
              </div>
              <input
                type="checkbox"
                checked={legalDraft.showFaqSection !== false}
                onChange={(e) =>
                  setLegalDraft((prev) => ({
                    ...prev,
                    showFaqSection: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-amber-400 rounded cursor-pointer shrink-0"
              />
            </label>

            <label className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 cursor-pointer md:col-span-2">
              <div>
                <div className="font-bold text-white">
                  7. Sant Sipò, Asistans Teknik & Guichet Dwa sou Done Pèsonèl
                </div>
                <div className="text-[11px] text-slate-400">
                  Afiche kat kontak dirèk ekip la ({legalDraft.supportEmail || 'charlesjj3186@gmail.com'}) ak bouton demann done nan 1 klik
                </div>
              </div>
              <input
                type="checkbox"
                checked={legalDraft.showSupportSection !== false}
                onChange={(e) =>
                  setLegalDraft((prev) => ({
                    ...prev,
                    showSupportSection: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-amber-400 rounded cursor-pointer shrink-0"
              />
            </label>
          </div>

          {/* Official Domain URLs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-800">
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <label
                htmlFor="dev-input-official-privacy-url"
                className="block text-[11px] font-bold text-slate-300"
              >
                Lyen Ofisyèl Politik Konfidansyalite (Domèn Ou)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="dev-input-official-privacy-url"
                  type="url"
                  value={legalDraft.officialPrivacyUrl}
                  onChange={(e) =>
                    setLegalDraft((prev) => ({
                      ...prev,
                      officialPrivacyUrl: e.target.value,
                    }))
                  }
                  placeholder=""
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-amber-400"
                />
                {legalDraft.officialPrivacyUrl.trim() && (
                  <button
                    type="button"
                    onClick={() => handleCopyLegalUrl('privacy')}
                    className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copiedLegalKey === 'privacy' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-amber-400" />
                    )}
                  </button>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <label
                htmlFor="dev-input-official-terms-url"
                className="block text-[11px] font-bold text-slate-300"
              >
                Lyen Ofisyèl Kondisyon Itilizasyon (Domèn Ou)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="dev-input-official-terms-url"
                  type="url"
                  value={legalDraft.officialTermsUrl}
                  onChange={(e) =>
                    setLegalDraft((prev) => ({
                      ...prev,
                      officialTermsUrl: e.target.value,
                    }))
                  }
                  placeholder=""
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-amber-400"
                />
                {legalDraft.officialTermsUrl.trim() && (
                  <button
                    type="button"
                    onClick={() => handleCopyLegalUrl('terms')}
                    className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copiedLegalKey === 'terms' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-amber-400" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(legalDraft.useExternalLinksOnClick)}
              onChange={(e) =>
                setLegalDraft((prev) => ({
                  ...prev,
                  useExternalLinksOnClick: e.target.checked,
                }))
              }
              className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
            />
            <span>
              Lè lyen ofisyèl yo ranpli anlè a, louvri yo dirèkteman sou domèn nan lè itilizatè klike (olye paj blan entèn lan)
            </span>
          </label>
        </div>
      )}

      {/* Master Save Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
        <div className="text-[11px] text-slate-400">
          <span>
            Tout chanjman ou anrejistre isit la aplike imedyatman sou{' '}
            <strong className="text-white">/privacy-policy</strong> ak{' '}
            <strong className="text-white">/terms-of-service</strong>.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setLegalDraft({
                ...DEFAULT_LEGAL_CONFIG,
                officialPrivacyUrl: legalDraft.officialPrivacyUrl,
                officialTermsUrl: legalDraft.officialTermsUrl,
                useExternalLinksOnClick: legalDraft.useExternalLinksOnClick,
              });
              toast.info(
                'Tout Tèks Reyinisyalize',
                'Klike Anrejistre pou pibliye vèsyon ofisyèl pa defo a nan tout 4 lang yo.'
              );
            }}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reyinisyalize Tout Tèks Pa Defo</span>
          </button>

          <button
            type="button"
            id="dev-btn-save-legal-config"
            disabled={isSavingLegal}
            onClick={handleSaveLegalConfig}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg shadow-amber-400/20 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>
              {isSavingLegal
                ? 'Ap Anrejistre...'
                : 'Anrejistre & Pibliye Mizajou Legal yo'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DevLegalTrustCenterSection;
