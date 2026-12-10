const SCALES: [number, string][] = [
  [1e12, 'trillion'],
  [1e9, 'billion'],
  [1e6, 'million'],
];

/** 3 significant figures, with 'million'/'billion' words for big numbers. */
export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '-';
  const abs = Math.abs(n);
  for (const [size, word] of SCALES) {
    if (abs >= size) return `${trim(n / size)} ${word}`;
  }
  if (abs >= 1000) return Math.round(n).toLocaleString('en-US');
  if (abs >= 100) return String(Math.round(n));
  if (abs >= 1) return trim(n);
  return Number(n.toPrecision(2)).toString();
}

function trim(n: number): string {
  return Number(n.toPrecision(3)).toString();
}

export function formatValue(n: number, unit: string): string {
  return `${formatNumber(n)} ${unit}`.trim();
}

/** Parses "1.5m", "2k", "3 million", "1,200" -> number; returns NaN when it cannot. */
export function parseNumber(text: string): number {
  const s = text.trim().toLowerCase().replace(/,/g, '').replace(/\s+/g, '');
  const m = s.match(/^(\d*\.?\d+)(k|thousand|m|mm|million|b|bn|billion|t|trillion)?$/);
  if (!m) return NaN;
  const base = Number(m[1]);
  const mult: Record<string, number> = {
    k: 1e3,
    thousand: 1e3,
    m: 1e6,
    mm: 1e6,
    million: 1e6,
    b: 1e9,
    bn: 1e9,
    billion: 1e9,
    t: 1e12,
    trillion: 1e12,
  };
  return base * (m[2] ? mult[m[2]] : 1);
}
