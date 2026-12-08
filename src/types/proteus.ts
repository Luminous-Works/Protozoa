export type WorkspaceView = 'instrument' | 'sample-lab' | 'archive' | 'manual' | 'export';

export type ShellTheme =
  | 'proteus-yellow'
  | 'mpc-red'
  | 'obsidian-amber'
  | 'cyan-laser'
  | 'emerald-phosphor'
  | 'violet-quantum';

export type QLinkBankId = 0 | 1 | 2 | 3;

export type LoopMode = 'off' | 'forward' | 'pingpong';

export type ResampleMode = 'drop-sample' | 'cubic-4pt';

export type QuantizationGrid = '1/8' | '1/16' | '1/32' | '1/64';

export type PresetCategory =
  | 'kit:'
  | 'bas:'
  | 'sub:'
  | 'hit:'
  | 'pad:'
  | 'led:'
  | 'syn:'
  | 'arp:'
  | 'vox:'
  | 'sfx:';

export type PresetKind = 'kit' | 'preset';

export interface KeyZoneSample {
  name: string;
  buffer: AudioBuffer;
  lokey: number;
  hikey: number;
  lovel: number;
  hivel: number;
  rootMidiNote: number;
  tuneCents: number;
  loopEnabled?: boolean;
  loopStart?: number;
  loopEnd?: number;
}

export interface SynthParams {
  // Control Row 1: Sample & Pitch
  tuneSemitones: number; // -24 .. +24
  fineCents: number; // -50 .. +50
  sampleStart: number; // 0 .. 0.95
  sampleEnd: number; // 0.05 .. 1.0
  loopStart: number; // 0 .. 0.95
  loopEnd: number; // 0.05 .. 1.0
  loopMode: LoopMode;
  reverse: boolean;

  // Control Row 2: 4-Pole SSM2044 ZDF Filter
  cutoffHz: number; // 40 .. 18000
  resonance: number; // 0 .. 0.95
  filterEnvAmt: number; // -1 .. +1
  keyTrack: number; // 0 .. 1

  // Control Row 3: Envelopes & Modulation
  ampAttack: number; // 0.001 .. 2.0 s
  ampDecay: number; // 0.02 .. 3.0 s
  ampSustain: number; // 0 .. 1
  ampRelease: number; // 0.01 .. 3.5 s
  filterAttack: number; // 0.001 .. 1.5 s
  filterDecay: number; // 0.02 .. 2.5 s
  lfoRateHz: number; // 0.1 .. 18 Hz
  lfoDepth: number; // 0 .. 1

  // Control Row 4: Emax 12-Bit Grit, Chorus & Output
  clockKHz: number; // 12 .. 44.1 (27.7kHz = E-II, 28kHz = Emax)
  bitCrushBits: number; // 8 .. 16 (12-bit default)
  resampleMode: ResampleMode;
  chorusMix: number; // 0 .. 1
  chorusRate: number; // 0.15 .. 3.5 Hz
  drive: number; // 0 .. 1
  masterGain: number; // 0 .. 2.0

  // MPC Touch Strip / Note Repeat & Stutter Ribbon (P27-P28)
  repeatRateIdx: number; // 0..6 (1/4 .. 1/64)
  stutterDepth: number; // 0..1 (Touch Ribbon gate & SSM2044 sweep depth)
}

export interface PadSlot {
  id: number; // 0..15
  label: string;
  midiNote: number; // 36..51 (MPC Bank A)
  category: 'Kick' | 'Snare' | 'Hat' | 'Perc' | 'Bass' | 'Chord' | 'Lead' | 'User';
  buffer: AudioBuffer | null;
  sourceName: string;
  sourceOrigin: 'factory' | 'local' | 'archive' | 'sf2' | 'sfz' | 'iso' | 'drive';
  trimStart: number; // 0..1
  trimEnd: number; // 0..1
  pitchOffset: number; // semitones
  level: number; // 0 .. 8.0
  pan: number; // -1..1
  chokeGroup: number; // 0 = none, 1 = hats
  rootMidiNote?: number; // Unity pitch MIDI note for sample (e.g., 36 = C2, 60 = C4)
  zones?: KeyZoneSample[]; // Multi-sample zones decoded from SFZ or SF2 Presets
}

export interface SynthPreset {
  id: string;
  programNumber: number;
  bankName: string;
  name: string;
  category: PresetCategory;
  kind: PresetKind;
  recommendedPadId: number;
  description: string;
  params: Partial<SynthParams>;
}

export interface PianoRollNote {
  id: string;
  step: number; // 0 .. 255
  midiNote: number; // 24 (C1) .. 84 (C6)
  durationSteps: number; // 1 .. 16
  velocity: number; // 1 .. 127
  targetPadId: number; // Which pad's sample timbre plays this melodic line
}

export interface SequencerPattern {
  id: string; // 'A' | 'B' | 'C' | 'D'
  name: string;
  barCount: number; // 1 .. 16
  stepCount: number; // barCount * 16 (16 .. 256)
  steps: boolean[][]; // [16 pads][256 steps]
  velocities: number[][]; // [16 pads][256 steps] 0..127
  pianoNotes: PianoRollNote[];
}

export interface SongSection {
  id: string;
  patternId: string; // 'A' | 'B' | 'C' | 'D'
  repeats: number; // 1 .. 16
  label: string;
}

export interface TransportState {
  bpm: number;
  swing: number; // 50..75
  mode: 'pattern' | 'song';
  activePatternId: string;
  metronome: boolean;
  quantization: QuantizationGrid;
}

export interface ImportedSampleItem {
  id: string;
  name: string;
  relativePath: string;
  folderGroup: string;
  origin: 'local' | 'zip' | 'archive' | 'sf2' | 'sfz' | 'iso' | 'drive';
  buffer: AudioBuffer;
  durationSec: number;
  sizeBytes: number;
  rootMidiNote?: number;
  zones?: KeyZoneSample[];
}

export interface FolderImportReport {
  decodedCount: number;
  sf2Count?: number;
  sfzCount?: number;
  isoCount?: number;
  skippedFormats: string[];
  failedFiles: string[];
  importedItems?: ImportedSampleItem[];
}

export interface ArchiveSearchItem {
  identifier: string;
  title: string;
  creator: string;
  description: string;
  mediatype: string;
  downloads: number;
  date: string;
  licenseUrl: string;
  archiveUrl: string;
}

export interface ArchiveAudioFile {
  name: string;
  title: string;
  format: string;
  sizeBytes: number;
  durationSec: number | null;
  streamUrl: string;
  directUrl: string;
}

export interface ArchiveItemDetail {
  identifier: string;
  title: string;
  creator: string;
  licenseUrl: string;
  archiveUrl: string;
  files: ArchiveAudioFile[];
}

export interface QLinkControlDef {
  bank: QLinkBankId;
  index: number; // 0..3 within row (total 16 Q-Links across 4 rows)
  id: keyof SynthParams;
  label: string;
  shortLabel: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  curve?: 'linear' | 'exp';
}

export interface NormalizeAllResult {
  scannedCount: number;
  normalizedCount: number;
  maxBoostDb: number;
  maxCutDb: number;
}
