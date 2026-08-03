import React, { useState, useEffect } from 'react';
import { ArcReactor } from './components/ArcReactor';
import { AudioVisualizer } from './components/AudioVisualizer';
import { SystemStatusLog } from './components/SystemStatusLog';
import { ExecutiveTasksPad } from './components/ExecutiveTasksPad';
import { ChatPanel } from './components/ChatPanel';
import { SystemDiagnostics } from './components/SystemDiagnostics';
import { WorldMonitorModal } from './components/WorldMonitorModal';
import { NeuralMemoryModal } from './components/NeuralMemoryModal';
import { AndroidInstallModal } from './components/AndroidInstallModal';
import { ChatMessage, MonitorType, ThemeType, PersonaType, MemorySlot, LocationData } from './types';
import { Globe, DollarSign, Activity, Palette, Volume2, VolumeX, Sparkles, MessageSquare, Cpu, CheckSquare, Navigation, MapPin, CloudSun, RefreshCw, Smartphone, Download } from 'lucide-react';
import { soundFX } from './utils/audioEffects';

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [monitorType, setMonitorType] = useState<MonitorType>('none');
  const [currentTime, setCurrentTime] = useState<string>('');
  const [theme, setTheme] = useState<ThemeType>('cyan');
  const [soundMuted, setSoundMuted] = useState(false);
  const [mobileTab, setMobileTab] = useState<'chat' | 'core' | 'tasks'>('chat');
  
  // Elite Upgrades State
  const [persona, setPersona] = useState<PersonaType>('JARVIS');
  const [enableReasoning, setEnableReasoning] = useState<boolean>(false);
  const [isMemoryModalOpen, setIsMemoryModalOpen] = useState<boolean>(false);
  const [isAndroidModalOpen, setIsAndroidModalOpen] = useState<boolean>(false);
  const [userLocation, setUserLocation] = useState<LocationData | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  const fetchLocationData = async (lat?: number, lon?: number) => {
    setIsLocating(true);
    try {
      let url = '/api/tools/geolocation-weather';
      if (lat !== undefined && lon !== undefined) {
        url += `?lat=${lat}&lon=${lon}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      if (data.success && data.location) {
        setUserLocation({
          lat: data.location.lat,
          lon: data.location.lon,
          city: data.location.city,
          country: data.location.country,
          locationName: data.location.locationName,
          tempC: data.weather.tempC,
          tempF: data.weather.tempF,
          condition: data.weather.condition,
          windSpeed: data.weather.windSpeed,
          localArticles: data.localArticles,
        });
      }
    } catch (e) {
      console.error('Failed to fetch location weather:', e);
    } finally {
      setIsLocating(false);
    }
  };

  // Attempt GPS Geolocation on mount
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchLocationData(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          fetchLocationData();
        },
        { timeout: 8000 }
      );
    } else {
      fetchLocationData();
    }
  }, []);

  const [memorySlots, setMemorySlots] = useState<MemorySlot[]>(() => {
    try {
      const saved = localStorage.getItem('jerry_neural_memory');
      return saved ? JSON.parse(saved) : [
        {
          id: 'mem-1',
          key: 'Executive Creator',
          value: 'Created by SR to serve as personal executive AI.',
          category: 'PROFILE',
          updatedAt: new Date().toLocaleDateString(),
        },
        {
          id: 'mem-2',
          key: 'Boss Preference',
          value: 'Prefers crisp, direct responses and real-time world briefs.',
          category: 'PREFERENCE',
          updatedAt: new Date().toLocaleDateString(),
        }
      ];
    } catch {
      return [];
    }
  });

  // Save memory to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('jerry_neural_memory', JSON.stringify(memorySlots));
    } catch (e) {
      console.error('Failed to save memory slots:', e);
    }
  }, [memorySlots]);

  // Initial time and automatic J.E.R.R.Y. greeting
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString() + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);

    // Initial greeting based on hour
    const hour = new Date().getHours();
    let initialGreeting = "Good afternoon, boss. J.E.R.R.Y. by SR online and standing by.";
    if (hour >= 22 || hour < 4) {
      initialGreeting = "Greetings boss, you're up late tonight. I am J.E.R.R.Y., created by SR to assist you. What are we working on?";
    } else if (hour >= 4 && hour < 12) {
      initialGreeting = "Good morning, boss. J.E.R.R.Y. by SR online — ready for your directives.";
    } else if (hour >= 17) {
      initialGreeting = "Good evening, boss. J.E.R.R.Y. by SR standing by for your evening brief.";
    }

    setMessages([
      {
        id: 'msg-0',
        sender: 'jerry',
        text: initialGreeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        confidenceScore: 99.8,
      },
    ]);

    return () => clearInterval(interval);
  }, []);

  // Handle sound mute toggle
  const toggleSoundFX = () => {
    const newMuted = !soundMuted;
    setSoundMuted(newMuted);
    soundFX.enabled = !newMuted;
    if (!newMuted) soundFX.playBeep();
  };

  // Memory Management Handlers
  const handleAddMemory = (slot: Omit<MemorySlot, 'id' | 'updatedAt'>) => {
    const newSlot: MemorySlot = {
      ...slot,
      id: `mem-${Date.now()}`,
      updatedAt: new Date().toLocaleDateString(),
    };
    setMemorySlots((prev) => [newSlot, ...prev]);
  };

  const handleDeleteMemory = (id: string) => {
    setMemorySlots((prev) => prev.filter((m) => m.id !== id));
  };

  const handleClearAllMemory = () => {
    setMemorySlots([]);
  };

  const handleImportMemoryBatch = (newSlots: MemorySlot[]) => {
    setMemorySlots((prev) => {
      const existingKeys = new Set(prev.map((s) => s.key.toLowerCase()));
      const filteredNew = newSlots.filter((s) => !existingKeys.has(s.key.toLowerCase()));
      return [...filteredNew, ...prev];
    });
  };

  // Handle user send message (supports text, vision, persona, reasoning & memory context)
  const handleSendMessage = async (text: string, imagePayload?: { mimeType: string; data: string }) => {
    soundFX.playBeep();
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      imageUrl: imagePayload ? imagePayload.data : undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsProcessing(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          image: imagePayload,
          persona,
          enableReasoning,
          memoryContext: memorySlots,
          location: userLocation,
        }),
      });

      const data = await response.json();

      let articles = undefined;
      if (data.actionTrigger?.newsData) {
        articles = data.actionTrigger.newsData;
      }

      const randomScore = Number((96.8 + Math.random() * 3.0).toFixed(1));

      const jerryMsg: ChatMessage = {
        id: `jerry-${Date.now()}`,
        sender: 'jerry',
        text: data.reply || "Affirmative, boss.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        articles,
        confidenceScore: randomScore,
        reasoningSteps: data.reasoningSteps,
        persona,
      };

      setMessages((prev) => [...prev, jerryMsg]);
      soundFX.playIncomingMsg();

      // Handle automatic monitor trigger if requested by J.E.R.R.Y.
      if (data.actionTrigger?.worldMonitor) {
        setMonitorType('world');
      } else if (data.actionTrigger?.financeMonitor) {
        setMonitorType('finance');
      }
    } catch (err) {
      console.error('Failed to communicate with J.E.R.R.Y. server:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'jerry',
          text: "Communications array down, boss. Re-establishing link now...",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExecuteTool = (toolName: string) => {
    soundFX.playBeep();
    if (toolName === 'get_world_news') {
      handleSendMessage("Brief me on the latest world news");
    } else if (toolName === 'get_world_finance_news') {
      handleSendMessage("What's happening in the financial markets?");
    } else if (toolName === 'search_topic_news') {
      handleSendMessage("Search news on artificial intelligence");
    } else if (toolName === 'open_world_monitor') {
      setMonitorType('world');
    } else if (toolName === 'open_finance_world_monitor') {
      setMonitorType('finance');
    } else if (toolName === 'get_system_info') {
      handleSendMessage("Run full system diagnostics");
    } else if (toolName === 'get_current_time') {
      handleSendMessage("What is the current system time?");
    }
  };

  const clearMessages = () => {
    setMessages([
      {
        id: `msg-${Date.now()}`,
        sender: 'jerry',
        text: "Conversation cleared, boss. Standing by for new directives.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <div className={`min-h-screen hud-grid-bg theme-${theme} text-slate-100 flex flex-col p-3 sm:p-6 select-none animate-fade-in`}>
      
      {/* Top Header Bar */}
      <header className="hud-panel rounded-xl p-3 mb-6 flex flex-wrap items-center justify-between gap-4 border border-cyan-500/30 animate-hud-enter-header">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-500/50 shadow-[0_0_18px_rgba(6,182,212,0.5)]">
            <span className="font-orbitron font-extrabold text-cyan-300 text-base">J</span>
          </div>
          <div>
            <h1 className="font-orbitron font-bold text-base sm:text-lg text-cyan-200 tracking-wider flex items-center gap-2">
              J.E.R.R.Y.
              <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/40">
                BY SR PROTOCOL v4.0
              </span>
            </h1>
            <p className="text-[11px] font-mono-tech text-cyan-400/80 tracking-widest uppercase">
              Just Extraordinary & Rapidly Responsive Intelligence for You
            </p>
          </div>
        </div>

        {/* Status Indicators, Theme Selector & Sound Toggle */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tech">
          {/* Geolocation & Weather HUD readout */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/30 text-cyan-200">
            <MapPin className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" />
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-cyan-300">
                {isLocating
                  ? 'LOCATING GPS...'
                  : userLocation
                  ? `${userLocation.city}, ${userLocation.country}`
                  : 'SATELLITE SECTOR'}
              </span>
              {userLocation && (
                <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-amber-300 text-[10px] font-bold border border-cyan-500/30 flex items-center gap-1">
                  <CloudSun className="w-3 h-3 text-amber-400" />
                  {userLocation.tempC}°C ({userLocation.condition})
                </span>
              )}
            </div>
            <button
              onClick={() => {
                soundFX.playBeep();
                if ('geolocation' in navigator) {
                  navigator.geolocation.getCurrentPosition(
                    (pos) => fetchLocationData(pos.coords.latitude, pos.coords.longitude),
                    () => fetchLocationData()
                  );
                } else {
                  fetchLocationData();
                }
              }}
              disabled={isLocating}
              className="ml-1 p-1 hover:text-cyan-100 text-slate-400 hover:bg-slate-800 rounded cursor-pointer transition-colors"
              title="Refresh GPS Geolocation & Weather Telemetry"
            >
              <RefreshCw className={`w-3 h-3 ${isLocating ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          </div>

          {/* Time readout */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/20 text-cyan-300">
            <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>{currentTime || '00:00:00 UTC'}</span>
          </div>

          {/* HUD Theme Palette Switcher */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-cyan-500/30">
            <Palette className="w-3.5 h-3.5 text-cyan-400 ml-1 mr-1" />
            <button
              onClick={() => {
                soundFX.playBeep();
                setTheme('cyan');
              }}
              className={`w-4 h-4 rounded-full bg-cyan-400 cursor-pointer transition-transform ${theme === 'cyan' ? 'scale-125 ring-2 ring-white' : 'opacity-60'}`}
              title="Cyber Cyan Theme"
            />
            <button
              onClick={() => {
                soundFX.playBeep();
                setTheme('emerald');
              }}
              className={`w-4 h-4 rounded-full bg-emerald-400 cursor-pointer transition-transform ${theme === 'emerald' ? 'scale-125 ring-2 ring-white' : 'opacity-60'}`}
              title="Emerald Matrix Theme"
            />
            <button
              onClick={() => {
                soundFX.playBeep();
                setTheme('crimson');
              }}
              className={`w-4 h-4 rounded-full bg-rose-500 cursor-pointer transition-transform ${theme === 'crimson' ? 'scale-125 ring-2 ring-white' : 'opacity-60'}`}
              title="SR Crimson Theme"
            />
            <button
              onClick={() => {
                soundFX.playBeep();
                setTheme('violet');
              }}
              className={`w-4 h-4 rounded-full bg-purple-400 cursor-pointer transition-transform ${theme === 'violet' ? 'scale-125 ring-2 ring-white' : 'opacity-60'}`}
              title="Quantum Violet Theme"
            />
          </div>

          {/* Sound FX Toggle */}
          <button
            onClick={toggleSoundFX}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              !soundMuted
                ? 'bg-cyan-950 text-cyan-300 border-cyan-500/40 hover:bg-cyan-900'
                : 'bg-slate-900 text-slate-500 border-slate-700'
            }`}
            title={soundMuted ? 'Sound FX Muted' : 'Sound FX Active'}
          >
            {!soundMuted ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Android App Installation Button */}
          <button
            onClick={() => {
              soundFX.playArcPulse();
              setIsAndroidModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-900 to-slate-900 hover:from-cyan-800 hover:to-slate-800 border border-cyan-400/60 text-cyan-200 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)] animate-pulse"
            title="Install J.E.R.R.Y as an Android App / WebAPK"
          >
            <Smartphone className="w-3.5 h-3.5 text-cyan-300" />
            <span className="font-bold">Android App</span>
          </button>

          {/* Monitor Buttons */}
          <button
            onClick={() => {
              soundFX.playBeep();
              setMonitorType('world');
            }}
            className="px-3 py-1.5 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_12px_rgba(6,182,212,0.2)]"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>World Monitor</span>
          </button>

          <button
            onClick={() => {
              soundFX.playBeep();
              setMonitorType('finance');
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-200 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_12px_rgba(16,185,129,0.2)]"
          >
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            <span>Finance Monitor</span>
          </button>
        </div>
      </header>

      {/* Mobile Navigation Tabs (visible only on mobile/tablet screens < lg) */}
      <div className="flex lg:hidden items-center justify-around bg-slate-900/90 border border-cyan-500/30 p-1.5 rounded-xl mb-4 font-mono-tech text-xs">
        <button
          onClick={() => {
            soundFX.playBeep();
            setMobileTab('chat');
          }}
          className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mobileTab === 'chat'
              ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-bold shadow-[0_0_10px_rgba(6,182,212,0.2)]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
          <span>VOICE CHAT</span>
        </button>

        <button
          onClick={() => {
            soundFX.playBeep();
            setMobileTab('core');
          }}
          className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mobileTab === 'core'
              ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-bold shadow-[0_0_10px_rgba(6,182,212,0.2)]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span>CORE HUD</span>
        </button>

        <button
          onClick={() => {
            soundFX.playBeep();
            setMobileTab('tasks');
          }}
          className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mobileTab === 'tasks'
              ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-bold shadow-[0_0_10px_rgba(6,182,212,0.2)]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
          <span>TASKS</span>
        </button>

        <button
          onClick={() => {
            soundFX.playArcPulse();
            setIsAndroidModalOpen(true);
          }}
          className="flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-950 to-slate-900 text-cyan-300 border border-cyan-400/50 font-bold shadow-[0_0_10px_rgba(6,182,212,0.3)] cursor-pointer transition-all"
        >
          <Smartphone className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
          <span>INSTALL APP</span>
        </button>
      </div>

      {/* Main Grid Layout */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 max-w-7xl w-full mx-auto">
        
        {/* Left Column (Diagnostics & Arc Reactor Core) */}
        <div className={`lg:col-span-5 flex-col gap-6 animate-hud-enter-left ${mobileTab === 'core' ? 'flex' : 'hidden lg:flex'}`}>
          <div className="hud-panel rounded-xl p-4 flex flex-col items-center justify-center border border-cyan-500/30 relative">
            <span className="absolute top-3 left-4 font-mono-tech text-[10px] text-cyan-400/80 tracking-widest flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              J.E.R.R.Y. QUANTUM CORE BY SR
            </span>
            <ArcReactor isSpeaking={isSpeaking} isProcessing={isProcessing} theme={theme} />
          </div>

          <AudioVisualizer isActive={isSpeaking || isProcessing} label={isSpeaking ? "VOICE SYNTHESIS" : "NEURAL PROCESSING"} />

          <SystemStatusLog />

          <SystemDiagnostics onExecuteTool={handleExecuteTool} />
        </div>

        {/* Right Column (J.E.R.R.Y. Voice & Directive Chat Panel + Executive Tasks) */}
        <div className={`lg:col-span-7 flex-col gap-6 animate-hud-enter-right ${mobileTab === 'chat' || mobileTab === 'tasks' ? 'flex' : 'hidden lg:flex'}`}>
          {(mobileTab === 'chat' || window.innerWidth >= 1024) && (
            <ChatPanel
              messages={messages}
              onSendMessage={handleSendMessage}
              onClearMessages={clearMessages}
              isProcessing={isProcessing}
              onOpenMonitor={(type) => setMonitorType(type)}
              isSpeaking={isSpeaking}
              setIsSpeaking={setIsSpeaking}
              persona={persona}
              setPersona={setPersona}
              enableReasoning={enableReasoning}
              setEnableReasoning={setEnableReasoning}
              onOpenMemoryModal={() => setIsMemoryModalOpen(true)}
              memoryCount={memorySlots.length}
            />
          )}

          {(mobileTab === 'tasks' || window.innerWidth >= 1024) && (
            <ExecutiveTasksPad onSendDirective={handleSendMessage} />
          )}
        </div>
      </main>

      {/* Embedded Satellite World / Finance Monitor Modal */}
      <WorldMonitorModal
        monitorType={monitorType}
        onClose={() => setMonitorType('none')}
        onSwitchType={(type) => setMonitorType(type)}
      />

      {/* Persistent Neural Memory Core Modal */}
      <NeuralMemoryModal
        isOpen={isMemoryModalOpen}
        onClose={() => setIsMemoryModalOpen(false)}
        memorySlots={memorySlots}
        onAddMemory={handleAddMemory}
        onDeleteMemory={handleDeleteMemory}
        onClearAllMemory={handleClearAllMemory}
        onImportMemoryBatch={handleImportMemoryBatch}
      />

      {/* Android Mobile App Installation Modal */}
      <AndroidInstallModal
        isOpen={isAndroidModalOpen}
        onClose={() => setIsAndroidModalOpen(false)}
      />

      {/* Footer */}
      <footer className="mt-8 pt-4 border-t border-slate-900 flex flex-wrap items-center justify-between text-[11px] font-mono-tech text-slate-500 gap-2">
        <span>SR INDUSTRIES PROPRIETARY ALGORITHM • MCP PROTOCOL FAST-SSE</span>
        <span>J.E.R.R.Y. BY SR • EXECUTIVE AI VOICE ASSISTANT</span>
      </footer>
    </div>
  );
}
