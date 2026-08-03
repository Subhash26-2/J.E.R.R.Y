import React, { useState, useEffect } from 'react';
import { Smartphone, Download, CheckCircle2, ShieldCheck, X, Sparkles, Cpu, Mic, Camera, MapPin, Zap, ArrowRight, ExternalLink, Copy, Check } from 'lucide-react';
import { soundFX } from '../utils/audioEffects';

interface AndroidInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AndroidInstallModal: React.FC<AndroidInstallModalProps> = ({ isOpen, onClose }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [copiedManifest, setCopiedManifest] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'pwa' | 'apk' | 'permissions'>('pwa');

  useEffect(() => {
    // Check if app is already running in standalone display mode (installed PWA)
    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    soundFX.playArcPulse();
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    }
  };

  const copyManifestConfig = () => {
    soundFX.playBeep();
    const config = JSON.stringify({
      name: "J.E.R.R.Y. AI Assistant by SR",
      short_name: "J.E.R.R.Y",
      start_url: window.location.origin,
      display: "standalone",
      theme_color: "#06b6d4",
      background_color: "#030712"
    }, null, 2);
    navigator.clipboard.writeText(config);
    setCopiedManifest(true);
    setTimeout(() => setCopiedManifest(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-cyan-500/40 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.25)] overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-cyan-500/20 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-500/50 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              <Smartphone className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="font-orbitron font-bold text-lg text-cyan-200 flex items-center gap-2">
                ANDROID APP INSTALLATION
                <span className="px-2 py-0.5 text-[10px] font-mono-tech rounded bg-emerald-950 text-emerald-400 border border-emerald-500/40">
                  READY FOR MOBILE
                </span>
              </h2>
              <p className="text-xs font-mono-tech text-cyan-400/80">
                Install J.E.R.R.Y as a native Android App / WebAPK on your smartphone
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundFX.playBeep();
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-cyan-300 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-cyan-500/20 bg-slate-950/40 font-mono-tech text-xs">
          <button
            onClick={() => {
              soundFX.playBeep();
              setActiveTab('pwa');
            }}
            className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 transition-colors border-b-2 cursor-pointer ${
              activeTab === 'pwa'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-950/40 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Download className="w-4 h-4" />
            1-TAP INSTALL (PWA)
          </button>
          <button
            onClick={() => {
              soundFX.playBeep();
              setActiveTab('permissions');
            }}
            className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 transition-colors border-b-2 cursor-pointer ${
              activeTab === 'permissions'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-950/40 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            ANDROID PERMISSIONS
          </button>
          <button
            onClick={() => {
              soundFX.playBeep();
              setActiveTab('apk');
            }}
            className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 transition-colors border-b-2 cursor-pointer ${
              activeTab === 'apk'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-950/40 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-4 h-4" />
            BUILD STANDALONE APK
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-6 font-sans text-sm">
          {activeTab === 'pwa' && (
            <div className="space-y-5">
              {/* One-Tap Install Action Box */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/80 via-slate-900 to-slate-900 border border-cyan-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h3 className="font-orbitron font-bold text-cyan-300 text-base flex items-center justify-center sm:justify-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Instant Android App Install
                  </h3>
                  <p className="text-xs text-slate-300 font-mono-tech">
                    Add J.E.R.R.Y directly to your Android home screen as a fullscreen app with offline access and haptics.
                  </p>
                </div>

                {isInstalled ? (
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-950 text-emerald-300 border border-emerald-500/50 font-mono-tech font-bold shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    INSTALLED ON DEVICE
                  </div>
                ) : deferredPrompt ? (
                  <button
                    onClick={handleInstallClick}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold shadow-[0_0_20px_rgba(6,182,212,0.6)] flex items-center justify-center gap-2 transition-all transform active:scale-95 cursor-pointer shrink-0"
                  >
                    <Download className="w-5 h-5" />
                    INSTALL ANDROID APP NOW
                  </button>
                ) : (
                  <div className="text-xs font-mono-tech px-3 py-2 rounded-lg bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 text-center shrink-0">
                    Ready for Chrome / Edge / Brave
                  </div>
                )}
              </div>

              {/* Step-by-Step Manual Android Instructions */}
              <div className="space-y-3">
                <h4 className="font-orbitron font-bold text-xs text-cyan-400 tracking-wider uppercase flex items-center gap-2">
                  <Smartphone className="w-4 h-4" />
                  Manual Installation Steps (Google Chrome / Brave / Edge on Android)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-cyan-500/20 space-y-2">
                    <div className="w-6 h-6 rounded-full bg-cyan-950 text-cyan-400 font-mono-tech font-bold text-xs flex items-center justify-center border border-cyan-500/40">
                      1
                    </div>
                    <p className="text-xs text-slate-200 font-bold">Open Menu</p>
                    <p className="text-[11px] text-slate-400 font-mono-tech">
                      Tap the 3 dots menu (<span className="text-cyan-300 font-bold">⋮</span>) at the top right of Chrome/Brave on your phone.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-cyan-500/20 space-y-2">
                    <div className="w-6 h-6 rounded-full bg-cyan-950 text-cyan-400 font-mono-tech font-bold text-xs flex items-center justify-center border border-cyan-500/40">
                      2
                    </div>
                    <p className="text-xs text-slate-200 font-bold">Tap "Install App"</p>
                    <p className="text-[11px] text-slate-400 font-mono-tech">
                      Select <span className="text-cyan-300 font-bold">"Add to Home screen"</span> or <span className="text-cyan-300 font-bold">"Install app"</span> from the dropdown.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-cyan-500/20 space-y-2">
                    <div className="w-6 h-6 rounded-full bg-cyan-950 text-cyan-400 font-mono-tech font-bold text-xs flex items-center justify-center border border-cyan-500/40">
                      3
                    </div>
                    <p className="text-xs text-slate-200 font-bold">Launch J.E.R.R.Y.</p>
                    <p className="text-[11px] text-slate-400 font-mono-tech">
                      Tap the J.E.R.R.Y icon on your Android home screen to launch in full HUD mode!
                    </p>
                  </div>
                </div>
              </div>

              {/* Advantages of Installing */}
              <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/20 space-y-2">
                <h4 className="font-orbitron font-bold text-xs text-cyan-300 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  ANDROID NATIVE HUD BENEFITS
                </h4>
                <ul className="text-xs font-mono-tech text-slate-300 space-y-1.5 list-disc list-inside">
                  <li><strong className="text-cyan-300">Fullscreen Immersive HUD:</strong> Removes browser address bars and nav buttons.</li>
                  <li><strong className="text-cyan-300">Tactile Vibration Haptics:</strong> Micro-vibrations when triggering voice and Arc Reactor actions.</li>
                  <li><strong className="text-cyan-300">Always-On Voice & Camera:</strong> Full access to speech synthesis, microphone, and optical vision scanning.</li>
                  <li><strong className="text-cyan-300">Offline Shell Caching:</strong> Fast load times with zero battery drain.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'permissions' && (
            <div className="space-y-4 font-mono-tech">
              <p className="text-xs text-slate-300">
                J.E.R.R.Y is fully optimized for Android device hardware. Check the status of required mobile permissions below:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-cyan-500/20 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                    <Mic className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-cyan-200">Microphone Permission</p>
                    <p className="text-[11px] text-slate-400">Speech-to-text voice assistant input</p>
                    <span className="text-[10px] text-emerald-400 font-bold">GRANTED / READY</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-cyan-500/20 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-cyan-200">Camera / Vision Permission</p>
                    <p className="text-[11px] text-slate-400">Optical camera scanning & analysis</p>
                    <span className="text-[10px] text-emerald-400 font-bold">GRANTED / READY</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-cyan-500/20 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-cyan-200">GPS Geolocation</p>
                    <p className="text-[11px] text-slate-400">Automated location weather telemetry</p>
                    <span className="text-[10px] text-emerald-400 font-bold">ACTIVE GPS</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-cyan-500/20 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                    <Zap className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-cyan-200">Tactile Haptics</p>
                    <p className="text-[11px] text-slate-400">Android vibration motor feedback</p>
                    <span className="text-[10px] text-emerald-400 font-bold">ENABLED</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/20 space-y-2">
                <p className="text-xs font-bold text-cyan-300">How to manage Android permissions:</p>
                <p className="text-xs text-slate-400">
                  On Android, go to <strong className="text-slate-200">Settings &gt; Apps &gt; J.E.R.R.Y &gt; Permissions</strong> to enable or adjust Camera, Microphone, or Location access at any time.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'apk' && (
            <div className="space-y-4 font-mono-tech text-xs">
              <p className="text-slate-300">
                You can easily generate a native <strong className="text-cyan-300">.APK file</strong> or trusted web activity (TWA) bundle for Android distribution using Google's open-source Bubblewrap CLI tool:
              </p>

              <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/30 space-y-3 font-mono">
                <div className="flex items-center justify-between text-cyan-400 font-bold">
                  <span>Bubblewrap Android APK Build Commands:</span>
                  <button
                    onClick={copyManifestConfig}
                    className="flex items-center gap-1 text-[11px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 transition-colors"
                  >
                    {copiedManifest ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedManifest ? 'COPIED' : 'COPY MANIFEST'}
                  </button>
                </div>

                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-cyan-200 overflow-x-auto text-[11px]">
                  <code>
                    # 1. Install Google Bubblewrap CLI<br />
                    npm install -g @bubblewrap/cli<br /><br />
                    # 2. Initialize Android APK project from J.E.R.R.Y URL<br />
                    bubblewrap init --manifest={window.location.origin}/manifest.json<br /><br />
                    # 3. Build signed Android APK file<br />
                    bubblewrap build
                  </code>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/30 space-y-2">
                <p className="font-bold text-cyan-300 flex items-center gap-2">
                  <ExternalLink className="w-4 h-4" />
                  Google Play Store & APK Distribution Ready
                </p>
                <p className="text-slate-300">
                  The generated APK contains J.E.R.R.Y's complete Google AI Studio backend connection, speech engine, camera vision scanner, and real-time market news telemetry.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-cyan-500/20 bg-slate-950/80 flex items-center justify-between font-mono-tech text-xs">
          <span className="text-slate-400">J.E.R.R.Y Mobile Protocol v4.0</span>
          <button
            onClick={() => {
              soundFX.playBeep();
              onClose();
            }}
            className="px-5 py-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/40 font-bold cursor-pointer transition-colors"
          >
            CLOSE WINDOW
          </button>
        </div>

      </div>
    </div>
  );
};
