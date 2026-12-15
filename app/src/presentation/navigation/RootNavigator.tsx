import { DarkTheme, DefaultTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { AddBookScreen } from '../screens/AddBookScreen';
import { BookDetailScreen } from '../screens/BookDetailScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ShelfScreen } from '../screens/ShelfScreen';
import { useTheme } from '../theme/ThemeProvider';
import { typography } from '../theme/typography';
import { RootStackParamList } from './routes';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator(): React.JSX.Element {
  const { palette, isDark } = useTheme();

  const navigationTheme = useMemo<Theme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: palette.background,
        card: palette.background,
        text: palette.textPrimary,
        border: palette.border,
        primary: palette.accent,
      },
    };
  }, [isDark, palette]);

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: palette.textPrimary,
          headerTitleStyle: typography.title,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: palette.background },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="Shelf" component={ShelfScreen} options={{ headerShown: false }} />
        <Stack.Screen name="BookDetail" component={BookDetailScreen} options={{ title: '' }} />
        <Stack.Screen name="AddBook" component={AddBookScreen} options={{ title: 'Adicionar' }} />
        <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Perfil' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
