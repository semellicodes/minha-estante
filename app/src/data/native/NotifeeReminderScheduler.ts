import notifee, {
  AndroidImportance,
  AuthorizationStatus,
  RepeatFrequency,
  TriggerType,
} from '@notifee/react-native';
import { ReadingGoal } from '../../domain/entities/ReadingGoal';
import { ReminderScheduler } from '../../domain/services/ReminderScheduler';

const CHANNEL_ID = 'reading-goal';
const NOTIFICATION_ID = 'weekly-reading-goal';
const REMINDER_WEEKDAY = 0; // domingo
const REMINDER_HOUR = 19;
const MILLISECONDS_IN_WEEK = 7 * 24 * 60 * 60 * 1000;
const DAYS_IN_WEEK = 7;

export class NotifeeReminderScheduler implements ReminderScheduler {
  async enableWeekly(goal: ReadingGoal): Promise<boolean> {
    const settings = await notifee.requestPermission();
    if (settings.authorizationStatus !== AuthorizationStatus.AUTHORIZED) {
      return false;
    }

    await notifee.createChannel({
      id: CHANNEL_ID,
      name: 'Meta de leitura',
      importance: AndroidImportance.DEFAULT,
    });

    await notifee.createTriggerNotification(
      {
        id: NOTIFICATION_ID,
        title: 'Sua meta da semana',
        body: bodyFor(goal),
        android: { channelId: CHANNEL_ID, pressAction: { id: 'default' } },
      },
      {
        type: TriggerType.TIMESTAMP,
        timestamp: nextReminderAt().getTime(),
        repeatFrequency: RepeatFrequency.WEEKLY,
      },
    );
    return true;
  }

  async disable(): Promise<void> {
    await notifee.cancelTriggerNotification(NOTIFICATION_ID);
  }
}

function bodyFor(goal: ReadingGoal): string {
  const books = goal.booksPerWeek;
  return books === 1
    ? 'Sua meta é 1 livro por semana. Como está a leitura?'
    : `Sua meta é ${books} livros por semana. Como está a leitura?`;
}

// Proximo domingo as 19h; se ja passou, a semana seguinte.
function nextReminderAt(): Date {
  const now = new Date();
  const target = new Date(now);
  target.setHours(REMINDER_HOUR, 0, 0, 0);
  target.setDate(now.getDate() + ((REMINDER_WEEKDAY - now.getDay() + DAYS_IN_WEEK) % DAYS_IN_WEEK));

  if (target.getTime() <= now.getTime()) {
    return new Date(target.getTime() + MILLISECONDS_IN_WEEK);
  }
  return target;
}
