import * as Tone from 'tone';

// Drum Instruments (Tone.js synths only)
export const createKick = () => new Tone.MembraneSynth({
  pitchDecay: 0.05,
  octaves: 6,
  envelope: {
    attack: 0.001,
    decay: 0.4,
    sustain: 0.01,
    release: 1.4,
  },
}).toDestination();

export const createSnare = () => new Tone.NoiseSynth({
  noise: {
    type: 'white' as const,
  },
  envelope: {
    attack: 0.001,
    decay: 0.2,
    sustain: 0,
    release: 0.2,
  },
}).toDestination();

export const createClosedHiHat = () => new Tone.MetalSynth({
  frequency: 200,
  envelope: {
    attack: 0.001,
    decay: 0.1,
    release: 0.01,
  },
  harmonicity: 5.1,
  modulationIndex: 32,
  resonance: 4000,
  octaves: 1.5,
}).toDestination();

export const createOpenHiHat = () => new Tone.MetalSynth({
  frequency: 200,
  envelope: {
    attack: 0.001,
    decay: 0.3,
    release: 0.5,
  },
  harmonicity: 5.1,
  modulationIndex: 32,
  resonance: 4000,
  octaves: 1.5,
}).toDestination();

export const createClap = () => new Tone.NoiseSynth({
  noise: {
    type: 'white' as const,
  },
  envelope: {
    attack: 0.001,
    decay: 0.03,
    sustain: 0,
    release: 0.03,
  },
}).toDestination();

// Bass Instruments
export const createSynthBass = () => new Tone.Synth({
  oscillator: {
    type: 'sawtooth' as const,
  },
  envelope: {
    attack: 0.01,
    decay: 0.1,
    sustain: 0.3,
    release: 0.5,
  },
  filter: {
    type: 'lowpass' as const,
    frequency: 800,
    rolloff: -24,
    Q: 1,
  },
}).toDestination();

export const createSubBass = () => new Tone.Synth({
  oscillator: {
    type: 'sine' as const,
  },
  envelope: {
    attack: 0.05,
    decay: 0.2,
    sustain: 0.4,
    release: 1.0,
  },
}).toDestination();

export const createElectricBass = () => new Tone.Synth({
  oscillator: {
    type: 'triangle' as const,
  },
  envelope: {
    attack: 0.01,
    decay: 0.15,
    sustain: 0.3,
    release: 0.4,
  },
  filter: {
    type: 'lowpass' as const,
    frequency: 1200,
    rolloff: -12,
  },
}).toDestination();

// Chord Instruments
export const createPad = () => new Tone.PolySynth(Tone.Synth, {
  oscillator: {
    type: 'sawtooth' as const,
  },
  envelope: {
    attack: 0.5,
    decay: 0.1,
    sustain: 0.8,
    release: 2.0,
  },
  filter: {
    type: 'lowpass' as const,
    frequency: 2000,
    rolloff: -24,
  },
}).toDestination();

export const createPiano = () => new Tone.PolySynth(Tone.Synth, {
  oscillator: {
    type: 'triangle' as const,
  },
  envelope: {
    attack: 0.02,
    decay: 0.3,
    sustain: 0.2,
    release: 1.0,
  },
}).toDestination();

export const createPolySynth = () => new Tone.PolySynth(Tone.Synth, {
  oscillator: {
    type: 'square' as const,
  },
  envelope: {
    attack: 0.01,
    decay: 0.2,
    sustain: 0.3,
    release: 0.8,
  },
}).toDestination();

// Melody Instruments
export const createSynthLead = () => new Tone.Synth({
  oscillator: {
    type: 'sawtooth' as const,
  },
  envelope: {
    attack: 0.02,
    decay: 0.3,
    sustain: 0.2,
    release: 0.8,
  },
  filter: {
    type: 'lowpass' as const,
    frequency: 2000,
    rolloff: -12,
  },
}).toDestination();

export const createBell = () => new Tone.Synth({
  oscillator: {
    type: 'sine' as const,
  },
  envelope: {
    attack: 0.001,
    decay: 0.1,
    sustain: 0.1,
    release: 2.0,
  },
}).toDestination();

export const createPluck = () => new Tone.Synth({
  oscillator: {
    type: 'triangle' as const,
  },
  envelope: {
    attack: 0.001,
    decay: 0.1,
    sustain: 0,
    release: 0.1,
  },
}).toDestination();

// Instrument factory functions
export const drumInstruments = {
  kick: createKick,
  snare: createSnare,
  'hihat-closed': createClosedHiHat,
  'hihat-open': createOpenHiHat,
  clap: createClap,
};

export const bassInstruments = {
  'synth-bass': createSynthBass,
  'sub-bass': createSubBass,
  'electric-bass': createElectricBass,
};

export const chordInstruments = {
  pad: createPad,
  piano: createPiano,
  'poly-synth': createPolySynth,
};

export const melodyInstruments = {
  'synth-lead': createSynthLead,
  bell: createBell,
  pluck: createPluck,
};

export const getInstrumentFactory = (trackType: string, instrumentName: string) => {
  switch (trackType) {
    case 'drums':
      return drumInstruments[instrumentName as keyof typeof drumInstruments];
    case 'bass':
      return bassInstruments[instrumentName as keyof typeof bassInstruments];
    case 'chords':
      return chordInstruments[instrumentName as keyof typeof chordInstruments];
    case 'melody':
      return melodyInstruments[instrumentName as keyof typeof melodyInstruments];
    default:
      return null;
  }
};
