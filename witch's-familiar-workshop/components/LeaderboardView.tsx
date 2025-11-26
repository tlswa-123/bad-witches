import React from 'react';
import { Familiar, AppView } from '../types';
import { Crown, Star } from 'lucide-react';

interface LeaderboardViewProps {
  familiars: Familiar[];
  onNavigate: (view: AppView) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ familiars, onNavigate }) => {
  
  // Sort by magic points descending
  const sorted = [...familiars].sort((a, b) => b.magicPoints - a.magicPoints).slice(0, 10);

  return (
    <div className="min-h-screen pt-12 pb-24 px-4 md:px-12 flex flex-col items-center">
       <div className="w-full max-w-3xl">
          <div className="text-center mb-12">
             <Crown className="w-16 h-16 text-amber-400 mx-auto mb-4 drop-shadow-[0_0_10px_rgba(251,191,36,0.6)]" />
             <h1 className="text-5xl font-bold magic-font text-amber-100 mb-2 magic-text-glow">Archmage Rankings</h1>
             <p className="text-purple-200">The most powerful spirits in the realm.</p>
          </div>

          <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl overflow-hidden border border-white/10">
             {sorted.map((f, index) => (
               <div key={f.id} className="flex items-center p-6 border-b border-white/5 hover:bg-white/5 transition">
                  <div className="w-12 text-2xl font-bold text-slate-500 font-mono">
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                  </div>
                  
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-indigo-500/50 mx-4">
                     <img src={f.generatedAnimalImage || f.originalItemImage} className="w-full h-full object-cover" />
                  </div>

                  <div className="flex-1">
                     <h3 className="text-xl font-bold text-white">{f.name}</h3>
                     <p className="text-sm text-indigo-300">{f.species}</p>
                  </div>

                  <div className="text-right">
                    <div className="text-2xl font-bold text-amber-400 flex items-center justify-end gap-1">
                       {f.magicPoints} <Star size={16} fill="currentColor" />
                    </div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider">Magic Points</div>
                  </div>
               </div>
             ))}
          </div>
       </div>
    </div>
  );
};