import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Layers,
  Lightbulb,
  List,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { LuminaLogo } from './LuminaLogo';
import { MANUAL_CHAPTERS_A } from '../data/manualChaptersA';
import { MANUAL_CHAPTERS_B } from '../data/manualChaptersB';
import { ManualChapter, ManualChapterId, ManualPage } from '../data/manualTypes';
import { GROOVE_TEMPLATES } from '../openmpc/grooveTemplates';
import { PRESET_CATEGORY_META, QLINK_CONTROLS } from '../openmpc/presets';
import { ShellTheme, WorkspaceView } from '../types/proteus';
import { getThemeConfig } from '../utils/themeHelper';

interface OperatorManualProps {
  onNavigate: (view: WorkspaceView) => void;
  shellTheme?: ShellTheme;
}

type ReadMode = 'page' | 'chapter' | 'all';

const ALL_CHAPTERS: ManualChapter[] = [...MANUAL_CHAPTERS_A, ...MANUAL_CHAPTERS_B];

export const OperatorManual: React.FC<OperatorManualProps> = ({
  onNavigate,
  shellTheme = 'proteus-yellow',
}) => {
  const [chapterId, setChapterId] = useState<ManualChapterId>('ch0');
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [readMode, setReadMode] = useState<ReadMode>('page');

  const theme = getThemeConfig(shellTheme);

  const totalPagesCount = useMemo(() => {
    return ALL_CHAPTERS.reduce((acc, ch) => acc + ch.pages.length, 0);
  }, []);

  const currentChapter =
    ALL_CHAPTERS.find((ch) => ch.id === chapterId) ?? ALL_CHAPTERS[0];

  const currentPage =
    currentChapter.pages[pageIndex] ?? currentChapter.pages[0];

  const handlePrevPage = () => {
    if (pageIndex > 0) {
      setPageIndex((p) => p - 1);
    } else {
      const chIdx = ALL_CHAPTERS.findIndex((ch) => ch.id === chapterId);
      if (chIdx > 0) {
        const prevCh = ALL_CHAPTERS[chIdx - 1];
        setChapterId(prevCh.id);
        setPageIndex(prevCh.pages.length - 1);
      }
    }
  };

  const handleNextPage = () => {
    if (pageIndex < currentChapter.pages.length - 1) {
      setPageIndex((p) => p + 1);
    } else {
      const chIdx = ALL_CHAPTERS.findIndex((ch) => ch.id === chapterId);
      if (chIdx < ALL_CHAPTERS.length - 1) {
        const nextCh = ALL_CHAPTERS[chIdx + 1];
        setChapterId(nextCh.id);
        setPageIndex(0);
      }
    }
  };

  const handleDownloadStandaloneManual = () => {
    const htmlContent = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>PROTOZOA Operation Manual — Lumina.Aerospace</title>
<style>
  body { font-family: system-ui, sans-serif; background: #0B0D11; color: #F1F5F9; max-width: 920px; margin: 40px auto; padding: 24px; line-height: 1.6; }
  h1, h2, h3 { font-family: 'Outfit', system-ui, sans-serif; color: ${theme.primary}; }
  .tag { font-family: ui-monospace,monospace; font-size:12px; font-weight:700; color:${theme.secondary}; letter-spacing:0.06em; }
  .lcd { background:${theme.bgLcdCard}; border:1px solid ${theme.primary}; border-radius:8px; padding:10px 12px; font-family:ui-monospace,monospace; font-size:12px; color:${theme.secondary}; margin:8px 0; }
  .lcd-h { color:${theme.accent}; font-size:10px; margin-bottom:4px; }
  .callout { background:${theme.bgLcdCard}; border:1px solid ${theme.secondary}; border-radius:10px; padding:12px 14px; color:${theme.textPrimary}; margin:10px 0; font-size:13px; }
  code { background:#090C11; color:${theme.secondary}; padding:2px 6px; border-radius:4px; font-size:12px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; }
  th, td { border: 1px solid rgba(255,255,255,0.15); padding: 8px 12px; text-align: left; }
  th { background: #131720; color: ${theme.primary}; }
</style>
</head>
<body>
<h1>PROTOZOA Operation Manual Rev. B</h1>
<p>Complete 38-page workstation reference for Lumina.Aerospace PROTOZOA VST2 sampler &amp; 4-pole SSM2044 ZDF synthesizer.</p>
<hr style="border-color:rgba(255,255,255,0.1); margin: 24px 0;" />
${ALL_CHAPTERS.map(
  (ch) => `
  <h2>Chapter ${ch.num}: ${ch.title}</h2>
  <p><em>${ch.subtitle}</em></p>
  ${ch.pages
    .map(
      (pg) => `
    <div style="background:#131720; border:1px solid rgba(255,255,255,0.12); border-radius:12px; padding:20px; margin:16px 0;">
      <div class="tag">SECTION ${pg.pageCode} · ${pg.kicker}</div>
      <h3>${pg.title}</h3>
      <p>${pg.id}</p>
    </div>
  `
    )
    .join('')}
  <hr style="border-color:rgba(255,255,255,0.08);" />
`
).join('')}
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'PROTOZOA-Operation-Manual-Lumina-Aerospace.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const renderPageCard = (ch: ManualChapter, pg: ManualPage, idxInCh: number) => {
    const callout = pg.marginCallout;
    const isWarn = callout?.kind === 'warning';
    const isRule = callout?.kind === 'rule';

    return (
      <article
        key={pg.id}
        className="rounded-xl bg-[#131720] border border-white/10 p-6 sm:p-7 space-y-5 text-slate-200"
      >
        {/* Page Header */}
        <header className="border-b border-white/10 pb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="font-mono text-xs font-bold tabular-nums" style={{ color: theme.secondary }}>
              CHAPTER {ch.num} &middot; SECTION {pg.pageCode} &middot; {pg.kicker}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold mt-1" style={{ color: theme.primary }}>
              {pg.title}
            </h2>
          </div>
          <div className="font-mono text-xs text-slate-400 tabular-nums shrink-0 pt-1">
            Page {idxInCh + 1} of {ch.pages.length}
          </div>
        </header>

        {/* Orbit-Style 2-Column Textbook Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className={callout || pg.lcdPreview ? 'xl:col-span-8' : 'xl:col-span-12'}>
            {pg.render(onNavigate)}
          </div>

          {(callout || pg.lcdPreview) && (
            <aside className="xl:col-span-4 space-y-4">
              {pg.lcdPreview && (
                <div
                  className="rounded-xl p-3.5 font-mono text-xs space-y-1 border"
                  style={{ backgroundColor: theme.bgLcdCard, borderColor: `${theme.secondary}66` }}
                >
                  <div className="text-[10px] font-bold tracking-wider" style={{ color: theme.accent }}>
                    LCD · {pg.lcdPreview.header}
                  </div>
                  <div className="font-bold" style={{ color: theme.secondary }}>{pg.lcdPreview.line1}</div>
                  <div className="text-slate-200">{pg.lcdPreview.line2}</div>
                </div>
              )}

              {callout && (
                <div
                  className={`rounded-xl border p-4 text-xs leading-relaxed space-y-1.5 ${
                    isWarn
                      ? 'bg-amber-950/30 border-amber-500/40 text-amber-100'
                      : isRule
                      ? 'border-opacity-40'
                      : 'bg-[#0D1017] border-white/15 text-slate-300'
                  }`}
                  style={
                    isRule
                      ? { backgroundColor: theme.bgLcdCard, borderColor: `${theme.secondary}66`, color: theme.accent }
                      : undefined
                  }
                >
                  <div
                    className={`flex items-center gap-1.5 font-mono font-bold text-[11px] ${
                      isWarn ? 'text-amber-300' : ''
                    }`}
                    style={isWarn ? undefined : { color: isRule ? theme.secondary : theme.primary }}
                  >
                    {isWarn ? (
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    ) : isRule ? (
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{callout.title}</span>
                  </div>
                  <p>{callout.body}</p>
                </div>
              )}
            </aside>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* PROTOZOA Operation Manual Cover Header */}
      <section
        className={`rounded-2xl border p-6 sm:p-8 shadow-2xl ${theme.shellClass} ${
          theme.isDarkFaceplate ? 'border-white/15' : 'border-black/30'
        }`}
        style={{ color: theme.faceplateText }}
      >
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <LuminaLogo variant={shellTheme} className="h-11 w-auto rounded shadow" />
              <span
                className="font-mono text-xs font-extrabold tracking-wider tabular-nums px-2.5 py-1 rounded shadow-sm bg-black/80"
                style={{ color: theme.secondary }}
              >
                REV. B &middot; {totalPagesCount} PAGES
              </span>
            </div>

            <h1
              className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight"
              style={{ color: theme.faceplateText }}
            >
              PROTOZOA 8-Voice Sampler &amp; SSM2044 ZDF Synthesizer
            </h1>
            <p
              className="text-sm sm:text-base font-medium leading-relaxed"
              style={{ color: theme.faceplateMutedText }}
            >
              Complete workstation reference by <strong>Lumina.Aerospace LLC</strong> (Tyrone Cunningham). Each chapter spans multiple focused pages covering digital sampling physics, Q-Link vs. Touchscreen vs. Touch Ribbon hardware routing, 4-pole filter &amp; Series VCA envelope design, synthesis recipes, native <code>.iso</code> / <code>.sf2</code> / <code>.sfz</code> instruments, 256-step Piano Roll composing, and Open MPC ARMv7 + JUCE VST3 builds.
            </p>
          </div>

          <div className="space-y-3 min-w-[290px]">
            <div
              className="rounded-xl p-4 font-mono text-xs space-y-1.5 tabular-nums border shadow-inner"
              style={{ backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}66` }}
            >
              <div className="flex justify-between gap-4">
                <span style={{ color: theme.accent }}>EDITION</span>
                <span className="font-bold">PROTOZOA REV. B</span>
              </div>
              <div className="flex justify-between gap-4">
                <span style={{ color: theme.accent }}>VOLUME</span>
                <span className="font-bold">10 CHAPTERS / {totalPagesCount} PAGES</span>
              </div>
              <div className="flex justify-between gap-4">
                <span style={{ color: theme.accent }}>DSP ENGINE</span>
                <span className="font-bold">8-VOX FLOAT32 ZDF</span>
              </div>
              <div className="flex justify-between gap-4">
                <span style={{ color: theme.accent }}>FORMATS</span>
                <span className="font-bold">ISO · SFZ · SF2 · WAV/AIFF</span>
              </div>
              <div className="flex justify-between gap-4">
                <span style={{ color: theme.accent }}>CONTROLS</span>
                <span className="font-bold">16 Q-LINKS + RIBBON (P00–P28)</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadStandaloneManual}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap border shadow"
                style={{ backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}66` }}
              >
                <Download className="w-3.5 h-3.5" />
                Download HTML ({totalPagesCount} pp)
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  theme.isDarkFaceplate ? 'bg-white/15 hover:bg-white/25' : 'bg-black/15 hover:bg-black/25'
                }`}
                style={{ color: theme.faceplateText }}
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Expandable Chapter + Page Sidebar (Right/Left) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 rounded-xl bg-[#131720] border border-white/10 p-4 space-y-3 lg:sticky lg:top-4">
          <div className="flex items-center justify-between px-2 pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" style={{ color: theme.primary }} />
              <h2 className="font-display text-sm font-bold text-slate-100">Table of Contents</h2>
            </div>
            <span className="font-mono text-[11px] tabular-nums" style={{ color: theme.secondary }}>
              {totalPagesCount} PAGES
            </span>
          </div>

          {/* Reading Mode Segmented Bar */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#090C11] border border-white/10 text-[11px] font-semibold">
            {(
              [
                ['page', 'Page', FileText],
                ['chapter', 'Chapter', Layers],
                ['all', 'All 38p', List],
              ] as const
            ).map(([mId, label, Icon]) => {
              const active = readMode === mId;
              return (
                <button
                  key={mId}
                  type="button"
                  onClick={() => setReadMode(mId as ReadMode)}
                  className={`inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-md transition-colors whitespace-nowrap ${
                    active ? 'border font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                  style={
                    active
                      ? { backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}66` }
                      : undefined
                  }
                >
                  <Icon className="w-3 h-3" />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Chapter & Page Navigator Tree */}
          <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
            {ALL_CHAPTERS.map((ch) => {
              const isSelectedChapter = ch.id === chapterId;
              return (
                <div
                  key={ch.id}
                  className="rounded-xl border border-white/10 bg-[#0B0E14] overflow-hidden transition-colors"
                  style={isSelectedChapter ? { borderColor: `${theme.primary}66` } : undefined}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setChapterId(ch.id);
                      setPageIndex(0);
                      if (readMode === 'all') setReadMode('page');
                    }}
                    className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-mono font-bold transition-colors ${
                      isSelectedChapter ? '' : 'hover:bg-white/5 text-slate-300'
                    }`}
                    style={
                      isSelectedChapter
                        ? { backgroundColor: theme.bgLcdCard, color: theme.secondary }
                        : undefined
                    }
                  >
                    <span className="truncate">
                      CH {ch.num} &middot; {ch.title}
                    </span>
                    <span className="text-[10px] opacity-80 shrink-0 tabular-nums">
                      {ch.pages.length} pp
                    </span>
                  </button>

                  {isSelectedChapter && readMode !== 'all' && (
                    <div className="px-2 py-2 bg-[#090C11] border-t border-white/10 space-y-1">
                      {ch.pages.map((pg, pIdx) => {
                        const isCurrentPage = pIdx === pageIndex;
                        return (
                          <button
                            key={pg.id}
                            type="button"
                            onClick={() => {
                              setPageIndex(pIdx);
                              setReadMode('page');
                            }}
                            className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 ${
                              isCurrentPage ? 'font-bold border' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                            }`}
                            style={
                              isCurrentPage
                                ? { backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}55` }
                                : undefined
                            }
                          >
                            <span className="font-mono text-[11px] truncate">
                              {pg.pageCode} &middot; {pg.title}
                            </span>
                            <span className="font-mono text-[10px] opacity-75 shrink-0 tabular-nums">
                              P.{pIdx + 1}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right: Active Textbook Reader Area */}
        <main className="lg:col-span-8 space-y-6">
          {/* Chapter / Page Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#131720] border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReadMode('page')}
                className="px-2.5 py-1.5 rounded-lg border text-xs font-semibold"
                style={{ backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}55` }}
              >
                CH {currentChapter.num} &middot; {currentChapter.title}
              </button>
              <div className="flex items-center gap-1 font-mono text-xs">
                {currentChapter.pages.map((pg, pIdx) => (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => {
                      setPageIndex(pIdx);
                      setReadMode('page');
                    }}
                    className={`w-7 h-7 rounded-md font-bold transition-colors ${
                      pIdx === pageIndex ? 'border' : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                    style={
                      pIdx === pageIndex
                        ? { backgroundColor: theme.primary, color: theme.onPrimaryText, borderColor: theme.accent }
                        : undefined
                    }
                  >
                    {pg.pageCode.split('.')[1] || pIdx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevPage}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>
              <button
                type="button"
                onClick={handleNextPage}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-opacity hover:opacity-90"
                style={{ backgroundColor: theme.primary, color: theme.onPrimaryText }}
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Render Content based on ReadMode */}
          {readMode === 'all' ? (
            <div className="space-y-8">
              {ALL_CHAPTERS.map((ch) => (
                <div key={ch.id} className="space-y-6">
                  <div className="border-b border-white/10 pb-3">
                    <div className="font-mono text-xs font-bold" style={{ color: theme.secondary }}>
                      CHAPTER {ch.num}
                    </div>
                    <h2 className="font-display text-2xl font-bold" style={{ color: theme.primary }}>
                      {ch.title}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">{ch.subtitle}</p>
                  </div>
                  <div className="space-y-6">
                    {ch.pages.map((pg, pIdx) => renderPageCard(ch, pg, pIdx))}
                  </div>
                </div>
              ))}
            </div>
          ) : readMode === 'chapter' ? (
            <div className="space-y-6">
              <div className="border-b border-white/10 pb-3">
                <div className="font-mono text-xs font-bold" style={{ color: theme.secondary }}>
                  CHAPTER {currentChapter.num} WORKSTATION REFERENCE
                </div>
                <h2 className="font-display text-2xl font-bold" style={{ color: theme.primary }}>
                  {currentChapter.title}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">{currentChapter.subtitle}</p>
              </div>
              <div className="space-y-6">
                {currentChapter.pages.map((pg, pIdx) => renderPageCard(currentChapter, pg, pIdx))}
              </div>
            </div>
          ) : (
            renderPageCard(currentChapter, currentPage, pageIndex)
          )}
        </main>
      </div>
    </div>
  );
};
