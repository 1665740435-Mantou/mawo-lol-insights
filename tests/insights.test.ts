import { describe, expect, it } from 'vitest';
import type { PublicPlayer } from '@/api/contract';
import { radar, relations } from '@/domain/insights';
import { blank, personal, type BookEntry } from '@/domain/journal';

// The fixture puts the player on team two, involved in 9 of 12 team kills.
function game(day: number, win = true, seat = 7): BookEntry {
  const date = `2026-01-${String(day).padStart(2, '0')}`;
  const rows = Array.from({ length: 10 }, (_, i) => ({ ...blank(), k: i < 5 ? 8 : 1 }));
  rows[5]!.k = 3;
  Object.assign(rows[seat]!, {
    name: 'Me#01', hero: 'Garen', k: 6, d: 2, a: 3, damage: 12300, cs: 123,
  });
  return {
    id: `g${day}`, owner: 'me', version: 1, excluded: false, createdAt: `${date}T15:00:00Z`,
    playedAt: `${date}T12:00`, mode: 'In-house', duration: '20:30', region: 'Test region',
    matchId: null, note: '', rows, seat, win,
  };
}

const games = (count: number) => Array.from({ length: count }, (_, i) => game(i + 1));

describe('Six-axis player statistics', () => {
  it('waits for ten games and uses the current seat and team', () => {
    const list = games(10);
    expect(radar([])).toEqual([]);
    expect(radar(list.slice(0, 9))).toEqual([]);
    personal(list[0]!).hero = 'Annie';
    personal(list[1]!).hero = 'Ashe';
    const axes = radar(list);
    expect(axes.map(({ name, label, score, samples }) => [name, label, score, samples])).toEqual([
      ['Kills', '6.0', 50, 10],
      ['Survival', '2.0', 80, 10],
      ['Participation', '75.0', 75, 10],
      ['Damage', '600.0', 60, 10],
      ['Farming', '6.0', 60, 10],
      ['Champion pool', '3 champions', 30, 10],
    ]);
    expect(axes.every(axis => axis.rule.trim().length > 0)).toBe(true);
  });

  it('includes game eleven, caps scores and rewards fewer deaths', () => {
    const list = games(11);
    for (const [i, g] of list.entries()) {
      Object.assign(personal(g), { hero: `Champion${i}`, k: 18, d: 12, damage: 41000, cs: 246 });
    }
    const axes = radar(list);
    expect(axes.map(a => a.score)).toEqual([100, 0, 88, 100, 100, 100]);
    expect(axes[5]).toMatchObject({ samples: 11, label: '11 champions' });
    for (const g of list) personal(g).d = 0;
    expect(radar(list)[1]).toMatchObject({ samples: 11, score: 100, label: '0.0' });
  });

  it('averages per-game rates and skips invalid durations and missing fields', () => {
    const list = games(10);
    for (const [i, g] of list.entries()) g.duration = ['', '00:00', '20:60'][i % 3]!;
    list[0]!.duration = '10:30';
    Object.assign(personal(list[0]!), { damage: 8400, cs: 84 });
    list[1]!.duration = '30:00';
    Object.assign(personal(list[1]!), { damage: 6000, cs: 60 });
    list[2]!.duration = '20:00';
    Object.assign(personal(list[2]!), { damage: null, cs: 0 });
    const axes = radar(list);
    expect(axes[3]).toMatchObject({ label: '500.0', score: 50, samples: 2 });
    expect(axes[4]).toMatchObject({ label: '3.3', score: 33, samples: 3 });
    expect(axes[0]?.samples).toBe(10);
  });

  it('excludes invalid participation data but ignores missing enemy kills', () => {
    const list = games(10);
    for (const r of list[0]!.rows.slice(5)) r.k = 0;
    personal(list[0]!).a = 0;
    list[1]!.rows[9]!.k = null;
    personal(list[2]!).a = 7;
    personal(list[3]!).a = null;
    list[4]!.rows[4]!.k = null;
    const axes = radar(list);
    expect(axes[2]).toMatchObject({ score: 75, samples: 6 });
    expect(axes[0]).toMatchObject({ score: 45, samples: 10 });
  });

  it('distinguishes missing data from a real zero', () => {
    const list = games(10);
    for (const g of list) {
      g.rows[5]!.k = null;
      Object.assign(personal(g), { damage: null, cs: 0 });
    }
    const axes = radar(list);
    for (const axis of axes.slice(2, 4)) {
      expect(axis).toMatchObject({ score: null, label: 'No data', samples: 0 });
    }
    expect(axes[4]).toMatchObject({ score: 0, label: '0.0', samples: 10 });
  });
});

const member = (publicId: string): PublicPlayer => ({ publicId, gameName: publicId, avatar: null });
const lookup = new Map(['me', 'a', 'b', 'c', 'x', 'y', 'z'].map(id => [`${id}#01`, member(id)]));
const bonds = (list: BookEntry[]) => relations(list, 'me', lookup);

