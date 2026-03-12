import React from 'react';
import { useStore } from '../store/useStore';
import TrackLane from './TrackLane';

const Sequencer: React.FC = () => {
  const { tracks, currentStep } = useStore();

  // Step numbers for header
  const stepNumbers = Array.from({ length: 16 }, (_, i) => i + 1);

  return (
    <div className="p-4 bg-gray-950">
      {/* Grid Header */}
      <div className="flex mb-2">
        <div className="w-32 flex-shrink-0"></div> {/* Space for track labels */}
        <div className="flex flex-1">
          {stepNumbers.map(step => (
            <div
              key={step}
              className={`flex-1 text-center text-xs text-gray-400 border-r border-gray-800 ${
                currentStep === step - 1 ? 'bg-blue-900 text-white' : ''
              }`}
            >
              {step}
            </div>
          ))}
        </div>
      </div>

      {/* Track Lanes */}
      <div className="space-y-2">
        {tracks.map(track => (
          <TrackLane key={track.id} track={track} />
        ))}
      </div>
    </div>
  );
};

export default Sequencer;
