import { REALM_IDS, type RealmId, type RealmThresholds } from './policy';

export interface Tally {
  publicId: string;
  up: number;
  down: number;
}

export interface Standing extends Tally {
  /** Always `up - down`. Never stored on its own, so the three cannot drift apart. */
  score: number;
  /** Competition ranking: 1 + number of players with a strictly higher score. */
  rank: number;
  /** Unrounded 0–100 percentile. Thresholds compare against this, never a rounded value. */
  percentile: number;
  realm: RealmId;
}

export function realmForPercentile(p: number, thresholds: RealmThresholds): RealmId {
  let found: RealmId = REALM_IDS[0];
  for (const id of REALM_IDS) if (p >= thresholds[id]) found = id;
  return found;
}

const byPublicId = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Score = up − down. Ties share rank and realm; the stable public ID only
 * decides the visual order inside a tie.
 * P = 100 × (players with a strictly lower score) / (N − 1). One player alone is P = 0.
 */
export function computeStandings(tallies: readonly Tally[], thresholds: RealmThresholds): Standing[] {
  const n = tallies.length;
  const rows = tallies
    .map((t) => ({ ...t, score: t.up - t.down }))
    .sort((a, b) => b.score - a.score || byPublicId(a.publicId, b.publicId));

  const out: Standing[] = [];
  for (let i = 0; i < n; ) {
    const score = rows[i]!.score;
    let end = i;
    while (end < n && rows[end]!.score === score) end++;
    const lower = n - end;
    const percentile = n > 1 ? (100 * lower) / (n - 1) : 0;
    const realm = realmForPercentile(percentile, thresholds);
    for (let k = i; k < end; k++) out.push({ ...rows[k]!, rank: i + 1, percentile, realm });
    i = end;
  }
  return out;
}

export const realmIndex = (id: RealmId) => REALM_IDS.indexOf(id);

/** Freeze everyone else's score. To increase percentile you have to pass
 * a strictly lower count boundary. Tying its last score is insufficient. */
export function pointsToNextRealm(
  me: Pick<Standing, 'realm' | 'score' | 'publicId'>,
  board: readonly Pick<Standing, 'score' | 'publicId'>[],
  thresholds: RealmThresholds,
) {
  const next = REALM_IDS[realmIndex(me.realm) + 1];
  if (!next || board.length < 2) return null;
  const others = board.filter(row => row.publicId !== me.publicId).map(row => row.score).sort((a, b) => a - b);
  const boundary = others.find((_, i) => 100 * (i + 1) / others.length >= thresholds[next]);
  return boundary == null ? null : Math.max(1, boundary + 1 - me.score);
}
