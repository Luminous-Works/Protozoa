import React, { useEffect, useRef } from 'react';
import {
  Play,
  Square,
  SkipBack,
  Volume2,
  VolumeX,
  Minus,
  Plus,
  Bell,
  FolderSearch,
  Grid,
} from 'lucide-react';
import { PadSlot, QuantizationGrid, SequencerPattern, ShellTheme, TransportState } from '../types/proteus';
import { getThemeConfig } from '../utils/themeHelper';
import { TactileKnob } from './TactileKnob';

interface MasterTransportProps {
  transport: TransportState;
  patterns: Record<string, SequencerPattern>;
  activePattern: SequencerPattern;
  isPlaying: boolean;
  currentStep: number;
  songCurrentBar: number;
  songTotalBars: number;
  activeVoices: number;
  pads: PadSlot[];
  selectedPadId: number;
  onTogglePlay: () => void;
  onStopAndRewind: () => void;
  onPanic: () => void;
  onChangeMode: (mode: 'pattern' | 'song') => void;
  onSelectPattern: (id: string) => void;
  onChangeBpm: (bpm: number) => void;
  onChangeSwing: (swing: number) => void;
  onToggleMetronome: () => void;
  onChangeQuantization: (quantization: QuantizationGrid) => void;
  onOpenSampleFinder: () => void;
  masterGain: number;
  onChangeMasterGain: (val: number) => void;
  masterMidiCc?: number | null;
  masterMidiChannel?: number | null;
  midiLearnMode?: boolean;
  isMasterMidiLearning?: boolean;
  onArmMasterMidiLearn?: () => void;
  onClearMasterMidiLearn?: () => void;
  shellTheme?: ShellTheme;
}

