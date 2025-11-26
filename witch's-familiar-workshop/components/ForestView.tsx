import React, { useState } from 'react';
import { Familiar, AppView } from '../types';
import { Heart, Skull, ArrowRight, Ghost, Trees } from 'lucide-react';

interface ForestViewProps {
  familiars: Familiar[];
  onInteract: (id: string, delta: number) => void;
  onNavigate: (view: AppView) => void;
}

export const ForestView: React.FC<ForestViewProps> = ({ familiars, onInteract, onNavigate }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Split familiars into 5 rows (lanes)
  const lanes = Array.from({ length: 5 }, (_, i) => 
    familiars.filter((_, index) => index % 5 === i)
  );

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-900">
      {/* Background Layer */}
      <div 
        className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1511497584788-876760111969?q=80&w=2664&auto=format&fit=crop')] bg-cover bg-center opacity-60"
        style={{ filter: 'hue-rotate(260deg) contrast(1.2)' }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/80 via-transparent to-black/40"></div>
      
      {/* Fireflies/Magic Particles */}
      <div className="absolute inset-0 pointer-events-none">
         {[...Array(20)].map((_, i) => (
           <div 
             key={i}
             className="absolute w-1 h-1 bg-amber-300 rounded-full animate-ping"
             style={{
               top: `${Math.random() * 100}%`,
               left: `${Math.random() * 100}%`,
               animationDuration: `${2 + Math.random() * 3}s`,
               animationDelay: `${Math.random() * 2}s`
             }}
           ></div>
         ))}
      </div>

      {/* Header UI */}
      <div className="absolute top-0 left-0 right-0 p-6 z-50 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent">
        <div>
           <h1 className="text-4xl font-bold magic-font text-emerald-300 magic-text-glow flex items-center gap-2">
             <Trees className="w-8 h-8" /> Magic Forest
           </h1>
           <p className="text-slate-300 text-sm">Where all spirits roam. Hover to interact.</p>
        </div>
        <div className="flex gap-4">
           <button 
             onClick={() => onNavigate(AppView.MY_SPACE)}
             className="px-4 py-2 rounded-full glass-panel text-amber-200 hover:bg-amber-900/40 transition text-sm font-bold tracking-widest border border-amber-500/30"
           >
             My Space
           </button>
           <button 
             onClick={() => onNavigate(AppView.LEADERBOARD)}
             className="px-4 py-2 rounded-full glass-panel text-purple-200 hover:bg-purple-900/40 transition text-sm font-bold tracking-widest border border-purple-500/30"
           >
             Rankings
           </button>
        </div>
      </div>

      {/* Flying Lanes */}
      <div className="absolute inset-0 flex flex-col justify-center pt-20 pb-20 gap-8 pointer-events-none">
        {lanes.map((laneFamiliars, laneIndex) => (
          <div key={laneIndex} className="relative w-full h-24 flex items-center">
            {laneFamiliars.map((f, i) => {
              // Calculate random duration and delay for natural variation
              const duration = 20 + (f.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 15); 
              const delay = (i * 5) % 15;
              
              return (
                <div
                  key={f.id}
                  className="absolute pointer-events-auto group cursor-pointer"
                  style={{
                    animation: `flyRight ${duration}s linear infinite`,
                    animationDelay: `-${delay}s`, // Negative delay to start mid-screen
                    top: `${(i % 2) * 20}px` // Slight vertical stagger
                  }}
                  onMouseEnter={() => setHoveredId(f.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  {/* The Flying Unit */}
                  <div className="relative">
                    {/* Tooltip Bubble */}
                    <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-48 glass-panel bg-indigo-950/90 rounded-xl p-3 border border-indigo-400/30 transition-all duration-300 z-50 ${hoveredId === f.id ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}>
                        <div className="text-xs text-indigo-300 uppercase tracking-wider mb-1">Past Life</div>
                        <div className="w-8 h-8 rounded-md overflow-hidden border border-white/20 mb-2">
                           <img src={f.originalItemImage} className="w-full h-full object-cover" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-1">{f.name}</h3>
                        <div className="text-xs text-slate-400 mb-3">{f.species}</div>
                        <div className="flex justify-between items-center border-t border-white/10 pt-2">
                           <span className="text-amber-400 font-bold text-xs">{f.magicPoints} MP</span>
                           <div className="flex gap-2">
                              <button 
                                onClick={(e) => { e.stopPropagation(); onInteract(f.id, 10); }}
                                className="p-1.5 hover:bg-pink-500/30 rounded-full text-pink-300 transition"
                                title="Bless (+10 MP)"
                              >
                                <Heart size={14} />
                              </button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); onInteract(f.id, -5); }}
                                className="p-1.5 hover:bg-red-500/30 rounded-full text-red-300 transition"
                                title="Curse (-5 MP)"
                              >
                                <Skull size={14} />
                              </button>
                           </div>
                        </div>
                        {/* Triangle Arrow */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-indigo-900/90"></div>
                    </div>

                    {/* Animal Character */}
                    <div className="relative z-10 w-24 h-24 transition-transform duration-300 group-hover:scale-110">
                       {/* Circular Mask to "Remove" Background visually */}
                       <div className="w-20 h-20 mx-auto rounded-full overflow-hidden border-2 border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.3)] bg-black">
                          <img src={f.generatedAnimalImage || f.originalItemImage} className="w-full h-full object-cover" />
                       </div>
                    </div>

                    {/* Broomstick */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-2 bg-amber-700 -rotate-6 rounded-full shadow-lg z-0 flex items-center">
                       {/* Broom Tail */}
                       <div className="absolute -left-2 w-8 h-8 bg-amber-200/20 rounded-full blur-sm"></div>
                       <div className="absolute -left-4 top-1/2 -translate-y-1/2 border-r-[20px] border-r-amber-800 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent h-0 w-0"></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes flyRight {
          0% { transform: translateX(-150px) translateY(0px); }
          25% { transform: translateX(calc(25vw - 40px)) translateY(-10px); }
          50% { transform: translateX(calc(50vw - 40px)) translateY(0px); }
          75% { transform: translateX(calc(75vw - 40px)) translateY(10px); }
          100% { transform: translateX(calc(100vw + 150px)) translateY(0px); }
        }
      `}</style>
    </div>
  );
};