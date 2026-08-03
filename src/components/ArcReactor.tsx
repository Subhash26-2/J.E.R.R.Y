import React, { useState } from 'react';
import { Zap, ShieldCheck, Activity, Cpu } from 'lucide-react';
import { soundFX } from '../utils/audioEffects';

interface ArcReactorProps {
  isSpeaking?: boolean;
  isProcessing?: boolean;
  theme?: string;
}

export const ArcReactor: React.FC<ArcReactorProps> = ({ isSpeaking = false, isProcessing = false, theme = 'cyan' }) => {
  const [coreMode, setCoreMode] = useState<'STABLE' | 'OVERDRIVE' | 'STEALTH' | 'CHARGING'>('STABLE');

  const cycleCoreMode = () => {
    soundFX.playArcPulse();
    if (coreMode === 'STABLE') setCoreMode('OVERDRIVE');
    else if (coreMode === 'OVERDRIVE') setCoreMode('CHARGING');
    else if (coreMode === 'CHARGING') setCoreMode('STEALTH');
    else setCoreMode('STABLE');
  };

  const isOverdrive = coreMode === 'OVERDRIVE';
  const isCharging = coreMode === 'CHARGING';
  const isStealth = coreMode === 'STEALTH';

  // Dynamic colors based on mode
  let strokeColor = '#06b6d4';
  let glowColor = 'bg-cyan-400/50 shadow-[0_0_60px_rgba(6,182,212,0.9)]';

  if (isOverdrive) {
    strokeColor = '#f59e0b';
    glowColor = 'bg-amber-500/50 shadow-[0_0_60px_rgba(245,158,11,0.9)]';
  } else if (isCharging) {
    strokeColor = '#10b981';
    glowColor = 'bg-emerald-400/50 shadow-[0_0_60px_rgba(16,185,129,0.9)]';
  } else if (isStealth) {
    strokeColor = '#a855f7';
    glowColor = 'bg-purple-500/40 shadow-[0_0_40px_rgba(168,85,247,0.7)]';
  }

  return (
    <div className="relative flex flex-col items-center justify-center p-4">
      <div 
        onClick={cycleCoreMode}
        className="relative cursor-pointer group flex items-center justify-center w-56 h-56 sm:w-64 sm:h-64 select-none"
        title="Click to cycle J.E.R.R.Y. Core Modes (STABLE → OVERDRIVE → CHARGING → STEALTH)"
      >
        {/* Outer Glow Halo */}
        <div className={`absolute inset-0 rounded-full transition-all duration-500 blur-xl opacity-60 ${glowColor}`} />

        {/* J.E.R.R.Y. Core SVG Graphics */}
        <svg 
          viewBox="0 0 200 200" 
          className="w-full h-full relative z-10 drop-shadow-[0_0_12px_rgba(6,182,212,0.6)]"
        >
          {/* Outer Ring Segment 1 */}
          <circle 
            cx="100" 
            cy="100" 
            r="92" 
            fill="none" 
            stroke={strokeColor} 
            strokeWidth="1.5" 
            strokeDasharray="12 8 4 8"
            className="animate-spin-slow opacity-80"
          />

          {/* Outer Ring Segment 2 (Reverse) */}
          <circle 
            cx="100" 
            cy="100" 
            r="84" 
            fill="none" 
            stroke={isOverdrive ? '#ef4444' : isCharging ? '#34d399' : '#38bdf8'} 
            strokeWidth="2" 
            strokeDasharray="30 15 10 15"
            className="animate-spin-reverse opacity-90"
          />

          {/* Core Housing Ring */}
          <circle 
            cx="100" 
            cy="100" 
            r="68" 
            fill="#030712" 
            stroke={strokeColor} 
            strokeWidth="4" 
          />

          {/* 10 Copper Coil Nodes */}
          {Array.from({ length: 10 }).map((_, i) => {
            const angle = (i * 36) * (Math.PI / 180);
            const x = 100 + 68 * Math.cos(angle);
            const y = 100 + 68 * Math.sin(angle);
            return (
              <g key={i}>
                <line 
                  x1="100" 
                  y1="100" 
                  x2={x} 
                  y2={y} 
                  stroke={strokeColor} 
                  strokeWidth="2.5" 
                  opacity="0.65"
                />
                <circle 
                  cx={x} 
                  cy={y} 
                  r="4" 
                  fill={strokeColor} 
                />
              </g>
            );
          })}

          {/* Inner Triangular Energy Chamber */}
          <polygon 
            points="100,45 148,128 52,128" 
            fill="none" 
            stroke={isOverdrive ? '#fbbf24' : strokeColor} 
            strokeWidth="3.5" 
            className="animate-spin-slow origin-center opacity-90"
          />

          <polygon 
            points="100,155 52,72 148,72" 
            fill="none" 
            stroke={isOverdrive ? '#ef4444' : '#38bdf8'} 
            strokeWidth="2" 
            className="animate-spin-reverse origin-center opacity-80"
          />

          {/* Core Light Center */}
          <circle 
            cx="100" 
            cy="100" 
            r="28" 
            fill={strokeColor} 
            className="animate-reactor-pulse"
          />

          <circle 
            cx="100" 
            cy="100" 
            r="16" 
            fill="#ffffff" 
          />
        </svg>

        {/* Center Text HUD readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none text-center">
          <span className="font-orbitron font-extrabold text-xs sm:text-sm tracking-widest text-cyan-200 drop-shadow-[0_0_8px_rgba(6,182,212,0.9)]">
            {isSpeaking ? 'SPEAKING' : isProcessing ? 'THINKING' : `J.E.R.R.Y.`}
          </span>
          <span className="font-mono-tech text-[10px] text-cyan-400/90 tracking-wider mt-0.5 uppercase">
            {coreMode} CORE
          </span>
          <span className="font-mono-tech text-[9px] text-cyan-300/60 tracking-tighter">
            BY SR
          </span>
        </div>
      </div>

      {/* Reactor Stats bar */}
      <div className="mt-4 flex items-center gap-3 bg-slate-900/90 border border-cyan-500/30 px-4 py-1.5 rounded-full font-mono-tech text-xs text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.15)]">
        <div className="flex items-center gap-1.5">
          <Zap className={`w-3.5 h-3.5 ${isOverdrive ? 'text-amber-400 animate-bounce' : 'text-cyan-400'}`} />
          <span>{isOverdrive ? '4.8 GW' : isCharging ? '5.2 GW' : isStealth ? '1.1 GW' : '3.6 GW'}</span>
        </div>
        <span className="text-cyan-800">|</span>
        <div className="flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          <span>{isOverdrive ? '54°C' : isCharging ? '41°C' : '28°C'}</span>
        </div>
        <span className="text-cyan-800">|</span>
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-emerald-300 font-bold">{coreMode}</span>
        </div>
      </div>
    </div>
  );
};
