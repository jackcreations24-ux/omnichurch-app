import React, { useState, useEffect } from 'react';
import {
  Church,
  Language,
  DeveloperSettings,
} from '../../types';
import {
  getGitHubReleaseSyncState,
  syncLatestGitHubRelease,
  GitHubReleaseInfo,
  getAppVersionInfo,
  subscribeToAppUpdates,
} from '../../services/appUpdateService';
import { APP_BASE_VERSION } from '../../version';
import { useToast } from '../../context/ToastContext';
import { AppUpdateModal } from '../common/AppUpdateModal';
import { DevShareAppTab } from './DevShareAppTab';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Eye,
  GitBranch,
  Info,
  Calendar,
} from 'lucide-react';

interface DevUpdatesTabProps {
  settings: DeveloperSettings;
  allChurches: Church[];
  onUpdateSettings: (updated: Partial<DeveloperSettings>) => Promise<void>;
  language?: Language;
}

export const DevUpdatesTab: React.FC<DevUpdatesTabProps> = ({
  settings,
  allChurches,
  onUpdateSettings,
  language = 'ht',
}) => {
  const toast = useToast();
  const [syncState, setSyncState] = useState<GitHubReleaseInfo>(() => getGitHubReleaseSyncState());
  const [versionInfo, setVersionInfo] = useState(() => getAppVersionInfo());
  const [isChecking, setIsChecking] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  useEffect(() => {
    const unsub = subscribeToAppUpdates((nextInfo) => {
      setVersionInfo(nextInfo);
      setSyncState(getGitHubReleaseSyncState());
    });
    return unsub;
  }, []);

  const handleCheckNow = async () => {
    setIsChecking(true);
    try {
      const next = await syncLatestGitHubRelease({ force: true });
      setSyncState(next);
      setVersionInfo(getAppVersionInfo());
      if (next.status === 'unconfigured') {
        toast.info(
          'Repo GitHub pa konfigire',
          'Ajoute VITE_GITHUB_REPO="owner/repo" pou aktive verifikasyon otomatik la.'
        );
      } else if (next.status === 'synced') {
        toast.success(
          `Nouvo release detekte (v${next.version})`,
          'Anons otomatik la aktive selon GitHub Releases.'
        );
      } else if (next.status === 'up_to_date') {
        toast.success(
          'Aplikasyon an ajou',
          `Dènye release ofisyèl la (${next.tagName || `v${APP_BASE_VERSION}`}) koresponn ak bati a.`
        );
      } else if (next.status === 'no_release') {
        toast.info('Pa gen release pibliye', 'Okenn release ofisyèl (non-draft) poko jwenn sou GitHub.');
      } else {
        toast.warning('Erè verifikasyon GitHub', next.errorMessage || 'Pa ka kontakte GitHub API kounye a.');
      }
    } finally {
      setIsChecking(false);
    }
  };

  const statusMeta = (() => {
    switch (syncState.status) {
      case 'synced':
        return {
          label: 'NOUVO RELEASE DETEKTE',
          badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        };
      case 'up_to_date':
        return {
          label: 'AJOU / SENKRONIZE',
          badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
        };
      case 'no_release':
        return {
          label: 'PA GEN RELEASE',
          badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
        };
      case 'error':
        return {
          label: 'ERÈ REZO / API',
          badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        };
      case 'unconfigured':
      default:
        return {
          label: 'REPO PA KONFIGIRE',
          badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        };
    }
  })();

  const lastCheckedLabel =
    syncState.fetchedAt > 0
      ? new Date(syncState.fetchedAt).toLocaleString()
      : 'Poko verifye';

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* READ-ONLY GITHUB RELEASE SYNC STATUS */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-[#0D1527] to-slate-900 border border-slate-800 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex items-start gap-4 w-full">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-500 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-amber-400/20 shrink-0 border border-amber-300">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0 flex flex-col">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  Senkronizasyon Otomatik GitHub Releases
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-wider border ${statusMeta.badgeClass}`}
                >
                  {statusMeta.label}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono font-bold border border-slate-700">
                  LEKTI SÈLMAN
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                Mizajou yo anonse otomatikman sèlman lè yon nouvo release ofisyèl pibliye sou GitHub (san aksyon manyèl). Sou Web li parèt kòm yon ti popup ki disparèt poukont li; sou Android ak Desktop li ouvri modal mizajou a.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              id="btn-dev-preview-update-modal"
              onClick={() => setIsPreviewModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-sm"
              title="Gade kijan Android ak Desktop ap wè fenèt mizajou a"
            >
              <Eye className="w-4 h-4 text-amber-400" />
              <span>Previzyalize Modal</span>
            </button>

            <button
              type="button"
              id="btn-dev-check-github-release"
              disabled={isChecking}
              onClick={handleCheckNow}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-amber-400/20 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
              <span>{isChecking ? 'W ap verifye...' : 'Verifye Kounye a'}</span>
            </button>
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Vèsyon Bati (package.json)
            </span>
            <span className="font-mono text-base font-black text-white mt-0.5 block">
              v{APP_BASE_VERSION}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Dènye Release GitHub
            </span>
            <span className="font-mono text-base font-black text-amber-300 mt-0.5 block">
              {syncState.tagName ? syncState.tagName : '—'}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Depo GitHub (VITE_GITHUB_REPO)
            </span>
            <span className="font-mono text-xs font-bold text-slate-200 mt-1 block truncate flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">{syncState.repo || 'Pa konfigire'}</span>
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Deteksyon Mizajou
            </span>
            <div className="flex items-center gap-1.5 mt-1">
              {versionInfo.hasUpdate ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-bold text-emerald-400">
                    Nouvo (v{versionInfo.latestVersion})
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-xs font-bold text-slate-400">Okenn anons aktif</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CONFIGURATION OR RELEASE DETAILS CARD */}
      {syncState.status === 'unconfigured' ? (
        <div className="p-5 rounded-3xl bg-amber-950/20 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-200">
          <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h4 className="font-bold text-amber-300 text-sm">
              Konfigire depo GitHub la pou aktive verifikasyon otomatik la
            </h4>
            <p className="text-amber-200/80 leading-relaxed">
              Ajoute varyab anviwònman{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-950 border border-amber-500/30 font-mono text-amber-300">
                VITE_GITHUB_REPO=&quot;owner/repo&quot;
              </code>{' '}
              nan pwojè a epi rebati aplikasyon an. Jiskaske sa fèt, okenn fo mizajou pap anonse bay itilizatè yo.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h4 className="font-extrabold text-sm sm:text-base text-white">
                Detay Dènye Release Ofisyèl la
              </h4>
              <p className="text-[11px] text-slate-400">
                Dènye verifikasyon: {lastCheckedLabel} • Kach otomatik: 30 minit
              </p>
            </div>
            {syncState.htmlUrl && (
              <a
                href={syncState.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200 underline-offset-2 hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Ouvri sou GitHub</span>
              </a>
            )}
          </div>

          {syncState.status === 'error' && syncState.errorMessage && (
            <div className="p-3 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-200">
              {syncState.errorMessage}
            </div>
          )}

          {syncState.releaseDate && (
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>Dat piblikasyon:</span>
              <span className="font-mono font-bold text-white">{syncState.releaseDate}</span>
            </div>
          )}

          {syncState.notes.length > 0 ? (
            <ul className="space-y-2">
              {syncState.notes.map((note, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300"
                >
                  <span className="w-5 h-5 rounded-lg bg-amber-400/20 text-amber-300 font-mono text-[11px] font-black flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{note}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">
              Okenn nòt release poko jwenn pou dènye piblikasyon sa a.
            </p>
          )}
        </div>
      )}

      {/* SHARE APP & REFERRAL LINK ENGINE SECTION */}
      <div className="pt-4 border-t border-slate-800/80">
        <DevShareAppTab
          settings={settings}
          onUpdateSettings={onUpdateSettings}
          language={language}
          sampleChurchName={allChurches[0]?.name}
        />
      </div>

      {/* LIVE PREVIEW MODAL (Android / Desktop view) */}
      <AppUpdateModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        language={language}
      />
    </div>
  );
};
