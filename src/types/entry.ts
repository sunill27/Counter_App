export interface NumberEntry {
  id: string;
  number: number; // Integer 1 to 100
  content: string;
  createdAt: number;
  updatedAt: number;
}

export type SortMode = 'asc' | 'desc' | 'newest' | 'oldest';

export type ActiveView = 'workspace' | 'board' | 'export';
