import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX, Sparkles, Globe, TrendingUp, Terminal, Shield, ShieldCheck, Play, Copy, Check, Trash2, Search, ArrowDownToLine, Camera, Image, X, Ear, Radio, Brain, Database, Download, ChevronDown, ChevronUp, UserCheck, CloudSun } from 'lucide-react';
import { ChatMessage, MonitorType, PersonaType } from '../types';
import { NewsBriefingCard } from './NewsBriefingCard';
import { soundFX } from '../utils/audioEffects';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, imagePayload?: { mimeType: string; data: string }) => void;
  onClearMessages?: () => void;
  isProcessing: boolean;
  onOpenMonitor: (type: MonitorType) => void;
  isSpeaking: boolean;
  setIsSpeaking: (speaking: boolean) => void;
  persona: PersonaType;
  setPersona: (p: PersonaType) => void;
  enableReasoning: boolean;
  setEnableReasoning: (r: boolean) => void;
  onOpenMemoryModal: () => void;
  memoryCount: number;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  onSendMessage,
  onClearMessages,
  isProcessing,
  onOpenMonitor,
  isSpeaking,
  setIsSpeaking,
  persona,
  setPersona,
  enableReasoning,
  setEnableReasoning,
  onOpenMemoryModal,
  memoryCount,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [autoScroll, setAutoScroll] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedReasoningId, setExpandedReasoningId] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<{ mimeType: string; data: string; previewUrl: string } | null>(null);
  const [wakeWordActive, setWakeWordActive] = useState(false);
  const [wakeWordFlash, setWakeWordFlash] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const wakeWordRecognitionRef = useRef<any>(null);

  // Wake Word listener lifecycle
  useEffect(() => {
    if (!wakeWordActive) {
      if (wakeWordRecognitionRef.current) {
        try { wakeWordRecognitionRef.current.stop(); } catch (e) {}
      }
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Wake Word detection requires Web Speech API support in your browser.");
      setWakeWordActive(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript.trim();
        const upper = transcript.toUpperCase();

        if (
          upper.includes('JERRY') ||
          upper.includes('GERRI') ||
          upper.includes('GERRY') ||
          upper.includes('J.E.R.R.Y')
        ) {
          soundFX.playVoiceTrigger();
          setWakeWordFlash('WAKE WORD DETECTED: "J.E.R.R.Y."');
          setTimeout(() => setWakeWordFlash(null), 3500);

          // Extract potential query after wake word
          const queryMatch = transcript.match(/(?:jerry|gerri|gerry|j\.e\.r\.r\.y)\s*(.*)/i);
          const remainder = queryMatch && queryMatch[1] ? queryMatch[1].trim() : '';

          if (remainder.length > 3) {
            onSendMessage(remainder);
          } else {
            // Trigger active speech input
            toggleListening();
          }
          break;
        }
      }
    };

    rec.onerror = () => {
      if (wakeWordActive) {
        setTimeout(() => {
          try { rec.start(); } catch (e) {}
        }, 1000);
      }
    };

    rec.onend = () => {
      if (wakeWordActive) {
        setTimeout(() => {
          try { rec.start(); } catch (e) {}
        }, 500);
      }
    };

    wakeWordRecognitionRef.current = rec;
    try {
      rec.start();
    } catch (e) {}

    return () => {
      try { rec.stop(); } catch (e) {}
    };
  }, [wakeWordActive]);

  // Auto-scroll chat to bottom if enabled
  useEffect(() => {
    if (autoScroll) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isProcessing, autoScroll]);

  // Handle TTS for new J.E.R.R.Y. messages
  useEffect(() => {
    if (!ttsEnabled || messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.sender === 'jerry' && 'speechSynthesis' in window) {
      speakText(lastMsg.text);
    }
  }, [messages, ttsEnabled]);

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const femaleVoice = voices.find(
      (v) =>
        v.lang.startsWith('en') &&
        (v.name.includes('Google') ||
          v.name.includes('Natural') ||
          v.name.includes('Female') ||
          v.name.includes('Samantha') ||
          v.name.includes('Zira') ||
          v.name.includes('Victoria'))
    );
    if (femaleVoice) utterance.voice = femaleVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Speech Recognition setup
  const toggleListening = () => {
    soundFX.playVoiceTrigger();
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please type your directive.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        onSendMessage(transcript);
      }
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setSelectedImage({
        mimeType: file.type || 'image/jpeg',
        data: dataUrl,
        previewUrl: dataUrl,
      });
      soundFX.playBeep();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !selectedImage) || isProcessing) return;
    soundFX.playBeep();
    
    const textToSend = inputText.trim() || (selectedImage ? 'Analyze this image, boss.' : '');
    const imageToSend = selectedImage ? { mimeType: selectedImage.mimeType, data: selectedImage.data } : undefined;
    
    onSendMessage(textToSend, imageToSend);
    setInputText('');
    setSelectedImage(null);
  };

  const handleCopy = (id: string, text: string) => {
    soundFX.playBeep();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportTranscript = () => {
    soundFX.playBeep();
    if (messages.length === 0) return;
    let report = `# J.E.R.R.Y. EXECUTIVE TRANSCRIPT REPORT (BY SR)\n`;
    report += `Generated: ${new Date().toLocaleString()}\n`;
    report += `Active Persona: ${persona}\n`;
    report += `====================================================\n\n`;

    messages.forEach((m) => {
      report += `[${m.timestamp}] ${m.sender === 'user' ? 'SR // BOSS' : 'J.E.R.R.Y.'}:\n${m.text}\n`;
      if (m.reasoningSteps && m.reasoningSteps.length > 0) {
        report += `\n[DEEP REASONING STEPS]:\n${m.reasoningSteps.map((s) => `  • ${s}`).join('\n')}\n`;
      }
      report += `\n----------------------------------------------------\n`;
    });

    const blob = new Blob([report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JERRY_Executive_Transcript_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const quickActionChips = [
    { label: 'Local Weather & Brief', icon: CloudSun, command: "Give me a daily briefing with my local weather forecast and regional news" },
    { label: 'Brief me on news', icon: Globe, command: "Brief me on what's happening in the world" },
    { label: 'Market update', icon: TrendingUp, command: "What's happening in the financial markets?" },
    { label: 'Camera Vision', icon: Camera, command: "Please analyze my uploaded optical scan, boss." },
    { label: 'Search AI News', icon: Search, command: "Search news on artificial intelligence" },
    { label: 'System status', icon: Shield, command: "Run full system diagnostics" },
  ];

  return (
    <div className="hud-panel rounded-xl flex flex-col h-[560px] sm:h-[620px] border border-cyan-500/30 overflow-hidden shadow-[0_0_30px_rgba(6,182,212,0.1)]">
      
      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-slate-900/95 border-b border-cyan-500/20">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <h3 className="font-orbitron font-semibold text-xs sm:text-sm text-cyan-200 tracking-wider">
            J.E.R.R.Y. COMMS
          </h3>

          {/* Persona Selector Pill */}
          <select
            value={persona}
            onChange={(e) => {
              soundFX.playBeep();
              setPersona(e.target.value as PersonaType);
            }}
            className="bg-slate-950 border border-cyan-500/40 text-[10px] font-mono-tech text-cyan-300 rounded-lg px-2 py-1 focus:outline-none cursor-pointer"
            title="Select J.E.R.R.Y. AI Persona Mode"
          >
            <option value="JARVIS">JARVIS EXECUTIVE</option>
            <option value="TACTICAL">TACTICAL CORE</option>
            <option value="SOCRATIC">SOCRATIC ARCHITECT</option>
            <option value="CYBERPUNK">CYBERPUNK MATRIX</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Deep Reasoning Toggle */}
          <button
            onClick={() => {
              soundFX.playBeep();
              setEnableReasoning(!enableReasoning);
            }}
            className={`px-2 py-1 rounded transition-all cursor-pointer border flex items-center gap-1 font-mono-tech text-[10px] ${
              enableReasoning
                ? 'bg-amber-950 text-amber-300 border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.3)] font-bold'
                : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
            }`}
            title={enableReasoning ? 'Deep Reasoning Mode Active (o1/Sonnet Thinking)' : 'Enable Deep Chain-of-Thought Reasoning'}
          >
            <Brain className={`w-3.5 h-3.5 ${enableReasoning ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`} />
            <span className="hidden sm:inline">REASONING {enableReasoning ? 'ON' : 'OFF'}</span>
          </button>

          {/* Neural Memory Modal Button */}
          <button
            onClick={() => {
              soundFX.playBeep();
              onOpenMemoryModal();
            }}
            className="px-2 py-1 rounded bg-slate-950 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-950 transition-all cursor-pointer flex items-center gap-1 font-mono-tech text-[10px]"
            title="Open Neural Memory Core"
          >
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>MEMORY</span>
            <span className="px-1 bg-cyan-500 text-slate-950 font-bold rounded-full text-[9px]">
              {memoryCount}
            </span>
          </button>

          {/* Export Transcript */}
          <button
            onClick={handleExportTranscript}
            disabled={messages.length === 0}
            className="p-1.5 rounded bg-slate-950 text-slate-400 border border-slate-800 hover:text-cyan-300 hover:border-cyan-500/40 transition-colors cursor-pointer disabled:opacity-40"
            title="Export Executive Transcript (.md)"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {onClearMessages && messages.length > 1 && (
            <button
              onClick={() => {
                soundFX.playBeep();
                onClearMessages();
              }}
              className="p-1.5 rounded transition-colors cursor-pointer border bg-slate-950 text-slate-400 border-slate-800 hover:text-rose-400 hover:border-rose-500/40"
              title="Clear Conversation History"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => {
              soundFX.playBeep();
              setWakeWordActive(!wakeWordActive);
            }}
            className={`px-2 py-1 rounded transition-all cursor-pointer border flex items-center gap-1 font-mono-tech text-[10px] ${
              wakeWordActive
                ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.3)] font-bold'
                : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
            }`}
            title={wakeWordActive ? 'Wake Word "JERRY" Listening Active' : 'Enable Wake Word "JERRY" Detection'}
          >
            <Ear className={`w-3.5 h-3.5 ${wakeWordActive ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
            <span className="hidden md:inline">{wakeWordActive ? 'WAKE ON' : 'WAKE OFF'}</span>
          </button>

          <button
            onClick={() => {
              soundFX.playBeep();
              setTtsEnabled(!ttsEnabled);
            }}
            className={`p-1.5 rounded transition-colors cursor-pointer border ${
              ttsEnabled
                ? 'bg-cyan-950 text-cyan-300 border-cyan-500/40 hover:bg-cyan-900'
                : 'bg-slate-950 text-slate-500 border-slate-800'
            }`}
            title={ttsEnabled ? 'Voice Output ON' : 'Voice Output Muted'}
          >
            {ttsEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Wake Word Status Banner / Flash Toast */}
        {wakeWordFlash ? (
          <div className="bg-emerald-950/90 border border-emerald-500/60 rounded-xl p-2.5 text-xs font-mono-tech text-emerald-200 flex items-center justify-between gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] animate-pulse">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-400 animate-spin" />
              <span className="font-bold">{wakeWordFlash}</span>
            </div>
            <span className="text-[10px] text-emerald-400 font-semibold">ACTIVATING MIC...</span>
          </div>
        ) : wakeWordActive ? (
          <div className="bg-emerald-950/40 border border-emerald-500/20 rounded-lg px-3 py-1.5 text-[10px] font-mono-tech text-emerald-300 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>PASSIVE LISTENING ACTIVE FOR WAKE WORD: "JERRY"</span>
            </div>
            <span className="text-slate-500 hidden sm:inline">SAY "JERRY [DIRECTIVE]"</span>
          </div>
        ) : null}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-2 mb-1 px-1">
              <span className="font-mono-tech text-[10px] text-cyan-400/80 tracking-wider">
                {msg.sender === 'user' ? 'SR // BOSS' : `J.E.R.R.Y. [${persona}]`}
              </span>
              <span className="font-mono-tech text-[9px] text-slate-500">
                {msg.timestamp}
              </span>
            </div>

            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed relative group ${
                msg.sender === 'user'
                  ? 'bg-cyan-950/90 text-cyan-100 border border-cyan-500/40 rounded-tr-none shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                  : 'bg-slate-900/90 text-slate-100 border border-slate-700/60 rounded-tl-none shadow-[0_0_15px_rgba(15,23,42,0.3)]'
              }`}
            >
              {msg.imageUrl && (
                <div className="mb-2.5 rounded-lg overflow-hidden border border-cyan-500/40 max-w-xs bg-slate-950">
                  <img src={msg.imageUrl} alt="Optical input scan" className="w-full max-h-48 object-cover" />
                </div>
              )}

              {/* Collapsible Deep Reasoning Chain-of-Thought Block */}
              {msg.sender === 'jerry' && msg.reasoningSteps && msg.reasoningSteps.length > 0 && (
                <div className="mb-2.5 border border-amber-500/30 rounded-xl bg-slate-950/80 overflow-hidden font-mono-tech text-[11px]">
                  <button
                    onClick={() => setExpandedReasoningId(expandedReasoningId === msg.id ? null : msg.id)}
                    className="w-full px-3 py-1.5 flex items-center justify-between text-amber-300 hover:bg-slate-900/80 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5">
                      <Brain className="w-3.5 h-3.5 text-amber-400" />
                      <span className="font-bold tracking-wider">CHAIN-OF-THOUGHT DEEP REASONING ({msg.reasoningSteps.length} STEPS)</span>
                    </div>
                    {expandedReasoningId === msg.id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {expandedReasoningId === msg.id && (
                    <div className="p-2.5 border-t border-amber-500/20 text-slate-300 space-y-1 bg-slate-950">
                      {msg.reasoningSteps.map((step, sIdx) => (
                        <div key={sIdx} className="flex items-start gap-1.5 text-[10px] leading-relaxed">
                          <span className="text-amber-400 shrink-0 font-bold">›</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <p className="whitespace-pre-wrap">{msg.text}</p>

              {/* Action utilities & Confidence Score meter for Assistant replies */}
              {msg.sender === 'jerry' && (
                <div className="flex flex-col gap-1.5 mt-2.5 pt-2 border-t border-slate-800/80 text-[10px] font-mono-tech text-slate-400">
                  {/* Animated Confidence Meter */}
                  <div className="flex items-center justify-between gap-2 bg-slate-950/70 px-2.5 py-1 rounded-lg border border-cyan-500/20">
                    <div className="flex items-center gap-1.5 text-cyan-300 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                      <span>CONFIDENCE:</span>
                      <span className="text-cyan-200 font-bold">{msg.confidenceScore ?? 98.8}%</span>
                    </div>
                    <div className="w-24 h-1.5 bg-slate-800/90 rounded-full overflow-hidden border border-cyan-500/30">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-700 ease-out shadow-[0_0_8px_rgba(6,182,212,0.6)]"
                        style={{ width: `${msg.confidenceScore ?? 98.8}%` }}
                      />
                    </div>
                  </div>

                  {/* Replay & Copy buttons */}
                  <div className="flex items-center justify-between px-0.5 pt-0.5">
                    <button
                      onClick={() => speakText(msg.text)}
                      className="hover:text-cyan-300 flex items-center gap-1 cursor-pointer transition-colors"
                      title="Speak response aloud"
                    >
                      <Play className="w-3 h-3 text-cyan-400" />
                      <span>Replay Voice</span>
                    </button>

                    <button
                      onClick={() => handleCopy(msg.id, msg.text)}
                      className="hover:text-cyan-300 flex items-center gap-1 cursor-pointer transition-colors"
                      title="Copy response text"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400 font-bold">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Embedded RSS News Card if returned */}
            {msg.articles && msg.articles.length > 0 && (
              <div className="w-full max-w-lg mt-2">
                <NewsBriefingCard
                  articles={msg.articles}
                  type={msg.text.toLowerCase().includes('market') || msg.text.toLowerCase().includes('finance') ? 'finance' : 'world'}
                  onOpenMonitor={() =>
                    onOpenMonitor(
                      msg.text.toLowerCase().includes('market') || msg.text.toLowerCase().includes('finance') ? 'finance' : 'world'
                    )
                  }
                />
              </div>
            )}
          </div>
        ))}

        {isProcessing && (
          <div className="flex flex-col items-start">
            <span className="font-mono-tech text-[10px] text-cyan-400/80 tracking-wider mb-1">
              J.E.R.R.Y. (BY SR)
            </span>
            <div className="bg-slate-900/80 px-4 py-2.5 rounded-2xl border border-cyan-500/30 rounded-tl-none flex items-center gap-2 text-xs text-cyan-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>Processing neural query, boss...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action Chips */}
      <div className="px-4 py-2 bg-slate-950/80 border-t border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {quickActionChips.map((chip, idx) => {
          const Icon = chip.icon;
          return (
            <button
              key={idx}
              onClick={() => {
                soundFX.playBeep();
                onSendMessage(chip.command);
              }}
              disabled={isProcessing}
              className="px-3 py-1.5 rounded-full bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 hover:bg-cyan-950 text-cyan-300 font-mono-tech text-xs whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Image Attachment Badge */}
      {selectedImage && (
        <div className="px-3 py-1.5 bg-slate-950 border-t border-cyan-500/30 flex items-center justify-between text-xs font-mono-tech text-cyan-300">
          <div className="flex items-center gap-2">
            <img src={selectedImage.previewUrl} alt="Attached optical scan" className="w-8 h-8 rounded object-cover border border-cyan-500/50" />
            <span>OPTICAL SCAN ATTACHED</span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="p-1 rounded hover:bg-slate-800 text-rose-400 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Input Form, Camera & Microphone */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-900/90 border-t border-cyan-500/30 flex items-center gap-2">
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          capture="environment"
          onChange={handleImageSelect}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2.5 rounded-xl bg-cyan-950 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-900 transition-all cursor-pointer"
          title="Attach camera photo or image"
        >
          <Camera className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleListening}
          className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
            isListening
              ? 'bg-rose-500 text-white border-rose-400 animate-pulse shadow-[0_0_20px_rgba(244,63,94,0.6)]'
              : 'bg-cyan-950 text-cyan-300 border-cyan-500/40 hover:bg-cyan-900'
          }`}
          title={isListening ? 'Listening... click to stop' : 'Click to speak'}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={isListening ? 'Listening to voice...' : 'Type a directive for J.E.R.R.Y...'}
          disabled={isProcessing}
          className="flex-1 bg-slate-950 border border-cyan-500/30 focus:border-cyan-400 focus:outline-none rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 font-mono-tech"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isProcessing}
          className="p-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400 disabled:opacity-40 transition-all cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.4)]"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
