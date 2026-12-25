/**
 * Product rules the owner can change without touching rendering code.
 * The backend is the authority: it sends the active policy with `getSite()`,
 * and these values are only the defaults proposed for review.
 */
export const REALM_IDS = [
  'lianqi',
  'zhuji',
  'jindan',
  'yuanying',
  'huashen',
  'lianxu',
  'heti',
  'dacheng',
  'dujie',
  'feisheng',
] as const;
export type RealmId = (typeof REALM_IDS)[number];

/** Lower bound (inclusive) of each realm on the 0–100 percentile scale. */
export type RealmThresholds = Record<RealmId, number>;

export const DEFAULT_REALM_THRESHOLDS: RealmThresholds = {
  lianqi: 0,
  zhuji: 10,
  jindan: 20,
  yuanying: 30,
  huashen: 40,
  lianxu: 50,
  heti: 60,
  dacheng: 70,
  dujie: 80,
  feisheng: 90,
};

export type ThresholdProblem = 'first_not_zero' | 'out_of_range' | 'not_ascending';

/** Thresholds must start at 0, stay within 0–100 and rise strictly. */
export function validateThresholds(t: RealmThresholds): ThresholdProblem | null {
  const values = REALM_IDS.map((id) => t[id]);
  if (values.some((v) => !Number.isFinite(v) || v < 0 || v > 100)) return 'out_of_range';
  if (values[0] !== 0) return 'first_not_zero';
  for (let i = 1; i < values.length; i++) if (values[i]! <= values[i - 1]!) return 'not_ascending';
  return null;
}