export const MasterTransport: React.FC<MasterTransportProps> = ({
  transport,
  patterns,
  activePattern,
  isPlaying,
  currentStep,
  songCurrentBar,
  songTotalBars,
  activeVoices,
  pads,
  selectedPadId,
  onTogglePlay,
  onStopAndRewind,
  onPanic,
  onChangeMode,
  onSelectPattern,
  onChangeBpm,
  onChangeSwing,
  onToggleMetronome,
  onChangeQuantization,
  onOpenSampleFinder,
  masterGain,
  onChangeMasterGain,
  masterMidiCc = null,
  masterMidiChannel = null,
  midiLearnMode = false,
  isMasterMidiLearning = false,
  onArmMasterMidiLearn,
  onClearMasterMidiLearn,
  shellTheme = 'proteus-yellow',
}) => {
  const theme = getThemeConfig(shellTheme);
  const activePad = pads[selectedPadId] ?? pads[0];
  const userLoadedCount = pads.filter((p) => p.sourceOrigin !== 'factory').length;

  const bpmRef = useRef(transport.bpm);
  bpmRef.current = transport.bpm;
  const bpmHoldTimeoutRef = useRef<number | null>(null);
  const bpmHoldIntervalRef = useRef<number | null>(null);

  const stopBpmHold = () => {
    if (bpmHoldTimeoutRef.current !== null) {
      clearTimeout(bpmHoldTimeoutRef.current);
      bpmHoldTimeoutRef.current = null;
    }
    if (bpmHoldIntervalRef.current !== null) {
      clearInterval(bpmHoldIntervalRef.current);
      bpmHoldIntervalRef.current = null;
    }
  };

  const startBpmHold = (delta: number) => {
    stopBpmHold();
    onChangeBpm(bpmRef.current + delta);
    bpmHoldTimeoutRef.current = window.setTimeout(() => {
      bpmHoldIntervalRef.current = window.setInterval(() => {
        onChangeBpm(bpmRef.current + delta);
      }, 65);
    }, 320);
  };

  useEffect(() => {
    return () => stopBpmHold();
  }, []);

  const localBar = Math.floor(currentStep / 16) + 1;
  const displayBar = transport.mode === 'song' ? songCurrentBar : localBar;
  const displayTotalBars = transport.mode === 'song' ? Math.max(1, songTotalBars) : activePattern.barCount;
  const beat = Math.floor((currentStep % 16) / 4) + 1;
  const tick = (currentStep % 4) + 1;

  const pad3 = (n: number) => String(Math.max(1, n)).padStart(3, '0');
  const pad2 = (n: number) => String(Math.max(1, n)).padStart(2, '0');

  return (
    <div className="border-b border-white/10 bg-[#11151E]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Transport Controls + Pattern/Song Mode */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onStopAndRewind}
            aria-label="Stop and Return to Bar 1"
            title="Stop & Rewind to 001:01:01"
            className="w-9 h-9 rounded-lg bg-[#1A202C] hover:bg-[#242C3D] border border-white/10 flex items-center justify-center text-slate-200 transition-colors shrink-0"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="w-[104px] h-9 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            style={{
              backgroundColor: isPlaying ? '#DC2626' : theme.primary,
              color: isPlaying ? '#FFFFFF' : theme.onPrimaryText,
            }}
          >
            {isPlaying ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>STOP</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>PLAY</span>
              </>
            )}
          </button>

          {/* Pattern vs Song Chain Mode */}
          <div className="inline-flex items-center rounded-lg bg-[#0A0D12] border border-white/10 p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onChangeMode('pattern')}
              className={`w-[68px] py-1.5 rounded-md font-mono text-[11px] font-bold text-center transition-colors whitespace-nowrap ${
                transport.mode === 'pattern' ? '' : 'text-slate-400 hover:text-slate-200'
              }`}
              style={
                transport.mode === 'pattern'
                  ? { backgroundColor: theme.primary, color: theme.onPrimaryText }
                  : undefined
              }
            >
              PAT
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('song')}
              className={`w-[68px] py-1.5 rounded-md font-mono text-[11px] font-bold text-center transition-colors whitespace-nowrap ${
                transport.mode === 'song' ? '' : 'text-slate-400 hover:text-slate-200'
              }`}
              style={
                transport.mode === 'song'
                  ? { backgroundColor: theme.secondary, color: theme.onSecondaryText }
                  : undefined
              }
            >
              SONG
            </button>
          </div>

          {/* Active Pattern Slot A-D */}
          <div className="inline-flex items-center rounded-lg bg-[#0A0D12] border border-white/10 p-0.5 shrink-0">
            {(['A', 'B', 'C', 'D'] as const).map((pid) => {
              const isSelected = transport.activePatternId === pid;
              const pat = patterns[pid];
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => onSelectPattern(pid)}
                  title={pat ? `${pat.name} (${pat.barCount} Bars)` : `Pattern ${pid}`}
                  className={`w-7 py-1.5 rounded-md font-mono text-[11px] font-bold text-center transition-colors ${
                    isSelected ? 'border' : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                  style={
                    isSelected
                      ? { backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}66` }
                      : undefined
                  }
                >
                  {pid}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: LCD Bar:Beat:Step & Timing Steppers & Quantization Dropdown */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* LCD Position Readout */}
          <div
            className="h-9 px-3 rounded-lg border flex items-center gap-3 font-mono tabular-nums shrink-0"
            style={{ backgroundColor: theme.bgLcdCard, borderColor: `${theme.secondary}55` }}
          >
            <div className="flex items-baseline gap-1.5">
              <span className="text-[10px]" style={{ color: theme.accent }}>
                POS
              </span>
              <span
                className="text-sm font-extrabold w-[84px] text-center"
                style={{ color: theme.secondary }}
              >
                {pad3(displayBar)}:{pad2(beat)}:{pad2(tick)}
              </span>
            </div>
            <span style={{ color: `${theme.secondary}66` }}>|</span>
            <div className="text-[11px] w-[72px] text-center" style={{ color: theme.accent }}>
              {pad3(displayBar)}/{pad3(displayTotalBars)} B
            </div>
            <span className="hidden sm:inline" style={{ color: `${theme.secondary}66` }}>|</span>
            <div
              className="text-[11px] w-[52px] text-right hidden sm:block"
              style={{ color: theme.secondary }}
            >
              VOX {activeVoices}/8
            </div>
          </div>

          {/* Quantization Grid Dropdown */}
          <div className="h-9 inline-flex items-center gap-1.5 bg-[#0A0D12] border border-white/10 rounded-lg px-2 shrink-0">
            <Grid className="w-3.5 h-3.5" style={{ color: theme.primary }} />
            <span className="text-[10px] font-mono text-slate-400">Q:</span>
            <select
              value={transport.quantization}
              onChange={(e) => onChangeQuantization(e.target.value as QuantizationGrid)}
              className="bg-transparent font-mono text-xs font-bold outline-none cursor-pointer"
              style={{ color: theme.primary }}
              title="Select Input Quantization Grid Size"
            >
              <option value="1/8" className="bg-[#0A0D12] text-slate-200">1/8</option>
              <option value="1/16" className="bg-[#0A0D12] text-slate-200">1/16</option>
              <option value="1/32" className="bg-[#0A0D12] text-slate-200">1/32</option>
              <option value="1/64" className="bg-[#0A0D12] text-slate-200">1/64</option>
            </select>
          </div>

          {/* Host BPM */}
          <div className="h-9 inline-flex items-center gap-1 bg-[#0A0D12] border border-white/10 rounded-lg px-1.5 shrink-0">
            <button
              type="button"
              aria-label="Decrease Host BPM"
              onPointerDown={() => startBpmHold(-2)}
              onPointerUp={stopBpmHold}
              onPointerLeave={stopBpmHold}
              onPointerCancel={stopBpmHold}
              className="w-6 h-6 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-300"
              title="Click or hold to rapidly decrease tempo"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span
              className="w-[68px] text-center font-mono text-xs font-bold tabular-nums whitespace-nowrap"
              style={{ color: theme.primary }}
            >
              {transport.bpm} BPM
            </span>
            <button
              type="button"
              aria-label="Increase Host BPM"
              onPointerDown={() => startBpmHold(2)}
              onPointerUp={stopBpmHold}
              onPointerLeave={stopBpmHold}
              onPointerCancel={stopBpmHold}
              className="w-6 h-6 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-300"
              title="Click or hold to rapidly increase tempo"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {/* Timing Correct Swing */}
          <div
            className="h-9 inline-flex items-center gap-1 bg-[#0A0D12] border rounded-lg px-1.5 shrink-0"
            style={{ borderColor: `${theme.secondary}55` }}
          >
            <button
              type="button"
              aria-label="Decrease MPC Swing"
              onClick={() => {
                const steps = [50, 54, 58, 62, 66, 71, 75];
                const lower = [...steps].reverse().find((v) => v < transport.swing) ?? 50;
                onChangeSwing(lower);
              }}
              className="w-6 h-6 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-300"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span
              className="w-[56px] text-center font-mono text-xs font-bold tabular-nums whitespace-nowrap"
              style={{ color: theme.secondary }}
            >
              TC {transport.swing}%
            </span>
            <button
              type="button"
              aria-label="Increase MPC Swing"
              onClick={() => {
                const steps = [50, 54, 58, 62, 66, 71, 75];
                const higher = steps.find((v) => v > transport.swing) ?? 75;
                onChangeSwing(higher);
              }}
              className="w-6 h-6 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-300"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleMetronome}
            className="h-9 w-[92px] rounded-lg border font-mono text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            style={
              transport.metronome
                ? { backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}66` }
                : { backgroundColor: '#0A0D12', color: '#94A3B8', borderColor: 'rgba(255,255,255,0.1)' }
            }
          >
            <Bell className="w-3.5 h-3.5 shrink-0" />
            <span>{transport.metronome ? 'CLK ON' : 'CLK OFF'}</span>
          </button>
        </div>

        {/* Right: Loaded Sample Finder + Master Volume Knob + Panic */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSampleFinder}
            className="h-9 px-3 rounded-lg bg-[#1A202C] hover:bg-[#232B3B] border inline-flex items-center gap-2 text-xs transition-colors shrink-0"
            style={{ borderColor: `${theme.primary}66` }}
            title="Inspect all 16 pad sample slots and locate loaded Archive or WAV files"
          >
            <FolderSearch
              className="w-3.5 h-3.5 shrink-0"
              style={{ color: theme.primary }}
            />
            <span
              className="font-mono font-bold w-[32px] text-left tabular-nums"
              style={{ color: theme.secondary }}
            >
              P{activePad.id + 1}
            </span>
            <span className="text-slate-100 font-medium w-[112px] truncate text-left">
              {activePad.label}
            </span>
            <span
              className="text-[11px] font-mono w-[62px] text-right tabular-nums shrink-0"
              style={{ color: theme.primary }}
            >
              {userLoadedCount > 0 ? `${userLoadedCount} LOADED` : '16 SLOTS'}
            </span>
          </button>

          {/* Master Volume Knob Pod */}
          <div
            className="h-11 px-2.5 rounded-lg bg-[#0A0D12] border inline-flex items-center gap-2 shrink-0"
            style={{
              borderColor: isMasterMidiLearning
                ? theme.gridAccent
                : `${theme.secondary}66`,
            }}
            title={`Master Volume: ${Math.round(masterGain * 100)}% (${
              masterGain <= 0.001
                ? '-∞ dB'
                : `${masterGain >= 1 ? '+' : ''}${(20 * Math.log10(masterGain)).toFixed(1)} dB`
            }) — Drag, scroll, double-click to type, or right-click to reset`}
          >
            <TactileKnob
              size="xs"
              compact
              hideLabel
              hideValue
              label="Master Volume"
              shortLabel="MASTER"
              value={masterGain}
              min={0}
              max={2.0}
              step={0.02}
              unit="%"
              defaultValue={1.35}
              midiCc={masterMidiCc}
              midiChannel={masterMidiChannel}
              midiLearnMode={midiLearnMode}
              isMidiLearning={isMasterMidiLearning}
              onArmMidiLearn={onArmMasterMidiLearn}
              onClearMidiLearn={onClearMasterMidiLearn}
              theme={shellTheme}
              knobAccent="default"
              onChange={onChangeMasterGain}
            />
            <div className="flex flex-col justify-center leading-tight min-w-[54px]">
              <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400">
                <Volume2 className="w-2.5 h-2.5 shrink-0" style={{ color: theme.primary }} />
                MASTER
              </span>
              <span
                className="font-mono text-xs font-extrabold tabular-nums"
                style={{ color: theme.accent }}
              >
                {Math.round(masterGain * 100)}%
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onPanic}
            title="All Notes Off (Voice Panic)"
            className="h-9 px-2.5 rounded-lg bg-[#1A202C] hover:bg-[#242C3D] border border-white/10 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            style={{ color: theme.primary }}
          >
            <VolumeX className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Panic</span>
          </button>
        </div>
      </div>
    </div>
  );
};
