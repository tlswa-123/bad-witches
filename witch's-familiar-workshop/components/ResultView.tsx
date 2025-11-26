import React from 'react';
import { Familiar } from '../types';
import { Download, Sparkles, Loader2 } from 'lucide-react';

interface ResultViewProps {
  familiar: Familiar;
  status: string;
  onRelease: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({ familiar, status, onRelease }) => {
  
  const isGenerating = status !== 'complete';
  const imageUrl = familiar.generatedAnimalImage || familiar.originalItemImage;

  const handleDownload = () => {
    if (!familiar.generatedAnimalImage) return;
    const link = document.createElement('a');
    link.href = familiar.generatedAnimalImage;
    link.download = `${familiar.name}_familiar.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
      
      {/* Light Burst Animation for arrival */}
      <div className="absolute inset-0 pointer-events-none bg-white animate-[fadeOut_2s_ease-out_forwards] z-50 opacity-0"></div>

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        
        {/* Image Card */}
        <div className="order-2 md:order-1 relative group perspective-1000">
          <div className="glass-panel p-2 rounded-3xl border border-amber-500/30 shadow-[0_0_50px_rgba(124,58,237,0.3)] transform transition-transform duration-700 hover:rotate-y-12">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-black/50">
              {isGenerating ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-indigo-300">
                  <Loader2 className="w-12 h-12 animate-spin mb-4" />
                  <span className="text-sm tracking-widest uppercase">Weaving Matter...</span>
                </div>
              ) : (
                <img 
                  src={imageUrl} 
                  alt={familiar.name} 
                  className="w-full h-full object-cover animate-fade-in" 
                />
              )}
              
              {/* Original Item Overlay (Hover) */}
              <div className="absolute bottom-4 right-4 w-16 h-16 rounded-lg border-2 border-white/20 overflow-hidden shadow-lg opacity-50 hover:opacity-100 transition">
                <img src={familiar.originalItemImage} className="w-full h-full object-cover" alt="Origin" />
              </div>
            </div>
          </div>
        </div>

        {/* Info & Actions */}
        <div className="order-1 md:order-2 text-center md:text-left">
          <div className="mb-2 text-amber-400 font-bold tracking-widest text-sm uppercase">Familiar Summoned</div>
          <h1 className="text-6xl font-bold magic-font text-white mb-2 magic-text-glow">{familiar.name}</h1>
          <h3 className="text-2xl text-purple-300 font-serif italic mb-6">{familiar.species}</h3>
          
          <p className="text-indigo-100 leading-relaxed mb-8 opacity-90">
            {familiar.description}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
             <button
              onClick={handleDownload}
              disabled={isGenerating}
              className="px-6 py-3 rounded-xl border border-indigo-400/50 text-indigo-200 hover:bg-indigo-900/50 hover:text-white transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
             >
               <Download size={18} />
               <span>Save Portrait</span>
             </button>

             <button
              onClick={onRelease}
              disabled={isGenerating}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:shadow-[0_0_30px_rgba(245,158,11,0.6)] hover:scale-105 transition transform flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
             >
               <Sparkles size={18} />
               <span>Release to Forest</span>
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};