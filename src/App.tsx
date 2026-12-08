import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  FolderImportReport,
  ImportedSampleItem,
  NormalizeAllResult,
  PadSlot,
  PianoRollNote,
  QLinkBankId,
  SequencerPattern,
  ShellTheme,
  SongSection,
  SynthParams,
  SynthPreset,
  TransportState,
  WorkspaceView,
} from './types/proteus';
import { DEFAULT_PARAMS, SYNTH_PRESETS } from './openmpc/presets';
import {
  buildFactoryPattern,
  createBassStarterNotes,
  createEmptySteps,
  GROOVE_TEMPLATES,
  MAX_SEQ_STEPS,
} from './openmpc/grooveTemplates';
import {
  buildStandardMidiCCDefaults,
  LastMidiEventInfo,
  loadMidiLearnMappings,
  MAPPABLE_PARAM_BY_ID,
  MappableParamKey,
  MidiLearnMap,
  saveMidiLearnMappings,
  scaleMidiValueToParam,
} from './openmpc/midiLearn';
import { generateOpenMpcArtifacts } from './openmpc/templates';

export { MAX_SEQ_STEPS };
import { protozoaEngine } from './audio/proteusEngine';
import { parseSf2ArrayBuffer } from './audio/sf2Parser';
import { parseSfzDefinition, resolveSfzKeyZones } from './audio/sfzParser';
import { parseIsoDiscImage } from './audio/isoParser';
import { MasterTransport } from './components/MasterTransport';
import { LoadedSampleFinder } from './components/LoadedSampleFinder';
import { SoundNavigatorModal } from './components/SoundNavigatorModal';
import { ProteusHardware } from './components/ProteusHardware';
import { SampleLab } from './components/SampleLab';
import { ArchiveScour } from './components/ArchiveScour';
import { OperatorManual } from './components/OperatorManual';
import { OpenMpcExport } from './components/OpenMpcExport';
import { getThemeConfig } from './utils/themeHelper';

// 24 multi-genre beat & groove templates live in ./openmpc/grooveTemplates.ts

function buildInitialPatterns(): Record<string, SequencerPattern> {
  return {
    A: buildFactoryPattern('A', 0, 8),
    B: buildFactoryPattern('B', 1, 8),
    C: buildFactoryPattern('C', 0, 16),
    D: buildFactoryPattern('D', 1, 16),
  };
}

function build128BarSongSections(): SongSection[] {
  // 8 sections x 16 bars = 128 bars total
  return [
    { id: 's1', patternId: 'A', repeats: 2, label: 'Intro Groove' },
    { id: 's2', patternId: 'C', repeats: 2, label: 'Verse 1 (16-Bar)' },
    { id: 's3', patternId: 'B', repeats: 2, label: 'Hook / Chorus 1' },
    { id: 's4', patternId: 'D', repeats: 2, label: 'Bridge & Outro' },
  ];
}

