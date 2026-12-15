import React, { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import { radius, spacing } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';
import { ActionButton } from './ActionButton';
import { AppText } from './AppText';

const BARCODE_TYPES = ['ean-13', 'ean-8'] as const;

interface BarcodeScannerProps {
  readonly active: boolean;
  readonly onDetected: (code: string) => void;
  readonly onPermissionDenied: () => void;
}

export function BarcodeScanner({
  active,
  onDetected,
  onPermissionDenied,
}: BarcodeScannerProps): React.JSX.Element {
  const { palette } = useTheme();
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const alreadyDetected = useRef(false);

  const ask = useCallback(async () => {
    const granted = await requestPermission();
    if (!granted) {
      onPermissionDenied();
    }
  }, [requestPermission, onPermissionDenied]);

  useEffect(() => {
    if (!hasPermission) {
      ask().catch(onPermissionDenied);
    }
  }, [hasPermission, ask, onPermissionDenied]);

  // Um codigo de barras dispara varios frames; so o primeiro vale.
  const codeScanner = useCodeScanner({
    codeTypes: [...BARCODE_TYPES],
    onCodeScanned: (codes) => {
      const value = codes[0]?.value;
      if (!value || alreadyDetected.current) {
        return;
      }
      alreadyDetected.current = true;
      onDetected(value);
    },
  });

  useEffect(() => {
    if (active) {
      alreadyDetected.current = false;
    }
  }, [active]);

  if (!hasPermission) {
    return (
      <View style={[styles.fallback, { backgroundColor: palette.coverPlaceholder }]}>
        <AppText variant="body" tone="secondary" style={styles.fallbackText}>
          Para ler o código de barras, o app precisa da câmera.
        </AppText>
        <ActionButton label="Permitir câmera" variant="outline" onPress={() => ask().catch(onPermissionDenied)} />
      </View>
    );
  }

  if (!device) {
    return (
      <View style={[styles.fallback, { backgroundColor: palette.coverPlaceholder }]}>
        <AppText variant="body" tone="secondary" style={styles.fallbackText}>
          Nenhuma câmera traseira encontrada neste aparelho.
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.frame}>
      <Camera
        device={device}
        isActive={active}
        codeScanner={codeScanner}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    aspectRatio: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  fallback: {
    aspectRatio: 1,
    borderRadius: radius.md,
    padding: spacing.xl,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  fallbackText: { textAlign: 'center' },
});
