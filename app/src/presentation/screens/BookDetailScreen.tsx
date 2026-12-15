import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../components/AppText';
import { spacing } from '../theme/spacing';

export function BookDetailScreen(): React.JSX.Element {
  return (
    <View style={styles.container}>
      <AppText variant="body" tone="muted">
        Em construção.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl },
});
