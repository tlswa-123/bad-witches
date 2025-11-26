import React, { useState, useEffect } from 'react';
import { AppView, Familiar, GameState, INITIAL_FOREST_FAMILIARS, MagicName } from './types';
import { analyzeObjectAndGetSpecies, generateFamiliarImage, generateMagicalNames } from './services/geminiService';
import { UploadView } from './components/UploadView';
import { NamingView } from './components/NamingView';
import { SummonView } from './components/SummonView';
import { ResultView } from './components/ResultView';
import { ForestView } from './components/ForestView';
import { MySpaceView } from './components/MySpaceView';
import { LeaderboardView } from './components/LeaderboardView';
import { ArrowLeft } from 'lucide-react';

export default function App() {
  // --- State ---
  const [state, setState] = useState<GameState>({
    view: AppView.UPLOAD,
    currentFamiliarId: null,
    mainFamiliarId: null,
    familiars: {},
    userFamiliarIds: [],
    forestFamiliarIds: [],
    generationStatus: 'idle',
    generatedNames: [],
    selectedName: null,
  });

  // Load initial forest data
  useEffect(() => {
    const initialFamiliars: Record<string, Familiar> = {};
    const forestIds: string[] = [];

    INITIAL_FOREST_FAMILIARS.forEach(f => {
      initialFamiliars[f.id] = f;
      forestIds.push(f.id);
    });

    setState(prev => ({
      ...prev,
      familiars: { ...prev.familiars, ...initialFamiliars },
      forestFamiliarIds: [...prev.forestFamiliarIds, ...forestIds]
    }));
  }, []);

  // --- Actions ---

  const handleImageUpload = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = (e.target?.result as string).split(',')[1];
      const fullBase64 = e.target?.result as string;

      const newId = `familiar_${Date.now()}`;
      
      // Initialize familiar in state
      const newFamiliar: Familiar = {
        id: newId,
        owner: 'user',
        originalItemImage: fullBase64,
        generatedAnimalImage: null,
        name: '',
        species: '',
        magicPoints: 0,
        description: '',
        createdAt: Date.now()
      };

      setState(prev => ({
        ...prev,
        currentFamiliarId: newId,
        familiars: { ...prev.familiars, [newId]: newFamiliar },
        view: AppView.NAMING,
        generationStatus: 'analyzing'
      }));

      // 1. Analyze Image
      try {
        const analysis = await analyzeObjectAndGetSpecies(base64);
        
        setState(prev => ({
          ...prev,
          familiars: {
            ...prev.familiars,
            [newId]: { ...prev.familiars[newId], species: analysis.species, description: analysis.description }
          },
          generationStatus: 'generating_names'
        }));

        // 2. Generate Names
        const names = await generateMagicalNames(analysis.species);
        setState(prev => ({
          ...prev,
          generatedNames: names,
          generationStatus: 'generating_image' // Start image gen while user picks name
        }));

        // 3. Generate Image (Background Process)
        generateFamiliarImage(analysis.description, analysis.species)
          .then(imgData => {
            setState(prev => ({
              ...prev,
              familiars: {
                ...prev.familiars,
                [newId]: { ...prev.familiars[newId], generatedAnimalImage: imgData }
              },
              generationStatus: 'complete'
            }));
          })
          .catch(err => {
            console.error("Image gen error", err);
            setState(prev => ({ ...prev, generationStatus: 'error' }));
          });

      } catch (err) {
        console.error("Pipeline failed", err);
        setState(prev => ({ ...prev, generationStatus: 'error' }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNameSelection = (name: MagicName) => {
    if (!state.currentFamiliarId) return;
    
    setState(prev => ({
      ...prev,
      selectedName: name,
      familiars: {
        ...prev.familiars,
        [prev.currentFamiliarId!]: { ...prev.familiars[prev.currentFamiliarId!], name: name.name }
      },
      view: AppView.SUMMON
    }));
  };

  const handleSummonComplete = () => {
    setState(prev => ({
      ...prev,
      view: AppView.RESULT
    }));
  };

  const handleReleaseToForest = () => {
    if (!state.currentFamiliarId) return;

    setState(prev => {
      const isFirst = prev.userFamiliarIds.length === 0;
      return {
        ...prev,
        forestFamiliarIds: [prev.currentFamiliarId!, ...prev.forestFamiliarIds],
        userFamiliarIds: [prev.currentFamiliarId!, ...prev.userFamiliarIds],
        // If it's the first one, automatically set as main
        mainFamiliarId: isFirst ? prev.currentFamiliarId : prev.mainFamiliarId,
        view: AppView.FOREST
      };
    });
  };

  const handleNavigate = (view: AppView) => {
    setState(prev => ({ ...prev, view }));
  };

  const handleMagicInteraction = (id: string, delta: number) => {
    setState(prev => ({
      ...prev,
      familiars: {
        ...prev.familiars,
        [id]: {
          ...prev.familiars[id],
          magicPoints: Math.max(0, (prev.familiars[id]?.magicPoints || 0) + delta)
        }
      }
    }));
  };

  const handleDeleteFamiliar = (id: string) => {
    setState(prev => ({
        ...prev,
        userFamiliarIds: prev.userFamiliarIds.filter(fid => fid !== id),
        forestFamiliarIds: prev.forestFamiliarIds.filter(fid => fid !== id),
        mainFamiliarId: prev.mainFamiliarId === id ? null : prev.mainFamiliarId
    }));
  };

  const handleRenameFamiliar = (id: string, newName: string) => {
    setState(prev => ({
      ...prev,
      familiars: {
        ...prev.familiars,
        [id]: { ...prev.familiars[id], name: newName }
      }
    }));
  };

  const handleSetMainFamiliar = (id: string) => {
    setState(prev => ({
      ...prev,
      mainFamiliarId: id
    }));
  };

  // --- Rendering ---

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900 text-slate-100 overflow-hidden relative selection:bg-amber-400 selection:text-indigo-900">
      
      {/* Background Particles/Stars (Only for non-immersive views) */}
      {(state.view === AppView.UPLOAD || state.view === AppView.NAMING || state.view === AppView.SUMMON || state.view === AppView.RESULT) && (
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="absolute top-10 left-1/4 w-2 h-2 bg-white rounded-full shadow-[0_0_10px_white] animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/3 w-3 h-3 bg-amber-200 rounded-full shadow-[0_0_15px_gold] animate-bounce"></div>
          <div className="absolute top-1/2 left-10 w-1 h-1 bg-purple-300 rounded-full animate-ping"></div>
        </div>
      )}

      {/* Global Navigation for Leaderboard back button */}
      {state.view === AppView.LEADERBOARD && (
        <button 
          onClick={() => handleNavigate(AppView.FOREST)}
          className="fixed top-6 left-6 z-50 p-3 rounded-full glass-panel hover:bg-white/10 transition text-amber-200"
        >
          <ArrowLeft />
        </button>
      )}
      
      {/* Reset/Home Button for dev or quick restart (only visible in UPLOAD/RESULT mainly, or bottom nav in others) */}
      {state.view !== AppView.UPLOAD && state.view !== AppView.FOREST && state.view !== AppView.MY_SPACE && (
        <button 
           onClick={() => {
             setState(prev => ({ ...prev, currentFamiliarId: null, selectedName: null, generatedNames: [], generationStatus: 'idle', view: AppView.UPLOAD }));
           }}
           className="fixed top-6 right-6 z-50 text-xs text-white/30 hover:text-white uppercase tracking-widest"
        >
          Start Over
        </button>
      )}

      {/* Main Content Area */}
      <main className="w-full min-h-screen flex flex-col">
        {state.view === AppView.UPLOAD && <UploadView onUpload={handleImageUpload} />}
        {state.view === AppView.NAMING && (
          <NamingView 
            status={state.generationStatus} 
            names={state.generatedNames} 
            onSelect={handleNameSelection} 
            species={state.currentFamiliarId ? state.familiars[state.currentFamiliarId].species : ''}
          />
        )}
        {state.view === AppView.SUMMON && state.selectedName && (
          <SummonView 
            name={state.selectedName.name} 
            onSummon={handleSummonComplete} 
          />
        )}
        {state.view === AppView.RESULT && state.currentFamiliarId && (
          <ResultView 
            familiar={state.familiars[state.currentFamiliarId]} 
            status={state.generationStatus}
            onRelease={handleReleaseToForest}
          />
        )}
        {state.view === AppView.FOREST && (
          <ForestView 
            familiars={state.forestFamiliarIds.map(id => state.familiars[id])}
            onInteract={handleMagicInteraction}
            onNavigate={handleNavigate}
          />
        )}
        {state.view === AppView.MY_SPACE && (
          <MySpaceView 
            familiars={state.userFamiliarIds.map(id => state.familiars[id])}
            mainFamiliarId={state.mainFamiliarId}
            onDelete={handleDeleteFamiliar}
            onRename={handleRenameFamiliar}
            onSetMain={handleSetMainFamiliar}
            onNavigate={handleNavigate}
          />
        )}
        {state.view === AppView.LEADERBOARD && (
          <LeaderboardView 
            familiars={Object.values(state.familiars)}
            onNavigate={handleNavigate}
          />
        )}
      </main>
    </div>
  );
}