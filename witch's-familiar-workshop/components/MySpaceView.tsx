import React, { useState } from 'react';
import { Familiar, AppView } from '../types';
import { Trash2, Edit2, Star, Check, X, ArrowLeft, Crown } from 'lucide-react';

interface MySpaceViewProps {
  familiars: Familiar[];
  mainFamiliarId: string | null;
  onDelete: (id: string) => void;
  onRename: (id: string, newName: string) => void;
  onSetMain: (id: string) => void;
  onNavigate: (view: AppView) => void;
}

export const MySpaceView: React.FC<MySpaceViewProps> = ({ familiars, mainFamiliarId, onDelete, onRename, onSetMain, onNavigate }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Split familiars for display placement (Shelf vs Table)
  // Max 10 items.
  const limitedFamiliars = familiars.slice(0, 10);
  const shelfItems = limitedFamiliars.slice(0, 5);
  const tableItems = limitedFamiliars.slice(5, 10);

  const startEditing = (f: Familiar) => {
    setEditingId(f.id);
    setEditName(f.name);
  };

  const saveEdit = (id: string) => {
    if (editName.trim()) {
      onRename(id, editName.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-[#2a1b0e]">
       {/* Cabin Background */}
       <div 
        className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1621262372297-c20573943486?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center opacity-40"
      ></div>
      
      {/* Room Structure Overlay (Simulating Shelves and Table) */}
      <div className="absolute inset-0 pointer-events-none">
         {/* Top Shelf Background Shadow */}
         <div className="absolute top-[25%] left-[10%] right-[10%] h-4 bg-black/40 blur-md rounded-full"></div>
         <div className="absolute top-[26%] left-[10%] right-[10%] h-2 bg-[#3e2723] shadow-lg rounded"></div>

         {/* Table Background Shadow */}
         <div className="absolute bottom-0 left-0 right-0 h-[35%] bg-gradient-to-t from-[#3e2723] to-[#5d4037] shadow-[0_-10px_30px_rgba(0,0,0,0.5)] border-t-[8px] border-[#2a1b0e]"></div>
      </div>

      {/* UI Controls */}
      <div className="absolute top-0 left-0 right-0 p-6 z-50 flex justify-between items-start">
         <button 
           onClick={() => onNavigate(AppView.FOREST)}
           className="flex items-center gap-2 text-amber-200 hover:text-white transition group"
         >
           <div className="p-2 rounded-full glass-panel group-hover:bg-white/10"><ArrowLeft size={20} /></div>
           <span className="font-bold tracking-widest text-sm uppercase">Back to Forest</span>
         </button>

         <div className="text-right">
            <h1 className="text-3xl font-bold magic-font text-amber-100 magic-text-glow">My Witch's Hut</h1>
            <p className="text-amber-300/60 text-sm">{familiars.length} / 10 Companions</p>
         </div>

         <button 
           onClick={() => onNavigate(AppView.LEADERBOARD)}
           className="flex items-center gap-2 text-purple-200 hover:text-white transition group"
         >
           <span className="font-bold tracking-widest text-sm uppercase">Leaderboard</span>
           <div className="p-2 rounded-full glass-panel group-hover:bg-white/10"><Crown size={20} /></div>
         </button>
      </div>

      {/* Interactable Layer */}
      <div className="absolute inset-0 z-10 flex flex-col">
        
        {/* Shelf Area */}
        <div className="h-[40%] relative flex items-end justify-center px-12 pb-6 gap-8">
           {shelfItems.map((f, i) => (
             <FamiliarProp 
               key={f.id} 
               familiar={f} 
               isMain={mainFamiliarId === f.id}
               isSelected={selectedId === f.id}
               onClick={() => setSelectedId(f.id)}
             />
           ))}
        </div>

        {/* Table Area */}
        <div className="h-[60%] relative flex items-center justify-center px-12 pb-20 gap-12 flex-wrap content-end">
           {tableItems.map((f, i) => (
             <FamiliarProp 
               key={f.id} 
               familiar={f} 
               isMain={mainFamiliarId === f.id}
               isSelected={selectedId === f.id}
               onClick={() => setSelectedId(f.id)}
             />
           ))}
        </div>
      </div>

      {/* Selected Familiar Management Modal/Overlay */}
      {selectedId && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setSelectedId(null)}>
           <div className="bg-[#1a1625] border border-amber-500/30 rounded-2xl p-6 max-w-sm w-full shadow-2xl transform scale-100 animate-fade-in-up" onClick={e => e.stopPropagation()}>
              {(() => {
                const f = familiars.find(fam => fam.id === selectedId);
                if (!f) return null;
                const isMain = mainFamiliarId === f.id;

                return (
                  <div className="flex flex-col items-center text-center">
                     <div className="relative w-32 h-32 rounded-full border-4 border-amber-500/20 overflow-hidden mb-4 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                        <img src={f.generatedAnimalImage || f.originalItemImage} className="w-full h-full object-cover" />
                     </div>

                     {editingId === f.id ? (
                        <div className="flex items-center gap-2 mb-4">
                          <input 
                            type="text" 
                            value={editName} 
                            onChange={(e) => setEditName(e.target.value)}
                            className="bg-black/30 border border-indigo-500 rounded px-2 py-1 text-white text-lg focus:outline-none w-32"
                            autoFocus
                          />
                          <button onClick={() => saveEdit(f.id)} className="text-green-400 p-1"><Check size={20} /></button>
                          <button onClick={() => setEditingId(null)} className="text-red-400 p-1"><X size={20} /></button>
                        </div>
                      ) : (
                        <h2 className="text-2xl font-bold text-amber-100 mb-1 flex items-center gap-2">
                          {f.name}
                          <button onClick={() => startEditing(f)} className="opacity-50 hover:opacity-100"><Edit2 size={16} /></button>
                        </h2>
                      )}

                     <p className="text-indigo-300 text-sm mb-6">{f.species} • {f.magicPoints} MP</p>

                     <div className="grid grid-cols-2 gap-3 w-full">
                        <button 
                          onClick={() => { onSetMain(f.id); setSelectedId(null); }}
                          disabled={isMain}
                          className={`col-span-2 py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition ${isMain ? 'bg-amber-500/20 text-amber-500 cursor-default' : 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg'}`}
                        >
                          <Star size={18} fill={isMain ? "currentColor" : "none"} />
                          {isMain ? 'Main Companion' : 'Set as Main'}
                        </button>
                        
                        <button 
                          onClick={() => { onDelete(f.id); setSelectedId(null); }}
                          className="col-span-2 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-900/30 transition flex items-center justify-center gap-2"
                        >
                          <Trash2 size={18} />
                          Release (Delete)
                        </button>
                     </div>
                  </div>
                );
              })()}
           </div>
        </div>
      )}
    </div>
  );
};

const FamiliarProp: React.FC<{ 
  familiar: Familiar, 
  isMain: boolean, 
  isSelected: boolean,
  onClick: () => void 
}> = ({ familiar, isMain, isSelected, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`relative cursor-pointer transition-all duration-300 group hover:-translate-y-2 ${isSelected ? 'scale-110 z-20' : 'z-0'}`}
    >
      {/* Glow if Main */}
      {isMain && <div className="absolute inset-0 bg-amber-500/30 blur-xl rounded-full animate-pulse"></div>}

      {/* Image (Styled to look like a prop/cutout) */}
      <div className={`relative w-24 h-24 md:w-32 md:h-32 rounded-2xl overflow-hidden border-2 shadow-2xl transition-all ${isMain ? 'border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.4)]' : 'border-black/30 group-hover:border-white/30'}`}>
         {/* Radial Mask to soften background edges for better integration */}
         <div className="w-full h-full bg-black">
           <img 
             src={familiar.generatedAnimalImage || familiar.originalItemImage} 
             className="w-full h-full object-cover" 
             style={{ maskImage: 'radial-gradient(circle, white 60%, transparent 100%)', WebkitMaskImage: 'radial-gradient(circle, white 60%, transparent 100%)' }}
           />
         </div>
      </div>
      
      {/* Name Label */}
      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-black/60 px-3 py-1 rounded-full text-xs text-amber-100 whitespace-nowrap opacity-0 group-hover:opacity-100 transition">
        {familiar.name}
      </div>

      {isMain && (
        <div className="absolute -top-3 -right-3 bg-amber-500 text-indigo-900 rounded-full p-1 shadow-lg">
           <Star size={14} fill="currentColor" />
        </div>
      )}
    </div>
  );
};