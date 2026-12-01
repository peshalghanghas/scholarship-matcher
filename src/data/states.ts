export interface StateInfo {
  code: string;
  name: string;
  agency: string;
}

const GENERIC_AGENCY = 'your state’s higher education agency';
const S = (code: string, name: string): StateInfo => ({ code, name, agency: GENERIC_AGENCY });

export const STATES: StateInfo[] = [
  S('AL', 'Alabama'), S('AK', 'Alaska'), S('AZ', 'Arizona'), S('AR', 'Arkansas'), S('CA', 'California'),
  S('CO', 'Colorado'), S('CT', 'Connecticut'), S('DE', 'Delaware'), S('DC', 'District of Columbia'), S('FL', 'Florida'),
  S('GA', 'Georgia'), S('HI', 'Hawaii'), S('ID', 'Idaho'), S('IL', 'Illinois'), S('IN', 'Indiana'),
  S('IA', 'Iowa'), S('KS', 'Kansas'), S('KY', 'Kentucky'), S('LA', 'Louisiana'), S('ME', 'Maine'),
  S('MD', 'Maryland'), S('MA', 'Massachusetts'), S('MI', 'Michigan'), S('MN', 'Minnesota'), S('MS', 'Mississippi'),
  S('MO', 'Missouri'), S('MT', 'Montana'), S('NE', 'Nebraska'), S('NV', 'Nevada'), S('NH', 'New Hampshire'),
  S('NJ', 'New Jersey'), S('NM', 'New Mexico'), S('NY', 'New York'), S('NC', 'North Carolina'), S('ND', 'North Dakota'),
  S('OH', 'Ohio'), S('OK', 'Oklahoma'), S('OR', 'Oregon'), S('PA', 'Pennsylvania'), S('RI', 'Rhode Island'),
  S('SC', 'South Carolina'), S('SD', 'South Dakota'), S('TN', 'Tennessee'), S('TX', 'Texas'), S('UT', 'Utah'),
  S('VT', 'Vermont'), S('VA', 'Virginia'), S('WA', 'Washington'), S('WV', 'West Virginia'), S('WI', 'Wisconsin'),
  S('WY', 'Wyoming'),
];

export const stateName = (code: string): string => STATES.find((s) => s.code === code)?.name ?? code;

/** Add your own helpful links here, for example your school's financial aid page. */
export const NATIONAL_LINKS: { label: string; url: string; note: string }[] = [];

export const stateAgency = (code: string): string =>
  STATES.find((s) => s.code === code)?.agency ?? GENERIC_AGENCY;