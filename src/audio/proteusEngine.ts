import { PadSlot, SynthParams } from '../types/proteus';

const MAX_VOICES = 8; // Strict MPC OS ARMv7 8-voice polyphony cap

interface ActiveVoice {
  id: number;
  midiNote: number;
  startedAt: number;
  stop: () => void;
}

export class ProtozoaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private masterLimiter: DynamicsCompressorNode | null = null;
  private chorusDelayL: DelayNode | null = null;
  private chorusDelayR: DelayNode | null = null;
  private chorusWet: GainNode | null = null;
  private chorusLfo: OscillatorNode | null = null;
  private activeVoices: ActiveVoice[] = [];
  private voiceSeq = 0;

  // Shared pre-computed 12-bit mu-law/saturation curve
  private gritCurveCache = new Map<string, Float32Array<ArrayBuffer>>();

  public ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx({ latencyHint: 'interactive' });

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1.35;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.72;

      // Transparent master bus safety limiter so normalized 0 dBFS pads & +dB Master Volume stay punchy without harsh clipping
      this.masterLimiter = this.ctx.createDynamicsCompressor();
      this.masterLimiter.threshold.value = -1.5;
      this.masterLimiter.knee.value = 3;
      this.masterLimiter.ratio.value = 12;
      this.masterLimiter.attack.value = 0.002;
      this.masterLimiter.release.value = 0.065;

      // Stereo BBD-style Chorus bus
      const splitter = this.ctx.createChannelSplitter(2);
      const merger = this.ctx.createChannelMerger(2);
      this.chorusDelayL = this.ctx.createDelay(0.05);
      this.chorusDelayR = this.ctx.createDelay(0.05);
      this.chorusDelayL.delayTime.value = 0.012;
      this.chorusDelayR.delayTime.value = 0.017;

      this.chorusWet = this.ctx.createGain();
      this.chorusWet.gain.value = 0.25;

      this.chorusLfo = this.ctx.createOscillator();
      this.chorusLfo.type = 'sine';
      this.chorusLfo.frequency.value = 0.55;

      const depthL = this.ctx.createGain();
      depthL.gain.value = 0.0045;
      const depthR = this.ctx.createGain();
      depthR.gain.value = -0.0045;

      this.chorusLfo.connect(depthL);
      this.chorusLfo.connect(depthR);
      depthL.connect(this.chorusDelayL.delayTime);
      depthR.connect(this.chorusDelayR.delayTime);
      this.chorusLfo.start();

      this.masterGain.connect(this.analyser);
      this.masterGain.connect(splitter);
      splitter.connect(this.chorusDelayL, 0);
      splitter.connect(this.chorusDelayR, 1);
      this.chorusDelayL.connect(merger, 0, 0);
      this.chorusDelayR.connect(merger, 0, 1);
      merger.connect(this.chorusWet);
      this.chorusWet.connect(this.analyser);
      this.analyser.connect(this.masterLimiter);
      this.masterLimiter.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public getActiveVoiceCount(): number {
    return this.activeVoices.length;
  }

  public updateMasterBus(params: SynthParams): void {
    if (!this.ctx || !this.masterGain || !this.chorusWet || !this.chorusLfo) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(params.masterGain, now, 0.015);
    this.chorusWet.gain.setTargetAtTime(params.chorusMix * 0.55, now, 0.02);
    this.chorusLfo.frequency.setTargetAtTime(params.chorusRate, now, 0.02);
  }

  private getCompandCurve(bits: number, drive: number): Float32Array<ArrayBuffer> {
    const key = `${bits}-${Math.round(drive * 20)}`;
    const existing = this.gritCurveCache.get(key);
    if (existing) return existing;

    const samples = 2048;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    const levels = Math.pow(2, Math.max(6, Math.min(16, bits)) - 1);
    const driveAmt = 1 + drive * 3.2;

    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      // Soft SSM2044 saturation + 12-bit mu-law style stepped quantization
      const sat = Math.tanh(x * driveAmt);
      curve[i] = Math.round(sat * levels) / levels;
    }
    this.gritCurveCache.set(key, curve);
    return curve;
  }

  /**
   * Generates clean-room vintage-inspired PCM sample buffers (zero copyrighted ROMs)
   * so all 16 MPC pads & chromatic keys work out of the box.
   */
  public buildStarterPadKit(): PadSlot[] {
    const ctx = this.ensureContext();
    const sr = ctx.sampleRate;

    const specs: Array<{
      label: string;
      category: PadSlot['category'];
      chokeGroup: number;
      rootMidiNote?: number;
      render: (t: number, dur: number) => number;
      duration: number;
    }> = [
      {
        label: 'E-II Kick 84',
        category: 'Kick',
        chokeGroup: 0,
        duration: 0.42,
        render: (t) => {
          const freq = 46 + 130 * Math.exp(-t * 28);
          const body = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 7.5);
          const click = (Math.random() * 2 - 1) * Math.exp(-t * 140) * 0.35;
          return Math.tanh((body + click) * 1.45);
        },
      },
      {
        label: 'Emax Snare',
        category: 'Snare',
        chokeGroup: 0,
        duration: 0.34,
        render: (t) => {
          const tone = Math.sin(2 * Math.PI * (185 - 45 * Math.exp(-t * 25)) * t) * Math.exp(-t * 14);
          const noise = (Math.random() * 2 - 1) * Math.exp(-t * 11) * 0.72;
          return Math.tanh((tone * 0.65 + noise) * 1.3);
        },
      },
      {
        label: 'Closed Hat 12b',
        category: 'Hat',
        chokeGroup: 1,
        duration: 0.11,
        render: (t) => {
          const metal =
            Math.sin(2 * Math.PI * 3140 * t) * 0.3 +
            Math.sin(2 * Math.PI * 4680 * t) * 0.3 +
            (Math.random() * 2 - 1) * 0.65;
          return metal * Math.exp(-t * 36);
        },
      },
      {
        label: 'Open Hat 27k',
        category: 'Hat',
        chokeGroup: 1,
        duration: 0.48,
        render: (t) => {
          const metal =
            Math.sin(2 * Math.PI * 3310 * t) * 0.25 +
            Math.sin(2 * Math.PI * 5120 * t) * 0.25 +
            (Math.random() * 2 - 1) * 0.6;
          return metal * Math.exp(-t * 6.2);
        },
      },
      {
        label: 'E-II Clap',
        category: 'Snare',
        chokeGroup: 0,
        duration: 0.32,
        render: (t) => {
          const burst =
            (t < 0.012 || (t > 0.022 && t < 0.034) || (t > 0.044 && t < 0.056) ? 1.0 : 0.45) *
            Math.exp(-t * 12);
          return (Math.random() * 2 - 1) * burst * 0.9;
        },
      },
      {
        label: 'Rim Shot',
        category: 'Perc',
        chokeGroup: 0,
        duration: 0.14,
        render: (t) => {
          const p = Math.sin(2 * Math.PI * 460 * t) * 0.5 + Math.sin(2 * Math.PI * 1650 * t) * 0.4;
          return Math.tanh(p * 1.5) * Math.exp(-t * 32);
        },
      },
      {
        label: 'Tom Low 84',
        category: 'Perc',
        chokeGroup: 0,
        duration: 0.45,
        render: (t) => Math.sin(2 * Math.PI * (78 + 75 * Math.exp(-t * 16)) * t) * Math.exp(-t * 7.2),
      },
      {
        label: 'Tom Hi 84',
        category: 'Perc',
        chokeGroup: 0,
        duration: 0.36,
        render: (t) => Math.sin(2 * Math.PI * (142 + 100 * Math.exp(-t * 20)) * t) * Math.exp(-t * 8.5),
      },
      {
        label: 'Ork Stab C',
        category: 'Chord',
        chokeGroup: 0,
        duration: 0.72,
        render: (t) => {
          const freqs = [130.81, 196.0, 261.63, 311.13, 392.0];
          let sum = 0;
          for (const f of freqs) {
            sum += Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2 * t);
          }
          return (sum / freqs.length) * Math.exp(-t * 3.8) * (1 - Math.exp(-t * 80));
        },
      },
      {
        label: 'Ork Stab F',
        category: 'Chord',
        chokeGroup: 0,
        duration: 0.72,
        render: (t) => {
          const freqs = [174.61, 261.63, 349.23, 415.3, 523.25];
          let sum = 0;
          for (const f of freqs) {
            sum += Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2 * t);
          }
          return (sum / freqs.length) * Math.exp(-t * 3.8) * (1 - Math.exp(-t * 80));
        },
      },
      {
        label: '2044 Bass C1',
        category: 'Bass',
        chokeGroup: 0,
        rootMidiNote: 36, // Synthesized at 65.41 Hz (C2)
        duration: 0.65,
        render: (t) => {
          const f = 65.41;
          const saw = 2 * ((t * f) % 1) - 1;
          const sub = Math.sin(2 * Math.PI * f * t);
          return (saw * 0.55 + sub * 0.55) * Math.exp(-t * 3.2);
        },
      },
      {
        label: '2044 Bass G1',
        category: 'Bass',
        chokeGroup: 0,
        rootMidiNote: 43, // Synthesized at 98.0 Hz (G2)
        duration: 0.65,
        render: (t) => {
          const f = 98.0;
          const saw = 2 * ((t * f) % 1) - 1;
          const sub = Math.sin(2 * Math.PI * f * t);
          return (saw * 0.55 + sub * 0.55) * Math.exp(-t * 3.2);
        },
      },
      {
        label: 'E-II Brass',
        category: 'Lead',
        chokeGroup: 0,
        rootMidiNote: 60, // C4 (261.63 Hz)
        duration: 0.85,
        render: (t) => {
          const f = 261.63;
          const detune = Math.sin(2 * Math.PI * 1.5 * t) * 0.4;
          const s1 = 2 * ((t * (f + detune)) % 1) - 1;
          const s2 = 2 * ((t * (f * 1.004)) % 1) - 1;
          return ((s1 + s2) * 0.45) * (1 - Math.exp(-t * 25)) * Math.exp(-t * 2.1);
        },
      },
      {
        label: 'Glass Bell',
        category: 'Lead',
        chokeGroup: 0,
        duration: 0.9,
        render: (t) => {
          const mod = Math.sin(2 * Math.PI * 523.25 * 2.41 * t) * 2.2 * Math.exp(-t * 6);
          return Math.sin(2 * Math.PI * 523.25 * t + mod) * Math.exp(-t * 2.8);
        },
      },
      {
        label: 'Cowbell 84',
        category: 'Perc',
        chokeGroup: 0,
        duration: 0.28,
        render: (t) => {
          const a = Math.sin(2 * Math.PI * 540 * t) > 0 ? 0.5 : -0.5;
          const b = Math.sin(2 * Math.PI * 800 * t) > 0 ? 0.5 : -0.5;
          return (a + b) * 0.5 * Math.exp(-t * 14);
        },
      },
      {
        label: 'Air Choir',
        category: 'Chord',
        chokeGroup: 0,
        duration: 1.1,
        render: (t) => {
          const f = 220;
          const breath = (Math.random() * 2 - 1) * 0.14;
          const voice =
            Math.sin(2 * Math.PI * f * t) * 0.45 +
            Math.sin(2 * Math.PI * f * 2 * t) * 0.25 +
            Math.sin(2 * Math.PI * f * 1.5 * t) * 0.2;
          return (voice + breath) * Math.sin(Math.min(1, t / 0.18) * Math.PI * 0.5) * Math.exp(-t * 1.6);
        },
      },
    ];

    return specs.map((spec, id) => {
      const length = Math.max(1024, Math.floor(sr * spec.duration));
      const buffer = ctx.createBuffer(1, length, sr);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = spec.render(i / sr, spec.duration) * 0.85;
      }
      return {
        id,
        label: spec.label,
        midiNote: 36 + id,
        category: spec.category,
        buffer,
        sourceName: 'Clean-Room PCM',
        sourceOrigin: 'factory',
        trimStart: 0,
        trimEnd: 1,
        pitchOffset: 0,
        level: 1.0,
        pan: 0,
        chokeGroup: spec.chokeGroup,
        rootMidiNote: spec.rootMidiNote ?? 60,
      };
    });
  }

  public async decodeAudioFromArrayBuffer(arrayBuffer: ArrayBuffer): Promise<AudioBuffer> {
    const ctx = this.ensureContext();
    return ctx.decodeAudioData(arrayBuffer.slice(0));
  }

  /**
   * Emulates E-mu Emulator II / Emax drop-sample clock rate reduction cleanly in a scratch AudioBuffer
   * or plays directly with 4-pole cascaded SSM2044 filter + 12-bit companding waveshaper.
   */
  public triggerPad(
    pad: PadSlot,
    params: SynthParams,
    velocity = 110,
    chromaticOffset = 0,
    usePadTrimOnly = false,
    gateDurationSec?: number,
    ribbonStutterMod?: number
  ): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;

    // Resolve KeyZoneSample if this pad hosts a multi-sampled SFZ / SF2 Preset
    const targetMidi = Math.max(0, Math.min(127, (pad.rootMidiNote ?? 60) + chromaticOffset));
    let selectedZone = null;
    if (pad.zones && pad.zones.length > 0) {
      selectedZone =
        pad.zones.find(
          (z) =>
            targetMidi >= z.lokey &&
            targetMidi <= z.hikey &&
            velocity >= z.lovel &&
            velocity <= z.hivel
        ) ??
        pad.zones.find((z) => targetMidi >= z.lokey && targetMidi <= z.hikey) ??
        pad.zones.reduce((best, z) =>
          Math.abs(targetMidi - z.rootMidiNote) < Math.abs(targetMidi - best.rootMidiNote) ? z : best
        );
    }

    let workingBuffer = selectedZone ? selectedZone.buffer : pad.buffer;
    if (!workingBuffer) return;

    this.updateMasterBus(params);

    // Choke group handling (e.g. closed hat chokes open hat)
    if (pad.chokeGroup > 0) {
      for (const v of [...this.activeVoices]) {
        if (v.midiNote === 38 || v.midiNote === 39) {
          v.stop();
        }
      }
    }

    // Strict 8-voice MPC OS polyphony limit with oldest-voice stealing
    while (this.activeVoices.length >= MAX_VOICES) {
      const oldest = this.activeVoices.shift();
      oldest?.stop();
    }

    const now = ctx.currentTime;
    const velNorm = Math.max(0.05, Math.min(1, velocity / 127));

    const source = ctx.createBufferSource();
    if (params.reverse) {
      const rev = ctx.createBuffer(workingBuffer.numberOfChannels, workingBuffer.length, workingBuffer.sampleRate);
      for (let c = 0; c < workingBuffer.numberOfChannels; c++) {
        const srcData = workingBuffer.getChannelData(c);
        const dstData = rev.getChannelData(c);
        for (let i = 0; i < srcData.length; i++) {
          dstData[i] = srcData[srcData.length - 1 - i];
        }
      }
      workingBuffer = rev;
    }

    source.buffer = workingBuffer;

    const totalSemitones = selectedZone
      ? targetMidi - selectedZone.rootMidiNote + params.tuneSemitones + pad.pitchOffset + (params.fineCents + selectedZone.tuneCents) / 100
      : params.tuneSemitones + pad.pitchOffset + chromaticOffset + params.fineCents / 100;
    const playbackRate = Math.pow(2, totalSemitones / 12);
    source.playbackRate.setValueAtTime(playbackRate, now);

    const startFrac = usePadTrimOnly ? pad.trimStart : Math.max(pad.trimStart, params.sampleStart);
    const endFrac = usePadTrimOnly ? pad.trimEnd : Math.min(pad.trimEnd, params.sampleEnd);
    const safeStart = Math.max(0, Math.min(0.95, startFrac)) * workingBuffer.duration;
    const safeEnd = Math.max(safeStart + 0.02, Math.min(1, endFrac) * workingBuffer.duration);
    const regionDur = safeEnd - safeStart;

    if ((params.loopMode !== 'off' || selectedZone?.loopEnabled) && regionDur > 0.04) {
      source.loop = true;
      const lStartFrac = selectedZone?.loopEnabled && selectedZone.loopStart !== undefined ? selectedZone.loopStart : params.loopStart;
      const lEndFrac = selectedZone?.loopEnabled && selectedZone.loopEnd !== undefined ? selectedZone.loopEnd : params.loopEnd;
      source.loopStart = safeStart + lStartFrac * regionDur;
      source.loopEnd = Math.max(source.loopStart + 0.015, safeStart + lEndFrac * regionDur);
    }

    // 12-bit Emax mu-law companding + SSM saturation stage
    const shaper = ctx.createWaveShaper();
    shaper.curve = this.getCompandCurve(params.bitCrushBits, params.drive);
    shaper.oversample = params.resampleMode === 'drop-sample' ? 'none' : '2x';

    // 4-Pole SSM2044 ZDF Emulation (two cascaded 12dB/oct biquads = 24dB/oct resonant slope)
    const filter1 = ctx.createBiquadFilter();
    const filter2 = ctx.createBiquadFilter();
    filter1.type = 'lowpass';
    filter2.type = 'lowpass';

    // Key tracking + DAC clock anti-alias ceiling + Touch Ribbon stutter sweep
    const clockNyquist = (params.clockKHz * 1000) * 0.46;
    const keyMult = Math.pow(2, ((pad.midiNote + chromaticOffset - 60) * params.keyTrack) / 12);
    const stutterCutoffFactor =
      typeof ribbonStutterMod === 'number'
        ? Math.max(0.18, 1 - params.stutterDepth * (1 - ribbonStutterMod) * 0.72 + ribbonStutterMod * params.stutterDepth * 0.85)
        : 1;
    const baseCutoff = Math.min(clockNyquist, Math.max(40, params.cutoffHz * keyMult * stutterCutoffFactor));
    const envPeak = Math.min(clockNyquist, Math.max(40, baseCutoff * Math.pow(2, params.filterEnvAmt * 3.2)));

    filter1.frequency.setValueAtTime(baseCutoff, now);
    filter2.frequency.setValueAtTime(baseCutoff, now);
    filter1.frequency.linearRampToValueAtTime(envPeak, now + Math.max(0.002, params.filterAttack));
    filter1.frequency.exponentialRampToValueAtTime(
      Math.max(40, baseCutoff),
      now + Math.max(0.002, params.filterAttack) + Math.max(0.02, params.filterDecay)
    );
    filter2.frequency.linearRampToValueAtTime(envPeak, now + Math.max(0.002, params.filterAttack));
    filter2.frequency.exponentialRampToValueAtTime(
      Math.max(40, baseCutoff),
      now + Math.max(0.002, params.filterAttack) + Math.max(0.02, params.filterDecay)
    );

    const qBoost = typeof ribbonStutterMod === 'number' ? params.stutterDepth * 0.2 : 0;
    const q = 0.7 + Math.min(0.95, params.resonance + qBoost) * 14.5;
    filter1.Q.setValueAtTime(q * 0.7, now);
    filter2.Q.setValueAtTime(q * 0.55, now);

    // Optional LFO modulation on filter cutoff
    let lfoOsc: OscillatorNode | null = null;
    if (params.lfoDepth > 0.01) {
      lfoOsc = ctx.createOscillator();
      lfoOsc.frequency.value = params.lfoRateHz;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = baseCutoff * params.lfoDepth * 0.6;
      lfoOsc.connect(lfoGain);
      lfoGain.connect(filter1.frequency);
      lfoGain.connect(filter2.frequency);
      lfoOsc.start(now);
    }

    // Amp ADSR envelope
    const amp = ctx.createGain();
    const peakGain = velNorm * pad.level * 1.15;
    const atk = Math.max(0.001, params.ampAttack);
    const dec = Math.max(0.02, params.ampDecay);
    const sus = Math.max(0.001, peakGain * params.ampSustain);
    const rel = typeof ribbonStutterMod === 'number'
      ? Math.max(0.015, params.ampRelease * (1 - params.stutterDepth * 0.8))
      : Math.max(0.015, params.ampRelease);

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(peakGain, now + atk);
    amp.gain.exponentialRampToValueAtTime(sus, now + atk + dec);

    const playDur =
      typeof gateDurationSec === 'number'
        ? Math.max(0.02, gateDurationSec)
        : source.loop
        ? Math.min(2.2, atk + dec + 0.4)
        : regionDur / playbackRate;
    if (typeof gateDurationSec === 'number' && regionDur / playbackRate < gateDurationSec && regionDur > 0.06) {
      // Loop internal sustain portion smoothly for sustained Piano Roll bass/pad notes
      source.loop = true;
      source.loopStart = safeStart + Math.min(0.18, regionDur * 0.25);
      source.loopEnd = Math.max(source.loopStart + 0.02, safeStart + regionDur * 0.85);
    }
    const stopAt = now + playDur + rel;
    amp.gain.setValueAtTime(sus, now + playDur);
    amp.gain.exponentialRampToValueAtTime(0.0001, stopAt);

    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(pad.pan, now);

    source.connect(shaper);
    shaper.connect(filter1);
    filter1.connect(filter2);
    filter2.connect(amp);
    amp.connect(panner);
    panner.connect(this.masterGain);

    source.start(now, safeStart, source.loop ? undefined : regionDur);
    source.stop(stopAt + 0.02);
    if (lfoOsc) {
      lfoOsc.stop(stopAt + 0.02);
    }

    const voiceId = ++this.voiceSeq;
    const cleanup = () => {
      this.activeVoices = this.activeVoices.filter((v) => v.id !== voiceId);
    };
    const stopImmediate = () => {
      try {
        amp.gain.cancelScheduledValues(ctx.currentTime);
        amp.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.008);
        source.stop(ctx.currentTime + 0.025);
        lfoOsc?.stop(ctx.currentTime + 0.025);
      } catch {
        // Ignore already stopped
      }
      cleanup();
    };

    source.onended = cleanup;
    this.activeVoices.push({
      id: voiceId,
      midiNote: pad.midiNote + chromaticOffset,
      startedAt: performance.now(),
      stop: stopImmediate,
    });
  }

  public playMetronomeClick(accent: boolean): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 1320 : 880, now);
    gain.gain.setValueAtTime(accent ? 0.22 : 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public triggerHapticClick(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.008);
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.009);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.011);
  }

  public stopAll(): void {
    for (const v of [...this.activeVoices]) {
      v.stop();
    }
    this.activeVoices = [];
  }
}

export const protozoaEngine = new ProtozoaAudioEngine();
