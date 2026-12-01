/**
 * The text of the offline guide. Used by the in-app screen (OfflineInfo) and by the plain
 * public/offline.html page, so both always say the same thing.
 */
/** `color` is one of the app's block colours (same hex values as src/ui/theme.ts). */
export interface GuideSection { title: string; color: string; paragraphs?: string[]; steps?: string[] }

export const OFFLINE_INTRO =
  'Scholarship Matcher helps undergraduate and graduate students across the United States find scholarships, aid and grants that fit them. ' +
  'It was built as a senior capstone project by Peshal Ghanghas.';

export const OFFLINE_SECTIONS: GuideSection[] = [
  {
    title: 'About this project',
    color: '#F4E4D9',
    paragraphs: [
      'Your answers are scored on your own device against the built-in list of programs, so nothing about your income or background is sent anywhere. The account system keeps only a name, an email address and a join date.',
      'The list is a starting point, not every award in the country. Amounts, deadlines and rules were not checked live, so confirm each one on the official site before you apply.',
    ],
  },
  {
    title: 'What works with no internet',
    color: '#A9BBA6',
    steps: [
      'Answering the questions and seeing your ranked matches.',
      'Saving your results as a PDF file or a spreadsheet (CSV).',
      'Reading this guide and the "How it works" page.',
    ],
    paragraphs: ['Signing up, logging in, resetting a password and opening websites need a connection. If you are offline, choose "Start as a guest" on the first screen to skip the account. These still work without a connection:'],
  },
  {
    title: 'FAFSA: the steps',
    color: '#E2BE9D',
    paragraphs: ['FAFSA'],
    steps: [
      'scholarships first',
    ],
  },
  {
    title: 'Grants: what to know',
    color: '#E8B965',
    paragraphs: ['A grant '],
    steps: [
      'College grants',
    ],
  },
  {
    title: 'Scholarships: stay safe',
    color: '#F4E4D9',
    steps: [
      'A real scholarship never asks you to pay to apply or to "guarantee" a win.',
      'Apply only through the official page of the organization giving the award.',
      'Keep a list of deadlines and the documents each one needs.',
    ],
  },
];