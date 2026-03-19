import React, { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { playbackEngine } from '../sequencer/playback';
import { Genre } from '../types';

const TransportBar: React.FC = () => {
  const {
    isPlaying,
    bpm,
    setBPM,
    key,
    scale,
    setKey,
    genre,
    setGenre,
    energy,
    setEnergy,
    loopEnabled,
    setLoop,
    setShowVariationPanel,
  } = useStore();

  const [audioInitialized, setAudioInitialized] = React.useState(false);

  // Sync BPM with playback engine
  useEffect(() => {
    if (audioInitialized) {
      playbackEngine.setBPM(bpm);
    }
  }, [bpm, audioInitialized]);

  const initializeAudio = async () => {
    if (!audioInitialized) {
      await playbackEngine.initialize();
      setAudioInitialized(true);
    }
  };

  const handlePlayToggle = async () => {
    try {
      await initializeAudio();
      if (isPlaying) {
        playbackEngine.stop();
      } else {
        await playbackEngine.start();
      }
    } catch (error) {
      console.error('Playback error:', error);
    }
  };

  const handleBPMChange = (newBPM: number) => {
    const value = Math.max(60, Math.min(200, newBPM));
    setBPM(value);
  };

  const handleLoopToggle = () => {
    const newLoopState = !loopEnabled;
    setLoop(newLoopState);
    if (audioInitialized) {
      playbackEngine.setLoop(newLoopState);
    }
  };

  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const genres: Genre[] = ['hip-hop', 'trap', 'lo-fi', 'house', 'pop'];

  return (
    <div className="bg-gray-900 border-b border-gray-800 px-4 py-3 sticky top-0 z-40">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {/* Play/Stop Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePlayToggle}
            className={`px-4 py-2 rounded font-semibold transition ${
              isPlaying
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isPlaying ? '⏹ Stop' : '▶ Play'}
          </button>

          <button
            onClick={handleLoopToggle}
            className={`px-3 py-2 rounded transition ${
              loopEnabled
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
            }`}
            title="Toggle loop"
          >
            🔁
          </button>
        </div>

        {/* BPM Control */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleBPMChange(bpm - 1)}
            className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-gray-300"
          >
            −
          </button>
          <div className="flex items-center gap-1">
            <span className="text-gray-400 text-sm">BPM:</span>
            <input
              type="number"
              min="60"
              max="200"
              value={bpm}
              onChange={(e) => handleBPMChange(parseInt(e.target.value) || 60)}
              className="w-16 px-2 py-1 bg-gray-800 border border-gray-600 rounded text-white text-center"
            />
          </div>
          <button
            onClick={() => handleBPMChange(bpm + 1)}
            className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-gray-300"
          >
            +
          </button>
        </div>

        {/* Key & Scale */}
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-sm">Key:</span>
          <select
            value={key}
            onChange={(e) => setKey(e.target.value, scale)}
            className="px-2 py-1 bg-gray-800 border border-gray-600 rounded text-white text-sm"
          >
            {notes.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <select
            value={scale}
            onChange={(e) => setKey(key, e.target.value as 'major' | 'minor')}
            className="px-2 py-1 bg-gray-800 border border-gray-600 rounded text-white text-sm"
          >
            <option value="major">Major</option>
            <option value="minor">Minor</option>
          </select>
        </div>

        {/* Genre */}
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-sm">Genre:</span>
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value as Genre)}
            className="px-2 py-1 bg-gray-800 border border-gray-600 rounded text-white text-sm"
          >
            {genres.map((g) => (
              <option key={g} value={g}>
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Energy Slider */}
        <div className="flex items-center gap-2 min-w-max">
          <span className="text-gray-400 text-sm">Energy:</span>
          <input
            type="range"
            min="1"
            max="100"
            value={energy}
            onChange={(e) => setEnergy(parseInt(e.target.value))}
            className="w-32 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <span className="text-gray-300 text-sm w-8 text-right">{energy}</span>
        </div>

        {/* Generate Beat */}
        <button
          onClick={() => setShowVariationPanel(true)}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded font-semibold transition"
        >
          Generate Beat
        </button>
      </div>
    </div>
  );
};

export default TransportBar;
