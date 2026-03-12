import React, { useState } from 'react';
import { Track, NoteEvent } from '../types';
import { useStore } from '../store/useStore';

interface PianoRollProps {
  track: Track;
}

const PianoRoll: React.FC<PianoRollProps> = ({ track }) => {
  const { setNoteActive, setNotePitch, setNoteVelocity, currentStep } = useStore();
  const [selectedNote, setSelectedNote] = useState<NoteEvent | null>(null);

  // Define pitch range based on track type
  const getPitchRange = () => {
    switch (track.id) {
      case 'bass':
        return ['C1', 'C#1', 'D1', 'D#1', 'E1', 'F1', 'F#1', 'G1', 'G#1', 'A1', 'A#1', 'B1',
                'C2', 'C#2', 'D2', 'D#2', 'E2', 'F2', 'F#2', 'G2', 'G#2', 'A2', 'A#2', 'B2',
                'C3', 'C#3', 'D3', 'D#3', 'E3', 'F3', 'F#3', 'G3', 'G#3', 'A3', 'A#3', 'B3',
                'C4'];
      case 'chords':
        return ['C2', 'C#2', 'D2', 'D#2', 'E2', 'F2', 'F#2', 'G2', 'G#2', 'A2', 'A#2', 'B2',
                'C3', 'C#3', 'D3', 'D#3', 'E3', 'F3', 'F#3', 'G3', 'G#3', 'A3', 'A#3', 'B3',
                'C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4',
                'C5'];
      case 'melody':
        return ['C3', 'C#3', 'D3', 'D#3', 'E3', 'F3', 'F#3', 'G3', 'G#3', 'A3', 'A#3', 'B3',
                'C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4',
                'C5', 'C#5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5', 'A#5', 'B5',
                'C6'];
      default:
        return [];
    }
  };

  const pitchRange = getPitchRange();
  const steps = Array.from({ length: 16 }, (_, i) => i);

  const handleCellClick = (step: number, pitch: string) => {
    const existingNote = track.notes.find(n => n.step === step && n.pitch === pitch);
    
    if (existingNote) {
      setSelectedNote(existingNote);
    } else {
      // Add new note
      setNoteActive(track.id, step, true);
      setNotePitch(track.id, step, pitch);
      setNoteVelocity(track.id, step, 100);
    }
  };

  const handleNoteDelete = (note: NoteEvent) => {
    setNoteActive(track.id, note.step, false);
    setSelectedNote(null);
  };

  const handleVelocityChange = (note: NoteEvent, velocity: number) => {
    setNoteVelocity(track.id, note.step, velocity);
  };

  const getNoteAtPosition = (step: number, pitch: string): NoteEvent | undefined => {
    return track.notes.find(n => n.step === step && n.pitch === pitch);
  };

  const getNoteColor = (trackId: string): string => {
    switch (trackId) {
      case 'bass': return 'bg-green-600 hover:bg-green-700';
      case 'chords': return 'bg-orange-600 hover:bg-orange-700';
      case 'melody': return 'bg-blue-600 hover:bg-blue-700';
      default: return 'bg-gray-600 hover:bg-gray-700';
    }
  };

  return (
    <div className="bg-gray-800 rounded p-2">
      <div className="flex">
        {/* Pitch labels */}
        <div className="w-12 flex-shrink-0">
          {pitchRange.slice().reverse().map(pitch => (
            <div key={pitch} className="h-6 text-xs text-gray-400 pr-1 text-right">
              {pitch}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div className="flex-1">
          <div className="relative">
            {pitchRange.slice().reverse().map(pitch => (
              <div key={pitch} className="flex">
                {steps.map(step => {
                  const note = getNoteAtPosition(step, pitch);
                  const isSelected = selectedNote && selectedNote.step === step && selectedNote.pitch === pitch;
                  
                  return (
                    <div
                      key={`${step}-${pitch}`}
                      onClick={() => handleCellClick(step, pitch)}
                      className={`flex-1 h-6 border-r border-gray-700 cursor-pointer transition-colors ${
                        note
                          ? `${getNoteColor(track.id)} ${isSelected ? 'ring-2 ring-yellow-400' : ''}`
                          : 'bg-gray-700 hover:bg-gray-600'
                      } ${
                        currentStep === step ? 'ring-2 ring-blue-400 ring-inset' : ''
                      } ${
                        track.muted ? 'opacity-50' : ''
                      }`}
                      style={{
                        opacity: note ? (note.velocity / 127) * 0.7 + 0.3 : undefined
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Note Editor */}
      {selectedNote && (
        <div className="mt-4 p-3 bg-gray-700 rounded">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-sm font-medium">Note Editor</h4>
            <button
              onClick={() => handleNoteDelete(selectedNote)}
              className="text-red-400 hover:text-red-300 text-sm"
            >
              Delete
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400">Pitch:</label>
              <select
                value={selectedNote.pitch}
                onChange={(e) => {
                  setNotePitch(track.id, selectedNote.step, e.target.value);
                  setSelectedNote({ ...selectedNote, pitch: e.target.value });
                }}
                className="w-full bg-gray-600 text-white px-2 py-1 rounded text-sm"
              >
                {pitchRange.map(pitch => (
                  <option key={pitch} value={pitch}>{pitch}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="text-xs text-gray-400">Velocity: {selectedNote.velocity}</label>
              <input
                type="range"
                min="0"
                max="127"
                value={selectedNote.velocity}
                onChange={(e) => {
                  const velocity = parseInt(e.target.value);
                  handleVelocityChange(selectedNote, velocity);
                  setSelectedNote({ ...selectedNote, velocity });
                }}
                className="w-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PianoRoll;
