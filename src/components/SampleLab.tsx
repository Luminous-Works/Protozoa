import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload,
  Scissors,
  Play,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  FileArchive,
  Search,
  Globe,
  CheckCircle2,
  AlertTriangle,
  HardDrive,
  RefreshCw,
  LogOut,
  Disc,
  Download,
  Volume2,
} from 'lucide-react';
import {
  FolderImportReport,
  ImportedSampleItem,
  NormalizeAllResult,
  PadSlot,
  ShellTheme,
  SynthParams,
} from '../types/proteus';
import { TactileKnob } from './TactileKnob';
import { getThemeConfig } from '../utils/themeHelper';
import { exportPadToWavFile, exportSamplesToWavZip } from '../audio/wavExport';
import {
  downloadDriveFileAsFile,
  DriveFileItem,
  getDriveAccessToken,
  googleDriveSignIn,
  googleDriveSignOut,
  initDriveAuth,
  listDriveSampleFiles,
} from '../utils/googleDrive';

interface SampleLabProps {
  pads: PadSlot[];
  selectedPadId: number;
  onSelectPad: (padId: number) => void;
  params: SynthParams;
  onUpdateParam: <K extends keyof SynthParams>(key: K, value: SynthParams[K]) => void;
  onUpdatePad: (padId: number, patch: Partial<PadSlot>) => void;
  onLoadSingleFileToPad: (padId: number, file: File) => Promise<void>;
  onImportFolderOrFiles: (files: FileList | File[]) => Promise<FolderImportReport>;
  onImportZipFile: (zipFile: File) => Promise<FolderImportReport>;
  onImportDriveFile: (file: File, assignPadId?: number) => Promise<FolderImportReport>;
  importedSamples: ImportedSampleItem[];
  onAssignImportedSampleToPad: (padId: number, item: ImportedSampleItem) => void;
  onAssignFolderTo16Pads: (items: ImportedSampleItem[]) => void;
  onAuditionImportedSample: (item: ImportedSampleItem) => void;
  onSliceAcrossPads: (padId: number) => void;
  onNormalizeAllPads: () => NormalizeAllResult;
  onTriggerPad: (padId: number) => void;
  onOpenArchiveScour: () => void;
  shellTheme: ShellTheme;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const SampleLab: React.FC<SampleLabProps> = ({
  pads,
  selectedPadId,
  onSelectPad,
  params,
  onUpdateParam,
  onUpdatePad,
  onLoadSingleFileToPad,
  onImportFolderOrFiles,
  onImportZipFile,
  onImportDriveFile,
  importedSamples,
  onAssignImportedSampleToPad,
  onAssignFolderTo16Pads,
  onAuditionImportedSample,
  onSliceAcrossPads,
  onNormalizeAllPads,
  onTriggerPad,
  onOpenArchiveScour,
  shellTheme,
}) => {
  const theme = getThemeConfig(shellTheme);
  const activePad = pads[selectedPadId] ?? pads[0];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const singleFileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const zipInputRef = useRef<HTMLInputElement | null>(null);

  const [uploadBusy, setUploadBusy] = useState(false);
  const [wavZipBusy, setWavZipBusy] = useState(false);
  const [importReport, setImportReport] = useState<FolderImportReport | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [normalizeFeedback, setNormalizeFeedback] = useState<NormalizeAllResult | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFolderFilter, setActiveFolderFilter] = useState<string>('ALL');

