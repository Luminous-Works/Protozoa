import React, { useEffect, useState } from 'react';
import { Search, ExternalLink, Download, Play, Scissors, Loader2, Disc, AlertCircle, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { ArchiveAudioFile, ArchiveItemDetail, ArchiveSearchItem, PadSlot, ShellTheme } from '../types/proteus';
import { ARCHIVE_QUICK_QUERIES } from '../openmpc/presets';
import { getThemeConfig } from '../utils/themeHelper';

interface ArchiveScourProps {
  pads: PadSlot[];
  selectedPadId: number;
  onSelectPad: (padId: number) => void;
  onLoadArchiveAudioToPad: (
    padId: number,
    streamUrl: string,
    title: string,
    autoSlice: boolean
  ) => Promise<void>;
  onOpenInSampleLab?: () => void;
  shellTheme?: ShellTheme;
}

export const ArchiveScour: React.FC<ArchiveScourProps> = ({
  pads,
  selectedPadId,
  onSelectPad,
  onLoadArchiveAudioToPad,
  onOpenInSampleLab,
  shellTheme = 'proteus-yellow',
}) => {
  const [query, setQuery] = useState('Emulator II');
  const [audioOnly, setAudioOnly] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [results, setResults] = useState<ArchiveSearchItem[]>([]);

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [itemDetail, setItemDetail] = useState<ArchiveItemDetail | null>(null);
  const [loadingItem, setLoadingItem] = useState(false);
  const [itemError, setItemError] = useState<string | null>(null);

  const [loadingFileKey, setLoadingFileKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [previewAudio, setPreviewAudio] = useState<HTMLAudioElement | null>(null);
  const [previewingUrl, setPreviewingUrl] = useState<string | null>(null);

  const theme = getThemeConfig(shellTheme);

  const runSearch = async (searchQuery: string, onlyAudio = audioOnly) => {
    setSearching(true);
    setSearchError(null);
    try {
      const res = await fetch(
        `/api/archive/search?q=${encodeURIComponent(searchQuery)}&audioOnly=${onlyAudio ? 'true' : 'false'}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Archive search failed');
      setResults(data.items || []);
      if (data.items?.length > 0 && !selectedItemId) {
        void inspectItem(data.items[0].identifier);
      }
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Unable to reach Internet Archive');
    } finally {
      setSearching(false);
    }
  };

  const inspectItem = async (identifier: string) => {
    setSelectedItemId(identifier);
    setLoadingItem(true);
    setItemError(null);
    try {
      const res = await fetch(`/api/archive/item/${encodeURIComponent(identifier)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not inspect Archive item');
      setItemDetail(data);
    } catch (err) {
      setItemError(err instanceof Error ? err.message : 'Item metadata lookup failed');
      setItemDetail(null);
    } finally {
      setLoadingItem(false);
    }
  };

  useEffect(() => {
    void runSearch('Emulator II', true);
    return () => {
      previewAudio?.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAuditionStream = (file: ArchiveAudioFile) => {
    if (previewingUrl === file.streamUrl && previewAudio) {
      previewAudio.pause();
      setPreviewingUrl(null);
      return;
    }
    previewAudio?.pause();
    const audio = new Audio(file.streamUrl);
    audio.onended = () => setPreviewingUrl(null);
    void audio.play();
    setPreviewAudio(audio);
    setPreviewingUrl(file.streamUrl);
  };

  const handleLoadToSampler = async (file: ArchiveAudioFile, autoSlice: boolean) => {
    const key = `${file.name}-${autoSlice ? 'slice' : 'pad'}`;
    setLoadingFileKey(key);
    setStatusMessage(null);
    try {
      await onLoadArchiveAudioToPad(selectedPadId, file.streamUrl, file.title || file.name, autoSlice);
      const isSf2 = file.name.toLowerCase().endsWith('.sf2');
      setStatusMessage(
        isSf2
          ? `Unpacked SF2 "${file.title}" into your Sample Library and loaded Preset onto Pad ${selectedPadId + 1}.`
          : autoSlice
          ? `Decoded "${file.title}" and chopped 16 slices across MPC Pads 1–16.`
          : `Decoded "${file.title}" into Pad ${selectedPadId + 1} (${pads[selectedPadId]?.label}).`
      );
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? `Load note: ${err.message}` : 'Failed to load Archive audio'
      );
    } finally {
      setLoadingFileKey(null);
    }
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return '—';
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="rounded-xl bg-[#131720] border border-white/10 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-100">
              Internet Archive Sound Scour
            </h2>
            <p className="text-sm text-slate-400">
              Search live Archive.org recordings of E-mu Emulator II, Emax, Proteus, and classic drum machines, audition streams, and decode directly into PROTOZOA pads.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Target Pad:</span>
            <div className="inline-flex items-center rounded-lg bg-[#0B0D11] border border-white/15">
              <button
                type="button"
                aria-label="Previous Target Pad"
                onClick={() => onSelectPad((selectedPadId + 15) % 16)}
                className="p-1.5 text-slate-300 hover:text-white"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2.5 py-1 font-mono text-xs whitespace-nowrap" style={{ color: theme.secondary }}>
                Pad {selectedPadId + 1} · {pads[selectedPadId]?.label}
              </span>
              <button
                type="button"
                aria-label="Next Target Pad"
                onClick={() => onSelectPad((selectedPadId + 1) % 16)}
                className="p-1.5 text-slate-300 hover:text-white"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSearch(query, audioOnly);
          }}
          className="flex flex-wrap items-center gap-2.5"
        >
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Archive.org (e.g. Emulator II, Emax, Proteus, 12-bit drums)..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0B0D11] border border-white/15 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              style={{ '--tw-ring-color': theme.primary } as React.CSSProperties}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !audioOnly;
              setAudioOnly(next);
              void runSearch(query, next);
            }}
            className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
              audioOnly ? '' : 'bg-[#0B0D11] text-slate-300 border-white/15'
            }`}
            style={
              audioOnly
                ? { backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}66` }
                : undefined
            }
          >
            {audioOnly ? 'Audio Streams Only' : 'All Media Types'}
          </button>

          <button
            type="submit"
            disabled={searching}
            className="px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap inline-flex items-center gap-1.5"
            style={{ backgroundColor: theme.primary, color: theme.onPrimaryText }}
          >
            {searching && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {searching ? 'Scouring Archive...' : 'Scour Archive'}
          </button>

          {onOpenInSampleLab && (
            <button
              type="button"
              onClick={onOpenInSampleLab}
              className="px-3 py-2 rounded-lg bg-[#1A202C] hover:bg-[#232B3B] text-slate-200 border border-white/15 text-xs font-bold transition-colors whitespace-nowrap"
            >
              Open Sample Lab
            </button>
          )}
        </form>

        {/* Quick Queries */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-mono text-slate-400">QUICK SCOUR:</span>
          {ARCHIVE_QUICK_QUERIES.map((qObj) => (
            <button
              key={qObj.label}
              type="button"
              onClick={() => {
                setQuery(qObj.query);
                void runSearch(qObj.query, audioOnly);
              }}
              className="px-2.5 py-1 rounded-md bg-[#0B0D11] hover:bg-[#161C26] border border-white/10 text-xs font-mono text-slate-300 transition-colors whitespace-nowrap"
            >
              {qObj.label}
            </button>
          ))}
        </div>

        {searchError && (
          <div className="rounded-lg bg-rose-950/40 border border-rose-500/40 p-3 text-xs text-rose-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{searchError}</span>
          </div>
        )}

        {statusMessage && (
          <div
            className="rounded-lg p-3 text-xs flex items-center gap-2 border"
            style={{ backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}66` }}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>

      {/* Results & Item Detail Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Search Results List */}
        <div className="lg:col-span-5 rounded-xl bg-[#131720] border border-white/10 p-4 space-y-3">
          <div className="flex items-center justify-between font-mono text-xs text-slate-400 border-b border-white/10 pb-2">
            <span>ARCHIVE COLLECTIONS</span>
            <span className="tabular-nums">{results.length} items</span>
          </div>

          <div className="space-y-2 max-h-[580px] overflow-y-auto">
            {searching && results.length === 0 ? (
              <div className="py-16 text-center space-y-2 text-slate-400 text-xs">
                <Loader2 className="w-6 h-6 animate-spin mx-auto" style={{ color: theme.primary }} />
                <p>Querying Internet Archive metadata...</p>
              </div>
            ) : results.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No archive items found for &ldquo;{query}&rdquo;. Try another quick query above.
              </div>
            ) : (
              results.map((item) => {
                const isSelected = item.identifier === selectedItemId;
                return (
                  <div
                    key={item.identifier}
                    onClick={() => void inspectItem(item.identifier)}
                    className={`rounded-xl p-3 border cursor-pointer transition-colors space-y-1.5 ${
                      isSelected ? 'shadow-md' : 'bg-[#0B0E14] border-white/10 hover:border-white/25'
                    }`}
                    style={
                      isSelected
                        ? { backgroundColor: theme.bgLcdCard, borderColor: theme.secondary }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold truncate" style={{ color: theme.secondary }}>
                        {item.title}
                      </span>
                      {item.downloads > 0 && (
                        <span className="font-mono text-[10px] text-slate-400 shrink-0 tabular-nums">
                          {item.downloads} dL
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1">
                      <span>{item.mediatype.toUpperCase()}</span>
                      <span>{item.date || 'Archive.org'}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Item Audio Streams & Decoders */}
        <div className="lg:col-span-7 rounded-xl bg-[#131720] border border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-100">
                {itemDetail ? itemDetail.title : 'Select Archive Collection'}
              </h3>
              {itemDetail && (
                <p className="text-xs text-slate-400 mt-0.5">
                  Archive.org Contributor · {itemDetail.files.length} playable audio files
                </p>
              )}
            </div>

            {selectedItemId && (
              <a
                href={`https://archive.org/details/${selectedItemId}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 whitespace-nowrap"
              >
                Open on Archive.org
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {loadingItem ? (
            <div className="py-24 text-center space-y-2 text-slate-400 text-xs">
              <Loader2 className="w-6 h-6 animate-spin mx-auto" style={{ color: theme.primary }} />
              <p>Inspecting audio file streams...</p>
            </div>
          ) : itemError ? (
            <div className="py-12 text-center text-xs text-rose-300">
              {itemError}
            </div>
          ) : !itemDetail ? (
            <div className="py-24 text-center text-xs text-slate-400">
              Select an item from the left search list to view and load audio streams into PROTOZOA.
            </div>
          ) : itemDetail.files.length === 0 ? (
            <div className="py-16 text-center space-y-2 text-xs text-slate-400">
              <p>This archive item contains disk images/ISOs rather than direct WAV/MP3 audio streams.</p>
              <p>Try another collection with &ldquo;Audio Streams Only&rdquo; enabled to audition &amp; sample directly.</p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              {itemDetail.files.map((file) => {
                const isPreviewing = previewingUrl === file.streamUrl;
                const isDatasetLoading = loadingFileKey === `${file.name}-pad` || loadingFileKey === `${file.name}-slice`;

                return (
                  <div
                    key={file.name}
                    className="rounded-xl bg-[#0B0E14] border border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-200">
                        <span className="truncate">{file.title || file.name}</span>
                        <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-slate-300 shrink-0 uppercase">
                          {file.format}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-[11px] font-mono text-slate-400 tabular-nums">
                        <span>{formatBytes(file.sizeBytes)}</span>
                        {file.durationSec !== null && file.durationSec > 0 && <span>{Math.round(file.durationSec)}s</span>}
                        <span className="text-slate-500 truncate">{file.name}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAuditionStream(file)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                          isPreviewing ? 'bg-amber-500 text-amber-950' : 'bg-white/10 hover:bg-white/20 text-slate-200'
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        {isPreviewing ? 'Stop' : 'Audition'}
                      </button>

                      <button
                        type="button"
                        disabled={isDatasetLoading}
                        onClick={() => void handleLoadToSampler(file, false)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap"
                        style={{ backgroundColor: theme.primary, color: theme.onPrimaryText }}
                      >
                        {isDatasetLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                        Load P{selectedPadId + 1}
                      </button>

                      <button
                        type="button"
                        disabled={isDatasetLoading}
                        onClick={() => void handleLoadToSampler(file, true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap border"
                        style={{ backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}66` }}
                      >
                        <Scissors className="w-3 h-3" />
                        Chop 16 Pads
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
