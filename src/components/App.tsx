import React from 'react';
import TransportBar from './TransportBar';
import Sequencer from './Sequencer';
import VariationPanel from './VariationPanel';
import { useStore } from '../store/useStore';

const App: React.FC = () => {
  const { showVariationPanel, setShowVariationPanel } = useStore();

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <div className="flex flex-col h-screen">
        {/* Transport Bar */}
        <TransportBar />
        
        {/* Main Sequencer */}
        <div className="flex-1 overflow-auto">
          <Sequencer />
        </div>
        
        {/* Variation Panel */}
        {showVariationPanel && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-gray-900 rounded-lg p-6 max-w-6xl w-full max-h-[80vh] overflow-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Generate Beat Variations</h2>
                <button
                  onClick={() => setShowVariationPanel(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              <VariationPanel onClose={() => setShowVariationPanel(false)} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
