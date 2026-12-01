export type Level = 'undergraduate' | 'graduate';
export type Category = 'Federal' | 'State' | 'Institutional' | 'Private' | 'Fellowship';
export type AidKind = 'grant' | 'scholarship' | 'fellowship' | 'loan' | 'work-study';

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  category: Category;
  kind: AidKind;
  levels: Level[];
  /** 2-letter codes. Undefined = available nationwide. */
  states?: string[];
  /** School-specific award: the student must attend this institution. */
  institution?: string;
  gpaMin?: number;
  satMin?: number;
  actMin?: number;
  needBased?: boolean;
  /** Highest income bracket index (0-5) that can qualify. */
  incomeMaxIdx?: number;
  ethnicities?: string[];
  requiresFirstGen?: boolean;
  requiresDisability?: boolean;
  requiresMilitary?: boolean;
  requiresFoster?: boolean;
  majors?: string[];
  interests?: string[];
  talents?: string[];
  amountText: string;
  amount: number | null;
  deadline: string;
  url: string;
  notes?: string;
  /** 'program' = a real, named program (still verify details). 'sample' = illustrative example data. */
  dataStatus: 'program' | 'sample';
}

export interface College {
  name: string;
  state: string;
  city?: string;
  url?: string;
  control?: 'Public' | 'Private nonprofit' | 'Private for-profit';
}

/** Held in memory only. Never written to disk or sent anywhere. */
export interface StudentProfile {
  level: Level;
  state: string;
  collegeName: string | null;
  gpa: number;
  testType: 'none' | 'SAT' | 'ACT' | 'GRE';
  testScore: number | null;
  classRankPct: number | null;
  extracurriculars: string[];
  incomeIdx: number | null;
  assetsIdx: number | null;
  sai: number | null;
  ethnicity: string | null;
  firstGen: boolean;
  disability: boolean;
  militaryFamily: boolean;
  fosterCare: boolean;
  majorGroup: string | null;
  interests: string[];
  hasSpecialTalent: boolean;
  talents: string[];
}

export interface Breakdown {
  academic: { score: number; max: number };
  finance: { score: number; max: number };
  demographic: { score: number; max: number };
  major: { score: number; max: number };
  interests: { score: number; max: number };
  talent: { score: number; max: number };
}

export interface Match {
  scholarship: Scholarship;
  score: number;
  breakdown: Breakdown;
  reasons: string[];
}