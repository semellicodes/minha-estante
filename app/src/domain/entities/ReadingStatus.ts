export const READING_STATUSES = ['want_to_read', 'reading', 'read'] as const;

export type ReadingStatus = (typeof READING_STATUSES)[number];

const LABELS: Record<ReadingStatus, string> = {
  want_to_read: 'Quero ler',
  reading: 'Lendo',
  read: 'Lido',
};

export function readingStatusLabel(status: ReadingStatus): string {
  return LABELS[status];
}

export function isReadingStatus(value: string): value is ReadingStatus {
  return (READING_STATUSES as readonly string[]).includes(value);
}
