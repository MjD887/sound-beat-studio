import { Genre } from '../types';

// Note names in chromatic order
const CHROMATIC_SCALE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Semitone intervals from root
const MAJOR_SCALE_INTERVALS = [0, 2, 4, 5, 7, 9, 11];
const MINOR_SCALE_INTERVALS = [0, 2, 3, 5, 7, 8, 10];

// Chord progressions by genre (Roman numeral notation, will convert to actual chords)
const CHORD_PROGRESSIONS: Record<Genre, string[][]> = {
  'hip-hop': [['I', 'IV', 'V', 'I'], ['vi', 'IV', 'I', 'V'], ['I', 'V', 'vi', 'IV']],
  'trap': [['I', 'IV', 'V', 'I'], ['i', 'IV', 'V', 'i'], ['I', 'VII', 'I', 'V']],
  'lo-fi': [['vi', 'IV', 'I', 'V'], ['I', 'V', 'vi', 'IV'], ['ii', 'V', 'I', 'IV']],
  'house': [['I', 'I', 'IV', 'IV'], ['I', 'V', 'vi', 'IV'], ['I', 'IV', 'V', 'I']],
  'pop': [['I', 'V', 'vi', 'IV'], ['I', 'IV', 'V', 'I'], ['vi', 'IV', 'I', 'V']],
};

// Roman numeral patterns (in major/minor)
const ROMAN_TO_DEGREE: Record<string, number> = {
  'I': 0, 'i': 0,
  'II': 1, 'ii': 1,
  'III': 2, 'iii': 2,
  'IV': 3, 'iv': 3,
  'V': 4, 'v': 4,
  'VI': 5, 'vi': 5,
  'VII': 6, 'vii': 6,
};

/**
 * Get all notes in a scale across specified octave range
 */
export function getScale(key: string, scale: 'major' | 'minor', octaveStart = 2, octaveEnd = 5): string[] {
  const rootIndex = CHROMATIC_SCALE.indexOf(key);
  if (rootIndex === -1) return [];

  const intervals = scale === 'major' ? MAJOR_SCALE_INTERVALS : MINOR_SCALE_INTERVALS;
  const notes: string[] = [];

  for (let octave = octaveStart; octave <= octaveEnd; octave++) {
    for (const interval of intervals) {
      const noteIndex = (rootIndex + interval) % 12;
      notes.push(`${CHROMATIC_SCALE[noteIndex]}${octave}`);
    }
  }

  return notes;
}

/**
 * Get note at specific degree in scale (0-6)
 */
export function getNoteDegree(key: string, scale: 'major' | 'minor', degree: number, octave = 3): string {
  const rootIndex = CHROMATIC_SCALE.indexOf(key);
  if (rootIndex === -1) return key + octave;

  const intervals = scale === 'major' ? MAJOR_SCALE_INTERVALS : MINOR_SCALE_INTERVALS;
  const interval = intervals[degree % 7];
  const octaveOffset = Math.floor(degree / 7);
  const noteIndex = (rootIndex + interval) % 12;

  return `${CHROMATIC_SCALE[noteIndex]}${octave + octaveOffset}`;
}

/**
 * Get chord notes (triad) for a given root and scale degree
 */
export function getChordNotes(
  key: string,
  scale: 'major' | 'minor',
  degree: number,
  octave = 3,
  seventhChord = false
): string[] {
  const root = getNoteDegree(key, scale, degree, octave);
  const third = getNoteDegree(key, scale, degree + 2, octave);
  const fifth = getNoteDegree(key, scale, degree + 4, octave);

  const chord = [root, third, fifth];

  if (seventhChord) {
    const seventh = getNoteDegree(key, scale, degree + 6, octave);
    chord.push(seventh);
  }

  return chord;
}

/**
 * Get diatonic chord progression based on genre
 */
