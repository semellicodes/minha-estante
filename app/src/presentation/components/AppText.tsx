import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { TypographyVariant, typography } from '../theme/typography';

type Tone = 'primary' | 'secondary' | 'muted' | 'accent';

interface AppTextProps extends TextProps {
  readonly variant?: TypographyVariant;
  readonly tone?: Tone;
}

export function AppText({
  variant = 'body',
  tone = 'primary',
  style,
  ...rest
}: AppTextProps): React.JSX.Element {
  const { palette } = useTheme();
  const colors: Record<Tone, string> = {
    primary: palette.textPrimary,
    secondary: palette.textSecondary,
    muted: palette.textMuted,
    accent: palette.accent,
  };

  return <Text {...rest} style={[typography[variant] as TextStyle, { color: colors[tone] }, style]} />;
}
