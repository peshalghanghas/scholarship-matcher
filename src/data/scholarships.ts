import { Scholarship } from '../types';
import { FEDERAL } from './federalPrograms';
import { PRIVATE } from './privatePrograms';
import { SAMPLE_SCHOLARSHIPS } from './sampleScholarships';
import { STATE } from './statePrograms';

/** The named programs (in this public copy, fictional examples). */
export const REAL_PROGRAMS: Scholarship[] = [...FEDERAL, ...STATE, ...PRIVATE];

/** Programs plus the sample entries that can be switched on in the results page. */
export const ALL_SCHOLARSHIPS: Scholarship[] = [...REAL_PROGRAMS, ...SAMPLE_SCHOLARSHIPS];

/** State codes that have at least one state program. */
export const STATES_WITH_PROGRAMS: string[] = Array.from(
  new Set(REAL_PROGRAMS.flatMap((p) => (p.category === 'State' ? p.states ?? [] : []))),
);