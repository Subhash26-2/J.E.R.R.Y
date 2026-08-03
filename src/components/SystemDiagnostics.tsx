import React, { useState, useEffect } from 'react';
import { Cpu, Server, Wrench, Shield, Terminal, RefreshCw, CheckCircle2, Play } from 'lucide-react';
import { SystemInfo } from '../types';
import { soundFX } from '../utils/audioEffects';

interface SystemDiagnosticsProps {
  onExecuteTool?: (toolName: string) => void;
}

export const SystemDiagnostics: React.FC<SystemDiagnosticsProps> = ({ onExecuteTool }) => {
  const [sysInfo, setSysInfo] = useState<SystemInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDiagnostics = async () => {
    soundFX.playBeep();
    setLoading(true);
    try {
      const res = await fetch('/api/system-info');
      const data = await res.json();
      setSysInfo(data);
    } catch (e) {
      console.error('Failed to fetch system info:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiagnostics();
  }, []);

  return (
    <div className="hud-panel rounded-xl p-4 border border-cyan-500/30 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-cyan-500/20">
        <div className="flex items-center gap-2">
          <Server className="w-5 h-5 text-cyan-400" />
          <h3 className="font-orbitron font-semibold text-xs sm:text-sm text-cyan-200 uppercase tracking-wider">
            J.E.R.R.Y. MCP CORE (BY SR)
          </h3>
        </div>
        <button
          onClick={fetchDiagnostics}
          disabled={loading}
          className="p-1.5 text-cyan-400 hover:text-white bg-slate-900 border border-cyan-500/30 rounded hover:bg-cyan-950 transition-colors cursor-pointer"
          title="Refresh Diagnostics"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-2 font-mono-tech text-xs">
        <div className="bg-slate-900/90 p-2.5 rounded border border-cyan-500/20 flex flex-col gap-1">
          <span className="text-slate-400 text-[10px]">CORE ARCHITECTURE</span>
          <span className="text-cyan-300 font-bold truncate">
            {sysInfo ? sysInfo.system : 'J.E.R.R.Y. Core v4.0 (by SR)'}
          </span>
        </div>

        <div className="bg-slate-900/90 p-2.5 rounded border border-cyan-500/20 flex flex-col gap-1">
          <span className="text-slate-400 text-[10px]">MCP SERVER PROTOCOL</span>
          <span className="text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            ONLINE (FastMCP SSE)
          </span>
        </div>

        <div className="bg-slate-900/90 p-2.5 rounded border border-cyan-500/20 flex flex-col gap-1">
          <span className="text-slate-400 text-[10px]">ARC REACTOR POWER</span>
          <span className="text-cyan-300 font-bold">
            {sysInfo?.arcReactor?.powerOutput || '99.2%'}
          </span>
        </div>

        <div className="bg-slate-900/90 p-2.5 rounded border border-cyan-500/20 flex flex-col gap-1">
          <span className="text-slate-400 text-[10px]">CORE TEMP</span>
          <span className="text-cyan-300 font-bold">
            {sysInfo?.arcReactor?.coreTemp || '32.6 °C'}
          </span>
        </div>
      </div>

      {/* Registered MCP Tools List */}
      <div className="mt-1">
        <div className="flex items-center justify-between mb-2 font-orbitron text-xs text-cyan-300">
          <div className="flex items-center gap-1.5">
            <Wrench className="w-3.5 h-3.5" />
            <span>REGISTERED MCP TOOLS ({sysInfo?.mcpTools?.length || 7})</span>
          </div>
          <span className="text-[10px] text-cyan-400/60 font-mono-tech">CLICK TO EXECUTE</span>
        </div>

        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {(
            sysInfo?.mcpTools || [
              { name: 'get_world_news', description: 'Global headlines RSS aggregator' },
              { name: 'get_world_finance_news', description: 'Financial markets news aggregator' },
              { name: 'search_topic_news', description: 'Dynamic search news for custom topics' },
              { name: 'open_world_monitor', description: 'Interactive visual satellite world monitor' },
              { name: 'open_finance_world_monitor', description: 'Interactive financial market monitor' },
              { name: 'get_system_info', description: 'Host system diagnostics' },
              { name: 'get_current_time', description: 'ISO 8601 current timestamp' },
            ]
          ).map((tool) => (
            <div
              key={tool.name}
              onClick={() => {
                soundFX.playBeep();
                onExecuteTool?.(tool.name);
              }}
              className="p-2 bg-slate-950/80 rounded border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900/90 flex items-center justify-between cursor-pointer group transition-colors"
            >
              <div>
                <span className="font-mono-tech font-bold text-xs text-cyan-300 group-hover:text-cyan-100 flex items-center gap-1.5">
                  <Play className="w-2.5 h-2.5 text-cyan-400 group-hover:translate-x-0.5 transition-transform" />
                  {tool.name}
                </span>
                <span className="text-[11px] text-slate-400 line-clamp-1">
                  {tool.description}
                </span>
              </div>
              <Terminal className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-400 flex-shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
