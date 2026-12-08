import { KeyZoneSample } from '../types/proteus';

export interface Sf2PresetGroup {
  bank: number;
  program: number;
  name: string;
  zones: KeyZoneSample[];
}

export interface Sf2SampleAsset {
  name: string;
  sampleRate: number;
  rootMidiNote: number;
  tuneCents: number;
  loopStartFrac: number;
  loopEndFrac: number;
  hasLoop: boolean;
  buffer: AudioBuffer;
  presetName?: string;
}

export interface Sf2ParseResult {
  bankName: string;
  samples: Sf2SampleAsset[];
  presets: Sf2PresetGroup[];
  skippedCount: number;
}

interface ShdrRaw {
  name: string;
  start: number;
  end: number;
  startLoop: number;
  endLoop: number;
  sampleRate: number;
  originalPitch: number;
  correction: number;
  sampleLink: number;
  sampleType: number;
}

interface BagRaw {
  genNdx: number;
  modNdx: number;
}

interface GenRaw {
  oper: number;
  amount: number;
}

interface PhdrRaw {
  name: string;
  preset: number;
  bank: number;
  bagNdx: number;
}

interface InstRaw {
  name: string;
  bagNdx: number;
}

function readAscii(view: DataView, offset: number, maxLen: number): string {
  let out = '';
  for (let i = 0; i < maxLen && offset + i < view.byteLength; i++) {
    const code = view.getUint8(offset + i);
    if (code === 0) break;
    if (code >= 32 && code <= 126) {
      out += String.fromCharCode(code);
    }
  }
  return out.trim();
}

function readFourCC(view: DataView, offset: number): string {
  return String.fromCharCode(
    view.getUint8(offset),
    view.getUint8(offset + 1),
    view.getUint8(offset + 2),
    view.getUint8(offset + 3)
  );
}

/**
 * Linearly resamples mono Float32Array when an SF2 sample rate is outside Web Audio bounds.
 */
function createAudioBufferSafe(
  ctx: AudioContext,
  pcmFloat: Float32Array,
  sampleRate: number
): AudioBuffer {
  const validRate = Number.isFinite(sampleRate) && sampleRate > 0 ? sampleRate : 44100;
  if (validRate >= 8000 && validRate <= 192000) {
    const buf = ctx.createBuffer(1, pcmFloat.length, validRate);
    buf.getChannelData(0).set(pcmFloat);
    return buf;
  }

  // Resample to 44100 Hz cleanly
  const targetRate = 44100;
  const ratio = targetRate / validRate;
  const targetLen = Math.max(64, Math.round(pcmFloat.length * ratio));
  const buf = ctx.createBuffer(1, targetLen, targetRate);
  const dst = buf.getChannelData(0);
  for (let i = 0; i < targetLen; i++) {
    const srcPos = i / ratio;
    const i0 = Math.floor(srcPos);
    const i1 = Math.min(pcmFloat.length - 1, i0 + 1);
    const frac = srcPos - i0;
    dst[i] = pcmFloat[i0] * (1 - frac) + pcmFloat[i1] * frac;
  }
  return buf;
}

/**
 * Pure TypeScript RIFF SoundFont 2 (.sf2) binary parser & PCM sample extractor.
 * Supports 16-bit (and 24-bit sm24) PCM `smpl` pools, `shdr` loop/pitch headers,
 * and `phdr`/`inst`/`igen` multi-zone key mappings.
 */
