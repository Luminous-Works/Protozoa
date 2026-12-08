import { KeyZoneSample } from '../types/proteus';

export interface SfzParsedProgram {
  name: string;
  sfzPath: string;
  regions: SfzRegionSpec[];
}

export interface SfzRegionSpec {
  samplePath: string;
  lokey: number;
  hikey: number;
  lovel: number;
  hivel: number;
  rootMidiNote: number;
  tuneCents: number;
  transpose: number;
  offsetSamples: number;
  endSamples: number;
  loopEnabled: boolean;
  loopStartSample: number;
  loopEndSample: number;
}

const NOTE_MAP: Record<string, number> = {
  c: 0,
  'c#': 1,
  db: 1,
  d: 2,
  'd#': 3,
  eb: 3,
  e: 4,
  f: 5,
  'f#': 6,
  gb: 6,
  g: 7,
  'g#': 8,
  ab: 8,
  a: 9,
  'a#': 10,
  bb: 10,
  b: 11,
};

export function parseSfzNoteValue(raw: string | undefined, fallback = 60): number {
  if (!raw) return fallback;
  const trimmed = raw.trim().toLowerCase();
  if (/^-?\d+$/.test(trimmed)) {
    return Math.max(0, Math.min(127, parseInt(trimmed, 10)));
  }
  const match = trimmed.match(/^([a-g][#b]?)(-?\d)$/);
  if (!match) return fallback;
  const semi = NOTE_MAP[match[1]];
  if (semi === undefined) return fallback;
  const octave = parseInt(match[2], 10);
  // MIDI standard: C4 = 60 -> (4 + 1) * 12 + 0 = 60
  return Math.max(0, Math.min(127, (octave + 1) * 12 + semi));
}

function stripSfzComments(text: string): string {
  // Remove /* ... */ block comments first, then // line comments
  const noBlock = text.replace(/\/\*[\s\S]*?\*\//g, '');
  return noBlock
    .split(/\r?\n/)
    .map((line) => {
      const idx = line.indexOf('//');
      return idx >= 0 ? line.slice(0, idx) : line;
    })
    .join('\n');
}

function parseOpcodesFromSection(body: string): Record<string, string> {
  const opcodes: Record<string, string> = {};
  const re = /([a-zA-Z0-9_]+)=/g;
  const matches: Array<{ key: string; valStart: number; keyStart: number }> = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) {
    matches.push({
      key: m[1].toLowerCase(),
      valStart: m.index + m[0].length,
      keyStart: m.index,
    });
  }

  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].valStart;
    const end = i + 1 < matches.length ? matches[i + 1].keyStart : body.length;
    const rawVal = body.slice(start, end).trim();
    opcodes[matches[i].key] = rawVal.replace(/^["']|["']$/g, '').trim();
  }
  return opcodes;
}

/**
 * Pure TypeScript SFZ instrument definition parser (<control>, <global>, <group>, <region>).
 */
export function parseSfzDefinition(sfzText: string, sfzPath: string): SfzParsedProgram {
  const clean = stripSfzComments(sfzText);
  const sectionRe = /<(control|global|group|region)>/gi;
  const headers: Array<{ tag: string; start: number; bodyStart: number }> = [];
  let hm: RegExpExecArray | null;
  while ((hm = sectionRe.exec(clean)) !== null) {
    headers.push({
      tag: hm[1].toLowerCase(),
      start: hm.index,
      bodyStart: hm.index + hm[0].length,
    });
  }

  let defaultPath = '';
  let globalOps: Record<string, string> = {};
  let groupOps: Record<string, string> = {};
  const regions: SfzRegionSpec[] = [];

  for (let i = 0; i < headers.length; i++) {
    const h = headers[i];
    const bodyEnd = i + 1 < headers.length ? headers[i + 1].start : clean.length;
    const ops = parseOpcodesFromSection(clean.slice(h.bodyStart, bodyEnd));

    if (h.tag === 'control') {
      if (ops.default_path) {
        defaultPath = ops.default_path.replace(/\\/g, '/');
      }
    } else if (h.tag === 'global') {
      globalOps = { ...globalOps, ...ops };
    } else if (h.tag === 'group') {
      groupOps = { ...ops };
    } else if (h.tag === 'region') {
      const merged = { ...globalOps, ...groupOps, ...ops };
      const rawSample = merged.sample;
      if (!rawSample) continue;

      const normalizedSample = rawSample.replace(/\\/g, '/');
      const fullRelativeSample = defaultPath
        ? `${defaultPath.replace(/\/$/, '')}/${normalizedSample.replace(/^\//, '')}`
        : normalizedSample;

      const keyNote = merged.key ? parseSfzNoteValue(merged.key, 60) : null;
      const lokey = keyNote !== null ? keyNote : parseSfzNoteValue(merged.lokey, 0);
      const hikey = keyNote !== null ? keyNote : parseSfzNoteValue(merged.hikey, 127);
      const rootMidiNote =
        keyNote !== null
          ? keyNote
          : parseSfzNoteValue(merged.pitch_keycenter, Math.round((lokey + hikey) / 2));

      const lovel = merged.lovel ? Math.max(0, Math.min(127, parseInt(merged.lovel, 10) || 0)) : 0;
      const hivel = merged.hivel ? Math.max(0, Math.min(127, parseInt(merged.hivel, 10) || 127)) : 127;

      const loopMode = (merged.loop_mode || '').toLowerCase();
      const loopEnabled = loopMode === 'loop_continuous' || loopMode === 'loop_sustain';
      const loopStartSample = Math.max(0, parseInt(merged.loop_start || '0', 10) || 0);
      const loopEndSample = Math.max(0, parseInt(merged.loop_end || '0', 10) || 0);
      const offsetSamples = Math.max(0, parseInt(merged.offset || '0', 10) || 0);
      const endSamples = Math.max(0, parseInt(merged.end || '0', 10) || 0);
      const tuneCents = parseFloat(merged.tune || '0') || 0;
      const transpose = parseInt(merged.transpose || '0', 10) || 0;

      regions.push({
        samplePath: fullRelativeSample,
        lokey,
        hikey,
        lovel,
        hivel,
        rootMidiNote,
        tuneCents,
        transpose,
        offsetSamples,
        endSamples,
        loopEnabled,
        loopStartSample,
        loopEndSample,
      });
    }
  }

  const baseName = sfzPath.split('/').pop()?.replace(/\.sfz$/i, '') || 'SFZ Instrument';
  return {
    name: baseName,
    sfzPath,
    regions,
  };
}

function normalizePathKey(p: string): string {
  return p.replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase();
}

/**
 * Matches decoded AudioBuffers from a folder or ZIP map against SFZ regions.
 */
export function resolveSfzKeyZones(
  program: SfzParsedProgram,
  decodedByPath: Map<string, AudioBuffer>
): KeyZoneSample[] {
  const normLookup = new Map<string, AudioBuffer>();
  const baseLookup = new Map<string, AudioBuffer>();

  for (const [k, buf] of decodedByPath.entries()) {
    const nk = normalizePathKey(k);
    normLookup.set(nk, buf);
    const base = nk.split('/').pop() || nk;
    if (!baseLookup.has(base)) {
      baseLookup.set(base, buf);
    }
  }

  const sfzDirParts = normalizePathKey(program.sfzPath).split('/');
  sfzDirParts.pop();
  const sfzDir = sfzDirParts.join('/');

  const zones: KeyZoneSample[] = [];
  for (const reg of program.regions) {
    const cleanRel = normalizePathKey(reg.samplePath);
    const dirCandidate = sfzDir ? `${sfzDir}/${cleanRel}` : cleanRel;
    const baseCandidate = cleanRel.split('/').pop() || cleanRel;

    const buffer =
      normLookup.get(dirCandidate) ??
      normLookup.get(cleanRel) ??
      Array.from(normLookup.entries()).find(([p]) => p.endsWith(`/${cleanRel}`))?.[1] ??
      baseLookup.get(baseCandidate);

    if (!buffer) continue;

    const totalLen = Math.max(1, buffer.length);
    const loopStart = reg.loopStartSample > 0 ? Math.min(0.95, reg.loopStartSample / totalLen) : 0.15;
    const loopEnd =
      reg.loopEndSample > reg.loopStartSample
        ? Math.min(1, reg.loopEndSample / totalLen)
        : 0.85;

    zones.push({
      name: baseCandidate.replace(/\.[^.]+$/, ''),
      buffer,
      lokey: reg.lokey,
      hikey: reg.hikey,
      lovel: reg.lovel,
      hivel: reg.hivel,
      rootMidiNote: reg.rootMidiNote,
      tuneCents: reg.tuneCents + reg.transpose * 100,
      loopEnabled: reg.loopEnabled,
      loopStart,
      loopEnd,
    });
  }

  return zones;
}
