
import React, { useState } from 'react';
import { DEFAULT_THEMES } from '../constants';
import { GameConfig } from '../types';

interface ControlsProps {
  config: GameConfig;
  onConfigChange: (newConfig: Partial<GameConfig>) => void;
  onGenerateTheme: (prompt: string) => void;
  isGenerating: boolean;
  isStarted: boolean;
  onReset: () => void;
}

const Controls: React.FC<ControlsProps> = ({ 
  config, 
  onConfigChange, 
  onGenerateTheme, 
  isGenerating,
  isStarted,
  onReset
}) => {
  const [themeInput, setThemeInput] = useState('');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl font-bold">Worm Settings</h2>
        {isStarted && (
          <button 
            onClick={onReset}
            className="text-xs font-bold text-red-500 hover:text-red-400 transition-colors underline"
          >
            RESET
          </button>
        )}
      </div>

      {/* Speed Slider */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <label className="text-neutral-400 font-medium">Growth Acceleration</label>
          <span className="text-cyan-400 font-bold">{config.speedFactor}x</span>
        </div>
        <input 
          type="range" 
          min="1" 
          max="10" 
          value={config.speedFactor} 
          onChange={(e) => onConfigChange({ speedFactor: parseInt(e.target.value) })}
          className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
      </div>

      {/* Colors Slider */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <label className="text-neutral-400 font-medium">Palette Richness</label>
          <span className="text-purple-400 font-bold">{config.colorCount} colors</span>
        </div>
        <input 
          type="range" 
          min="1" 
          max="5" 
          value={config.colorCount} 
          onChange={(e) => onConfigChange({ colorCount: parseInt(e.target.value) })}
          className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
        />
      </div>

      {/* Predefined Themes */}
      <div className="space-y-3">
        <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Presets</label>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_THEMES.map(theme => (
            <button
              key={theme.name}
              onClick={() => onConfigChange({ currentTheme: theme })}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                config.currentTheme.name === theme.name 
                ? 'bg-neutral-700 text-white ring-2 ring-neutral-500' 
                : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
              }`}
            >
              {theme.name}
            </button>
          ))}
        </div>
      </div>

      {/* Gemini AI Theme Gen */}
      <div className="space-y-3 mt-4">
        <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest">AI Theme Generator</label>
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="e.g., Toxic Slime, Deep Space..."
            value={themeInput}
            onChange={(e) => setThemeInput(e.target.value)}
            className="flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
          />
          <button 
            onClick={() => {
              if (themeInput.trim()) onGenerateTheme(themeInput);
            }}
            disabled={isGenerating || !themeInput.trim()}
            className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-neutral-800 disabled:text-neutral-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-lg shadow-cyan-900/20"
          >
            {isGenerating ? '...' : 'GENERATE'}
          </button>
        </div>
        <p className="text-[10px] text-neutral-600 italic">Powered by Gemini AI</p>
      </div>

      {/* Active Theme Display */}
      <div className="mt-4 p-4 bg-black/40 rounded-xl border border-neutral-800">
        <p className="text-xs text-neutral-500 mb-2 font-bold uppercase tracking-wider">Active Palette: {config.currentTheme.name}</p>
        <div className="flex gap-1 h-6">
          {config.currentTheme.colors.slice(0, config.colorCount).map((c, i) => (
            <div key={i} className="flex-1 rounded" style={{ backgroundColor: c }} title={c} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Controls;
