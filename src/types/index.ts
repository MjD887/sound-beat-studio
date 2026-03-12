export type NoteEvent = {
  step: number;        // 0–15
  pitch: string;       // e.g. "C3", "E4" — use "—" for drum hits
  velocity: number;    // 0–127
  duration: number;    // in sixteenth notes (1 = one step, 2 = two steps, etc.)
  active: boolean;
};

export type TrackType = "drums" | "bass" | "chords" | "melody";

export type DrumRow = "kick" | "snare" | "hihat-closed" | "hihat-open" | "clap";

export type DrumPattern = Record<DrumRow, boolean[]>; // each boolean[] has 16 elements

export type Track = {
  id: TrackType;
  label: string;
  instrument: string;   // instrument preset name
  notes: NoteEvent[];   // used for bass, chords, melody
  drumPattern?: DrumPattern; // used for drums only
  muted: boolean;
  volume: number;       // 0–100
};

export type SequencerState = {
  tracks: Track[];
  bpm: number;          // 60–200
  key: string;          // e.g. "C", "F#", "Bb"
  scale: "major" | "minor";
  genre: Genre;
  energy: number;       // 1–100
  isPlaying: boolean;
  currentStep: number;  // 0–15
  loopEnabled: boolean;
};

export type Genre = "hip-hop" | "trap" | "lo-fi" | "house" | "pop";

export type Variation = {
  id: number;
  tracks: Track[];
};

export type GeneratorInput = {
  bpm: number;
  key: string;
  scale: "major" | "minor";
  genre: Genre;
  energy: number; // 1–100
};
