import React from 'react';
import { TrackType } from '../types';

interface InstrumentSelectorProps {
  trackType: TrackType;
  currentInstrument: string;
  onInstrumentChange: (instrument: string) => void;
}

const InstrumentSelector: React.FC<InstrumentSelectorProps> = ({
  trackType,
  currentInstrument,
  onInstrumentChange,
}) => {
  const getInstruments = () => {
    switch (trackType) {
      case 'drums':
        return [
          { value: 'kick', label: 'Kick' },
          { value: 'snare', label: 'Snare' },
          { value: 'hihat-closed', label: 'Hi-Hat Closed' },
          { value: 'hihat-open', label: 'Hi-Hat Open' },
          { value: 'clap', label: 'Clap' },
        ];
      case 'bass':
        return [
          { value: 'synth-bass', label: 'Synth Bass' },
          { value: 'sub-bass', label: 'Sub Bass' },
          { value: 'electric-bass', label: 'Electric Bass' },
        ];
      case 'chords':
        return [
          { value: 'pad', label: 'Pad' },
          { value: 'piano', label: 'Piano' },
          { value: 'poly-synth', label: 'Poly Synth' },
        ];
      case 'melody':
        return [
          { value: 'synth-lead', label: 'Synth Lead' },
          { value: 'bell', label: 'Bell' },
          { value: 'pluck', label: 'Pluck' },
        ];
      default:
        return [];
    }
  };

  const instruments = getInstruments();

  return (
    <select
      value={currentInstrument}
      onChange={(e) => onInstrumentChange(e.target.value)}
      className="w-full bg-gray-700 text-white px-2 py-1 rounded text-sm"
    >
      {instruments.map(instrument => (
        <option key={instrument.value} value={instrument.value}>
          {instrument.label}
        </option>
      ))}
    </select>
  );
};

export default InstrumentSelector;
