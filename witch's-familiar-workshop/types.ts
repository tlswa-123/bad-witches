export enum AppView {
  UPLOAD = 'UPLOAD',
  NAMING = 'NAMING',
  SUMMON = 'SUMMON',
  RESULT = 'RESULT',
  FOREST = 'FOREST',
  MY_SPACE = 'MY_SPACE',
  LEADERBOARD = 'LEADERBOARD',
}

export interface Familiar {
  id: string;
  owner: string; // 'user' or 'system'
  originalItemImage: string; // Base64
  generatedAnimalImage: string | null; // Base64 or URL
  name: string;
  species: string;
  magicPoints: number;
  description: string; // The magical description generated
  createdAt: number;
}

export interface MagicName {
  id: string;
  name: string;
  meaning: string;
}

export interface GameState {
  view: AppView;
  currentFamiliarId: string | null;
  mainFamiliarId: string | null;
  familiars: Record<string, Familiar>;
  userFamiliarIds: string[];
  forestFamiliarIds: string[];
  generationStatus: 'idle' | 'analyzing' | 'generating_names' | 'generating_image' | 'complete' | 'error';
  generatedNames: MagicName[];
  selectedName: MagicName | null;
}

export const INITIAL_FOREST_FAMILIARS: Familiar[] = [
  {
    id: 'system_1',
    owner: 'system',
    originalItemImage: '',
    generatedAnimalImage: 'https://picsum.photos/400/400?random=1',
    name: 'Aeliana',
    species: 'Crystal Fox',
    magicPoints: 120,
    description: 'A fox made of pure moonlight shards.',
    createdAt: Date.now() - 100000,
  },
  {
    id: 'system_2',
    owner: 'system',
    originalItemImage: '',
    generatedAnimalImage: 'https://picsum.photos/400/400?random=2',
    name: 'Thornwick',
    species: 'Moss Owl',
    magicPoints: 85,
    description: 'An owl with feathers of ancient fern.',
    createdAt: Date.now() - 200000,
  },
  {
    id: 'system_3',
    owner: 'system',
    originalItemImage: '',
    generatedAnimalImage: 'https://picsum.photos/400/400?random=3',
    name: 'Ignis',
    species: 'Ember Newt',
    magicPoints: 200,
    description: 'A small newt glowing with eternal fire.',
    createdAt: Date.now() - 300000,
  }
];