export function parseSf2ArrayBuffer(
  arrayBuffer: ArrayBuffer,
  ctx: AudioContext,
  fileName: string,
  maxSamples = 220
): Sf2ParseResult {
  const view = new DataView(arrayBuffer);
  if (view.byteLength < 12) {
    throw new Error(`${fileName}: File too small to be a valid SF2 SoundFont.`);
  }

  const riff = readFourCC(view, 0);
  const form = readFourCC(view, 8);
  if (riff !== 'RIFF' || form !== 'sfbk') {
    throw new Error(`${fileName}: Missing RIFF/sfbk header.`);
  }

  interface ChunkSlice {
    offset: number;
    length: number;
  }

  let bankName = fileName.replace(/\.sf2$/i, '');
  let smplOffset = 0;
  let smplLength = 0;
  let sm24Offset = 0;
  let sm24Length = 0;
  const chunks: Record<string, ChunkSlice | undefined> = {};

  const parseListChunks = (start: number, end: number) => {
    let pos = start;
    while (pos + 8 <= end && pos + 8 <= view.byteLength) {
      const id = readFourCC(view, pos);
      const size = view.getUint32(pos + 4, true);
      const dataStart = pos + 8;
      const paddedSize = size + (size % 2);
      const nextPos = dataStart + paddedSize;

      if (id === 'LIST' && dataStart + 4 <= view.byteLength) {
        const listType = readFourCC(view, dataStart);
        if (listType === 'INFO' || listType === 'sdta' || listType === 'pdta') {
          parseListChunks(dataStart + 4, Math.min(end, nextPos));
        }
      } else if (id === 'INAM') {
        const parsedName = readAscii(view, dataStart, Math.min(size, 64));
        if (parsedName) bankName = parsedName;
      } else if (id === 'smpl') {
        smplOffset = dataStart;
        smplLength = Math.min(size, view.byteLength - dataStart);
      } else if (id === 'sm24') {
        sm24Offset = dataStart;
        sm24Length = Math.min(size, view.byteLength - dataStart);
      } else if (
        id === 'shdr' ||
        id === 'phdr' ||
        id === 'pbag' ||
        id === 'pgen' ||
        id === 'inst' ||
        id === 'ibag' ||
        id === 'igen'
      ) {
        chunks[id] = { offset: dataStart, length: Math.min(size, view.byteLength - dataStart) };
      }

      if (nextPos <= pos) break;
      pos = nextPos;
    }
  };

  parseListChunks(12, view.byteLength);

  const shdrSlice = chunks.shdr;
  const phdrSlice = chunks.phdr;
  const pbagSlice = chunks.pbag;
  const pgenSlice = chunks.pgen;
  const instSlice = chunks.inst;
  const ibagSlice = chunks.ibag;
  const igenSlice = chunks.igen;

  if (!smplLength || !shdrSlice) {
    throw new Error(`${fileName}: Missing SoundFont sample pool (smpl/shdr).`);
  }

  // Parse shdr (46 bytes each)
  const shdrs: ShdrRaw[] = [];
  const shdrRecSize = 46;
  const shdrCount = Math.floor(shdrSlice.length / shdrRecSize);
  for (let i = 0; i < shdrCount; i++) {
    const o = shdrSlice.offset + i * shdrRecSize;
    const name = readAscii(view, o, 20);
    const start = view.getUint32(o + 20, true);
    const end = view.getUint32(o + 24, true);
    const startLoop = view.getUint32(o + 28, true);
    const endLoop = view.getUint32(o + 32, true);
    const sampleRate = view.getUint32(o + 36, true);
    const originalPitch = view.getUint8(o + 40);
    const correction = view.getInt8(o + 41);
    const sampleLink = view.getUint16(o + 42, true);
    const sampleType = view.getUint16(o + 44, true);
    shdrs.push({
      name: name || `SF2 Sample ${i + 1}`,
      start,
      end,
      startLoop,
      endLoop,
      sampleRate: sampleRate || 44100,
      originalPitch,
      correction,
      sampleLink,
      sampleType,
    });
  }

  // Exclude terminal EOS record
  const validShdrs = shdrs.slice(0, Math.max(0, shdrs.length - 1));
  const totalSmplSamples = Math.floor(smplLength / 2);
  const has24Bit = sm24Length >= totalSmplSamples;

  const decodedBufferByShdrIdx = new Map<number, Sf2SampleAsset>();
  const samples: Sf2SampleAsset[] = [];
  let skippedCount = 0;

  for (let i = 0; i < validShdrs.length; i++) {
    if (samples.length >= maxSamples) {
      skippedCount += validShdrs.length - i;
      break;
    }
    const hdr = validShdrs[i];
    // Skip ROM samples (bit 15 = 0x8000) or invalid offsets
    if ((hdr.sampleType & 0x8000) !== 0 || hdr.end <= hdr.start + 16 || hdr.start >= totalSmplSamples) {
      skippedCount++;
      continue;
    }

    const endIdx = Math.min(hdr.end, totalSmplSamples);
    const frameCount = endIdx - hdr.start;
    if (frameCount < 32) {
      skippedCount++;
      continue;
    }

    const pcm = new Float32Array(frameCount);
    for (let f = 0; f < frameCount; f++) {
      const sampleIdx = hdr.start + f;
      const hi16 = view.getInt16(smplOffset + sampleIdx * 2, true);
      if (has24Bit) {
        const lo8 = view.getUint8(sm24Offset + sampleIdx);
        const val24 = (hi16 << 8) | lo8;
        pcm[f] = val24 / 8388608;
      } else {
        pcm[f] = hi16 / 32768;
      }
    }

    const buffer = createAudioBufferSafe(ctx, pcm, hdr.sampleRate);
    const rootMidiNote = hdr.originalPitch <= 127 ? hdr.originalPitch : 60;
    const hasLoop =
      hdr.endLoop > hdr.startLoop + 16 &&
      hdr.startLoop >= hdr.start &&
      hdr.endLoop <= endIdx;
    const loopStartFrac = hasLoop ? Math.max(0, (hdr.startLoop - hdr.start) / frameCount) : 0;
    const loopEndFrac = hasLoop ? Math.min(1, (hdr.endLoop - hdr.start) / frameCount) : 1;

    const asset: Sf2SampleAsset = {
      name: hdr.name,
      sampleRate: buffer.sampleRate,
      rootMidiNote,
      tuneCents: hdr.correction,
      loopStartFrac,
      loopEndFrac,
      hasLoop,
      buffer,
    };
    decodedBufferByShdrIdx.set(i, asset);
    samples.push(asset);
  }

  // Optionally reconstruct SF2 Presets -> Instruments -> Key Zones
  const presets: Sf2PresetGroup[] = [];
  if (phdrSlice && pbagSlice && pgenSlice && instSlice && ibagSlice && igenSlice) {
    const parseBags = (slice: { offset: number; length: number }): BagRaw[] => {
      const out: BagRaw[] = [];
      const count = Math.floor(slice.length / 4);
      for (let i = 0; i < count; i++) {
        out.push({
          genNdx: view.getUint16(slice.offset + i * 4, true),
          modNdx: view.getUint16(slice.offset + i * 4 + 2, true),
        });
      }
      return out;
    };

    const parseGens = (slice: { offset: number; length: number }): GenRaw[] => {
      const out: GenRaw[] = [];
      const count = Math.floor(slice.length / 4);
      for (let i = 0; i < count; i++) {
        out.push({
          oper: view.getUint16(slice.offset + i * 4, true),
          amount: view.getUint16(slice.offset + i * 4 + 2, true),
        });
      }
      return out;
    };

    const phdrs: PhdrRaw[] = [];
    const phdrCount = Math.floor(phdrSlice.length / 38);
    for (let i = 0; i < phdrCount; i++) {
      const o = phdrSlice.offset + i * 38;
      phdrs.push({
        name: readAscii(view, o, 20),
        preset: view.getUint16(o + 20, true),
        bank: view.getUint16(o + 22, true),
        bagNdx: view.getUint16(o + 24, true),
      });
    }

    const insts: InstRaw[] = [];
    const instCount = Math.floor(instSlice.length / 22);
    for (let i = 0; i < instCount; i++) {
      const o = instSlice.offset + i * 22;
      insts.push({
        name: readAscii(view, o, 20),
        bagNdx: view.getUint16(o + 20, true),
      });
    }

    const pbags = parseBags(pbagSlice);
    const pgens = parseGens(pgenSlice);
    const ibags = parseBags(ibagSlice);
    const igens = parseGens(igenSlice);

    // Map instrument zones helper
    const getInstZones = (instIdx: number): KeyZoneSample[] => {
      if (instIdx < 0 || instIdx >= insts.length - 1) return [];
      const startBag = insts[instIdx].bagNdx;
      const endBag = insts[instIdx + 1]?.bagNdx ?? ibags.length - 1;
      const outZones: KeyZoneSample[] = [];

      let globalLokey = 0;
      let globalHikey = 127;
      let globalLovel = 0;
      let globalHivel = 127;
      let globalRoot = -1;
      let globalCoarseTune = 0;
      let globalFineTune = 0;
      let globalLoopMode = 0;

      for (let b = startBag; b < endBag && b < ibags.length - 1; b++) {
        const gStart = ibags[b].genNdx;
        const gEnd = ibags[b + 1]?.genNdx ?? igens.length;

        let lokey = globalLokey;
        let hikey = globalHikey;
        let lovel = globalLovel;
        let hivel = globalHivel;
        let rootOverride = globalRoot;
        let coarseTune = globalCoarseTune;
        let fineTune = globalFineTune;
        let loopMode = globalLoopMode;
        let sampleId: number | null = null;

        for (let g = gStart; g < gEnd && g < igens.length; g++) {
          const { oper, amount } = igens[g];
          if (oper === 43) {
            lokey = amount & 0x7f;
            hikey = (amount >> 8) & 0x7f;
          } else if (oper === 44) {
            lovel = amount & 0x7f;
            hivel = (amount >> 8) & 0x7f;
          } else if (oper === 51) {
            // coarseTune (signed 16)
            coarseTune = amount > 32767 ? amount - 65536 : amount;
          } else if (oper === 52) {
            // fineTune (signed 16)
            fineTune = amount > 32767 ? amount - 65536 : amount;
          } else if (oper === 54) {
            loopMode = amount;
          } else if (oper === 58) {
            rootOverride = amount & 0x7f;
          } else if (oper === 53) {
            sampleId = amount;
          }
        }

        // First bag without sampleID is instrument global zone
        if (b === startBag && sampleId === null) {
          globalLokey = lokey;
          globalHikey = hikey;
          globalLovel = lovel;
          globalHivel = hivel;
          globalRoot = rootOverride;
          globalCoarseTune = coarseTune;
          globalFineTune = fineTune;
          globalLoopMode = loopMode;
          continue;
        }

        if (sampleId !== null) {
          const asset = decodedBufferByShdrIdx.get(sampleId);
          if (asset) {
            outZones.push({
              name: asset.name,
              buffer: asset.buffer,
              lokey,
              hikey,
              lovel,
              hivel,
              rootMidiNote: rootOverride >= 0 ? rootOverride : asset.rootMidiNote,
              tuneCents: coarseTune * 100 + fineTune + asset.tuneCents,
              loopEnabled: (loopMode & 1) === 1 || asset.hasLoop,
              loopStart: asset.loopStartFrac,
              loopEnd: asset.loopEndFrac,
            });
          }
        }
      }

      return outZones;
    };

    for (let p = 0; p < phdrs.length - 1; p++) {
      const ph = phdrs[p];
      if (!ph.name || ph.name === 'EOP') continue;
      const startBag = ph.bagNdx;
      const endBag = phdrs[p + 1]?.bagNdx ?? pbags.length - 1;
      const presetZones: KeyZoneSample[] = [];

      for (let b = startBag; b < endBag && b < pbags.length - 1; b++) {
        const gStart = pbags[b].genNdx;
        const gEnd = pbags[b + 1]?.genNdx ?? pgens.length;
        for (let g = gStart; g < gEnd && g < pgens.length; g++) {
          if (pgens[g].oper === 41) {
            // instrument index
            const iz = getInstZones(pgens[g].amount);
            for (const z of iz) {
              presetZones.push(z);
              const asset = samples.find((s) => s.buffer === z.buffer);
              if (asset && !asset.presetName) {
                asset.presetName = ph.name;
              }
            }
          }
        }
      }

      if (presetZones.length > 0) {
        presets.push({
          bank: ph.bank,
          program: ph.preset,
          name: ph.name,
          zones: presetZones,
        });
      }
    }
  }

  return {
    bankName,
    samples,
    presets,
    skippedCount,
  };
}
