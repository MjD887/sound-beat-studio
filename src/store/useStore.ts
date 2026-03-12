import { create } from 'zustand';
import { 
  SequencerState, 
  Track, 
  TrackType, 
  DrumRow, 
  DrumPattern, 
  NoteEvent, 
  Genre, 
  Variation 
} from '../types';

interface Store extends SequencerState {
  // UI state
  showVariationPanel: boolean;
  setShowVariationPanel: (show: boolean) => void;
  
  // Track actions
  setTrack: (track: Track) => void;
  toggleDrumStep: (row: DrumRow, step: number) => void;
  setNoteActive: (trackId: TrackType, step: number, active: boolean) => void;
  setNotePitch: (trackId: TrackType, step: number, pitch: string) => void;
  setNoteVelocity: (trackId: TrackType, step: number, velocity: number) => void;
  
  // Sequencer actions
  setBPM: (bpm: number) => void;
  setKey: (key: string, scale: "major" | "minor") => void;
  setGenre: (genre: Genre) => void;
  setEnergy: (energy: number) => void;
  setPlaying: (playing: boolean) => void;
  setCurrentStep: (step: number) => void;
  setLoop: (enabled: boolean) => void;
  loadVariation: (variation: Variation) => void;
  
  // Track control actions
  setTrackMuted: (trackId: TrackType, muted: boolean) => void;
  setTrackVolume: (trackId: TrackType, volume: number) => void;
  setTrackInstrument: (trackId: TrackType, instrument: string) => void;
}

const createDefaultDrumPattern = (): DrumPattern => ({
  kick: [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
  snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
  'hihat-closed': [true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false],
  'hihat-open': new Array(16).fill(false),
  clap: new Array(16).fill(false),
});

const createDefaultTrack = (id: TrackType): Track => ({
  id,
  label: id.charAt(0).toUpperCase() + id.slice(1),
  instrument: id === 'drums' ? 'kick' : id === 'bass' ? 'synth-bass' : id === 'chords' ? 'pad' : 'synth-lead',
  notes: [],
  drumPattern: id === 'drums' ? createDefaultDrumPattern() : undefined,
  muted: false,
  volume: 75,
});

const createDefaultTracks = (): Track[] => [
  createDefaultTrack('drums'),
  createDefaultTrack('bass'),
  createDefaultTrack('chords'),
  createDefaultTrack('melody'),
];

export const useStore = create<Store>((set, get) => ({
  // Initial state
  tracks: createDefaultTracks(),
  bpm: 120,
  key: 'C',
  scale: 'major',
  genre: 'hip-hop',
  energy: 50,
  isPlaying: false,
  currentStep: 0,
  loopEnabled: true,
  showVariationPanel: false,

  // UI actions
  setShowVariationPanel: (show: boolean) => set({ showVariationPanel: show }),

  // Track actions
  setTrack: (track: Track) => set((state) => ({
    tracks: state.tracks.map(t => t.id === track.id ? track : t)
  })),

  toggleDrumStep: (row: DrumRow, step: number) => set((state) => {
    const drumTrack = state.tracks.find(t => t.id === 'drums');
    if (!drumTrack || !drumTrack.drumPattern) return state;
    
    const newPattern = { ...drumTrack.drumPattern };
    newPattern[row] = newPattern[row].map((active, i) => 
      i === step ? !active : active
    );
    
    const updatedTrack = { ...drumTrack, drumPattern: newPattern };
    return {
      tracks: state.tracks.map(t => t.id === 'drums' ? updatedTrack : t)
    };
  }),

  setNoteActive: (trackId: TrackType, step: number, active: boolean) => set((state) => {
    const track = state.tracks.find(t => t.id === trackId);
    if (!track) return state;
    
    let notes = [...track.notes];
    const existingNoteIndex = notes.findIndex(n => n.step === step);
    
    if (active && existingNoteIndex === -1) {
      // Add new note
      const defaultPitch = trackId === 'bass' ? 'C2' : trackId === 'chords' ? 'C3' : 'C4';
      notes.push({
        step,
        pitch: defaultPitch,
        velocity: 100,
        duration: 1,
        active: true
      });
    } else if (!active && existingNoteIndex !== -1) {
      // Remove note
      notes = notes.filter((_, i) => i !== existingNoteIndex);
    }
    
    const updatedTrack = { ...track, notes };
    return {
      tracks: state.tracks.map(t => t.id === trackId ? updatedTrack : t)
    };
  }),

  setNotePitch: (trackId: TrackType, step: number, pitch: string) => set((state) => {
    const track = state.tracks.find(t => t.id === trackId);
    if (!track) return state;
    
    const notes = track.notes.map(note => 
      note.step === step ? { ...note, pitch } : note
    );
    
    const updatedTrack = { ...track, notes };
    return {
      tracks: state.tracks.map(t => t.id === trackId ? updatedTrack : t)
    };
  }),

  setNoteVelocity: (trackId: TrackType, step: number, velocity: number) => set((state) => {
    const track = state.tracks.find(t => t.id === trackId);
    if (!track) return state;
    
    const notes = track.notes.map(note => 
      note.step === step ? { ...note, velocity } : note
    );
    
    const updatedTrack = { ...track, notes };
    return {
      tracks: state.tracks.map(t => t.id === trackId ? updatedTrack : t)
    };
  }),

  // Sequencer actions
  setBPM: (bpm: number) => set({ bpm: Math.max(60, Math.min(200, bpm)) }),
  
  setKey: (key: string, scale: "major" | "minor") => set({ key, scale }),
  
  setGenre: (genre: Genre) => set({ genre }),
  
  setEnergy: (energy: number) => set({ energy: Math.max(1, Math.min(100, energy)) }),
  
  setPlaying: (playing: boolean) => set({ isPlaying: playing }),
  
  setCurrentStep: (step: number) => set({ currentStep: step % 16 }),
  
  setLoop: (enabled: boolean) => set({ loopEnabled: enabled }),
  
  loadVariation: (variation: Variation) => set({ tracks: variation.tracks }),

  // Track control actions
  setTrackMuted: (trackId: TrackType, muted: boolean) => set((state) => ({
    tracks: state.tracks.map(t => t.id === trackId ? { ...t, muted } : t)
  })),

  setTrackVolume: (trackId: TrackType, volume: number) => set((state) => ({
    tracks: state.tracks.map(t => t.id === trackId ? { 
      ...t, 
      volume: Math.max(0, Math.min(100, volume)) 
    } : t)
  })),

  setTrackInstrument: (trackId: TrackType, instrument: string) => set((state) => ({
    tracks: state.tracks.map(t => t.id === trackId ? { ...t, instrument } : t)
  })),
}));
