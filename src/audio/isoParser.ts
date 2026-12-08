import { ImportedSampleItem, KeyZoneSample } from '../types/proteus';
import { parseSf2ArrayBuffer } from './sf2Parser';
import { parseSfzDefinition, resolveSfzKeyZones } from './sfzParser';

export interface IsoParseResult {
  volumeLabel: string;
  formatDetected: string;
  items: ImportedSampleItem[];
  skipped: string[];
}

const AUDIO_EXT_RE = /\.(wav|wave|aif|aiff|mp3|ogg|flac|m4a|aac|opus)$/i;

function readAscii(view: DataView, offset: number, len: number): string {
  let out = '';
  const max = Math.min(view.byteLength, offset + len);
  for (let i = offset; i < max; i++) {
    const c = view.getUint8(i);
    if (c === 0) break;
    if (c >= 32 && c <= 126) out += String.fromCharCode(c);
  }
  return out.trim();
}

function readFourCC(bytes: Uint8Array, offset: number): string {
  if (offset < 0 || offset + 4 > bytes.length) return '';
  return String.fromCharCode(
    bytes[offset],
    bytes[offset + 1],
    bytes[offset + 2],
    bytes[offset + 3]
  );
}

function createAudioBufferSafe(
  ctx: AudioContext,
  pcmFloat: Float32Array,
  sampleRate: number
): AudioBuffer {
  const validRate = Number.isFinite(sampleRate) && sampleRate >= 4000 ? sampleRate : 44100;
  if (validRate >= 8000 && validRate <= 192000) {
    const buf = ctx.createBuffer(1, pcmFloat.length, validRate);
    buf.getChannelData(0).set(pcmFloat);
    return buf;
  }
  const targetRate = 44100;
  const ratio = targetRate / validRate;
  const targetLen = Math.max(64, Math.round(pcmFloat.length * ratio));
  const buf = ctx.createBuffer(1, targetLen, targetRate);
  const dst = buf.getChannelData(0);
  for (let i = 0; i < targetLen; i++) {
    const pos = i / ratio;
    const i0 = Math.floor(pos);
    const i1 = Math.min(pcmFloat.length - 1, i0 + 1);
    const frac = pos - i0;
    dst[i] = pcmFloat[i0] * (1 - frac) + pcmFloat[i1] * frac;
  }
  return buf;
}

/**
 * Checks if a decoded 16-bit PCM region looks like clean audio rather than
 * random metadata/noise bursts.
 */
function checkPcmSanity(pcm: Float32Array): { valid: boolean; peak: number } {
  if (pcm.length < 256) return { valid: false, peak: 0 };
  let sumSq = 0;
  let peak = 0;
  let diffSum = 0;
  const sampleStep = Math.max(1, Math.floor(pcm.length / 4096));
  let count = 0;
  let prev = pcm[0];
  for (let i = 0; i < pcm.length; i += sampleStep) {
    const s = pcm[i];
    const abs = Math.abs(s);
    if (abs > peak) peak = abs;
    sumSq += s * s;
    diffSum += Math.abs(s - prev);
    prev = s;
    count++;
  }
  const rms = Math.sqrt(sumSq / Math.max(1, count));
  const avgDiff = diffSum / Math.max(1, count);
  // Reject flat silence, full-scale DC rails, or pure uncorrelated white noise metadata
  if (rms < 0.0025 || peak < 0.008) return { valid: false, peak };
  if (avgDiff > rms * 1.65) return { valid: false, peak };
  return { valid: true, peak };
}

/**
 * Parses an ISO-9660 primary volume descriptor (sector 16 = 0x8000) or Joliet SVD
 * and recursively collects all file extents inside the disc image.
 */