export function getChordProgression(
  _key: string,
  _scale: 'major' | 'minor',
  genre: Genre
): number[][] {
  const progressions = CHORD_PROGRESSIONS[genre];
  const progression = progressions[Math.floor(Math.random() * progressions.length)];

  return progression.map(roman => {
    const degree = ROMAN_TO_DEGREE[roman];
    return [degree, degree + 2, degree + 4]; // Triad degrees
  });
}

/**
 * Quantize a note to the nearest scale tone
 */
export function snapToScale(pitch: string, key: string, scale: 'major' | 'minor'): string {
  const scaleNotes = getScale(key, scale, 0, 5);

  // Extract note name and octave
  const noteName = pitch.replace(/\d+$/, '');
  const noteOctave = parseInt(pitch.slice(-1), 10);

  // Find all matching notes in scale
  const candidates = scaleNotes.filter(n => n.startsWith(noteName));

  if (candidates.length === 0) {
    // If note not in scale, find nearest note in scale at same or adjacent octave
    const chromatic = CHROMATIC_SCALE.indexOf(noteName);
    if (chromatic === -1) return pitch; // Invalid note

    let nearestNote = scaleNotes[0];
    let minDistance = Infinity;

    for (const scaleNote of scaleNotes) {
      const scaleNoteName = scaleNote.replace(/\d+$/, '');
      const scaleNoteIndex = CHROMATIC_SCALE.indexOf(scaleNoteName);
      const distance = Math.abs(chromatic - scaleNoteIndex);
      if (distance < minDistance) {
        minDistance = distance;
        nearestNote = scaleNote;
      }
    }

    return nearestNote;
  }

  // Find candidate at or nearest the current octave
  return candidates.find(n => n.endsWith(noteOctave.toString())) || candidates[0];
}

/**
 * Get interval between two notes in semitones
 */
export function getInterval(noteA: string, noteB: string): number {
  const noteAIndex = CHROMATIC_SCALE.indexOf(noteA.replace(/\d+$/, ''));
  const noteBIndex = CHROMATIC_SCALE.indexOf(noteB.replace(/\d+$/, ''));
  const octaveDiff = (parseInt(noteB.slice(-1)) - parseInt(noteA.slice(-1))) * 12;

  if (noteAIndex === -1 || noteBIndex === -1) return 0;
  return (noteBIndex - noteAIndex + octaveDiff + 1200) % 1200;
}

/**
 * Get random note from scale, optionally excluding certain degrees
 */
export function getRandomScaleNote(
  key: string,
  scale: 'major' | 'minor',
  octave = 3,
  excludeDegrees: number[] = []
): string {
  const allDegrees = [0, 1, 2, 3, 4, 5, 6];
  const validDegrees = allDegrees.filter(d => !excludeDegrees.includes(d));

  const degree = validDegrees[Math.floor(Math.random() * validDegrees.length)];
  return getNoteDegree(key, scale, degree, octave);
}

/**
 * Get a passing tone between two notes
 */
export function getPassingTone(noteA: string, noteB: string, key: string, scale: 'major' | 'minor'): string {
  const scaleNotes = getScale(key, scale, 0, 5);
  const indexA = scaleNotes.indexOf(noteA);
  const indexB = scaleNotes.indexOf(noteB);

  if (indexA === -1 || indexB === -1) return noteA;

  const midIndex = Math.round((indexA + indexB) / 2);
  return scaleNotes[Math.min(midIndex, scaleNotes.length - 1)];
}

/**
 * Transpose a note by a given number of semitones
 */
export function transposeNote(note: string, semitones: number): string {
  let noteName = note.replace(/\d+$/, '');
  let octave = parseInt(note.slice(-1), 10);

  let noteIndex = CHROMATIC_SCALE.indexOf(noteName);
  if (noteIndex === -1) return note;

  noteIndex += semitones;
  octave += Math.floor(noteIndex / 12);
  noteIndex = ((noteIndex % 12) + 12) % 12;

  return `${CHROMATIC_SCALE[noteIndex]}${octave}`;
}
