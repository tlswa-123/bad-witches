export interface Familiar {
  id: string;
  ownerId: string; // 'user' or 'ai'
  name: string;
  originalItemName: string;
  animalSpecies: string;
  imageUrl: string;
  magicPoints: number;
  createdAt: number;
  lane?: number; // For forest visualization
  speed?: number; // For forest visualization
  isMain?: boolean;
}

export enum Page {
  UPLOAD = 'UPLOAD',
  NAMING = 'NAMING',
  SUMMON = 'SUMMON',
  REVEAL = 'REVEAL',
  FOREST = 'FOREST',
  CABIN = 'CABIN',
  LEADERBOARD = 'LEADERBOARD',
}

export interface TransformationResult {
  suggestedNames: string[];
  species: string;
  description: string;
  originalItem: string;
}

export interface UserState {
  hasApiKey: boolean;
  currentFamiliarId: string | null;
}