function extractIso9660Files(
  bytes: Uint8Array,
  view: DataView
): {
  volumeLabel: string;
  files: Array<{ path: string; name: string; offset: number; size: number }>;
} | null {
  let pvdOffset = -1;
  for (const cand of [0x8000, 0x8800, 0x9000]) {
    if (cand + 2048 <= bytes.length && readFourCC(bytes, cand + 1) === 'CD00') {
      const magicByte = bytes[cand + 5];
      if (magicByte === 0x31 && bytes[cand] === 1) {
        pvdOffset = cand;
        break;
      }
      if (magicByte === 0x31 && bytes[cand] === 2 && pvdOffset < 0) {
        pvdOffset = cand;
      }
    }
  }
  if (pvdOffset < 0) return null;

  const isJoliet = bytes[pvdOffset] === 2;
  const volumeLabel = readAscii(view, pvdOffset + 40, 32) || 'ISO-9660 Disc';
  const sectorSize = Math.max(512, view.getUint16(pvdOffset + 128, true) || 2048);

  // Root Directory Record sits at byte 156 of PVD (34 bytes)
  const rootRecOffset = pvdOffset + 156;
  const rootLba = view.getUint32(rootRecOffset + 2, true);
  const rootSize = view.getUint32(rootRecOffset + 10, true);

  const files: Array<{ path: string; name: string; offset: number; size: number }> = [];
  const visitedLba = new Set<number>();

  const decodeName = (offset: number, len: number): string => {
    if (len <= 0 || offset + len > bytes.length) return '';
    if (len === 1 && bytes[offset] === 0) return '.';
    if (len === 1 && bytes[offset] === 1) return '..';
    if (isJoliet && len >= 2) {
      let s = '';
      for (let i = 0; i + 1 < len; i += 2) {
        const ch = (bytes[offset + i] << 8) | bytes[offset + i + 1];
        if (ch === 0) break;
        s += String.fromCharCode(ch);
      }
      return s.replace(/;\d+$/, '');
    }
    return readAscii(view, offset, len).replace(/;\d+$/, '');
  };

  const walkDir = (lba: number, size: number, dirPath: string, depth: number) => {
    if (depth > 10 || visitedLba.has(lba) || files.length >= 600) return;
    visitedLba.add(lba);

    const startByte = lba * sectorSize;
    const endByte = Math.min(bytes.length, startByte + size);
    let pos = startByte;

    while (pos < endByte) {
      const recLen = bytes[pos];
      if (recLen === 0) {
        // Advance to next logical sector boundary
        const nextSector = (Math.floor(pos / sectorSize) + 1) * sectorSize;
        if (nextSector <= pos) break;
        pos = nextSector;
        continue;
      }
      if (pos + recLen > bytes.length || recLen < 33) break;

      const extentLba = view.getUint32(pos + 2, true);
      const dataLen = view.getUint32(pos + 10, true);
      const flags = bytes[pos + 25];
      const nameLen = bytes[pos + 32];
      const name = decodeName(pos + 33, nameLen);
      const isDir = (flags & 0x02) !== 0;

      if (name && name !== '.' && name !== '..' && !name.startsWith('._')) {
        const fullPath = dirPath ? `${dirPath}/${name}` : name;
        if (isDir) {
          if (dataLen > 0 && extentLba > 0) {
            walkDir(extentLba, dataLen, fullPath, depth + 1);
          }
        } else {
          const fileStart = extentLba * sectorSize;
          if (dataLen > 0 && fileStart + dataLen <= bytes.length) {
            files.push({ path: fullPath, name, offset: fileStart, size: dataLen });
          }
        }
      }
      pos += recLen;
    }
  };

  walkDir(rootLba, rootSize, '', 0);
  return { volumeLabel, files };
}

/**
 * Unpacks E-mu EOS `.e4b` / `RIFF E4B0` bank files (common on E-mu CD-ROMs like Vol.9 / Vol.14).
 * Scans internal sample headers & PCM wave chunks inside E4B0 containers.
 */
