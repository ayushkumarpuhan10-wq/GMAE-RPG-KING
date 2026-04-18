import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, Activity, Lock, Terminal, ScanFace } from 'lucide-react';

type SequenceState = 'INITIALIZING' | 'FACE_SCAN' | 'PASSWORD_PROMPT' | 'VERIFIED' | 'WELCOME_TEXT' | 'DONE';

const WelcomeOverlay: React.FC = () => {
  const [state, setState] = useState<SequenceState>('INITIALIZING');
  const [visible, setVisible] = useState(true);
  const [text, setText] = useState('');
  const [glitch, setGlitch] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fullText = 'SYSTEM_AWAKENING: AYUSH_KUMAR_PUHAN...';

  const [scanProgress, setScanProgress] = useState(0);

  useEffect(() => {
    // Initial delay
    const timer = setTimeout(() => {
      setState('FACE_SCAN');
    }, 2000);
    
    const glitchTimer = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 50);
    }, 3000);

    return () => {
      clearTimeout(timer);
      clearInterval(glitchTimer);
    };
  }, []);

  useEffect(() => {
    if (state === 'FACE_SCAN') {
      let progress = 0;
      
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => console.error("Camera access denied", err));

      const scanInterval = setInterval(() => {
        progress += Math.random() * 8;
        if (progress >= 100) {
          progress = 100;
          clearInterval(scanInterval);
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
          }
          setTimeout(() => setState('PASSWORD_PROMPT'), 1000);
        }
        setScanProgress(progress);
      }, 300);
      
      return () => {
        clearInterval(scanInterval);
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      };
    }
  }, [state]);

  useEffect(() => {
    if (state === 'PASSWORD_PROMPT' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [state]);

  const verifyPassword = () => {
    if (passcode === 'AYUSHKUMAR@2010') {
      setState('VERIFIED');
      setTimeout(() => setState('WELCOME_TEXT'), 1500);
    } else {
      setPasscodeError(true);
      setTimeout(() => setPasscodeError(false), 500);
      setPasscode('');
    }
  };

  useEffect(() => {
    if (state === 'WELCOME_TEXT') {
      let i = 0;
      const timer = setInterval(() => {
        setText(fullText.substring(0, i));
        i++;
        if (i > fullText.length) {
          clearInterval(timer);
          setTimeout(() => {
            setVisible(false);
            setState('DONE');
          }, 2000);
        }
      }, 100);
      return () => clearInterval(timer);
    }
  }, [state]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[#050505] flex items-center justify-center overflow-hidden transition-all duration-1000 font-mono">
      {/* Full Screen Terminal Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,243,255,0.08),transparent_70%)]"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.4)_50%),linear-gradient(90deg,rgba(255,0,0,0.08),rgba(0,255,0,0.03),rgba(0,0,118,0.08))] bg-[length:100%_3px,4px_100%] pointer-events-none opacity-40"></div>
      
      {/* Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="w-full h-[3px] bg-blue-400/40 shadow-[0_0_20px_#00f3ff] absolute top-0 animate-[scan_3s_linear_infinite]"></div>
      </div>

      {/* Hexagon Grid Background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M30 0l25.98 15v30L30 60 4.02 45V15z\' fill-opacity=\'0\' stroke=\'%2300f3ff\' stroke-width=\'1\'/%3E%3C/svg%3E")' }}></div>

      <div className={`relative flex flex-col w-full h-full max-w-7xl p-8 md:p-16 ${glitch ? 'animate-glitch' : ''}`}>
        
        {state === 'INITIALIZING' && (
          <div className="flex flex-col h-full justify-end pb-20">
            <div className="text-blue-500 mb-6 animate-pulse"><Terminal size={64} /></div>
            <div className="text-blue-400 text-2xl md:text-5xl tracking-widest uppercase space-y-4 font-bold">
              <div>&gt; INITIATING_SOUL_LINK...</div>
              <div className="animate-pulse text-blue-300">&gt; SYNCHRONIZING_MANA_CORE...</div>
            </div>
          </div>
        )}

        {state === 'FACE_SCAN' && (
          <div className="flex flex-col h-full justify-center items-center text-center w-full">
            <div className="relative w-64 h-64 md:w-96 md:h-96 border-2 border-blue-500/50 rounded-3xl overflow-hidden mb-8 bg-black/40 shadow-[0_0_50px_rgba(0,243,255,0.1)]">
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-400 rounded-tl-2xl"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-400 rounded-tr-2xl"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-400 rounded-bl-2xl"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-400 rounded-br-2xl"></div>
              
              <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover opacity-60 grayscale contrast-125" />
              
              <div className="absolute inset-0 flex items-center justify-center opacity-20 mix-blend-overlay">
                <ScanFace size={120} className="text-blue-400" />
              </div>

              {/* 3D Neon Face Mesh Overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-70 mix-blend-screen animate-pulse">
                <svg viewBox="0 0 100 100" className="w-[80%] h-[80%] drop-shadow-[0_0_15px_rgba(0,243,255,1)]" style={{ transform: 'perspective(400px) rotateX(5deg) rotateY(0deg)' }}>
                  <g stroke="#00f3ff" strokeWidth="0.5" fill="none" opacity="0.9">
                    <polygon points="30,20 50,15 70,20 60,35 40,35" />
                    <polygon points="20,40 40,35 50,45 30,50" />
                    <polygon points="80,40 60,35 50,45 70,50" />
                    <polygon points="50,45 45,65 55,65" />
                    <polygon points="20,40 30,50 35,70 15,60" />
                    <polygon points="80,40 70,50 65,70 85,60" />
                    <polygon points="35,70 45,65 55,65 65,70 50,85" />
                    <polyline points="30,20 20,40 15,60 35,70 50,85 65,70 85,60 80,40 70,20" />
                    <line x1="50" y1="15" x2="50" y2="45" />
                    <line x1="30" y1="50" x2="45" y2="65" />
                    <line x1="70" y1="50" x2="55" y2="65" />
                  </g>
                </svg>
              </div>
              
              {/* Scanning line */}
              <div 
                className="absolute left-0 right-0 h-1 bg-blue-400 shadow-[0_0_20px_#00f3ff]"
                style={{ top: `${scanProgress}%`, transition: 'top 0.3s ease-out' }}
              ></div>
              
              {/* Grid overlay */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>
            </div>
            
            <div className="text-2xl md:text-4xl text-blue-400 mb-4 tracking-[0.2em] font-bold uppercase drop-shadow-[0_0_10px_rgba(0,243,255,0.5)]">
              &gt; MEASURING_AURA_LEVEL
            </div>
            
            <div className="w-full max-w-md h-4 bg-blue-950/50 rounded-full overflow-hidden border border-blue-900/50 relative">
              <div 
                className="h-full bg-blue-400 shadow-[0_0_20px_#00f3ff] transition-all duration-300 ease-out relative"
                style={{ width: `${scanProgress}%` }}
              >
                <div className="absolute right-0 top-0 bottom-0 w-4 bg-white/50 blur-[2px]"></div>
              </div>
            </div>
            <div className="text-blue-300 mt-2 font-mono text-xl">{Math.round(scanProgress)}%</div>
          </div>
        )}

        {(state === 'PASSWORD_PROMPT' || state === 'VERIFIED') && (
          <div className="flex flex-col h-full justify-center items-center text-center w-full">
            <div className="text-blue-500 mb-12 relative">
              <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full"></div>
              <Lock size={96} className={`relative z-10 ${state === 'VERIFIED' ? 'text-emerald-500 drop-shadow-[0_0_30px_rgba(16,185,129,0.8)]' : 'drop-shadow-[0_0_30px_rgba(0,243,255,0.5)]'}`} />
            </div>
            
            <div className="text-3xl md:text-6xl text-blue-400 mb-6 tracking-[0.2em] font-bold uppercase drop-shadow-[0_0_10px_rgba(0,243,255,0.5)]">
              &gt; AUTHENTICATION_REQUIRED
            </div>
            
            <div className="text-slate-400 mb-16 text-lg md:text-2xl tracking-[0.3em] uppercase">
              PLEASE ENTER SOUL_PASSCODE TO AWAKEN SYSTEM
            </div>

            <div className="flex flex-col items-center w-full max-w-4xl mx-auto">
              <div className="flex items-center gap-6 text-4xl md:text-7xl text-blue-400 w-full bg-black/50 p-8 rounded-2xl border border-blue-500/30 backdrop-blur-md shadow-[0_0_50px_rgba(0,243,255,0.1)] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-transparent opacity-50"></div>
                <span className="animate-pulse relative z-10">&gt;</span>
                <div className="relative flex-1 z-10">
                  <input 
                    ref={inputRef}
                    type="password" 
                    value={passcode}
                    onChange={e => setPasscode(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && verifyPassword()}
                    className={`bg-transparent border-none outline-none w-full ${passcodeError ? 'text-red-500' : 'text-blue-400'} tracking-[0.5em] font-bold`}
                    autoFocus
                    disabled={state === 'VERIFIED'}
                    placeholder="ENTER_PASSCODE"
                  />
                </div>
              </div>
              
              {/* High-tech progress bar */}
              <div className="w-full max-w-4xl mt-6 h-2 bg-blue-950/50 rounded-full overflow-hidden border border-blue-900/50 relative">
                <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(0,243,255,0.2)_50%,transparent_100%)] animate-[scan_2s_linear_infinite]"></div>
                <div 
                  className={`h-full transition-all duration-300 ease-out relative ${passcodeError ? 'bg-red-500 shadow-[0_0_20px_#ef4444]' : 'bg-blue-400 shadow-[0_0_20px_#00f3ff]'}`} 
                  style={{ width: `${Math.min(passcode.length * 10, 100)}%` }}
                >
                  <div className="absolute right-0 top-0 bottom-0 w-4 bg-white/50 blur-[2px]"></div>
                </div>
              </div>
            </div>

            {passcodeError && (
              <div className="mt-12 text-red-500 text-2xl md:text-4xl tracking-widest animate-pulse font-bold drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]">
                [!] ACCESS_DENIED. INVALID_CREDENTIALS.
              </div>
            )}

            {state === 'VERIFIED' && (
              <div className="mt-12 text-emerald-400 text-2xl md:text-4xl tracking-widest animate-pulse flex items-center gap-6 font-bold drop-shadow-[0_0_15px_rgba(16,185,129,0.8)]">
                <ShieldCheck size={48} />
                [OK] SOUL_VERIFIED. UNLOCKING_POTENTIAL...
              </div>
            )}
          </div>
        )}

        {state === 'WELCOME_TEXT' && (
          <div className="flex flex-col h-full justify-center items-center">
            <div className="text-sm md:text-xl text-blue-500 tracking-[0.5em] mb-8 uppercase opacity-50 animate-pulse flex items-center gap-4">
              <ShieldCheck size={24} /> SYSTEM_ONLINE
            </div>
            <h1 className="text-5xl md:text-8xl font-cyber text-blue-400 neon-text tracking-tighter text-center leading-tight">
              {text}
              <span className="animate-pulse">_</span>
            </h1>
            <div className="mt-16 flex gap-4 w-full max-w-2xl">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex-1 h-2 bg-blue-500/20 rounded-full overflow-hidden">
                  <div className="w-full h-full bg-blue-500 animate-[loading_1.5s_ease-in-out_infinite]" style={{ animationDelay: `${i * 0.1}s` }}></div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes scan {
          0% { top: -10%; }
          100% { top: 110%; }
        }
      `}</style>
    </div>
  );
};

export default WelcomeOverlay;
