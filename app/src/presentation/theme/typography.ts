import { TextStyle } from 'react-native';

// A hierarquia e feita por tamanho, peso e entrelinha, nao por cor ou caixa alta.
export const typography = {
  display: { fontSize: 32, fontWeight: '600', letterSpacing: -0.6, lineHeight: 38 },
  title: { fontSize: 22, fontWeight: '600', letterSpacing: -0.3, lineHeight: 28 },
  bookTitle: { fontSize: 17, fontWeight: '600', letterSpacing: -0.2, lineHeight: 22 },
  body: { fontSize: 15, fontWeight: '400', lineHeight: 23 },
  author: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  meta: { fontSize: 12, fontWeight: '500', letterSpacing: 0.4, lineHeight: 16 },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
