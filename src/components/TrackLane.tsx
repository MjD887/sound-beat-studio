import React from 'react';
import { Track } from '../types';
import { useStore } from '../store/useStore';
import DrumEditor from './DrumEditor';
import PianoRoll from './PianoRoll';
import InstrumentSelector from './InstrumentSelector';

interface TrackLaneProps {
  track: Track;
}

const TrackLane: React.FC<TrackLaneProps> = ({ track }) => {
  const {
    setTrackMuted,
    setTrackVolume,
    setTrackInstrument,
    currentStep,
  } = useStore();

  const handleMuteToggle = () => {
    setTrackMuted(track.id, !track.muted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTrackVolume(track.id, parseInt(e.target.value));
  };

  const handleInstrumentChange = (instrument: string) => {
    setTrackInstrument(track.id, instrument);
  };

  return (
    <div className="flex items-center bg-gray-900 rounded-lg p-2">
      {/* Track Info and Controls */}
      <div className="w-32 flex-shrink-0 pr-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-200">{track.label}</span>
          <button
            onClick={handleMuteToggle}
            className={`px-2 py-1 text-xs rounded ${
              track.muted
                ? 'bg-red-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {track.muted ? 'Muted' : 'Mute'}
          </button>
        </div>
        
        <div className="mb-2">
          <InstrumentSelector
            trackType={track.id}
            currentInstrument={track.instrument}
            onInstrumentChange={handleInstrumentChange}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-400">Vol:</label>
          <input
            type="range"
            min="0"
            max="100"
            value={track.volume}
            onChange={handleVolumeChange}
            className="w-16"
          />
          <span className="text-xs text-gray-400 w-8">{track.volume}</span>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1">
        {track.id === 'drums' ? (
          <DrumEditor track={track} />
        ) : (
          <PianoRoll track={track} />
        )}
      </div>
    </div>
  );
};

export default TrackLane;
