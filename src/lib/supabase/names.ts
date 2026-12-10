// Kid-safe word lists. Nicknames are always Adjective + Animal + number.
export const ADJECTIVES = [
  'Brave', 'Clever', 'Swift', 'Happy', 'Sunny', 'Mighty', 'Zippy', 'Bouncy',
  'Cosmic', 'Jolly', 'Lucky', 'Sparkly', 'Speedy', 'Wise', 'Funky', 'Cheery',
] as const;

export const ANIMALS = [
  'Panda', 'Otter', 'Falcon', 'Koala', 'Tiger', 'Dolphin', 'Fox', 'Penguin',
  'Llama', 'Owl', 'Gecko', 'Bunny', 'Turtle', 'Lynx', 'Hedgehog', 'Narwhal',
] as const;

export const AVATARS = ['🦊', '🐼', '🐯', '🐨', '🦉', '🐧', '🐬', '🦄', '🐸', '🦁', '🐙', '🚀'] as const;

export function generateNickname(rand: () => number = Math.random): string {
  const adj = ADJECTIVES[Math.floor(rand() * ADJECTIVES.length)];
  const animal = ANIMALS[Math.floor(rand() * ANIMALS.length)];
  const num = 10 + Math.floor(rand() * 90);
  return `${adj}${animal}${num}`;
}

export function generateNicknames(count = 6, rand: () => number = Math.random): string[] {
  const out = new Set<string>();
  let guard = 0;
  while (out.size < count && guard++ < 1000) out.add(generateNickname(rand));
  return [...out];
}

export function isValidNickname(name: string): boolean {
  const m = /^([A-Z][a-z]+)([A-Z][a-z]+)(\d{2})$/.exec(name);
  if (!m) return false;
  return (ADJECTIVES as readonly string[]).includes(m[1]) && (ANIMALS as readonly string[]).includes(m[2]);
}
