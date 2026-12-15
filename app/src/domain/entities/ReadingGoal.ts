export interface ReadingGoal {
  readonly booksPerWeek: number;
  readonly remindersEnabled: boolean;
}

export const DEFAULT_READING_GOAL: ReadingGoal = {
  booksPerWeek: 1,
  remindersEnabled: false,
};
