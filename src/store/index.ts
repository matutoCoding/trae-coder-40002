import { create } from 'zustand';
import type { FurnaceBatch, ProcessCard } from '@/types';

interface AppState {
  collapsed: boolean;
  currentUser: { name: string; role: string };
  selectedFurnace: FurnaceBatch | null;
  selectedProcessCard: ProcessCard | null;
  setCollapsed: (collapsed: boolean) => void;
  setSelectedFurnace: (furnace: FurnaceBatch | null) => void;
  setSelectedProcessCard: (card: ProcessCard | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  collapsed: false,
  currentUser: { name: '张工程师', role: '工艺工程师' },
  selectedFurnace: null,
  selectedProcessCard: null,
  setCollapsed: (collapsed) => set({ collapsed }),
  setSelectedFurnace: (furnace) => set({ selectedFurnace: furnace }),
  setSelectedProcessCard: (card) => set({ selectedProcessCard: card }),
}));
