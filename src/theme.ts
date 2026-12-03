export const colors = {
  bg: '#0B0E1A',
  bgSoft: '#10142A',
  card: '#161B33',
  cardSoft: '#1C2240',
  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.16)',
  text: '#F4F6FF',
  textDim: '#9AA3C7',
  textFaint: '#6B7396',
  coral: '#FF7A50',
  coralSoft: 'rgba(255,122,80,0.16)',
  amber: '#FFC46B',
  amberSoft: 'rgba(255,196,107,0.16)',
  green: '#34D399',
  greenSoft: 'rgba(52,211,153,0.16)',
  red: '#F87171',
  redSoft: 'rgba(248,113,113,0.16)',
  blue: '#7AA2FF',
  blueSoft: 'rgba(122,162,255,0.16)',
  violet: '#B49CFF',
  violetSoft: 'rgba(180,156,255,0.16)',
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  full: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export function fonts(scale: number) {
  const s = (n: number) => Math.round(n * scale);
  return {
    xs: s(12),
    sm: s(14),
    md: s(16),
    lg: s(18),
    xl: s(22),
    xxl: s(28),
    hero: s(36),
  };
}

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 8,
  } as const,
  glow: {
    shadowColor: '#FF7A50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 10,
  } as const,
};
