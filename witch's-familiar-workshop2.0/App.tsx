import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Sparkles, Upload, Mic, Music, Trees, Home, 
  Trophy, ArrowRight, Save, Trash2, Crown, Wind, Ghost
} from 'lucide-react';
import { Page, Familiar, TransformationResult } from './types';
import * as db from './services/storageService';
import * as gemini from './services/geminiService';

// --- Sub-components (Pages) ---

// 1. Upload Page
const UploadPage = ({ onImageUpload }: { onImageUpload: (file: File) => void }) => {
  const [dragActive, setDragActive] = useState(false);

  const handleFile = (file: File) => {
    if (file && (file.type === "image/jpeg" || file.type === "image/png")) {
      onImageUpload(file);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 animate-fade-in">
      <h1 className="text-4xl md:text-6xl font-magic text-purple-300 mb-4 drop-shadow-glow">
        The Witch's Ritual
      </h1>
      <p className="text-xl text-purple-100 mb-8 max-w-lg">
        Offer a real-world object to the cauldron. The spirits will transform it into your magical familiar.
      </p>

      <div 
        className={`
          w-full max-w-md h-64 border-4 border-dashed rounded-3xl flex flex-col items-center justify-center
          transition-all duration-300 cursor-pointer relative overflow-hidden group
          ${dragActive ? 'border-purple-400 bg-purple-900/40' : 'border-purple-700/50 bg-purple-900/20'}
          hover:border-purple-400 hover:bg-purple-900/30
        `}
        onDragEnter={() => setDragActive(true)}
        onDragLeave={() => setDragActive(false)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
        }}
      >
        <input 
          type="file" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept="image/png, image/jpeg"
          onChange={(e) => { if(e.target.files?.[0]) handleFile(e.target.files[0]); }}
        />
        <Upload className="w-16 h-16 text-purple-400 mb-4 group-hover:scale-110 transition-transform" />
        <p className="text-lg font-bold text-purple-200">Drop your artifact here</p>
        <p className="text-sm text-purple-400 mt-2">or click to browse</p>
      </div>
    </div>
  );
};

