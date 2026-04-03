export const colors = {
  bg: {
    base: '#0F0E0D',
    surface: '#1A1917',
    elevated: '#242220',
    overlay: 'rgba(15,14,13,0.85)',
  },
  brand: {
    amber: '#E8A838',
    amberSoft: '#F2C06A',
    amberDim: 'rgba(232,168,56,0.15)',
    blush: '#E8856A',
    blushDim: 'rgba(232,133,106,0.12)',
  },
  text: {
    primary: '#F5F0E8',
    secondary: '#A09880',
    tertiary: '#5C5648',
    inverse: '#0F0E0D',
  },
  status: {
    online: '#5DBD7A',
    offline: '#5C5648',
    pending: '#E8A838',
    error: '#E86A6A',
  },
  border: {
    subtle: 'rgba(255,255,255,0.06)',
    medium: 'rgba(255,255,255,0.12)',
    strong: 'rgba(255,255,255,0.20)',
    brand: 'rgba(232,168,56,0.30)',
  },
} as const;

export const typography = {
  display: {
    fontFamily: 'Fraunces_700Bold',
    sizes: { xl: 48, lg: 36, md: 28 } as const,
  },
  heading: {
    fontFamily: 'DMSans_600SemiBold',
    sizes: { lg: 22, md: 18, sm: 15 } as const,
  },
  body: {
    fontFamily: 'DMSans_400Regular',
    sizes: { lg: 17, md: 15, sm: 13 } as const,
  },
  mono: {
    fontFamily: 'JetBrainsMono_400Regular',
    sizes: { md: 14, sm: 12 } as const,
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const radius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 9999,
} as const;