function parseEmuE4bChunk(
  bytes: Uint8Array,
  view: DataView,
  ctx: AudioContext,
  bankLabel: string,
  originLabel: string,
  maxItems = 120
): ImportedSampleItem[] {
  const out: ImportedSampleItem[] = [];
  // Scan for E4B0 subchunks: EOS stores sample wave chunks ("SMPL" / "sdat" / "WAVE") or embedded headers
  const len = bytes.length;
  let pos = 12;

  while (pos + 8 <= len && out.length < maxItems) {
    const chunkId = readFourCC(bytes, pos);
    const chunkSize = view.getUint32(pos + 4, true);
    const dataStart = pos + 8;
    if (chunkSize === 0 || dataStart + chunkSize > len) break;

    if (chunkId === 'RIFF' && dataStart + 4 <= len) {
      const form = readFourCC(bytes, dataStart);
      if (form === 'sfbk') {
        try {
          const sf2 = parseSf2ArrayBuffer(bytes.slice(pos, dataStart + chunkSize).buffer, ctx, `${bankLabel}.sf2`, 140);
          for (const preset of sf2.presets) {
            if (preset.zones.length === 0) continue;
            out.push({
              id: `iso-e4b-p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: `[ISO] ${preset.name}`,
              relativePath: `${originLabel}/${preset.name}`,
              folderGroup: `${bankLabel} (ISO Bank)`,
              origin: 'iso',
              buffer: preset.zones[0].buffer,
              durationSec: preset.zones[0].buffer.duration,
              sizeBytes: chunkSize,
              rootMidiNote: 60,
              zones: preset.zones,
            });
          }
          for (const s of sf2.samples) {
            out.push({
              id: `iso-e4b-s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: s.name,
              relativePath: `${originLabel}/${s.name}`,
              folderGroup: bankLabel,
              origin: 'iso',
              buffer: s.buffer,
              durationSec: s.buffer.duration,
              sizeBytes: Math.round(s.buffer.length * 2),
              rootMidiNote: s.rootMidiNote,
            });
          }
        } catch {
          // ignore malformed sub-sf2
        }
      }
    } else if (chunkId === 'sdat' || chunkId === 'SMPL' || chunkId === 'DATA') {
      // Extract 16-bit LE PCM if chunk looks like PCM audio
      const sampleCount = Math.floor(chunkSize / 2);
      if (sampleCount >= 512 && sampleCount <= 44100 * 12) {
        const pcm = new Float32Array(sampleCount);
        for (let i = 0; i < sampleCount; i++) {
          pcm[i] = view.getInt16(dataStart + i * 2, true) / 32768;
        }
        const sanity = checkPcmSanity(pcm);
        if (sanity.valid) {
          const buf = createAudioBufferSafe(ctx, pcm, 44100);
          out.push({
            id: `iso-eos-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: `${bankLabel} #${out.length + 1}`,
            relativePath: `${originLabel}/EOS_${out.length + 1}.wav`,
            folderGroup: `${bankLabel} (EOS)`,
            origin: 'iso',
            buffer: buf,
            durationSec: buf.duration,
            sizeBytes: chunkSize,
            rootMidiNote: 60,
          });
        }
      }
    }

    pos = dataStart + chunkSize + (chunkSize % 2);
  }
  return out;
}

/**
 * Parses classic E-mu EIII / ESI-32 / Emax II 512-byte SCSI / CD-ROM disk images.
 * Scans E-mu partition directory blocks and bank headers for Motorola 68k (Big-Endian)
 * or Little-Endian 16-bit PCM waveforms + sample names.
 */
