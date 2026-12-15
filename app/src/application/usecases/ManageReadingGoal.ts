import { ReadingGoal } from '../../domain/entities/ReadingGoal';
import { PreferencesRepository } from '../../domain/repositories/PreferencesRepository';

export class ManageReadingGoal {
  constructor(private readonly preferences: PreferencesRepository) {}

  load(): Promise<ReadingGoal> {
    return this.preferences.loadReadingGoal();
  }

  save(goal: ReadingGoal): Promise<void> {
    return this.preferences.saveReadingGoal(goal);
  }
}
