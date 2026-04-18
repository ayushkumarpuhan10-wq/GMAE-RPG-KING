import React, { useState, useRef, useEffect } from 'react';
import { Music, Play, Pause, Volume2, VolumeX, Upload } from 'lucide-react';

const MusicPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<string | null>(null);
  const [trackName, setTrackName] = useState<string>('NO_TRACK_LOADED');
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCurrentTrack(url);
      setTrackName(file.name.replace(/\.[^/.]+$/, "").toUpperCase());
      setIsPlaying(true);
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play();
      }
    }
  };

  const togglePlay = () => {
    if (!currentTrack) {
      fileInputRef.current?.click();
      return;
    }
    
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play();
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-black/60 backdrop-blur-md border border-blue-500/30 p-3 rounded-2xl shadow-[0_0_20px_rgba(0,243,255,0.1)] group hover:border-blue-500/60 transition-all">
      <audio 
        ref={audioRef} 
        loop 
        onEnded={() => setIsPlaying(false)}
      />
      
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept="audio/*" 
        className="hidden" 
      />

      <button 
        onClick={() => fileInputRef.current?.click()}
        className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-950/50 text-blue-400 hover:bg-blue-900 hover:text-blue-300 transition-colors"
        title="Load Audio File"
      >
        <Upload size={14} />
      </button>

      <button 
        onClick={togglePlay}
        className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/50 hover:bg-blue-500 hover:text-black transition-all shadow-[0_0_10px_rgba(0,243,255,0.2)]"
      >
        {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-1" />}
      </button>

      <div className="flex flex-col justify-center w-32 overflow-hidden">
        <div className="text-[8px] font-cyber text-slate-500 uppercase tracking-widest mb-1">
          BGM_OVERRIDE
        </div>
        <div className="text-[10px] font-mono text-blue-300 truncate animate-pulse">
          {trackName}
        </div>
      </div>

      <div className="flex items-center gap-2 border-l border-blue-900/50 pl-3 ml-1">
        <button onClick={toggleMute} className="text-blue-500/70 hover:text-blue-400 transition-colors">
          {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-16 h-1 bg-blue-950 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-400 [&::-webkit-slider-thumb]:rounded-full"
        />
      </div>
    </div>
  );
};

export default MusicPlayer;
