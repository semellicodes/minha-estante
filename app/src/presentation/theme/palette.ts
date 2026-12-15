export interface Palette {
  readonly background: string;
  readonly surface: string;
  readonly border: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly accent: string;
  readonly accentText: string;
  // Botao deslizante sobre o acento: claro nos dois temas, porque nao e texto
  // e nao segue a regra de contraste de leitura.
  readonly controlKnob: string;
  readonly coverPlaceholder: string;
}

export const LIGHT_PALETTE: Palette = {
  background: '#FBFAF8',
  surface: '#FFFFFF',
  border: '#E3E0DA',
  textPrimary: '#17150F',
  textSecondary: '#5C574D',
  textMuted: '#8C867A',
  accent: '#8A4B2A',
  accentText: '#FFFFFF',
  controlKnob: '#FFFFFF',
  coverPlaceholder: '#EFECE6',
};

export const DARK_PALETTE: Palette = {
  background: '#121110',
  surface: '#1B1A18',
  border: '#2E2C28',
  textPrimary: '#F3F1EC',
  textSecondary: '#A8A298',
  textMuted: '#79736A',
  accent: '#CB8057',
  accentText: '#17150F',
  controlKnob: '#FAF7F2',
  coverPlaceholder: '#242220',
};
