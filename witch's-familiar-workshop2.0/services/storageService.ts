import { Familiar } from '../types';

const STORAGE_KEY_FAMILIARS = 'witch_familiars_db_v1';
const CURRENT_USER_ID = 'local_user';

// Mock data to populate the forest initially
const MOCK_FAMILIARS: Familiar[] = [
  { id: 'm1', ownerId: 'ai_1', name: 'Nebula', originalItemName: 'Old Watch', animalSpecies: 'Owl', imageUrl: 'https://picsum.photos/seed/owl1/300/300', magicPoints: 120, createdAt: Date.now() - 100000, lane: 0, speed: 15 },
  { id: 'm2', ownerId: 'ai_2', name: 'Cinder', originalItemName: 'Charcoal', animalSpecies: 'Fox', imageUrl: 'https://picsum.photos/seed/fox2/300/300', magicPoints: 85, createdAt: Date.now() - 200000, lane: 1, speed: 12 },
  { id: 'm3', ownerId: 'ai_3', name: 'Whisper', originalItemName: 'Feather', animalSpecies: 'Raven', imageUrl: 'https://picsum.photos/seed/raven3/300/300', magicPoints: 200, createdAt: Date.now() - 300000, lane: 2, speed: 18 },
  { id: 'm4', ownerId: 'ai_4', name: 'Glimmer', originalItemName: 'Crystal', animalSpecies: 'Cat', imageUrl: 'https://picsum.photos/seed/cat4/300/300', magicPoints: 150, createdAt: Date.now() - 400000, lane: 3, speed: 20 },
  { id: 'm5', ownerId: 'ai_5', name: 'Moss', originalItemName: 'Rock', animalSpecies: 'Toad', imageUrl: 'https://picsum.photos/seed/toad5/300/300', magicPoints: 45, createdAt: Date.now() - 500000, lane: 4, speed: 10 },
];

export const getFamiliars = (): Familiar[] => {
  const stored = localStorage.getItem(STORAGE_KEY_FAMILIARS);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY_FAMILIARS, JSON.stringify(MOCK_FAMILIARS));
    return MOCK_FAMILIARS;
  }
  return JSON.parse(stored);
};

export const saveFamiliar = (familiar: Familiar): void => {
  const current = getFamiliars();
  const updated = [familiar, ...current];
  localStorage.setItem(STORAGE_KEY_FAMILIARS, JSON.stringify(updated));
};

export const updateFamiliar = (id: string, updates: Partial<Familiar>): void => {
  const current = getFamiliars();
  const index = current.findIndex(f => f.id === id);
  if (index !== -1) {
    current[index] = { ...current[index], ...updates };
    localStorage.setItem(STORAGE_KEY_FAMILIARS, JSON.stringify(current));
  }
};

export const deleteFamiliar = (id: string): void => {
  const current = getFamiliars();
  const updated = current.filter(f => f.id !== id);
  localStorage.setItem(STORAGE_KEY_FAMILIARS, JSON.stringify(updated));
};

export const getUserFamiliars = (): Familiar[] => {
  return getFamiliars().filter(f => f.ownerId === CURRENT_USER_ID);
};

export const getLeaderboard = (): Familiar[] => {
  return [...getFamiliars()].sort((a, b) => b.magicPoints - a.magicPoints);
};

export const getForestFamiliars = (): Familiar[] => {
  // Return all, assign random lanes/speeds if not present (for mocks)
  return getFamiliars().map((f, i) => ({
    ...f,
    lane: f.lane ?? i % 5,
    speed: f.speed ?? 10 + Math.random() * 15
  }));
};