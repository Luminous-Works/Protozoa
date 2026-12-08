import React, { useEffect, useState } from 'react';
import {
  Keyboard,
  Radio,
  Disc3,
  RotateCcw,
  VolumeX,
  FolderSearch,
  Minus,
  Plus,
  ListMusic,
  Piano,
  Grid,
  Layers,
  Upload,
  BookOpen,
  FolderOpen,
  SlidersHorizontal,
  X,
  Sparkles,
} from 'lucide-react';
import {
  PadSlot,
  QLinkBankId,
  SequencerPattern,
  ShellTheme,
  SongSection,
  SynthParams,
  SynthPreset,
  TransportState,
} from '../types/proteus';
import {
  DEFAULT_PARAMS,
  QLINK_CONTROLS,
  QLINK_ROW_NAMES,
  REPEAT_RATES,
} from '../openmpc/presets';
import { GROOVE_TEMPLATES } from '../openmpc/grooveTemplates';
import {
  formatParamDisplayValue,
  isMappableParamKey,
  LastMidiEventInfo,
  MAPPABLE_SYNTH_PARAMS,
  MappableParamKey,
  MidiLearnMap,
  MidiParamGroup,
} from '../openmpc/midiLearn';
import { ProteusLcd } from './ProteusLcd';
import { TactileKnob } from './TactileKnob';
import { LuminaLogo } from './LuminaLogo';
import { PianoRollEditor } from './PianoRollEditor';
import { SongArranger } from './SongArranger';
import { MpcTouchRibbon, NoteRepeatMode } from './MpcTouchRibbon';
import { getThemeConfig } from '../utils/themeHelper';

interface ProteusHardwareProps {
  params: SynthParams;
  onUpdateParam: <K extends keyof SynthParams>(key: K, value: SynthParams[K]) => void;
  onResetParams: () => void;
  activePreset: SynthPreset;
  onOpenPresetBrowser: () => void;
  qLinkBank: QLinkBankId;
  onSelectQLinkBank: (bank: QLinkBankId) => void;
  pads: PadSlot[];
  selectedPadId: number;
  triggeredPadIds: number[];
  onTriggerPad: (
    padId: number,
    velocity?: number,
    chromaticOffset?: number,
    gateDurationSec?: number,
    ribbonStutterMod?: number
  ) => void;
  onSelectPad: (padId: number) => void;
  onQuickLoadPadFile: (padId: number, file: File) => Promise<void>;
  onOpenSampleLab: () => void;
  onOpenManual: () => void;
  onOpenSampleFinder: () => void;
  pattern: SequencerPattern;
  patterns: Record<string, SequencerPattern>;
  transport: TransportState;
  currentStep: number;
  isPlaying: boolean;
  onToggleStep: (padId: number, step: number) => void;
  onChangeBarCount: (barCount: number) => void;
  onCopyBarToAll: (sourceBar: number) => void;
  onLoadFactoryGroove: (grooveIdx: number) => void;
  onClearPattern: () => void;
  melodicPadId: number;
  onChangeMelodicPadId: (padId: number) => void;
  onPaintPianoNote: (
    step: number,
    midiNote: number,
    durationSteps: number,
    velocity: number,
    targetPadId: number
  ) => void;
  onDeletePianoNotes: (noteIds: string[]) => void;
  onTransposePianoNotes: (noteIds: string[] | null, semitones: number) => void;
  onNudgePianoNotes: (noteIds: string[] | null, deltaSteps: number) => void;
  onClonePianoBarToAll: (sourceBar: number) => void;
  onClearPianoBar: (barIdx: number) => void;
  onLoadBassStarter: () => void;
  songChain: SongSection[];
  songTotalBars: number;
  currentSongSectionIdx: number;
  onAddSongSection: (patternId: string) => void;
  onUpdateSongRepeats: (sectionId: string, repeats: number) => void;
  onRemoveSongSection: (sectionId: string) => void;
  onMoveSongSection: (sectionId: string, direction: -1 | 1) => void;
  onBuild128BarTemplate: () => void;
  onSwitchToSongPlay: () => void;
  activeVoices: number;
  lcdPage: 'waveform' | 'filter' | 'matrix';
  onChangeLcdPage: (page: 'waveform' | 'filter' | 'matrix') => void;
  midiConnectedName: string | null;
  midiLearnMode: boolean;
  onToggleMidiLearnMode: () => void;
  armedMidiParam: MappableParamKey | null;
  onArmMidiParam: (paramId: MappableParamKey) => void;
  midiMappings: MidiLearnMap;
  midiChannelLock: boolean;
  onToggleMidiChannelLock: () => void;
  lastMidiEvent: LastMidiEventInfo | null;
  onSetManualMidiBinding: (paramId: MappableParamKey, cc: number, channel: number | null) => void;
  onClearMidiMapping: (paramId: MappableParamKey) => void;
  onClearAllMidiMappings: () => void;
  onLoadDefaultMidiMappings: () => void;
  qwertyEnabled: boolean;
  onToggleQwerty: () => void;
  onPanic: () => void;
  shellTheme: ShellTheme;
  onChangeShellTheme: (theme: ShellTheme) => void;
}

const CHROMATIC_KEYS = [
  { note: -12, label: 'C3', black: false },
  { note: -11, label: 'C#', black: true },
  { note: -10, label: 'D3', black: false },
  { note: -9, label: 'D#', black: true },
  { note: -8, label: 'E3', black: false },
  { note: -7, label: 'F3', black: false },
  { note: -6, label: 'F#', black: true },
  { note: -5, label: 'G3', black: false },
  { note: -4, label: 'G#', black: true },
  { note: -3, label: 'A3', black: false },
  { note: -2, label: 'A#', black: true },
  { note: -1, label: 'B3', black: false },
  { note: 0, label: 'C4', black: false },
  { note: 2, label: 'D4', black: false },
  { note: 4, label: 'E4', black: false },
  { note: 5, label: 'F4', black: false },
  { note: 7, label: 'G4', black: false },
];

type SeqEditorTab = 'pads' | 'piano' | 'song';

