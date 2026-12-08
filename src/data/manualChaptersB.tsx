import React from 'react';
import { GROOVE_TEMPLATES } from '../openmpc/grooveTemplates';
import { PRESET_CATEGORY_META, QLINK_CONTROLS } from '../openmpc/presets';
import { ManualChapter } from './manualTypes';

export const MANUAL_CHAPTERS_B: ManualChapter[] = [
  {
    id: 'ch5',
    num: '05',
    title: 'Sound Design Workshop & Patch Recipes',
    subtitle: 'Dial-by-Dial Synthesis Tutorials Across Bass, Choir, Kit & Ribbon FX',
    pages: [
      {
        id: 'ch5-p1',
        pageCode: '5.1',
        title: 'Bassline Workshop: 2044 Acid Saw & Chest-Thump 808 Sub',
        kicker: 'PATCH COOKBOOK · LOW-END',
        lcdPreview: {
          header: 'RECIPE 01 · ACID BASSLINE',
          line1: 'CUT:780Hz RES:68% ENV:+64%',
          line2: 'KTRK:65% REL:0.14s CHOR:0%',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Why Zero Chorus?',
          body: 'Turning P14 CHOR to 0% prevents phase cancellation below 100 Hz while P15 DRIVE thickens fundamental harmonics for small speakers.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Follow these exact dial steps on <strong>Pad 11 (2044 Bass C1)</strong> or any sawtooth/sub bass sample to construct two studio-ready low-end patches from scratch—understanding <em>why</em> every knob lands where it does.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-primary)]">RECIPE 1A · 2044 LIQUID ACID BASS</div>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Select <strong>Pad 11</strong> (<code>DROP-SAMPLE</code>, <code>12-bit</code>, <code>27.7 kHz</code>).</li>
                  <li>Set <code>P04 CUTOFF = 780 Hz</code> and <code>P05 RESO = 68%</code> so the resonant peak sits in the nasal acid midrange.</li>
                  <li>Dial <code>P06 ENV = +64%</code> and <code>P07 KTRK = 65%</code> so octaves stay crisp across the Piano Roll.</li>
                  <li>Set <code>P08 ATK = 2 ms</code>, <code>P09 DEC = 0.30 s</code>, <code>P10 REL = 0.14 s</code>, <code>P15 DRIVE = 44%</code>, and <code>P14 CHOR = 0%</code>.</li>
                </ol>
              </div>

              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">RECIPE 1B · 808 CHEST-THUMP SUB</div>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Set <code>P04 CUTOFF = 380 Hz</code> to roll off top buzz while leaving sub weight intact.</li>
                  <li>Dial <code>P05 RESO = 48%</code> right near the bass fundamental to boost low-end weight.</li>
                  <li>Set <code>P06 ENV = +34%</code> for a slight attack punch on each kick/bass downbeat.</li>
                  <li>Push <code>P15 DRIVE = 56%</code> and lock <code>P14 CHOR = 0%</code> with <code>P10 REL = 0.42 s</code> for sustained 808 glides.</li>
                </ol>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'ch5-p2',
        pageCode: '5.2',
        title: 'Choir & Pad Workshop: Cathedral Air Choir & Analog Horizon',
        kicker: 'PATCH COOKBOOK · POLYPHONIC PADS',
        lcdPreview: {
          header: 'RECIPE 02 · CATHEDRAL CHOIR',
          line1: 'MODE: 4-PT CUBIC  CLOCK: 28.0k',
          line2: 'ATK:0.22s REL:1.10s CHOR:72%',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Loop Sustain Trick for Choirs',
          body: 'Before dialing envelopes on a custom .WAV choir, enable LOOP = FWD on Pad 16 and set Loop Start/End inside the sustained vowel body so held chords never run dry.',
        },
        render: (onNavigate) => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Pads and choral ensembles showcase PROTOZOA&rsquo;s 8-voice stereo polyphony and BBD Chorus stage. Use a loaded <strong>SF2/SFZ Choir</strong> on Pad 16 (or factory Air Choir) and shape it using these settings:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-primary)]">RECIPE 2A · CATHEDRAL AIR CHOIR</div>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Switch Interpolation to <strong><code>4-PT CUBIC</code></strong> so transposed chord inversions stay silky without metallic stair-stepping.</li>
                  <li>Set <code>P12 CLOCK = 27.7 kHz</code>, <code>P13 BITS = 12 bit</code>, <code>P15 DRIVE = 14%</code>.</li>
                  <li>Set <code>P04 CUTOFF = 4,200 Hz</code>, <code>P05 RESO = 26%</code>, <code>P08 ATK = 0.22 s</code>, <code>P10 REL = 1.10 s</code>.</li>
                  <li>Turn <code>P14 CHOR = 72%</code> for enveloping stereo depth.</li>
                </ol>
              </div>

              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-2">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">RECIPE 2B · SLOW HORIZON STRING SWELL</div>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Lower <code>P04 CUTOFF = 1,900 Hz</code> and boost <code>P05 RESO = 50%</code>.</li>
                  <li>Set <code>P06 ENV = +46%</code> and <code>P11 LFO = 0.4 Hz</code> for slow animated filter drift.</li>
                  <li>Raise <code>P08 ATK = 0.38 s</code> and <code>P10 REL = 1.40 s</code> (observing the Series VCA Rule!).</li>
                  <li>Dial <code>P14 CHOR = 78%</code> and play two-handed chords via WebMIDI or Piano Roll.</li>
                </ol>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onNavigate('sample-lab')}
                className="px-3.5 py-2 rounded-lg bg-[var(--theme-lcd-card)] text-[var(--theme-secondary)] border border-[var(--theme-secondary)]/40 text-xs font-bold whitespace-nowrap"
              >
                Load Choir SFZ / SF2 in Sample Lab
              </button>
            </div>
          </div>
        ),
      },
      {
        id: 'ch5-p3',
        pageCode: '5.3',
        title: 'Drums, Dub Stabs & West Coast Lead Workshop',
        kicker: 'PATCH COOKBOOK · RHYTHM & HOOKS',
        lcdPreview: {
          header: 'RECIPE 03 · DUSTY 12B KIT',
          line1: 'CHOKE: P03/P04 = GRP 1',
          line2: 'CLK:18k BITS:10b DRV:56%',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Realistic Closed/Open Hat Cutoffs',
          body: 'Assign Choke Group 1 to both Pad 3 (Closed Hat) and Pad 4 (Open Hat) in Sample Lab so striking a closed hat immediately chokes the ringing open hat tail.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Three signature production presets spanning gritty 90s drum breaks, delayed dub chord stabs, and West Coast synth whistle leads:
            </p>

            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-primary)]">RECIPE 3A · DUSTY 12-BIT BOOM-BAP DRUM BUS</div>
                <p>Engage <strong><code>DROP-SAMPLE</code></strong>, set <code>P12 CLOCK = 18.0 kHz</code>, <code>P13 BITS = 10 bit</code>, <code>P15 DRIVE = 56%</code>, <code>P04 CUTOFF = 4,600 Hz</code>, <code>P08 ATK = 1 ms</code>, <code>P14 CHOR = 5%</code>. Snares snap cleanly while hi-hats glue into the kit.</p>
              </div>

              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">RECIPE 3B · DETROIT DUB CHORD STAB (PAD 9 ORK STAB)</div>
                <p>Select Pad 9, dial <code>P04 CUTOFF = 1,950 Hz</code>, <code>P05 RESO = 62%</code>, <code>P06 ENV = +58%</code>, <code>P09 DEC = 0.38 s</code>, <code>P10 REL = 0.65 s</code>, <code>P14 CHOR = 62%</code>, <code>P15 DRIVE = 34%</code>. Trigger minor chords on off-beats.</p>
              </div>

              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-sky-400">RECIPE 3C · WEST COAST BRASS / WHISTLE HOOK (PAD 13 / 14)</div>
                <p>Switch to <code>4-PT CUBIC</code>, dial <code>P04 CUTOFF = 2,400 Hz</code>, <code>P05 RESO = 48%</code>, <code>P11 LFO = 5.2 Hz</code> (classic vibrato tremble), <code>P08 ATK = 28 ms</code>, <code>P14 CHOR = 32%</code>, and play two octaves above middle C.</p>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'ch5-p4',
        pageCode: '5.4',
        title: 'Live Performance Tricks: Ribbon Ratchet Riser & Wobble FX',
        kicker: 'TOUCH RIBBON & REAL-TIME TWEAKS',
        lcdPreview: {
          header: 'LIVE STUTTER RISER',
          line1: 'RIBBON: LATCH  STUT: 80%',
          line2: 'SWEEP 1/4 -> 1/64 ON DROP',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Transition Without Extra Plugins',
          body: 'You do not need external riser FX samples: Latch the Touch Ribbon on any snare, cymbal, or chord pad and sweep left-to-right across the last 2 bars before a drop.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Turn static loops into live arrangements with these three real-time modulation routines while the Transport runs:
            </p>

            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-[var(--theme-lcd-card)] border border-[var(--theme-secondary)]/40 p-4 space-y-1.5 text-[var(--theme-text-primary)]">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">TRICK 1 · BPM-LOCKED RIBBON RATCHET BUILDUP</div>
                <p>1) Set Touch Ribbon to <strong><code>LATCH</code></strong>. 2) Set <code>P28 STUT = 80%</code> and <code>P05 RESO = 58%</code>. 3) Tap Pad 2 (Snare) or Pad 9 (Ork Stab). 4) Slowly drag across the Touch Ribbon from <code>1/4</code> &rarr; <code>1/8</code> &rarr; <code>1/16T</code> &rarr; <code>1/32</code> &rarr; <code>1/64</code>, then click <code>RPT OFF</code> on Bar 1 beat 1!</p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-primary)]">TRICK 2 · REVERSE TAPE GHOST STABS</div>
                <p>Select Pad 9 or Pad 16, toggle <strong><code>REV</code></strong> on the front panel, drop <code>P12 CLOCK = 16.0 kHz</code>, and dial <code>P14 CHOR = 55%</code>. Notes breathe backward into the mix before cutting off cleanly on step boundaries.</p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-purple-300">TRICK 3 · MANUAL CLOCK-CEILING SWEEP</div>
                <p>Instead of sweeping Filter Cutoff for a breakdown, pull <strong><code>P12 CLOCK</code></strong> smoothly from <code>44.1 kHz</code> down to <code>12.0 kHz</code> over 4 bars. The Nyquist ceiling descends like vintage sampler tape slowing down!</p>
              </div>
            </div>
          </div>
        ),
      },
    ],
  },

  {
    id: 'ch6',
    num: '06',
    title: 'SF2 SoundFont, SFZ & Sample Lab',
    subtitle: 'Trims, Loops, Choke Groups, RIFF .SF2 Unpacking & .SFZ Opcodes',
    pages: [
      {
        id: 'ch6-p1',
        pageCode: '6.1',
        title: 'Sample Lab: Waveform Trimming, Looping, Choke Groups & Slicing',
        kicker: 'PER-PAD AUDIO WORKSTATION',
        lcdPreview: {
          header: 'SAMPLE LAB · P01–P16',
          line1: 'START/END TRIM + LOOP FWD/PING',
          line2: '16-SLICE CHOPPER -> P01..P16',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Non-Destructive Pad Editing',
          body: 'Sample Start, Sample End, Loop Start, and Loop End never overwrite your source audio buffer—trim tight drum hits on Pad 1 while looping the same break elsewhere cleanly.',
        },
        render: (onNavigate) => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              <strong>Sample Lab</strong> serves as PROTOZOA&rsquo;s waveform editor, multi-zone library manager, and breakbeat slicer. Every parameter is adjusted using calibrated hardware dials—zero generic range sliders.
            </p>

            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-slate-300">
              <li>
                <strong>Non-Destructive Trim Dials (<code>P21–P22</code>):</strong> Dial <code>Sample Start</code> past silent lead-in air for tight MPC pocket, or pull <code>Sample End</code> back to gate noisy room tails.
              </li>
              <li>
                <strong>Loop Region &amp; Mode (<code>P16–P18</code>):</strong> Switch between <code>OFF</code>, <code>FWD</code> (classic forward loop), and <code>PING-PONG</code> (forward-then-backward seamless sustain) using visual Start/End overlays on the interactive canvas waveform.
              </li>
              <li>
                <strong>Choke Groups (<code>P26</code>, Groups 1–4):</strong> Assign any pads to a shared Choke Group so triggering one pad immediately cuts off all sounding voices in that group (classic closed/open hi-hat or chopped vocal phrase behavior).
              </li>
              <li>
                <strong>Instant 16-Slice Chopper:</strong> Load a drum loop or soul break, click <strong><code>Auto-Slice 16 Pads</code></strong>, and distribute 16 equal rhythmic slices straight onto Pads 1–16 ready for sequencing.
              </li>
              <li>
                <strong>Normalize All (0 dBFS) &amp; Master Volume:</strong> Click <strong><code>Normalize All</code></strong> in Sample Lab to scan all 16 pad buffers across their trimmed windows and auto-calibrate each pad&rsquo;s <code>P24 LEVEL</code> gain parameter to hit <strong>0 dBFS</strong> peak cleanly. Use the <strong><code>MASTER</code></strong> rotary knob in the top transport bar (up to <code>200%</code> / <code>+6 dB</code> through the built-in soft safety limiter) to dial overall sampler loudness.
              </li>
            </ul>

            <div>
              <button
                type="button"
                onClick={() => onNavigate('sample-lab')}
                className="px-3.5 py-2 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-xs font-bold whitespace-nowrap"
              >
                Open Sample Lab Now
              </button>
            </div>
          </div>
        ),
      },
      {
        id: 'ch6-p2',
        pageCode: '6.2',
        title: 'Native SoundFont 2 (.sf2) Binary RIFF Bank Unpacking',
        kicker: 'SOUNDFONT 2 ENGINE ARCHITECTURE',
        lcdPreview: {
          header: 'SF2 RIFF sfbk DECODER',
          line1: 'CHUNKS: smpl/sm24 + shdr + phdr',
          line2: 'AUTO-EXTRACTS PRESETS + LOOPS',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Playable SF2 Without Conversion',
          body: 'Drop any .sf2 SoundFont directly onto Swap Pad or Import Files in Sample Lab. PROTOZOA extracts every embedded 16/24-bit sample, keyzone split, root pitch, and sustain loop.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Unlike standard web audio players that reject <code>.sf2</code> files as unsupported binary containers, PROTOZOA includes a zero-dependency binary <strong>SoundFont 2 (RIFF <code>sfbk</code>)</strong> parser right inside the browser audio engine.
            </p>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090C11] text-[var(--theme-secondary)] font-mono">
                  <tr>
                    <th className="px-3 py-2.5">RIFF Chunk</th>
                    <th className="px-3 py-2.5">Data Extracted by PROTOZOA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-primary)]">smpl + sm24</td>
                    <td className="px-3 py-2.5">Decodes raw 16-bit signed PCM and optional 24-bit LSB extension bytes straight into Float32 audio buffers.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-secondary)]">shdr</td>
                    <td className="px-3 py-2.5">Reads exact sample boundaries, sample rate, original root MIDI key (<code>byOriginalKey</code>), pitch correction cents, and loop points.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-sky-400">phdr / pbag / pgen</td>
                    <td className="px-3 py-2.5">Reconstructs every named Preset bank inside the SoundFont (e.g., <em>Grand Piano</em>, <em>Warm Choir</em>, <em>Slap Bass</em>) cleanly into your Sample Lab list.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-purple-300">inst / ibag / igen</td>
                    <td className="px-3 py-2.5">Extracts multi-sample key ranges (<code>keyRange</code>), velocity splits (<code>velRange</code>), loop mode flags (<code>sampleModes</code>), coarse/fine tuning, and attenuators.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ),
      },
      {
        id: 'ch6-p3',
        pageCode: '6.3',
        title: 'Native .SFZ Multi-Zone Parser & Supported Opcodes',
        kicker: 'PLAIN-TEXT KEYZONE SPECIFICATION',
        lcdPreview: {
          header: 'SFZ MULTI-SAMPLE ENGINE',
          line1: '<control> <global> <group>',
          line2: '<region> lokey hikey pitch loop',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Case-Insensitive Path Resolution',
          body: 'Archive packs created on Windows often have mixed upper/lowercase folder paths. PROTOZOA normalizes slashes, strips ../ traversal safely, and matches filenames case-insensitively.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              <strong>SFZ</strong> is an open plaintext instrument format pairing a small <code>.sfz</code> mapping script with directories of <code>.wav</code>, <code>.flac</code>, <code>.aif</code>, or <code>.ogg</code> recordings. PROTOZOA parses SFZ headers hierarchically (<code>&lt;control&gt;</code> &rarr; <code>&lt;global&gt;</code> &rarr; <code>&lt;group&gt;</code> &rarr; <code>&lt;region&gt;</code>) and attaches multi-zone playback directly onto any Pad.
            </p>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090C11] text-[var(--theme-primary)] font-mono">
                  <tr>
                    <th className="px-3 py-2.5">SFZ Opcode / Header</th>
                    <th className="px-3 py-2.5">Behavior in PROTOZOA Voice Allocator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-secondary)]">&lt;control&gt; default_path=</td>
                    <td className="px-3 py-2.5">Prefixes every relative <code>sample=</code> path inside that SFZ script cleanly against imported folder/ZIP buffers.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-[var(--theme-primary)]">sample=</td>
                    <td className="px-3 py-2.5">Resolves exact decoded wave by relative subpath, basename fallback, or stem match.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-sky-400">key= / lokey= / hikey= / pitch_keycenter=</td>
                    <td className="px-3 py-2.5">Supports numeric MIDI notes (<code>0–127</code>) and note names (<code>C1</code>, <code>F#3</code>, <code>Bb4</code>) to map multi-sampled splits across the keyboard.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-purple-300">lovel= / hivel=</td>
                    <td className="px-3 py-2.5">Selects soft, medium, or forte velocity layers dynamically from pad clicks, Piano Roll velocities, or USB MIDI controllers.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-orange-300">loop_mode= / loop_start= / loop_end=</td>
                    <td className="px-3 py-2.5">Enables sample-accurate looping (<code>loop_continuous</code>, <code>loop_sustain</code>, <code>one_shot</code>) converted accurately into normalized loop ratios.</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-slate-200">tune= / transpose= / offset= / pan=</td>
                    <td className="px-3 py-2.5">Applies per-zone micro-cents, semitone shifts, sample start offset, and stereo panning inside every active voice.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ),
      },
      {
        id: 'ch6-p4',
        pageCode: '6.4',
        title: 'Batch Importing Folders, .ZIP Archives & Archive.org Scour',
        kicker: 'COLLECTING SAMPLES IN SECONDS',
        lcdPreview: {
          header: 'BATCH IMPORT PIPELINE',
          line1: 'FOLDER / ZIP -> DECODE WAV+SFZ',
          line2: 'ARCHIVE SCOUR -> 1-CLICK PAD LOAD',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Archive Scour Tip',
          body: 'Leave "Audio Streams Only" enabled in Archive Scour to preview crisp WAV/MP3/FLAC recordings directly from Internet Archive before loading onto any Pad.',
        },
        render: (onNavigate) => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Whether you are unpacking a classic E-mu sampler <code>.iso</code> disc (e.g., <em>E-II Factory Library</em>, <em>Vol. 9 Psychic Horns</em>, <em>Vol. 14 ESI GM</em>), importing a <code>.zip</code> sample pack, connecting Google Drive, or crate-digging live recordings on Archive.org, PROTOZOA gives you four fast routes—plus 16-bit <code>.wav</code> export for standalone MPC hardware:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-primary)]">1. LOAD .ISO / FOLDER / GOOGLE DRIVE</div>
                <p>Select local <code>.iso</code> discs, <code>.sf2</code> SoundFonts, unzipped <code>.sfz</code> folders, or sign in to <strong>Google Drive</strong> inside Sample Lab to unpack your uploaded discs and banks straight into playable keyzones and pads.</p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">2. IMPORT .ZIP PACK &amp; ARCHIVE SCOUR</div>
                <p>Import compressed <code>.zip</code> packs directly in memory, or use <strong>Archive Scour</strong> to audition classic sampler streams from Archive.org and chop across Pads 1–16 in one click.</p>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--theme-lcd-card)] border border-[var(--theme-secondary)]/40 p-4 space-y-1.5 text-xs text-[var(--theme-text-primary)]">
              <div className="font-mono font-bold text-[var(--theme-secondary)]">EXPORTING UNPACKED .ISO / .SF2 SAMPLES AS MPC WAVS (.ZIP)</div>
              <p>
                After unpacking an <code>.iso</code> disc or SoundFont in <strong>Sample Lab</strong>, click <strong><code>Export WAVs (.ZIP)</code></strong> to encode every filtered sample and keyzone into standard 16-bit PCM <code>.wav</code> files (or click <strong><code>Save P1 WAV</code></strong> for the trimmed active pad). Extract that ZIP directly onto your MPC SD card or SSD under <code>/MPC Documents/Samples/Protozoa/</code>.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('sample-lab')}
                className="px-3.5 py-2 rounded-lg bg-[var(--theme-secondary)] text-[var(--theme-on-secondary)] text-xs font-bold whitespace-nowrap"
              >
                Import Folder / ZIP in Sample Lab
              </button>
              <button
                type="button"
                onClick={() => onNavigate('archive')}
                className="px-3.5 py-2 rounded-lg bg-[#1A202C] text-slate-100 border border-white/15 text-xs font-bold whitespace-nowrap"
              >
                Open Archive Scour
              </button>
            </div>
          </div>
        ),
      },
    ],
  },

  {
    id: 'ch7',
    num: '07',
    title: 'Sound Navigator & P00–P28 Spec',
    subtitle: '3-Letter Prefix Taxonomy, Full Parameter Reference & Polyphony',
    pages: [
      {
        id: 'ch7-p1',
        pageCode: '7.1',
        title: 'Sound Navigator: 3-Letter Category Prefixes & 48 Programs',
        kicker: 'HARDWARE BANK TAXONOMY',
        lcdPreview: {
          header: 'BROWSE · SOUND NAVIGATOR',
          line1: 'FILTER BY PREFIX (kit: bas: pad:)',
          line2: '48 CALIBRATED SYNTH PROGRAMS',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Fast Mixing by Prefix',
          body: 'Use the Sound Navigator category strip to jump straight from drum kits (kit:) to punchy 2044 basses (bas:) or wide choral textures (pad: / vox:) without scrolling endless lists.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Clicking <strong><code>BROWSE</code></strong> inside the LCD panel opens the <strong>Sound Navigator Modal</strong>, organizing 48 clean-room synthesis programs using classic hardware 3-letter studio prefixes. Remember: loading a Program updates synthesis sculpting (`P00–P15`, `DRIVE`, `CHOR`) while keeping your custom loaded Pad audio buffers safe!
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              {PRESET_CATEGORY_META.filter((c) => c.id !== 'all').map((cat) => (
                <div key={cat.id} className="rounded-lg bg-[#0D1017] border border-white/10 p-3 space-y-1">
                  <div className="font-mono font-bold text-[var(--theme-primary)]">{cat.label}</div>
                  <div className="text-[11px] text-slate-400">{cat.desc}</div>
                </div>
              ))}
            </div>
          </div>
        ),
      },
      {
        id: 'ch7-p2',
        pageCode: '7.2',
        title: 'Complete Q-Link Rotary Parameter Reference (P00–P15)',
        kicker: 'EXACT RANGES & RESPONSE CURVES',
        lcdPreview: {
          header: 'Q-LINKS.JSON SPECIFICATION',
          line1: '16 CONTINUOUS AUTOMATABLE PARAMS',
          line2: 'BANKS 1–4 x 4 ENCODERS = P00..P15',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Exponential Musical Scaling',
          body: 'Cutoff Hz (P04) and Amp Attack (P08) use logarithmic/exponential taper curves so turning the knob in the lowest 30% feels natural and smooth—never jumpy.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Every continuous rotary parameter mapped into both the WebAudio DSP engine and exported <code>Q-Links.json</code> / VST3 automation lanes:
            </p>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090C11] text-[var(--theme-secondary)] font-mono">
                  <tr>
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2">Bank</th>
                    <th className="px-3 py-2">Parameter</th>
                    <th className="px-3 py-2">Range &amp; Unit</th>
                    <th className="px-3 py-2">Curve</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 tabular-nums">
                  {QLINK_CONTROLS.map((ctrl, idx) => (
                    <tr key={ctrl.id}>
                      <td className="px-3 py-2 font-mono text-[var(--theme-primary)]">P{String(idx).padStart(2, '0')}</td>
                      <td className="px-3 py-2 font-mono text-slate-400">Bank {ctrl.bank + 1} · Q{ctrl.index + 1}</td>
                      <td className="px-3 py-2 font-semibold text-slate-100">{ctrl.label}</td>
                      <td className="px-3 py-2 font-mono">
                        {ctrl.min} .. {ctrl.max} {ctrl.unit}
                      </td>
                      <td className="px-3 py-2 font-mono text-[var(--theme-secondary)]">{ctrl.curve === 'exp' ? 'Exponential' : 'Linear'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      },
      {
        id: 'ch7-p3',
        pageCode: '7.3',
        title: 'Complete Touchscreen & Touch Ribbon Reference (P16–P28)',
        kicker: 'PER-PAD & PERFORMANCE PARAMETERS',
        lcdPreview: {
          header: 'TUI.JSON + RIBBON FX SPEC',
          line1: 'P16–P26: PAD TRIM/LOOP/CHOKE',
          line2: 'P27–P28: RIBBON RATE + STUTTER',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Clean Automation IDs',
          body: 'Fixed IDs P00–P28 remain identical across browser sessions, Open MPC C++ VST2 builds, and Desktop JUCE VST3 plugins so saved projects always recall accurately.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Parameters <strong><code>P16</code> through <code>P28</code></strong> control sample loop regions, playback direction, interpolation mode, pad choke exclusion, and Touch Ribbon beat-synced stutter dynamics:
            </p>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090C11] text-[var(--theme-primary)] font-mono">
                  <tr>
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Values / Range</th>
                    <th className="px-3 py-2">Surface</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 tabular-nums">
                  <tr>
                    <td className="px-3 py-2 font-mono text-[var(--theme-secondary)]">P16</td>
                    <td className="px-3 py-2">Loop Start</td>
                    <td className="px-3 py-2 font-mono">0.00 .. 0.95</td>
                    <td className="px-3 py-2">Sample Lab / TUI</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-mono text-[var(--theme-secondary)]">P17</td>
                    <td className="px-3 py-2">Loop End</td>
                    <td className="px-3 py-2 font-mono">0.05 .. 1.00</td>
                    <td className="px-3 py-2">Sample Lab / TUI</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-mono text-[var(--theme-secondary)]">P18</td>
                    <td className="px-3 py-2">Loop Mode</td>
                    <td className="px-3 py-2 font-mono">OFF / FWD / PING-PONG</td>
                    <td className="px-3 py-2">Front Panel / TUI</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-mono text-[var(--theme-secondary)]">P19</td>
                    <td className="px-3 py-2">Sample Reverse</td>
                    <td className="px-3 py-2 font-mono">OFF / REV</td>
                    <td className="px-3 py-2">Front Panel / TUI</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-mono text-[var(--theme-secondary)]">P20</td>
                    <td className="px-3 py-2">Resample Topology</td>
                    <td className="px-3 py-2 font-mono">DROP-SAMPLE / 4-PT CUBIC</td>
                    <td className="px-3 py-2">Front Panel / TUI</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-mono text-[var(--theme-secondary)]">P21–P22</td>
                    <td className="px-3 py-2">Pad Trim Start / End</td>
                    <td className="px-3 py-2 font-mono">0% .. 100% per Pad</td>
                    <td className="px-3 py-2">Sample Lab / TUI</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-mono text-[var(--theme-secondary)]">P23–P25</td>
                    <td className="px-3 py-2">Pad Gain / Pan / Tune</td>
                    <td className="px-3 py-2 font-mono">Per-pad mixer trims</td>
                    <td className="px-3 py-2">Sample Lab / TUI</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-mono text-[var(--theme-secondary)]">P26</td>
                    <td className="px-3 py-2">Pad Choke Group</td>
                    <td className="px-3 py-2 font-mono">OFF / Group 1–4</td>
                    <td className="px-3 py-2">Sample Lab / TUI</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-mono text-[var(--theme-primary)]">P27</td>
                    <td className="px-3 py-2">Ribbon Note-Repeat Rate</td>
                    <td className="px-3 py-2 font-mono">1/4, 1/8, 1/8T, 1/16, 1/16T, 1/32, 1/64</td>
                    <td className="px-3 py-2">Touch Ribbon</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-mono text-[var(--theme-primary)]">P28</td>
                    <td className="px-3 py-2">Stutter Filter/Gate Depth</td>
                    <td className="px-3 py-2 font-mono">0% .. 100%</td>
                    <td className="px-3 py-2">Ribbon Dial</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ),
      },
      {
        id: 'ch7-p4',
        pageCode: '7.4',
        title: '8-Voice Polyphonic Allocation, Voice Stealing & Choke Rules',
        kicker: 'REAL-TIME VOICE MANAGEMENT',
        lcdPreview: {
          header: 'VOICE ALLOCATOR STATUS',
          line1: 'MAX POLYPHONY: 8 STEREO VOICES',
          line2: 'STEAL: OLDEST + 5ms DE-CLICK',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Keeping 8 Voices Effortless',
          body: 'Shorten P10 RELEASE on busy 16th-note patterns so finished drums drop cleanly back into the pool without stealing sustaining choir chords.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              PROTOZOA faithfully models an 8-voice hardware voice pool so dense live sets stay responsive without exhausting embedded CPU budgets:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-slate-300">
              <li>
                <strong>Dynamic Voice Allocation:</strong> Up to 8 stereo Pad or multi-zone SFZ/SF2 voices ring simultaneously—letting drum beats play underneath sustained polyphonic chords on Pad 16.
              </li>
              <li>
                <strong>Choke Exclusion Groups:</strong> Before spawning a note on a Pad assigned to Group 1–4, any currently ringing voice sharing that same Choke Group smoothly ramps down over a fast clickless fade-out (<code>~4 ms</code>).
              </li>
              <li>
                <strong>Oldest-Voice Stealing:</strong> If a 9th note arrives while all 8 slots are occupied, the allocator politely fades and recycles the oldest active voice rather than dropping your new chord downbeat.
              </li>
            </ul>
          </div>
        ),
      },
    ],
  },

  {
    id: 'ch8',
    num: '08',
    title: '256-Step Sequencer & 128-Bar Song',
    subtitle: `Velocity Grid, ${GROOVE_TEMPLATES.length} Beat Templates, Piano Roll & Song Chains`,
    pages: [
      {
        id: 'ch8-p1',
        pageCode: '8.1',
        title: '16-Track Velocity Step Sequencer (Up to 16 Bars / 256 Steps)',
        kicker: 'POLYRHYTHMIC RHYTHM PROGRAMMING',
        lcdPreview: {
          header: 'STEP SEQUENCER · 16 TRACKS',
          line1: 'LEN: 8 BARS (128 STEPS)  SWING:59%',
          line2: 'ACCENTED STEPS · GHOST HITS · 24 BEATS',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Ghost Notes & Grid Accents',
          body: 'High-velocity accented hits (≥117), downbeats, and stab/melodic triggers glow in your skin’s grid accent color while softer ghost pickups step back subtly for instant visual clarity.',
        },
        render: (onNavigate) => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Inside the <strong>Sequencer</strong> workspace, switch seamlessly between the <strong>Drum Step Grid</strong> and the <strong>Polyphonic Piano Roll</strong>—sharing patterns <code>A</code>, <code>B</code>, <code>C</code>, and <code>D</code> up to 16 bars (<code>256 steps</code>) long.
            </p>

            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-slate-300">
              <li>
                <strong>Bar Page Switching (`Bar 1..16`):</strong> Inspect and edit 16th-note subdivisions one bar at a time without horizontal cramped scrolling, or resize pattern length dynamically between 1 and 16 bars.
              </li>
              <li>
                <strong>Accent Colors &amp; Ghost Velocity Shading:</strong> Beat markers, high-velocity accents, stab rows, and ghost hits render with multi-stop theme accent colors so groove dynamics read at a glance.
              </li>
              <li>
                <strong>Timing Correct Swing (<code>50%–75%</code>):</strong> Adjust Swing live in Master Transport—delaying even-numbered 16th steps identically across both drum steps and Piano Roll notes.
              </li>
            </ul>

            <div>
              <button
                type="button"
                onClick={() => onNavigate('instrument')}
                className="px-3.5 py-2 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-xs font-bold whitespace-nowrap"
              >
                Open 256-Step Sequencer
              </button>
            </div>
          </div>
        ),
      },
      {
        id: 'ch8-p2',
        pageCode: '8.2',
        title: `Complete Reference: All ${GROOVE_TEMPLATES.length} Built-In Beat & Groove Templates`,
        kicker: 'MULTI-GENRE PATTERN FACTORY',
        lcdPreview: {
          header: `TEMPLATE BANK (${GROOVE_TEMPLATES.length} BEATS)`,
          line1: 'LOADS DRUM PATTERNS + BASSLINE',
          line2: 'SYNCS BPM & MPC SWING OFFSET',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Full Multi-Bar Beats Ready to Flip',
          body: `Clicking any of the ${GROOVE_TEMPLATES.length} Templates loads synchronized multi-bar drum patterns, turnaround fills, stabs, and melodic basslines while calibrating Tempo and Timing Correct Swing automatically.`,
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Every template builds full multi-bar beats with ghost snares, accented kicks, brass/stab hooks, and melodic Piano Roll phrases. Pick any beat from the Sequencer&rsquo;s <strong>Templates</strong> menu to jump-start a track:
            </p>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090C11] text-[var(--theme-secondary)] font-mono">
                  <tr>
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Template Name</th>
                    <th className="px-3 py-2">Genre</th>
                    <th className="px-3 py-2">BPM</th>
                    <th className="px-3 py-2">Swing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 tabular-nums">
                  {GROOVE_TEMPLATES.map((tpl) => (
                    <tr key={tpl.idx}>
                      <td className="px-3 py-2 font-mono text-slate-400">{String(tpl.idx + 1).padStart(2, '0')}</td>
                      <td className="px-3 py-2 font-semibold text-slate-100">{tpl.name}</td>
                      <td className="px-3 py-2 font-mono text-[var(--theme-primary)]">{tpl.genreTag}</td>
                      <td className="px-3 py-2 font-mono">{tpl.bpm}</td>
                      <td className="px-3 py-2 font-mono text-[var(--theme-secondary)]">{tpl.swing}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      },
      {
        id: 'ch8-p3',
        pageCode: '8.3',
        title: 'Piano Roll Editor: Pencil, Eraser, Lasso & Octave Transpose',
        kicker: 'MELODIC BASS, CHORD & CHOIR COMPOSING',
        lcdPreview: {
          header: 'PIANO ROLL · EDIT TOOLS',
          line1: '[PENCIL] [ERASER] [LASSO MARQUEE]',
          line2: 'OCTAVE -12/+12  SEMI -1/+1  NUDGE',
        },
        marginCallout: {
          kind: 'tip',
          title: 'How to Transpose a Low Bassline',
          body: 'Select the Lasso tool and drag a box around notes (or leave zero notes selected to affect all notes), then click +12 Oct to raise the entire bassline up cleanly by one octave.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Built to compose sub-basses, chord stabs, and chromatic choir lines across any selected Pad (<code>Target Pad P01–P16</code>), the <strong>Piano Roll Editor</strong> places precision DAW tools right alongside your drum tracks:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-primary)]">PENCIL, ERASER &amp; DURATION DRAG</div>
                <p><strong>Pencil:</strong> Click any grid pitch cell to draw a note, drag horizontally right edge to stretch gate length (1–16 steps). <strong>Eraser:</strong> Click or swipe over notes to erase rapidly. Right-clicking notes always removes them cleanly.</p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">LASSO MARQUEE &amp; BATCH TRANSPOSE</div>
                <p><strong>Lasso:</strong> Click-and-drag a bright marquee box around any phrase cluster (Shift+Drag adds more notes). Use <strong><code>-12 / +12 Oct</code></strong>, <strong><code>-1 / +1 Semi</code></strong>, <strong><code>&larr; / &rarr; Step Nudge</code></strong>, <code>Duplicate</code>, or <code>Delete</code> on selected notes—or on the entire pattern when nothing is selected!</p>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'ch8-p4',
        pageCode: '8.4',
        title: 'Patterns A–D, 128-Bar Song Arranger & Project JSON Backup',
        kicker: 'FULL ARRANGEMENT WORKFLOW',
        lcdPreview: {
          header: 'SONG ARRANGER · 128 BARS',
          line1: 'INTRO(A) -> DROP(B) -> BREAK(C)',
          line2: 'SAVE / IMPORT .PROTOZOA.JSON',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Archive Your Sessions Safely',
          body: 'Click Save Project JSON in the Song Arranger or Master header to export patterns, song sections, tempo, swing, and Q-Link synthesis dials into one portable file.',
        },
        render: (onNavigate) => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Once you craft rhythmic variations across Patterns <strong><code>A</code></strong>, <strong><code>B</code></strong>, <strong><code>C</code></strong>, and <strong><code>D</code></strong>, open the <strong>Song Arranger</strong> to chain them into complete tracks up to <strong>128 bars long</strong>.
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-slate-300">
              <li>
                <strong>Section Queue (`Add Section` / `Repeat ×N`):</strong> Queue sequences such as <code>Pat A ×4 (Intro)</code> &rarr; <code>Pat B ×8 (Verse)</code> &rarr; <code>Pat C ×4 (Breakdown)</code> &rarr; <code>Pat B ×8 (Drop)</code>.
              </li>
              <li>
                <strong><code>PAT</code> vs. <code>SONG</code> Switch:</strong> Toggle between looping your single live pattern (<code>PAT</code>) during beat-making and playing straight down your entire arranged timeline (<code>SONG</code>).
              </li>
            </ul>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('instrument')}
                className="px-3.5 py-2 rounded-lg bg-[var(--theme-lcd-card)] text-[var(--theme-secondary)] border border-[var(--theme-secondary)]/40 text-xs font-bold whitespace-nowrap"
              >
                Open 128-Bar Song Arranger
              </button>
            </div>
          </div>
        ),
      },
    ],
  },

  {
    id: 'ch9',
    num: '09',
    title: 'Open MPC ARMv7 & VST3 Builds',
    subtitle: 'NEON Float32 DSP Budget, MPC Standalone Bundle & JUCE 8 VST3',
    pages: [
      {
        id: 'ch9-p1',
        pageCode: '9.1',
        title: 'Embedded ARMv7 NEON DSP & Zero-Allocation Real-Time Audio',
        kicker: 'REAL-TIME C++ PERFORMANCE SPEC',
        lcdPreview: {
          header: 'CPU REAL-TIME BUDGET',
          line1: '128 SAMPLES @ 44.1kHz = 2.90 ms',
          line2: 'FASTTAN() + ZERO HEAP ALLOC',
        },
        marginCallout: {
          kind: 'rule',
          title: 'Strict Callback Safety',
          body: 'Zero malloc/new, mutex locks, or system I/O calls are permitted inside processReplacing() or processBlock(). All 8 voice slots and delay buffers pre-allocate during init.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Running polyphonic analog filter models smoothly on embedded <strong>Quad-Core ARMv7 Cortex-A17</strong> MPC hardware requires tight deterministic math. Every 128-sample buffer at 44.1 kHz leaves an absolute hard ceiling of <strong>2.902 milliseconds</strong> before audible crackles occur.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-primary)]">FAST-MATH TRIGONOMETRIC APPROXIMATION</div>
                <p>Instead of slow scalar <code>std::tanf()</code> calls inside every cutoff modulation tick, our ZDF integrator uses a polynomial <code>fastTan()</code> rational curve accurate to within 0.02% across 20 Hz–18 kHz.</p>
              </div>
              <div className="rounded-xl bg-[#0D1017] border border-white/10 p-4 space-y-1.5">
                <div className="font-mono font-bold text-[var(--theme-secondary)]">FIXED PLUGIN UID `PR84`</div>
                <p>Both the Open MPC VST2 shared object (<code>protozoa_mpc.so</code>) and Desktop JUCE VST3 build lock permanent manufacturer ID <code>Lumn</code> and plugin UID <code>PR84</code> so DAW and MPC sessions stay 100% recall-compatible.</p>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'ch9-p2',
        pageCode: '9.2',
        title: 'Open MPC Standalone Deployment (`build_port.sh`, `vst.json`, `TUI.json`)',
        kicker: 'AKAI MPC STANDALONE LINUX BUNDLE',
        lcdPreview: {
          header: 'OPEN MPC BUNDLE MANIFEST',
          line1: 'protozoa_mpc.so + vst.json',
          line2: 'Q-Links.json + TUI.json + port.sh',
        },
        marginCallout: {
          kind: 'tip',
          title: 'ARMv7 Cross-Compile Toolchain',
          body: 'Use Docker or arm-linux-gnueabihf-g++ with -mfpu=neon-vfpv4 -O3 -ffast-math -mfloat-abi=hard for optimal vector performance on standalone MPC units.',
        },
        render: (onNavigate) => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Open the <strong>Export</strong> view to preview or download the complete hardware porting bundle containing C++ source, metadata descriptors, and build scripts:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-300">
              <li>
                <strong><code>Q-Links.json</code>:</strong> Maps physical encoders <code>QL1–QL4</code> across Banks 1–4 directly to parameters <code>P00–P15</code>.
              </li>
              <li>
                <strong><code>TUI.json</code>:</strong> Defines the 7&quot; MPC Touchscreen control pages (Sample Trim, Loop Modes, Choke Groups, Touch Ribbon Stutter FX).
              </li>
              <li>
                <strong><code>vst.json</code> &amp; <code>build_port.sh</code>:</strong> Registers UID <code>PR84</code> cleanly with MPC Host and compiles <code>protozoa_mpc.so</code> ready to transfer onto internal SSD / SD card.
              </li>
              <li>
                <strong>Preparing <code>.iso</code> / E-II Libraries for Hardware:</strong> Because <code>protozoa_mpc.so</code> reads standard audio files from <code>/MPC Documents/Samples/Protozoa</code> rather than raw <code>.iso</code> disc images, unpack your <code>.iso</code> or <code>.sf2</code> in <strong>Sample Lab</strong> and click <strong><code>Export WAVs (.ZIP)</code></strong> to generate MPC-ready 16-bit <code>.wav</code> folders first.
              </li>
            </ul>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('export')}
                className="px-3.5 py-2 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-xs font-bold whitespace-nowrap"
              >
                Open Export &amp; Source Bundle
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sample-lab')}
                className="px-3.5 py-2 rounded-lg bg-[var(--theme-lcd-card)] text-[var(--theme-secondary)] border border-[var(--theme-secondary)]/40 text-xs font-bold whitespace-nowrap"
              >
                Unpack &amp; Export WAVs in Sample Lab
              </button>
            </div>
          </div>
        ),
      },
      {
        id: 'ch9-p3',
        pageCode: '9.3',
        title: 'Desktop VST3, AU & Standalone Compilation via JUCE 8 & CMake',
        kicker: 'MACOS / WINDOWS / LINUX DAW TARGETS',
        lcdPreview: {
          header: 'CMAKE VST3 BUILD TARGETS',
          line1: 'TARGETS: VST3  AU  Standalone',
          line2: 'PASSES PLUGINVAL STRICT LEVEL 10',
        },
        marginCallout: {
          kind: 'tip',
          title: 'Universal Binary on macOS',
          body: 'Pass -DCMAKE_OSX_ARCHITECTURES="arm64;x86_64" during CMake configuration to emit a fat Universal macOS .vst3 and .component bundle for Apple Silicon and Intel DAWs.',
        },
        render: () => (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Alongside the ARMv7 MPC target, your downloaded export pack includes a complete <strong>JUCE 8 <code>CMakeLists.txt</code></strong> and C++ AudioProcessor wrapper wrapping the exact same <code>ProtozoaDSP</code> header for Ableton Live, Logic Pro, FL Studio, Reaper, and Studio One:
            </p>
            <pre className="rounded-xl bg-[var(--theme-lcd-card)] border border-[var(--theme-secondary)]/40 p-4 text-xs font-mono text-[var(--theme-text-primary)] overflow-x-auto leading-relaxed">
{`# 1. Unzip downloaded PROTOZOA export bundle and enter directory
cd protozoa-export-bundle

# 2. Fetch JUCE 8 automatically or point -DJUCE_DIR=...
cmake -B build -DCMAKE_BUILD_TYPE=Release

# 3. Compile Desktop VST3, AudioUnit (macOS), and Standalone App
cmake --build build --config Release --parallel`}
            </pre>
            <p className="text-xs text-slate-400">
              Compiled binaries output under <code>build/Protozoa_artefacts/Release/VST3/PROTOZOA.vst3</code> ready to copy into your system VST3 plugin folder.
            </p>
          </div>
        ),
      },
    ],
  },
];
