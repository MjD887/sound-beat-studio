import React, { useState, useEffect } from 'react';
import { Variation } from '../types';
import { useStore } from '../store/useStore';
import { generateVariations } from '../engine/generation';
import { playbackEngine } from '../sequencer/playback';

interface VariationPanelProps {
  onClose: () => void;
}

const VariationPanel: React.FC<VariationPanelProps> = ({ onClose }) => {
  const { bpm, key, scale, genre, energy, loadVariation } = useStore();
  const [variations, setVariations] = useState<Variation[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewingVariation, setPreviewingVariation] = useState<number | null>(null);

  useEffect(() => {
    generateBeatVariations();
  }, [bpm, key, scale, genre, energy]);

  const generateBeatVariations = async () => {
    setIsGenerating(true);
    
    try {
      const input = {
        bpm,
        key,
        scale,
        genre,
        energy
      };
      
      const newVariations = generateVariations(input);
      setVariations(newVariations);
    } catch (error) {
      console.error('Error generating variations:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePreview = async (variation: Variation) => {
    // Stop current playback
    playbackEngine.stop();
    
    // Store current state
    const originalState = useStore.getState().tracks;
    
    // Load variation for preview
    loadVariation(variation);
    setPreviewingVariation(variation.id);
    
    // Start playback
    await playbackEngine.start();
    
    // Auto-stop after 16 bars (32 seconds at 120 BPM)
    setTimeout(() => {
      playbackEngine.stop();
      loadVariation({ id: -1, tracks: originalState });
      setPreviewingVariation(null);
    }, 32000);
  };

  const handleLoad = (variation: Variation) => {
    playbackEngine.stop();
    loadVariation(variation);
    setPreviewingVariation(null);
    onClose();
  };

  const renderMiniDrumPattern = (variation: Variation) => {
    const drumTrack = variation.tracks.find(t => t.id === 'drums');
    if (!drumTrack || !drumTrack.drumPattern) return null;

    const rows = ['kick', 'snare', 'hihat-closed', 'hihat-open', 'clap'];
    
    return (
      <div className="space-y-1">
        {rows.slice(0, 3).map(row => (
          <div key={row} className="flex gap-1">
            {drumTrack.drumPattern![row as keyof typeof drumTrack.drumPattern]
              .slice(0, 8) // Show first 8 steps
              .map((active, step) => (
                <div
                  key={step}
                  className={`w-2 h-2 rounded-sm ${
                    active ? 'bg-amber-500' : 'bg-gray-600'
                  }`}
                />
              ))}
          </div>
        ))}
      </div>
    );
  };

  if (isGenerating) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Generating variations...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-4">
        {variations.map((variation) => (
          <div
            key={variation.id}
            className={`bg-gray-800 rounded-lg p-4 border-2 transition-colors ${
              previewingVariation === variation.id
                ? 'border-blue-500'
                : 'border-gray-700'
            }`}
          >
            <h3 className="text-lg font-medium mb-3">Variation {variation.id}</h3>
            
            {/* Mini drum pattern preview */}
            <div className="mb-4 bg-gray-900 rounded p-2">
              {renderMiniDrumPattern(variation)}
            </div>
            
            {/* Controls */}
            <div className="space-y-2">
              <button
                onClick={() => handlePreview(variation)}
                disabled={previewingVariation === variation.id}
                className={`w-full py-2 px-3 rounded text-sm font-medium transition-colors ${
                  previewingVariation === variation.id
                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {previewingVariation === variation.id ? 'Previewing...' : 'Preview'}
              </button>
              
              <button
                onClick={() => handleLoad(variation)}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded text-sm font-medium transition-colors"
              >
                Load
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 flex justify-center">
        <button
          onClick={generateBeatVariations}
          disabled={isGenerating}
          className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white px-6 py-2 rounded font-medium transition-colors"
        >
          {isGenerating ? 'Generating...' : 'Regenerate All'}
        </button>
      </div>
    </div>
  );
};

export default VariationPanel;