export const ProteusHardware: React.FC<ProteusHardwareProps> = ({
  params,
  onUpdateParam,
  onResetParams,
  activePreset,
  onOpenPresetBrowser,
  qLinkBank,
  onSelectQLinkBank,
  pads,
  selectedPadId,
  triggeredPadIds,
  onTriggerPad,
  onSelectPad,
  onQuickLoadPadFile,
  onOpenSampleLab,
  onOpenManual,
  onOpenSampleFinder,
  pattern,
  patterns,
  transport,
  currentStep,
  isPlaying,
  onToggleStep,
  onChangeBarCount,
  onCopyBarToAll,
  onLoadFactoryGroove,
  onClearPattern,
  melodicPadId,
  onChangeMelodicPadId,
  onPaintPianoNote,
  onDeletePianoNotes,
  onTransposePianoNotes,
  onNudgePianoNotes,
  onClonePianoBarToAll,
  onClearPianoBar,
  onLoadBassStarter,
  songChain,
  songTotalBars,
  currentSongSectionIdx,
  onAddSongSection,
  onUpdateSongRepeats,
  onRemoveSongSection,
  onMoveSongSection,
  onBuild128BarTemplate,
  onSwitchToSongPlay,
  activeVoices,
  lcdPage,
  onChangeLcdPage,
  midiConnectedName,
  midiLearnMode,
  onToggleMidiLearnMode,
  armedMidiParam,
  onArmMidiParam,
  midiMappings,
  midiChannelLock,
  onToggleMidiChannelLock,
  lastMidiEvent,
  onSetManualMidiBinding,
  onClearMidiMapping,
  onClearAllMidiMappings,
  onLoadDefaultMidiMappings,
  qwertyEnabled,
  onToggleQwerty,
  onPanic,
  shellTheme,
  onChangeShellTheme,
}) => {
  const theme = getThemeConfig(shellTheme);
  const isDarkFaceplate = theme.isDarkFaceplate;
  const shellClassName = theme.shellClass;

  const [viewBar, setViewBar] = useState<number>(0);
  const [followPlayhead, setFollowPlayhead] = useState<boolean>(true);
  const [seqTab, setSeqTab] = useState<SeqEditorTab>('pads');
  const [templatesOpen, setTemplatesOpen] = useState<boolean>(false);
  const [qLinkHelpOpen, setQLinkHelpOpen] = useState<boolean>(false);
  const [midiMatrixOpen, setMidiMatrixOpen] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<NoteRepeatMode>('off');
  const [ribbonPressed, setRibbonPressed] = useState<boolean>(false);
  const [ribbonPos, setRibbonPos] = useState<number>(0.5);
  const [heldPadId, setHeldPadId] = useState<number | null>(null);
  const quickSwapRef = React.useRef<HTMLInputElement | null>(null);

  const activePad = pads[selectedPadId] ?? pads[0];
  const visibleKnobs = QLINK_CONTROLS.filter((k) => k.bank === qLinkBank);
  const totalBars = pattern.barCount;
  const loadedCustomCount = pads.filter((p) => p.sourceOrigin !== 'factory').length;
  const mappedCcCount = Object.keys(midiMappings).length;

  const onTriggerPadRef = React.useRef(onTriggerPad);
  onTriggerPadRef.current = onTriggerPad;
  const ribbonPosRef = React.useRef(ribbonPos);
  ribbonPosRef.current = ribbonPos;

  const repeatActive =
    repeatMode === 'latch' || ribbonPressed || (repeatMode === 'hold' && heldPadId !== null);

  useEffect(() => {
    if (!repeatActive) return;
    const rate = REPEAT_RATES[params.repeatRateIdx] ?? REPEAT_RATES[3];
    const intervalMs = Math.max(24, (60 / transport.bpm) * rate.beats * 1000);
    const targetPad = heldPadId !== null ? heldPadId : selectedPadId;

    onTriggerPadRef.current(
      targetPad,
      112,
      0,
      (intervalMs / 1000) * 0.85,
      ribbonPosRef.current
    );
    const id = window.setInterval(() => {
      onTriggerPadRef.current(
        targetPad,
        112,
        0,
        (intervalMs / 1000) * 0.85,
        ribbonPosRef.current
      );
    }, intervalMs);

    return () => clearInterval(id);
  }, [
    repeatActive,
    params.repeatRateIdx,
    transport.bpm,
    heldPadId,
    selectedPadId,
  ]);

  useEffect(() => {
    if (heldPadId === null) return;
    const release = () => setHeldPadId(null);
    window.addEventListener('pointerup', release);
    return () => window.removeEventListener('pointerup', release);
  }, [heldPadId]);

  useEffect(() => {
    if (followPlayhead && isPlaying) {
      const nextBar = Math.floor(currentStep / 16);
      if (nextBar < totalBars) {
        setViewBar(nextBar);
      }
    }
  }, [followPlayhead, isPlaying, currentStep, totalBars]);

  useEffect(() => {
    if (viewBar >= totalBars) {
      setViewBar(Math.max(0, totalBars - 1));
    }
  }, [totalBars, viewBar]);

  const barOffset = viewBar * 16;

  // Classic MPC 4x4 layout: Pad 13..16 at top, Pad 1..4 at bottom
  const padRows = [
    [12, 13, 14, 15],
    [8, 9, 10, 11],
    [4, 5, 6, 7],
    [0, 1, 2, 3],
  ];

  return (
    <div className="space-y-6">
      {/* Main Anodized Hardware Rack Faceplate */}
      <section className="rounded-2xl bg-[#14171E] p-2 sm:p-3 border border-white/10 shadow-2xl">
        <div
          className={`rounded-xl px-4 py-4 sm:px-6 sm:py-5 border border-black/30 transition-colors ${shellClassName}`}
          style={{ color: theme.faceplateText }}
        >
          {/* Rack Screw Header & Silkscreen Branding */}
          <div
            className={`flex flex-wrap items-center justify-between gap-4 pb-4 border-b ${
              isDarkFaceplate ? 'border-black/35' : 'border-black/20'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-b from-slate-300 to-slate-600 border border-black/60 shadow-inner shrink-0" />
              <LuminaLogo
                variant={shellTheme}
                onSelectTheme={onChangeShellTheme}
                className="h-9 w-auto rounded shadow-sm shrink-0 cursor-pointer"
              />
              <div className="min-w-0">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <h1
                    className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight"
                    style={{ color: theme.faceplateText }}
                  >
                    PROTOZOA
                  </h1>
                  <span
                    className="text-xs font-mono font-bold tracking-wider"
                    style={{ color: isDarkFaceplate ? theme.accent : theme.faceplateMutedText, opacity: isDarkFaceplate ? 1 : 0.85 }}
                  >
                    8-VOICE SSM2044 SAMPLER
                  </span>
                </div>
                <p
                  className="text-xs font-medium truncate"
                  style={{ color: theme.faceplateMutedText, opacity: isDarkFaceplate ? 0.88 : 0.8 }}
                >
                  Lumina.Aerospace LLC · MPC OS 3.10.1+ ARMv7 · 27.7 kHz Drop-Sample &amp; ZDF Core
                </p>
              </div>
            </div>

            {/* Right Rack Header: Sound Navigator + Manual + Reset + Panic */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">

              <button
                type="button"
                onClick={onOpenPresetBrowser}
                className="w-[244px] h-9 inline-flex items-center justify-between gap-2 rounded-lg border px-3 text-left transition-opacity hover:opacity-90 shrink-0"
                style={{ backgroundColor: theme.bgLcdCard, borderColor: `${theme.secondary}80` }}
                title="Open Sound Navigator Preset & Drum Kit Directory (48 Programs)"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <ListMusic
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: theme.secondary }}
                  />
                  <span
                    className="font-mono text-xs font-bold truncate"
                    style={{ color: theme.secondary }}
                  >
                    #{String(activePreset.programNumber).padStart(2, '0')} {activePreset.name}
                  </span>
                </span>
                <span
                  className="text-[10px] font-mono font-bold shrink-0"
                  style={{ color: theme.accent }}
                >
                  BROWSE
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenManual}
                className={`h-9 w-[86px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  isDarkFaceplate
                    ? 'bg-black/30 hover:bg-black/45'
                    : 'bg-black/15 hover:bg-black/25'
                }`}
                style={{ color: theme.faceplateText }}
                title="Open Full Operator's Manual"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Manual
              </button>

              <button
                type="button"
                onClick={onResetParams}
                className={`h-9 w-[80px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isDarkFaceplate
                    ? 'bg-black/30 hover:bg-black/45'
                    : 'bg-black/15 hover:bg-black/25'
                }`}
                style={{ color: theme.faceplateText }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>

              <button
                type="button"
                onClick={onPanic}
                className="h-9 w-[122px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 border"
                style={{ backgroundColor: theme.bgLcdCard, color: theme.accent, borderColor: `${theme.primary}66` }}
                title="Stop all active voices"
              >
                <VolumeX className="w-3.5 h-3.5" />
                All Notes Off
              </button>

              <span className="hidden sm:inline-block w-3.5 h-3.5 rounded-full bg-gradient-to-b from-slate-300 to-slate-600 border border-black/60 shadow-inner ml-1 shrink-0" />
            </div>
          </div>

          {/* Center Faceplate: Backlit LCD + Q-Link Control Rows */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-3">
              <ProteusLcd
                presetName={activePreset.name}
                activePad={activePad}
                params={params}
                activeVoices={activeVoices}
                bpm={transport.bpm}
                swing={transport.swing}
                isPlaying={isPlaying}
                lcdPage={lcdPage}
                onChangeLcdPage={onChangeLcdPage}
                midiConnectedName={midiConnectedName}
                shellTheme={shellTheme}
              />

              {/* MPC Touchscreen Mode Switches directly under LCD (TUI.json P18-P26) */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 border ${
                  isDarkFaceplate ? 'bg-black/25 border-black/30' : 'bg-black/10 border-black/15'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateParam(
                        'resampleMode',
                        params.resampleMode === 'drop-sample' ? 'cubic-4pt' : 'drop-sample'
                      )
                    }
                    title="TUI Touchscreen Switch (P20) — toggles 80s Drop-Sample DAC vs 4-Point Cubic interpolation"
                    className="w-[144px] py-1 rounded font-mono text-[11px] font-semibold text-center whitespace-nowrap border transition-opacity hover:opacity-90"
                    style={{ backgroundColor: theme.bgLcdCard, color: theme.accent, borderColor: `${theme.primary}66` }}
                  >
                    {params.resampleMode === 'drop-sample' ? 'DROP-SAMPLE (E-II)' : '4-PT CUBIC'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateParam('loopMode', params.loopMode === 'off' ? 'forward' : 'off')
                    }
                    title="TUI Touchscreen Switch (P18) — toggles sample sustain looping"
                    className={`w-[104px] py-1 rounded font-mono text-[11px] font-semibold text-center whitespace-nowrap transition-colors border ${
                      params.loopMode !== 'off'
                        ? ''
                        : isDarkFaceplate
                        ? 'bg-black/30 hover:bg-black/45 border-transparent'
                        : 'bg-black/15 hover:bg-black/25 border-transparent'
                    }`}
                    style={
                      params.loopMode !== 'off'
                        ? { backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}70` }
                        : { color: theme.faceplateText }
                    }
                  >
                    LOOP: {params.loopMode === 'off' ? 'OFF' : 'FWD'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateParam('reverse', !params.reverse)}
                    title="TUI Touchscreen Switch (P19) — plays sample backwards"
                    className={`w-[78px] py-1 rounded font-mono text-[11px] font-semibold text-center whitespace-nowrap transition-colors border ${
                      params.reverse
                        ? ''
                        : isDarkFaceplate
                        ? 'bg-black/30 hover:bg-black/45 border-transparent'
                        : 'bg-black/15 hover:bg-black/25 border-transparent'
                    }`}
                    style={
                      params.reverse
                        ? { backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}70` }
                        : { color: theme.faceplateText }
                    }
                  >
                    REV: {params.reverse ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleQwerty}
                    className={`w-[120px] inline-flex items-center justify-center gap-1.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap transition-colors border ${
                      qwertyEnabled
                        ? ''
                        : isDarkFaceplate
                        ? 'bg-black/30 hover:bg-black/45 border-transparent'
                        : 'bg-black/15 hover:bg-black/25 border-transparent'
                    }`}
                    style={
                      qwertyEnabled
                        ? { backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}70` }
                        : { color: theme.faceplateText }
                    }
                  >
                    <Keyboard className="w-3.5 h-3.5 shrink-0" />
                    <span>QWERTY: {qwertyEnabled ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleMidiLearnMode}
                    title="Toggle MIDI Learn mode: click any knob (or parameter in CC Map) then move a hardware controller pot/fader"
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-mono font-bold whitespace-nowrap transition-all border ${
                      armedMidiParam ? 'animate-pulse' : ''
                    }`}
                    style={
                      midiLearnMode || armedMidiParam
                        ? {
                            backgroundColor: theme.gridAccent,
                            color: theme.gridAccentText,
                            borderColor: '#FFFFFFAA',
                            boxShadow: `0 0 10px ${theme.gridAccent}66`,
                          }
                        : isDarkFaceplate
                        ? { backgroundColor: 'rgba(0,0,0,0.35)', color: theme.faceplateText, borderColor: 'rgba(255,255,255,0.12)' }
                        : { backgroundColor: 'rgba(0,0,0,0.16)', color: theme.faceplateText, borderColor: 'rgba(0,0,0,0.2)' }
                    }
                  >
                    <Radio className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {armedMidiParam
                        ? `MOVE CC -> ${
                            MAPPABLE_SYNTH_PARAMS.find((p) => p.id === armedMidiParam)?.shortLabel ?? armedMidiParam
                          }`
                        : midiLearnMode
                        ? 'MIDI LEARN: ON'
                        : 'MIDI LEARN'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMidiMatrixOpen((v) => !v)}
                    title="Open full MIDI CC Mapping & Filter/Envelope Learn Matrix"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-mono font-bold whitespace-nowrap border transition-colors"
                    style={
                      midiMatrixOpen
                        ? { backgroundColor: theme.bgLcdCard, color: theme.accent, borderColor: `${theme.accent}99` }
                        : isDarkFaceplate
                        ? { backgroundColor: 'rgba(0,0,0,0.35)', color: theme.faceplateMutedText, borderColor: 'rgba(255,255,255,0.12)' }
                        : { backgroundColor: 'rgba(0,0,0,0.14)', color: theme.faceplateText, borderColor: 'rgba(0,0,0,0.2)' }
                    }
                  >
                    <SlidersHorizontal className="w-3 h-3 shrink-0" />
                    <span>CC MAP ({mappedCcCount})</span>
                  </button>

                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold whitespace-nowrap ml-0.5"
                    style={{ color: theme.faceplateMutedText, opacity: 0.9 }}
                    title={midiConnectedName ? `Connected: ${midiConnectedName}` : 'WebMIDI ready — plug in a USB MIDI controller'}
                  >
                    {midiConnectedName ? 'MIDI Linked' : 'WebMIDI Ready'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Section: 16 Hardware Q-Link Encoders (4 Banks x 4 Physical MPC Knobs = P00-P15) */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-2.5">
              <div
                className="flex items-center justify-between gap-2 text-[11px] font-bold px-0.5"
                style={{ color: theme.faceplateMutedText, opacity: 0.9 }}
              >
                <span className="truncate">MPC Q-LINK KNOBS (QL1–QL4 × 4 BANKS = P00–P15)</span>
                <button
                  type="button"
                  onClick={() => setQLinkHelpOpen((v) => !v)}
                  className="font-mono text-[10px] underline shrink-0 hover:opacity-100 opacity-85"
                >
                  {qLinkHelpOpen ? 'Hide Map' : 'Q-Link vs Buttons?'}
                </button>
              </div>

              {qLinkHelpOpen && (
                <div
                  className="rounded-lg border p-2.5 text-[11px] leading-relaxed"
                  style={{ backgroundColor: theme.bgLcdCard, borderColor: `${theme.secondary}70`, color: theme.textPrimary }}
                >
                  <strong>Hardware Q-Link Truth:</strong> Akai MPCs have <strong>4 physical rotary Q-Link knobs</strong> (Banks 1–4 = <code>P00–P15</code> above) plus a <strong>Touch Ribbon</strong> (<code>P27–P28</code> below). Enable <strong>MIDI LEARN</strong> (or click any <code>QL#</code> badge) to map any knob to an external MIDI CC controller.
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                {QLINK_ROW_NAMES.map((rowLabel, idx) => {
                  const bankId = idx as QLinkBankId;
                  const active = qLinkBank === bankId;
                  return (
                    <button
                      key={rowLabel}
                      type="button"
                      onClick={() => onSelectQLinkBank(bankId)}
                      className={`px-2.5 py-1.5 rounded-lg text-left text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                        active ? 'border shadow' : 'bg-black/35 text-slate-200 hover:bg-black/55 border border-transparent'
                      }`}
                      style={
                        active
                          ? { backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}88` }
                          : undefined
                      }
                    >
                      {rowLabel}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {visibleKnobs.map((ctrl) => {
                  const paramKey = isMappableParamKey(ctrl.id) ? ctrl.id : null;
                  const binding = paramKey ? midiMappings[paramKey] : undefined;
                  return (
                    <TactileKnob
                      key={ctrl.id}
                      size="md"
                      label={ctrl.label}
                      shortLabel={ctrl.shortLabel}
                      ccTag={`QL${ctrl.index + 1} · P${String(ctrl.bank * 4 + ctrl.index).padStart(2, '0')}`}
                      midiCc={binding?.cc ?? null}
                      midiChannel={binding?.channel ?? null}
                      midiLearnMode={midiLearnMode}
                      isMidiLearning={paramKey !== null && armedMidiParam === paramKey}
                      onArmMidiLearn={paramKey ? () => onArmMidiParam(paramKey) : undefined}
                      onClearMidiLearn={paramKey ? () => onClearMidiMapping(paramKey) : undefined}
                      value={Number(params[ctrl.id])}
                      min={ctrl.min}
                      max={ctrl.max}
                      step={ctrl.step}
                      unit={ctrl.unit}
                      curve={ctrl.curve}
                      defaultValue={Number(DEFAULT_PARAMS[ctrl.id])}
                      onChange={(val) => onUpdateParam(ctrl.id, val as SynthParams[typeof ctrl.id])}
                      theme={shellTheme}
                      knobAccent="default"
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Collapsible MIDI Learn Matrix & Full Filter/Envelope CC Mapper */}
          {midiMatrixOpen && (
            <div
              className="mt-4 rounded-xl border p-4 space-y-3 shadow-xl"
              style={{
                backgroundColor: theme.bgLcdCard,
                borderColor: `${theme.gridAccent}66`,
                color: theme.textPrimary,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className="font-mono text-xs font-extrabold tracking-wider uppercase"
                    style={{ color: theme.gridAccent }}
                  >
                    MIDI LEARN · FILTER, ENVELOPE &amp; SYNTH CC MATRIX
                  </span>
                  <span className="px-2 py-0.5 rounded bg-black/45 border border-white/10 font-mono text-[10px] text-slate-300 tabular-nums">
                    {lastMidiEvent
                      ? `LAST: ${lastMidiEvent.kind === 'cc' ? 'CC' : 'NOTE'} #${lastMidiEvent.data1} · VAL ${
                          lastMidiEvent.data2
                        } · CH ${lastMidiEvent.channel} (${lastMidiEvent.deviceName})`
                      : midiConnectedName
                      ? `CONNECTED: ${midiConnectedName} — TURN ANY KNOB`
                      : 'NO MIDI INPUT DETECTED YET (CAN STILL ASSIGN CCs BELOW)'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleMidiChannelLock}
                    className="px-2.5 py-1 rounded bg-black/45 hover:bg-black/65 border border-white/15 font-mono text-[10px] font-bold"
                    style={{ color: midiChannelLock ? theme.gridAccent : theme.textPrimary }}
                    title="Omni accepts CC from any MIDI channel (1–16); Lock records the exact source MIDI channel"
                  >
                    CH: {midiChannelLock ? 'LOCKED' : 'OMNI'}
                  </button>
                  <button
                    type="button"
                    onClick={onLoadDefaultMidiMappings}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded font-mono text-[10px] font-bold border"
                    style={{
                      backgroundColor: `${theme.primary}26`,
                      color: theme.accent,
                      borderColor: `${theme.primary}66`,
                    }}
                    title="Assign standard hardware synth CCs (Cutoff CC74, Reso CC71, Attack CC73, Release CC72, ModWheel CC1, etc.)"
                  >
                    <Sparkles className="w-3 h-3" />
                    Load Std CCs
                  </button>
                  <button
                    type="button"
                    onClick={onClearAllMidiMappings}
                    className="px-2.5 py-1 rounded bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 font-mono text-[10px] font-bold text-rose-200"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={() => setMidiMatrixOpen(false)}
                    className="p-1 rounded bg-black/40 hover:bg-black/65 text-slate-300"
                    title="Close MIDI CC Map"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {(
                  [
                    'Filter (SSM2044)',
                    'Envelopes (Amp & Filter)',
                    'LFO & Touch Ribbon',
                    'Sample & Pitch',
                    '12-Bit Grit & Output',
                  ] as MidiParamGroup[]
                ).map((groupName) => {
                  const groupDefs = MAPPABLE_SYNTH_PARAMS.filter((d) => d.group === groupName);
                  return (
                    <div
                      key={groupName}
                      className="rounded-lg bg-black/35 border border-white/10 p-2.5 space-y-1.5"
                    >
                      <div
                        className="font-mono text-[10px] font-bold uppercase tracking-wider pb-1 border-b border-white/10"
                        style={{ color: theme.secondary }}
                      >
                        {groupName}
                      </div>

                      <div className="space-y-1.5">
                        {groupDefs.map((def) => {
                          const binding = midiMappings[def.id];
                          const isArmed = armedMidiParam === def.id;
                          const val = Number(params[def.id]);
                          return (
                            <div
                              key={def.id}
                              className="flex items-center justify-between gap-2 text-[11px] py-0.5 px-1.5 rounded"
                              style={
                                isArmed
                                  ? {
                                      backgroundColor: `${theme.gridAccent}28`,
                                      outline: `1px solid ${theme.gridAccent}`,
                                    }
                                  : undefined
                              }
                            >
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-medium text-slate-200 truncate">
                                    {def.label}
                                  </span>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const delta = (def.max - def.min) * 0.04;
                                        const raw = Math.max(def.min, val - Math.max(def.step, delta));
                                        const snapped = Math.round(raw / def.step) * def.step;
                                        onUpdateParam(
                                          def.id,
                                          Number(Math.max(def.min, snapped).toFixed(4)) as SynthParams[typeof def.id]
                                        );
                                      }}
                                      className="w-4 h-4 rounded bg-white/5 hover:bg-white/15 font-mono text-[10px] leading-none text-slate-300 flex items-center justify-center"
                                      title={`Decrease ${def.label}`}
                                    >
                                      -
                                    </button>
                                    <span
                                      className="font-mono text-[10px] tabular-nums min-w-[46px] text-right"
                                      style={{ color: theme.accent }}
                                    >
                                      {formatParamDisplayValue(val, def)}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const delta = (def.max - def.min) * 0.04;
                                        const raw = Math.min(def.max, val + Math.max(def.step, delta));
                                        const snapped = Math.round(raw / def.step) * def.step;
                                        onUpdateParam(
                                          def.id,
                                          Number(Math.min(def.max, snapped).toFixed(4)) as SynthParams[typeof def.id]
                                        );
                                      }}
                                      className="w-4 h-4 rounded bg-white/5 hover:bg-white/15 font-mono text-[10px] leading-none text-slate-300 flex items-center justify-center"
                                      title={`Increase ${def.label}`}
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-black/60 overflow-hidden border border-white/5">
                                  <div
                                    className="h-full transition-all duration-75"
                                    style={{
                                      width: `${Math.max(
                                        0,
                                        Math.min(
                                          100,
                                          (def.curve === 'exp' && def.min > 0
                                            ? Math.log(Math.max(def.min, val) / def.min) / Math.log(def.max / def.min)
                                            : (val - def.min) / Math.max(0.0001, def.max - def.min)) * 100
                                        )
                                      )}%`,
                                      backgroundColor: binding ? theme.gridAccent : theme.primary,
                                    }}
                                  />
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <select
                                  aria-label={`CC number for ${def.label}`}
                                  value={binding ? String(binding.cc) : ''}
                                  onChange={(e) => {
                                    const raw = e.target.value;
                                    if (raw === '') {
                                      onClearMidiMapping(def.id);
                                    } else {
                                      onSetManualMidiBinding(def.id, Number(raw), binding?.channel ?? null);
                                    }
                                  }}
                                  className="w-[62px] bg-[#0B0E14] border border-white/15 rounded px-1 py-0.5 font-mono text-[10px] font-bold text-slate-200 outline-none"
                                  style={binding ? { borderColor: theme.gridAccent, color: theme.gridAccent } : undefined}
                                >
                                  <option value="">--</option>
                                  {Array.from({ length: 128 }, (_, ccIdx) => (
                                    <option key={ccIdx} value={String(ccIdx)}>
                                      CC {ccIdx}
                                    </option>
                                  ))}
                                </select>

                                <button
                                  type="button"
                                  onClick={() => onArmMidiParam(def.id)}
                                  className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold border transition-colors ${
                                    isArmed ? 'animate-pulse' : ''
                                  }`}
                                  style={
                                    isArmed
                                      ? {
                                          backgroundColor: theme.gridAccent,
                                          color: theme.gridAccentText,
                                          borderColor: '#FFFFFFAA',
                                        }
                                      : {
                                          backgroundColor: 'rgba(255,255,255,0.06)',
                                          color: theme.textPrimary,
                                          borderColor: 'rgba(255,255,255,0.15)',
                                        }
                                  }
                                >
                                  {isArmed ? 'WAIT...' : 'Learn'}
                                </button>

                                {binding && (
                                  <button
                                    type="button"
                                    onClick={() => onClearMidiMapping(def.id)}
                                    title={`Clear MIDI CC ${binding.cc}`}
                                    className="p-0.5 rounded text-slate-400 hover:text-rose-300"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MPC Touch Strip / Note-Repeat & Stutter Ribbon (P27-P28) */}
          <div className="mt-4">
            <MpcTouchRibbon
              bpm={transport.bpm}
              repeatMode={repeatMode}
              onChangeRepeatMode={setRepeatMode}
              repeatRateIdx={params.repeatRateIdx}
              onChangeRepeatRateIdx={(idx) => onUpdateParam('repeatRateIdx', idx)}
              stutterDepth={params.stutterDepth}
              onChangeStutterDepth={(d) => onUpdateParam('stutterDepth', d)}
              activePadLabel={`P${activePad.id + 1} ${activePad.label}`}
              ribbonPos={ribbonPos}
              onChangeRibbonPos={setRibbonPos}
              onRibbonPressChange={(pressed, pos) => {
                setRibbonPos(pos);
                setRibbonPressed(pressed);
              }}
              shellTheme={shellTheme}
              stutterMidiCc={midiMappings.stutterDepth?.cc ?? null}
              stutterMidiChannel={midiMappings.stutterDepth?.channel ?? null}
              midiLearnMode={midiLearnMode}
              isStutterMidiLearning={armedMidiParam === 'stutterDepth'}
              onArmStutterMidiLearn={() => onArmMidiParam('stutterDepth')}
              onClearStutterMidiLearn={() => onClearMidiMapping('stutterDepth')}
            />
          </div>

          {/* Chromatic Keystrip for Auditioning Active Sample Across Pitch (Fixed: Does NOT Detune Drum Pads) */}
          <div className={`mt-3 pt-3 border-t ${isDarkFaceplate ? 'border-black/35' : 'border-black/20'}`}>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span
                className="text-[11px] font-bold uppercase tracking-wider truncate"
                style={{ color: theme.faceplateMutedText, opacity: 0.9 }}
              >
                Chromatic Pitch Audition · Pad {activePad.id + 1} ({activePad.label})
                {activePad.zones && activePad.zones.length > 0 ? ` · ${activePad.zones.length} Keyzones` : ''}
              </span>
              <span
                className="text-[11px] font-mono whitespace-nowrap"
                style={{ color: theme.faceplateMutedText, opacity: 0.78 }}
              >
                Keys A–L play chromatic · Z–M / 1–8 trigger pads
              </span>
            </div>
            <div className="flex gap-1 overflow-x-auto pb-1">
              {CHROMATIC_KEYS.map((k) => (
                <button
                  key={k.note}
                  type="button"
                  onPointerDown={() => {
                    onTriggerPad(activePad.id, 112, k.note);
                  }}
                  className={`flex-1 min-w-[38px] h-10 rounded-md font-mono text-xs font-bold transition-transform active:translate-y-0.5 border ${
                    k.black
                      ? 'hover:opacity-85'
                      : 'bg-[#F8FAFC] text-[#0F172A] border-black/35 hover:bg-white'
                  }`}
                  style={
                    k.black
                      ? { backgroundColor: theme.bgLcdCard, color: theme.accent, borderColor: `${theme.primary}55` }
                      : undefined
                  }
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Split: 16 MPC Velocity Pads + 256-Step Sequencer / Piano Roll / Song Arranger */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: 4x4 MPC Velocity Pad Matrix */}
        <div className="xl:col-span-5 rounded-xl bg-[#131720] border border-white/10 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-100">
                16-Pad MPC Bank A
              </h2>
              <p className="text-xs text-slate-400">
                Click pad to trigger &amp; select · MIDI Notes 36–51
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenSampleFinder}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-mono font-bold whitespace-nowrap transition-opacity hover:opacity-90"
              style={{ backgroundColor: theme.bgLcdCard, borderColor: `${theme.secondary}70`, color: theme.secondary }}
            >
              <FolderSearch className="w-3.5 h-3.5" />
              <span>
                {loadedCustomCount > 0 ? `Locate Loaded (${loadedCustomCount})` : 'Sample Locator'}
              </span>
            </button>
          </div>

          {/* Active Pad Sample Source + 1-Click Swap Controls */}
          <input
            ref={quickSwapRef}
            type="file"
            accept="audio/*,.wav,.mp3,.ogg,.flac,.aif,.aiff,.sf2,.sfz,.iso"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                void onQuickLoadPadFile(activePad.id, f);
              }
              e.target.value = '';
            }}
            className="hidden"
          />
          <div className="mb-3 rounded-lg bg-[#0B0D11] border border-white/10 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="min-w-0 flex-1">
              <div className="font-mono text-slate-400 truncate">
                P{activePad.id + 1}:{' '}
                <strong
                  style={{ color: activePad.sourceOrigin !== 'factory' ? theme.secondary : theme.primary }}
                >
                  {activePad.label}
                </strong>
                <span className="text-slate-500 ml-1.5 tabular-nums">
                  ({activePad.buffer ? `${Math.round(activePad.buffer.duration * 1000)} ms` : 'Empty'})
                </span>
              </div>
              <div className="font-mono text-[10px] text-slate-500 truncate">
                Src: {activePad.sourceName}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => quickSwapRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-bold whitespace-nowrap transition-opacity hover:opacity-90"
                style={{ backgroundColor: theme.primary, color: theme.onPrimaryText }}
                title={`Replace sample on Pad ${activePad.id + 1} (.iso, .sf2, .sfz, .wav, .aif, .mp3, .ogg, .flac)`}
              >
                <Upload className="w-3 h-3" />
                Swap P{activePad.id + 1}
              </button>
              <button
                type="button"
                onClick={onOpenSampleLab}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/15 text-slate-200 text-[11px] font-semibold whitespace-nowrap"
                title="Import ISO/SF2/SFZ folders, Google Drive, or edit trim & loop"
              >
                <FolderOpen className="w-3 h-3" style={{ color: theme.secondary }} />
                ISO/SF2 Lab
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {padRows.map((row, rIdx) => (
              <div key={rIdx} className="grid grid-cols-4 gap-2.5">
                {row.map((padId) => {
                  const pad = pads[padId];
                  const isSelected = selectedPadId === padId;
                  const isHit = triggeredPadIds.includes(padId);
                  const isCustomSample = pad.sourceOrigin !== 'factory';
                  return (
                    <button
                      key={padId}
                      type="button"
                      onPointerDown={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const relY = 1 - Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
                        const velocity = Math.round(70 + relY * 57);
                        onSelectPad(padId);
                        if (repeatMode === 'hold') {
                          setHeldPadId(padId);
                        } else {
                          onTriggerPad(padId, velocity);
                        }
                      }}
                      className={`group relative h-20 rounded-lg p-2 text-left transition-colors select-none flex flex-col justify-between border ${
                        isHit || isSelected || isCustomSample
                          ? ''
                          : 'bg-[#1B202A] text-slate-200 border-white/10 hover:border-white/25 hover:bg-[#212734]'
                      }`}
                      style={
                        isHit
                          ? {
                              backgroundColor: theme.primary,
                              color: theme.onPrimaryText,
                              borderColor: theme.accent,
                              boxShadow: `0 0 18px ${theme.primary}88`,
                            }
                          : isSelected
                          ? {
                              backgroundColor: '#1E2430',
                              color: '#F1F5F9',
                              borderColor: theme.primary,
                            }
                          : isCustomSample
                          ? {
                              backgroundColor: theme.bgLcdCard,
                              color: '#F1F5F9',
                              borderColor: `${theme.secondary}80`,
                            }
                          : undefined
                      }
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`font-mono text-[10px] font-bold tabular-nums ${
                            isHit ? '' : 'text-slate-400'
                          }`}
                          style={isHit ? { color: theme.onPrimaryText } : undefined}
                        >
                          P{padId + 1}
                        </span>
                        <span
                          className="text-[10px] font-mono font-bold"
                          style={
                            isHit
                              ? { color: theme.onPrimaryText, opacity: 0.85 }
                              : isCustomSample
                              ? { color: theme.secondary }
                              : { color: theme.primary, opacity: 0.85 }
                          }
                        >
                          {pad.sourceOrigin === 'archive'
                            ? 'ARC'
                            : pad.sourceOrigin === 'sf2'
                            ? 'SF2'
                            : pad.sourceOrigin === 'sfz'
                            ? 'SFZ'
                            : pad.sourceOrigin === 'iso'
                            ? 'ISO'
                            : pad.sourceOrigin === 'drive'
                            ? 'DRV'
                            : pad.sourceOrigin === 'local'
                            ? 'WAV'
                            : pad.category}
                        </span>
                      </div>
                      <span className="text-xs font-semibold truncate w-full">{pad.label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Right: 256-Step Sequencer, Piano Roll MIDI Editor & 128+ Bar Song Arranger */}
        <div className="xl:col-span-7 rounded-xl bg-[#131720] border border-white/10 p-4 sm:p-5">
          {/* Header Row: Editor Mode Switch + Pattern Grooves */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-white/10">
            <div className="inline-flex items-center rounded-lg bg-[#0B0D11] border border-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setSeqTab('pads')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                  seqTab === 'pads' ? '' : 'text-slate-400 hover:text-slate-200'
                }`}
                style={
                  seqTab === 'pads'
                    ? { backgroundColor: theme.primary, color: theme.onPrimaryText }
                    : undefined
                }
              >
                <Grid className="w-3.5 h-3.5" />
                Drum Grid (16×256)
              </button>
              <button
                type="button"
                onClick={() => setSeqTab('piano')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                  seqTab === 'piano' ? '' : 'text-slate-400 hover:text-slate-200'
                }`}
                style={
                  seqTab === 'piano'
                    ? { backgroundColor: theme.secondary, color: theme.onSecondaryText }
                    : undefined
                }
              >
                <Piano className="w-3.5 h-3.5" />
                Piano Roll (Bass/Keys)
              </button>
              <button
                type="button"
                onClick={() => setSeqTab('song')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                  seqTab === 'song' ? '' : 'text-slate-400 hover:text-slate-200'
                }`}
                style={
                  seqTab === 'song'
                    ? { backgroundColor: theme.secondary, color: theme.onSecondaryText }
                    : undefined
                }
              >
                <Layers className="w-3.5 h-3.5" />
                Song Chain ({songTotalBars}B)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 relative">
              <button
                type="button"
                onClick={() => setTemplatesOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 whitespace-nowrap"
                title="Load a beat & groove template in any genre, or program your own from scratch"
              >
                <Disc3 className="w-3.5 h-3.5" style={{ color: theme.primary }} />
                <span>Templates</span>
              </button>

              {templatesOpen && (
                <div
                  className="absolute right-0 top-10 z-30 w-80 rounded-xl bg-[#0D1017] border shadow-2xl p-2 space-y-1"
                  style={{ borderColor: `${theme.primary}70` }}
                >
                  <div className="px-2 py-1 text-[10px] font-mono text-slate-400 border-b border-white/10 flex items-center justify-between">
                    <span>Beat &amp; Groove Templates ({GROOVE_TEMPLATES.length})</span>
                    <span style={{ color: theme.gridAccent }}>DRUMS + BASS</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-0.5 pr-1">
                    {GROOVE_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.idx}
                        type="button"
                        onClick={() => {
                          onLoadFactoryGroove(tpl.idx);
                          setTemplatesOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-[#1A202C] text-xs font-medium text-slate-200 hover:text-white transition-colors flex items-center justify-between gap-2"
                      >
                        <span className="truncate">{tpl.name}</span>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0 tabular-nums">
                          {tpl.genreTag} · {tpl.bpm}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="pt-1 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        onClearPattern();
                        setTemplatesOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-rose-500/20 text-xs font-medium text-rose-300 transition-colors"
                    >
                      Blank Canvas (Program Custom)
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onClearPattern}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-400 hover:text-slate-200 whitespace-nowrap"
              >
                Clear Pat {pattern.id}
              </button>
            </div>
          </div>

          {/* Stable 1–16 Bar Navigation Matrix (Never wraps or shifts height!) */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 pb-3 border-b border-white/10">
            <div className="grid grid-cols-8 gap-1 flex-1 min-w-[280px]">
              {Array.from({ length: 16 }, (_, b) => {
                const enabled = b < totalBars;
                const isViewing = viewBar === b;
                const isPlayBar = isPlaying && Math.floor(currentStep / 16) === b;
                return (
                  <button
                    key={b}
                    type="button"
                    disabled={!enabled}
                    onClick={() => setViewBar(b)}
                    className={`h-7 rounded font-mono text-[11px] font-bold transition-colors tabular-nums border ${
                      !enabled
                        ? 'bg-[#0B0D11]/50 text-slate-700 border-white/[0.03] cursor-not-allowed'
                        : isViewing || isPlayBar
                        ? ''
                        : 'bg-[#0B0D11] text-slate-400 border-white/10 hover:text-slate-200'
                    }`}
                    style={
                      !enabled
                        ? undefined
                        : isViewing
                        ? {
                            backgroundColor: theme.bgLcdCard,
                            color: theme.secondary,
                            borderColor: `${theme.secondary}AA`,
                          }
                        : isPlayBar
                        ? {
                            backgroundColor: `${theme.primary}33`,
                            color: theme.accent,
                            borderColor: `${theme.primary}88`,
                          }
                        : undefined
                    }
                  >
                    B{b + 1}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Variable Bar Length Stepper (1..16 Bars = 16..256 Steps) */}
              <div className="inline-flex items-center gap-1 bg-[#0B0D11] border border-white/10 rounded-md px-1.5 py-1">
                <button
                  type="button"
                  aria-label="Decrease Pattern Bars"
                  onClick={() => onChangeBarCount(Math.max(1, totalBars - 1))}
                  className="w-6 h-6 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-300"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span
                  className="w-[104px] text-center font-mono text-[11px] font-bold tabular-nums whitespace-nowrap"
                  style={{ color: theme.primary }}
                >
                  {totalBars} BAR · {pattern.stepCount} ST
                </span>
                <button
                  type="button"
                  aria-label="Increase Pattern Bars"
                  onClick={() => onChangeBarCount(Math.min(16, totalBars + 1))}
                  className="w-6 h-6 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-300"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setFollowPlayhead((f) => !f)}
                className={`w-[92px] py-1.5 rounded-md font-mono text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                  followPlayhead ? '' : 'bg-[#0B0D11] text-slate-400 border-white/10'
                }`}
                style={
                  followPlayhead
                    ? {
                        backgroundColor: theme.bgLcdCard,
                        color: theme.secondary,
                        borderColor: `${theme.secondary}70`,
                      }
                    : undefined
                }
              >
                Follow: {followPlayhead ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() => onCopyBarToAll(viewBar)}
                className="w-[96px] py-1.5 rounded-md bg-white/5 hover:bg-white/10 text-[11px] font-medium text-slate-300 whitespace-nowrap"
                title="Duplicate this bar across all active bars of the pattern"
              >
                Clone B{viewBar + 1} All
              </button>
            </div>
          </div>

          {/* Active Editor Surface (Fixed-Height Views -> Zero Shift) */}
          {seqTab === 'pads' && (
            <div className="h-[340px] overflow-y-auto overflow-x-auto rounded-lg border border-white/10 bg-[#0A0D12] p-2.5">
              <div className="min-w-[600px]">
                {/* Step header */}
                <div className="grid grid-cols-[132px_repeat(16,minmax(0,1fr))] gap-1 mb-1.5 items-center sticky top-0 bg-[#0A0D12] z-10 pb-1">
                  <span
                    className="text-[11px] font-mono font-bold"
                    style={{ color: theme.secondary }}
                  >
                    PAT {pattern.id} · B{viewBar + 1}/{totalBars}
                  </span>
                  {Array.from({ length: 16 }, (_, s) => {
                    const globalStep = barOffset + s;
                    const isHeaderPlay = isPlaying && currentStep === globalStep;
                    const isQuarterBeat = s % 4 === 0;
                    return (
                      <div
                        key={globalStep}
                        className={`text-center font-mono text-[10px] py-0.5 rounded tabular-nums ${
                          isHeaderPlay
                            ? 'font-bold'
                            : isQuarterBeat
                            ? 'font-bold'
                            : 'text-slate-500'
                        }`}
                        style={
                          isHeaderPlay
                            ? { backgroundColor: theme.gridAccent, color: theme.gridAccentText }
                            : isQuarterBeat
                            ? { color: theme.accent }
                            : undefined
                        }
                      >
                        {globalStep + 1}
                      </div>
                    );
                  })}
                </div>

                {/* Fixed 16 Pad Rows — clicking ANY pad never adds/removes DOM rows */}
                <div className="space-y-1">
                  {pads.map((pad) => {
                    const padId = pad.id;
                    const rowSteps = pattern.steps[padId]?.slice(barOffset, barOffset + 16) ?? [];
                    const rowVelocities = pattern.velocities?.[padId]?.slice(barOffset, barOffset + 16) ?? [];
                    const isSel = selectedPadId === padId;
                    const isMelodicOrStabPad = padId >= 8;
                    return (
                      <div
                        key={padId}
                        className={`grid grid-cols-[132px_repeat(16,minmax(0,1fr))] gap-1 items-center py-0.5 rounded ${
                          isSel ? 'bg-white/[0.05]' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectPad(padId);
                            onTriggerPad(padId, 110);
                          }}
                          className="flex items-center gap-1.5 px-2 py-1 text-left rounded hover:bg-white/5 truncate"
                        >
                          <span
                            className="font-mono text-[10px] font-bold shrink-0 w-6"
                            style={{
                              color:
                                pad.sourceOrigin !== 'factory'
                                  ? theme.gridAccent
                                  : isMelodicOrStabPad
                                  ? theme.accent
                                  : theme.primary,
                            }}
                          >
                            P{padId + 1}
                          </span>
                          <span className="text-xs font-medium text-slate-200 truncate">
                            {pad.label}
                          </span>
                        </button>

                        {Array.from({ length: 16 }, (_, localStepIdx) => {
                          const active = Boolean(rowSteps[localStepIdx]);
                          const vel = rowVelocities[localStepIdx] ?? 110;
                          const globalStepIdx = barOffset + localStepIdx;
                          const isPlayhead = isPlaying && currentStep === globalStepIdx;
                          const beatGroup = Math.floor(localStepIdx / 4) % 2 === 0;
                          const isBeatStart = localStepIdx % 4 === 0;
                          const isAccentHit = vel >= 117 || (isMelodicOrStabPad && active) || (localStepIdx === 0 && active);
                          const isGhostHit = vel < 92;

                          return (
                            <button
                              key={globalStepIdx}
                              type="button"
                              aria-label={`Pad ${padId + 1} Step ${globalStepIdx + 1}`}
                              onClick={() => onToggleStep(padId, globalStepIdx)}
                              className={`h-6 rounded-[4px] border transition-colors ${
                                active || isPlayhead
                                  ? 'hover:brightness-110'
                                  : beatGroup
                                  ? 'bg-[#1D2330] border-white/5 hover:border-white/20'
                                  : 'bg-[#161B24] border-white/5 hover:border-white/20'
                              }`}
                              style={
                                active
                                  ? isPlayhead
                                    ? {
                                        backgroundColor: theme.secondary,
                                        borderColor: '#FFFFFF',
                                        boxShadow: `0 0 11px ${theme.secondary}E0`,
                                      }
                                    : isAccentHit
                                    ? {
                                        backgroundColor: theme.gridAccent,
                                        borderColor: '#FFFFFF99',
                                        boxShadow: `0 0 7px ${theme.gridAccent}66`,
                                      }
                                    : isGhostHit
                                    ? {
                                        backgroundColor: `${theme.primary}7A`,
                                        borderColor: `${theme.secondary}88`,
                                      }
                                    : {
                                        backgroundColor: theme.primary,
                                        borderColor: `${theme.accent}AA`,
                                      }
                                  : isPlayhead
                                  ? {
                                      backgroundColor: `${theme.gridAccent}38`,
                                      borderColor: `${theme.gridAccent}AA`,
                                    }
                                  : isBeatStart
                                  ? {
                                      borderLeftColor: `${theme.gridAccent}55`,
                                    }
                                  : undefined
                              }
                            />
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {seqTab === 'piano' && (
            <PianoRollEditor
              pattern={pattern}
              viewBar={viewBar}
              barOffset={barOffset}
              currentStep={currentStep}
              isPlaying={isPlaying}
              pads={pads}
              melodicPadId={melodicPadId}
              onChangeMelodicPadId={onChangeMelodicPadId}
              onPaintNote={onPaintPianoNote}
              onDeleteNotes={onDeletePianoNotes}
              onTransposeNotes={onTransposePianoNotes}
              onNudgeNotes={onNudgePianoNotes}
              onAuditionNote={(padId, midiNote, gateSteps) => {
                const sixteenthSec = 60 / transport.bpm / 4;
                const rootMidi = pads[padId]?.rootMidiNote ?? 60;
                onTriggerPad(padId, 112, midiNote - rootMidi, gateSteps * sixteenthSec);
              }}
              onClonePianoBarToAll={onClonePianoBarToAll}
              onClearPianoBar={onClearPianoBar}
              onLoadBassStarter={onLoadBassStarter}
              shellTheme={shellTheme}
            />
          )}

          {seqTab === 'song' && (
            <SongArranger
              patterns={patterns}
              songChain={songChain}
              songTotalBars={songTotalBars}
              currentSongSectionIdx={currentSongSectionIdx}
              isPlayingSong={isPlaying && transport.mode === 'song'}
              onAddSection={onAddSongSection}
              onUpdateRepeats={onUpdateSongRepeats}
              onRemoveSection={onRemoveSongSection}
              onMoveSection={onMoveSongSection}
              onBuild128BarTemplate={onBuild128BarTemplate}
              onSwitchToSongPlay={onSwitchToSongPlay}
              shellTheme={shellTheme}
            />
          )}
        </div>
      </section>
    </div>
  );
};
