export interface TrustBody {
  id: string;
  code: string;
  name: string;
  role: string;
  logoSrc: string;
  /** Controls optical framing so every logo looks sharp with zero fake-transparency borders */
  frameStyle: 'light-contain' | 'dark-fill' | 'light-circle';
}

export interface ScheduleItem {
  id: string;
  label: string;
  time: string;
  note?: string;
  highlight?: boolean;
}

export const TOURNAMENT = {
  shortTitle: 'Shankar Shet Memorial',
  edition: '5th Late Shri. Shankar Shet Memorial',
  subtitle: '1st Open FIDE Rated Rapid Chess Tournament 2026',
  fullTitle:
    '5th Late Shri. Shankar Shet Memorial — 1st Open FIDE Rated Rapid Chess Tournament 2026',
  date: '27 December 2026',
  venue: 'Raghavendra Kalyana Mantapa, Siddapur, Uttara Kannada District, Karnataka',
  venueShort: 'Raghavendra Kalyana Mantapa, Siddapur',
  googleMapsUrl:
    "https://www.google.com/maps/place/14%C2%B020'59.4%22N+74%C2%B053'29.3%22E/@14.3498345,74.8888929,849m/data=!3m2!1e3!4b1!4m4!3m3!8m2!3d14.3498345!4d74.8914678?hl=en&entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
  venueCoordinates: `14°20'59.4"N 74°53'29.3"E`,
  format: 'FIDE Rated Rapid • 9 Rounds • 200+ Participants',
  totalRounds: 9,
  pills: ['FIDE Rated Rapid', '9 Rounds', '200+ Players'],
  organizers: 'Vinayak Jewellers (Siddapur) & Bhat Chess School (Sirsi)',
  chiefArbiter: 'Manjunath Murthy',
  brochurePath: '/brochure.pdf',
  chessResultsUrl: 'https://s1.chess-results.com/tnr1555178.aspx?lan=1&SNode=S0',
  eventCodes: {
    fide: '501321',
    ksca: 'KSCA/G0109/2627/A',
    ukdca: 'UKDCA/SIR2/2026-27',
  },
} as const;

/**
 * Editable tournament schedule timeline.
 * Replace each "TBA" placeholder with confirmed timings in this single array.
 */
export const TOURNAMENT_SCHEDULE: ScheduleItem[] = [
  { id: 'reporting', label: 'Reporting & Check-in', time: 'TBA', note: 'Confirm entry & AICF/KSCA status' },
  { id: 'round-1', label: 'Round 1', time: 'TBA', note: 'Default time: 15 min' },
  { id: 'round-2-4', label: 'Rounds 2 – 4', time: 'TBA', note: '15 min + 5 sec increment' },
  { id: 'lunch', label: 'Lunch Break', time: 'TBA', highlight: true },
  { id: 'round-5-9', label: 'Rounds 5 – 9', time: 'TBA', note: 'Default time: 10 min' },
  { id: 'prizes', label: 'Prize Distribution', time: 'After 6:30 PM', note: 'Plan departure accordingly', highlight: true },
];

export const TRUST_BODIES: TrustBody[] = [
  {
    id: 'fide',
    code: 'FIDE',
    name: 'International Chess Federation',
    role: 'Sanctioning',
    logoSrc: '/logos/fide.png',
    frameStyle: 'light-contain',
  },
  {
    id: 'aicf',
    code: 'AICF',
    name: 'All India Chess Federation',
    role: 'National',
    logoSrc: '/logos/aicf.png',
    frameStyle: 'light-contain',
  },
  {
    id: 'ksca',
    code: 'KSCA',
    name: 'Karnataka State Chess Association',
    role: 'State',
    logoSrc: '/logos/ksca.png',
    frameStyle: 'light-contain',
  },
  {
    id: 'ukdca',
    code: 'UKDCA',
    name: 'Uttara Kannada District Chess Association',
    role: 'District',
    logoSrc: '/logos/ukdca.jpg',
    frameStyle: 'dark-fill',
  },
  {
    id: 'bcs',
    code: 'BCS',
    name: 'Bhat Chess School, Sirsi',
    role: 'Co-Organizer',
    logoSrc: '/logos/bcs.jpg',
    frameStyle: 'light-circle',
  },
  {
    id: 'kgi',
    code: 'KGI',
    name: 'Khannur Group of Institutions',
    role: 'Partner',
    logoSrc: '/logos/kgi.jpg',
    frameStyle: 'light-contain',
  },
  {
    id: 'ssa',
    code: 'SSA',
    name: 'Siddapur Sports Academy',
    role: 'Partner',
    logoSrc: '/logos/siddapur-sports.jpg',
    frameStyle: 'light-contain',
  },
];
