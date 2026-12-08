import { SynthParams } from '../types/proteus';

export type MappableParamKey =
  | 'cutoffHz'
  | 'resonance'
  | 'filterEnvAmt'
  | 'keyTrack'
  | 'ampAttack'
  | 'ampDecay'
  | 'ampSustain'
  | 'ampRelease'
  | 'filterAttack'
  | 'filterDecay'
  | 'lfoRateHz'
  | 'lfoDepth'
  | 'stutterDepth'
  | 'tuneSemitones'
  | 'fineCents'
  | 'sampleStart'
  | 'sampleEnd'
  | 'clockKHz'
  | 'bitCrushBits'
  | 'chorusMix'
  | 'chorusRate'
  | 'drive'
  | 'masterGain';

export type MidiParamGroup =
  | 'Filter (SSM2044)'
  | 'Envelopes (Amp & Filter)'
  | 'LFO & Touch Ribbon'
  | 'Sample & Pitch'
  | '12-Bit Grit & Output';

export interface MappableParamDef {
  id: MappableParamKey;
  label: string;
  shortLabel: string;
  group: MidiParamGroup;
  min: number;
  max: number;
  step: number;
  unit: string;
  curve?: 'linear' | 'exp';
  defaultCc: number;
}

export interface MidiCCBinding {
  cc: number; // 0..127
  channel: number | null; // null = Omni (1..16), 0..15 = locked MIDI channel
}

export type MidiLearnMap = Partial<Record<MappableParamKey, MidiCCBinding>>;

export interface LastMidiEventInfo {
  kind: 'cc' | 'note';
  channel: number; // 1..16
  data1: number; // CC# or Note#
  data2: number; // Value or Velocity
  deviceName: string;
  timestamp: number;
}

export const MIDI_LEARN_STORAGE_KEY = 'protozoa.midiLearnMappings.v1';

export const MAPPABLE_SYNTH_PARAMS: MappableParamDef[] = [
  // Filter (SSM2044)
  { id: 'cutoffHz', label: 'SSM2044 Cutoff', shortLabel: 'CUTOFF', group: 'Filter (SSM2044)', min: 40, max: 18000, step: 10, unit: 'Hz', curve: 'exp', defaultCc: 74 },
  { id: 'resonance', label: '4-Pole Resonance', shortLabel: 'RESO', group: 'Filter (SSM2044)', min: 0, max: 0.94, step: 0.01, unit: '%', defaultCc: 71 },
  { id: 'filterEnvAmt', label: 'Filter Env Depth', shortLabel: 'ENV', group: 'Filter (SSM2044)', min: -1, max: 1, step: 0.01, unit: '%', defaultCc: 79 },
  { id: 'keyTrack', label: 'Key Tracking', shortLabel: 'KTRK', group: 'Filter (SSM2044)', min: 0, max: 1, step: 0.01, unit: '%', defaultCc: 85 },

  // Envelopes (Amp & Filter)
  { id: 'ampAttack', label: 'Amp Attack', shortLabel: 'ATK', group: 'Envelopes (Amp & Filter)', min: 0.001, max: 1.5, step: 0.005, unit: 's', curve: 'exp', defaultCc: 73 },
  { id: 'ampDecay', label: 'Amp Decay', shortLabel: 'DEC', group: 'Envelopes (Amp & Filter)', min: 0.02, max: 2.5, step: 0.01, unit: 's', defaultCc: 75 },
  { id: 'ampSustain', label: 'Amp Sustain', shortLabel: 'SUS', group: 'Envelopes (Amp & Filter)', min: 0, max: 1, step: 0.01, unit: '%', defaultCc: 76 },
  { id: 'ampRelease', label: 'Amp Release', shortLabel: 'REL', group: 'Envelopes (Amp & Filter)', min: 0.01, max: 3.0, step: 0.01, unit: 's', defaultCc: 72 },
  { id: 'filterAttack', label: 'Filter Attack', shortLabel: 'FATK', group: 'Envelopes (Amp & Filter)', min: 0.001, max: 1.5, step: 0.005, unit: 's', curve: 'exp', defaultCc: 77 },
  { id: 'filterDecay', label: 'Filter Decay', shortLabel: 'FDEC', group: 'Envelopes (Amp & Filter)', min: 0.02, max: 2.5, step: 0.01, unit: 's', defaultCc: 78 },

  // LFO & Touch Ribbon
  { id: 'lfoRateHz', label: 'LFO Rate', shortLabel: 'LFO', group: 'LFO & Touch Ribbon', min: 0.1, max: 16, step: 0.1, unit: 'Hz', defaultCc: 16 },
  { id: 'lfoDepth', label: 'LFO Depth (Mod)', shortLabel: 'LMOD', group: 'LFO & Touch Ribbon', min: 0, max: 1, step: 0.01, unit: '%', defaultCc: 1 },
  { id: 'stutterDepth', label: 'Ribbon Stutter Depth', shortLabel: 'STUT', group: 'LFO & Touch Ribbon', min: 0, max: 1, step: 0.02, unit: '%', defaultCc: 17 },

  // Sample & Pitch
  { id: 'tuneSemitones', label: 'Coarse Tune', shortLabel: 'TUNE', group: 'Sample & Pitch', min: -24, max: 24, step: 1, unit: 'st', defaultCc: 18 },
  { id: 'fineCents', label: 'Fine Detune', shortLabel: 'FINE', group: 'Sample & Pitch', min: -50, max: 50, step: 1, unit: 'ct', defaultCc: 19 },
  { id: 'sampleStart', label: 'Sample Start', shortLabel: 'START', group: 'Sample & Pitch', min: 0, max: 0.9, step: 0.01, unit: '%', defaultCc: 20 },
  { id: 'sampleEnd', label: 'Sample End', shortLabel: 'END', group: 'Sample & Pitch', min: 0.1, max: 1, step: 0.01, unit: '%', defaultCc: 21 },

  // 12-Bit Grit & Output
  { id: 'clockKHz', label: 'DAC Sample Clock', shortLabel: 'CLOCK', group: '12-Bit Grit & Output', min: 12, max: 44.1, step: 0.1, unit: 'kHz', defaultCc: 22 },
  { id: 'bitCrushBits', label: 'Compand Depth', shortLabel: 'BITS', group: '12-Bit Grit & Output', min: 8, max: 16, step: 1, unit: 'bit', defaultCc: 23 },
  { id: 'chorusMix', label: 'Stereo Chorus', shortLabel: 'CHOR', group: '12-Bit Grit & Output', min: 0, max: 1, step: 0.01, unit: '%', defaultCc: 93 },
  { id: 'chorusRate', label: 'Chorus Rate', shortLabel: 'CHRT', group: '12-Bit Grit & Output', min: 0.15, max: 3.5, step: 0.05, unit: 'Hz', defaultCc: 94 },
  { id: 'drive', label: 'SSM Saturation', shortLabel: 'DRIVE', group: '12-Bit Grit & Output', min: 0, max: 1, step: 0.01, unit: '%', defaultCc: 24 },
  { id: 'masterGain', label: 'Master Volume', shortLabel: 'MASTER', group: '12-Bit Grit & Output', min: 0, max: 2.0, step: 0.02, unit: '%', defaultCc: 7 },
];

