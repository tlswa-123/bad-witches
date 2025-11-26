import React from 'react';
import { MagicName } from '../types';
import { Sparkles, Loader2 } from 'lucide-react';

interface NamingViewProps {
  status: string;
  names: MagicName[];
  onSelect: (name: MagicName) => void;
  species: string;
}

export const NamingView: React.FC<NamingViewProps> = ({ status, names, onSelect, species }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-2xl w-full">
        
        <div className="mb-12">
          <div className="inline-block p-4 rounded-full bg-indigo-950/50 border border-indigo-500/30 mb-6 relative">
             <div className="absolute inset-0 animate-ping rounded-full bg-indigo-500/10"></div>
            {status === 'analyzing' && <Loader2 className="w-8 h-8 animate-spin text-amber-300" />}
            {status === 'generating_names' && <Sparkles className="w-8 h-8 animate-pulse text-purple-300" />}
            {status === 'generating_image' && <Sparkles className="w-8 h-8 text-green-300" />}
          </div>
          
          <h2 className="text-3xl font-bold magic-font mb-4">
            {status === 'analyzing' && "Divining the object's soul..."}
            {status === 'generating_names' && "Consulting the ancient scrolls..."}
            {(status === 'generating_image' || status === 'complete') && `A ${species} is taking shape!`}
          </h2>
          <p className="text-indigo-200">
            {status === 'generating_image' 
              ? "While the form coalesces, choose the true name of your companion." 
              : "Please wait while the magic weaves..."}
          </p>
        </div>

        {names.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up">
            {names.map((n) => (
              <button
                key={n.id}
                onClick={() => onSelect(n)}
                className="group glass-panel p-6 rounded-2xl hover:bg-purple-900/40 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] text-left"
              >
                <div className="text-2xl font-bold text-amber-200 mb-2 font-serif group-hover:text-amber-100">
                  {n.name}
                </div>
                <div className="text-sm text-indigo-200 group-hover:text-white leading-relaxed">
                  {n.meaning}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};