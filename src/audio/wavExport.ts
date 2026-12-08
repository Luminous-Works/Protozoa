import JSZip from 'jszip';
import { ImportedSampleItem, PadSlot } from '../types/proteus';

function sanitizeFileName(raw: string, fallback = 'sample'): string {
  const cleaned = raw
    .replace(/^\[(SF2|SFZ|ISO|ISO·SF2)\]\s*/i, '')
    .replace(/\.(wav|wave|aif|aiff|mp3|ogg|flac|sf2|sfz|iso)$/i, '')
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/\s+/g, ' ')
    .trim();
  return (cleaned || fallback).slice(0, 64);
}

export function encodeAudioBufferToWavBytes(
  buffer: AudioBuffer,
  trimStartRatio = 0,
  trimEndRatio = 1,
  gainMultiplier = 1
): Uint8Array {
  const numChannels = Math.min(2, Math.max(1, buffer.numberOfChannels));
  const sampleRate = Math.max(8000, Math.round(buffer.sampleRate || 44100));
  const totalFrames = buffer.length;

  const startFrame = Math.max(0, Math.min(totalFrames - 1, Math.floor(trimStartRatio * totalFrames)));
  const endFrame = Math.max(startFrame + 1, Math.min(totalFrames, Math.ceil(trimEndRatio * totalFrames)));
  const frameCount = Math.max(1, endFrame - startFrame);

  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = frameCount * blockAlign;
  const out = new Uint8Array(44 + dataSize);
  const view = new DataView(out.buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) {
      out[offset + i] = s.charCodeAt(i);
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM fmt chunk size
  view.setUint16(20, 1, true); // PCM uncompressed
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // 16-bit PCM
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let pos = 44;
  for (let i = startFrame; i < endFrame; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, (channels[c][i] ?? 0) * gainMultiplier));
      const int16 = sample < 0 ? Math.round(sample * 32768) : Math.round(sample * 32767);
      view.setInt16(pos, int16, true);
      pos += 2;
    }
  }

  return out;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportPadToWavFile(pad: PadSlot): void {
  if (!pad.buffer) return;
  const wavBytes = encodeAudioBufferToWavBytes(pad.buffer, pad.trimStart, pad.trimEnd, pad.level);
  const padNum = String(pad.id + 1).padStart(2, '0');
  const safeLabel = sanitizeFileName(pad.label, `Pad_${padNum}`);
  triggerBlobDownload(
    new Blob([wavBytes.buffer as ArrayBuffer], { type: 'audio/wav' }),
    `P${padNum}-${safeLabel}.wav`
  );
}

export async function exportSamplesToWavZip(
  items: ImportedSampleItem[],
  labelPrefix = 'protozoa-mpc-wavs'
): Promise<{ exportedCount: number; zipFilename: string }> {
  const zip = new JSZip();
  const usedPaths = new Set<string>();
  const seenBuffers = new WeakSet<AudioBuffer>();
  let exportedCount = 0;

  const addWavEntry = (folderName: string, sampleName: string, buffer: AudioBuffer) => {
    const folder = sanitizeFileName(folderName, 'Samples');
    const base = sanitizeFileName(sampleName, `sample_${exportedCount + 1}`);
    let candidate = `${folder}/${base}.wav`;
    let suffix = 2;
    while (usedPaths.has(candidate.toLowerCase())) {
      candidate = `${folder}/${base}_${suffix}.wav`;
      suffix++;
    }
    usedPaths.add(candidate.toLowerCase());
    zip.file(candidate, encodeAudioBufferToWavBytes(buffer));
    exportedCount++;
  };

  for (const item of items) {
    if (item.zones && item.zones.length > 0) {
      let addedZoneForPreset = false;
      for (let zIdx = 0; zIdx < item.zones.length; zIdx++) {
        const z = item.zones[zIdx];
        if (!z.buffer || seenBuffers.has(z.buffer)) continue;
        seenBuffers.add(z.buffer);
        const zoneSuffix = item.zones.length > 1 ? `_z${zIdx + 1}_k${z.rootMidiNote}` : '';
        addWavEntry(item.folderGroup || 'ISO_Pack', `${item.name}${zoneSuffix}`, z.buffer);
        addedZoneForPreset = true;
      }
      if (!addedZoneForPreset && item.buffer && !seenBuffers.has(item.buffer)) {
        seenBuffers.add(item.buffer);
        addWavEntry(item.folderGroup || 'ISO_Pack', item.name, item.buffer);
      }
    } else if (item.buffer && !seenBuffers.has(item.buffer)) {
      seenBuffers.add(item.buffer);
      addWavEntry(item.folderGroup || 'Samples', item.name, item.buffer);
    }
  }

  zip.file(
    'MPC-IMPORT-README.txt',
    `PROTOZOA — Extracted 16-bit PCM WAV Pack for Open MPC\n` +
      `=======================================================\n\n` +
      `1. Extract all folders inside this ZIP onto your MPC SD card or SSD under:\n` +
      `   /MPC Documents/Samples/Protozoa/\n\n` +
      `2. Load directly in MPC Standalone Browser, Drum Programs, or Keygroup instruments.\n` +
      `Total WAV files exported: ${exportedCount}\n`
  );

  const safePrefix = sanitizeFileName(labelPrefix, 'protozoa-mpc-wavs')
    .toLowerCase()
    .replace(/\s+/g, '-');
  const zipFilename = `${safePrefix}-wavs.zip`;
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerBlobDownload(blob, zipFilename);

  return { exportedCount, zipFilename };
}