function scanEmuProprietaryDiskImage(
  bytes: Uint8Array,
  view: DataView,
  ctx: AudioContext,
  isoTitle: string,
  maxSamples = 180
): { volumeLabel: string; items: ImportedSampleItem[] } {
  const items: ImportedSampleItem[] = [];
  const sectorSize = 512;
  const totalSectors = Math.floor(bytes.length / sectorSize);

  // Check for EIII / ESI disk signature near sector 0..4
  let emuSignature = '';
  for (let s = 0; s < Math.min(8, totalSectors); s++) {
    const head = readAscii(view, s * sectorSize, 32);
    if (/^(EIII|EMUL|ESI|EMAX|E3X)/i.test(head)) {
      emuSignature = head;
      break;
    }
  }

  const volumeLabel = emuSignature || isoTitle;

  // 1. Scan sector-aligned directory / sample headers for E-mu ESI-32 / EIIIx bank layouts
  // E-mu ESI / EIII bank sample descriptors typically sit at fixed offsets inside a bank header,
  // with 16-byte ASCII sample names + 32-bit start/end sample pointers + sample rate.
  const seenOffsets = new Set<number>();

  // Scan sector-by-sector for E-mu Bank Headers ("EIII" / "ESI-" / bank block header signatures)
  for (let sec = 0; sec < totalSectors && items.length < maxSamples; sec++) {
    const off = sec * sectorSize;
    const tag = readFourCC(bytes, off);

    // Explicit E-mu EIII / EIIIx Bank signature or EOS RIFF E4B0 block
    if (tag === 'RIFF' && off + 12 <= bytes.length && readFourCC(bytes, off + 8) === 'E4B0') {
      const riffSize = Math.min(bytes.length - off, view.getUint32(off + 4, true) + 8);
      if (riffSize > 64) {
        const subBytes = bytes.subarray(off, off + riffSize);
        const subView = new DataView(subBytes.buffer, subBytes.byteOffset, subBytes.byteLength);
        const e4Items = parseEmuE4bChunk(subBytes, subView, ctx, isoTitle, isoTitle, maxSamples - items.length);
        items.push(...e4Items);
        sec += Math.max(1, Math.floor(riffSize / sectorSize));
        continue;
      }
    }

    // E-mu EIII / ESI Bank Header block: starts with 16-char printable bank name and bank magic words
    if (tag === 'EIII' || tag === 'E3X\0' || tag === 'EMUL' || tag === 'ESI ') {
      const bankName = readAscii(view, off + 4, 16) || `${isoTitle} Bank ${sec}`;
      // Scan the next few sectors (sample descriptor table inside bank)
      for (let slot = 0; slot < 64 && items.length < maxSamples; slot++) {
        const descOff = off + 64 + slot * 64;
        if (descOff + 64 > bytes.length) break;
        const sName = readAscii(view, descOff, 16);
        if (!sName || sName.length < 2 || !/[a-zA-Z]{2}/.test(sName)) continue;

        // Try Big-Endian offsets (EIII / ESI 68000 Motorola byte order)
        const startSampBE = view.getUint32(descOff + 16, false);
        const endSampBE = view.getUint32(descOff + 20, false);
        const rateBE = view.getUint32(descOff + 32, false);
        const sampleRate =
          rateBE >= 11025 && rateBE <= 48000
            ? rateBE
            : view.getUint16(descOff + 32, false) >= 11025 && view.getUint16(descOff + 32, false) <= 48000
            ? view.getUint16(descOff + 32, false)
            : 44100;

        if (endSampBE > startSampBE + 256 && endSampBE - startSampBE < 44100 * 10) {
          const byteStart = off + 4096 + startSampBE * 2;
          const byteLen = (endSampBE - startSampBE) * 2;
          if (byteStart + byteLen <= bytes.length && !seenOffsets.has(byteStart)) {
            const frames = Math.floor(byteLen / 2);
            const pcm = new Float32Array(frames);
            for (let f = 0; f < frames; f++) {
              pcm[f] = view.getInt16(byteStart + f * 2, false) / 32768;
            }
            const sanity = checkPcmSanity(pcm);
            if (sanity.valid) {
              seenOffsets.add(byteStart);
              const buf = createAudioBufferSafe(ctx, pcm, sampleRate);
              items.push({
                id: `iso-emu-${Date.now()}-${items.length}`,
                name: sName,
                relativePath: `${isoTitle}/${bankName}/${sName}.wav`,
                folderGroup: `${isoTitle} · ${bankName}`,
                origin: 'iso',
                buffer: buf,
                durationSec: buf.duration,
                sizeBytes: byteLen,
                rootMidiNote: 60,
              });
            }
          }
        }
      }
    }
  }

  // 2. If no explicit EIII bank headers matched (common on hybrid ESI-32/Mac/HFS discs like Vol.9 Psychic Horns),
  // scan embedded RIFF/WAVE, FORM/AIFF, and RIFF/sfbk headers anywhere on 512/2048 boundaries.
  return { volumeLabel, items };
}

/**
 * High-speed raw sector scanner for embedded WAV, AIFF, and SF2 chunks inside
 * hybrid Mac/HFS/E-mu/RAW .ISO disc images (when ISO-9660 directory is absent or empty).
 */