export default function App() {
  const [view, setView] = useState<WorkspaceView>('instrument');
  const [shellTheme, setShellTheme] = useState<ShellTheme>('proteus-yellow');
  const [params, setParams] = useState<SynthParams>(DEFAULT_PARAMS);
  const [activePreset, setActivePreset] = useState<SynthPreset>(SYNTH_PRESETS[0]);
  const [qLinkBank, setQLinkBank] = useState<QLinkBankId>(1);
  const [lcdPage, setLcdPage] = useState<'waveform' | 'filter' | 'matrix'>('waveform');

  const [pads, setPads] = useState<PadSlot[]>(() => protozoaEngine.buildStarterPadKit());
  const [selectedPadId, setSelectedPadId] = useState<number>(0);
  const [melodicPadId, setMelodicPadId] = useState<number>(10); // Default Pad 11: 2044 Bass C1
  const [triggeredPadIds, setTriggeredPadIds] = useState<number[]>([]);
  const [activeVoices, setActiveVoices] = useState<number>(0);

  const [patterns, setPatterns] = useState<Record<string, SequencerPattern>>(buildInitialPatterns);
  const [songChain, setSongChain] = useState<SongSection[]>(build128BarSongSections);
  const [transport, setTransport] = useState<TransportState>({
    bpm: 92,
    swing: 57,
    mode: 'pattern',
    activePatternId: 'A',
    metronome: false,
    quantization: '1/16',
  });

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [currentSongSectionIdx, setCurrentSongSectionIdx] = useState<number>(0);
  const [songCurrentBar, setSongCurrentBar] = useState<number>(1);
  const [rewindNonce, setRewindNonce] = useState<number>(0);

  const [presetModalOpen, setPresetModalOpen] = useState<boolean>(false);
  const [sampleFinderOpen, setSampleFinderOpen] = useState<boolean>(false);

  const [midiConnectedName, setMidiConnectedName] = useState<string | null>(null);
  const [midiLearnMode, setMidiLearnMode] = useState<boolean>(false);
  const [armedMidiParam, setArmedMidiParam] = useState<MappableParamKey | null>(null);
  const [midiMappings, setMidiMappings] = useState<MidiLearnMap>(() => loadMidiLearnMappings());
  const [midiChannelLock, setMidiChannelLock] = useState<boolean>(false);
  const [lastMidiEvent, setLastMidiEvent] = useState<LastMidiEventInfo | null>(null);
  const [qwertyEnabled, setQwertyEnabled] = useState<boolean>(true);
  const [zipBusy, setZipBusy] = useState<boolean>(false);
  const [importedSamples, setImportedSamples] = useState<ImportedSampleItem[]>([]);

  const activePattern = patterns[transport.activePatternId] ?? patterns.A;

  const songTotalBars = useMemo(() => {
    return songChain.reduce((acc, sec) => {
      const p = patterns[sec.patternId];
      return acc + (p?.barCount ?? 4) * sec.repeats;
    }, 0);
  }, [songChain, patterns]);

  // Refs for real-time sequencer & MIDI callbacks
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const padsRef = useRef(pads);
  padsRef.current = pads;
  const patternsRef = useRef(patterns);
  patternsRef.current = patterns;
  const songChainRef = useRef(songChain);
  songChainRef.current = songChain;
  const transportRef = useRef(transport);
  transportRef.current = transport;
  const selectedPadRef = useRef(selectedPadId);
  selectedPadRef.current = selectedPadId;
  const midiMappingsRef = useRef(midiMappings);
  midiMappingsRef.current = midiMappings;
  const armedMidiParamRef = useRef(armedMidiParam);
  armedMidiParamRef.current = armedMidiParam;
  const midiChannelLockRef = useRef(midiChannelLock);
  midiChannelLockRef.current = midiChannelLock;

  useEffect(() => {
    saveMidiLearnMappings(midiMappings);
  }, [midiMappings]);

  const flashPad = useCallback((padId: number) => {
    setTriggeredPadIds((prev) => (prev.includes(padId) ? prev : [...prev, padId]));
    setTimeout(() => {
      setTriggeredPadIds((prev) => prev.filter((id) => id !== padId));
    }, 115);
  }, []);

  const triggerPad = useCallback(
    (
      padId: number,
      velocity = 112,
      chromaticOffset = 0,
      usePadTrimOnly = true,
      gateDurationSec?: number,
      ribbonStutterMod?: number
    ) => {
      const pad = padsRef.current[padId];
      if (!pad) return;
      protozoaEngine.triggerPad(
        pad,
        paramsRef.current,
        velocity,
        chromaticOffset,
        usePadTrimOnly,
        gateDurationSec,
        ribbonStutterMod
      );
      flashPad(padId);
      setActiveVoices(protozoaEngine.getActiveVoiceCount());
    },
    [flashPad]
  );

  const handleHardwareTriggerPad = useCallback(
    (
      padId: number,
      vel?: number,
      chromaticOffset = 0,
      gateDurationSec?: number,
      ribbonStutterMod?: number
    ) => {
      triggerPad(padId, vel, chromaticOffset, true, gateDurationSec, ribbonStutterMod);
    },
    [triggerPad]
  );

  const handleUpdateParam = useCallback(<K extends keyof SynthParams>(key: K, value: SynthParams[K]) => {
    setParams((prev) => {
      const next = { ...prev, [key]: value };
      protozoaEngine.updateMasterBus(next);
      return next;
    });
  }, []);

  const handleSelectPreset = useCallback(
    (preset: SynthPreset, switchToRecommendedPad = false) => {
      setActivePreset(preset);
      setParams((prev) => {
        const next = { ...prev, ...preset.params };
        protozoaEngine.updateMasterBus(next);
        return next;
      });
      if (switchToRecommendedPad) {
        setSelectedPadId(preset.recommendedPadId);
        if (preset.kind === 'preset') {
          setMelodicPadId(preset.recommendedPadId);
        }
        triggerPad(preset.recommendedPadId, 110);
      }
    },
    [triggerPad]
  );

  const handleResetParams = useCallback(() => {
    setParams(DEFAULT_PARAMS);
    setActivePreset(SYNTH_PRESETS[0]);
    protozoaEngine.updateMasterBus(DEFAULT_PARAMS);
  }, []);

  const handleUpdatePad = useCallback((padId: number, patch: Partial<PadSlot>) => {
    setPads((prev) => prev.map((p) => (p.id === padId ? { ...p, ...patch } : p)));
  }, []);

  const updateActivePattern = useCallback(
    (updater: (prev: SequencerPattern) => SequencerPattern) => {
      setPatterns((prevMap) => {
        const pid = transportRef.current.activePatternId;
        const curr = prevMap[pid];
        if (!curr) return prevMap;
        return { ...prevMap, [pid]: updater(curr) };
      });
    },
    []
  );

  // Poll active voice counter gently
  useEffect(() => {
    const id = setInterval(() => {
      setActiveVoices(protozoaEngine.getActiveVoiceCount());
    }, 120);
    return () => clearInterval(id);
  }, []);

  // Real-time 256-step Pattern & 128-Bar+ Song Sequencer timer
  useEffect(() => {
    if (!isPlaying) return;

    let stepIdx = 0;
    let songSecIdx = 0;
    let songRepeatIdx = 0;
    let timeoutId: number | undefined;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      const tr = transportRef.current;
      const allPatterns = patternsRef.current;
      const chain = songChainRef.current;

      let activePat = allPatterns[tr.activePatternId] ?? allPatterns.A;
      let displaySongBar = 1;

      if (tr.mode === 'song' && chain.length > 0) {
        if (songSecIdx >= chain.length) songSecIdx = 0;
        const sec = chain[songSecIdx];
        activePat = allPatterns[sec.patternId] ?? activePat;

        // Compute overall song bar position for LCD counter
        let barsBefore = 0;
        for (let i = 0; i < songSecIdx; i++) {
          const p = allPatterns[chain[i].patternId];
          barsBefore += (p?.barCount ?? 4) * chain[i].repeats;
        }
        displaySongBar =
          barsBefore + songRepeatIdx * activePat.barCount + Math.floor(stepIdx / 16) + 1;
        setCurrentSongSectionIdx(songSecIdx);
        setSongCurrentBar(displaySongBar);
      }

      const totalSteps = Math.max(16, Math.min(MAX_SEQ_STEPS, activePat.barCount * 16));
      stepIdx = stepIdx % totalSteps;
      setCurrentStep(stepIdx);

      // Metronome quarter-note click
      if (tr.metronome && stepIdx % 4 === 0) {
        protozoaEngine.playMetronomeClick(stepIdx % 16 === 0);
      }

      // 1. Trigger 16 Drum Grid pads
      for (let p = 0; p < 16; p++) {
        if (activePat.steps[p]?.[stepIdx]) {
          const vel = activePat.velocities[p]?.[stepIdx] ?? 110;
          triggerPad(p, vel, 0, true);
        }
      }

      // 2. Trigger Piano Roll melodic notes calibrated to each pad's rootMidiNote
      const sixteenthSec = 60 / tr.bpm / 4;
      for (const note of activePat.pianoNotes) {
        if (note.step === stepIdx) {
          const targetPad = padsRef.current[note.targetPadId];
          const rootMidi = targetPad?.rootMidiNote ?? 60;
          triggerPad(
            note.targetPadId,
            note.velocity,
            note.midiNote - rootMidi,
            true,
            note.durationSteps * sixteenthSec
          );
        }
      }

      const sixteenthMs = sixteenthSec * 1000;
      const swingFactor = (tr.swing - 50) / 50;
      const isEvenStep = stepIdx % 2 === 0;
      const stepDuration = isEvenStep
        ? sixteenthMs * (1 + swingFactor * 0.65)
        : sixteenthMs * (1 - swingFactor * 0.65);

      stepIdx++;
      if (stepIdx >= totalSteps) {
        stepIdx = 0;
        if (tr.mode === 'song' && chain.length > 0) {
          songRepeatIdx++;
          if (songRepeatIdx >= chain[songSecIdx].repeats) {
            songRepeatIdx = 0;
            songSecIdx = (songSecIdx + 1) % chain.length;
          }
          const nextPat = allPatterns[chain[songSecIdx].patternId];
          if (nextPat && nextPat.id !== tr.activePatternId) {
            setTransport((prev) => ({ ...prev, activePatternId: nextPat.id }));
          }
        }
      }

      timeoutId = window.setTimeout(tick, Math.max(28, stepDuration));
    };

    tick();
    return () => {
      cancelled = true;
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, [isPlaying, rewindNonce, triggerPad]);

  // Process incoming Control Change (0xB0) for both MIDI Learn binding and live modulation
  const handleIncomingMidiCc = useCallback(
    (cc: number, value: number, channelIdx: number, deviceName: string) => {
      setLastMidiEvent({
        kind: 'cc',
        channel: channelIdx + 1,
        data1: cc,
        data2: value,
        deviceName,
        timestamp: Date.now(),
      });

      const armed = armedMidiParamRef.current;
      if (armed) {
        const targetChannel = midiChannelLockRef.current ? channelIdx : null;
        setMidiMappings((prev) => {
          const next: MidiLearnMap = { ...prev };
          // Unbind conflicting param using exact same CC+channel
          for (const key of Object.keys(next) as MappableParamKey[]) {
            const existing = next[key];
            if (existing && existing.cc === cc && existing.channel === targetChannel) {
              delete next[key];
            }
          }
          next[armed] = { cc, channel: targetChannel };
          return next;
        });
        const def = MAPPABLE_PARAM_BY_ID[armed];
        if (def) {
          handleUpdateParam(armed, scaleMidiValueToParam(value, def) as SynthParams[typeof armed]);
        }
        setArmedMidiParam(null);
        return;
      }

      const currentMap = midiMappingsRef.current;
      for (const key of Object.keys(currentMap) as MappableParamKey[]) {
        const binding = currentMap[key];
        if (!binding) continue;
        if (binding.cc === cc && (binding.channel === null || binding.channel === channelIdx)) {
          const def = MAPPABLE_PARAM_BY_ID[key];
          if (def) {
            handleUpdateParam(key, scaleMidiValueToParam(value, def) as SynthParams[typeof key]);
          }
        }
      }
    },
    [handleUpdateParam]
  );

  // Web MIDI API hardware controller support (Notes + Control Change MIDI Learn)
  useEffect(() => {
    const nav = navigator as Navigator & {
      requestMIDIAccess?: () => Promise<{
        inputs: Map<
          string,
          {
            name?: string;
            onmidimessage: ((event: { data: Uint8Array }) => void) | null;
          }
        >;
        onstatechange: (() => void) | null;
      }>;
    };

    if (!nav.requestMIDIAccess) return;

    let cancelled = false;
    nav
      .requestMIDIAccess()
      .then((access) => {
        if (cancelled) return;
        const bindInputs = () => {
          let firstConnected: string | null = null;
          access.inputs.forEach((input) => {
            const devName = input.name || 'Hardware MIDI';
            if (!firstConnected) firstConnected = devName;
            input.onmidimessage = (msg) => {
              if (!msg.data || msg.data.length < 3) return;
              const status = msg.data[0];
              const d1 = msg.data[1];
              const d2 = msg.data[2];
              const cmd = status & 0xf0;
              const ch = status & 0x0f;

              if (cmd === 0xb0) {
                handleIncomingMidiCc(d1, d2, ch, devName);
              } else if (cmd === 0x90 && d2 > 0) {
                setLastMidiEvent({
                  kind: 'note',
                  channel: ch + 1,
                  data1: d1,
                  data2: d2,
                  deviceName: devName,
                  timestamp: Date.now(),
                });
                if (d1 >= 36 && d1 <= 51) {
                  const padIdx = d1 - 36;
                  setSelectedPadId(padIdx);
                  triggerPad(padIdx, d2);
                } else {
                  triggerPad(selectedPadRef.current, d2, d1 - 60);
                }
              }
            };
          });
          setMidiConnectedName(firstConnected);
        };

        bindInputs();
        access.onstatechange = bindInputs;
      })
      .catch(() => {
        // Ignore if user denies WebMIDI permission
      });

    return () => {
      cancelled = true;
    };
  }, [triggerPad, handleIncomingMidiCc]);

  // QWERTY Keyboard performance bindings
  useEffect(() => {
    if (!qwertyEnabled) return;

    const padKeyMap: Record<string, number> = {
      z: 0,
      x: 1,
      c: 2,
      v: 3,
      b: 4,
      n: 5,
      m: 6,
      ',': 7,
      '1': 8,
      '2': 9,
      '3': 10,
      '4': 11,
      '5': 12,
      '6': 13,
      '7': 14,
      '8': 15,
    };

    const chromaKeyMap: Record<string, number> = {
      a: 0,
      w: 1,
      s: 2,
      e: 3,
      d: 4,
      f: 5,
      t: 6,
      g: 7,
      y: 8,
      h: 9,
      u: 10,
      j: 11,
      k: 12,
      l: 14,
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
        return;
      }

      const key = e.key.toLowerCase();
      if (key in padKeyMap) {
        const pId = padKeyMap[key];
        setSelectedPadId(pId);
        triggerPad(pId, 114);
      } else if (key in chromaKeyMap) {
        triggerPad(selectedPadRef.current, 112, chromaKeyMap[key]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [qwertyEnabled, triggerPad]);

  const AUDIO_EXT_RE = /\.(wav|wave|aif|aiff|mp3|ogg|flac|m4a|aac|opus)$/i;
  const PROPRIETARY_BANK_EXT_RE = /\.(eii|emx|exb|bin|img|nki|gig|ebl)$/i;

  const unpackSf2ToLibraryItems = useCallback(
    (arrayBuffer: ArrayBuffer, fileName: string, folderLabel: string): ImportedSampleItem[] => {
      const ctx = protozoaEngine.ensureContext();
      const parsed = parseSf2ArrayBuffer(arrayBuffer, ctx, fileName);
      const out: ImportedSampleItem[] = [];

      // 1. Multi-zone reconstructed SoundFont Presets first (playable across full keyboard!)
      for (const preset of parsed.presets) {
        if (preset.zones.length === 0) continue;
        const leadZone = preset.zones[0];
        out.push({
          id: `sf2p-${Date.now()}-${preset.bank}-${preset.program}-${Math.random().toString(36).slice(2, 6)}`,
          name: `[SF2] ${preset.name}`,
          relativePath: `${folderLabel}/${fileName}#${preset.bank}:${preset.program}`,
          folderGroup: parsed.bankName || folderLabel,
          origin: 'sf2',
          buffer: leadZone.buffer,
          durationSec: leadZone.buffer.duration,
          sizeBytes: arrayBuffer.byteLength,
          rootMidiNote: 60,
          zones: preset.zones,
        });
      }

      // 2. Individual raw PCM sample headers inside the SF2 pool
      for (const s of parsed.samples) {
        out.push({
          id: `sf2s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: s.name,
          relativePath: `${folderLabel}/${fileName}/${s.name}`,
          folderGroup: parsed.bankName || folderLabel,
          origin: 'sf2',
          buffer: s.buffer,
          durationSec: s.buffer.duration,
          sizeBytes: Math.round(s.buffer.length * 2),
          rootMidiNote: s.rootMidiNote,
        });
      }
      return out;
    },
    []
  );

  const handleLoadSingleFileToPad = useCallback(
    async (padId: number, file: File) => {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.sf2')) {
        const bytes = await file.arrayBuffer();
        const items = unpackSf2ToLibraryItems(bytes, file.name, file.name.replace(/\.sf2$/i, ''));
        if (items.length === 0) {
          throw new Error(`No playable PCM samples found inside ${file.name}.`);
        }
        setImportedSamples((prev) => [...items, ...prev]);
        const primary = items[0];
        const nextPad: PadSlot = {
          ...(padsRef.current[padId] ?? padsRef.current[0]),
          id: padId,
          label: primary.name.replace(/^\[SF2\]\s*/, '').slice(0, 16),
          category: 'User',
          buffer: primary.buffer,
          sourceName: primary.relativePath,
          sourceOrigin: 'sf2',
          trimStart: 0,
          trimEnd: 1,
          rootMidiNote: primary.rootMidiNote ?? 60,
          zones: primary.zones,
        };
        setPads((prev) => prev.map((p) => (p.id === padId ? nextPad : p)));
        setSelectedPadId(padId);
        protozoaEngine.triggerPad(nextPad, paramsRef.current, 114, 0, true);
        flashPad(padId);
        return;
      }

      if (lower.endsWith('.iso')) {
        const ctx = protozoaEngine.ensureContext();
        const bytes = await file.arrayBuffer();
        const parsed = await parseIsoDiscImage(bytes, ctx, file.name);
        if (parsed.items.length === 0) {
          throw new Error(
            `Inspected ${file.name} (${parsed.formatDetected}), but no readable PCM/SF2/WAV samples were found.`
          );
        }
        setImportedSamples((prev) => [...parsed.items, ...prev]);
        const primary = parsed.items[0];
        const nextPad: PadSlot = {
          ...(padsRef.current[padId] ?? padsRef.current[0]),
          id: padId,
          label: primary.name.replace(/^\[(SF2|SFZ|ISO[^\]]*)\]\s*/, '').slice(0, 16),
          category: 'User',
          buffer: primary.buffer,
          sourceName: primary.relativePath,
          sourceOrigin: 'iso',
          trimStart: 0,
          trimEnd: 1,
          rootMidiNote: primary.rootMidiNote ?? 60,
          zones: primary.zones,
        };
        setPads((prev) => prev.map((p) => (p.id === padId ? nextPad : p)));
        setSelectedPadId(padId);
        protozoaEngine.triggerPad(nextPad, paramsRef.current, 114, 0, true);
        flashPad(padId);
        return;
      }

      if (lower.endsWith('.sfz')) {
        const sfzText = await file.text();
        const prog = parseSfzDefinition(sfzText, file.name);
        const existingMap = new Map<string, AudioBuffer>();
        for (const item of importedSamples) {
          existingMap.set(item.relativePath, item.buffer);
          existingMap.set(item.name, item.buffer);
        }
        const zones = resolveSfzKeyZones(prog, existingMap);
        if (zones.length === 0) {
          throw new Error(
            `${file.name} is an SFZ mapping referencing ${prog.regions.length} audio file(s). Use "Import Sample Folder" or "Import .ZIP Pack" so PROTOZOA can load the matching .wav/.aif/.ogg samples together with the .sfz!`
          );
        }
        const sfzItem: ImportedSampleItem = {
          id: `sfz-${Date.now()}-${file.name}`,
          name: `[SFZ] ${prog.name}`,
          relativePath: file.name,
          folderGroup: 'SFZ Instruments',
          origin: 'sfz',
          buffer: zones[0].buffer,
          durationSec: zones[0].buffer.duration,
          sizeBytes: file.size,
          rootMidiNote: 60,
          zones,
        };
        setImportedSamples((prev) => [sfzItem, ...prev]);
        const nextPad: PadSlot = {
          ...(padsRef.current[padId] ?? padsRef.current[0]),
          id: padId,
          label: prog.name.slice(0, 16),
          category: 'User',
          buffer: zones[0].buffer,
          sourceName: `${file.name} (${zones.length} zones)`,
          sourceOrigin: 'sfz',
          trimStart: 0,
          trimEnd: 1,
          rootMidiNote: 60,
          zones,
        };
        setPads((prev) => prev.map((p) => (p.id === padId ? nextPad : p)));
        setSelectedPadId(padId);
        protozoaEngine.triggerPad(nextPad, paramsRef.current, 114, 0, true);
        flashPad(padId);
        return;
      }

      const buf = await protozoaEngine.decodeAudioFromArrayBuffer(await file.arrayBuffer());
      const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 16);
      const nextPad: PadSlot = {
        ...(padsRef.current[padId] ?? padsRef.current[0]),
        id: padId,
        label: cleanName,
        category: 'User',
        buffer: buf,
        sourceName: file.name,
        sourceOrigin: 'local',
        trimStart: 0,
        trimEnd: 1,
        rootMidiNote: 60,
        zones: undefined,
      };
      setPads((prev) => prev.map((p) => (p.id === padId ? nextPad : p)));
      setSelectedPadId(padId);

      const libraryItem: ImportedSampleItem = {
        id: `local-${Date.now()}-${file.name}`,
        name: file.name.replace(/\.[^.]+$/, ''),
        relativePath: file.name,
        folderGroup: 'Direct Pad Uploads',
        origin: 'local',
        buffer: buf,
        durationSec: buf.duration,
        sizeBytes: file.size,
      };
      setImportedSamples((prev) => {
        if (prev.some((s) => s.relativePath === libraryItem.relativePath && s.sizeBytes === libraryItem.sizeBytes)) {
          return prev;
        }
        return [libraryItem, ...prev];
      });

      protozoaEngine.triggerPad(nextPad, paramsRef.current, 114, 0, true);
      flashPad(padId);
    },
    [flashPad, importedSamples, unpackSf2ToLibraryItems]
  );

  const decodeAudioEntry = useCallback(
    async (
      name: string,
      relativePath: string,
      sizeBytes: number,
      origin: 'local' | 'zip',
      getArrayBuffer: () => Promise<ArrayBuffer>
    ): Promise<ImportedSampleItem> => {
      const buffer = await protozoaEngine.decodeAudioFromArrayBuffer(await getArrayBuffer());
      const parts = relativePath.split('/').filter(Boolean);
      const folderGroup = parts.length > 1 ? parts[parts.length - 2] : origin === 'zip' ? 'ZIP Pack' : 'Uploaded Folder';
      return {
        id: `${origin}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: name.replace(/\.[^.]+$/, ''),
        relativePath,
        folderGroup,
        origin,
        buffer,
        durationSec: buffer.duration,
        sizeBytes,
      };
    },
    []
  );

  const extractZipEntries = useCallback(
    async (
      zipBlob: Blob | ArrayBuffer,
      prefixLabel: string,
      decodedOut: ImportedSampleItem[],
      decodedPathMap: Map<string, AudioBuffer>,
      sfzQueue: Array<{ path: string; text: string; sizeBytes: number; group: string }>,
      counters: { sf2Count: number; sfzCount: number; isoCount: number },
      skippedSet: Set<string>,
      failedFiles: string[]
    ) => {
      const zip = await JSZip.loadAsync(zipBlob);
      const entries = Object.values(zip.files).filter((entry) => {
        if (entry.dir) return false;
        const base = entry.name.split('/').pop() ?? '';
        if (!base || base.startsWith('._') || entry.name.includes('__MACOSX/')) return false;
        return true;
      });

      for (const entry of entries) {
        if (decodedOut.length >= 400) break;
        const baseName = entry.name.split('/').pop() ?? entry.name;
        const rel = `${prefixLabel}/${entry.name}`;
        const extMatch = baseName.match(/\.([^.]+)$/);
        const ext = extMatch ? `.${extMatch[1].toLowerCase()}` : '';

        if (/\.iso$/i.test(baseName)) {
          try {
            const ctx = protozoaEngine.ensureContext();
            const bytes = await entry.async('arraybuffer');
            const parsed = await parseIsoDiscImage(bytes, ctx, baseName);
            decodedOut.push(...parsed.items);
            if (parsed.items.length > 0) counters.isoCount++;
            else failedFiles.push(baseName);
          } catch {
            failedFiles.push(baseName);
          }
        } else if (/\.sf2$/i.test(baseName)) {
          try {
            const bytes = await entry.async('arraybuffer');
            const sf2Items = unpackSf2ToLibraryItems(bytes, baseName, prefixLabel);
            decodedOut.push(...sf2Items);
            if (sf2Items.length > 0) counters.sf2Count++;
          } catch {
            failedFiles.push(baseName);
          }
        } else if (/\.sfz$/i.test(baseName)) {
          try {
            const text = await entry.async('string');
            sfzQueue.push({
              path: rel,
              text,
              sizeBytes: text.length,
              group: prefixLabel,
            });
          } catch {
            failedFiles.push(baseName);
          }
        } else if (AUDIO_EXT_RE.test(baseName)) {
          try {
            const bytes = await entry.async('arraybuffer');
            const item = await decodeAudioEntry(
              baseName,
              rel,
              bytes.byteLength,
              'zip',
              async () => bytes
            );
            decodedOut.push(item);
            decodedPathMap.set(rel, item.buffer);
            decodedPathMap.set(entry.name, item.buffer);
          } catch {
            failedFiles.push(baseName);
          }
        } else if (PROPRIETARY_BANK_EXT_RE.test(baseName) || ext) {
          if (ext && !['.txt', '.md', '.pdf', '.jpg', '.jpeg', '.png', '.json', '.xml', '.nfo'].includes(ext)) {
            skippedSet.add(ext);
          }
        }
      }
    },
    [decodeAudioEntry, unpackSf2ToLibraryItems]
  );

  const finalizeSfzPrograms = useCallback(
    (
      sfzQueue: Array<{ path: string; text: string; sizeBytes: number; group: string }>,
      decodedPathMap: Map<string, AudioBuffer>,
      decodedOut: ImportedSampleItem[],
      counters: { sf2Count: number; sfzCount: number },
      failedFiles: string[]
    ) => {
      // Include existing library buffers as fallback references
      for (const existing of importedSamples) {
        if (!decodedPathMap.has(existing.relativePath)) {
          decodedPathMap.set(existing.relativePath, existing.buffer);
        }
      }

      const sfzPrograms: ImportedSampleItem[] = [];
      for (const sfz of sfzQueue) {
        const prog = parseSfzDefinition(sfz.text, sfz.path);
        const zones = resolveSfzKeyZones(prog, decodedPathMap);
        if (zones.length > 0) {
          counters.sfzCount++;
          sfzPrograms.push({
            id: `sfz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: `[SFZ] ${prog.name} (${zones.length} zones)`,
            relativePath: sfz.path,
            folderGroup: `${sfz.group} (SFZ)`,
            origin: 'sfz',
            buffer: zones[0].buffer,
            durationSec: zones[0].buffer.duration,
            sizeBytes: sfz.sizeBytes,
            rootMidiNote: 60,
            zones,
          });
        } else {
          failedFiles.push(`${prog.name}.sfz (missing WAVs)`);
        }
      }

      if (sfzPrograms.length > 0) {
        decodedOut.unshift(...sfzPrograms);
      }
    },
    [importedSamples]
  );

  const handleImportZipFile = useCallback(
    async (zipFile: File): Promise<FolderImportReport> => {
      const decoded: ImportedSampleItem[] = [];
      const decodedPathMap = new Map<string, AudioBuffer>();
      const sfzQueue: Array<{ path: string; text: string; sizeBytes: number; group: string }> = [];
      const counters = { sf2Count: 0, sfzCount: 0, isoCount: 0 };
      const skippedSet = new Set<string>();
      const failedFiles: string[] = [];

      const packName = zipFile.name.replace(/\.zip$/i, '');
      await extractZipEntries(
        zipFile,
        packName,
        decoded,
        decodedPathMap,
        sfzQueue,
        counters,
        skippedSet,
        failedFiles
      );
      finalizeSfzPrograms(sfzQueue, decodedPathMap, decoded, counters, failedFiles);

      if (decoded.length > 0) {
        setImportedSamples((prev) => [...decoded, ...prev]);
      }

      return {
        decodedCount: decoded.length,
        sf2Count: counters.sf2Count,
        sfzCount: counters.sfzCount,
        isoCount: counters.isoCount,
        skippedFormats: Array.from(skippedSet),
        failedFiles,
      };
    },
    [extractZipEntries, finalizeSfzPrograms]
  );

  const handleImportFolderOrFiles = useCallback(
    async (fileList: FileList | File[]): Promise<FolderImportReport> => {
      const files = Array.from(fileList);
      const decoded: ImportedSampleItem[] = [];
      const decodedPathMap = new Map<string, AudioBuffer>();
      const sfzQueue: Array<{ path: string; text: string; sizeBytes: number; group: string }> = [];
      const counters = { sf2Count: 0, sfzCount: 0, isoCount: 0 };
      const skippedSet = new Set<string>();
      const failedFiles: string[] = [];

      for (const file of files) {
        if (decoded.length >= 400) break;
        if (file.name.startsWith('._')) continue;
        const relPath = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
        if (relPath.includes('__MACOSX/')) continue;

        if (/\.zip$/i.test(file.name)) {
          await extractZipEntries(
            file,
            file.name.replace(/\.zip$/i, ''),
            decoded,
            decodedPathMap,
            sfzQueue,
            counters,
            skippedSet,
            failedFiles
          );
          continue;
        }

        if (/\.iso$/i.test(file.name)) {
          try {
            const ctx = protozoaEngine.ensureContext();
            const bytes = await file.arrayBuffer();
            const parsed = await parseIsoDiscImage(bytes, ctx, file.name);
            decoded.push(...parsed.items);
            if (parsed.items.length > 0) counters.isoCount++;
            else failedFiles.push(`${file.name} (${parsed.formatDetected})`);
          } catch {
            failedFiles.push(file.name);
          }
          continue;
        }

        if (/\.sf2$/i.test(file.name)) {
          try {
            const bytes = await file.arrayBuffer();
            const parts = relPath.split('/').filter(Boolean);
            const group = parts.length > 1 ? parts[0] : file.name.replace(/\.sf2$/i, '');
            const sf2Items = unpackSf2ToLibraryItems(bytes, file.name, group);
            decoded.push(...sf2Items);
            if (sf2Items.length > 0) counters.sf2Count++;
          } catch {
            failedFiles.push(file.name);
          }
          continue;
        }

        if (/\.sfz$/i.test(file.name)) {
          try {
            const text = await file.text();
            const parts = relPath.split('/').filter(Boolean);
            sfzQueue.push({
              path: relPath,
              text,
              sizeBytes: file.size,
              group: parts[0] || 'SFZ Pack',
            });
          } catch {
            failedFiles.push(file.name);
          }
          continue;
        }

        if (AUDIO_EXT_RE.test(file.name)) {
          try {
            const item = await decodeAudioEntry(
              file.name,
              relPath,
              file.size,
              'local',
              () => file.arrayBuffer()
            );
            decoded.push(item);
            decodedPathMap.set(relPath, item.buffer);
          } catch {
            failedFiles.push(file.name);
          }
        } else {
          const extMatch = file.name.match(/\.([^.]+)$/);
          const ext = extMatch ? `.${extMatch[1].toLowerCase()}` : '';
          if (
            PROPRIETARY_BANK_EXT_RE.test(file.name) ||
            (ext && !['.txt', '.md', '.pdf', '.jpg', '.jpeg', '.png', '.json', '.xml', '.nfo'].includes(ext))
          ) {
            skippedSet.add(ext);
          }
        }
      }

      finalizeSfzPrograms(sfzQueue, decodedPathMap, decoded, counters, failedFiles);

      if (decoded.length > 0) {
        setImportedSamples((prev) => [...decoded, ...prev]);
      }

      return {
        decodedCount: decoded.length,
        sf2Count: counters.sf2Count,
        sfzCount: counters.sfzCount,
        isoCount: counters.isoCount,
        skippedFormats: Array.from(skippedSet),
        failedFiles,
        importedItems: decoded,
      };
    },
    [decodeAudioEntry, extractZipEntries, finalizeSfzPrograms, unpackSf2ToLibraryItems]
  );

  const handleImportDriveFile = useCallback(
    async (file: File, assignPadId?: number): Promise<FolderImportReport> => {
      const report = await handleImportFolderOrFiles([file]);
      const first = report.importedItems?.[0];
      if (typeof assignPadId === 'number' && first) {
        const nextPad: PadSlot = {
          ...(padsRef.current[assignPadId] ?? padsRef.current[0]),
          id: assignPadId,
          label: first.name.replace(/^\[(SF2|SFZ|ISO[^\]]*)\]\s*/, '').slice(0, 16),
          category: 'User',
          buffer: first.buffer,
          sourceName: `Drive · ${first.relativePath}`,
          sourceOrigin: first.origin === 'iso' ? 'iso' : 'drive',
          trimStart: 0,
          trimEnd: 1,
          rootMidiNote: first.rootMidiNote ?? 60,
          zones: first.zones,
        };
        setPads((pList) => pList.map((p) => (p.id === assignPadId ? nextPad : p)));
        setSelectedPadId(assignPadId);
        protozoaEngine.triggerPad(nextPad, paramsRef.current, 114, 0, true);
        flashPad(assignPadId);
      }
      return report;
    },
    [flashPad, handleImportFolderOrFiles]
  );

  const handleAssignImportedSampleToPad = useCallback(
    (padId: number, item: ImportedSampleItem) => {
      const cleanName = item.name.replace(/^\[(SF2|SFZ|ISO[^\]]*)\]\s*/, '').slice(0, 16);
      const origin: PadSlot['sourceOrigin'] =
        item.origin === 'archive'
          ? 'archive'
          : item.origin === 'sf2'
          ? 'sf2'
          : item.origin === 'sfz'
          ? 'sfz'
          : item.origin === 'iso'
          ? 'iso'
          : item.origin === 'drive'
          ? 'drive'
          : 'local';
      const nextPad: PadSlot = {
        ...(padsRef.current[padId] ?? padsRef.current[0]),
        id: padId,
        label: cleanName,
        category: 'User',
        buffer: item.buffer,
        sourceName: item.zones ? `${item.relativePath} (${item.zones.length} zones)` : item.relativePath,
        sourceOrigin: origin,
        trimStart: 0,
        trimEnd: 1,
        rootMidiNote: item.rootMidiNote ?? 60,
        zones: item.zones,
      };
      setPads((prev) => prev.map((p) => (p.id === padId ? nextPad : p)));
      setSelectedPadId(padId);
      protozoaEngine.triggerPad(nextPad, paramsRef.current, 114, 0, true);
      flashPad(padId);
    },
    [flashPad]
  );

  const handleAssignFolderTo16Pads = useCallback(
    (items: ImportedSampleItem[]) => {
      if (items.length === 0) return;
      setPads((prev) =>
        prev.map((p, idx) => {
          const item = items[idx];
          if (!item) return p;
          const origin: PadSlot['sourceOrigin'] =
            item.origin === 'archive'
              ? 'archive'
              : item.origin === 'sf2'
              ? 'sf2'
              : item.origin === 'sfz'
              ? 'sfz'
              : item.origin === 'iso'
              ? 'iso'
              : item.origin === 'drive'
              ? 'drive'
              : 'local';
          return {
            ...p,
            label: item.name.replace(/^\[(SF2|SFZ|ISO[^\]]*)\]\s*/, '').slice(0, 16),
            category: 'User',
            buffer: item.buffer,
            sourceName: item.relativePath,
            sourceOrigin: origin,
            trimStart: 0,
            trimEnd: 1,
            rootMidiNote: item.rootMidiNote ?? 60,
            zones: item.zones,
          };
        })
      );
      setSelectedPadId(0);
      const first = items[0];
      if (first) {
        protozoaEngine.triggerPad(
          {
            ...padsRef.current[0],
            buffer: first.buffer,
            trimStart: 0,
            trimEnd: 1,
            rootMidiNote: first.rootMidiNote ?? 60,
            zones: first.zones,
          },
          paramsRef.current,
          114,
          0,
          true
        );
        flashPad(0);
      }
    },
    [flashPad]
  );

  const handleAuditionImportedSample = useCallback((item: ImportedSampleItem) => {
    const tempPad: PadSlot = {
      id: 0,
      label: item.name,
      midiNote: 60,
      category: 'User',
      buffer: item.buffer,
      sourceName: item.relativePath,
      sourceOrigin: 'local',
      trimStart: 0,
      trimEnd: 1,
      pitchOffset: 0,
      level: 1,
      pan: 0,
      chokeGroup: 0,
      rootMidiNote: item.rootMidiNote ?? 60,
      zones: item.zones,
    };
    protozoaEngine.triggerPad(tempPad, paramsRef.current, 114, 0, true);
  }, []);

  const handleSliceAcrossPads = (sourcePadId: number) => {
    const srcPad = padsRef.current[sourcePadId];
    if (!srcPad?.buffer) return;
    const regionStart = srcPad.trimStart;
    const regionLen = srcPad.trimEnd - srcPad.trimStart;
    const sliceLen = regionLen / 16;

    setPads((prev) =>
      prev.map((p, idx) => ({
        ...p,
        label: `${srcPad.label.slice(0, 10)} #${idx + 1}`,
        category: 'User',
        buffer: srcPad.buffer,
        sourceName: srcPad.sourceName,
        sourceOrigin: srcPad.sourceOrigin,
        trimStart: Number((regionStart + idx * sliceLen).toFixed(4)),
        trimEnd: Number((regionStart + (idx + 1) * sliceLen).toFixed(4)),
        zones: undefined,
      }))
    );
  };

  const handleNormalizeAllPads = useCallback((): NormalizeAllResult => {
    const currentPads = padsRef.current;
    let scannedCount = 0;
    let normalizedCount = 0;
    let maxBoostDb = 0;
    let maxCutDb = 0;

    const nextPads = currentPads.map((pad) => {
      const buffersToScan: AudioBuffer[] = [];
      if (pad.zones && pad.zones.length > 0) {
        for (const z of pad.zones) {
          if (z.buffer) buffersToScan.push(z.buffer);
        }
      } else if (pad.buffer) {
        buffersToScan.push(pad.buffer);
      }

      if (buffersToScan.length === 0) return pad;
      scannedCount++;

      let peak = 0;
      for (const buf of buffersToScan) {
        const total = buf.length;
        const startFrame = Math.max(0, Math.min(total - 1, Math.floor(pad.trimStart * total)));
        const endFrame = Math.max(startFrame + 1, Math.min(total, Math.ceil(pad.trimEnd * total)));
        for (let ch = 0; ch < buf.numberOfChannels; ch++) {
          const data = buf.getChannelData(ch);
          for (let i = startFrame; i < endFrame; i++) {
            const abs = Math.abs(data[i]);
            if (abs > peak) peak = abs;
          }
        }
      }

      if (peak <= 0.0001) return pad;

      const targetLevel = Math.min(8.0, Math.max(0.05, Number((1.0 / peak).toFixed(3))));
      const deltaDb = 20 * Math.log10(targetLevel / Math.max(0.0001, pad.level));
      if (deltaDb > maxBoostDb) maxBoostDb = deltaDb;
      if (deltaDb < maxCutDb) maxCutDb = deltaDb;

      normalizedCount++;
      return {
        ...pad,
        level: targetLevel,
      };
    });

    setPads(nextPads);
    protozoaEngine.triggerHapticClick();

    return {
      scannedCount,
      normalizedCount,
      maxBoostDb: Number(maxBoostDb.toFixed(1)),
      maxCutDb: Number(maxCutDb.toFixed(1)),
    };
  }, []);

  const handleLoadArchiveAudioToPad = async (
    padId: number,
    streamUrl: string,
    title: string,
    autoSlice: boolean
  ) => {
    const res = await fetch(streamUrl);
    if (!res.ok) throw new Error(`Stream HTTP ${res.status}`);
    const arrayBuffer = await res.arrayBuffer();
    const lowerUrl = streamUrl.toLowerCase();

    if (lowerUrl.endsWith('.sf2')) {
      const items = unpackSf2ToLibraryItems(arrayBuffer, `${title}.sf2`, 'Archive.org SF2');
      if (items.length === 0) throw new Error('No playable PCM samples found in Archive .sf2 file.');
      setImportedSamples((prev) => [...items, ...prev]);
      const primary = items[0];
      const nextPad: PadSlot = {
        ...(padsRef.current[padId] ?? padsRef.current[0]),
        id: padId,
        label: primary.name.replace(/^\[SF2\]\s*/, '').slice(0, 16),
        category: 'User',
        buffer: primary.buffer,
        sourceName: `Archive.org · ${primary.name}`,
        sourceOrigin: 'sf2',
        trimStart: 0,
        trimEnd: 1,
        rootMidiNote: primary.rootMidiNote ?? 60,
        zones: primary.zones,
      };
      setPads((prev) => prev.map((p) => (p.id === padId ? nextPad : p)));
      protozoaEngine.triggerPad(nextPad, paramsRef.current, 115, 0, true);
      flashPad(padId);
      return;
    }

    if (lowerUrl.endsWith('.sfz')) {
      throw new Error('Archive .sfz links to separate audio files. Download the Archive ZIP pack and import it in Sample Lab ("Import .ZIP Pack") so all .sfz + .wav regions load together!');
    }

    const decoded = await protozoaEngine.decodeAudioFromArrayBuffer(arrayBuffer);
    const cleanTitle = title.replace(/\.[^.]+$/, '').slice(0, 16);

    if (autoSlice) {
      const sliceLen = 1 / 16;
      setPads((prev) =>
        prev.map((p, idx) => ({
          ...p,
          label: `${cleanTitle.slice(0, 10)} #${idx + 1}`,
          category: 'User',
          buffer: decoded,
          sourceName: `Archive.org · ${cleanTitle}`,
          sourceOrigin: 'archive',
          trimStart: Number((idx * sliceLen).toFixed(4)),
          trimEnd: Number(((idx + 1) * sliceLen).toFixed(4)),
          zones: undefined,
        }))
      );
    } else {
      setPads((prev) =>
        prev.map((p) =>
          p.id === padId
            ? {
                ...p,
                label: cleanTitle,
                category: 'User',
                buffer: decoded,
                sourceName: `Archive.org · ${cleanTitle}`,
                sourceOrigin: 'archive',
                trimStart: 0,
                trimEnd: 1,
                zones: undefined,
              }
            : p
        )
      );
    }
    setImportedSamples((prev) => [
      {
        id: `arc-${Date.now()}-${cleanTitle}`,
        name: title.replace(/\.[^.]+$/, ''),
        relativePath: `Archive.org/${title}`,
        folderGroup: 'Archive.org Downloads',
        origin: 'archive',
        buffer: decoded,
        durationSec: decoded.duration,
        sizeBytes: arrayBuffer.byteLength,
      },
      ...prev,
    ]);

    protozoaEngine.triggerPad(
      {
        ...padsRef.current[padId],
        buffer: decoded,
        trimStart: 0,
        trimEnd: autoSlice ? 1 / 16 : 1,
      },
      paramsRef.current,
      115,
      0,
      true
    );
  };

  const handleExportZip = async () => {
    setZipBusy(true);
    try {
      const artifacts = generateOpenMpcArtifacts(params);
      const zip = new JSZip();
      for (const file of artifacts) {
        zip.file(file.path, file.content);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'protozoa-open-mpc-v1.0.0.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setZipBusy(false);
    }
  };

  const navItems: Array<{ id: WorkspaceView; label: string }> = [
    { id: 'instrument', label: 'Instrument' },
    { id: 'sample-lab', label: 'Sample Lab' },
    { id: 'archive', label: 'Archive Scour' },
    { id: 'manual', label: 'Manual' },
    { id: 'export', label: 'Open MPC Export' },
  ];

  const theme = getThemeConfig(shellTheme);
  const rootThemeVars = {
    '--theme-primary': theme.primary,
    '--theme-secondary': theme.secondary,
    '--theme-accent': theme.accent,
    '--theme-grid-accent': theme.gridAccent,
    '--theme-lcd-card': theme.bgLcdCard,
    '--theme-text-primary': theme.textPrimary,
    '--theme-on-primary': theme.onPrimaryText,
    '--theme-on-secondary': theme.onSecondaryText,
  } as React.CSSProperties;

  return (
    <div className="min-h-screen bg-[#0B0D11] text-slate-100 flex flex-col" style={rootThemeVars}>
      {/* 3-Zone Top Bar Contract */}
      <header className="border-b border-white/10 bg-[#0E1117]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#instrument"
            onClick={(e) => {
              e.preventDefault();
              setView('instrument');
            }}
            className="font-display text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 transition-colors"
            style={{ color: theme.primary }}
          >
            PROTOZOA
          </a>

          <nav className="flex items-center gap-5 sm:gap-7 overflow-x-auto">
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active ? '' : 'border-transparent text-slate-300 hover:text-white'
                  }`}
                  style={
                    active
                      ? { borderColor: theme.secondary, color: theme.secondary }
                      : undefined
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              disabled={zipBusy}
              onClick={handleExportZip}
              className="px-4 py-2 rounded-lg text-xs font-bold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              style={{ backgroundColor: theme.primary, color: theme.onPrimaryText }}
            >
              {zipBusy ? 'Building Zip...' : 'Export Open MPC Zip'}
            </button>
          </div>
        </div>
      </header>

      {/* Persistent Master Transport Panel & Loaded Sample Trigger */}
      <MasterTransport
        transport={transport}
        patterns={patterns}
        activePattern={activePattern}
        isPlaying={isPlaying}
        currentStep={currentStep}
        songCurrentBar={songCurrentBar}
        songTotalBars={songTotalBars}
        activeVoices={activeVoices}
        pads={pads}
        selectedPadId={selectedPadId}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onStopAndRewind={() => {
          setIsPlaying(false);
          setCurrentStep(0);
          setCurrentSongSectionIdx(0);
          setSongCurrentBar(1);
          setRewindNonce((n) => n + 1);
          protozoaEngine.stopAll();
        }}
        onPanic={() => {
          setIsPlaying(false);
          protozoaEngine.stopAll();
          setActiveVoices(0);
        }}
        onChangeMode={(mode) => setTransport((prev) => ({ ...prev, mode }))}
        onSelectPattern={(activePatternId) =>
          setTransport((prev) => ({ ...prev, activePatternId }))
        }
        onChangeBpm={(bpm) =>
          setTransport((prev) => ({ ...prev, bpm: Math.max(55, Math.min(190, bpm)) }))
        }
        onChangeSwing={(swing) =>
          setTransport((prev) => ({ ...prev, swing: Math.max(50, Math.min(75, swing)) }))
        }
        onToggleMetronome={() =>
          setTransport((prev) => ({ ...prev, metronome: !prev.metronome }))
        }
        onChangeQuantization={(quantization) =>
          setTransport((prev) => ({ ...prev, quantization }))
        }
        onOpenSampleFinder={() => setSampleFinderOpen(true)}
        masterGain={params.masterGain}
        onChangeMasterGain={(val) => handleUpdateParam('masterGain', val)}
        masterMidiCc={midiMappings.masterGain?.cc ?? null}
        masterMidiChannel={midiMappings.masterGain?.channel ?? null}
        midiLearnMode={midiLearnMode}
        isMasterMidiLearning={armedMidiParam === 'masterGain'}
        onArmMasterMidiLearn={() =>
          setArmedMidiParam((prev) => (prev === 'masterGain' ? null : 'masterGain'))
        }
        onClearMasterMidiLearn={() =>
          setMidiMappings((prev) => {
            const next = { ...prev };
            delete next.masterGain;
            return next;
          })
        }
        shellTheme={shellTheme}
      />

      {/* Main Viewport */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-6">
        {view === 'instrument' && (
          <ProteusHardware
            params={params}
            onUpdateParam={handleUpdateParam}
            onResetParams={handleResetParams}
            activePreset={activePreset}
            onOpenPresetBrowser={() => setPresetModalOpen(true)}
            qLinkBank={qLinkBank}
            onSelectQLinkBank={setQLinkBank}
            pads={pads}
            selectedPadId={selectedPadId}
            triggeredPadIds={triggeredPadIds}
            onTriggerPad={handleHardwareTriggerPad}
            onSelectPad={setSelectedPadId}
            onQuickLoadPadFile={handleLoadSingleFileToPad}
            onOpenSampleLab={() => setView('sample-lab')}
            onOpenManual={() => setView('manual')}
            onOpenSampleFinder={() => setSampleFinderOpen(true)}
            pattern={activePattern}
            patterns={patterns}
            transport={transport}
            currentStep={currentStep}
            isPlaying={isPlaying}
            onToggleStep={(padId, step) =>
              updateActivePattern((prev) => ({
                ...prev,
                steps: prev.steps.map((row, idx) =>
                  idx === padId ? row.map((val, sIdx) => (sIdx === step ? !val : val)) : row
                ),
              }))
            }
            onChangeBarCount={(barCount) => {
              const clamped = Math.max(1, Math.min(16, barCount));
              updateActivePattern((prev) => ({
                ...prev,
                barCount: clamped,
                stepCount: clamped * 16,
              }));
            }}
            onCopyBarToAll={(sourceBar) =>
              updateActivePattern((prev) => {
                const srcOffset = sourceBar * 16;
                return {
                  ...prev,
                  steps: prev.steps.map((row) => {
                    const next = [...row];
                    for (let bar = 0; bar < prev.barCount; bar++) {
                      for (let s = 0; s < 16; s++) {
                        next[bar * 16 + s] = row[srcOffset + s];
                      }
                    }
                    return next;
                  }),
                };
              })
            }
            onLoadFactoryGroove={(idx) => {
              const tpl = GROOVE_TEMPLATES[idx];
              if (tpl) {
                setTransport((t) => ({ ...t, bpm: tpl.bpm, swing: tpl.swing }));
              }
              updateActivePattern((prev) =>
                buildFactoryPattern(prev.id, idx, prev.barCount)
              );
            }}
            onClearPattern={() =>
              updateActivePattern((prev) => ({
                ...prev,
                steps: createEmptySteps(),
                pianoNotes: [],
              }))
            }
            melodicPadId={melodicPadId}
            onChangeMelodicPadId={setMelodicPadId}
            onPaintPianoNote={(step, midiNote, durationSteps, velocity, targetPadId) =>
              updateActivePattern((prev) => {
                const exists = prev.pianoNotes.some(
                  (n) =>
                    n.midiNote === midiNote &&
                    step >= n.step &&
                    step < n.step + n.durationSteps
                );
                if (exists) return prev;
                const newNote: PianoRollNote = {
                  id: `pr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  step,
                  midiNote,
                  durationSteps,
                  velocity,
                  targetPadId,
                };
                return {
                  ...prev,
                  pianoNotes: [...prev.pianoNotes, newNote],
                };
              })
            }
            onDeletePianoNotes={(noteIds) =>
              updateActivePattern((prev) => ({
                ...prev,
                pianoNotes: prev.pianoNotes.filter((n) => !noteIds.includes(n.id)),
              }))
            }
            onTransposePianoNotes={(noteIds, semitones) =>
              updateActivePattern((prev) => ({
                ...prev,
                pianoNotes: prev.pianoNotes.map((n) => {
                  if (noteIds && noteIds.length > 0 && !noteIds.includes(n.id)) return n;
                  return {
                    ...n,
                    midiNote: Math.max(24, Math.min(84, n.midiNote + semitones)),
                  };
                }),
              }))
            }
            onNudgePianoNotes={(noteIds, deltaSteps) =>
              updateActivePattern((prev) => ({
                ...prev,
                pianoNotes: prev.pianoNotes.map((n) => {
                  if (noteIds && noteIds.length > 0 && !noteIds.includes(n.id)) return n;
                  const maxStep = Math.max(0, prev.stepCount - 1);
                  return {
                    ...n,
                    step: Math.max(0, Math.min(maxStep, n.step + deltaSteps)),
                  };
                }),
              }))
            }
            onClonePianoBarToAll={(sourceBar) =>
              updateActivePattern((prev) => {
                const srcStart = sourceBar * 16;
                const srcEnd = srcStart + 16;
                const srcNotes = prev.pianoNotes.filter(
                  (n) => n.step >= srcStart && n.step < srcEnd
                );
                const cloned: PianoRollNote[] = [];
                for (let b = 0; b < prev.barCount; b++) {
                  for (const n of srcNotes) {
                    cloned.push({
                      ...n,
                      id: `pr-${b}-${n.step - srcStart}-${n.midiNote}-${Math.random().toString(36).slice(2, 5)}`,
                      step: b * 16 + (n.step - srcStart),
                    });
                  }
                }
                return { ...prev, pianoNotes: cloned };
              })
            }
            onClearPianoBar={(barIdx) =>
              updateActivePattern((prev) => {
                const start = barIdx * 16;
                const end = start + 16;
                return {
                  ...prev,
                  pianoNotes: prev.pianoNotes.filter((n) => n.step < start || n.step >= end),
                };
              })
            }
            onLoadBassStarter={() =>
              updateActivePattern((prev) => ({
                ...prev,
                pianoNotes: createBassStarterNotes(prev.barCount, melodicPadId),
              }))
            }
            songChain={songChain}
            songTotalBars={songTotalBars}
            currentSongSectionIdx={currentSongSectionIdx}
            onAddSongSection={(patternId) =>
              setSongChain((prev) => [
                ...prev,
                {
                  id: `sec-${Date.now()}-${prev.length}`,
                  patternId,
                  repeats: 2,
                  label: `Section ${prev.length + 1}`,
                },
              ])
            }
            onUpdateSongRepeats={(sectionId, repeats) =>
              setSongChain((prev) =>
                prev.map((s) => (s.id === sectionId ? { ...s, repeats } : s))
              )
            }
            onRemoveSongSection={(sectionId) =>
              setSongChain((prev) => prev.filter((s) => s.id !== sectionId))
            }
            onMoveSongSection={(sectionId, direction) =>
              setSongChain((prev) => {
                const idx = prev.findIndex((s) => s.id === sectionId);
                if (idx < 0) return prev;
                const targetIdx = idx + direction;
                if (targetIdx < 0 || targetIdx >= prev.length) return prev;
                const next = [...prev];
                const [item] = next.splice(idx, 1);
                next.splice(targetIdx, 0, item);
                return next;
              })
            }
            onBuild128BarTemplate={() => {
              setPatterns((prev) => ({
                ...prev,
                A: { ...prev.A, barCount: 16, stepCount: 256 },
                B: { ...prev.B, barCount: 16, stepCount: 256 },
                C: { ...prev.C, barCount: 16, stepCount: 256 },
                D: { ...prev.D, barCount: 16, stepCount: 256 },
              }));
              setSongChain(build128BarSongSections());
            }}
            onSwitchToSongPlay={() => {
              setTransport((prev) => ({ ...prev, mode: 'song' }));
              setIsPlaying(true);
            }}
            activeVoices={activeVoices}
            lcdPage={lcdPage}
            onChangeLcdPage={setLcdPage}
            midiConnectedName={midiConnectedName}
            midiLearnMode={midiLearnMode}
            onToggleMidiLearnMode={() => {
              setMidiLearnMode((m) => {
                if (m) setArmedMidiParam(null);
                return !m;
              });
            }}
            armedMidiParam={armedMidiParam}
            onArmMidiParam={(paramId) => {
              setArmedMidiParam((prev) => (prev === paramId ? null : paramId));
            }}
            midiMappings={midiMappings}
            midiChannelLock={midiChannelLock}
            onToggleMidiChannelLock={() => setMidiChannelLock((v) => !v)}
            lastMidiEvent={lastMidiEvent}
            onSetManualMidiBinding={(paramId, cc, channel) => {
              setMidiMappings((prev) => ({ ...prev, [paramId]: { cc, channel } }));
            }}
            onClearMidiMapping={(paramId) => {
              setMidiMappings((prev) => {
                const next = { ...prev };
                delete next[paramId];
                return next;
              });
            }}
            onClearAllMidiMappings={() => {
              setMidiMappings({});
              setArmedMidiParam(null);
            }}
            onLoadDefaultMidiMappings={() => {
              setMidiMappings(buildStandardMidiCCDefaults());
              setArmedMidiParam(null);
            }}
            qwertyEnabled={qwertyEnabled}
            onToggleQwerty={() => setQwertyEnabled((q) => !q)}
            onPanic={() => {
              setIsPlaying(false);
              protozoaEngine.stopAll();
              setActiveVoices(0);
            }}
            shellTheme={shellTheme}
            onChangeShellTheme={setShellTheme}
          />
        )}

        {view === 'sample-lab' && (
          <SampleLab
            pads={pads}
            selectedPadId={selectedPadId}
            onSelectPad={setSelectedPadId}
            params={params}
            onUpdateParam={handleUpdateParam}
            onUpdatePad={handleUpdatePad}
            onLoadSingleFileToPad={handleLoadSingleFileToPad}
            onImportFolderOrFiles={handleImportFolderOrFiles}
            onImportZipFile={handleImportZipFile}
            onImportDriveFile={handleImportDriveFile}
            importedSamples={importedSamples}
            onAssignImportedSampleToPad={handleAssignImportedSampleToPad}
            onAssignFolderTo16Pads={handleAssignFolderTo16Pads}
            onAuditionImportedSample={handleAuditionImportedSample}
            onSliceAcrossPads={handleSliceAcrossPads}
            onNormalizeAllPads={handleNormalizeAllPads}
            onTriggerPad={(padId) => triggerPad(padId, 115)}
            onOpenArchiveScour={() => setView('archive')}
            shellTheme={shellTheme}
          />
        )}

        {view === 'archive' && (
          <ArchiveScour
            pads={pads}
            selectedPadId={selectedPadId}
            onSelectPad={setSelectedPadId}
            onLoadArchiveAudioToPad={handleLoadArchiveAudioToPad}
            onOpenInSampleLab={() => setView('sample-lab')}
            shellTheme={shellTheme}
          />
        )}

        {view === 'manual' && <OperatorManual onNavigate={setView} shellTheme={shellTheme} />}

        {view === 'export' && <OpenMpcExport params={params} shellTheme={shellTheme} />}
      </main>

      {/* Sound Navigator Preset & Drum Kit Browser */}
      <SoundNavigatorModal
        isOpen={presetModalOpen}
        activePreset={activePreset}
        onClose={() => setPresetModalOpen(false)}
        onSelectPreset={handleSelectPreset}
        shellTheme={shellTheme}
      />

      {/* Loaded Sample Locator */}
      <LoadedSampleFinder
        isOpen={sampleFinderOpen}
        pads={pads}
        selectedPadId={selectedPadId}
        onClose={() => setSampleFinderOpen(false)}
        onSelectPad={setSelectedPadId}
        onAuditionPad={(padId) => triggerPad(padId, 112)}
        onOpenInSampleLab={(padId) => {
          setSelectedPadId(padId);
          setView('sample-lab');
        }}
        onOpenArchiveScour={(padId) => {
          setSelectedPadId(padId);
          setView('archive');
        }}
        shellTheme={shellTheme}
      />
    </div>
  );
}
