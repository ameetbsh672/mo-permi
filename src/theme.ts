import { useColorScheme } from 'react-native';

const light = {
  bg: '#F1F5F6',
  card: '#FFFFFF',
  ink: '#132428',
  muted: '#4C6067',
  line: '#CBD7DA',
  accent: '#0E5A6B',
  onAccent: '#FFFFFF',
  accentSoft: '#D5EAEE',
  warn: '#A3341F',
  warnSoft: '#FAE4DE',
  ok: '#23693F',
  okSoft: '#DDF0E3',
};
const dark: typeof light = {
  bg: '#0D1719',
  card: '#162326',
  ink: '#E6F0F2',
  muted: '#9DB2B8',
  line: '#2C4046',
  accent: '#7ED0E2',
  onAccent: '#05272F',
  accentSoft: '#19414B',
  warn: '#FF9C85',
  warnSoft: '#40211B',
  ok: '#7CCB98',
  okSoft: '#17382A',
};

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
