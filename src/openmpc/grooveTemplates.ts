import { PianoRollNote, SequencerPattern } from '../types/proteus';

export const MAX_SEQ_STEPS = 256;

export interface GrooveTemplateMeta {
  idx: number;
  name: string;
  genreTag: string;
  bpm: number;
  swing: number;
}

export const GROOVE_TEMPLATES: GrooveTemplateMeta[] = [
  { idx: 0, name: '90s Boom-Bap', genreTag: 'Hip-Hop', bpm: 92, swing: 59 },
  { idx: 1, name: 'Electro 84', genreTag: 'Electro', bpm: 118, swing: 54 },
  { idx: 2, name: 'Chicago House 4/4', genreTag: 'House', bpm: 122, swing: 53 },
  { idx: 3, name: 'Detroit Techno', genreTag: 'Techno', bpm: 130, swing: 50 },
  { idx: 4, name: 'UK Garage 2-Step', genreTag: 'UKG', bpm: 134, swing: 60 },
  { idx: 5, name: 'Half-Time Trap', genreTag: 'Trap', bpm: 140, swing: 50 },
  { idx: 6, name: 'Acid House 303', genreTag: 'Acid', bpm: 125, swing: 52 },
  { idx: 7, name: 'Jungle / Breakbeat', genreTag: 'DnB', bpm: 168, swing: 52 },
  { idx: 8, name: 'Synthwave 1986', genreTag: 'Synth', bpm: 108, swing: 50 },
  { idx: 9, name: 'Neo-Soul / Dilla Swing', genreTag: 'Soul', bpm: 86, swing: 64 },
  { idx: 10, name: 'Bristol Trip-Hop 95', genreTag: 'Downtempo', bpm: 78, swing: 56 },
  { idx: 11, name: '80s Boogie / Funk', genreTag: 'Funk', bpm: 114, swing: 56 },
  { idx: 12, name: 'Dub Reggae One-Drop', genreTag: 'Dub', bpm: 74, swing: 54 },
  { idx: 13, name: 'Miami Bass / 808', genreTag: 'Bass', bpm: 128, swing: 52 },
  { idx: 14, name: 'Golden Era Jazz-Rap', genreTag: 'Jazz-Hop', bpm: 94, swing: 60 },
  { idx: 15, name: 'Atlanta 808 Bounce', genreTag: 'Trap', bpm: 144, swing: 52 },
  { idx: 16, name: 'New Jack Swing 91', genreTag: 'New Jack', bpm: 106, swing: 61 },
  { idx: 17, name: 'West Coast G-Funk 93', genreTag: 'G-Funk', bpm: 96, swing: 55 },
  { idx: 18, name: 'UK Drill Sliding 808', genreTag: 'Drill', bpm: 142, swing: 50 },
  { idx: 19, name: 'Memphis Phonk Drift', genreTag: 'Phonk', bpm: 132, swing: 53 },
  { idx: 20, name: 'Berlin Dub Techno', genreTag: 'Dub Tech', bpm: 120, swing: 52 },
  { idx: 21, name: 'Afrobeats Log-Drum', genreTag: 'Afro', bpm: 112, swing: 57 },
  { idx: 22, name: 'French Touch Disco', genreTag: 'Disco', bpm: 123, swing: 54 },
  { idx: 23, name: 'Timbo Syncopated Stutter', genreTag: 'Club', bpm: 102, swing: 58 },
];

export function createEmptySteps(): boolean[][] {
  return Array.from({ length: 16 }, () => Array.from({ length: MAX_SEQ_STEPS }, () => false));
}

export function createEmptyVelocities(): number[][] {
  return Array.from({ length: 16 }, () => Array.from({ length: MAX_SEQ_STEPS }, () => 110));
}

type RiffTuple = [number, number, number] | [number, number, number, number]; // [stepInBar, midiNote, durationSteps, velocity?]

function buildNotesFromBars(
  barCount: number,
  barARiff: RiffTuple[],
  barBRiff: RiffTuple[],
  targetPadId = 10,
  defaultVelocity = 112
): PianoRollNote[] {
  const notes: PianoRollNote[] = [];
  for (let b = 0; b < barCount; b++) {
    const riff = b % 2 === 0 ? barARiff : barBRiff;
    for (const tuple of riff) {
      const [s, midiNote, durationSteps, customVel] = tuple;
      const velocity = customVel ?? (s === 0 ? 122 : defaultVelocity);
      notes.push({
        id: `n-${b}-${s}-${midiNote}`,
        step: b * 16 + s,
        midiNote,
        durationSteps,
        velocity,
        targetPadId,
      });
    }
  }
  return notes;
}