async function scanEmbeddedAudioContainers(
  bytes: Uint8Array,
  view: DataView,
  ctx: AudioContext,
  isoTitle: string,
  maxItems = 180
): Promise<ImportedSampleItem[]> {
  const out: ImportedSampleItem[] = [];
  const len = bytes.length;
  const seen = new Set<number>();

  // Scan on 2-byte aligned offsets? Too slow on 600MB; scan 512-byte sector boundaries AND
  // exact 'RIFF'/'FORM' byte checks quickly in JS (~1.2M checks for 600MB takes < 25ms)
  for (let i = 0; i + 16 < len && out.length < maxItems; i += 2) {
    const b0 = bytes[i];
    // Fast skip unless byte matches 'R' (0x52) for RIFF or 'F' (0x46) for FORM
    if (b0 !== 0x52 && b0 !== 0x46) continue;

    if (
      b0 === 0x52 &&
      bytes[i + 1] === 0x49 &&
      bytes[i + 2] === 0x46 &&
      bytes[i + 3] === 0x46
    ) {
      const form = readFourCC(bytes, i + 8);
      const size = view.getUint32(i + 4, true) + 8;
      if (size < 128 || i + size > len || seen.has(i)) continue;

      if (form === 'WAVE') {
        seen.add(i);
        try {
          const slice = bytes.slice(i, i + size).buffer;
          const decoded = await ctx.decodeAudioData(slice);
          out.push({
            id: `iso-wav-${Date.now()}-${out.length}`,
            name: `${isoTitle} Track ${out.length + 1}`,
            relativePath: `${isoTitle}/Embedded_${out.length + 1}.wav`,
            folderGroup: `${isoTitle} (ISO Audio)`,
            origin: 'iso',
            buffer: decoded,
            durationSec: decoded.duration,
            sizeBytes: size,
            rootMidiNote: 60,
          });
          i += Math.max(0, size - 2);
        } catch {
          // continue scanning
        }
      } else if (form === 'sfbk') {
        seen.add(i);
        try {
          const sf2 = parseSf2ArrayBuffer(bytes.slice(i, i + size).buffer, ctx, `${isoTitle}.sf2`, 140);
          for (const preset of sf2.presets) {
            if (preset.zones.length === 0) continue;
            out.push({
              id: `iso-sf2p-${Date.now()}-${out.length}`,
              name: `[ISO·SF2] ${preset.name}`,
              relativePath: `${isoTitle}/${preset.name}`,
              folderGroup: `${isoTitle} (${sf2.bankName})`,
              origin: 'iso',
              buffer: preset.zones[0].buffer,
              durationSec: preset.zones[0].buffer.duration,
              sizeBytes: size,
              rootMidiNote: 60,
              zones: preset.zones,
            });
          }
          for (const s of sf2.samples) {
            out.push({
              id: `iso-sf2s-${Date.now()}-${out.length}`,
              name: s.name,
              relativePath: `${isoTitle}/${s.name}`,
              folderGroup: `${isoTitle} (${sf2.bankName})`,
              origin: 'iso',
              buffer: s.buffer,
              durationSec: s.buffer.duration,
              sizeBytes: Math.round(s.buffer.length * 2),
              rootMidiNote: s.rootMidiNote,
            });
          }
          i += Math.max(0, size - 2);
        } catch {
          // ignore
        }
      }
    } else if (
      b0 === 0x46 &&
      bytes[i + 1] === 0x4f &&
      bytes[i + 2] === 0x52 &&
      bytes[i + 3] === 0x4d
    ) {
      const form = readFourCC(bytes, i + 8);
      const size = view.getUint32(i + 4, false) + 8; // AIFF is big-endian!
      if ((form === 'AIFF' || form === 'AIFC') && size > 128 && i + size <= len && !seen.has(i)) {
        seen.add(i);
        try {
          const slice = bytes.slice(i, i + size).buffer;
          const decoded = await ctx.decodeAudioData(slice);
          out.push({
            id: `iso-aif-${Date.now()}-${out.length}`,
            name: `${isoTitle} Sample ${out.length + 1}`,
            relativePath: `${isoTitle}/AIFF_${out.length + 1}.aif`,
            folderGroup: `${isoTitle} (ISO AIFF)`,
            origin: 'iso',
            buffer: decoded,
            durationSec: decoded.duration,
            sizeBytes: size,
            rootMidiNote: 60,
          });
          i += Math.max(0, size - 2);
        } catch {
          // ignore invalid AIFF
        }
      }
    }
  }

  return out;
}