  // Google Drive Auth & Browser state (token strictly in memory)
  const [needsAuth, setNeedsAuth] = useState<boolean>(() => !getDriveAccessToken());
  const [driveUserEmail, setDriveUserEmail] = useState<string | null>(null);
  const [driveSigningIn, setDriveSigningIn] = useState(false);
  const [driveLoading, setDriveLoading] = useState(false);
  const [driveSearch, setDriveSearch] = useState('');
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadProgressText, setDownloadProgressText] = useState<string>('');

  const loadDriveFiles = useCallback(async (token: string, query: string) => {
    setDriveLoading(true);
    setDriveError(null);
    try {
      const files = await listDriveSampleFiles(token, query);
      setDriveFiles(files);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to list Google Drive files.';
      if (msg === 'AUTH_EXPIRED') {
        setNeedsAuth(true);
        setDriveFiles([]);
      } else {
        setDriveError(msg);
      }
    } finally {
      setDriveLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = initDriveAuth(
      (user, token) => {
        setNeedsAuth(false);
        setDriveUserEmail(user.email || user.displayName || 'Google Drive Connected');
        void loadDriveFiles(token, '');
      },
      () => {
        setNeedsAuth(true);
        setDriveUserEmail(null);
      }
    );
    return () => unsub();
  }, [loadDriveFiles]);

  const handleDriveLogin = async () => {
    setDriveSigningIn(true);
    setDriveError(null);
    try {
      const res = await googleDriveSignIn();
      if (res) {
        setNeedsAuth(false);
        setDriveUserEmail(res.user.email || res.user.displayName || 'Google Drive Connected');
        await loadDriveFiles(res.accessToken, driveSearch);
      }
    } catch (err) {
      setDriveError(err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.');
    } finally {
      setDriveSigningIn(false);
    }
  };

  const handleDriveSignOut = async () => {
    await googleDriveSignOut();
    setNeedsAuth(true);
    setDriveUserEmail(null);
    setDriveFiles([]);
  };

  const handleImportFromDrive = async (fileMeta: DriveFileItem, loadOntoActivePad: boolean) => {
    const token = getDriveAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setDownloadingId(fileMeta.id);
    setDownloadProgressText('Connecting...');
    setImportError(null);
    setDriveError(null);
    try {
      const file = await downloadDriveFileAsFile(token, fileMeta, (loaded, total) => {
        if (total > 0) {
          const pct = Math.min(100, Math.round((loaded / total) * 100));
          setDownloadProgressText(`${pct}% (${formatBytes(loaded)})`);
        } else {
          setDownloadProgressText(formatBytes(loaded));
        }
      });
      setDownloadProgressText('Decoding...');
      const report = await onImportDriveFile(file, loadOntoActivePad ? activePad.id : undefined);
      setImportReport(report);
      setActiveFolderFilter('ALL');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to import file from Google Drive.';
      if (msg === 'AUTH_EXPIRED') {
        setNeedsAuth(true);
      } else {
        setDriveError(msg);
      }
    } finally {
      setDownloadingId(null);
      setDownloadProgressText('');
    }
  };

  const folderGroups = useMemo(() => {
    const groups = Array.from(new Set(importedSamples.map((s) => s.folderGroup)));
    return ['ALL', ...groups];
  }, [importedSamples]);

  const filteredLibrary = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return importedSamples.filter((item) => {
      if (activeFolderFilter !== 'ALL' && item.folderGroup !== activeFolderFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.relativePath.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [importedSamples, searchTerm, activeFolderFilter]);

  const activePadPeak = useMemo(() => {
    const buffersToScan: AudioBuffer[] = [];
    if (activePad.zones && activePad.zones.length > 0) {
      for (const z of activePad.zones) {
        if (z.buffer) buffersToScan.push(z.buffer);
      }
    } else if (activePad.buffer) {
      buffersToScan.push(activePad.buffer);
    }
    if (buffersToScan.length === 0) return null;

    let peak = 0;
    for (const buf of buffersToScan) {
      const total = buf.length;
      const start = Math.max(0, Math.min(total - 1, Math.floor(activePad.trimStart * total)));
      const end = Math.max(start + 1, Math.min(total, Math.ceil(activePad.trimEnd * total)));
      for (let ch = 0; ch < buf.numberOfChannels; ch++) {
        const data = buf.getChannelData(ch);
        for (let i = start; i < end; i++) {
          const abs = Math.abs(data[i]);
          if (abs > peak) peak = abs;
        }
      }
    }
    if (peak <= 0.0001) return null;

    const rawDbfs = 20 * Math.log10(peak);
    const outPeak = peak * activePad.level;
    const outDbfs = outPeak <= 0.0001 ? -96 : 20 * Math.log10(outPeak);
    return {
      rawDbfsStr: `${rawDbfs >= 0 ? '+' : ''}${rawDbfs.toFixed(1)} dBFS`,
      outDbfsStr: `${outDbfs >= 0 ? '+' : ''}${outDbfs.toFixed(1)} dBFS`,
    };
  }, [activePad]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activePad.buffer) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#0D1117';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 16; i++) {
      const gx = (i / 16) * w;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }

    const xStart = activePad.trimStart * w;
    const xEnd = activePad.trimEnd * w;
    ctx.fillStyle = `${theme.primary}18`;
    ctx.fillRect(xStart, 0, Math.max(2, xEnd - xStart), h);

    const waveGrad = ctx.createLinearGradient(0, 0, w, h);
    waveGrad.addColorStop(0, theme.waveformGradient[0]);
    waveGrad.addColorStop(0.5, theme.waveformGradient[1]);
    waveGrad.addColorStop(1, theme.waveformGradient[2]);

    // Subtle 0 dBFS ceiling rails
    const ceilingTop = h / 2 - h * 0.44;
    const ceilingBot = h / 2 + h * 0.44;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(0, ceilingTop);
    ctx.lineTo(w, ceilingTop);
    ctx.moveTo(0, ceilingBot);
    ctx.lineTo(w, ceilingBot);
    ctx.stroke();
    ctx.setLineDash([]);

    const data = activePad.buffer.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / w));
    const gainScale = Math.max(0.02, activePad.level);
    ctx.fillStyle = waveGrad;
    for (let x = 0; x < w; x++) {
      const idx = Math.floor((x / w) * data.length);
      let min = 1;
      let max = -1;
      for (let j = 0; j < step && idx + j < data.length; j++) {
        const s = Math.max(-1, Math.min(1, data[idx + j] * gainScale));
        if (s < min) min = s;
        if (s > max) max = s;
      }
      const yTop = h / 2 - max * (h * 0.44);
      const yBot = h / 2 - min * (h * 0.44);
      const inTrim = x >= xStart && x <= xEnd;
      ctx.globalAlpha = inTrim ? 1.0 : 0.34;
      ctx.fillRect(x, yTop, 1.5, Math.max(2, yBot - yTop));
    }
    ctx.globalAlpha = 1.0;

    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xStart, 0);
    ctx.lineTo(xStart, h);
    ctx.stroke();

    ctx.strokeStyle = theme.gridAccent;
    ctx.beginPath();
    ctx.moveTo(xEnd, 0);
    ctx.lineTo(xEnd, h);
    ctx.stroke();

    if (params.loopMode !== 'off') {
      const lx1 = (activePad.trimStart + params.loopStart * (activePad.trimEnd - activePad.trimStart)) * w;
      const lx2 = (activePad.trimStart + params.loopEnd * (activePad.trimEnd - activePad.trimStart)) * w;
      ctx.strokeStyle = theme.secondary;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(lx1, 0);
      ctx.lineTo(lx1, h);
      ctx.moveTo(lx2, 0);
      ctx.lineTo(lx2, h);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [activePad, params.loopMode, params.loopStart, params.loopEnd, theme]);

  const handleSingleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadBusy(true);
    setImportError(null);
    try {
      await onLoadSingleFileToPad(activePad.id, file);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Unable to decode selected audio file.');
    } finally {
      setUploadBusy(false);
      e.target.value = '';
    }
  };

  const handleFolderChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadBusy(true);
    setImportError(null);
    try {
      const report = await onImportFolderOrFiles(files);
      setImportReport(report);
      setActiveFolderFilter('ALL');
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Folder import failed.');
    } finally {
      setUploadBusy(false);
      e.target.value = '';
    }
  };

  const handleZipChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadBusy(true);
    setImportError(null);
    try {
      const report = await onImportZipFile(file);
      setImportReport(report);
      setActiveFolderFilter('ALL');
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'ZIP import failed.');
    } finally {
      setUploadBusy(false);
      e.target.value = '';
    }
  };

  const durationMs = activePad.buffer ? Math.round(activePad.buffer.duration * 1000) : 0;

  return (
    <div className="space-y-6">
      {/* Hidden File Pickers */}
      <input
        ref={singleFileInputRef}
        type="file"
        accept="audio/*,.wav,.mp3,.ogg,.flac,.aif,.aiff,.sf2,.sfz,.iso"
        onChange={handleSingleFileChange}
        className="hidden"
      />
      <input
        ref={folderInputRef}
        type="file"
        multiple
        {...({ webkitdirectory: '', directory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
        onChange={handleFolderChange}
        className="hidden"
      />
      <input
        ref={zipInputRef}
        type="file"
        accept=".zip,application/zip"
        onChange={handleZipChange}
        className="hidden"
      />

      {/* Header & Direct Actions */}
      <div className="rounded-xl bg-[#131720] border border-white/10 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-100">
              Sample Swap, ISO/SF2/SFZ Unpacker &amp; Slice Lab
            </h2>
            <p className="text-sm text-slate-400">
              Supports native <strong style={{ color: theme.secondary }}>.iso sampler discs</strong> (e.g. Vol.9 Psychic Horns, Vol.14 ESI GM),{' '}
              <strong style={{ color: theme.secondary }}>.sf2 SoundFonts</strong>, <strong style={{ color: theme.secondary }}>.sfz packs</strong>,{' '}
              <code>.zip</code> archives, and audio (<code>.wav, .aif, .mp3, .ogg, .flac</code>).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploadBusy}
              onClick={() => singleFileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{ backgroundColor: theme.primary, color: theme.onPrimaryText }}
            >
              <Upload className="w-4 h-4" />
              {uploadBusy ? 'Decoding...' : `Load File / .ISO -> Pad ${activePad.id + 1}`}
            </button>

            <button
              type="button"
              disabled={uploadBusy}
              onClick={() => folderInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-bold transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{
                backgroundColor: theme.bgLcdCard,
                color: theme.secondary,
                borderColor: `${theme.secondary}73`,
              }}
            >
              <FolderOpen className="w-4 h-4" />
              Import Sample Folder
            </button>

            <button
              type="button"
              disabled={uploadBusy}
              onClick={() => zipInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <FileArchive className="w-4 h-4" style={{ color: theme.primary }} />
              Import .ZIP Pack
            </button>

            <button
              type="button"
              onClick={onOpenArchiveScour}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Globe className="w-4 h-4" style={{ color: theme.secondary }} />
              Scour Archive.org
            </button>
          </div>
        </div>

        {/* Folder / ZIP / ISO Import Status Feedback */}
        {importReport && (
          <div
            className={`rounded-lg p-3 text-xs flex flex-wrap items-start gap-2.5 border ${
              importReport.decodedCount > 0 ? '' : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
            }`}
            style={
              importReport.decodedCount > 0
                ? {
                    backgroundColor: theme.bgLcdCard,
                    borderColor: `${theme.secondary}73`,
                    color: theme.textPrimary,
                  }
                : undefined
            }
          >
            {importReport.decodedCount > 0 ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: theme.secondary }} />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="font-semibold">
                Imported {importReport.decodedCount} playable audio sample{importReport.decodedCount === 1 ? '' : 's'}
                {(importReport.isoCount || 0) > 0 ? ` · ${importReport.isoCount} .ISO disc(s) unpacked` : ''}
                {(importReport.sf2Count || 0) > 0 ? ` · ${importReport.sf2Count} .SF2 bank(s) unpacked` : ''}
                {(importReport.sfzCount || 0) > 0 ? ` · ${importReport.sfzCount} .SFZ multi-zone instrument(s) mapped` : ''} into your Sample Library below.
              </div>
              {importReport.skippedFormats.length > 0 && (
                <div className="text-[11px] opacity-90">
                  Skipped raw floppy images ({importReport.skippedFormats.join(', ')}). Native playback supports <strong>.iso, .sf2, .sfz + audio, .wav, .aif/.aiff, .mp3, .ogg, .flac</strong>.
                </div>
              )}
              {importReport.failedFiles.length > 0 && (
                <div className="text-[11px] text-rose-300">
                  Could not decode {importReport.failedFiles.length} item(s): {importReport.failedFiles.slice(0, 4).join(', ')}
                </div>
              )}
            </div>
          </div>
        )}

        {importError && (
          <div className="rounded-lg bg-rose-950/50 border border-rose-500/40 p-3 text-xs text-rose-200">
            {importError}
          </div>
        )}
      </div>

      {/* Google Drive Disc & Sample Importer */}
      <div className="rounded-xl bg-[#131720] border border-white/10 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center border"
              style={{
                backgroundColor: theme.bgLcdCard,
                borderColor: `${theme.secondary}66`,
                color: theme.secondary,
              }}
            >
              <HardDrive className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-100">
                Google Drive Sample &amp; .ISO Browser
              </h3>
              <p className="text-xs text-slate-400">
                {needsAuth
                  ? 'Connect Google Drive to import your uploaded .iso collections (like Vol.14 ESI General Midi Collection.iso), .sf2 banks, .zip packs, or WAVs directly.'
                  : `Signed in${driveUserEmail ? ` as ${driveUserEmail}` : ''} · Select any file below to unpack into PROTOZOA.`}
              </p>
            </div>
          </div>

          {needsAuth ? (
            <button
              type="button"
              disabled={driveSigningIn}
              onClick={handleDriveLogin}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white hover:bg-slate-100 text-[#1f1f1f] border border-[#747775] text-xs font-semibold shadow-sm transition-colors whitespace-nowrap"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>{driveSigningIn ? 'Connecting...' : 'Sign in with Google'}</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={driveSearch}
                  onChange={(e) => setDriveSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const tok = getDriveAccessToken();
                      if (tok) void loadDriveFiles(tok, driveSearch);
                    }
                  }}
                  placeholder="Search Drive (e.g. Psychic, Vol.9, iso)..."
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#0B0D11] border border-white/15 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-white/40"
                />
              </div>
              <button
                type="button"
                disabled={driveLoading}
                onClick={() => {
                  const tok = getDriveAccessToken();
                  if (tok) void loadDriveFiles(tok, driveSearch);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-100 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${driveLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={handleDriveSignOut}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-400 hover:text-slate-200 whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {driveError && (
          <div className="rounded-lg bg-rose-950/50 border border-rose-500/40 p-2.5 text-xs text-rose-200">
            {driveError}
          </div>
        )}

        {!needsAuth && (
          driveLoading && driveFiles.length === 0 ? (
            <div className="py-5 text-center text-xs text-slate-400 font-mono">
              Listing audio &amp; .ISO discs from Google Drive...
            </div>
          ) : driveFiles.length === 0 ? (
            <div className="rounded-lg border border-dashed border-white/15 bg-[#0B0D11]/60 p-4 text-center text-xs text-slate-400">
              No matching audio, .ISO, .SF2, or .ZIP files found in Drive. Try clearing your search filter or upload files to Google Drive.
            </div>
          ) : (
            <div className="max-h-[200px] overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 pr-1">
              {driveFiles.map((f) => {
                const isIso = /\.iso$/i.test(f.name);
                const isBusy = downloadingId === f.id;
                return (
                  <div
                    key={f.id}
                    className="rounded-lg bg-[#0B0D11] border border-white/10 p-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {isIso && <Disc className="w-3.5 h-3.5 shrink-0" style={{ color: theme.primary }} />}
                        <span className="text-xs font-semibold text-slate-100 truncate">
                          {f.name}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 tabular-nums">
                        {isBusy ? downloadProgressText : formatBytes(f.size)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={downloadingId !== null}
                        onClick={() => void handleImportFromDrive(f, false)}
                        className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold whitespace-nowrap disabled:opacity-40"
                        style={{ color: theme.secondary }}
                      >
                        {isBusy ? 'Busy...' : 'Unpack'}
                      </button>
                      <button
                        type="button"
                        disabled={downloadingId !== null}
                        onClick={() => void handleImportFromDrive(f, true)}
                        className="px-2 py-1 rounded text-[10px] font-bold whitespace-nowrap disabled:opacity-40 transition-opacity hover:opacity-90"
                        style={{ backgroundColor: theme.primary, color: theme.onPrimaryText }}
                      >
                        Load P{activePad.id + 1}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>

      {/* Pad Selector Strip + Normalize All (0 dBFS) Toolbar */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-display text-sm font-bold text-slate-100">
              16-Pad Sample Bank (P1–P16)
            </h3>
            {activePadPeak && (
              <span
                className="px-2 py-0.5 rounded border font-mono text-[11px] tabular-nums"
                style={{
                  backgroundColor: theme.bgLcdCard,
                  borderColor: `${theme.secondary}4D`,
                  color: theme.secondary,
                }}
              >
                P{activePad.id + 1} Peak: {activePadPeak.rawDbfsStr} &rarr; Out: {activePadPeak.outDbfsStr}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {normalizeFeedback && (
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-[11px] font-semibold"
                style={{
                  backgroundColor: theme.bgLcdCard,
                  borderColor: `${theme.secondary}66`,
                  color: theme.secondary,
                }}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Normalized {normalizeFeedback.normalizedCount}/{normalizeFeedback.scannedCount} pads to 0 dBFS
                {normalizeFeedback.maxBoostDb > 0 ? ` (max +${normalizeFeedback.maxBoostDb} dB)` : ''}
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                const res = onNormalizeAllPads();
                setNormalizeFeedback(res);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-opacity hover:opacity-90"
              style={{
                backgroundColor: theme.primary,
                color: theme.onPrimaryText,
                borderColor: theme.accent,
              }}
              title="Scan all 16 pads and adjust each pad's Level (P24) gain parameter to 0 dBFS peak"
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>Normalize All</span>
              <span className="font-mono text-[10px] opacity-85">0 dBFS</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-16 gap-1.5">
          {pads.map((pad) => {
            const isCustom = pad.sourceOrigin !== 'factory';
            const isSelected = selectedPadId === pad.id;
            return (
              <button
                key={pad.id}
                type="button"
                onClick={() => onSelectPad(pad.id)}
                className={`px-2 py-2 rounded-lg text-left border transition-colors ${
                  isSelected || isCustom
                    ? ''
                    : 'bg-[#131720] text-slate-300 border-white/10 hover:border-white/25'
                }`}
                style={
                  isSelected
                    ? {
                        backgroundColor: theme.primary,
                        color: theme.onPrimaryText,
                        borderColor: theme.accent,
                      }
                    : isCustom
                    ? {
                        backgroundColor: theme.bgLcdCard,
                        color: theme.secondary,
                        borderColor: `${theme.secondary}73`,
                      }
                    : undefined
                }
              >
                <div className="flex items-center justify-between font-mono text-[10px] font-bold">
                  <span>P{pad.id + 1}</span>
                  <span>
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
                      : `${Math.round(pad.level * 100)}%`}
                  </span>
                </div>
                <div className="text-[11px] font-semibold truncate">{pad.label}</div>
                {pad.sourceOrigin !== 'factory' && (
                  <div className="text-[9px] font-mono opacity-80 tabular-nums">
                    {Math.round(pad.level * 100)}% gain
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Imported Folder / ZIP / ISO Sample Library Browser */}
      <div className="rounded-xl bg-[#131720] border border-white/10 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-100">
              Imported Sample, .ISO &amp; ZIP Library ({importedSamples.length})
            </h3>
            <p className="text-xs text-slate-400">
              Click <strong>Load P{activePad.id + 1} ({activePad.label})</strong> on any sound to swap it onto the active pad, or load 16 samples across the bank.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter (e.g. horn, choir, brass)..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#0B0D11] border border-white/15 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-white/40"
              />
            </div>

            {filteredLibrary.length > 0 && (
              <>
                <button
                  type="button"
                  disabled={wavZipBusy}
                  onClick={async () => {
                    setWavZipBusy(true);
                    try {
                      const label =
                        activeFolderFilter !== 'ALL'
                          ? activeFolderFilter
                          : searchTerm.trim()
                          ? `protozoa-${searchTerm.trim()}`
                          : 'protozoa-mpc-library';
                      await exportSamplesToWavZip(filteredLibrary, label);
                    } finally {
                      setWavZipBusy(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold whitespace-nowrap transition-opacity hover:opacity-90 disabled:opacity-50"
                  style={{
                    backgroundColor: theme.bgLcdCard,
                    color: theme.secondary,
                    borderColor: `${theme.secondary}73`,
                  }}
                  title="Download unpacked WAVs in a ZIP ready for /MPC Documents/Samples/Protozoa"
                >
                  <Download className="w-3.5 h-3.5" />
                  {wavZipBusy
                    ? 'Packing WAVs...'
                    : `Export ${filteredLibrary.length} WAVs (.ZIP)`}
                </button>

                <button
                  type="button"
                  onClick={() => onAssignFolderTo16Pads(filteredLibrary.slice(0, 16))}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-opacity hover:opacity-90"
                  style={{ backgroundColor: theme.secondary, color: theme.onSecondaryText }}
                >
                  Load First 16 to Pads 1–16
                </button>
              </>
            )}
          </div>
        </div>

        {importedSamples.length > 0 && folderGroups.length > 2 && (
          <div className="flex flex-wrap gap-1.5">
            {folderGroups.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setActiveFolderFilter(grp)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold ${
                  activeFolderFilter === grp
                    ? ''
                    : 'bg-[#0B0D11] text-slate-300 border border-white/10 hover:border-white/25'
                }`}
                style={
                  activeFolderFilter === grp
                    ? { backgroundColor: theme.primary, color: theme.onPrimaryText }
                    : undefined
                }
              >
                {grp}
              </button>
            ))}
          </div>
        )}

        {importedSamples.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/15 bg-[#0B0D11]/60 p-6 text-center space-y-2">
            <p className="text-xs text-slate-300">
              No local folder, <code>.iso</code> disc, or Drive file imported yet. Load your local <code>.iso</code> (e.g. <strong>Vol.9 Psychic Horns</strong>), import a sample folder, or connect Google Drive above.
            </p>
          </div>
        ) : filteredLibrary.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            No imported samples match &ldquo;{searchTerm}&rdquo;.
          </div>
        ) : (
          <div className="max-h-[240px] overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 pr-1">
            {filteredLibrary.map((item) => (
              <div
                key={item.id}
                className="rounded-lg bg-[#0B0D11] border border-white/10 p-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-100 truncate">{item.name}</div>
                  <div className="text-[10px] font-mono text-slate-400 truncate tabular-nums">
                    {item.folderGroup} · {item.zones ? `${item.zones.length} Keyzones` : `${item.durationSec.toFixed(2)}s`}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAuditionImportedSample(item)}
                    className="p-1.5 rounded bg-white/10 hover:bg-white/20"
                    style={{ color: theme.secondary }}
                    title="Audition Sample"
                  >
                    <Play className="w-3 h-3 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAssignImportedSampleToPad(activePad.id, item)}
                    className="px-2 py-1 rounded text-[10px] font-bold whitespace-nowrap transition-opacity hover:opacity-90"
                    style={{ backgroundColor: theme.primary, color: theme.onPrimaryText }}
                  >
                    Load P{activePad.id + 1}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Waveform & Trim Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-xl bg-[#131720] border border-white/10 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-xs" style={{ color: theme.accent }}>
                PAD {activePad.id + 1} · {activePad.sourceName}
              </span>
              <h3 className="font-display text-lg font-bold text-slate-100">{activePad.label}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {durationMs} ms · {activePad.buffer?.sampleRate ?? 44100} Hz
              </span>
              <button
                type="button"
                disabled={!activePad.buffer}
                onClick={() => exportPadToWavFile(activePad)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-100 text-xs font-semibold whitespace-nowrap disabled:opacity-40"
                title="Download trimmed active pad audio as 16-bit WAV"
              >
                <Download className="w-3.5 h-3.5" style={{ color: theme.secondary }} />
                Save P{activePad.id + 1} WAV
              </button>
              <button
                type="button"
                onClick={() => onSliceAcrossPads(activePad.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-100 text-xs font-semibold whitespace-nowrap"
              >
                <Scissors className="w-3.5 h-3.5" style={{ color: theme.primary }} />
                Chop 16 Slices
              </button>
              <button
                type="button"
                onClick={() => onTriggerPad(activePad.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-opacity hover:opacity-90"
                style={{ backgroundColor: theme.secondary, color: theme.onSecondaryText }}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Audition P{activePad.id + 1}
              </button>
            </div>
          </div>

          <div className="rounded-lg overflow-hidden border border-white/10">
            <canvas ref={canvasRef} width={760} height={220} className="w-full h-[220px] block" />
          </div>

          {/* Company-Standard 9-Lobe TactileKnob Trim & Loop Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <TactileKnob
              ccTag="QL1 · P21"
              shortLabel="TRIM ST"
              label="Pad Trim Start (P21)"
              value={activePad.trimStart}
              min={0}
              max={0.94}
              step={0.005}
              unit="%"
              defaultValue={0}
              theme={shellTheme}
              knobAccent="default"
              onChange={(val) =>
                onUpdatePad(activePad.id, {
                  trimStart: Math.max(0, Math.min(val, activePad.trimEnd - 0.04)),
                })
              }
            />

            <TactileKnob
              ccTag="QL2 · P22"
              shortLabel="TRIM END"
              label="Pad Trim End (P22)"
              value={activePad.trimEnd}
              min={0.05}
              max={1}
              step={0.005}
              unit="%"
              defaultValue={1}
              theme={shellTheme}
              knobAccent="default"
              onChange={(val) =>
                onUpdatePad(activePad.id, {
                  trimEnd: Math.min(1, Math.max(val, activePad.trimStart + 0.04)),
                })
              }
            />

            <TactileKnob
              ccTag="QL3 · P16"
              shortLabel="LOOP ST"
              label="Loop Start (P16)"
              value={params.loopStart}
              min={0}
              max={0.92}
              step={0.01}
              unit="%"
              defaultValue={0.22}
              theme={shellTheme}
              knobAccent="default"
              onChange={(val) =>
                onUpdateParam('loopStart', Math.min(val, params.loopEnd - 0.05))
              }
            />

            <TactileKnob
              ccTag="QL4 · P17"
              shortLabel="LOOP END"
              label="Loop End (P17)"
              value={params.loopEnd}
              min={0.08}
              max={1}
              step={0.01}
              unit="%"
              defaultValue={0.86}
              theme={shellTheme}
              knobAccent="default"
              onChange={(val) =>
                onUpdateParam('loopEnd', Math.max(val, params.loopStart + 0.05))
              }
            />
          </div>
        </div>

        {/* Right: MPC Pad VST2 Parameters */}
        <div className="lg:col-span-4 rounded-xl bg-[#131720] border border-white/10 p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-slate-100">MPC Pad Parameters</h3>
            <div className="inline-flex items-center rounded-md bg-[#0B0D11] border border-white/10">
              <button
                type="button"
                aria-label="Previous Pad"
                onClick={() => onSelectPad((activePad.id + 15) % 16)}
                className="p-1.5 text-slate-300 hover:text-white"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 font-mono text-xs font-bold tabular-nums" style={{ color: theme.secondary }}>
                PAD {activePad.id + 1}
              </span>
              <button
                type="button"
                aria-label="Next Pad"
                onClick={() => onSelectPad((activePad.id + 1) % 16)}
                className="p-1.5 text-slate-300 hover:text-white"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div
            className="rounded-lg border px-3 py-2 flex items-center justify-between gap-2"
            style={{ backgroundColor: theme.bgLcdCard, borderColor: `${theme.secondary}4D` }}
          >
            <span className="font-mono text-xs font-bold truncate" style={{ color: theme.secondary }}>
              {activePad.label.toUpperCase()}
            </span>
            <span className="font-mono text-[10px] shrink-0" style={{ color: theme.accent }}>
              MIDI {activePad.midiNote}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <TactileKnob
              size="sm"
              ccTag="P23"
              shortLabel="PITCH"
              label="Pad Pitch Offset (P23)"
              value={activePad.pitchOffset}
              min={-24}
              max={24}
              step={1}
              unit="st"
              bipolar
              defaultValue={0}
              theme={shellTheme}
              knobAccent="default"
              onChange={(val) => onUpdatePad(activePad.id, { pitchOffset: val })}
            />

            <TactileKnob
              size="sm"
              ccTag="P24"
              shortLabel="LEVEL"
              label="Pad Level (P24)"
              value={activePad.level}
              min={0}
              max={8.0}
              step={0.01}
              unit="%"
              defaultValue={1.0}
              theme={shellTheme}
              knobAccent="default"
              onChange={(val) => onUpdatePad(activePad.id, { level: val })}
            />

            <TactileKnob
              size="sm"
              ccTag="P25"
              shortLabel="PAN"
              label="Stereo Pan (P25)"
              value={activePad.pan}
              min={-1}
              max={1}
              step={0.05}
              unit="pan"
              bipolar
              defaultValue={0}
              theme={shellTheme}
              knobAccent="default"
              onChange={(val) => onUpdatePad(activePad.id, { pan: val })}
            />
          </div>

          {activePadPeak && (
            <div className="rounded-lg bg-[#0B0D11] border border-white/10 px-3 py-2 flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-slate-400">
                RAW: <strong className="text-slate-200">{activePadPeak.rawDbfsStr}</strong>
              </span>
              <span style={{ color: theme.accent }}>
                PAD OUT: <strong>{activePadPeak.outDbfsStr}</strong>
              </span>
            </div>
          )}

          <div className="pt-2 border-t border-white/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300">P18 · Sustain Loop Mode</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateParam('loopMode', params.loopMode === 'off' ? 'forward' : 'off')
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B0D11] border border-white/15 text-xs font-mono"
                style={{ color: theme.secondary }}
              >
                <RotateCw className="w-3.5 h-3.5" />
                {params.loopMode.toUpperCase()}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300">P26 · Choke Group (Hats)</span>
              <button
                type="button"
                onClick={() =>
                  onUpdatePad(activePad.id, { chokeGroup: activePad.chokeGroup === 1 ? 0 : 1 })
                }
                className="px-3 py-1.5 rounded-lg bg-[#0B0D11] border border-white/15 text-xs font-mono text-slate-200"
              >
                {activePad.chokeGroup === 1 ? 'GROUP 1 (ACTIVE)' : 'NONE'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
