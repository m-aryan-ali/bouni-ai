import { create } from 'zustand';

interface Settings {
  largeText: boolean;
  ttsEnabled: boolean;
  language: 'urdu' | 'english';
  toggleLargeText: () => void;
  toggleTts: () => void;
  setLanguage: (l: 'urdu' | 'english') => void;
}

export const useSettings = create<Settings>((set) => ({
  largeText: false,
  ttsEnabled: true,
  language: 'urdu',
  toggleLargeText: () => set((s) => ({ largeText: !s.largeText })),
  toggleTts: () => set((s) => ({ ttsEnabled: !s.ttsEnabled })),
  setLanguage: (language) => set({ language }),
}));

interface ProtectState {
  blocked: number;
  lastScan: string | null;
  recordBlock: (what: string) => void;
}

export const useProtect = create<ProtectState>((set) => ({
  blocked: 3,
  lastScan: null,
  recordBlock: (what) => set((s) => ({ blocked: s.blocked + 1, lastScan: what })),
}));
