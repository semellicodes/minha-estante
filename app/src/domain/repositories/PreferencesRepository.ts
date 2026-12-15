import { ReadingGoal } from '../entities/ReadingGoal';
import { ShelfFilter } from '../entities/ShelfFilter';

export interface PreferencesRepository {
  loadShelfFilter(): Promise<ShelfFilter>;
  saveShelfFilter(filter: ShelfFilter): Promise<void>;
  loadReadingGoal(): Promise<ReadingGoal>;
  saveReadingGoal(goal: ReadingGoal): Promise<void>;
  isBiometricLockEnabled(): Promise<boolean>;
  setBiometricLockEnabled(enabled: boolean): Promise<void>;
}
