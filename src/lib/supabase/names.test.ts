import { describe, expect, it } from 'vitest';
import { ADJECTIVES, ANIMALS, generateNickname, generateNicknames, isValidNickname } from './names';

describe('nickname generator', () => {
  it('always builds from allowed lists', () => {
    for (let i = 0; i < 500; i++) expect(isValidNickname(generateNickname())).toBe(true);
  });
  it('returns unique batches of requested size', () => {
    for (let i = 0; i < 50; i++) {
      const batch = generateNicknames(6);
      expect(batch).toHaveLength(6);
      expect(new Set(batch).size).toBe(6);
    }
  });
  it('rejects free text', () => {
    expect(isValidNickname('Bob')).toBe(false);
    expect(isValidNickname('BraveRobot99')).toBe(false);
  });
  it('word lists have no duplicates', () => {
    expect(new Set(ADJECTIVES).size).toBe(ADJECTIVES.length);
    expect(new Set(ANIMALS).size).toBe(ANIMALS.length);
  });
});
