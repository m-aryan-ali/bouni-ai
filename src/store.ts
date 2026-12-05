import { create } from 'zustand';

const envExpoRouterUrl =
  typeof process !== 'undefined' ? process.env.EXPO_PUBLIC_INTENT_ROUTER_URL : undefined;
const envViteRouterUrl =
  typeof process !== 'undefined' ? process.env.VITE_INTENT_ROUTER_URL : undefined;

export function normalizeRouterUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return 'http://localhost:8000';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `http://${trimmed}`;
}

export const DEFAULT_ROUTER_URL = normalizeRouterUrl(
  envExpoRouterUrl || envViteRouterUrl || 'http://localhost:8000'
);

interface Settings {
  largeText: boolean;
  ttsEnabled: boolean;
  language: 'urdu' | 'english';
  routerUrl: string;
  toggleLargeText: () => void;
  toggleTts: () => void;
  setLanguage: (l: 'urdu' | 'english') => void;
  setRouterUrl: (url: string) => void;
  resetRouterUrl: () => void;
}

export const useSettings = create<Settings>((set) => ({
  largeText: false,
  ttsEnabled: true,
  language: 'urdu',
  routerUrl: DEFAULT_ROUTER_URL,
  toggleLargeText: () => set((s) => ({ largeText: !s.largeText })),
  toggleTts: () => set((s) => ({ ttsEnabled: !s.ttsEnabled })),
  setLanguage: (language) => set({ language }),
  setRouterUrl: (url) => set({ routerUrl: normalizeRouterUrl(url) }),
  resetRouterUrl: () => set({ routerUrl: DEFAULT_ROUTER_URL }),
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
