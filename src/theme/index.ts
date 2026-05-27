import { Dimensions } from 'react-native';

export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const ACCENT_DEFAULT = '#2E86FF';

function lighten(hex: string, amount = 0.88): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

export function makeTheme(accent: string = ACCENT_DEFAULT, dark = false) {
  if (dark) {
    return {
      dark: true,
      accent,
      accentSoft: `${accent}26`,
      bg: '#0E1418',
      surface: '#1A2128',
      fg: '#F5F7FA',
      fgSoft: 'rgba(255,255,255,0.55)',
      line: 'rgba(255,255,255,0.08)',
      line2: 'rgba(255,255,255,0.2)',
    };
  }
  return {
    dark: false,
    accent,
    accentSoft: lighten(accent, 0.88),
    bg: '#FAFBFC',
    surface: '#FFFFFF',
    fg: '#0B1220',
    fgSoft: 'rgba(11,18,32,0.52)',
    line: 'rgba(11,18,32,0.06)',
    line2: 'rgba(11,18,32,0.12)',
  };
}

export type Theme = ReturnType<typeof makeTheme>;

export const ACCENT_OPTIONS = ['#2E86FF', '#0A6BCB', '#0EA5A4', '#5B7CFA'];

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.56 },
  h1Lg: { fontSize: 32, fontWeight: '700' as const, letterSpacing: -0.64 },
  h2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.44 },
  h3: { fontSize: 20, fontWeight: '600' as const, letterSpacing: -0.36 },
  body: { fontSize: 15, fontWeight: '500' as const },
  label: { fontSize: 13, fontWeight: '500' as const },
  small: { fontSize: 12, fontWeight: '500' as const },
  tiny: { fontSize: 11, fontWeight: '500' as const },
  num: { fontVariant: ['tabular-nums'] as const },
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 20,
  xxl: 22,
  full: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};
