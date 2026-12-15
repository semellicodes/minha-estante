import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { DARK_PALETTE, LIGHT_PALETTE, Palette } from './palette';

export interface Theme {
  readonly palette: Palette;
  readonly isDark: boolean;
}

const ThemeContext = createContext<Theme>({ palette: LIGHT_PALETTE, isDark: false });

export function ThemeProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const scheme = useColorScheme();
  const theme = useMemo<Theme>(() => {
    const isDark = scheme === 'dark';
    return { isDark, palette: isDark ? DARK_PALETTE : LIGHT_PALETTE };
  }, [scheme]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
