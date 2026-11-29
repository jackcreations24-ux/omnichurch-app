import React, { useState, useEffect } from 'react';
import { Language } from '../../types';
import { getDeveloperSettings } from '../../utils/developerStorage';
import { parsePlainLegalBlocks } from '../../utils/legalRoutes';
import { PRIVACY_DEFAULT_CONTENT } from './legalDefaults';

export interface PrivacyPolicyProps {
  language?: Language;
  onLanguageChange?: (lang: Language) => void;
  onBack?: () => void;
  onNavigateTerms?: () => void;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({
  language = 'ht',
}) => {
  const [legalConfig, setLegalConfig] = useState(() => getDeveloperSettings().legalConfig);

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
      window.history.pushState({ standaloneLegal: 'privacy' }, document.title, window.location.href);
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
        window.history.pushState({ standaloneLegal: 'privacy' }, document.title, '/privacy-policy');
      } catch {
        // ignore
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const content = PRIVACY_DEFAULT_CONTENT[language] || PRIVACY_DEFAULT_CONTENT.ht;
  const customOverride = legalConfig?.customPrivacy?.[language];
  const resolvedTitle = customOverride?.title?.trim() || content.title;
  const resolvedDate = customOverride?.lastUpdatedDate?.trim() || content.lastUpdatedDate;
  const customBodyText = customOverride?.content?.trim() || '';
  const customBlocks = customBodyText ? parsePlainLegalBlocks(customBodyText) : [];

  return (
    <div className="min-h-screen w-full bg-[#ffffff] text-[#000000] font-serif antialiased selection:bg-[#e5e5e5] selection:text-[#000000]">
      <article className="max-w-3xl mx-auto px-6 sm:px-10 py-10 sm:py-14 space-y-6 text-base leading-relaxed text-[#000000]">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#000000]">
            {resolvedTitle}
          </h1>
          <p className="text-sm text-[#000000]">
            {content.lastUpdatedLabel} {resolvedDate}
          </p>
          <p className="text-sm text-[#000000]">
            {content.effectiveLabel}
          </p>
        </div>

        <div className="space-y-6">
          {customBlocks.length > 0 ? (
            customBlocks.map((block, idx) => {
              if (block.type === 'heading') {
                return (
                  <h2 key={idx} className="text-lg sm:text-xl font-bold text-[#000000] pt-2">
                    {block.text}
                  </h2>
                );
              }
              if (block.type === 'list') {
                return (
                  <ul key={idx} className="list-disc pl-6 space-y-1.5 text-[#000000]">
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
          ) : (
            <>
              <p className="text-[#000000]">{content.intro}</p>

              {content.sections.map((section) => (
                <section key={section.title} className="space-y-2.5">
                  <h2 className="text-lg sm:text-xl font-bold text-[#000000] pt-2">
                    {section.title}
                  </h2>
                  {section.paragraphs?.map((para, idx) => (
                    <p key={idx} className="text-[#000000]">
                      {para}
                    </p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="list-disc pl-6 space-y-1.5 text-[#000000]">
                      {section.bullets.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </>
          )}
        </div>
      </article>
    </div>
  );
};

export default PrivacyPolicy;

