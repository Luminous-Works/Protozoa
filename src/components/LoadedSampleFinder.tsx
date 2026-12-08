import React, { useState } from 'react';
import { X, Play, Sliders, Globe, HardDrive, Cpu } from 'lucide-react';
import { PadSlot, ShellTheme } from '../types/proteus';
import { getThemeConfig } from '../utils/themeHelper';

interface LoadedSampleFinderProps {
  isOpen: boolean;
  pads: PadSlot[];
  selectedPadId: number;
  onClose: () => void;
  onSelectPad: (padId: number) => void;
  onAuditionPad: (padId: number) => void;
  onOpenInSampleLab: (padId: number) => void;
  onOpenArchiveScour: (padId: number) => void;
  shellTheme?: ShellTheme;
}

export const LoadedSampleFinder: React.FC<LoadedSampleFinderProps> = ({
  isOpen,
  pads,
  selectedPadId,
  onClose,
  onSelectPad,
  onAuditionPad,
  onOpenInSampleLab,
  onOpenArchiveScour,
  shellTheme = 'proteus-yellow',
}) => {
  const [filterOrigin, setFilterOrigin] = useState<'all' | 'loaded' | 'factory'>('all');

  const theme = getThemeConfig(shellTheme);

  if (!isOpen) return null;

  const customCount = pads.filter((p) => p.sourceOrigin !== 'factory').length;
  const visiblePads = pads.filter((p) => {
    if (filterOrigin === 'loaded') return p.sourceOrigin !== 'factory';
    if (filterOrigin === 'factory') return p.sourceOrigin === 'factory';
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-[#131720] border shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        style={{ borderColor: `${theme.primary}66` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ backgroundColor: theme.bgLcdCard, borderColor: `${theme.primary}44` }}
        >
          <div>
            <h2 className="font-display text-lg font-bold" style={{ color: theme.primary }}>
              Loaded Sample Locator · 16 MPC Pad Slots
            </h2>
            <p className="text-xs" style={{ color: theme.accent }}>
              Locate every custom WAV, Archive.org recording, or Clean-Room PCM sample currently mapped in memory.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-lg bg-[#090B10] border border-white/10 p-0.5">
              {(
                [
                  ['all', `All (16)`],
                  ['loaded', `User / Archive (${customCount})`],
                  ['factory', `Factory PCM (${16 - customCount})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilterOrigin(key)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    filterOrigin === key ? 'font-bold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                  style={
                    filterOrigin === key
                      ? { backgroundColor: theme.primary, color: theme.onPrimaryText }
                      : undefined
                  }
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Sample Locator"
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Pad Inventory Table */}
        <div className="p-5 overflow-y-auto space-y-2">
          {visiblePads.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-slate-300">
                No external WAV or Archive.org samples have been loaded into pads yet.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenInSampleLab(selectedPadId);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-bold"
                  style={{ backgroundColor: theme.primary, color: theme.onPrimaryText }}
                >
                  Upload Local WAV in Sample Lab
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenArchiveScour(selectedPadId);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-bold border"
                  style={{ backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}66` }}
                >
                  Scour Archive.org Sounds
                </button>
              </div>
            </div>
          ) : (
            visiblePads.map((pad) => {
              const isSelected = pad.id === selectedPadId;
              const durMs = pad.buffer ? Math.round(pad.buffer.duration * 1000) : 0;
              const trimPct = `${Math.round(pad.trimStart * 100)}%–${Math.round(pad.trimEnd * 100)}%`;
              return (
                <div
                  key={pad.id}
                  onClick={() => onSelectPad(pad.id)}
                  className={`rounded-xl p-3 border flex flex-wrap items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isSelected ? 'shadow-md' : 'bg-[#0B0E14] border-white/10 hover:border-white/25'
                  }`}
                  style={
                    isSelected
                      ? { backgroundColor: theme.bgLcdCard, borderColor: theme.secondary }
                      : undefined
                  }
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className="w-10 h-10 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 border"
                      style={
                        pad.sourceOrigin !== 'factory'
                          ? { backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}66` }
                          : { backgroundColor: '#171C26', color: theme.primary, borderColor: 'rgba(255,255,255,0.1)' }
                      }
                    >
                      P{pad.id + 1}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                        <span className="truncate">{pad.label}</span>
                        <span className="text-xs font-mono text-slate-400">· MIDI {pad.midiNote}</span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
                        <span className="inline-flex items-center gap-1" style={{ color: theme.secondary }}>
                          {pad.sourceOrigin === 'archive' ? (
                            <Globe className="w-3 h-3" />
                          ) : pad.sourceOrigin === 'local' ? (
                            <HardDrive className="w-3 h-3" />
                          ) : (
                            <Cpu className="w-3 h-3" style={{ color: theme.primary }} />
                          )}
                          <span style={{ color: pad.sourceOrigin === 'factory' ? theme.primary : theme.secondary }}>
                            {pad.sourceName}
                          </span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{durMs} ms</span>
                        <span aria-hidden="true">·</span>
                        <span>Trim {trimPct}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPad(pad.id);
                        onAuditionPad(pad.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap"
                      style={{ backgroundColor: theme.secondary, color: theme.onSecondaryText }}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      Audition
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectPad(pad.id);
                        onClose();
                        onOpenInSampleLab(pad.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap"
                      style={{ backgroundColor: theme.primary, color: theme.onPrimaryText }}
                    >
                      <Sliders className="w-3 h-3" />
                      Edit Trim &amp; Slice
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