function match(day: number, win: boolean, rival: string, mate?: string, seat = 7) {
  const g = game(day, win, seat);
  g.rows[seat < 5 ? 5 : 4]!.name = `${rival}#01`;
  if (mate) g.rows[seat < 5 ? 4 : 5]!.name = `${mate}#01`;
  return g;
}

describe('Teammates and opponents', () => {
  it('matches normalized full IDs without guessing by nickname or similar tags', () => {
    const g = game(1);
    const users = new Map(lookup);
    users.set('a#02', member('other'));
    users.set('a', member('invalid'));
    ['a', 'a#1', 'a#010', 'aa#01', 'Unknown#01'].forEach((name, i) => { g.rows[i]!.name = name; });
    expect(relations([g], 'me', users)).toEqual([]);
    g.rows[4]!.name = '  Ａ＃０１  ';
    g.rows[5]!.name = 'A#02';
    const result = relations([g], 'me', users);
    expect(result.find(b => b.title === 'Rival')?.player.publicId).toBe('a');
    expect(result.find(b => b.title === 'Duo')?.player.publicId).toBe('other');
  });

  it('excludes self, counts linked accounts once and tracks side changes', () => {
    const users = new Map(lookup);
    users.set('alias#99', member('a'));
    const g = match(1, true, 'a', 'x');
    g.rows[0]!.name = 'alias#99';
    g.rows[1]!.name = 'Me#01';
    g.rows[7]!.name = 'b#01';
    const result = relations([g, match(2, true, 'a', 'x', 2)], 'me', users);
    expect(result).toHaveLength(3);
    expect(result.find(b => b.title === 'Rival')).toMatchObject({ player: member('a'), wins: 2, total: 2 });
    expect(result.find(b => b.title === 'Duo')).toMatchObject({ player: member('x'), wins: 2, total: 2 });
    expect(result.every(b => b.player.publicId !== 'me' && b.player.publicId !== 'b')).toBe(true);
  });

  it('awards five roles based on head-to-head and shared results', () => {
    const list = [
      match(1, false, 'a', 'x'), match(2, false, 'a', 'y'),
      match(3, false, 'a', 'y'), match(4, false, 'a', 'y'),
      match(5, true, 'b', 'x'), match(6, true, 'b', 'x'),
      match(7, true, 'b', 'x'), match(8, true, 'b', 'y'),
      match(9, false, 'c', 'z'), match(10, true, 'c', 'z'),
      match(11, false, 'c', 'z'), match(12, true, 'c', 'z'), match(13, false, 'c'),
    ];
    const result = bonds(list);
    expect(result).toHaveLength(5);
    expect(Object.fromEntries(result.map(b => [b.title, [b.player.publicId, b.total, b.wins]]))).toEqual({
      Nemesis: ['a', 4, 0], BestMatchup: ['b', 4, 4], Rival: ['c', 5, 2],
      Duo: ['x', 4, 3], ToughPairing: ['y', 4, 1],
    });
  });

  it('prefers frequent partners and excludes the top duo from the toughest pairing', () => {
    const result = bonds([match(1, false, 'a', 'x'), match(2, true, 'a', 'x'), match(3, true, 'a', 'y')]);
    expect(result.find(b => b.title === 'Duo')?.player.publicId).toBe('x');
    expect(result.some(b => b.title === 'ToughPairing')).toBe(false);
  });

  it('breaks ties by close results and then by public ID', () => {
    const list = [
      match(1, true, 'c'), match(2, false, 'c'), match(3, true, 'a'),
      match(4, true, 'a'), match(5, false, 'b'), match(6, true, 'b'),
    ];
    expect(bonds(list).find(b => b.title === 'Rival')?.player.publicId).toBe('b');
  });

  it('orders by match and entry time and tracks streaks across unrelated games', () => {
    const older = match(1, false, 'a');
    const win = match(2, true, 'a');
    const loss = match(3, false, 'a');
    loss.playedAt = win.playedAt;
    older.createdAt = '2026-02-01T00:00:00Z';
    const list = [match(6, false, 'a'), loss, match(4, true, 'b', 'a'), older, win, match(5, false, 'a')];
    const order = list.map(g => g.id);
    const enemy = (items: BookEntry[]) => bonds(items).find(b => b.title === 'Rival');
    expect(enemy(list)).toMatchObject({ player: member('a'), total: 5, wins: 1, streak: -3 });
    expect(list.map(g => g.id)).toEqual(order);
    expect(enemy([...list, match(7, true, 'a')])?.streak).toBe(1);
    expect(enemy([...list, match(7, true, 'a'), match(8, true, 'a')])?.streak).toBe(2);
  });
});

it('excludes partial teams and negative kill counts only from participation', () => {
  const list = games(10);
  list[0]!.rows.pop();
  list[1]!.rows[9]!.k = -1;
  const axes = radar(list);
  expect(axes[2]).toMatchObject({score: 75, samples: 8});
  expect(axes[3]!.samples).toBe(10);
});