export function createBassStarterNotes(barCount: number, targetPadId = 10): PianoRollNote[] {
  return buildNotesFromBars(
    barCount,
    [
      [0, 36, 3, 124],
      [3, 36, 2, 108],
      [6, 39, 2, 114],
      [8, 43, 2, 120],
      [10, 41, 2, 106],
      [14, 39, 2, 112],
    ],
    [
      [0, 36, 3, 124],
      [4, 34, 2, 110],
      [6, 36, 2, 108],
      [8, 43, 2, 122],
      [11, 46, 2, 118],
      [14, 43, 2, 110],
    ],
    targetPadId
  );
}

export function buildFactoryPattern(id: string, grooveIdx: number, barCount = 8): SequencerPattern {
  const steps = createEmptySteps();
  const velocities = createEmptyVelocities();
  const clampedBars = Math.max(1, Math.min(16, barCount));
  const meta = GROOVE_TEMPLATES[grooveIdx] ?? GROOVE_TEMPLATES[0];

  const mark = (pad: number, barOffset: number, positions: number[], vel = 112) => {
    for (const s of positions) {
      steps[pad][barOffset + s] = true;
      velocities[pad][barOffset + s] = vel;
    }
  };

  if (grooveIdx === 0) {
    // 90s Boom-Bap
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 7, 10], 122);
      mark(0, o, [3], 106);
      mark(1, o, [4, 12], 120);
      mark(1, o, [15], 78); // ghost pickup snare
      mark(2, o, [0, 4, 8, 12], 102);
      mark(2, o, [2, 6, 10, 14], 82);
      mark(bar % 2 === 0 ? 8 : 9, o, [0, 6], 108);
      if (bar % 2 === 1) {
        mark(3, o, [14], 104);
        steps[2][o + 14] = false;
      }
      if ((bar + 1) % 4 === 0) {
        mark(1, o, [14, 15], 118);
        mark(0, o, [13], 112);
        mark(6, o, [11], 104);
      }
    }
    return {
      id,
      name: id === 'A' ? '90s Boom-Bap Main' : `Boom-Bap Var ${id}`,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: createBassStarterNotes(clampedBars, 10),
    };
  }

  if (grooveIdx === 1) {
    // Electro 84
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 6, 8], 122);
      mark(0, o, [3, 11], 112);
      mark(1, o, [4, 12], 118);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 98);
      mark(2, o, [1, 9], 74);
      mark(4, o, [4, 12, 15], 108);
      mark(14, o, [0, 8], 104);
      if (bar % 4 < 3) {
        mark(12, o, [2, 10], 106);
      } else {
        mark(12, o, [2, 6, 10, 14], 118);
        mark(1, o, [14, 15], 112);
      }
    }
    return {
      id,
      name: id === 'B' ? 'Electro 84 Hook' : `Electro Var ${id}`,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 2, 124],
          [3, 48, 2, 118],
          [6, 36, 2, 108],
          [8, 43, 2, 120],
          [11, 46, 2, 112],
          [14, 39, 2, 108],
        ],
        [
          [0, 36, 2, 124],
          [3, 48, 2, 118],
          [6, 41, 2, 110],
          [10, 43, 2, 120],
          [12, 46, 2, 114],
          [14, 48, 2, 122],
        ]
      ),
    };
  }

  if (grooveIdx === 2) {
    // Chicago House 4/4
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 4, 8, 12], 122);
      mark(4, o, [4, 12], 118);
      mark(3, o, [2, 6, 10, 14], 108);
      mark(2, o, [0, 3, 7, 11], 84);
      mark(5, o, [7, 15], 96);
      if (bar % 2 === 1) mark(8, o, [10], 112);
      if ((bar + 1) % 4 === 0) mark(9, o, [14], 114);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 2, 124],
          [3, 36, 2, 106],
          [6, 39, 2, 118],
          [10, 43, 2, 114],
          [14, 41, 2, 108],
        ],
        [
          [0, 36, 2, 124],
          [3, 39, 2, 112],
          [6, 43, 2, 120],
          [10, 46, 2, 114],
          [12, 43, 2, 106],
          [14, 41, 2, 110],
        ]
      ),
    };
  }

  if (grooveIdx === 3) {
    // Detroit Techno
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 4, 8, 12], 124);
      mark(2, o, [0, 4, 8, 12], 82);
      mark(2, o, [2, 6, 10, 14], 102);
      mark(2, o, [1, 3, 5, 7, 9, 11, 13, 15], 74);
      mark(5, o, [4, 12], 114);
      mark(14, o, [2, 6, 10, 14], 104);
      if ((bar + 1) % 4 === 0) {
        mark(1, o, [14, 15], 118);
        mark(13, o, [0, 6], 112);
      }
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 2, 124],
          [4, 36, 2, 110],
          [8, 36, 2, 118],
          [12, 39, 2, 114],
          [14, 43, 2, 120],
        ],
        [
          [0, 36, 2, 124],
          [4, 36, 2, 110],
          [8, 41, 2, 120],
          [12, 43, 2, 114],
          [14, 46, 2, 122],
        ]
      ),
    };
  }

  if (grooveIdx === 4) {
    // UK Garage 2-Step
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 6, 10], 122);
      if (bar % 2 === 1) mark(0, o, [15], 104);
      mark(1, o, [4, 12], 118);
      mark(2, o, [2, 8, 10, 14], 104);
      mark(2, o, [5, 13], 80);
      mark(5, o, [3, 11, 15], 108);
      mark(3, o, [14], 100);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 3, 124],
          [6, 39, 2, 116],
          [10, 43, 2, 120],
          [14, 41, 2, 108],
        ],
        [
          [0, 36, 3, 124],
          [6, 41, 2, 118],
          [10, 46, 2, 120],
          [14, 43, 2, 110],
        ]
      ),
    };
  }

  if (grooveIdx === 5) {
    // Half-Time Trap
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 7, 10], 124);
      mark(1, o, [8], 120);
      mark(4, o, [8], 118);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 98);
      mark(2, o, [7, 13, 15], 78);
      if (bar % 2 === 1) {
        mark(2, o, [5, 11], 82);
        mark(0, o, [14], 114);
      }
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 6, 124],
          [7, 36, 3, 112],
          [10, 37, 4, 120],
        ],
        [
          [0, 36, 6, 124],
          [7, 43, 3, 120],
          [10, 41, 4, 114],
        ]
      ),
    };
  }

  if (grooveIdx === 6) {
    // Acid House 303
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 4, 8, 12], 122);
      mark(4, o, [4, 12], 118);
      mark(3, o, [2, 6, 10, 14], 106);
      mark(5, o, [7, 15], 98);
      mark(2, o, [0, 8], 84);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 1, 124],
          [2, 48, 1, 120],
          [4, 36, 2, 108],
          [7, 43, 1, 118],
          [9, 48, 1, 112],
          [11, 39, 2, 110],
          [14, 48, 2, 122],
        ],
        [
          [0, 36, 1, 124],
          [2, 48, 1, 120],
          [4, 41, 2, 110],
          [7, 48, 1, 118],
          [10, 43, 2, 112],
          [12, 46, 2, 118],
          [14, 51, 2, 124],
        ]
      ),
    };
  }

  if (grooveIdx === 7) {
    // Jungle / Breakbeat 168
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 2, 10], 124);
      mark(1, o, [4, 12], 120);
      mark(1, o, [7, 9, 15], 82);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 96);
      if (bar % 2 === 1) {
        mark(1, o, [13, 14], 112);
        mark(3, o, [14], 104);
      }
      if ((bar + 1) % 4 === 0) mark(15, o, [0], 114);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 8, 124],
          [10, 39, 6, 118],
        ],
        [
          [0, 36, 8, 124],
          [10, 41, 3, 116],
          [13, 43, 3, 120],
        ]
      ),
    };
  }

  if (grooveIdx === 8) {
    // Synthwave 1986
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 4, 8, 12], 122);
      mark(1, o, [4, 12], 120);
      mark(4, o, [4, 12], 104);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 96);
      mark(6, o, [14, 15], 112);
      if ((bar + 1) % 4 === 0) mark(7, o, [12, 13], 118);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 2, 122],
          [2, 36, 2, 106],
          [4, 36, 2, 112],
          [6, 36, 2, 106],
          [8, 43, 2, 120],
          [10, 43, 2, 108],
          [12, 41, 2, 114],
          [14, 39, 2, 110],
        ],
        [
          [0, 34, 2, 122],
          [2, 34, 2, 106],
          [4, 34, 2, 112],
          [6, 34, 2, 106],
          [8, 39, 2, 120],
          [10, 39, 2, 108],
          [12, 41, 2, 118],
          [14, 43, 2, 122],
        ]
      ),
    };
  }

  if (grooveIdx === 9) {
    // Neo-Soul / J-Dilla Swing
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 10], 120);
      mark(0, o, [5, 15], 102);
      mark(1, o, [4, 12], 116);
      mark(5, o, [7, 14], 82);
      mark(2, o, [0, 4, 8, 12], 94);
      mark(2, o, [2, 6, 10, 14], 76);
      mark(8, o, [0, 10], 108);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 3, 122],
          [5, 39, 3, 110],
          [10, 43, 4, 118],
          [14, 46, 2, 112],
        ],
        [
          [0, 41, 3, 122],
          [5, 43, 3, 110],
          [10, 39, 4, 118],
          [14, 34, 2, 108],
        ]
      ),
    };
  }

  if (grooveIdx === 10) {
    // Bristol Trip-Hop 95
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 10, 14], 122);
      mark(1, o, [4, 12], 118);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 84);
      mark(15, o, [0], 104); // Air Choir on Bar downbeat
      if (bar % 2 === 1) mark(5, o, [15], 88);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 6, 124],
          [10, 39, 4, 118],
          [14, 38, 2, 108],
        ],
        [
          [0, 36, 6, 124],
          [10, 43, 4, 120],
          [14, 41, 2, 110],
        ]
      ),
    };
  }

  if (grooveIdx === 11) {
    // 80s Boogie / Funk
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 4, 8, 12], 120);
      mark(1, o, [4, 12], 118);
      mark(4, o, [4, 12], 114);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12], 96);
      mark(3, o, [14], 108);
      mark(12, o, [6, 14], 112);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 2, 124],
          [3, 48, 1, 118],
          [6, 39, 2, 112],
          [8, 43, 2, 120],
          [10, 46, 2, 110],
          [14, 48, 2, 122],
        ],
        [
          [0, 36, 2, 124],
          [3, 48, 1, 118],
          [6, 41, 2, 112],
          [8, 43, 2, 120],
          [11, 46, 2, 116],
          [14, 51, 2, 124],
        ]
      ),
    };
  }

  if (grooveIdx === 12) {
    // Dub Reggae One-Drop
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [8], 124); // Classic beat 3 kick
      mark(1, o, [8], 116);
      mark(5, o, [8, 14], 108);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 88);
      mark(9, o, [4, 12], 112); // Skank stab on beats 2 & 4
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 3, 122],
          [6, 39, 2, 110],
          [8, 43, 4, 120],
          [14, 41, 2, 106],
        ],
        [
          [0, 36, 3, 122],
          [6, 39, 2, 110],
          [10, 34, 4, 118],
          [14, 36, 2, 108],
        ]
      ),
    };
  }

  if (grooveIdx === 13) {
    // Miami Bass / 808 Electro
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 3, 6, 8, 11, 14], 124);
      mark(1, o, [4, 12], 120);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 98);
      mark(2, o, [1, 3, 5, 7, 9, 11, 13, 15], 78);
      mark(14, o, [0, 3, 6, 10, 12], 114);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 3, 124],
          [6, 36, 2, 112],
          [10, 48, 2, 120],
          [14, 43, 2, 110],
        ],
        [
          [0, 36, 3, 124],
          [6, 41, 2, 114],
          [10, 46, 2, 118],
          [14, 48, 2, 122],
        ]
      ),
    };
  }

  if (grooveIdx === 14) {
    // Golden Era Jazz-Rap (94 BPM, 60% Swing)
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 10], 122);
      mark(0, o, [2, 15], 102);
      mark(1, o, [4, 12], 118);
      mark(1, o, [7, 13], 76); // swung ghost snare
      mark(2, o, [0, 4, 8, 12], 100);
      mark(2, o, [2, 6, 10], 82);
      mark(3, o, [14], 104);
      mark(5, o, [9], 90);
      mark(8, o, [0], 112);
      if (bar % 2 === 1) mark(12, o, [6, 14], 110); // E-II Brass turnaround
      if ((bar + 1) % 4 === 0) {
        mark(13, o, [12], 106); // Glass Bell chime
        mark(1, o, [14, 15], 114);
      }
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 3, 122],
          [4, 43, 2, 112],
          [7, 41, 2, 108],
          [10, 39, 3, 118],
          [14, 43, 2, 110],
        ],
        [
          [0, 36, 3, 122],
          [4, 46, 2, 116],
          [8, 43, 2, 112],
          [11, 41, 2, 108],
          [14, 39, 2, 118],
        ]
      ),
    };
  }

  if (grooveIdx === 15) {
    // Atlanta 808 Bounce (144 BPM, 52% Swing)
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 6, 10], 124);
      if (bar % 2 === 1) mark(0, o, [13], 114);
      mark(1, o, [8], 122);
      mark(4, o, [8], 120);
      mark(5, o, [3, 11, 15], 96);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 98);
      mark(2, o, [5, 7, 13, 15], 76); // fast ratchet subdivisions
      if ((bar + 1) % 4 === 0) {
        mark(2, o, [11], 84);
        mark(6, o, [14, 15], 112);
      }
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 5, 126],
          [6, 36, 3, 114],
          [10, 48, 3, 122],
          [14, 39, 2, 112],
        ],
        [
          [0, 36, 5, 126],
          [6, 41, 3, 118],
          [10, 43, 3, 120],
          [13, 49, 3, 124],
        ]
      ),
    };
  }

  if (grooveIdx === 16) {
    // New Jack Swing 91 (106 BPM, 61% Swing)
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 3, 7, 10], 122); // iconic galloping pocket
      mark(1, o, [4, 12], 120);
      mark(4, o, [4, 12], 116);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 96);
      mark(3, o, [14], 106);
      mark(8, o, [0, 6], 118); // Ork Stab C punch
      mark(12, o, [10], 114); // E-II Brass hit
      if ((bar + 1) % 4 === 0) {
        mark(7, o, [12, 13], 114);
        mark(6, o, [14, 15], 118);
      }
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 2, 124],
          [3, 43, 2, 114],
          [7, 46, 2, 118],
          [10, 48, 2, 122],
          [14, 43, 2, 110],
        ],
        [
          [0, 36, 2, 124],
          [3, 41, 2, 114],
          [7, 43, 2, 118],
          [10, 46, 2, 120],
          [13, 48, 3, 124],
        ]
      ),
    };
  }

  if (grooveIdx === 17) {
    // West Coast G-Funk 93 (96 BPM, 55% Swing)
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 6, 10], 124);
      mark(1, o, [4, 12], 120);
      mark(4, o, [4, 12], 118);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 92);
      mark(14, o, [0, 6, 10, 14], 112); // West Coast cowbell
      mark(5, o, [2, 15], 88);
      if (bar % 2 === 1) mark(12, o, [0, 8], 108);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 4, 124],
          [6, 48, 2, 118],
          [10, 46, 3, 120],
          [14, 43, 2, 112],
        ],
        [
          [0, 36, 4, 124],
          [6, 43, 2, 114],
          [8, 46, 2, 118],
          [10, 48, 3, 122],
          [14, 51, 2, 124],
        ]
      ),
    };
  }

  if (grooveIdx === 18) {
    // UK Drill Sliding 808 (142 BPM, 50% Swing)
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 7, 11], 124);
      mark(1, o, [8, 14], 120); // Signature Drill offbeat snare
      mark(5, o, [4, 15], 96);
      mark(2, o, [0, 3, 6, 8, 11, 14], 102); // Drill 3-3-2 hat pattern
      if (bar % 2 === 1) mark(2, o, [15], 82);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 5, 126],
          [7, 48, 2, 122],
          [9, 49, 2, 120],
          [11, 36, 5, 116],
        ],
        [
          [0, 36, 5, 126],
          [7, 43, 2, 118],
          [9, 55, 2, 124],
          [12, 48, 4, 120],
        ]
      ),
    };
  }

  if (grooveIdx === 19) {
    // Memphis Phonk Drift (132 BPM, 53% Swing)
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 3, 10], 126);
      mark(1, o, [8], 122);
      mark(4, o, [8], 116);
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 96);
      mark(2, o, [7, 15], 78);
      mark(14, o, [0, 2, 6, 8, 10, 14], 120); // Iconic Phonk Cowbell drive
      if ((bar + 1) % 4 === 0) mark(14, o, [12, 15], 124);
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 6, 126],
          [6, 37, 4, 118],
          [10, 36, 6, 120],
        ],
        [
          [0, 36, 6, 126],
          [6, 43, 4, 122],
          [10, 41, 3, 114],
          [13, 37, 3, 120],
        ]
      ),
    };
  }

  if (grooveIdx === 20) {
    // Berlin Dub Techno (120 BPM, 52% Swing)
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 4, 8, 12], 122);
      mark(2, o, [0, 4, 8, 12], 78);
      mark(2, o, [2, 6, 10, 14], 104);
      mark(3, o, [14], 98);
      mark(5, o, [4, 12], 102);
      mark(8, o, [3, 9], 110); // Dub chord stab delays
      if (bar % 2 === 1) mark(15, o, [6], 96); // Air Choir atmosphere
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 3, 122],
          [6, 36, 2, 108],
          [10, 39, 3, 118],
          [14, 43, 2, 112],
        ],
        [
          [0, 36, 3, 122],
          [6, 39, 2, 110],
          [10, 41, 3, 118],
          [14, 36, 2, 108],
        ]
      ),
    };
  }

  if (grooveIdx === 21) {
    // Afrobeats Log-Drum (112 BPM, 57% Swing)
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 6, 10], 122);
      mark(5, o, [3, 6, 10, 14], 116); // Classic Afro clave rim
      mark(6, o, [8, 12], 112); // Log drum low thump
      mark(7, o, [14, 15], 108); // Log drum high bounce
      mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 90);
      if (bar % 2 === 1) mark(13, o, [0, 8], 104); // Glass Bell shimmer
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 3, 122],
          [3, 43, 2, 114],
          [6, 41, 2, 110],
          [10, 43, 3, 120],
          [14, 39, 2, 112],
        ],
        [
          [0, 36, 3, 122],
          [3, 43, 2, 114],
          [8, 46, 2, 118],
          [10, 43, 3, 120],
          [14, 41, 2, 110],
        ]
      ),
    };
  }

  if (grooveIdx === 22) {
    // French Touch Disco (123 BPM, 54% Swing)
    for (let bar = 0; bar < clampedBars; bar++) {
      const o = bar * 16;
      mark(0, o, [0, 4, 8, 12], 122);
      mark(1, o, [4, 12], 116);
      mark(4, o, [4, 12], 118);
      mark(3, o, [2, 6, 10, 14], 108);
      mark(2, o, [0, 4, 8, 12], 84);
      mark(12, o, [0, 6], 116); // Brass stab
      if (bar % 2 === 1) mark(15, o, [8], 108); // Filtered Air Choir swell
    }
    return {
      id,
      name: meta.name,
      barCount: clampedBars,
      stepCount: clampedBars * 16,
      steps,
      velocities,
      pianoNotes: buildNotesFromBars(
        clampedBars,
        [
          [0, 36, 2, 124],
          [2, 48, 2, 118],
          [4, 36, 2, 110],
          [6, 48, 2, 118],
          [8, 43, 2, 120],
          [10, 55, 2, 122],
          [12, 41, 2, 112],
          [14, 48, 2, 116],
        ],
        [
          [0, 39, 2, 124],
          [2, 51, 2, 118],
          [4, 41, 2, 112],
          [6, 53, 2, 120],
          [8, 43, 2, 120],
          [10, 55, 2, 122],
          [12, 46, 2, 114],
          [14, 58, 2, 124],
        ]
      ),
    };
  }

  // Timbo Syncopated Stutter (idx 23, 102 BPM, 58% Swing)
  for (let bar = 0; bar < clampedBars; bar++) {
    const o = bar * 16;
    mark(0, o, [0, 1, 6, 10, 11], 124); // double-kick stutter pocket
    mark(1, o, [4, 12], 120);
    mark(5, o, [2, 8, 14], 110); // crisp percussive rim
    mark(6, o, [7, 15], 108);
    mark(7, o, [9], 112);
    mark(2, o, [0, 2, 4, 6, 8, 10, 12, 14], 94);
    if ((bar + 1) % 4 === 0) {
      mark(12, o, [0, 6], 116);
      mark(1, o, [13, 14, 15], 114);
    }
  }
  return {
    id,
    name: meta.name,
    barCount: clampedBars,
    stepCount: clampedBars * 16,
    steps,
    velocities,
    pianoNotes: buildNotesFromBars(
      clampedBars,
      [
        [0, 36, 2, 124],
        [6, 37, 2, 118],
        [10, 43, 2, 122],
        [12, 36, 2, 110],
        [14, 39, 2, 114],
      ],
      [
        [0, 36, 2, 124],
        [6, 48, 2, 122],
        [10, 43, 2, 118],
        [12, 41, 2, 112],
        [14, 37, 2, 120],
      ]
    ),
  };
}
