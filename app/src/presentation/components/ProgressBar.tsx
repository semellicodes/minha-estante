import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

const TRACK_HEIGHT = 2;
const FULL = 100;

export function ProgressBar({ progress }: { progress: number }): React.JSX.Element {
  const { palette } = useTheme();
  const width = `${Math.round(progress * FULL)}%` as const;

  return (
    <View style={[styles.track, { backgroundColor: palette.border }]}>
      <View style={[styles.fill, { width, backgroundColor: palette.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: TRACK_HEIGHT, width: '100%' },
  fill: { height: TRACK_HEIGHT },
});
