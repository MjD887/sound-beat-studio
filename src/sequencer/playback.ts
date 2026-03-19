import * as Tone from 'tone';
import { useStore } from '../store/useStore';
import { getInstrumentFactory } from './instruments';
import { TrackType } from '../types';

class PlaybackEngine {
  private sequencer: Tone.Sequence | null = null;
  private instruments: Map<string, any> = new Map();
  private isInitialized = false;

  async initialize() {
    if (this.isInitialized) return;
    
    try {
      // Start audio context - must happen before creating instruments
      await Tone.start();
      
      // Verify audio context is actually running
      if (Tone.Context.getContext().state !== 'running') {
        console.warn('Audio context not running, waiting...');
        // Wait for context to be ready
        await new Promise(resolve => setTimeout(resolve, 100));
        if (Tone.Context.getContext().state !== 'running') {
          throw new Error('Audio context failed to start');
        }
      }
      
      // Create instruments while audio context is active
      this.setupInstruments();
      
      // Create sequencer
      this.setupSequencer();
      
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
      this.isInitialized = false;
      throw error;
    }
  }

  private setupInstruments() {
    const state = useStore.getState();
    
    // Clear existing instruments
    this.instruments.forEach(instrument => instrument.dispose());
    this.instruments.clear();

    // Create instruments for each track
    state.tracks.forEach(track => {
      if (track.id === 'drums' && track.drumPattern) {
        // Create individual drum instruments for each row
        Object.keys(track.drumPattern).forEach(row => {
          const factory = getInstrumentFactory(track.id, row);
          if (factory) {
            const instrument = factory();
            this.instruments.set(`drums-${row}`, instrument);
          }
        });
      } else {
        // Create single instrument for non-drum tracks
        const factory = getInstrumentFactory(track.id, track.instrument);
        if (factory) {
          const instrument = factory();
          this.instruments.set(`${track.id}-${track.instrument}`, instrument);
        }
      }
    });
  }

  private setupSequencer() {
    if (this.sequencer) {
      this.sequencer.dispose();
    }

    this.sequencer = new Tone.Sequence(
      (time, step) => {
        this.playStep(step, time);
      },
      Array.from({ length: 16 }, (_, i) => i),
      '16n'
    );

    this.sequencer.loop = true;
    (this.sequencer as any).loopEnd = '1m';
    
    // Don't start the sequencer here - it will be started when transport starts
  }

  private playStep(step: number, time: Tone.Unit.Time) {
    const state = useStore.getState();
    
    // Update current step in store
    useStore.getState().setCurrentStep(step as number);

    // Play each track
    state.tracks.forEach(track => {
      if (track.muted) return;

      if (track.id === 'drums' && track.drumPattern) {
        this.playDrums(track, step, time);
      } else if (track.notes) {
        this.playNotes(track, step, time);
      }
    });
  }

  private playDrums(track: any, step: number, time: Tone.Unit.Time) {
    const drumPattern = track.drumPattern;
    const volume = track.volume / 100;

    Object.entries(drumPattern).forEach(([row, pattern]) => {
      if (Array.isArray(pattern) && pattern[step]) {
        const instrument = this.instruments.get(`drums-${row}`);
        if (instrument) {
          // Set volume for this hit
          if ('volume' in instrument) {
            (instrument as any).volume.value = Tone.gainToDb(volume);
          }
          
          // Trigger the drum sound
          if (row === 'kick') {
            (instrument as Tone.MembraneSynth).triggerAttackRelease('C1', '8n', time);
          } else if (row === 'snare' || row === 'clap') {
            (instrument as Tone.NoiseSynth).triggerAttackRelease('8n', time);
          } else {
            (instrument as Tone.MetalSynth).triggerAttackRelease('C5', '32n', time);
          }
        }
      }
    });
  }

