import { describe, expect, it } from 'vitest';
import { DEFAULT_REALM_THRESHOLDS as T, REALM_IDS, validateThresholds } from '@/domain/policy';
import { computeStandings, pointsToNextRealm, realmForPercentile } from '@/domain/ranking';

const board = (scores: number[]) => computeStandings(scores.map((s, i) => ({ publicId: `P${i}`, up: Math.max(s, 0), down: Math.max(-s, 0) })), T);

describe('standings', () => {
  it('finds the score to pass a percentile boundary even if the realm is empty', () => {
    const rows = board([3, 1, 1, -2]);
    expect(pointsToNextRealm(rows[1]!, rows, T)).toBe(1);
    expect(pointsToNextRealm(rows[3]!, rows, T)).toBe(4);
    expect(pointsToNextRealm(rows[0]!, rows, T)).toBeNull();
    const tied = board([0, 0, 0]);
    expect(pointsToNextRealm(tied[0]!, tied, T)).toBe(1);
  });
  it('ranks the tie case from the brief: 3, 1, 1, −2', () => {
    const r = board([3, 1, 1, -2]);
    expect(r.map((x) => x.rank)).toEqual([1, 2, 2, 4]);
    expect(r.map((x) => x.realm)).toEqual(['feisheng', 'yuanying', 'yuanying', 'lianqi']);
    expect(r[1]!.percentile).toBeCloseTo(100 / 3);
  });
  it('puts everyone in the first tier when all scores are zero', () => {
    const r = board([0, 0, 0, 0, 0]);
    expect(new Set(r.map((x) => x.realm))).toEqual(new Set(['lianqi']));
    expect(r.every((x) => x.rank === 1 && x.percentile === 0)).toBe(true);
  });
  it('handles an empty board and a single player', () => {
    expect(board([])).toEqual([]);
    expect(board([42])[0]).toMatchObject({ rank: 1, percentile: 0, realm: 'lianqi' });
  });
  it('orders ties by public ID whatever the input order', () => {
    const rows = [{ publicId: 'B', up: 1, down: 0 }, { publicId: 'A', up: 3, down: 2 }];
    expect(computeStandings(rows, T).map((r) => r.publicId)).toEqual(['A', 'B']);
    expect(computeStandings([...rows].reverse(), T).map((r) => r.publicId)).toEqual(['A', 'B']);
  });
  it('uses the unrounded percentile at every boundary', () => {
    REALM_IDS.forEach((id, i) => {
      expect(realmForPercentile(T[id], T)).toBe(id);
      if (i) expect(realmForPercentile(T[id] - 0.0001, T)).toBe(REALM_IDS[i - 1]);
    });
    expect(realmForPercentile(100, T)).toBe('feisheng');
  });
  it('rejects threshold tables that do not start at zero or do not rise', () => {
    expect(validateThresholds(T)).toBeNull();
    expect(validateThresholds({ ...T, lianqi: 1 })).toBe('first_not_zero');
    expect(validateThresholds({ ...T, jindan: 10 })).toBe('not_ascending');
    expect(validateThresholds({ ...T, feisheng: 120 })).toBe('out_of_range');
  });
});

it.each([NaN, Infinity, -1, 1.5, Number.MAX_SAFE_INTEGER + 1])('rejects invalid vote count %s', up => {
  expect(() => computeStandings([{ publicId: 'a', up, down: 0 }], T)).toThrow(/Votes/);
});
it('requires distinct IDs and ordered thresholds', () => {
  const row = {publicId: 'a', up: 1, down: 0};
  expect(() => computeStandings([row, row], T)).toThrow(/unique/);
  expect(() => computeStandings([row], {...T, jindan: 8})).toThrow(/thresholds/);
});
