import React, { useState, useEffect, useMemo } from 'react';
import { Language } from '../../types';
import { getDeveloperSettings } from '../../utils/developerStorage';
import { parsePlainLegalBlocks } from '../../utils/legalRoutes';
import { resolveLegalTrustCenterView } from './legalDefaults';
import { ChevronDown, Search, X, Mail, Copy, Check, Printer } from 'lucide-react';

export interface TermsOfServiceProps {
  language?: Language;
  onLanguageChange?: (lang: Language) => void;
  onBack?: () => void;
  onNavigatePrivacy?: () => void;
}

export const TermsOfService: React.FC<TermsOfServiceProps> = ({
  language = 'ht',
  onLanguageChange,
  onNavigatePrivacy,
}) => {
  const [activeLang, setActiveLang] = useState<Language>(language);
  const [legalConfig, setLegalConfig] = useState(() => getDeveloperSettings().legalConfig);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeAnchor, setActiveAnchor] = useState<string>('summary');
  const [openFaqIndices, setOpenFaqIndices] = useState<Record<number, boolean>>({ 0: true, 1: true });
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  useEffect(() => {
    setActiveLang(language);
  }, [language]);

  useEffect(() => {
    const refresh = () => {
      setLegalConfig(getDeveloperSettings().legalConfig);
    };
    window.addEventListener('omnichurch_dev_settings_updated', refresh);
    return () => {
      window.removeEventListener('omnichurch_dev_settings_updated', refresh);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      document.documentElement.style.backgroundColor = '#ffffff';
      document.documentElement.style.color = '#000000';
      document.body.style.backgroundColor = '#ffffff';
      document.body.style.color = '#000000';
      window.history.pushState({ standaloneLegal: 'terms' }, document.title, window.location.href);
    } catch {
      // ignore
    }
    const handlePopState = () => {
      try {
        window.close();
      } catch {
        // ignore
      }
      try {
        window.history.pushState({ standaloneLegal: 'terms' }, document.title, '/terms-of-service');
      } catch {
        // ignore
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const view = useMemo(
    () => resolveLegalTrustCenterView('terms', activeLang, legalConfig),
    [activeLang, legalConfig]
  );

  const handleLangSwitch = (nextLang: Language) => {
    setActiveLang(nextLang);
    if (onLanguageChange) {
      onLanguageChange(nextLang);
    }
  };

  const handleSwitchToPrivacy = () => {
    if (onNavigatePrivacy) {
      onNavigatePrivacy();
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.href = '/privacy-policy';
    }
  };

  const scrollToSection = (elementId: string, anchorKey: string) => {
    setActiveAnchor(anchorKey);
    if (typeof document === 'undefined') return;
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopySupportEmail = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(view.supportEmail);
      }
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 3000);
    } catch {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 3000);
    }
  };

  const customBlocks = useMemo(
    () => (view.customBodyText ? parsePlainLegalBlocks(view.customBodyText) : []),
    [view.customBodyText]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) {
      return view.sections.map((sec, idx) => ({ sec, originalIdx: idx }));
    }
    return view.sections
      .map((sec, idx) => ({ sec, originalIdx: idx }))
      .filter(({ sec }) => {
        const inTitle = sec.title.toLowerCase().includes(normalizedQuery);
        const inParas = (sec.paragraphs || []).some((p) => p.toLowerCase().includes(normalizedQuery));
        const inBullets = (sec.bullets || []).some((b) => b.toLowerCase().includes(normalizedQuery));
        return inTitle || inParas || inBullets;
      });
  }, [view.sections, normalizedQuery]);

  const filteredFaqs = useMemo(() => {
    if (!normalizedQuery) {
      return view.faqs.map((item, idx) => ({ item, originalIdx: idx }));
    }
    return view.faqs
      .map((item, idx) => ({ item, originalIdx: idx }))
      .filter(
        ({ item }) =>
          item.question.toLowerCase().includes(normalizedQuery) ||
          item.answer.toLowerCase().includes(normalizedQuery)
      );
  }, [view.faqs, normalizedQuery]);

  const allFaqsExpanded =
    filteredFaqs.length > 0 && filteredFaqs.every(({ originalIdx }) => openFaqIndices[originalIdx]);

  const toggleAllFaqs = () => {
    if (allFaqsExpanded) {
      setOpenFaqIndices({});
    } else {
      const next: Record<number, boolean> = {};
      view.faqs.forEach((_, idx) => {
        next[idx] = true;
      });
      setOpenFaqIndices(next);
    }
  };

  const toggleFaqIndex = (idx: number) => {
    setOpenFaqIndices((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <div className="min-h-screen w-full bg-[#ffffff] text-[#000000] font-serif antialiased selection:bg-[#e5e5e5] selection:text-[#000000]">
      {/* 3-Zone Top Bar Contract (Sticky Legal & Trust Center Navigation) */}
      {view.showStickyNavBar && (
        <header className="sticky top-0 z-30 bg-[#ffffff]/95 backdrop-blur-sm border-b border-neutral-200 print:hidden">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
            <a
              href="#legal-top"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('legal-top', 'summary');
              }}
              className="text-lg font-bold tracking-tight text-[#000000] font-sans whitespace-nowrap shrink-0 no-underline"
            >
              OmniChurch Pro
            </a>

            <nav
              aria-label="Legal Center Navigation"
              className="hidden md:flex items-center gap-6 text-sm font-sans font-medium text-neutral-700"
            >
              <button
                type="button"
                id="legal-terms-to-privacy-btn"
                onClick={handleSwitchToPrivacy}
                className="text-neutral-600 hover:text-[#000000] hover:underline underline-offset-4 transition-colors cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap shrink-0"
              >
                {view.navPrivacy}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('legal-top', 'summary')}
                className="text-[#000000] font-bold underline underline-offset-4 cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap shrink-0"
              >
                {view.navTerms}
              </button>
              {view.showFaqSection && (
                <button
                  type="button"
                  onClick={() => scrollToSection('legal-faq-section', 'faq')}
                  className="text-neutral-600 hover:text-[#000000] hover:underline underline-offset-4 transition-colors cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap shrink-0"
                >
                  {view.navFaq}
                </button>
              )}
              {view.showSupportSection && (
                <button
                  type="button"
                  onClick={() => scrollToSection('legal-support-section', 'support')}
                  className="text-neutral-600 hover:text-[#000000] hover:underline underline-offset-4 transition-colors cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap shrink-0"
                >
                  {view.navSupport}
                </button>
              )}
            </nav>

            <div className="flex items-center gap-3 shrink-0 font-sans">
              {view.showPrintButton && (
                <button
                  type="button"
                  onClick={() => typeof window !== 'undefined' && window.print()}
                  className="px-4 py-2 text-xs font-semibold text-[#ffffff] bg-[#000000] rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{view.printLabel}</span>
                </button>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Main Two-Column Enterprise Legal & Trust Center Layout */}
      <div id="legal-top" className="max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        {/* Document Language & Quick Mobile Navigation Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-neutral-200 font-sans text-xs print:hidden">
          <div className="flex flex-wrap items-center gap-3 md:hidden">
            <button
              type="button"
              onClick={handleSwitchToPrivacy}
              className="text-neutral-700 hover:text-[#000000] underline-offset-4 hover:underline bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap"
            >
              {view.navPrivacy}
            </button>
            <span className="text-neutral-300">·</span>
            <button
              type="button"
              onClick={() => scrollToSection('legal-top', 'summary')}
              className="font-bold text-[#000000] underline underline-offset-4 bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap"
            >
              {view.navTerms}
            </button>
            {view.showFaqSection && (
              <>
                <span className="text-neutral-300">·</span>
                <button
                  type="button"
                  onClick={() => scrollToSection('legal-faq-section', 'faq')}
                  className="text-neutral-700 hover:text-[#000000] underline-offset-4 hover:underline bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap"
                >
                  FAQ
                </button>
              </>
            )}
            {view.showSupportSection && (
              <>
                <span className="text-neutral-300">·</span>
                <button
                  type="button"
                  onClick={() => scrollToSection('legal-support-section', 'support')}
                  className="text-neutral-700 hover:text-[#000000] underline-offset-4 hover:underline bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap"
                >
                  {view.navSupport}
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 text-neutral-600">
            <span>{view.lastUpdatedLabel}</span>
            <span className="font-semibold text-[#000000]">{view.lastUpdatedDate}</span>
          </div>

          {/* 4-Language Segmented Control */}
          {view.showLanguageSwitcher && (
            <div
              className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg border border-neutral-200"
              role="group"
              aria-label="Language selection"
            >
              {(['ht', 'fr', 'en', 'es'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleLangSwitch(code)}
                  className={`px-2.5 py-1 text-xs font-semibold uppercase rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeLang === code
                      ? 'bg-[#ffffff] text-[#000000] shadow-xs border border-neutral-300'
                      : 'text-neutral-600 hover:text-[#000000]'
                  }`}
                >
                  {code === 'ht' ? 'HT · Kreyòl' : code === 'fr' ? 'FR · Français' : code === 'en' ? 'EN · English' : 'ES · Español'}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-start gap-10 xl:gap-14">
          {/* LEFT RAIL: Sticky Table of Contents & Live Clause/FAQ Search */}
          {view.showTableOfContents && (
            <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-22 space-y-6 font-sans print:hidden">
              {/* Instant Keyword Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={view.searchPlaceholder}
                  aria-label={view.searchPlaceholder}
                  className="w-full pl-9 pr-8 py-2.5 text-xs bg-[#ffffff] text-[#000000] border border-neutral-300 rounded-lg focus:outline-none focus:border-[#000000] placeholder:text-neutral-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    title={view.clearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-[#000000] cursor-pointer bg-transparent border-0 p-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Table of Contents Navigation */}
              <div className="border border-neutral-200 rounded-xl p-4 bg-[#ffffff] space-y-3">
                <p className="text-xs font-bold text-[#000000] tracking-tight">
                  {view.tocTitle}
                </p>
                <nav aria-label={view.tocTitle} className="flex flex-col space-y-1.5 text-xs">
                  {view.showHumanSummary && (
                    <button
                      type="button"
                      onClick={() => scrollToSection('legal-human-summary', 'summary')}
                      className={`text-left py-1 transition-colors cursor-pointer bg-transparent border-0 p-0 ${
                        activeAnchor === 'summary'
                          ? 'font-bold text-[#000000] underline underline-offset-4'
                          : 'text-neutral-600 hover:text-[#000000]'
                      }`}
                    >
                      00. {view.tocOverview}
                    </button>
                  )}

                  {customBlocks.length === 0 &&
                    view.sections.map((section, idx) => {
                      const secId = `terms-section-${idx + 1}`;
                      return (
                        <button
                          key={section.title}
                          type="button"
                          onClick={() => scrollToSection(secId, secId)}
                          className={`text-left py-1 transition-colors cursor-pointer bg-transparent border-0 p-0 leading-snug ${
                            activeAnchor === secId
                              ? 'font-bold text-[#000000] underline underline-offset-4'
                              : 'text-neutral-600 hover:text-[#000000]'
                          }`}
                        >
                          {section.title}
                        </button>
                      );
                    })}

                  {(view.showFaqSection || view.showSupportSection) && (
                    <div className="pt-2 mt-1 border-t border-neutral-200 flex flex-col space-y-1.5">
                      {view.showFaqSection && (
                        <button
                          type="button"
                          onClick={() => scrollToSection('legal-faq-section', 'faq')}
                          className={`text-left py-1 transition-colors cursor-pointer bg-transparent border-0 p-0 ${
                            activeAnchor === 'faq'
                              ? 'font-bold text-[#000000] underline underline-offset-4'
                              : 'text-neutral-700 hover:text-[#000000]'
                          }`}
                        >
                          {view.tocFaq}
                        </button>
                      )}
                      {view.showSupportSection && (
                        <button
                          type="button"
                          onClick={() => scrollToSection('legal-support-section', 'support')}
                          className={`text-left py-1 transition-colors cursor-pointer bg-transparent border-0 p-0 ${
                            activeAnchor === 'support'
                              ? 'font-bold text-[#000000] underline underline-offset-4'
                              : 'text-neutral-700 hover:text-[#000000]'
                          }`}
                        >
                          {view.tocSupport}
                        </button>
                      )}
                    </div>
                  )}
                </nav>
              </div>
            </aside>
          )}

          {/* RIGHT MAIN COLUMN: Document Title, Human Summary, Clauses, FAQ, and Support Desk */}
          <article className="flex-1 min-w-0 max-w-3xl space-y-10 text-base leading-relaxed text-[#000000]">
            {/* Formal Title & Scope */}
            <div className="space-y-2 pb-6 border-b border-neutral-300">
              <h1 className="text-3xl sm:text-4xl font-bold text-[#000000] tracking-tight">
                {view.title}
              </h1>
              <p className="text-sm text-neutral-800 font-sans">
                {view.effectiveLabel}
              </p>
            </div>

            {/* Plain-Language Human Commitment Box */}
            {view.showHumanSummary && (
              <section
                id="legal-human-summary"
                className="p-6 rounded-xl border border-neutral-300 bg-[#ffffff] space-y-3 scroll-mt-24"
              >
                <h2 className="text-lg sm:text-xl font-bold text-[#000000]">
                  {view.humanSummaryHeading}
                </h2>
                <p className="text-sm sm:text-base text-neutral-900">
                  {view.humanSummarySub}
                </p>
                <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#000000]">
                  {view.humanPoints.map((pt, idx) => (
                    <li key={idx}>{pt}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Formal Clauses */}
            <div className="space-y-8">
              <p className="text-[#000000]">{view.intro}</p>

              {customBlocks.length > 0 ? (
                customBlocks.map((block, idx) => {
                  if (block.type === 'heading') {
                    return (
                      <h2 key={idx} className="text-xl font-bold text-[#000000] pt-3">
                        {block.text}
                      </h2>
                    );
                  }
                  if (block.type === 'list') {
                    return (
                      <ul key={idx} className="list-disc pl-6 space-y-2 text-[#000000]">
                        {block.items.map((item, itemIdx) => (
                          <li key={itemIdx}>{item}</li>
                        ))}
                      </ul>
                    );
                  }
                  return (
                    <p key={idx} className="text-[#000000] whitespace-pre-line">
                      {block.text}
                    </p>
                  );
                })
              ) : filteredSections.length > 0 ? (
                filteredSections.map(({ sec, originalIdx }) => (
                  <section
                    key={sec.title}
                    id={`terms-section-${originalIdx + 1}`}
                    className="space-y-3 scroll-mt-24 pt-2"
                  >
                    <h2 className="text-xl font-bold text-[#000000]">
                      {sec.title}
                    </h2>
                    {sec.paragraphs?.map((para, idx) => (
                      <p key={idx} className="text-[#000000]">
                        {para}
                      </p>
                    ))}
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="list-disc pl-6 space-y-2 text-[#000000]">
                        {sec.bullets.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))
              ) : (
                <p className="text-sm text-neutral-700 font-sans py-4">
                  {view.noSearchResults}
                </p>
              )}
            </div>

            {/* SECTION 9: INTERACTIVE HUMAN-WRITTEN FAQ */}
            {view.showFaqSection && (
              <section
                id="legal-faq-section"
                className="pt-8 border-t border-neutral-300 space-y-5 scroll-mt-24"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-[#000000]">
                      {view.faqHeading}
                    </h2>
                    <p className="text-sm text-neutral-800">
                      {view.faqSubtitle}
                    </p>
                  </div>
                  {filteredFaqs.length > 0 && (
                    <button
                      type="button"
                      onClick={toggleAllFaqs}
                      className="text-xs font-sans font-semibold text-[#000000] underline underline-offset-4 hover:text-neutral-700 cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap shrink-0 self-start sm:self-auto print:hidden"
                    >
                      {allFaqsExpanded ? view.collapseAllLabel : view.expandAllLabel}
                    </button>
                  )}
                </div>

                {filteredFaqs.length > 0 ? (
                  <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
                    {filteredFaqs.map(({ item, originalIdx }) => {
                      const isOpen = Boolean(openFaqIndices[originalIdx]);
                      return (
                        <div key={originalIdx} className="py-4">
                          <button
                            type="button"
                            onClick={() => toggleFaqIndex(originalIdx)}
                            aria-expanded={isOpen}
                            className="w-full flex items-start justify-between gap-4 text-left cursor-pointer bg-transparent border-0 p-0"
                          >
                            <span className="text-base font-bold text-[#000000] leading-snug">
                              {item.question}
                            </span>
                            <ChevronDown
                              className={`w-5 h-5 text-[#000000] shrink-0 mt-0.5 transition-transform duration-150 print:hidden ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <p className="mt-2.5 text-sm sm:text-base text-neutral-900 leading-relaxed">
                              {item.answer}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-neutral-700 font-sans py-2">
                    {view.noSearchResults}
                  </p>
                )}
              </section>
            )}

            {/* SECTION 10: SUPPORT, ASSISTANCE & PERSONAL DATA RIGHTS DESK */}
            {view.showSupportSection && (
              <section
                id="legal-support-section"
                className="pt-8 border-t border-neutral-300 space-y-6 scroll-mt-24"
              >
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-bold text-[#000000]">
                    {view.supportHeading}
                  </h2>
                  <p className="text-sm sm:text-base text-neutral-900">
                    {view.supportSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Direct Human Support Channel */}
                  <div className="p-6 rounded-xl border border-neutral-300 bg-[#ffffff] flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-[#000000]">
                        {view.supportDirectTitle}
                      </h3>
                      <p className="text-sm text-neutral-900 leading-relaxed">
                        {view.supportDirectDesc}
                      </p>
                      <p className="text-xs font-sans font-semibold text-[#000000] pt-1">
                        {view.supportLeadLabel}
                      </p>
                      <p className="text-xs font-mono text-neutral-800">
                        {view.supportEmail}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-2 font-sans print:hidden">
                      <a
                        href={`mailto:${encodeURIComponent(view.supportEmail)}?subject=OmniChurch%20Pro%20-%20Support%20%26%20Terms`}
                        className="px-4 py-2 text-xs font-semibold text-[#ffffff] bg-[#000000] rounded-lg hover:bg-neutral-800 transition-colors no-underline inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{view.supportEmailBtn}</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopySupportEmail}
                        className="px-3.5 py-2 text-xs font-semibold text-[#000000] bg-[#ffffff] border border-neutral-300 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#000000]" />
                            <span>{view.supportCopiedEmailLabel}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{view.supportCopyEmailBtn}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Personal Data Rights Desk */}
                  <div className="p-6 rounded-xl border border-neutral-300 bg-[#ffffff] flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <h3 className="text-lg font-bold text-[#000000]">
                        {view.supportDataRightsTitle}
                      </h3>
                      <p className="text-sm text-neutral-900 leading-relaxed">
                        {view.supportDataRightsDesc}
                      </p>
                      <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm text-[#000000]">
                        {view.supportDataRightsSteps.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="pt-2 font-sans print:hidden">
                      <a
                        href={`mailto:${encodeURIComponent(view.supportEmail)}?subject=OmniChurch%20Pro%20-%20Personal%20Data%20Request%20(Access%20%2F%20Deletion)`}
                        className="px-4 py-2 text-xs font-semibold text-[#000000] bg-[#ffffff] border border-[#000000] rounded-lg hover:bg-neutral-100 transition-colors no-underline inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{view.supportDataRequestBtn}</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Response Window & Official Portal Note */}
                <div className="pt-4 border-t border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-sans text-neutral-800">
                  <div>
                    <span className="font-bold text-[#000000]">{view.supportResponseTimeTitle} : </span>
                    <span>{view.supportResponseTimeDesc}</span>
                  </div>
                  <div className="whitespace-nowrap shrink-0">
                    <span>{view.supportPortalLabel} </span>
                    <a
                      href={view.supportPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#000000] underline underline-offset-2"
                    >
                      {view.supportPortalUrl}
                    </a>
                  </div>
                </div>
              </section>
            )}

            {/* Quiet Legal Footer */}
            <footer className="pt-6 border-t border-neutral-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-sans text-neutral-700">
              <span>{view.footerNote}</span>
              <div className="flex items-center gap-4 print:hidden">
                <button
                  type="button"
                  onClick={handleSwitchToPrivacy}
                  className="text-[#000000] underline underline-offset-2 hover:text-neutral-700 cursor-pointer bg-transparent border-0 p-0"
                >
                  {view.otherDocLinkLabel}
                </button>
              </div>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
