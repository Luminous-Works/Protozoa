import React from 'react';
import { Plus, Minus, Trash2, ArrowUp, ArrowDown, Layers } from 'lucide-react';
import { SequencerPattern, ShellTheme, SongSection } from '../types/proteus';
import { getThemeConfig } from '../utils/themeHelper';

interface SongArrangerProps {
  patterns: Record<string, SequencerPattern>;
  songChain: SongSection[];
  songTotalBars: number;
  currentSongSectionIdx: number;
  isPlayingSong: boolean;
  onAddSection: (patternId: string) => void;
  onUpdateRepeats: (sectionId: string, repeats: number) => void;
  onRemoveSection: (sectionId: string) => void;
  onMoveSection: (sectionId: string, direction: -1 | 1) => void;
  onBuild128BarTemplate: () => void;
  onSwitchToSongPlay: () => void;
  shellTheme?: ShellTheme;
}

export const SongArranger: React.FC<SongArrangerProps> = ({
  patterns,
  songChain,
  songTotalBars,
  currentSongSectionIdx,
  isPlayingSong,
  onAddSection,
  onUpdateRepeats,
  onRemoveSection,
  onMoveSection,
  onBuild128BarTemplate,
  onSwitchToSongPlay,
  shellTheme = 'proteus-yellow',
}) => {
  const theme = getThemeConfig(shellTheme);

  return (
    <div className="space-y-3">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0B0D11] border border-white/10 rounded-lg px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold tabular-nums" style={{ color: theme.secondary }}>
            TOTAL SONG: {songTotalBars} BARS
          </span>
          <span className="text-xs text-slate-400">
            · Chain Patterns A–D (up to 16 bars each) for 128-bar+ arrangements
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBuild128BarTemplate}
            className="px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors whitespace-nowrap"
            style={{ backgroundColor: theme.bgLcdCard, color: theme.primary, borderColor: `${theme.primary}66` }}
          >
            Load 128-Bar Factory Arrangement
          </button>
          <button
            type="button"
            onClick={onSwitchToSongPlay}
            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap"
            style={{ backgroundColor: theme.secondary, color: theme.onSecondaryText }}
          >
            Play Song Chain
          </button>
        </div>
      </div>

      {/* Song Sections List */}
      <div className="space-y-2">
        {songChain.map((sec, idx) => {
          const isActive = isPlayingSong && idx === currentSongSectionIdx;
          const pat = patterns[sec.patternId] ?? patterns.A;
          const secBars = pat.barCount * sec.repeats;

          return (
            <div
              key={sec.id}
              className={`rounded-xl p-3.5 border flex flex-wrap items-center justify-between gap-3 transition-colors ${
                isActive ? 'shadow-lg' : 'bg-[#0B0E14] border-white/10'
              }`}
              style={
                isActive
                  ? { backgroundColor: theme.bgLcdCard, borderColor: theme.secondary }
                  : undefined
              }
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 border"
                  style={{ backgroundColor: theme.bgLcdCard, color: theme.primary, borderColor: `${theme.primary}66` }}
                >
                  #{idx + 1}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
                    <span>{sec.label}</span>
                    <span
                      className="px-2 py-0.5 rounded font-mono text-xs"
                      style={{ backgroundColor: theme.bgLcdCard, color: theme.accent }}
                    >
                      Pattern {sec.patternId} ({pat.barCount} Bars)
                    </span>
                  </div>
                  <div className="text-xs font-mono text-slate-400 mt-0.5 tabular-nums">
                    {secBars} Bars Total ({sec.repeats} Repeats)
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Repeats Stepper */}
                <div className="inline-flex items-center gap-1 bg-[#0A0D12] border border-white/10 rounded-lg px-2 py-1">
                  <span className="text-[10px] font-mono text-slate-400">REPEATS:</span>
                  <button
                    type="button"
                    onClick={() => onUpdateRepeats(sec.id, Math.max(1, sec.repeats - 1))}
                    className="w-5 h-5 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-300"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center font-mono text-xs font-bold tabular-nums" style={{ color: theme.secondary }}>
                    {sec.repeats}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateRepeats(sec.id, Math.min(16, sec.repeats + 1))}
                    className="w-5 h-5 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-300"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <div className="inline-flex items-center gap-1 bg-[#0A0D12] border border-white/10 rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => onMoveSection(sec.id, -1)}
                    disabled={idx === 0}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                    title="Move Section Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveSection(sec.id, 1)}
                    disabled={idx === songChain.length - 1}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                    title="Move Section Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSection(sec.id)}
                    className="p-1 text-rose-400 hover:text-rose-300"
                    title="Remove Section"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Section Buttons */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-xs font-mono text-slate-400">ADD SECTION:</span>
        {(['A', 'B', 'C', 'D'] as const).map((pid) => (
          <button
            key={pid}
            type="button"
            onClick={() => onAddSection(pid)}
            className="px-3 py-1.5 rounded-lg border font-mono text-xs font-bold transition-colors"
            style={{ backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}55` }}
          >
            + Pattern {pid}
          </button>
        ))}
      </div>
    </div>
  );
};
