import React from 'react';
import { X, Globe, DollarSign, ExternalLink } from 'lucide-react';
import { MonitorType } from '../types';
import { soundFX } from '../utils/audioEffects';

interface WorldMonitorModalProps {
  monitorType: MonitorType;
  onClose: () => void;
  onSwitchType: (type: MonitorType) => void;
}

export const WorldMonitorModal: React.FC<WorldMonitorModalProps> = ({
  monitorType,
  onClose,
  onSwitchType,
}) => {
  if (monitorType === 'none') return null;

  const iframeUrl =
    monitorType === 'finance'
      ? 'https://finance.worldmonitor.app/'
      : 'https://worldmonitor.app/';

  const title =
    monitorType === 'finance'
      ? 'J.E.R.R.Y. BY SR — GLOBAL FINANCE MONITOR'
      : 'J.E.R.R.Y. BY SR — SATELLITE WORLD MONITOR';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-6 animate-fadeIn">
      <div className="w-full h-full max-w-7xl max-h-[92vh] hud-panel rounded-2xl flex flex-col overflow-hidden border-2 border-cyan-500/60 shadow-[0_0_50px_rgba(6,182,212,0.3)]">
        
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-slate-900/90 border-b border-cyan-500/40">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
            <h3 className="font-orbitron font-bold text-xs sm:text-base text-cyan-200 tracking-wider">
              {title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {/* Monitor Toggle Buttons */}
            <div className="flex bg-slate-950 p-1 rounded-lg border border-cyan-500/30 font-mono-tech text-xs">
              <button
                onClick={() => {
                  soundFX.playBeep();
                  onSwitchType('world');
                }}
                className={`px-3 py-1 rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                  monitorType === 'world'
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.5)]'
                    : 'text-cyan-300 hover:text-white'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>World</span>
              </button>
              <button
                onClick={() => {
                  soundFX.playBeep();
                  onSwitchType('finance');
                }}
                className={`px-3 py-1 rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                  monitorType === 'finance'
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Finance</span>
              </button>
            </div>

            <a
              href={iframeUrl}
              target="_blank"
              rel="noreferrer"
              className="p-2 text-cyan-300 hover:text-white bg-slate-800 rounded-lg border border-cyan-500/30 hover:border-cyan-400"
              title="Open in new window"
            >
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              onClick={() => {
                soundFX.playBeep();
                onClose();
              }}
              className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-rose-950/80 rounded-lg border border-slate-700 hover:border-rose-500 transition-colors cursor-pointer"
              title="Close Monitor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Iframe View */}
        <div className="relative flex-1 bg-slate-950 w-full h-full">
          <iframe
            src={iframeUrl}
            title={title}
            className="w-full h-full border-0"
            allow="geolocation; microphone; camera"
          />
        </div>

        {/* Modal Footer Bar */}
        <div className="px-4 py-2 bg-slate-950 border-t border-cyan-500/30 flex items-center justify-between text-[11px] font-mono-tech text-cyan-400">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            LIVE SATELLITE FEED ACTIVE
          </span>
          <span className="text-slate-400 hidden sm:inline">
            J.E.R.R.Y. Visual Integration • Built by SR
          </span>
        </div>
      </div>
    </div>
  );
};