export const MAPPABLE_PARAM_BY_ID: Partial<Record<keyof SynthParams, MappableParamDef>> = Object.fromEntries(
  MAPPABLE_SYNTH_PARAMS.map((def) => [def.id, def])
);

export function isMappableParamKey(key: keyof SynthParams): key is MappableParamKey {
  return Boolean(MAPPABLE_PARAM_BY_ID[key]);
}

export function scaleMidiValueToParam(ccValue: number, def: MappableParamDef): number {
  const norm = Math.max(0, Math.min(1, ccValue / 127));
  let raw: number;
  if (def.curve === 'exp' && def.min > 0) {
    raw = def.min * Math.pow(def.max / def.min, norm);
  } else {
    raw = def.min + norm * (def.max - def.min);
  }
  const snapped = def.step > 0 ? Math.round(raw / def.step) * def.step : raw;
  return Number(Math.max(def.min, Math.min(def.max, snapped)).toFixed(4));
}

export function buildStandardMidiCCDefaults(): MidiLearnMap {
  const map: MidiLearnMap = {};
  for (const def of MAPPABLE_SYNTH_PARAMS) {
    map[def.id] = { cc: def.defaultCc, channel: null };
  }
  return map;
}

export function loadMidiLearnMappings(): MidiLearnMap {
  try {
    const raw = window.localStorage.getItem(MIDI_LEARN_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: MidiLearnMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (!isMappableParamKey(k as keyof SynthParams)) continue;
      if (!v || typeof v !== 'object') continue;
      const rec = v as { cc?: unknown; channel?: unknown };
      if (typeof rec.cc === 'number' && Number.isInteger(rec.cc) && rec.cc >= 0 && rec.cc <= 127) {
        const ch =
          rec.channel === null ||
          (typeof rec.channel === 'number' && Number.isInteger(rec.channel) && rec.channel >= 0 && rec.channel <= 15)
            ? (rec.channel as number | null)
            : null;
        clean[k as MappableParamKey] = { cc: rec.cc, channel: ch };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveMidiLearnMappings(map: MidiLearnMap): void {
  try {
    window.localStorage.setItem(MIDI_LEARN_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function formatParamDisplayValue(val: number, def: MappableParamDef): string {
  if (def.unit === '%' && def.max <= 10) return `${Math.round(val * 100)}%`;
  if (def.unit === 'Hz' && val >= 1000) return `${(val / 1000).toFixed(1)}kHz`;
  const decimals = def.step >= 1 ? 0 : def.step >= 0.05 ? 2 : 3;
  const numStr = decimals === 0 ? `${Math.round(val)}` : val.toFixed(decimals);
  return `${numStr}${def.unit ? ` ${def.unit}` : ''}`;
}
