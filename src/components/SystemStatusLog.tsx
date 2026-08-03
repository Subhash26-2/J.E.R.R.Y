import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Activity, Wifi, Zap, Cpu } from 'lucide-react';

interface LogEntry {
  id: string;
  time: string;
  type: 'INFO' | 'SYNC' | 'LATENCY' | 'ENERGY' | 'WARN';
  message: string;
}

const LOG_TEMPLATES = [
  { type: 'SYNC', msg: 'Neural link sync complete • 100% coherence' },
  { type: 'LATENCY', msg: 'Satellite orbital ping: 12ms (Geostationary Grid #4)' },
  { type: 'ENERGY', msg: 'Arc Core energy output stabilized at 3.6 GW' },
  { type: 'INFO', msg: 'MCP protocol fast-SSE handshake active' },
  { type: 'SYNC', msg: 'RSS global feed index refreshed (4 channels)' },
  { type: 'LATENCY', msg: 'Quantum network latency jitter: < 0.8ms' },
  { type: 'ENERGY', msg: 'Coolant circulation temp nominal at 32.6 °C' },
  { type: 'INFO', msg: 'SR executive authorization level verified: LEVEL 5' },
  { type: 'SYNC', msg: 'Speech synthesis engine voice cache updated' },
  { type: 'WARN', msg: 'Solar flare activity detected • Adjusting shielding' },
];

export const SystemStatusLog: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'init-1',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type: 'INFO',
      message: 'J.E.R.R.Y. System Status Monitor initialized by SR',
    },
    {
      id: 'init-2',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type: 'SYNC',
      message: 'Neural Link established • Fast-SSE connection active',
    },
  ]);

  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const randomTemplate = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
      const newEntry: LogEntry = {
        id: `log-${Date.now()}-${Math.random()}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        type: randomTemplate.type as any,
        message: randomTemplate.msg,
      };

      setLogs((prev) => [...prev.slice(-25), newEntry]);
    }, 2800);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const getTypeStyle = (type: LogEntry['type']) => {
    switch (type) {
      case 'SYNC':
        return 'text-cyan-400 border-cyan-500/30 bg-cyan-950/60';
      case 'LATENCY':
        return 'text-emerald-400 border-emerald-500/30 bg-emerald-950/60';
      case 'ENERGY':
        return 'text-amber-400 border-amber-500/30 bg-amber-950/60';
      case 'WARN':
        return 'text-rose-400 border-rose-500/30 bg-rose-950/60';
      default:
        return 'text-sky-300 border-sky-500/30 bg-slate-900/60';
    }
  };

  return (
    <div className="hud-panel rounded-xl p-3 border border-cyan-500/30 flex flex-col gap-2">
      <div className="flex items-center justify-between pb-2 border-b border-cyan-500/20">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400 animate-pulse" />
          <h4 className="font-orbitron font-semibold text-xs text-cyan-200 tracking-wider uppercase">
            SYSTEM STATUS LOG
          </h4>
        </div>
        <div className="flex items-center gap-2 font-mono-tech text-[10px] text-cyan-400/80">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>LIVE HUD STREAM</span>
        </div>
      </div>

      {/* Terminal Scrolling Log */}
      <div
        ref={logContainerRef}
        className="h-28 overflow-y-auto space-y-1.5 pr-1 font-mono-tech text-[11px] no-scrollbar"
      >
        {logs.map((log) => (
          <div key={log.id} className="flex items-start gap-2 leading-tight">
            <span className="text-slate-500 text-[10px] shrink-0">{log.time}</span>
            <span className={`px-1.5 py-0.2 rounded border text-[9px] font-bold shrink-0 ${getTypeStyle(log.type)}`}>
              {log.type}
            </span>
            <span className="text-slate-300 truncate">{log.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
