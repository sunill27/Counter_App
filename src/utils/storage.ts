import { NumberEntry } from '../types/entry';

const STORAGE_KEY = 'index100_entries_v1';
const TITLE_STORAGE_KEY = 'index100_list_title_v1';

export function isValidListNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 100;
}

export function loadEntries(): NumberEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is NumberEntry =>
        item &&
        typeof item.id === 'string' &&
        isValidListNumber(item.number) &&
        typeof item.content === 'string' &&
        typeof item.createdAt === 'number' &&
        typeof item.updatedAt === 'number'
    );
  } catch {
    return [];
  }
}

export function saveEntries(entries: NumberEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadListTitle(): string {
  try {
    const saved = localStorage.getItem(TITLE_STORAGE_KEY);
    return saved && saved.trim().length > 0 ? saved : 'My 1–100 List';
  } catch {
    return 'My 1–100 List';
  }
}

export function saveListTitle(title: string): void {
  try {
    localStorage.setItem(TITLE_STORAGE_KEY, title);
  } catch {
    // Ignore storage quota errors silently
  }
}

export function generateEntryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `entry_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function formatPlainText(entries: NumberEntry[], listTitle: string): string {
  const sorted = [...entries].sort((a, b) => a.number - b.number || a.createdAt - b.createdAt);
  const header = `${listTitle}\n${'='.repeat(Math.min(listTitle.length, 48))}\n\n`;
  const lines = sorted.map((entry) => {
    const text = entry.content.trim() || '(No note)';
    return `${entry.number}. ${text}`;
  });
  return header + lines.join('\n');
}

export function formatCsv(entries: NumberEntry[]): string {
  const sorted = [...entries].sort((a, b) => a.number - b.number || a.createdAt - b.createdAt);
  const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const rows = [
    ['Number', 'Content', 'Created At', 'Updated At'].join(','),
    ...sorted.map((entry) =>
      [
        String(entry.number),
        escapeCsv(entry.content),
        escapeCsv(new Date(entry.createdAt).toISOString()),
        escapeCsv(new Date(entry.updatedAt).toISOString()),
      ].join(',')
    ),
  ];
  return rows.join('\n');
}

export function parseImportedJson(rawJson: string): { entries: NumberEntry[]; title?: string } {
  const parsed = JSON.parse(rawJson);
  const rawList = Array.isArray(parsed) ? parsed : parsed?.entries;
  if (!Array.isArray(rawList)) {
    throw new Error('JSON must contain an array of entries.');
  }

  const validEntries: NumberEntry[] = [];
  for (const item of rawList) {
    const num = Number(item?.number);
    if (!isValidListNumber(num)) {
      throw new Error(`Invalid number "${item?.number}". Every entry number must be an integer from 1 to 100.`);
    }
    const now = Date.now();
    validEntries.push({
      id: typeof item?.id === 'string' && item.id.trim() ? item.id : generateEntryId(),
      number: num,
      content: typeof item?.content === 'string' ? item.content : String(item?.content ?? ''),
      createdAt: typeof item?.createdAt === 'number' ? item.createdAt : now,
      updatedAt: typeof item?.updatedAt === 'number' ? item.updatedAt : now,
    });
  }

  return {
    entries: validEntries,
    title: typeof parsed?.title === 'string' && parsed.title.trim() ? parsed.title.trim() : undefined,
  };
}

export function formatTimestamp(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
