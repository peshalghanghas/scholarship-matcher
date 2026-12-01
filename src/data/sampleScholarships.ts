import { Scholarship } from '../types';
import { STEM_MAJORS } from './options';

/**
 * SAMPLE DATA: fictional school-specific awards used to demonstrate the app.
 * Schools, amounts, minimums and deadlines are invented examples, not real programs.
 * The app hides them by default and labels them "Sample" when shown.
 */

type Row = [
  id: string, name: string, institution: string, state: string, amount: number,
  gpaMin: number | null, majors: string[] | null, deadline: string, url: string,
  kind?: 'scholarship' | 'grant', needBased?: boolean, firstGen?: boolean,
];

const rows: Row[] = [
  ['esu-tiger', 'Tiger Excellence Award', 'Example State University', 'AL', 6500, 3.3, null, 'Check the school site', ''],
  ['esu-biz', 'Business School Scholarship', 'Example State University', 'AL', 7500, 3.2, ['Business & Economics'], 'Check the school site', ''],
  ['esu-stem', 'STEM Innovation Award', 'Example State University', 'AL', 8000, 3.4, STEM_MAJORS, 'Check the school site', ''],
  ['esu-first-gen', 'First-Generation Scholar Grant', 'Example State University', 'AL', 5000, 2.8, null, 'Check the school site', '', 'grant', true, true],
  ['eau-pres', 'Presidential Scholarship', 'Example A&M University', 'AL', 15000, 3.8, null, 'Check the school site', ''],
  ['eti-eng', 'Engineering Excellence Scholarship', 'Example Tech Institute', 'GA', 20000, 3.8, ['Engineering'], 'Check the school site', ''],
  ['eus-merit', 'Merit Scholarship', 'Example University of the South', 'TX', 12000, 3.5, null, 'Check the school site', ''],
];

export const SAMPLE_SCHOLARSHIPS: Scholarship[] = rows.map(
  ([id, name, institution, state, amount, gpaMin, majors, deadline, url, kind, needBased, firstGen]) => ({
    id: `sample-${id}`,
    name: `${institution}: ${name}`,
    provider: institution,
    category: 'Institutional',
    kind: kind ?? 'scholarship',
    levels: ['undergraduate'],
    states: [state],
    institution,
    gpaMin: gpaMin ?? undefined,
    majors: majors ?? undefined,
    needBased: needBased || undefined,
    incomeMaxIdx: needBased ? 3 : undefined,
    requiresFirstGen: firstGen || undefined,
    amountText: `About $${amount.toLocaleString('en-US')} (example figure)`,
    amount,
    deadline,
    url,
    notes: 'SAMPLE entry: a fictional example. Check your own school’s financial aid site.',
    dataStatus: 'sample' as const,
  }),
);