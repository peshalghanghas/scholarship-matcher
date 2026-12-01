import { Level, Scholarship } from '../types';

/** Shared building blocks for the program lists (federal, private, state). */

export const U: Level[] = ['undergraduate'];
export const G: Level[] = ['graduate'];
export const B: Level[] = ['undergraduate', 'graduate'];

export const AIAN = 'American Indian or Alaska Native';
export const ASIAN = 'Asian American';
export const BLACK = 'Black or African American';
export const HISP = 'Hispanic or Latino';
export const NHPI = 'Native Hawaiian or Pacific Islander';
export const UNDERREP = [AIAN, ASIAN, BLACK, HISP, NHPI];

export type Seed = Partial<Scholarship> &
  Pick<Scholarship, 'id' | 'name' | 'provider' | 'category' | 'kind' | 'levels' | 'url'>;

export const P = (o: Seed): Scholarship => ({
  amountText: 'Varies – see official site',
  amount: null,
  deadline: 'See official site (usually annual)',
  dataStatus: 'program',
  ...o,
});

/** Federal program. */
export const FD = (id: string, name: string, provider: string, url: string, o: Partial<Scholarship> = {}): Scholarship =>
  P({ id: `fed-${id}`, name, provider, category: 'Federal', kind: 'scholarship', levels: U, url, ...o });

/** Private or national program. */
export const PV = (id: string, name: string, provider: string, url: string, o: Partial<Scholarship> = {}): Scholarship =>
  P({ id: `pv-${id}`, name, provider, category: 'Private', kind: 'scholarship', levels: U, url, ...o });

/** Fellowship (graduate or early-career). */
export const FL = (id: string, name: string, provider: string, url: string, o: Partial<Scholarship> = {}): Scholarship =>
  P({ id: `fl-${id}`, name, provider, category: 'Fellowship', kind: 'fellowship', levels: G, url, ...o });

/** State program for residents of one state. */
export const ST = (
  code: string, id: string, name: string, provider: string, url: string, o: Partial<Scholarship> = {},
): Scholarship =>
  P({ id: `st-${id}`, name, provider, category: 'State', kind: 'grant', levels: U, url, states: [code], ...o });