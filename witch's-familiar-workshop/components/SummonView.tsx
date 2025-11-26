import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface SummonViewProps {
  name: string;
  onSummon: () => void;
}

export const SummonView: React.FC<SummonViewProps> = ({ name, onSummon }) => {
  const [volume, setVolume] = useState(0);
  const [permission, setPermission] = useState<boolean | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const requestRef = useRef<number>();
  const summonedRef = useRef(false); // Ref to track if already summoned to prevent double-calls
  const THRESHOLD = 50; // Volume threshold (0-100)

  useEffect(() => {
    summonedRef.current = false;
    startListening();
    return () => stopListening();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setPermission(true);
      
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);

      source.connect(analyser);
      analyser.fftSize = 256;

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      sourceRef.current = source;

      updateVolume();
    } catch (err) {
      console.error("Mic error", err);
      setPermission(false);
    }
  };

  const stopListening = () => {
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    if (audioContextRef.current) audioContextRef.current.close();
  };

  const updateVolume = () => {
    if (!analyserRef.current) return;
    if (summonedRef.current) return;
    
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
    // Normalize roughly to 0-100
    const normalized = Math.min(100, Math.round((average / 128) * 100));
    
    setVolume(normalized);

    if (normalized > THRESHOLD && !summonedRef.current) {
      summonedRef.current = true;
      setTimeout(() => {
        onSummon();
      }, 500); // Small delay for effect
    } else {
      requestRef.current = requestAnimationFrame(updateVolume);
    }
  };

  // Manual trigger if mic fails
  const handleManualSummon = () => {
    if (summonedRef.current) return;
    summonedRef.current = true;
    onSummon();
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Visualizer Circle */}
      <div 
        className="absolute w-[600px] h-[600px] rounded-full border border-purple-500/20 transition-all duration-100 ease-out pointer-events-none"
        style={{ transform: `scale(${1 + volume / 50})`, opacity: 0.1 + volume / 200 }}
      ></div>
      <div 
        className="absolute w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-3xl transition-all duration-75 ease-out pointer-events-none"
        style={{ transform: `scale(${1 + volume / 30})` }}
      ></div>

      <div className="z-10 text-center max-w-lg">
        <h2 className="text-xl text-indigo-300 uppercase tracking-widest mb-8">The Ritual of Calling</h2>
        
        <h1 className="text-6xl md:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-100 to-amber-500 mb-12 drop-shadow-[0_0_15px_rgba(251,191,36,0.5)] magic-font">
          {name}
        </h1>

        <div className="mb-8 h-2 bg-indigo-900/50 w-full rounded-full overflow-hidden border border-indigo-500/30">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-amber-500 transition-all duration-75 ease-out"
            style={{ width: `${Math.min(100, (volume / THRESHOLD) * 100)}%` }}
          ></div>
        </div>

        <div className="flex justify-center mb-6">
          <div className={`p-4 rounded-full ${permission ? 'bg-indigo-900/50 text-indigo-300' : 'bg-red-900/50 text-red-300'}`}>
             {permission === null ? <Mic className="animate-pulse" /> : permission ? <Mic /> : <MicOff />}
          </div>
        </div>

        <p className="text-lg text-slate-300">
          {permission === false 
            ? "Microphone access denied. Please enable it to summon." 
            : "Call out the name loudly to summon your familiar!"}
        </p>
        
        {/* Fallback button if mic fails or user is shy */}
        <button 
          onClick={handleManualSummon}
          className="mt-8 text-xs text-indigo-500 underline hover:text-indigo-300 cursor-pointer"
        >
          (Skip Ritual - Debug/Silent Mode)
        </button>
      </div>
    </div>
  );
};