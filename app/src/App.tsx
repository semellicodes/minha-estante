import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BiometricLockGate } from './presentation/components/BiometricLockGate';
import { UseCasesProvider } from './presentation/hooks/useUseCases';
import { RootNavigator } from './presentation/navigation/RootNavigator';
import { ThemeProvider } from './presentation/theme/ThemeProvider';

export default function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <UseCasesProvider>
          <BiometricLockGate>
            <RootNavigator />
          </BiometricLockGate>
        </UseCasesProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
