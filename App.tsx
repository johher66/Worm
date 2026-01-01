
import React, { useState, useEffect } from 'react';
import WormCanvas from './components/WormCanvas';
import Controls from './components/Controls';
import { GameConfig, SimulationState } from './types';
import { DEFAULT_THEMES } from './constants';
import { generateTheme } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<SimulationState>(SimulationState.IDLE);
  const [config, setConfig] = useState<GameConfig>({
    speedFactor: 5,
    colorCount: 5,
    currentTheme: DEFAULT_THEMES[0]
  });
  const [isGeneratingTheme, setIsGeneratingTheme] = useState(false);
  const [key, setKey] = useState(0);

  const handleStart = () => {
    setState(SimulationState.RUNNING);
  };

  const handleReset = () => {
    setState(SimulationState.IDLE);
    setKey(prev => prev + 1);
  };

  const handleConfigChange = (newConfig: Partial<GameConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  };

  const handleGeminiTheme = async (prompt: string) => {
    setIsGeneratingTheme(true);
    const theme = await generateTheme(prompt);
    setConfig(prev => ({ ...prev, currentTheme: theme }));
    setIsGeneratingTheme(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col lg:flex-row items-center justify-center p-4 md:p-12 gap-12 overflow-y-auto">
      {/* 9:16 Visualizer Container */}
      <div className="relative w-full max-w-[360px] md:max-w-[420px] aspect-[9/16] bg-black rounded-[2.5rem] overflow-hidden shadow-[0_0_80px_rgba(0,0,0,1)] border-[8px] border-neutral-900 flex items-center justify-center ring-1 ring-white/5">
        <WormCanvas 
          key={key}
          state={state} 
          config={config} 
          onComplete={() => setState(SimulationState.COMPLETED)}
        />
        
        {/* Overlay: Start Screen */}
        {state === SimulationState.IDLE && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-20 backdrop-blur-md">
            <div className="text-center p-8 animate-in fade-in zoom-in duration-500">
              <div className="w-20 h-20 bg-gradient-to-tr from-cyan-500 to-purple-500 rounded-3xl rotate-12 mx-auto mb-8 shadow-2xl shadow-cyan-500/20" />
              <h1 className="text-4xl font-black tracking-tighter mb-2 bg-clip-text text-transparent bg-gradient-to-b from-white to-neutral-400">
                WORM FILL
              </h1>
              <p className="text-xs text-neutral-500 uppercase tracking-[0.3em] mb-12">Infinite Pathing</p>
              
              <button 
                onClick={handleStart}
                className="group relative px-12 py-5 bg-white text-black font-black rounded-2xl hover:scale-105 transition-all duration-300 overflow-hidden shadow-xl"
              >
                <span className="relative z-10 text-lg">START SIMULATION</span>
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              </button>
            </div>
          </div>
        )}

        {/* Overlay: Completed Screen */}
        {state === SimulationState.COMPLETED && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-30 animate-in fade-in duration-700 backdrop-blur-xl">
            <div className="text-center">
              <div className="text-6xl mb-6">✨</div>
              <h2 className="text-4xl font-black text-white mb-2 tracking-tighter">SCREEN FILLED</h2>
              <p className="text-neutral-500 mb-12 text-sm uppercase tracking-widest px-8">Every pixel has been intelligently consumed.</p>
              <button 
                onClick={handleReset}
                className="px-12 py-4 bg-neutral-800 border border-neutral-700 text-white font-black rounded-2xl hover:bg-neutral-700 hover:border-neutral-600 transition-all duration-300 shadow-2xl"
              >
                RESTART PATH
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sidebar: Control Panel */}
      <div className="w-full max-w-md flex flex-col gap-6 bg-neutral-900/40 p-10 rounded-[2.5rem] border border-white/5 backdrop-blur-3xl shadow-2xl">
        <Controls 
          config={config} 
          onConfigChange={handleConfigChange} 
          onGenerateTheme={handleGeminiTheme}
          isGenerating={isGeneratingTheme}
          isStarted={state !== SimulationState.IDLE}
          onReset={handleReset}
        />
        
        <div className="mt-6 pt-8 border-t border-white/5">
          <div className="flex items-start gap-4">
            <div className="w-2 h-2 rounded-full bg-cyan-500 mt-1 animate-pulse" />
            <div>
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2">Algorithm: Warnsdorff DFS</h3>
              <p className="text-[11px] text-neutral-500 leading-relaxed font-medium">
                The worm uses a heuristic search to prioritize cells with the fewest onward moves. This "edge-fill" behavior creates a highly efficient Hamiltonian path that covers the 9:16 grid without ever crossing its own body.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
