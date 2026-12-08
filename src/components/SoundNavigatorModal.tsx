import React, { useMemo, useState } from 'react';
import { X, Disc, Layers, Check } from 'lucide-react';
import { PresetCategory, PresetKind, ShellTheme, SynthPreset } from '../types/proteus';
import { PRESET_CATEGORY_META, SYNTH_PRESETS } from '../openmpc/presets';
import { getThemeConfig } from '../utils/themeHelper';

interface SoundNavigatorModalProps {
  isOpen: boolean;
  activePreset: SynthPreset;
  onClose: () => void;
  onSelectPreset: (preset: SynthPreset, switchToRecommendedPad?: boolean) => void;
  shellTheme?: ShellTheme;
}

export const SoundNavigatorModal: React.FC<SoundNavigatorModalProps> = ({
  isOpen,
  activePreset,
  onClose,
  onSelectPreset,
  shellTheme = 'proteus-yellow',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PresetCategory | 'all'>('all');
  const [selectedKind, setSelectedKind] = useState<'all' | PresetKind>('all');
  const [selectedBank, setSelectedBank] = useState<string>('all');

  const theme = getThemeConfig(shellTheme);

  const bankNames = useMemo(
    () => ['all', ...Array.from(new Set(SYNTH_PRESETS.map((p) => p.bankName)))],
    []
  );

  const filteredPresets = useMemo(() => {
    return SYNTH_PRESETS.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (selectedKind !== 'all' && p.kind !== selectedKind) return false;
      if (selectedBank !== 'all' && p.bankName !== selectedBank) return false;
      return true;
    });
  }, [selectedCategory, selectedKind, selectedBank]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-2xl bg-[#131720] border shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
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
              Sound Navigator · Preset &amp; Kit Directory (48 Programs)
            </h2>
            <p className="text-xs" style={{ color: theme.accent }}>
              Presets shape the 4-pole SSM2044 filter, envelopes, DAC clock &amp; chorus. Kits (kit:) optimize full 16-pad drum dynamics.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Sound Navigator"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            style={{ color: theme.accent }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category & Bank Filter Toolbar */}
        <div className="px-5 py-3 bg-[#0D1017] border-b border-white/10 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center rounded-lg bg-[#080A0F] border border-white/10 p-0.5">
              {(
                [
                  ['all', 'All Programs'],
                  ['kit', 'Drum Kits (kit:)'],
                  ['preset', 'Synth / Bass / Pad Presets'],
                ] as const
              ).map(([kindId, label]) => (
                <button
                  key={kindId}
                  type="button"
                  onClick={() => setSelectedKind(kindId)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedKind === kindId
                      ? 'font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  style={{
                    backgroundColor: selectedKind === kindId ? theme.primary : 'transparent',
                    color: selectedKind === kindId ? theme.onPrimaryText : undefined,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {bankNames.map((bank) => {
                const active = selectedBank === bank;
                return (
                  <button
                    key={bank}
                    type="button"
                    onClick={() => setSelectedBank(bank)}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold transition-colors whitespace-nowrap ${
                      active ? 'border' : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                    style={
                      active
                        ? { backgroundColor: theme.bgLcdCard, color: theme.primary, borderColor: `${theme.primary}66` }
                        : undefined
                    }
                  >
                    {bank === 'all' ? 'All Banks' : bank}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESET_CATEGORY_META.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  title={cat.desc}
                  className={`px-2.5 py-1.5 rounded-md font-mono text-[11px] font-bold transition-colors whitespace-nowrap ${
                    active ? '' : 'bg-[#171C26] text-slate-300 hover:bg-[#1F2634]'
                  }`}
                  style={
                    active
                      ? { backgroundColor: theme.primary, color: theme.onPrimaryText }
                      : undefined
                  }
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Preset Directory Grid */}
        <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredPresets.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-slate-400">
              No presets match this bank and category filter. Select &ldquo;All (48)&rdquo; or &ldquo;All Banks&rdquo; above.
            </div>
          ) : (
            filteredPresets.map((preset) => {
              const isSelected = preset.id === activePreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onSelectPreset(preset, true);
                    onClose();
                  }}
                  className={`text-left rounded-xl p-3.5 border transition-colors flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'shadow-lg'
                      : 'bg-[#0B0E14] border-white/10 hover:bg-[#161B25]'
                  }`}
                  style={
                    isSelected
                      ? { backgroundColor: theme.bgLcdCard, borderColor: theme.primary }
                      : undefined
                  }
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="tabular-nums" style={{ color: theme.primary }}>
                        #{String(preset.programNumber).padStart(3, '0')} · {preset.bankName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        {preset.kind === 'kit' ? (
                          <Disc className="w-3 h-3" style={{ color: theme.primary }} />
                        ) : (
                          <Layers className="w-3 h-3" style={{ color: theme.secondary }} />
                        )}
                        {preset.kind === 'kit' ? 'KIT' : `PAD ${preset.recommendedPadId + 1}`}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-sm font-bold truncate ${
                          isSelected ? '' : 'text-slate-100'
                        }`}
                        style={isSelected ? { color: theme.secondary } : undefined}
                      >
                        {preset.name}
                      </span>
                      {isSelected && <Check className="w-4 h-4 shrink-0" style={{ color: theme.secondary }} />}
                    </div>

                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed line-clamp-2">
                      {preset.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/5 flex items-center justify-between font-mono text-[10px] text-slate-500 tabular-nums">
                    <span>
                      CUT {preset.params.cutoffHz ? `${preset.params.cutoffHz}Hz` : '5400Hz'}
                    </span>
                    <span>CLK {preset.params.clockKHz ?? 27.7}kHz</span>
                    <span>{preset.params.bitCrushBits ?? 12}-BIT</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
