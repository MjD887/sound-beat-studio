import { DrumPattern, NoteEvent, GeneratorInput, Variation, Track } from '../types';
import {
  getScale,
  getChordProgression,
  getChordNotes,
  getNoteDegree,
  snapToScale,
  getRandomScaleNote,
  getPassingTone,
} from './musicTheory';

/**
 * Generate drum pattern based on genre and energy
 */
export function generateDrums(input: GeneratorInput, seed: number = 0): DrumPattern {
  const { genre, energy } = input;
  const pattern: DrumPattern = {
    kick: new Array(16).fill(false),
    snare: new Array(16).fill(false),
    'hihat-closed': new Array(16).fill(false),
    'hihat-open': new Array(16).fill(false),
    clap: new Array(16).fill(false),
  };

  const rng = seededRandom(seed);
  const isLowEnergy = energy < 33;
  const isMediumEnergy = energy >= 33 && energy < 67;
  const isHighEnergy = energy >= 67;

  // Genre-specific base patterns
  switch (genre) {
    case 'hip-hop':
      // Kick pattern: on-beat with variation
      pattern.kick[0] = true;
      pattern.kick[8] = true;
      if (isMediumEnergy || isHighEnergy) {
        pattern.kick[4] = rng() > 0.3;
        pattern.kick[12] = rng() > 0.3;
      }
      // Snare: backbeat
      pattern.snare[4] = true;
      pattern.snare[12] = true;
      if (isHighEnergy && rng() > 0.5) pattern.snare[6] = true;
      // Hi-hats: even eighths
      for (let i = 0; i < 16; i += 2) {
        pattern['hihat-closed'][i] = true;
        if (isHighEnergy && rng() > 0.7) pattern['hihat-open'][i + 1] = true;
      }
      break;

    case 'trap':
      // Variable kick pattern
      pattern.kick[0] = true;
      pattern.kick[2] = rng() > 0.5;
      pattern.kick[8] = true;
      pattern.kick[10] = rng() > 0.5;
      if (isHighEnergy) pattern.kick[6] = rng() > 0.6;
      // Snare backbeat
      pattern.snare[5] = true;
      pattern.snare[13] = true;
      // Rapid hi-hats with occasional open
      for (let i = 0; i < 16; i++) {
        if (i % 2 === 0) pattern['hihat-closed'][i] = true;
        if (isHighEnergy && i % 3 === 0 && rng() > 0.7) {
          pattern['hihat-open'][i] = true;
          pattern['hihat-closed'][i] = false;
        }
      }
      break;

    case 'lo-fi':
      // Kick: on-beat with swing
      pattern.kick[0] = true;
      pattern.kick[8] = true;
      if (isHighEnergy && rng() > 0.6) pattern.kick[10] = true;
      // Snare: backbeat with variation
      pattern.snare[4] = true;
      pattern.snare[12] = true;
      if (isHighEnergy && rng() > 0.5) pattern.snare[6] = true;
      // Sparse hi-hats with swing feel
      pattern['hihat-closed'][1] = true;
      pattern['hihat-closed'][5] = true;
      pattern['hihat-closed'][9] = true;
      pattern['hihat-closed'][13] = true;
      if (isHighEnergy) {
        pattern['hihat-open'][3] = rng() > 0.4;
        pattern['hihat-open'][11] = rng() > 0.4;
      }
      break;

    case 'house':
      // Four-on-the-floor kick
      pattern.kick[0] = true;
      pattern.kick[4] = true;
      pattern.kick[8] = true;
      pattern.kick[12] = true;
      // Clap on upbeat
      pattern.clap[4] = true;
      pattern.clap[12] = true;
      // Closed hi-hat every step
      for (let i = 0; i < 16; i++) {
        pattern['hihat-closed'][i] = true;
      }
      if (isHighEnergy) {
        pattern['hihat-open'][7] = true;
        pattern['hihat-open'][15] = true;
      }
      break;

    case 'pop':
      // Kick on-beat
      pattern.kick[0] = true;
      pattern.kick[8] = true;
      if (isHighEnergy) pattern.kick[12] = rng() > 0.5;
      // Snare backbeat
      pattern.snare[4] = true;
      pattern.snare[12] = true;
      // Hi-hats vary by energy
      if (isLowEnergy) {
        for (let i = 0; i < 16; i += 4) {
          pattern['hihat-closed'][i] = true;
        }
      } else if (isMediumEnergy) {
        for (let i = 0; i < 16; i += 2) {
          pattern['hihat-closed'][i] = true;
        }
      } else {
        for (let i = 0; i < 16; i++) {
          pattern['hihat-closed'][i] = true;
        }
      }
      break;
  }

  // Energy-based variation: add ghost notes and syncopation
  if (isHighEnergy) {
    // Add occasional off-beat hits
    if (rng() > 0.6) pattern.snare[2] = true;
    if (rng() > 0.6) pattern.snare[10] = true;
    if (rng() > 0.6) pattern.kick[3] = true;
    if (rng() > 0.6) pattern.kick[11] = true;
  }

  return pattern;
}

/**
 * Generate bass line following chord progression
 */
