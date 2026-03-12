import React from 'react';
import { Track, DrumRow } from '../types';
import { useStore } from '../store/useStore';

interface DrumEditorProps {
  track: Track;
}

const DrumEditor: React.FC<DrumEditorProps> = ({ track }) => {
  const { toggleDrumStep, currentStep } = useStore();
  
  const drumRows: DrumRow[] = ['kick', 'snare', 'hihat-closed', 'hihat-open', 'clap'];
  const rowLabels = {
    'kick': 'Kick',
    'snare': 'Snare',
    'hihat-closed': 'Hi-Hat',
    'hihat-open': 'Hi-Hat Open',
    'clap': 'Clap'
  };

  if (!track.drumPattern) return null;

  return (
    <div className="bg-gray-800 rounded p-2">
      <div className="space-y-1">
        {drumRows.map(row => (
          <div key={row} className="flex items-center">
            <div className="w-20 text-xs text-gray-400 pr-2 text-right">
              {rowLabels[row]}
            </div>
            <div className="flex flex-1">
              {Array.from({ length: 16 }, (_, step) => (
                <button
                  key={step}
                  onClick={() => toggleDrumStep(row, step)}
                  className={`flex-1 h-8 border-r border-gray-700 text-xs transition-colors ${
                    track.drumPattern![row][step]
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-gray-700 hover:bg-gray-600'
                  } ${
                    currentStep === step
                      ? 'ring-2 ring-blue-400 ring-inset'
                      : ''
                  } ${
                    track.muted ? 'opacity-50' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DrumEditor;