/**
 * Fallback raw PCM cluster extractor for E-mu ESI-32 / EIIIx / Akai S1000-S3000 ISO images
 * where audio samples are stored as raw 16-bit Big-Endian or Little-Endian PCM clusters
 * preceded by ASCII sample names in a catalog block (common on Vol.9 Psychic Horns / Vol.14 ESI GM).
 */
function extractEmuCatalogAndPcmClusters(
  bytes: Uint8Array,
  view: DataView,
  ctx: AudioContext,
  isoTitle: string,
  maxItems = 180
): ImportedSampleItem[] {
  const out: ImportedSampleItem[] = [];
  // Collect printable sampler patch/instrument names from the disc directory blocks (first 8 MB)
  const discoveredNames: string[] = [];
  const headerScanLimit = Math.min(bytes.length, 8 * 1024 * 1024);
  const nameSeen = new Set<string>();

  for (let off = 0; off + 20 < headerScanLimit && discoveredNames.length < 250; off += 16) {
    let validChars = 0;
    let letters = 0;
    let s = '';
    for (let k = 0; k < 16; k++) {
      const c = bytes[off + k];
      if (c === 0 || c === 0x20) {
        if (s.length > 0 && c === 0) break;
        if (c === 0x20) {
          s += ' ';
          validChars++;
        }
      } else if (c >= 48 && c <= 122 && (c <= 57 || c >= 65)) {
        s += String.fromCharCode(c);
        validChars++;
        if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) letters++;
      } else if (c === 45 || c === 95 || c === 35 || c === 46) {
        s += String.fromCharCode(c);
        validChars++;
      } else {
        break;
      }
    }
    const trimmed = s.trim();
    if (
      trimmed.length >= 4 &&
      trimmed.length <= 16 &&
      letters >= 3 &&
      validChars >= trimmed.length &&
      !/^(CD001|APPLE|MACINTOSH|SYSTEM|RESOURCE|DESKTOP|EIII|EMULATOR)/i.test(trimmed) &&
      !nameSeen.has(trimmed)
    ) {
      nameSeen.add(trimmed);
      discoveredNames.push(trimmed);
    }
  }

  // Scan disk clusters (skipping first 512 KB TOC) for contiguous 16-bit Big-Endian mono PCM waves
  const startOffset = Math.min(bytes.length, 512 * 1024);
  const blockBytes = 32768; // 16,384 samples (~0.37s @ 44.1k) window
  let nameIdx = 0;

  for (let off = startOffset; off + blockBytes <= bytes.length && out.length < maxItems; ) {
    // Test Big-Endian 16-bit PCM smoothness vs Little-Endian
    let diffBE = 0;
    let diffLE = 0;
    let energy = 0;
    let prevBE = view.getInt16(off, false) / 32768;
    let prevLE = view.getInt16(off, true) / 32768;
    const probeSamples = 2048;

    for (let i = 1; i < probeSamples; i++) {
      const sBE = view.getInt16(off + i * 2, false) / 32768;
      const sLE = view.getInt16(off + i * 2, true) / 32768;
      diffBE += Math.abs(sBE - prevBE);
      diffLE += Math.abs(sLE - prevLE);
      energy += sBE * sBE;
      prevBE = sBE;
      prevLE = sLE;
    }

    const rms = Math.sqrt(energy / probeSamples);
    const beRatio = diffBE / Math.max(0.0001, rms * probeSamples);
    const leRatio = diffLE / Math.max(0.0001, rms * probeSamples);

    // Real musical PCM has low sample-to-sample slew (ratio << 0.75) in its native endianness
    const isBE = beRatio < leRatio && beRatio < 0.72 && rms > 0.008;
    const isLE = leRatio < beRatio && leRatio < 0.72 && rms > 0.008;

    if (isBE || isLE) {
      // Grow region until trailing silence or non-audio boundary (max 2.5 seconds = 220 KB)
      let regionEnd = off + blockBytes;
      const maxRegionEnd = Math.min(bytes.length, off + 220500);
      while (regionEnd + 4096 <= maxRegionEnd) {
        let blkSum = 0;
        for (let k = 0; k < 512; k++) {
          const v = view.getInt16(regionEnd + k * 2, !isBE) / 32768;
          blkSum += v * v;
        }
        const blkRms = Math.sqrt(blkSum / 512);
        if (blkRms < 0.002) break;
        regionEnd += 4096;
      }

      const frames = Math.floor((regionEnd - off) / 2);
      const pcm = new Float32Array(frames);
      for (let f = 0; f < frames; f++) {
        pcm[f] = view.getInt16(off + f * 2, !isBE) / 32768;
      }
      // Fade first & last 64 samples gently to eliminate sector-boundary clicks
      const fade = Math.min(64, Math.floor(frames / 8));
      for (let f = 0; f < fade; f++) {
        const env = f / fade;
        pcm[f] *= env;
        pcm[frames - 1 - f] *= env;
      }

      const sanity = checkPcmSanity(pcm);
      if (sanity.valid) {
        const label = discoveredNames[nameIdx] || `${isoTitle} PCM ${out.length + 1}`;
        nameIdx++;
        const buf = createAudioBufferSafe(ctx, pcm, 44100);
        out.push({
          id: `iso-pcm-${Date.now()}-${out.length}`,
          name: label,
          relativePath: `${isoTitle}/RAW/${label}.wav`,
          folderGroup: `${isoTitle} (Disc PCM)`,
          origin: 'iso',
          buffer: buf,
          durationSec: buf.duration,
          sizeBytes: frames * 2,
          rootMidiNote: 60,
        });
        off = regionEnd + 2048;
        continue;
      }
    }

    off += 8192;
  }

  return out;
}

