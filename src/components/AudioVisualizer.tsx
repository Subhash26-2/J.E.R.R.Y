import React from 'react';

interface AudioVisualizerProps {
  isActive: boolean;
  label?: string;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ isActive, label = "VOICE INPUT" }) => {
  return (
    <div className="flex flex-col items-center gap-2 p-3 bg-slate-900/60 border border-cyan-500/20 rounded-xl">
      <div className="flex items-center justify-between w-full px-2">
        <span className="font-mono-tech text-[11px] text-cyan-400 tracking-wider flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-cyan-400 animate-ping' : 'bg-slate-600'}`} />
          {label}
        </span>
        <span className="font-mono-tech text-[10px] text-cyan-500/80">
          {isActive ? 'RECORDING / ACTIVE' : 'IDLE'}
        </span>
      </div>

      {/* Wave Equalizer Bars */}
      <div className="flex items-end justify-center gap-1.5 h-10 w-full px-4 py-1">
        {Array.from({ length: 16 }).map((_, i) => {
          // Dynamic height when active
          const randomHeight = isActive ? Math.floor(20 + Math.random() * 80) : 15;
          return (
            <div
              key={i}
              className={`w-1.5 rounded-t-sm transition-all duration-150 ${
                isActive 
                  ? 'bg-gradient-to-t from-cyan-600 via-cyan-400 to-sky-200 shadow-[0_0_8px_rgba(6,182,212,0.7)]' 
                  : 'bg-slate-800'
              }`}
              style={{
                height: `${randomHeight}%`,
                animationDelay: `${i * 0.05}s`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
