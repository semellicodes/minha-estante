import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Book } from '../../domain/entities/Book';
import { DEFAULT_READING_GOAL, ReadingGoal } from '../../domain/entities/ReadingGoal';
import { EMPTY_SHELF_FILTER } from '../../domain/entities/ShelfFilter';
import { messageFor } from '../../domain/errors/AppError';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { LabeledField } from '../components/LabeledField';
import { useUseCases } from '../hooks/useUseCases';
import { spacing } from '../theme/spacing';
import { useTheme } from '../theme/ThemeProvider';

export function ProfileScreen(): React.JSX.Element {
  const { palette } = useTheme();
  const { manageReadingGoal, toggleWeeklyReminder, manageBiometricLock, listShelf } = useUseCases();

  const [goal, setGoal] = useState<ReadingGoal>(DEFAULT_READING_GOAL);
  const [goalText, setGoalText] = useState(String(DEFAULT_READING_GOAL.booksPerWeek));
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    manageReadingGoal.load().then((stored) => {
      setGoal(stored);
      setGoalText(String(stored.booksPerWeek));
    }, noop);
    manageBiometricLock.isAvailable().then(setBiometricsAvailable, noop);
    manageBiometricLock.isEnabled().then(setBiometricsEnabled, noop);
  }, [manageReadingGoal, manageBiometricLock]);

  useFocusEffect(
    useCallback(() => {
      listShelf.execute(EMPTY_SHELF_FILTER).then(setBooks, noop);
    }, [listShelf]),
  );

  const saveGoal = useCallback(() => {
    const parsed = Number.parseInt(goalText, 10);
    if (Number.isNaN(parsed) || parsed <= 0) {
      setNotice('A meta precisa ser um número maior que zero.');
      return;
    }
    const updated = { ...goal, booksPerWeek: parsed };
    setGoal(updated);
    setNotice(null);
    manageReadingGoal.save(updated).catch((cause: unknown) => setNotice(messageFor(cause)));
  }, [goal, goalText, manageReadingGoal]);

  const switchReminder = useCallback(
    (enabled: boolean) => {
      setNotice(null);
      if (!enabled) {
        setGoal({ ...goal, remindersEnabled: false });
        toggleWeeklyReminder.disable(goal).catch(noop);
        return;
      }
      toggleWeeklyReminder.enable(goal).then((scheduled) => {
        setGoal({ ...goal, remindersEnabled: scheduled });
        if (!scheduled) {
          setNotice('Sem permissão de notificação, o lembrete fica desligado.');
        }
      }, noop);
    },
    [goal, toggleWeeklyReminder],
  );

  const switchBiometrics = useCallback(
    (enabled: boolean) => {
      setNotice(null);
      if (!enabled) {
        setBiometricsEnabled(false);
        manageBiometricLock.disable().catch(noop);
        return;
      }
      manageBiometricLock.enable().then((enrolled) => {
        setBiometricsEnabled(enrolled);
        if (!enrolled) {
          setNotice('Não foi possível cadastrar a digital. O bloqueio fica desligado.');
        }
      }, noop);
    },
    [manageBiometricLock],
  );

  const read = books.filter((book) => book.status === 'read');
  const reading = books.filter((book) => book.status === 'reading');
  const pagesRead = books.reduce((total, book) => total + book.pagesRead, 0);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.section}>
        <AppText variant="meta" tone="muted">
          LEITURA
        </AppText>
        <View style={styles.stats}>
          <Stat value={read.length} label={read.length === 1 ? 'livro lido' : 'livros lidos'} />
          <Stat value={reading.length} label="em leitura" />
          <Stat value={pagesRead} label="páginas" />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="meta" tone="muted">
          META SEMANAL
        </AppText>
        <LabeledField
          label="Livros por semana"
          value={goalText}
          onChange={setGoalText}
          keyboardType="number-pad"
        />
        <ActionButton
          label="Salvar meta"
          variant="outline"
          disabled={goalText === String(goal.booksPerWeek)}
          onPress={saveGoal}
        />
      </View>

      <View style={[styles.row, { borderTopColor: palette.border }]}>
        <View style={styles.rowText}>
          <AppText variant="body">Lembrete semanal</AppText>
          <AppText variant="meta" tone="muted">
            Domingo às 19h
          </AppText>
        </View>
        <Switch
          value={goal.remindersEnabled}
          onValueChange={switchReminder}
          trackColor={{ true: palette.accent, false: palette.border }}
          thumbColor={goal.remindersEnabled ? palette.controlKnob : palette.surface}
        />
      </View>

      <View style={[styles.row, { borderTopColor: palette.border }]}>
        <View style={styles.rowText}>
          <AppText variant="body">Abrir com digital</AppText>
          <AppText variant="meta" tone="muted">
            {biometricsAvailable
              ? 'Pede a digital ao abrir o app'
              : 'Este aparelho não tem leitor de digital'}
          </AppText>
        </View>
        <Switch
          value={biometricsEnabled}
          onValueChange={switchBiometrics}
          disabled={!biometricsAvailable}
          trackColor={{ true: palette.accent, false: palette.border }}
          thumbColor={biometricsEnabled ? palette.controlKnob : palette.surface}
        />
      </View>

      {notice ? (
        <AppText variant="body" tone="accent">
          {notice}
        </AppText>
      ) : null}
    </ScrollView>
  );
}

function Stat({ value, label }: { value: number; label: string }): React.JSX.Element {
  return (
    <View style={styles.stat}>
      <AppText variant="display">{String(value)}</AppText>
      <AppText variant="meta" tone="muted">
        {label.toUpperCase()}
      </AppText>
    </View>
  );
}

function noop(): void {}

const styles = StyleSheet.create({
  container: { padding: spacing.xl, gap: spacing.xxl, paddingBottom: spacing.xxxl },
  section: { gap: spacing.md },
  stats: { flexDirection: 'row', gap: spacing.xxl },
  stat: { gap: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowText: { flex: 1, gap: spacing.xs },
});