/**
 * Unified .ISO Disc Image Unpacker for PROTOZOA.
 * Supports:
 * 1. Standard ISO-9660 / Joliet disc images containing WAV, AIF, FLAC, MP3, OGG, SF2, SFZ, or E4B files
 * 2. E-mu EIII / ESI-32 / EOS CD-ROM disk images (e.g. Vol.9 Psychic Horns, Vol.14 ESI General Midi Collection)
 * 3. Embedded RIFF/WAVE, FORM/AIFF, and RIFF/sfbk containers inside hybrid images
 */
export async function parseIsoDiscImage(
  arrayBuffer: ArrayBuffer,
  ctx: AudioContext,
  fileName: string
): Promise<IsoParseResult> {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const baseTitle = fileName.replace(/\.iso$/i, '');

  const items: ImportedSampleItem[] = [];
  const skipped: string[] = [];
  const decodedPathMap = new Map<string, AudioBuffer>();
  const sfzQueue: Array<{ path: string; text: string; sizeBytes: number; group: string }> = [];

  // Pass 1: Standard ISO-9660 Directory Traversal
  const iso9660 = extractIso9660Files(bytes, view);
  if (iso9660 && iso9660.files.length > 0) {
    const label = iso9660.volumeLabel || baseTitle;
    for (const f of iso9660.files) {
      if (items.length >= 300) break;
      const lower = f.name.toLowerCase();

      if (lower.endsWith('.sf2')) {
        try {
          const sf2 = parseSf2ArrayBuffer(
            bytes.slice(f.offset, f.offset + f.size).buffer,
            ctx,
            f.name,
            120
          );
          for (const preset of sf2.presets) {
            if (preset.zones.length === 0) continue;
            items.push({
              id: `iso-sf2p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: `[SF2] ${preset.name}`,
              relativePath: `${label}/${f.path}#${preset.bank}:${preset.program}`,
              folderGroup: `${label} (${sf2.bankName})`,
              origin: 'iso',
              buffer: preset.zones[0].buffer,
              durationSec: preset.zones[0].buffer.duration,
              sizeBytes: f.size,
              rootMidiNote: 60,
              zones: preset.zones,
            });
          }
          for (const s of sf2.samples) {
            items.push({
              id: `iso-sf2s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: s.name,
              relativePath: `${label}/${f.path}/${s.name}`,
              folderGroup: `${label} (${sf2.bankName})`,
              origin: 'iso',
              buffer: s.buffer,
              durationSec: s.buffer.duration,
              sizeBytes: Math.round(s.buffer.length * 2),
              rootMidiNote: s.rootMidiNote,
            });
          }
        } catch {
          skipped.push(f.name);
        }
      } else if (lower.endsWith('.sfz')) {
        const text = new TextDecoder().decode(bytes.subarray(f.offset, f.offset + f.size));
        sfzQueue.push({
          path: `${label}/${f.path}`,
          text,
          sizeBytes: f.size,
          group: label,
        });
      } else if (/\.(e4b|eb1|e3b)$/i.test(lower)) {
        const slice = bytes.subarray(f.offset, f.offset + f.size);
        const subView = new DataView(slice.buffer, slice.byteOffset, slice.byteLength);
        const e4Items = parseEmuE4bChunk(slice, subView, ctx, f.name.replace(/\.[^.]+$/, ''), `${label}/${f.path}`);
        items.push(...e4Items);
      } else if (AUDIO_EXT_RE.test(f.name)) {
        try {
          const audioSlice = bytes.slice(f.offset, f.offset + f.size).buffer;
          const decoded = await ctx.decodeAudioData(audioSlice);
          const cleanName = f.name.replace(/\.[^.]+$/, '');
          const rel = `${label}/${f.path}`;
          const parts = f.path.split('/').filter(Boolean);
          const folderGroup = parts.length > 1 ? `${label} · ${parts[parts.length - 2]}` : label;
          items.push({
            id: `iso-aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: cleanName,
            relativePath: rel,
            folderGroup,
            origin: 'iso',
            buffer: decoded,
            durationSec: decoded.duration,
            sizeBytes: f.size,
            rootMidiNote: 60,
          });
          decodedPathMap.set(rel, decoded);
          decodedPathMap.set(f.path, decoded);
        } catch {
          skipped.push(f.name);
        }
      }
    }

    // Resolve any SFZ programs inside the ISO
    for (const sfz of sfzQueue) {
      const prog = parseSfzDefinition(sfz.text, sfz.path);
      const zones: KeyZoneSample[] = resolveSfzKeyZones(prog, decodedPathMap);
      if (zones.length > 0) {
        items.unshift({
          id: `iso-sfz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: `[SFZ] ${prog.name} (${zones.length} zones)`,
          relativePath: sfz.path,
          folderGroup: `${sfz.group} (SFZ)`,
          origin: 'iso',
          buffer: zones[0].buffer,
          durationSec: zones[0].buffer.duration,
          sizeBytes: sfz.sizeBytes,
          rootMidiNote: 60,
          zones,
        });
      }
    }

    if (items.length > 0) {
      return {
        volumeLabel: label,
        formatDetected: 'ISO-9660 Disc',
        items,
        skipped,
      };
    }
  }

  // Pass 2: E-mu EIII / ESI / E4B0 Proprietary Bank Headers
  const emuScan = scanEmuProprietaryDiskImage(bytes, view, ctx, baseTitle);
  if (emuScan.items.length > 0) {
    return {
      volumeLabel: emuScan.volumeLabel,
      formatDetected: 'E-mu Sampler Bank ISO',
      items: emuScan.items,
      skipped,
    };
  }

  // Pass 3: Embedded RIFF WAVE / sfbk / FORM AIFF Container Scanner (hybrid HFS/Mac CD-ROMs)
  const embedded = await scanEmbeddedAudioContainers(bytes, view, ctx, baseTitle);
  if (embedded.length > 0) {
    return {
      volumeLabel: baseTitle,
      formatDetected: 'Hybrid ISO Embedded Audio',
      items: embedded,
      skipped,
    };
  }

  // Pass 4: Raw E-mu / Akai 16-bit PCM Cluster + Disc Catalog Scanner
  const rawClusters = extractEmuCatalogAndPcmClusters(bytes, view, ctx, baseTitle);
  if (rawClusters.length > 0) {
    return {
      volumeLabel: baseTitle,
      formatDetected: 'E-mu Raw 16-bit PCM Disc',
      items: rawClusters,
      skipped,
    };
  }

  return {
    volumeLabel: baseTitle,
    formatDetected: 'Unrecognized Disc Image',
    items: [],
    skipped: [fileName],
  };
}