  private playNotes(track: any, step: number, time: Tone.Unit.Time) {
    const notes = track.notes.filter((note: any) => note.step === step && note.active);
    const volume = track.volume / 100;
    
    const instrument = this.instruments.get(`${track.id}-${track.instrument}`);
    if (!instrument) return;

    // Set volume
    if ('volume' in instrument) {
      (instrument as any).volume.value = Tone.gainToDb(volume);
    }

    notes.forEach((note: any) => {
      const velocity = note.velocity / 127;
      const duration = this.getDurationInSeconds(note.duration);
      
      if (track.id === 'chords') {
        // For chords, split the pitch string into multiple notes
        const pitches = note.pitch.includes(',') 
          ? note.pitch.split(',').map((p: string) => p.trim())
          : [note.pitch];
        
        (instrument as Tone.PolySynth).triggerAttackRelease(pitches, duration, time, velocity);
      } else {
        (instrument as Tone.Synth).triggerAttackRelease(note.pitch, duration, time, velocity);
      }
    });
  }

  private getDurationInSeconds(duration: number): Tone.Unit.Time {
    // Convert duration in sixteenth notes to seconds
    return `${duration}n`;
  }

  async start() {
    if (!this.isInitialized) {
      await this.initialize();
    }
    
    try {
      // Ensure audio context is running before starting
      if (Tone.Context.getContext().state !== 'running') {
        await Tone.start();
      }
      
      // Get state
      const state = useStore.getState();
      
      // Set BPM first
      this.setBPM(state.bpm);
      
      // Cancel any pending Transport events
      Tone.Transport.cancel();
      
      // Ensure Transport and sequencer are fully stopped
      Tone.Transport.stop();
      if (this.sequencer && this.sequencer.state === 'started') {
        this.sequencer.stop();
      }
      
      // Reset position
      Tone.Transport.position = 0;
      
      // Start sequencer at the Transport's current time (synchronized)
      if (this.sequencer) {
        // Use Transport.now() to ensure proper timing synchronization
        this.sequencer.start(Tone.Transport.now());
      }
      
      // Start the Transport - this triggers the sequencer
      if (Tone.Transport.state !== 'started') {
        Tone.Transport.start();
      }
      
      useStore.getState().setPlaying(true);
    } catch (error) {
      console.error('Failed to start playback:', error);
      useStore.getState().setPlaying(false);
      throw error;
    }
  }

  stop() {
    try {
      // Stop sequencer first
      if (this.sequencer && this.sequencer.state === 'started') {
        this.sequencer.stop();
      }
      
      // Stop and reset Transport
      if (Tone.Transport.state === 'started') {
        Tone.Transport.stop();
      }
      Tone.Transport.position = 0;
      
      // Update store
      useStore.getState().setPlaying(false);
      useStore.getState().setCurrentStep(0);
    } catch (error) {
      console.error('Error stopping playback:', error);
    }
  }

  setBPM(bpm: number) {
    Tone.Transport.bpm.value = bpm;
  }

  setLoop(enabled: boolean) {
    if (this.sequencer) {
      this.sequencer.loop = enabled;
    }
    useStore.getState().loopEnabled = enabled;
  }

  updateInstrument(trackId: TrackType, instrumentName: string) {
    // Dispose old instrument
    this.instruments.forEach((instrument, key) => {
      if (key.startsWith(`${trackId}-`)) {
        instrument.dispose();
        this.instruments.delete(key);
      }
    });

    // Create new instrument
    const factory = getInstrumentFactory(trackId, instrumentName);
    if (factory) {
      const instrument = factory();
      this.instruments.set(`${trackId}-${instrumentName}`, instrument);
    }
  }

  dispose() {
    if (this.sequencer) {
      this.sequencer.dispose();
      this.sequencer = null;
    }
    
    this.instruments.forEach(instrument => instrument.dispose());
    this.instruments.clear();
    
    Tone.Transport.stop();
    this.isInitialized = false;
  }
}

export const playbackEngine = new PlaybackEngine();
