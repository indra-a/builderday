export type Category = 'tech' | 'finance' | 'history' | 'geography' | 'science' | 'culture' | 'everyday';

export type Fact = {
  id: string;
  category: Category;
  question: string;
  unit: string;
  answer: number;
  year: number | null;
  source: string;
  context: string | null;
  difficulty: 1 | 2 | 3;
};

/** A player's answer: a 90% confidence range plus an optional best guess inside it. */
export type Guess = { low: number; high: number; point: number | null };

export type ScoreResult = {
  hit: boolean;
  rangeScore: number; // 0..100
  pointScore: number | null; // 0..100
  total: number; // 0..100
};

export type HistoryEntry = {
  factId: string;
  category: Category;
  low: number;
  high: number;
  point: number | null;
  answer: number;
  score: number;
  hit: boolean;
  date: string; // YYYY-MM-DD (UTC) the round was played
  mode: 'daily' | 'practice';
};
