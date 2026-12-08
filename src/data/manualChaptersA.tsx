import React from 'react';
import {
  EnvelopeContoursDiagram,
  FilterSpectrumDiagram,
  HardwareMappingDiagram,
  NyquistDropSampleDiagram,
  SignalFlowDiagram,
} from '../components/ManualDiagrams';
import { ManualChapter } from './manualTypes';

export const MANUAL_CHAPTERS_A: ManualChapter[] = [
  {
    id: 'ch0',
    num: '00',
    title: 'Setup, Quick Start & File Architecture',
    subtitle: 'Samples vs. Presets, Audio Connections & Pad Swapping',
    pages: [
      {
        id: 'ch0-p1',
        pageCode: '0.1',
        title: 'Product Architecture: Raw Samples vs. Synth Presets',
        kicker: 'FUNDAMENTAL SIGNAL SEPARATION',
        lcdPreview: {
          header: 'PROGRAM + PAD ARCHITECTURE',
          line1: 'P16: Air Choir [SAMPLE BUFFER]',
          line2: 'PROG: pad:Crystal Choir 84 [SYNTH]',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Two Halves of Every Sound',
          body: 'Think of Pads 1–16 as the physical strings or tape reels inside your sampler, and Synth Presets (BROWSE) as the analog filter & envelope rack wired after them.',
        },
        render: (onNavigate) => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              First-time users often expect clicking <strong><code>BROWSE</code></strong> to replace drum hits or switch <em>Air Choir</em> on Pad 16 into a new vocal recording. In a classic ROMpler, a patch stored both the waveform index and the synth settings together. <strong>PROTOZOA separates those two layers deliberately</strong> so you can process any custom sample or multi-zone instrument through 48 calibrated synthesis rigs.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-primary)]">1. PAD AUDIO BUFFERS (PADS 1–16)</div>
                <p className="text-slate-300">
                  Each of the 16 MPC-style pads stores either a single audio waveform (<code>.wav</code>, <code>.aif</code>, <code>.mp3</code>, <code>.ogg</code>, <code>.flac</code>) OR a full multi-sample keyzone instrument decoded from <code>.sf2</code> SoundFonts or <code>.sfz</code> definitions. Changing Synth Presets keeps your loaded drums, chops, and choir samples intact.
                </p>
              </div>

              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">2. SYNTH PRESETS (BROWSE · 48 PROGRAMS)</div>
                <p className="text-slate-300">
                  Selecting a Program in <strong><code>BROWSE</code></strong> updates the 29 engine parameters (<code>P00–P28</code>): 4-Pole SSM2044 Cutoff, Resonance, Filter Envelope, Amp ADSR, LFO, DAC Clock Rate, 12-Bit Companding, Drive, and Stereo Chorus. Every preset lists a recommended Pad in its badge, and never wipes your imported audio.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--theme-lcd-card)] border border-[var(--theme-secondary)]/40 p-4 space-y-2 text-xs text-[var(--theme-text-primary)]">
              <div className="font-mono font-bold text-[var(--theme-secondary)]">EXAMPLE: CHANGING PAD 16 AIR CHOIR TO A REAL CHOIR</div>
              <p>
                If Pad 16 currently plays the synthesized factory <em>Air Choir</em> tone, dialing another preset in <code>BROWSE</code> changes how bright, murky, or chorused that tone sounds—it does not load an external choir recording. To load a real choir onto Pad 16, swap Pad 16&rsquo;s <strong>Sample</strong> via <code>Swap P16</code> or load an <code>[SFZ]</code> / <code>[SF2]</code> choir bank in <strong>Sample Lab</strong>, then apply any <code>pad:</code> or <code>vox:</code> Synth Preset on top.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('instrument')}
                className="px-3.5 py-2 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-xs font-bold whitespace-nowrap"
              >
                Open Instrument View
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sample-lab')}
                className="px-3.5 py-2 rounded-lg bg-[var(--theme-lcd-card)] text-[var(--theme-secondary)] border border-[var(--theme-secondary)]/40 text-xs font-bold whitespace-nowrap"
              >
                Open Sample Lab (SFZ / SF2)
              </button>
            </div>
          </div>
        ),
      },
      {
        id: 'ch0-p2',
        pageCode: '0.2',
        title: 'Audio Unlock, QWERTY Shortcuts & WebMIDI Routing',
        kicker: 'STUDIO HOOKUP & PERFORMANCE INPUTS',
        lcdPreview: {
          header: 'MIDI & KEYBOARD MAP',
          line1: 'NOTES 36–51  -> TRIGGER PADS 1–16',
          line2: 'KEYS <36/>51 -> CHROMATIC ACTIVE PAD',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Two Octave Input Modes at Once',
          body: 'You never have to flip a global Drum/Key switch: bottom rows trigger all 16 Pads immediately while the QWERTY piano keys play melodic pitches on whichever Pad is selected.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Browser audio policies keep DSP engines muted until a user clicks or presses a key inside the workspace. As soon as you click a Pad, hit <strong>Play</strong>, press a QWERTY shortcut, or play a connected USB MIDI controller, PROTOZOA unlocks its 44.1 kHz / 48 kHz Float32 audio graph and stays locked on.
            </p>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090C11] text-[var(--theme-primary)] font-mono">
                  <tr>
                    <th className="px-3 py-2.5">Input Source</th>
                    <th className="px-3 py-2.5">Trigger Mapping</th>
                    <th className="px-3 py-2.5">Behavior</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-secondary)]">QWERTY Drums</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">Z X C V B N M , &nbsp;/&nbsp; 1–8</td>
                    <td className="px-3 py-2.5">Fires Pads 1–8 (bottom row) and Pads 9–16 (number row) at nominal root pitch.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-primary)]">QWERTY Chromatic</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">A W S E D F T G Y H U J K L</td>
                    <td className="px-3 py-2.5">Plays C3–E4 melodically across the currently selected Pad without touching Master Tune.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-sky-400">WebMIDI Pad Bank</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">MIDI Notes 36 – 51 (C1–D#2)</td>
                    <td className="px-3 py-2.5">Direct 1:1 Akai MPC pad bank trigger with real-time velocity sensitivity (1–127).</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-purple-300">WebMIDI Keyzones</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">Notes &lt;36 or &gt;51</td>
                    <td className="px-3 py-2.5">Plays pitched notes &amp; resolves multi-sample SFZ/SF2 key &amp; velocity splits on the active Pad.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-accent)]">MIDI Learn (CC)</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">Control Change 0–127</td>
                    <td className="px-3 py-2.5">Click <strong>MIDI LEARN</strong> (or any knob badge / <strong>CC MAP</strong> row) and turn any external pot or fader to bind Filter, Envelope, LFO, or Q-Link parameters automatically.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2 text-xs">
              <div className="font-mono font-bold text-[var(--theme-primary)]">TRANSPORT, MIDI LEARN &amp; LUMINA SPECTRUM SKINS</div>
              <p className="text-slate-300">
                Press <strong>Spacebar</strong> anywhere (outside text search boxes) to toggle Master Transport Play/Stop. Enable <strong>MIDI LEARN</strong> on the faceplate or open <strong>CC MAP</strong> to bind external hardware CCs to SSM2044 Filter Cutoff/Resonance, Amp &amp; Filter Envelopes, LFO, or Touch Ribbon parameters (saved locally across sessions). Click the <strong>Lumina Logo</strong> at the top left of the faceplate to open the Spectrum Skin Selector.
              </p>
            </div>
          </div>
        ),
      },
      {
        id: 'ch0-p3',
        pageCode: '0.3',
        title: 'Five-Minute Walkthrough: Preset Audition, Swap P16 & Folder Import',
        kicker: 'HANDS-ON QUICK START',
        lcdPreview: {
          header: 'QUICK START CHECKLIST',
          line1: '1. BROWSE PRESET -> 2. SWAP P16',
          line2: '3. IMPORT FOLDER/ZIP -> 4. PLAY',
        },
        marginCallout: {
          kind: 'warning',
          title: 'Do Not Upload Single Loose .SFZ Without Audio',
          body: 'An .sfz file is a lightweight text map pointing to WAV/FLAC files on your drive. Always upload the whole unzipped folder (or .ZIP pack) inside Sample Lab so PROTOZOA can match the audio streams.',
        },
        render: (onNavigate) => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Follow this exact three-stage sequence to verify your studio monitoring, test the 4-pole SSM2044 filter sweep, replace a pad waveform, and load a full multi-sample library from your computer.
            </p>

            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-primary)]">WALKTHROUGH A · SWAP A SINGLE PAD WAVEFORM IN 5 SECONDS</div>
                <ol className="list-decimal pl-5 space-y-1.5 text-slate-300">
                  <li>Click Pad <strong>P16 (Air Choir)</strong> in the 4×4 grid so the green active ring highlights P16.</li>
                  <li>Look directly above the top row of pads and click yellow <strong><code>Swap P16</code></strong>.</li>
                  <li>Choose any local <code>.wav</code>, <code>.aif</code>, <code>.mp3</code>, <code>.ogg</code>, <code>.flac</code>, or <code>.sf2</code> SoundFont file.</li>
                  <li>If you picked an audio wave, P16 immediately updates to play that file chromatically across keys. If you picked an <code>.sf2</code> bank, every internal instrument unpacks into Sample Lab and the first multi-zone preset arms onto P16 automatically.</li>
                </ol>
              </div>

              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">WALKTHROUGH B · IMPORT A DOWNLOADED SFZ FOLDER OR .ZIP PACK</div>
                <ol className="list-decimal pl-5 space-y-1.5 text-slate-300">
                  <li>Click <strong>Sample Lab</strong> in the top navigation bar.</li>
                  <li>Click <strong><code>Import Sample Folder</code></strong> and pick the top-level directory containing your downloaded <code>.sfz</code> definitions and WAV/FLAC subfolders (or click <strong><code>Import .ZIP Pack</code></strong> to drop a compressed archive directly).</li>
                  <li>PROTOZOA parses every <code>.sfz</code>, resolves <code>default_path=</code> and relative wave paths against decoded audio buffers in memory, and registers playable <code>[SFZ]</code> and <code>[SF2]</code> patches in your library.</li>
                  <li>Type <code>choir</code> or <code>bass</code> into the search box and click <strong><code>Load P16</code></strong> (or any target pad P01–P16) to assign it.</li>
                </ol>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('sample-lab')}
                className="px-3.5 py-2 rounded-lg bg-[var(--theme-secondary)] text-[var(--theme-on-secondary)] text-xs font-bold whitespace-nowrap"
              >
                Launch Sample Lab Importer
              </button>
              <button
                type="button"
                onClick={() => onNavigate('instrument')}
                className="px-3.5 py-2 rounded-lg bg-[#1A202C] text-slate-100 border border-white/15 text-xs font-bold whitespace-nowrap"
              >
                Open 256-Step Sequencer
              </button>
            </div>
          </div>
        ),
      },
    ],
  },

  {
    id: 'ch1',
    num: '01',
    title: 'Sampler Physics & Signal Flow',
    subtitle: 'Drop-Sample Clock, Nyquist Ceiling & 12-Bit Companding',
    pages: [
      {
        id: 'ch1-p1',
        pageCode: '1.1',
        title: 'Per-Voice Float32 Architecture & 5-Stage Signal Path',
        kicker: 'VOICE DSP TOPOLOGY',
        lcdPreview: {
          header: 'SIGNAL CHAIN (8 VOICES)',
          line1: 'KEYZONE -> 12B DAC -> SSM2044',
          line2: '-> AMP VCA -> STEREO BBD OUT',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Order Matters!',
          body: 'Because 12-bit quantization and analog saturation happen BEFORE the 4-pole SSM2044 filter, closing Cutoff smoothly tames harsh quantization fizz into warm midrange weight.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Every triggered note inside PROTOZOA allocates one of <strong>8 independent stereo voices</strong> running in 32-bit floating-point math. Unlike generic web sample players that slap a basic filter on the master bus, each PROTOZOA voice contains its own dedicated clock resampler, companding wave shaper, 4-pole ZDF lowpass ladder, and VCA envelope stage.
            </p>

            <SignalFlowDiagram />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-[#0D1017] border border-white/10 p-3.5 space-y-1">
                <div className="font-mono font-bold text-[var(--theme-primary)]">Stages 1 &amp; 2 · Keyzone &amp; 12-Bit DAC</div>
                <p>Reads trimmed/looped PCM from the matching SFZ/SF2 velocity &amp; key zone, applies pitch transposition, resamples at <code>P12 CLOCK</code>, and drives <code>P15 DRIVE</code> into <code>P13 BITS</code> companding.</p>
              </div>
              <div className="rounded-lg bg-[#0D1017] border border-white/10 p-3.5 space-y-1">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">Stages 3, 4 &amp; 5 · Filter, VCA &amp; BBD Bus</div>
                <p>Sculpts harmonic content through the 4-pole SSM2044 ZDF filter, shapes dynamics with the per-voice Amp ADSR VCA, and sums all 8 voices into the Stereo BBD Chorus output bus.</p>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'ch1-p2',
        pageCode: '1.2',
        title: 'Sampling Theory, DAC Clock Rate (P12) & The Nyquist Ceiling',
        kicker: 'FREQUENCY BANDWIDTH PHYSICS',
        lcdPreview: {
          header: 'P12 · DAC SAMPLE CLOCK',
          line1: 'CLOCK: 27.7 kHz  (NYQUIST 13.8k)',
          line2: 'RANGE: 12.0 kHz .. 44.1 kHz',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Why 27.7 kHz Punches Through',
          body: 'Trimming ultra-high air above 13 kHz forces snare wires, guitar picks, and choir breath to concentrate energy inside the 2–8 kHz presence band—leaving headroom for hi-hats and vocals.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Per the <strong>Nyquist-Shannon sampling theorem</strong>, a digital converter clocked at sample rate <em>f<sub>s</sub></em> can faithfully represent audio frequencies only up to half that clock (<em>f<sub>s</sub> / 2</em>), known as the <strong>Nyquist frequency</strong>. Modern 44.1 kHz / 48 kHz interfaces extend past 20 kHz, capturing bright transient sizzle that often masks vocal presence in dense arrangements.
            </p>
            <p>
              Early 1980s hardware samplers ran much lower variable sample clocks to squeeze precious kilobytes of RAM. PROTOZOA exposes that exact variable clock directly on <strong><code>P12 CLOCK</code> (12.0 kHz – 44.1 kHz)</strong>:
            </p>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090C11] text-[var(--theme-primary)] font-mono">
                  <tr>
                    <th className="px-3 py-2.5">P12 Clock Setting</th>
                    <th className="px-3 py-2.5">Nyquist Ceiling</th>
                    <th className="px-3 py-2.5">Sonic Character &amp; Best Musical Application</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 tabular-nums">
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-amber-300">12.0 – 16.0 kHz</td>
                    <td className="px-3 py-2.5 font-mono">6.0 – 8.0 kHz</td>
                    <td className="px-3 py-2.5">AM-radio bandwidth, dusty crunch, lo-fi chord chops &amp; dirty boom-bap snares.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-primary)]">18.0 – 22.0 kHz</td>
                    <td className="px-3 py-2.5 font-mono">9.0 – 11.0 kHz</td>
                    <td className="px-3 py-2.5">Golden-era MPC crunch: kicks gain thump while cymbals roll off smoothly.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-secondary)]">27.7 kHz (Default)</td>
                    <td className="px-3 py-2.5 font-mono">13.85 kHz</td>
                    <td className="px-3 py-2.5">Classic 1984 12-bit sampler clock: authoritative midrange bark with crisp air.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-sky-400">39.0 – 44.1 kHz</td>
                    <td className="px-3 py-2.5 font-mono">19.5 – 22.05 kHz</td>
                    <td className="px-3 py-2.5">Full studio rack clarity for multi-sampled acoustic pianos, strings, and modern stereo stems.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ),
      },
      {
        id: 'ch1-p3',
        pageCode: '1.3',
        title: 'Drop-Sample (Zero-Order Hold) vs. 4-Point Cubic Hermite',
        kicker: 'PITCH TRANSPOSITION MATH',
        lcdPreview: {
          header: 'RESAMPLE TOPOLOGY SWITCH',
          line1: 'MODE A: DROP-SAMPLE (ZOH GRIT)',
          line2: 'MODE B: 4-PT CUBIC (HI-FI)',
        },
        marginCallout: {
          kind: 'tip',
          title: 'When to Switch to 4-PT CUBIC',
          body: 'Use DROP-SAMPLE on drums, basses, and classic synth stabs for aggressive crunch. Flip to 4-PT CUBIC when pitching clean SFZ choirs or acoustic pianos over wide octave ranges.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Whenever you play a sample at a pitch other than its root note, the DSP engine must step through the audio buffer at fractional indices (e.g., index <code>104.37</code>). <strong>How the engine resolves those fractional positions</strong> defines the character of the sampler far more than bit depth alone.
            </p>

            <NyquistDropSampleDiagram />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-primary)]">DROP-SAMPLE (ZERO-ORDER HOLD)</div>
                <p>
                  Instead of guessing an intermediate amplitude between two adjacent samples, Drop-Sample holds the previous sample value steady until the sample clock advances—forming crisp vertical stair-steps. Transposing a bass or snare down 5–12 semitones injects metallic overtone reflections that help low drums cut through phone speakers and club subs alike.
                </p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">4-POINT CUBIC HERMITE SPLINE</div>
                <p>
                  Examines four surrounding samples (<code>x[-1], x[0], x[1], x[2]</code>) and draws a continuous cubic curve through the fractional offset. Aliasing reflections vanish cleanly, preserving silky vocal formants and sustained high choir harmonics across multiple octaves. Toggle between modes anytime via the green/yellow switch beneath the LCD.
                </p>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'ch1-p4',
        pageCode: '1.4',
        title: '12-Bit µ-Law Companding (P13) & Analog Drive (P15)',
        kicker: 'NON-LINEAR QUANTIZATION & HEADROOM',
        lcdPreview: {
          header: 'QUANTIZE + SATURATION STAGE',
          line1: 'BITS: 12-BIT MU-LAW COMPANDED',
          line2: 'DRIVE: 34% ANALOG PRE-TANH',
        },
        marginCallout: {
          kind: 'warning',
          title: 'Avoiding Ugly Digital Hash',
          body: 'If 8-bit quantization sounds noisy on quiet pad tails, raise P15 DRIVE slightly (25–40%) and roll P04 CUTOFF down below 6 kHz. The analog drive lifts soft detail above the noise floor before quantization.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              A naive linear bit-crusher chops low-amplitude signals into chunky zero-crossing silence, causing gated fuzz on reverb tails. Classic 1984–1987 samplers solved that with <strong>µ-law logarithmic companding</strong>: soft signals were boosted prior to 12-bit storage and expanded back down on playback, yielding roughly 14-bit dynamic perception on quiet nuances with crunchy harmonic density on loud transients.
            </p>
            <p>
              In PROTOZOA, <strong><code>P13 BITS</code> (8 to 16 bit)</strong> works hand-in-hand with <strong><code>P15 DRIVE</code> (0% to 100%)</strong>:
            </p>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090C11] text-[var(--theme-secondary)] font-mono">
                  <tr>
                    <th className="px-3 py-2.5">Bits (`P13`)</th>
                    <th className="px-3 py-2.5">Drive (`P15`)</th>
                    <th className="px-3 py-2.5">Resulting Saturation &amp; Transient Texture</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 tabular-nums">
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-sky-400">16 bit</td>
                    <td className="px-3 py-2.5 font-mono">0 – 10%</td>
                    <td className="px-3 py-2.5">Pure transparent Float32 headroom; zero quantization grit.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-secondary)]">12 bit</td>
                    <td className="px-3 py-2.5 font-mono">20 – 38%</td>
                    <td className="px-3 py-2.5">Sweet-spot hardware punch: tight snare snap and cohesive midrange glue.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-primary)]">10 bit</td>
                    <td className="px-3 py-2.5 font-mono">45 – 60%</td>
                    <td className="px-3 py-2.5">Crunchy 90s vinyl breakbeat grit with warm symmetrical harmonic compression.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-orange-400">8 bit</td>
                    <td className="px-3 py-2.5 font-mono">65 – 90%</td>
                    <td className="px-3 py-2.5">Industrial synth crunch; pair with lowpass Filter Cutoff &lt; 4 kHz for heavy dub/techno bass.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ),
      },
    ],
  },

  {
    id: 'ch2',
    num: '02',
    title: 'Front Panel, Q-Links & Touch Ribbon',
    subtitle: 'Hardware Mapping Truth, Transport & Note-Repeat Stutter',
    pages: [
      {
        id: 'ch2-p1',
        pageCode: '2.1',
        title: 'Hardware Control Mapping: Q-Links vs. Touchscreen vs. Ribbon',
        kicker: 'AKAI MPC STANDALONE ARCHITECTURE',
        lcdPreview: {
          header: 'HARDWARE BUS ASSIGNMENT',
          line1: 'QL1-4 x4 = P00-P15 (ROTARY)',
          line2: 'TUI = P16-P26  | RIBBON = P27-28',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Honest Hardware Answer',
          body: 'Standalone Akai MPCs have 4 physical rotary encoders—not 29 knobs. Switches like LOOP, REV, and DROP-SAMPLE map to the 7" MPC Touchscreen (TUI.json), while continuous knobs map to Q-Links.json.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              A recurring engineering question from hardware producers is: <em>&ldquo;Are all buttons on the Instrument page mapped to physical MPC Q-Link knobs?&rdquo;</em> <strong>No—and here is the exact electrical separation</strong> built into PROTOZOA&rsquo;s Open MPC and VST3 parameter tables:
            </p>

            <HardwareMappingDiagram />

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090C11] text-[var(--theme-primary)] font-mono">
                  <tr>
                    <th className="px-3 py-2.5">Hardware Surface</th>
                    <th className="px-3 py-2.5">Config File</th>
                    <th className="px-3 py-2.5">Mapped Controls &amp; IDs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-primary)]">4 Rotary Q-Links (Banks 1–4)</td>
                    <td className="px-3 py-2.5 font-mono">Q-Links.json</td>
                    <td className="px-3 py-2.5">All 16 rotary synthesizer dials: <code>P00 TUNE</code> through <code>P15 DRIVE</code>. Turn physical hardware encoders directly.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-sky-400">7&quot; MPC Capacitive Screen</td>
                    <td className="px-3 py-2.5 font-mono">TUI.json</td>
                    <td className="px-3 py-2.5">Mode toggles (<code>DROP-SAMPLE</code>, <code>LOOP</code>, <code>REV</code>, <code>F1–F3</code>) + per-pad trim, loop points, &amp; choke groups (<code>P16–P26</code>).</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-secondary)]">MPC Touch Strip / Ribbon</td>
                    <td className="px-3 py-2.5 font-mono">Ribbon / FX</td>
                    <td className="px-3 py-2.5">Real-time beat-synced Note-Repeat Rate (<code>P27</code>) &amp; SSM2044 Stutter Depth (<code>P28 STUT</code>).</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ),
      },
      {
        id: 'ch2-p2',
        pageCode: '2.2',
        title: 'Q-Link Banks 1–4 & Precision Encoder Operation',
        kicker: '16 CONTINUOUS SYNTHESIS DIALS',
        lcdPreview: {
          header: 'BANK 2 · SSM2044 FILTER',
          line1: 'QL1:CUTOFF   QL2:RESO',
          line2: 'QL3:ENV      QL4:KTRK',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Fast Precision Gestures',
          body: 'Hold SHIFT while dragging any knob for micro-fine tuning (e.g., 1 Hz cutoff steps). Double-click any knob to snap it immediately back to factory default.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              PROTOZOA organizes its 16 primary synthesis knobs into four ergonomic banks of four encoders each—mirroring the exact 4-column layout of an MPC Q-Link row and eliminating menu diving while sculpting tones live.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-primary)]">BANK 1 · SAMPLE &amp; TUNE (P00–P03)</div>
                <p><strong>TUNE:</strong> ±24 st chromatic pitch. <strong>FINE:</strong> ±50 cents micro-detune. <strong>START / END:</strong> Trim transient onset and tail decay non-destructively.</p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">BANK 2 · SSM2044 FILTER (P04–P07)</div>
                <p><strong>CUTOFF:</strong> 40 Hz–18 kHz exponential sweep. <strong>RESO:</strong> 0–94% ladder feedback. <strong>ENV:</strong> -100%..+100% bipolar envelope. <strong>KTRK:</strong> 0–100% pitch tracking.</p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-sky-400]">BANK 3 · ENVELOPES &amp; LFO (P08–P11)</div>
                <p><strong>ATK:</strong> 1 ms–1.5 s exponential onset. <strong>DEC:</strong> 20 ms–2.5 s slope. <strong>REL:</strong> 10 ms–3.0 s note-off tail. <strong>LFO:</strong> 0.1–16 Hz filter modulation clock.</p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-orange-400">BANK 4 · 12-BIT GRIT &amp; FX (P12–P15)</div>
                <p><strong>CLOCK:</strong> 12–44.1 kHz DAC rate. <strong>BITS:</strong> 8–16 bit depth. <strong>CHOR:</strong> Stereo BBD mix. <strong>DRIVE:</strong> Analog pre-filter saturation.</p>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--theme-lcd-card)] border border-[var(--theme-secondary)]/40 p-4 text-xs text-[var(--theme-text-primary)] space-y-1">
              <div className="font-mono font-bold text-[var(--theme-secondary)]">MOUSE &amp; TOUCH ERGONOMICS</div>
              <p>
                Every rotary dial responds to vertical drag (up = clockwise, down = counter-clockwise), mouse scroll wheel nudging, <strong>Shift + Drag</strong> for surgical precision, and <strong>Double-Click</strong> to reset to calibration default.
              </p>
            </div>
          </div>
        ),
      },
      {
        id: 'ch2-p3',
        pageCode: '2.3',
        title: 'Master Transport, Timing Correct Swing & Sample Locator',
        kicker: 'GLOBAL CLOCK & PAD AUDIT',
        lcdPreview: {
          header: 'MASTER TRANSPORT BAR',
          line1: 'BPM: 118.0  SWING: 54%  PAT: B',
          line2: 'SAMPLES MODAL -> AUDIT P01..P16',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Lost Track of Which Pad Holds What?',
          body: 'Click yellow SAMPLES inside the Master Transport bar at any time to pop open a 16-slot inventory modal showing every Pad file, duration, keyzone mode, and quick Swap/Jump buttons.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              The top <strong>Master Transport</strong> strip stays locked across every view (Instrument, Sample Lab, Archive Scour, Sequencer, Song Arranger, Export, and Manual), acting as the master word-clock and pattern coordinator for the entire workstation.
            </p>

            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-slate-300">
              <li>
                <strong>Play / Stop &amp; Bar/Step Cursor:</strong> Drives both the 256-step Sequencer and the Touch Ribbon note-repeat oscillator at rock-solid WebAudio lookahead timing (<code>55–190 BPM</code>).
              </li>
              <li>
                <strong>Timing Correct Swing (<code>50%–75%</code>):</strong> Delays even-numbered 16th notes relative to downbeats. <code>50%</code> is robotic machine grid; <code>54%</code> imparts classic electro bounce; <code>59%–64%</code> delivers swinging hip-hop / neo-soul pocket.
              </li>
              <li>
                <strong>Pattern (`A–D`) &amp; Song (`PAT / SONG`) Mode Toggle:</strong> Jump instantly between four multi-bar patterns or engage <code>SONG</code> to walk your 128-bar arrangement timeline automatically.
              </li>
              <li>
                <strong><code>SAMPLES</code> Inspector Modal:</strong> Opens a real-time inspection sheet displaying all 16 Pads, their loaded sample names (or multi-zone SFZ/SF2 badges), durations, loop status, and direct <code>Edit</code> / <code>Swap</code> links.
              </li>
            </ul>
          </div>
        ),
      },
      {
        id: 'ch2-p4',
        pageCode: '2.4',
        title: 'MPC Touch Ribbon Note-Repeat & Filter Stutter Engine',
        kicker: 'CAPACITIVE PERFORMANCE STRIP',
        lcdPreview: {
          header: 'TOUCH RIBBON · STUTTER FX',
          line1: 'MODE: HOLD PAD  RATE: 1/16T',
          line2: 'P28 STUT: 65%  -> FILTER SWEEP',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Two-Hand Performance Flow',
          body: 'Click LATCH on the Touch Ribbon, fire a hi-hat or chord stab on Pad 3, then slide your cursor right across the green ribbon while twisting Cutoff with your other hand.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Classic MPC hardware relies on its capacitive <strong>Note Repeat + Touch Strip</strong> to turn single-shot drums and stabs into live rhythmic rolls, triplet fills, and gated riser builds. PROTOZOA embeds a 7-zone beat-synced <strong>MPC Touch Ribbon</strong> directly beneath the LCD readout.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-3.5 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-primary)]">1. DIRECT SCRUB TRIGGER</div>
                <p>Click or drag anywhere across the green ribbon zones (<code>1/4</code>, <code>1/8</code>, <code>1/8T</code>, <code>1/16</code>, <code>1/16T</code>, <code>1/32</code>, <code>1/64</code>) to instantly ratchet the active Pad in lockstep with BPM.</p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-3.5 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">2. HOLD PAD &amp; LATCH MODES</div>
                <p><strong><code>HOLD PAD</code>:</strong> Repeats at the selected ribbon division for as long as you hold any Pad. <strong><code>LATCH</code>:</strong> Keeps the stutter gate pulsing hands-free across any Pad you tap.</p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-3.5 space-y-1.5">
                <div className="font-mono font-bold text-sky-400">3. P28 STUT ROTARY DIAL</div>
                <p>Controls how intensely sliding left-to-right across the ribbon simultaneously pushes Cutoff upward, sharpens Resonance, and tightens VCA decay—from subtle chop to dramatic riser.</p>
              </div>
            </div>
          </div>
        ),
      },
    ],
  },

  {
    id: 'ch3',
    num: '03',
    title: 'SSM2044 Filter & Resonance Theory',
    subtitle: 'Harmonic Partials, 24 dB/Oct Slopes, Q Peaking & Key Tracking',
    pages: [
      {
        id: 'ch3-p1',
        pageCode: '3.1',
        title: 'Subtractive Filter Theory: Carve Harmonics Like Marble',
        kicker: 'ACOUSTIC OVERTONES & PARTIALS',
        lcdPreview: {
          header: 'SUBTRACTIVE CHISEL MODEL',
          line1: 'RAW SAW: f0 + 2f0 + 3f0 + ...',
          line2: 'SSM2044 LOWPASS REMOVES UPPER',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Why Start With Bright Samples?',
          body: 'You cannot filter out frequencies that are not present in the source wave! A pure sine bass barely reacts to Cutoff sweeps, whereas sawtooth basses, brass horns, and noisy breaks sculpt dramatically.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Every musical note outside a pure sine wave is built from a <strong>fundamental pitch</strong> (say, 100 Hz) stacked with dozens of higher integer multiples called <strong>harmonic overtones</strong> (200 Hz, 300 Hz, 400 Hz, 500 Hz…). Brass stacks, sawtooth basses, acoustic strings, and choirs sound bright and rich precisely because their upper harmonics ring strongly.
            </p>
            <p>
              A <strong>Lowpass Filter</strong> acts like a sculptor&rsquo;s chisel working on a block of marble: all frequencies <em>below</em> the <strong>Cutoff Frequency (<code>P04 CUTOFF</code>)</strong> pass through intact, while upper harmonics <em>above</em> Cutoff are progressively shaved away—turning harsh buzz into warm round sub-bass or mellow velvet strings.
            </p>

            <FilterSpectrumDiagram />
          </div>
        ),
      },
      {
        id: 'ch3-p2',
        pageCode: '3.2',
        title: 'Filter Poles (2-Pole vs. 4-Pole SSM2044) & ZDF Stability',
        kicker: 'FILTER SLOPE & DIGITAL FEEDBACK',
        lcdPreview: {
          header: 'SSM2044 4-POLE LADDER',
          line1: 'SLOPE: 24 dB/OCTAVE (4 STAGES)',
          line2: 'SOLVER: ZERO-DELAY FEEDBACK',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Zero-Delay Feedback (ZDF)',
          body: 'Ordinary digital filters break down or go flat near Nyquist because of a 1-sample delay in the feedback path. ZDF solves the ladder loop instantaneously so high cutoff sweeps stay musical.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              No analog filter chops off upper harmonics at a vertical brick wall; instead, it attenuates frequencies above Cutoff along a downward slope measured in <strong>decibels per octave (dB/oct)</strong>. Each internal RC/OTA capacitor stage inside the filter contributes <strong>6 dB/octave</strong> and is called a <strong>&ldquo;pole.&rdquo;</strong>
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-slate-200">2-POLE (12 dB/OCT) VS. 4-POLE (24 dB/OCT)</div>
                <p>
                  A <strong>2-pole (12 dB/oct)</strong> filter lets plenty of upper-mid shimmer leak past Cutoff, giving an open, airy character. PROTOZOA cascades four ZDF integrator stages to emulate the <strong>SSM2044 4-pole (24 dB/oct)</strong> chip—doubling the slope steepness so low basslines lock tightly beneath vocals without upper-mid mud.
                </p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">ZERO-DELAY FEEDBACK (TPT) ADVANTAGE</div>
                <p>
                  Classic naive IIR filters distort their cutoff tuning and collapse under fast modulation. PROTOZOA solves the nonlinear differential ladder equation using <strong>Topology-Preserving Transform (TPT) ZDF</strong> math with `tanh` inter-stage limiting—keeping bass punch solid even when hammered by fast envelope snaps or 16 Hz LFO sweeps.
                </p>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'ch3-p3',
        pageCode: '3.3',
        title: 'Resonance (P05 Q), Passband Behavior & Vowel Formants',
        kicker: 'FEEDBACK PEAKING & ACID SQUELCH',
        lcdPreview: {
          header: 'P05 · 4-POLE RESONANCE',
          line1: 'RESO: 68%  [ACID SQUELCH ZONE]',
          line2: 'PEAKS HARMONIC @ CUTOFF Fc',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Talking Vowel Sweeps',
          body: 'Human speech forms vowels ("ooh", "aah", "eee") using narrow resonant peaks called formants. Sweeping Cutoff between 400 Hz and 2,400 Hz with Resonance at 55% creates unmistakable talking synth lines.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              <strong>Resonance (<code>P05 RESO</code>, also known as Q)</strong> routes a fraction of the filter&rsquo;s 4-pole output backwards out-of-phase into its input. Frequencies right at the Cutoff frequency reinforce each other, creating a narrow resonant spike that sings over the top of the sound.
            </p>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090C11] text-[var(--theme-secondary)] font-mono">
                  <tr>
                    <th className="px-3 py-2.5">Resonance Range</th>
                    <th className="px-3 py-2.5">Acoustic Behavior</th>
                    <th className="px-3 py-2.5">Musical Application</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 tabular-nums">
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-slate-200">0% – 24%</td>
                    <td className="px-3 py-2.5">Smooth, flat lowpass rolloff</td>
                    <td className="px-3 py-2.5">Transparent EQ taming on drums, acoustic keys, and full mix buses.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-secondary)]">25% – 54%</td>
                    <td className="px-3 py-2.5">Focused vocal edge right at Cutoff</td>
                    <td className="px-3 py-2.5">Funk bass slaps, punchy synth brass, dub chord tails, and expressive pads.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-primary)]">55% – 82%</td>
                    <td className="px-3 py-2.5">Liquid squelch &amp; harmonic whistling</td>
                    <td className="px-3 py-2.5">Acid 303-style basslines, resonant laser hooks, and ribbon stutter sweeps.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-orange-400">83% – 94%</td>
                    <td className="px-3 py-2.5">Near self-oscillation edge</td>
                    <td className="px-3 py-2.5">Pure whistling sine overtones; pair with Key Tracking 85–100% to play melodies.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ),
      },
      {
        id: 'ch3-p4',
        pageCode: '3.4',
        title: 'Exponential Key Tracking (P07 KTRK) & Timbre Balance',
        kicker: 'PITCH-TO-CUTOFF SCALING',
        lcdPreview: {
          header: 'P07 · KEY TRACKING',
          line1: '0%: FIXED CUTOFF (HIGHS DARK)',
          line2: '100%: 1-OCT NOTE = 2x CUTOFF',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Fixing Weak Upper Notes',
          body: 'If your bassline hits great on C1 but disappears completely when stepping up to G2 or C3, turn P07 KTRK up from 0% toward 60–85%.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Suppose you dial <strong><code>P04 CUTOFF = 600 Hz</code></strong> and set <strong><code>P07 KTRK = 0%</code></strong>. When you play a deep bass note at <strong>C1 (65 Hz)</strong>, harmonics 1 through 9 sit below 600 Hz, so the low note sounds thick and harmonic. Play two octaves higher at <strong>C3 (261 Hz)</strong> and suddenly only 2 harmonics fit below 600 Hz—making high notes dull and choked.
            </p>

            <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2 text-xs">
              <div className="font-mono font-bold text-[var(--theme-primary)]">EXPONENTIAL PITCH TRACKING FORMULA</div>
              <p className="font-mono text-[var(--theme-secondary)]">
                Effective Cutoff = BaseCutoff × 2 ^ ((Note − 60) / 12 × KTRK)
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-300 pt-1">
                <li><strong><code>0% KTRK</code>:</strong> Fixed filter frequency regardless of key played. Ideal for drum kits and atmospheric SFX where pitch must not shift brightness.</li>
                <li><strong><code>50% KTRK</code> (Default):</strong> Classic balanced studio compromise—upper octaves gain tasteful warmth without turning piercing on high notes.</li>
                <li><strong><code>100% KTRK</code>:</strong> True 1V/oct tracking across the entire keyboard. Every octave up doubles Cutoff, preserving identical harmonic ratios from bottom note to top note.</li>
              </ul>
            </div>
          </div>
        ),
      },
    ],
  },

  {
    id: 'ch4',
    num: '04',
    title: 'Envelopes, Modulation & Chorus',
    subtitle: 'Amp vs. Filter ADSR, Series VCA Rule, LFO & Stereo BBD',
    pages: [
      {
        id: 'ch4-p1',
        pageCode: '4.1',
        title: 'Volume Envelope Contours: Percussive, Plucked, Organ & Swell',
        kicker: 'AMP VCA DYNAMICS (P08–P10)',
        lcdPreview: {
          header: 'BANK 3 · AMP VCA ADSR',
          line1: 'ATK: 4ms   DEC: 0.45s',
          line2: 'SUS: 72%   REL: 0.24s',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Click-Free Trims Without Losing Snap',
          body: 'Leaving Attack at 0.001–0.002s keeps drum transients razor-sharp; nudging Attack to 0.015–0.035s removes vinyl pops on sliced bass and vocal chops cleanly.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Acoustic instruments broadcast their identity inside the first 50 milliseconds of volume onset and release. Using just four stages—<strong>Attack (<code>P08</code>)</strong>, <strong>Decay (<code>P09</code>)</strong>, <strong>Sustain</strong>, and <strong>Release (<code>P10</code>)</strong>—the per-voice Amplifier VCA turns raw static loops into four distinct instrument families:
            </p>

            <EnvelopeContoursDiagram />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-[#0D1017] border border-white/10 p-3.5 space-y-1">
                <div className="font-mono font-bold text-[var(--theme-primary)]">1. Percussion &amp; Plucks</div>
                <p>Instant Attack (<code>1–3 ms</code>), medium Decay (<code>0.18–0.55 s</code>), Sustain at <code>0–25%</code>, tight Release (<code>0.08–0.20 s</code>). Notes die naturally even while held.</p>
              </div>
              <div className="rounded-lg bg-[#0D1017] border border-white/10 p-3.5 space-y-1">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">2. Organ &amp; Swelling Choirs</div>
                <p>Organs use <code>2 ms</code> Attack, <code>100%</code> Sustain, and short <code>40 ms</code> Release. Slow string/choir pads use <code>0.20–0.45 s</code> Attack and lush <code>0.85–1.5 s</code> Release.</p>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'ch4-p2',
        pageCode: '4.2',
        title: 'Bipolar Filter Envelope (P06 ENV): Positive Snap vs. Inverted Duck',
        kicker: 'DYNAMIC HARMONIC MOVEMENT',
        lcdPreview: {
          header: 'P06 · BIPOLAR FILTER ENV',
          line1: '+ENV: OPEN BRIGHT -> SETTLE LOW',
          line2: '-ENV: DUCK DARK   -> SWELL OPEN',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Center Zero Is Neutral',
          body: 'Keep P06 ENV dead-center at 0% when calibrating static Filter Cutoff so envelope motion does not mask your cutoff sweep.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Notice that <strong><code>P06 ENV</code></strong> sweeps symmetrically from <strong><code>-100%</code> to <code>+100%</code></strong> rather than <code>0–100%</code>. That centered bipolar range gives one knob two completely opposite musical gestures:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-[var(--theme-lcd-card)] border border-[var(--theme-secondary)]/40 p-4 space-y-2 text-[var(--theme-text-primary)]">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">POSITIVE DEPTH (+25% TO +100%)</div>
                <p>
                  Starts at your static <code>CUTOFF</code> knob, snaps rapidly <strong>upward</strong> during Filter Attack to unleash bright transients, then decays back down to your dark bass cutoff. Essential for squelchy 2044 acid basses, funky slap synths, brass swells, and dub stabs.
                </p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-orange-500/35 p-4 space-y-2 text-slate-200">
                <div className="font-mono font-bold text-orange-400">NEGATIVE / INVERTED (-25% TO -100%)</div>
                <p>
                  Flips the envelope upside down! The note hits at Cutoff, <strong>ducks darker</strong> downward during Attack, and then blooms back bright as Filter Decay ends. Ideal for talking autowahs, reverse tape suction swells, and evolving pads that bloom behind a snare.
                </p>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'ch4-p3',
        pageCode: '4.3',
        title: 'Troubleshooting: The Series VCA Rule ("Why Did My Sweep Vanish?")',
        kicker: 'SYNTHESIS DIAGNOSTIC CHECKLIST',
        lcdPreview: {
          header: 'SERIES FILTER -> VCA CHECK',
          line1: 'PROBLEM: FILTER SWEEP CUT SHORT',
          line2: 'FIX: AMP REL >= FILTER DECAY',
        },
        marginCallout: {
          kind: 'warning',
          title: 'Two Most Common Patch Bugs',
          body: '1) Short Amp Release mutes long Filter sweeps before you hear them. 2) Cutoff parked at 18 kHz leaves zero upward headroom for +ENV to brighten!',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Even experienced synthesists occasionally turn <strong><code>P06 ENV</code></strong> up to <code>+80%</code> and hear <strong>zero filter sweep</strong>. Because PROTOZOA chains the Filter in series ahead of the Amp VCA, two electrical conditions can hide your filter contour completely:
            </p>

            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-amber-950/35 border border-amber-500/40 p-4 space-y-2 text-amber-100">
                <div className="font-mono font-bold text-amber-300">
                  CHECK 1 · THE SERIES VCA RULE (AMP TIMING MUST EXCEED FILTER TIMING)
                </div>
                <p>
                  Suppose your Filter Decay takes <code>1.2 seconds</code> to glide down, but <code>P10 AMP RELEASE</code> is choked at <code>0.08 seconds</code> on a fast Piano Roll note. The Amp VCA slams the audio volume shut at 80 milliseconds—leaving the remaining 1.12 seconds of filter sweep completely silent! <strong>Always ensure Amp Decay/Release lasts at least as long as the Filter contour you want audible.</strong>
                </p>
              </div>

              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2 text-slate-300">
                <div className="font-mono font-bold text-[var(--theme-primary)]">
                  CHECK 2 · IS CUTOFF ALREADY WIDE OPEN?
                </div>
                <p>
                  If <strong><code>P04 CUTOFF</code></strong> is parked at <code>14,000 Hz</code>, pushing <code>+ENV</code> higher tries to sweep past 18 kHz where human ears and 12-bit samples contain almost no energy. Lower <code>CUTOFF</code> down into the <strong><code>400–1,400 Hz</code></strong> basement first, then dial <code>+ENV</code> up so the sweep travels dramatically across the midrange!
                </p>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'ch4-p4',
        pageCode: '4.4',
        title: 'Filter LFO (P11) & Stereo Bucket-Brigade (BBD) Chorus (P14)',
        kicker: 'MOVEMENT & MONO-TO-STEREO IMAGING',
        lcdPreview: {
          header: 'MODULATION + BBD BUS',
          line1: 'LFO: 1.4 Hz FILTER WOBBLE',
          line2: 'BBD: 12ms / 17ms ANTI-PHASE',
        },
        marginCallout: {
          kind: 'warning',
          title: 'Sub-Bass Mono Phase Rule',
          body: 'Keep P14 CHORUS at 0–5% on kick drums and sub-basses under 100 Hz! Phase-inverted stereo delays thin out club and headphone sub weight.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Beyond one-shot envelope sweeps, PROTOZOA pairs a cyclical <strong>Low Frequency Oscillator (<code>P11 LFO</code>)</strong> with a classic analog-modeled <strong>Stereo Bucket-Brigade Device (BBD) Chorus (<code>P14 CHOR</code>)</strong> on the master voice sum.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">P11 · FILTER LFO (0.1 Hz – 16.0 Hz)</div>
                <p>
                  Continuously wobbles SSM2044 Cutoff above and below its knob setting. Slow rates (<code>0.2–0.6 Hz</code>) breathe organic tide motion across long string &amp; choir pads; medium rates (<code>1.2–3.5 Hz</code>) deliver dub reggae and bass wobbles; fast rates (<code>8–16 Hz</code>) impart aggressive rhythmic shimmer.
                </p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-primary)]">P14 · STEREO BBD CHORUS (0% – 100%)</div>
                <p>
                  Vintage samplers recorded mono to conserve RAM. Turning up <code>P14 CHOR</code> feeds left and right channels into cross-modulated <strong>12 ms and 17 ms delay lines</strong> driven slightly out of phase—instantly transforming dry mono hits, choirs, and rave stabs into wide, shimmering 1980s stereo imagery.
                </p>
              </div>
            </div>
          </div>
        ),
      },
    ],
  },
];
