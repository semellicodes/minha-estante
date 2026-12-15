import { ReadingGoal } from '../entities/ReadingGoal';

export interface ReminderScheduler {
  /** Resolve para falso quando o usuario nega a permissao de notificacao. */
  enableWeekly(goal: ReadingGoal): Promise<boolean>;
  disable(): Promise<void>;
}
