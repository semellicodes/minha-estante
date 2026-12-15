import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_READING_GOAL, ReadingGoal } from '../../domain/entities/ReadingGoal';
import { isReadingStatus } from '../../domain/entities/ReadingStatus';
import { EMPTY_SHELF_FILTER, ShelfFilter } from '../../domain/entities/ShelfFilter';
import { PreferencesRepository } from '../../domain/repositories/PreferencesRepository';

const SHELF_FILTER_KEY = 'shelf.filter';
const READING_GOAL_KEY = 'profile.readingGoal';
const BIOMETRIC_LOCK_KEY = 'profile.biometricLock';
const ENABLED = 'true';

export class StoredPreferencesRepository implements PreferencesRepository {
  async loadShelfFilter(): Promise<ShelfFilter> {
    const stored = await readJson<Partial<ShelfFilter>>(SHELF_FILTER_KEY);
    if (!stored) {
      return EMPTY_SHELF_FILTER;
    }
    return {
      status: typeof stored.status === 'string' && isReadingStatus(stored.status) ? stored.status : null,
      genre: typeof stored.genre === 'string' ? stored.genre : null,
      search: typeof stored.search === 'string' ? stored.search : '',
    };
  }

  async saveShelfFilter(filter: ShelfFilter): Promise<void> {
    await AsyncStorage.setItem(SHELF_FILTER_KEY, JSON.stringify(filter));
  }

  async loadReadingGoal(): Promise<ReadingGoal> {
    const stored = await readJson<Partial<ReadingGoal>>(READING_GOAL_KEY);
    if (!stored) {
      return DEFAULT_READING_GOAL;
    }
    return {
      booksPerWeek:
        typeof stored.booksPerWeek === 'number' && stored.booksPerWeek > 0
          ? Math.trunc(stored.booksPerWeek)
          : DEFAULT_READING_GOAL.booksPerWeek,
      remindersEnabled: stored.remindersEnabled === true,
    };
  }

  async saveReadingGoal(goal: ReadingGoal): Promise<void> {
    await AsyncStorage.setItem(READING_GOAL_KEY, JSON.stringify(goal));
  }

  async isBiometricLockEnabled(): Promise<boolean> {
    return (await AsyncStorage.getItem(BIOMETRIC_LOCK_KEY)) === ENABLED;
  }

  async setBiometricLockEnabled(enabled: boolean): Promise<void> {
    await AsyncStorage.setItem(BIOMETRIC_LOCK_KEY, enabled ? ENABLED : 'false');
  }
}

// Preferencia corrompida nao pode derrubar a estante; cai no padrao.
async function readJson<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
