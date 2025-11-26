import React, { useRef } from 'react';
import { Upload, Camera } from 'lucide-react';

interface UploadViewProps {
  onUpload: (file: File) => void;
}

export const UploadView: React.FC<UploadViewProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className="flex-1 flex flex-col items-center justify-center p-6 text-center"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <div className="max-w-md w-full animate-fade-in-up">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 magic-text-glow text-amber-100">
          Witch's Familiar Workshop
        </h1>
        <p className="text-lg text-purple-200 mb-12">
          Offer a worldly object to the cauldron, and behold the spirit within.
        </p>

        <div 
          onClick={() => fileInputRef.current?.click()}
          className="group relative cursor-pointer glass-panel rounded-3xl p-12 border-2 border-dashed border-purple-400/30 hover:border-amber-300/60 transition-all duration-500 hover:shadow-[0_0_30px_rgba(139,92,246,0.3)]"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-purple-900/20 rounded-3xl opacity-0 group-hover:opacity-100 transition duration-500"></div>
          
          <div className="relative z-10 flex flex-col items-center gap-6">
            <div className="w-20 h-20 bg-indigo-900/50 rounded-full flex items-center justify-center group-hover:scale-110 transition duration-300 border border-indigo-700">
              <Upload className="w-8 h-8 text-amber-200" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Upload Artifact</h3>
              <p className="text-sm text-indigo-200">Drag & drop or click to summon</p>
            </div>
          </div>
        </div>

        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/png, image/jpeg, image/jpg"
          className="hidden" 
        />
        
        <div className="mt-8 text-xs text-indigo-400 uppercase tracking-widest">
          Supports JPG / PNG 
        </div>
      </div>
    </div>
  );
};