export function generateBass(input: GeneratorInput, chordProgression: number[], seed: number = 0): NoteEvent[] {
  const { bpm, key, scale, energy } = input;
  const notes: NoteEvent[] = [];
  const rng = seededRandom(seed);

  const isMediumEnergy = energy >= 33 && energy < 67;
  const isHighEnergy = energy >= 67;

  // Chord changes every 4 steps
  const chordSteps = [0, 4, 8, 12];

  for (const step of chordSteps) {
    const chordDegree = chordProgression[chordSteps.indexOf(step) % chordProgression.length];
    const root = getNoteDegree(key, scale, chordDegree, 2);

    // Add root note
    notes.push({
      step,
      pitch: root,
      velocity: 90,
      duration: 2,
      active: true,
    });

    // Add passing tones at medium/high energy
    if (isMediumEnergy && rng() > 0.5) {
      const fifth = getNoteDegree(key, scale, chordDegree + 4, 2);
      notes.push({
        step: step + 2,
        pitch: fifth,
        velocity: 70,
        duration: 1,
        active: true,
      });
    }

    if (isHighEnergy) {
      // More rhythmic activity
      const octave = getNoteDegree(key, scale, chordDegree, 3);
      if (rng() > 0.5) {
        notes.push({
          step: step + 1,
          pitch: octave,
          velocity: 60,
          duration: 1,
          active: true,
        });
      }
      if (rng() > 0.6) {
        notes.push({
          step: step + 3,
          pitch: root,
          velocity: 60,
          duration: 1,
          active: true,
        });
      }
    }
  }

  return notes;
}

/**
 * Generate chord progression (4-chord, one per phrase)
 */
export function generateChords(input: GeneratorInput, seed: number = 0): NoteEvent[] {
  const { key, scale, genre } = input;
  const notes: NoteEvent[] = [];

  const progression = getChordProgression(key, scale, genre);

  // Chord hits every 4 steps
  const chordSteps = [0, 4, 8, 12];

  for (const step of chordSteps) {
    const progressionIndex = chordSteps.indexOf(step) % progression.length;
    const chordDegrees = progression[progressionIndex];

    // Build chord: root, third, fifth in octave 3
    const chordNotes = [];
    for (const degree of chordDegrees) {
      chordNotes.push(getNoteDegree(key, scale, degree, 3));
    }

    notes.push({
      step,
      pitch: chordNotes.join(','),
      velocity: 80,
      duration: 4, // Sustain for 4 steps
      active: true,
    });
  }

  return notes;
}

/**
 * Generate melody line, phrase-based, in-key
 */
export function generateMelody(input: GeneratorInput, chordProgression: number[], seed: number = 0): NoteEvent[] {
  const { key, scale, energy } = input;
  const notes: NoteEvent[] = [];
  const rng = seededRandom(seed);

  const isLowEnergy = energy < 33;
  const isMediumEnergy = energy >= 33 && energy < 67;
  const isHighEnergy = energy >= 67;

  // Two phrases: steps 0-7 and 8-15
  const phrases = [
    { start: 0, end: 8 },
    { start: 8, end: 16 },
  ];

  for (const phrase of phrases) {
    const phraseLength = phrase.end - phrase.start;
    const chordIndex = Math.floor(phrase.start / 4) % chordProgression.length;
    const chordRoot = chordProgression[chordIndex];

    // Favor chord tones and strong beats
    if (isLowEnergy) {
      // Few notes, mainly on strong beats (0, 4, 8, 12)
      for (let i = 0; i < 2; i++) {
        const step = phrase.start + i * 4;
        const note = getNoteDegree(key, scale, chordRoot + (i % 3) * 2, 4);
        notes.push({
          step,
          pitch: note,
          velocity: 85,
          duration: 2,
          active: true,
        });
      }
    } else if (isMediumEnergy) {
      // Moderate activity with emphasis on strong beats
      for (let step = phrase.start; step < phrase.end; step += 2) {
        if (rng() > 0.3) {
          const degree = chordRoot + (step % 4) % 3;
          const note = getRandomScaleNote(key, scale, 4);
          notes.push({
            step,
            pitch: note,
            velocity: 75 + Math.random() * 20,
            duration: 1,
            active: true,
          });
        }
      }
    } else {
      // High energy: dense, active melody with runs
      for (let step = phrase.start; step < phrase.end; step++) {
        if (rng() > 0.2) {
          const note = getRandomScaleNote(key, scale, 4);
          notes.push({
            step,
            pitch: note,
            velocity: 70 + Math.random() * 30,
            duration: rng() > 0.7 ? 1 : 0.5,
            active: true,
          });
        }
      }
    }
  }

  return notes;
}

/**
 * Generate 4 distinct variations
 */
export function generateVariations(input: GeneratorInput): Variation[] {
  const variations: Variation[] = [];

  for (let i = 0; i < 4; i++) {
    const seed = i * 1000 + Math.floor(Math.random() * 1000);
    const chordProgression = getChordProgression(input.key, input.scale, input.genre);
    const chordDegrees = chordProgression.map(c => c[0]);

    const drums = generateDrums(input, seed);
    const bass = generateBass(input, chordDegrees, seed + 100);
    const chords = generateChords(input, seed + 200);
    const melody = generateMelody(input, chordDegrees, seed + 300);

    const tracks: Track[] = [
      {
        id: 'drums',
        label: 'Drums',
        instrument: 'kick',
        notes: [],
        drumPattern: drums,
        muted: false,
        volume: 75,
      },
      {
        id: 'bass',
        label: 'Bass',
        instrument: 'synth-bass',
        notes: bass,
        muted: false,
        volume: 75,
      },
      {
        id: 'chords',
        label: 'Chords',
        instrument: 'pad',
        notes: chords,
        muted: false,
        volume: 70,
      },
      {
        id: 'melody',
        label: 'Melody',
        instrument: 'synth-lead',
        notes: melody,
        muted: false,
        volume: 75,
      },
    ];

    variations.push({
      id: i + 1,
      tracks,
    });
  }

  return variations;
}

/**
 * Seeded random number generator for reproducible variations
 */
function seededRandom(seed: number): () => number {
  return function () {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}