// 2. Naming Page
const NamingPage = ({ 
  loading, 
  data, 
  onSelectName 
}: { 
  loading: boolean, 
  data: TransformationResult | null, 
  onSelectName: (name: string) => void 
}) => {
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <div className="w-24 h-24 border-t-4 border-purple-500 border-solid rounded-full animate-spin mb-8"></div>
        <h2 className="text-3xl font-magic text-purple-200 animate-pulse">Consulting the Oracle...</h2>
        <p className="text-purple-400 mt-4">Analyzing object essence...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
      <h2 className="text-3xl md:text-5xl font-magic text-purple-300 mb-2">A Familiar Takes Shape</h2>
      <p className="text-xl text-purple-200 mb-8">
        Your <span className="text-yellow-400 font-bold">{data?.originalItem}</span> is becoming a <span className="text-yellow-400 font-bold">{data?.species}</span>.
      </p>
      
      <p className="mb-6 text-purple-100">Choose its true name:</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-2xl">
        {data?.suggestedNames.map((name) => (
          <button
            key={name}
            onClick={() => onSelectName(name)}
            className="p-6 bg-purple-900/50 border-2 border-purple-500/50 rounded-xl hover:bg-purple-800 hover:border-yellow-400 hover:scale-105 transition-all group"
          >
            <span className="text-2xl font-magic text-white block mb-2">{name}</span>
            <span className="text-xs text-purple-400 uppercase tracking-widest opacity-0 group-hover:opacity-100">Select</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// 3. Summon Page
const SummonPage = ({ name, onSummoned }: { name: string, onSummoned: () => void }) => {
  const [listening, setListening] = useState(false);
  const [volume, setVolume] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number>(0);

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;
      
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      setListening(true);

      const checkVolume = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        const normalizedVol = Math.min(average * 2, 100); // Amplify a bit
        setVolume(normalizedVol);

        if (normalizedVol > 80) { // Threshold
          onSummoned();
          stopListening();
        } else {
          animationFrameRef.current = requestAnimationFrame(checkVolume);
        }
      };
      
      checkVolume();
    } catch (err) {
      console.error("Mic error", err);
      alert("Microphone access denied. You can click 'Skip Ritual' for now.");
    }
  };

  const stopListening = () => {
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setListening(false);
  };

  useEffect(() => {
    return () => stopListening();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
      <h2 className="text-2xl text-purple-300 mb-8">Call out the name to summon!</h2>
      <h1 className="text-6xl md:text-8xl font-magic text-white mb-12 drop-shadow-[0_0_15px_rgba(168,85,247,0.8)]">
        {name}
      </h1>

      {!listening ? (
        <button 
          onClick={startListening}
          className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 px-8 rounded-full flex items-center gap-3 transition-all transform hover:scale-105"
        >
          <Mic className="w-6 h-6" /> Begin Invocation
        </button>
      ) : (
        <div className="w-64 h-8 bg-gray-900 rounded-full overflow-hidden border border-gray-700 relative">
          <div 
            className="h-full bg-gradient-to-r from-green-400 to-red-500 transition-all duration-75 ease-out"
            style={{ width: `${volume}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white shadow-black drop-shadow-md">
            SHOUT LOUDER!
          </div>
        </div>
      )}
      
      <button onClick={onSummoned} className="mt-8 text-purple-500 underline text-sm">
        (Skip voice ritual)
      </button>
    </div>
  );
};

// 4. Reveal Page
const RevealPage = ({ 
  familiar, 
  imageLoading,
  onRelease 
}: { 
  familiar: Familiar, 
  imageLoading: boolean,
  onRelease: () => void 
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-6">
      <div className="relative mb-8 group">
        <div className="absolute -inset-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full opacity-75 blur-lg group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
        <div className="relative w-64 h-64 md:w-96 md:h-96 bg-black/40 rounded-full flex items-center justify-center overflow-hidden border-4 border-purple-400">
          {imageLoading ? (
             <div className="flex flex-col items-center">
               <Sparkles className="w-12 h-12 text-yellow-300 animate-spin mb-2" />
               <span className="text-purple-200 font-magic">Weaving Spirit...</span>
             </div>
          ) : (
            <img 
              src={familiar.imageUrl} 
              alt={familiar.name} 
              className="w-full h-full object-cover animate-fade-in"
            />
          )}
        </div>
      </div>

      <h1 className="text-5xl font-magic text-white mb-2">{familiar.name}</h1>
      <p className="text-xl text-purple-300 mb-2">{familiar.animalSpecies}</p>
      <p className="text-sm text-gray-400 mb-8">Formed from: {familiar.originalItemName}</p>

      <div className="flex gap-4">
        {!imageLoading && (
          <>
            <a 
              href={familiar.imageUrl} 
              download={`${familiar.name}.png`}
              className="px-6 py-3 border border-purple-500 text-purple-300 rounded-lg hover:bg-purple-900 transition-colors"
            >
              Download
            </a>
            <button 
              onClick={onRelease}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-bold shadow-lg hover:shadow-purple-500/50 transition-all flex items-center gap-2"
            >
              Release to Forest <ArrowRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// 5. Forest Page
const ForestPage = ({ familiars, onLike }: { familiars: Familiar[], onLike: (id: string, val: number) => void }) => {
  // 5 Lanes
  const lanes = [0, 1, 2, 3, 4];
  
  return (
    <div className="relative w-full h-[calc(100vh-100px)] overflow-hidden bg-gradient-to-b from-[#1a0b2e] to-[#2d1b4e]">
      {/* Background Decor */}
      <div className="absolute inset-0 stars opacity-30"></div>
      <div className="absolute bottom-0 w-full h-32 bg-[url('https://picsum.photos/seed/forestbg/1200/200')] bg-cover opacity-20 grayscale"></div>

      <div className="absolute top-4 left-4 z-10 bg-black/50 p-4 rounded-xl backdrop-blur-sm border border-purple-500/30">
        <h2 className="text-xl font-magic text-purple-200 flex items-center gap-2">
          <Trees className="w-5 h-5" /> Magic Forest
        </h2>
        <p className="text-xs text-gray-400">Hover over familiars to interact</p>
      </div>

      {/* Flight Lanes */}
      <div className="w-full h-full flex flex-col justify-evenly py-10 relative">
        {lanes.map((laneIndex) => (
          <div key={laneIndex} className="w-full h-24 relative border-b border-white/5">
            {familiars.filter(f => (f.lane || 0) === laneIndex).map((familiar) => (
              <div 
                key={familiar.id}
                className="absolute top-2 animate-fly group cursor-pointer"
                style={{ 
                  animationDuration: `${familiar.speed || 15}s`,
                  animationDelay: `-${(familiar.id.charCodeAt(0) % 10) * 2}s` // Randomize start position via negative delay
                }}
              >
                <div className="relative w-24 h-24">
                  {/* Broom */}
                  <div className="absolute bottom-0 left-0 w-full h-2 bg-yellow-900 rounded-full transform -rotate-12 translate-y-4"></div>
                  {/* Animal */}
                  <img 
                    src={familiar.imageUrl} 
                    alt={familiar.name}
                    className="w-20 h-20 object-contain drop-shadow-xl transform group-hover:scale-110 transition-transform"
                  />
                  
                  {/* Tooltip / Interaction Bubble */}
                  <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-48 bg-black/90 p-3 rounded-lg border border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none group-hover:pointer-events-auto">
                    <h3 className="text-lg font-bold text-yellow-400">{familiar.name}</h3>
                    <p className="text-xs text-gray-300 italic mb-2">Ex-{familiar.originalItemName}</p>
                    <div className="flex justify-between items-center bg-white/10 p-2 rounded">
                      <span className="text-xs font-mono">MP: {familiar.magicPoints}</span>
                      <div className="flex gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); onLike(familiar.id, 1); }}
                          className="p-1 hover:bg-green-500/50 rounded text-green-300"
                        >
                          +1
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onLike(familiar.id, -1); }}
                          className="p-1 hover:bg-red-500/50 rounded text-red-300"
                        >
                          -1
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// 6. My Space (Cabin)
const CabinPage = ({ 
  familiars, 
  onUpdate 
}: { 
  familiars: Familiar[], 
  onUpdate: (id: string, action: 'rename' | 'delete' | 'main', value?: string) => void 
}) => {
  // Cabin has specific placement slots to avoid overlap (simplified for React)
  // We use fixed absolute positions based on index for simplicity in this demo
  const getPosition = (index: number) => {
    const positions = [
      { top: '60%', left: '20%' }, // Floor Left
      { top: '65%', left: '50%' }, // Floor Center
      { top: '55%', left: '80%' }, // Floor Right
      { top: '35%', left: '15%' }, // Shelf Left
      { top: '30%', left: '85%' }, // Shelf Right
      { top: '45%', left: '10%' }, // Table 
      { top: '80%', left: '40%' }, // Rug
    ];
    return positions[index % positions.length];
  };

  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="relative w-full h-[calc(100vh-100px)] overflow-hidden bg-[#3e2723]">
      {/* Cabin Background */}
      <div 
        className="absolute inset-0 opacity-40 bg-contain bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(https://picsum.photos/seed/cabinInterior/1000/800)' }} // Placeholder for cabin art
      ></div>
      
      {/* Overlay darkening */}
      <div className="absolute inset-0 bg-black/30"></div>

      <div className="absolute top-4 left-4 z-10">
        <h2 className="text-2xl font-magic text-yellow-200 drop-shadow-md">My Cabin</h2>
      </div>

      {familiars.map((f, i) => {
        const pos = getPosition(i);
        const isSelected = selectedId === f.id;
        
        return (
          <div 
            key={f.id}
            className="absolute transition-all duration-500 ease-in-out cursor-pointer"
            style={{ 
              top: pos.top, 
              left: pos.left,
              zIndex: isSelected ? 50 : 10
            }}
            onClick={() => setSelectedId(isSelected ? null : f.id)}
          >
            <div className={`relative ${f.isMain ? 'ring-4 ring-yellow-400 rounded-full shadow-[0_0_20px_gold]' : ''}`}>
              <img 
                src={f.imageUrl} 
                alt={f.name}
                className="w-24 h-24 object-contain drop-shadow-2xl hover:scale-110 transition-transform"
              />
              {f.isMain && <Crown className="absolute -top-6 -right-2 text-yellow-400 w-8 h-8 animate-bounce" />}
            </div>

            {isSelected && (
              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-900/95 p-4 rounded-xl border border-yellow-600 w-48 text-center shadow-2xl z-50 animate-fade-in">
                <h3 className="font-bold text-lg text-yellow-100">{f.name}</h3>
                <p className="text-xs text-gray-400 mb-2">Points: {f.magicPoints}</p>
                
                <div className="flex flex-col gap-2">
                   <button 
                    onClick={(e) => { e.stopPropagation(); onUpdate(f.id, 'main'); }}
                    className="bg-yellow-700 hover:bg-yellow-600 text-xs py-1 rounded text-white"
                   >
                     Make Main
                   </button>
                   <button 
                     onClick={(e) => { 
                       e.stopPropagation(); 
                       const newName = prompt("New Name:", f.name);
                       if(newName) onUpdate(f.id, 'rename', newName);
                     }}
                     className="bg-blue-900 hover:bg-blue-800 text-xs py-1 rounded text-white"
                   >
                     Rename
                   </button>
                   <button 
                    onClick={(e) => { e.stopPropagation(); if(confirm("Release back to the wild? (Delete)")) onUpdate(f.id, 'delete'); }}
                    className="bg-red-900 hover:bg-red-800 text-xs py-1 rounded text-white flex items-center justify-center gap-1"
                   >
                     <Trash2 className="w-3 h-3" /> Release
                   </button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {familiars.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-gray-400 text-xl">Your cabin is empty. Go transform some items!</p>
        </div>
      )}
    </div>
  );
};

// 7. Leaderboard
const LeaderboardPage = ({ familiars }: { familiars: Familiar[] }) => {
  return (
    <div className="max-w-4xl mx-auto p-6 min-h-[70vh]">
      <h2 className="text-4xl font-magic text-center text-yellow-400 mb-8 flex items-center justify-center gap-4">
        <Trophy className="w-10 h-10" /> Hall of Legends
      </h2>
      
      <div className="bg-purple-900/40 rounded-2xl overflow-hidden border border-purple-500/30 backdrop-blur-sm">
        <table className="w-full text-left">
          <thead className="bg-purple-900/60 text-purple-200 uppercase text-xs font-bold tracking-wider">
            <tr>
              <th className="p-4">Rank</th>
              <th className="p-4">Familiar</th>
              <th className="p-4">Name</th>
              <th className="p-4">Owner</th>
              <th className="p-4 text-right">Magic Points</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-800/50">
            {familiars.map((f, index) => (
              <tr key={f.id} className="hover:bg-purple-800/30 transition-colors">
                <td className="p-4 font-bold text-2xl text-purple-400 opacity-50">#{index + 1}</td>
                <td className="p-4">
                  <img src={f.imageUrl} className="w-12 h-12 rounded-full bg-black/20 object-contain" alt={f.name} />
                </td>
                <td className="p-4 font-bold text-white">{f.name} <span className="text-xs font-normal text-gray-400 block">{f.animalSpecies}</span></td>
                <td className="p-4 text-purple-300 text-sm">{f.ownerId === 'local_user' ? '(You)' : 'Witch_Circle'}</td>
                <td className="p-4 text-right font-mono text-yellow-400">{f.magicPoints}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- Main App Component ---

const App = () => {
  const [page, setPage] = useState<Page>(Page.UPLOAD);
  const [apiKey, setApiKey] = useState<string | null>(null);
  
  // Transformation State
  const [uploadedImage, setUploadedImage] = useState<string | null>(null); // Base64
  const [transformationData, setTransformationData] = useState<TransformationResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [chosenName, setChosenName] = useState<string>("");
  const [generatedFamiliarId, setGeneratedFamiliarId] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [tempFamiliar, setTempFamiliar] = useState<Familiar | null>(null);

  // Global Data
  const [forestFamiliars, setForestFamiliars] = useState<Familiar[]>([]);
  const [userFamiliars, setUserFamiliars] = useState<Familiar[]>([]);

  // Initialize
  useEffect(() => {
    // Check API Key
    const key = process.env.API_KEY; // Injected by system or needs handling
    if (key) {
      gemini.initializeGemini(key);
      setApiKey(key);
    } else {
        // Handle missing key gracefully or show prompt (System instructions say it's env)
        console.warn("API KEY missing from env");
    }

    // Load DB
    refreshData();
  }, []);

  const refreshData = () => {
    setForestFamiliars(db.getForestFamiliars());
    setUserFamiliars(db.getUserFamiliars());
  };

  // --- Actions ---

  const handleImageUpload = async (file: File) => {
    try {
      setIsAnalyzing(true);
      setPage(Page.NAMING);
      
      const base64 = await gemini.fileToGenerativePart(file);
      setUploadedImage(base64);
      
      // Call Gemini for text analysis
      const result = await gemini.analyzeObjectAndSuggestNames(base64);
      setTransformationData(result);
      
    } catch (e) {
      console.error(e);
      alert("The spirits are confused. Try another image.");
      setPage(Page.UPLOAD);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNameSelection = (name: string) => {
    setChosenName(name);
    setPage(Page.SUMMON);
    
    // Start generating image in background
    if (transformationData && uploadedImage) {
      setIsGeneratingImage(true);
      gemini.generateFamiliarImage(transformationData.species, transformationData.description)
        .then((imageUrl) => {
          // Create object
          const newFamiliar: Familiar = {
            id: Date.now().toString(),
            ownerId: 'local_user',
            name: name,
            originalItemName: transformationData.originalItem,
            animalSpecies: transformationData.species,
            imageUrl: imageUrl,
            magicPoints: 0,
            createdAt: Date.now(),
            lane: Math.floor(Math.random() * 5),
            speed: 10 + Math.random() * 20
          };
          setTempFamiliar(newFamiliar);
          setIsGeneratingImage(false);
        })
        .catch(err => {
            console.error(err);
            setIsGeneratingImage(false);
        });
    }
  };

  const handleSummonComplete = () => {
    setPage(Page.REVEAL);
  };

  const handleReleaseToForest = () => {
    if (tempFamiliar) {
      db.saveFamiliar(tempFamiliar);
      refreshData();
      setGeneratedFamiliarId(null);
      setTempFamiliar(null);
      setPage(Page.FOREST);
    }
  };

  const handleForestAction = (id: string, val: number) => {
    const f = forestFamiliars.find(fam => fam.id === id);
    if(f) {
      db.updateFamiliar(id, { magicPoints: (f.magicPoints || 0) + val });
      refreshData();
    }
  };

  const handleCabinUpdate = (id: string, action: string, value?: string) => {
    if (action === 'delete') {
      db.deleteFamiliar(id);
    } else if (action === 'rename' && value) {
      db.updateFamiliar(id, { name: value });
    } else if (action === 'main') {
      // Unset others
      userFamiliars.forEach(f => {
        if(f.isMain) db.updateFamiliar(f.id, { isMain: false });
      });
      db.updateFamiliar(id, { isMain: true });
    }
    refreshData();
  };

  // --- Render ---

  return (
    <div className="min-h-screen text-gray-100 font-sans selection:bg-purple-500 selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full bg-black/40 backdrop-blur-md border-b border-white/5 z-50 flex justify-between items-center px-4 py-3">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setPage(Page.UPLOAD)}>
          <Ghost className="w-6 h-6 text-purple-400" />
          <span className="font-magic text-lg font-bold text-white tracking-widest hidden md:inline">Witch's Workshop</span>
        </div>
        
        <div className="flex items-center gap-1 md:gap-6 text-sm md:text-base">
           <button 
             onClick={() => setPage(Page.FOREST)} 
             className={`flex items-center gap-2 hover:text-purple-300 transition ${page === Page.FOREST ? 'text-yellow-400' : ''}`}
           >
             <Trees className="w-4 h-4" /> Forest
           </button>
           <button 
             onClick={() => { refreshData(); setPage(Page.CABIN); }} 
             className={`flex items-center gap-2 hover:text-purple-300 transition ${page === Page.CABIN ? 'text-yellow-400' : ''}`}
           >
             <Home className="w-4 h-4" /> My Space
           </button>
           <button 
             onClick={() => { refreshData(); setPage(Page.LEADERBOARD); }} 
             className={`flex items-center gap-2 hover:text-purple-300 transition ${page === Page.LEADERBOARD ? 'text-yellow-400' : ''}`}
           >
             <Trophy className="w-4 h-4" /> Leaders
           </button>
           
           <button 
             onClick={() => setPage(Page.UPLOAD)}
             className="ml-2 bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded-full flex items-center gap-1 transition-all"
           >
             <Sparkles className="w-3 h-3" /> New
           </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="pt-20 pb-10 px-4 max-w-7xl mx-auto">
        
        {!process.env.API_KEY && (
           <div className="bg-red-900/50 border border-red-500 text-red-200 p-2 text-center rounded mb-4">
             Warning: No API KEY detected. Magic generation will utilize backup illusion spells (Mock Data).
           </div>
        )}

        {page === Page.UPLOAD && <UploadPage onImageUpload={handleImageUpload} />}
        
        {page === Page.NAMING && (
          <NamingPage 
            loading={isAnalyzing} 
            data={transformationData} 
            onSelectName={handleNameSelection} 
          />
        )}
        
        {page === Page.SUMMON && (
          <SummonPage 
            name={chosenName} 
            onSummoned={handleSummonComplete} 
          />
        )}
        
        {page === Page.REVEAL && tempFamiliar && (
          <RevealPage 
            familiar={tempFamiliar} 
            imageLoading={isGeneratingImage}
            onRelease={handleReleaseToForest}
          />
        )}
        
        {page === Page.FOREST && <ForestPage familiars={forestFamiliars} onLike={handleForestAction} />}
        
        {page === Page.CABIN && <CabinPage familiars={userFamiliars} onUpdate={handleCabinUpdate} />}
        
        {page === Page.LEADERBOARD && <LeaderboardPage familiars={db.getLeaderboard()} />}
        
      </main>
    </div>
  );
};

export default App;