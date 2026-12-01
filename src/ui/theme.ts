import { Platform, TextStyle } from 'react-native';

/**
 * Design language: warm flat colour blocks, large regular-weight serif headlines, small clean sans text,
 * square corners, thin rules instead of shadows.
 */
export const colors = {
  cream: '#FBF3EA',
  paper: '#FFFDF9',
  blush: '#F4E4D9',
  tan: '#E2BE9D',
  camel: '#B8967A',
  mustard: '#E8B965',
  forest: '#1F4D3F',
  sage: '#A9BBA6',
  ink: '#17130F',
  inkSoft: '#5E544B',
  line: '#D8C8B8',
  danger: '#B3261E',
};

// On the web, a fallback list keeps the look close if a font is slow to load.
const web = Platform.OS === 'web';
const SANS_FALLBACK = ', -apple-system, "Helvetica Neue", Arial, sans-serif';
const SERIF_FALLBACK = ', Georgia, "Times New Roman", serif';
export const fonts = {
  serif: 'InstrumentSerif_400Regular' + (web ? SERIF_FALLBACK : ''),
  serifItalic: 'InstrumentSerif_400Regular_Italic' + (web ? SERIF_FALLBACK : ''),
  sans: 'Jost_400Regular' + (web ? SANS_FALLBACK : ''),
  sansMedium: 'Jost_500Medium' + (web ? SANS_FALLBACK : ''),
  sansSemi: 'Jost_600SemiBold' + (web ? SANS_FALLBACK : ''),
  sansBold: 'Jost_700Bold' + (web ? SANS_FALLBACK : ''),
  mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'ui-monospace, Menlo, Consolas, monospace' }) as string,
};

/** Reusable text styles. Serif headlines stay regular weight, never bold. */
export const type: Record<string, TextStyle> = {
  display: { fontFamily: fonts.serif, fontSize: 60, lineHeight: 62, color: colors.ink, fontWeight: 'normal' },
  displayMobile: { fontFamily: fonts.serif, fontSize: 42, lineHeight: 45, color: colors.ink, fontWeight: 'normal' },
  h2: { fontFamily: fonts.serif, fontSize: 36, lineHeight: 40, color: colors.ink, fontWeight: 'normal' },
  h3: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 30, color: colors.ink, fontWeight: 'normal' },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 25, color: colors.ink },
  bodySoft: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 25, color: colors.inkSoft },
  small: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.inkSoft },
  eyebrow: { fontFamily: fonts.sansMedium, fontSize: 12, lineHeight: 16, letterSpacing: 1.6, textTransform: 'uppercase', color: colors.ink },
  label: { fontFamily: fonts.sansSemi, fontSize: 14, lineHeight: 18, color: colors.ink },
};

export const WIDE = 900;

/** Colour for each award category: a small square beside the label. */
export const categoryColor: Record<string, string> = {
  Federal: colors.forest,
  State: colors.camel,
  Institutional: colors.mustard,
  Private: colors.ink,
  Fellowship: colors.sage,
};

/** Background for each wizard step's side panel. */
export const stepColors = [colors.tan, colors.mustard, colors.sage, colors.camel, colors.blush, colors.tan];