import { ReadingGoal } from '../../domain/entities/ReadingGoal';
import { PreferencesRepository } from '../../domain/repositories/PreferencesRepository';
import { ReminderScheduler } from '../../domain/services/ReminderScheduler';

export class ToggleWeeklyReminder {
  constructor(
    private readonly preferences: PreferencesRepository,
    private readonly scheduler: ReminderScheduler,
  ) {}

  // Se a permissao for negada, a preferencia nao liga: a tela nao mente para o usuario.
  async enable(goal: ReadingGoal): Promise<boolean> {
    const scheduled = await this.scheduler.enableWeekly(goal);
    await this.preferences.saveReadingGoal({ ...goal, remindersEnabled: scheduled });
    return scheduled;
  }

  async disable(goal: ReadingGoal): Promise<void> {
    await this.scheduler.disable();
    await this.preferences.saveReadingGoal({ ...goal, remindersEnabled: false });
  }
}
