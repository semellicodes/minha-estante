import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useUseCases } from '../hooks/useUseCases';
import { spacing } from '../theme/spacing';
import { ActionButton } from './ActionButton';
import { AppText } from './AppText';

type LockState = 'checking' | 'locked' | 'open';

export function BiometricLockGate({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const { manageBiometricLock } = useUseCases();
  const [state, setState] = useState<LockState>('checking');

  const unlock = useCallback(() => {
    manageBiometricLock.confirm().then(
      (confirmed) => setState(confirmed ? 'open' : 'locked'),
      () => setState('locked'),
    );
  }, [manageBiometricLock]);

  useEffect(() => {
    let active = true;
    manageBiometricLock.isEnabled().then(
      (enabled) => {
        if (!active) {
          return;
        }
        if (!enabled) {
          setState('open');
          return;
        }
        setState('locked');
        unlock();
      },
      () => active && setState('open'),
    );
    return () => {
      active = false;
    };
  }, [manageBiometricLock, unlock]);

  if (state === 'open') {
    return <>{children}</>;
  }

  return (
    <View style={styles.container}>
      {state === 'locked' ? (
        <>
          <AppText variant="title">Minha Estante</AppText>
          <AppText variant="body" tone="secondary" style={styles.text}>
            Use sua digital para abrir.
          </AppText>
          <ActionButton label="Desbloquear" variant="outline" onPress={unlock} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xxl,
  },
  text: { textAlign: 'center' },
});
