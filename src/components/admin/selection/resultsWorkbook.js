import { buildWorkbook } from '@/lib/xlsx';

// The monitor's results, written out as a spreadsheet the desk can keep.
//
// One workbook, three sheets: the whole field, then the women's editions and the men's,
// so the reading can be handed round without anyone re-cutting it by hand. Every row
// carries the cohort and the reading it was taken from, so a sheet that outlives the
// session still says what it is.
//
// Nothing here is a figure the surface does not already print: each measure is written at
// the precision its column shows, a blank cell means nothing is on record for that measure
// (the board's dash, never a zero), and the weights behind the combined hint stay where
// they are.

const HEADER = [
  'Position (combined)',
  'Name',
  'Title',
  'Company',
  'Cohort',
  'Elo (this view)',
  'Elo (recorded)',
  'Evaluations',
  'Borda (cast)',
  'Borda (projected)',
  'Holistic',
  'Wins',
  'Losses',
  'Combined',
  'Claim',
  'Reading',
  'Record id',
  'Profile',
];

// The columns are wide enough to read at a glance without a resize, and the profile link
// takes the width of a full address so it is clickable as printed.
const WIDTHS = [18, 34, 28, 24, 20, 12, 13, 12, 12, 14, 10, 8, 8, 10, 16, 15, 20, 46];

const round = (value, places = 0) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  const factor = 10 ** places;
  return Math.round(n * factor) / factor;
};

// A dash on the board is a blank cell in the file: the same fact, said the way a
// spreadsheet can count it.
const weighed = (row) => row.appearances > 0 || row.elo !== 1200;

// Which edition a row belongs to. The ledger tags each nominee with the cohorts it holds
// (a Fellow can sit in a combined season and a women's edition at once), and where that tag
// is absent the row's own cohort label still says it — so the split is never decided by
// what the monitor happened to be scoped to.
export function segmentFor(row) {
  if (row?.segment === 'women' || row?.segment === 'men') return row.segment;
  const labels = [row?.cohort_label, ...(Array.isArray(row?.cohort_names) ? row.cohort_names : [])].filter(
    Boolean
  );
  if (labels.some((label) => /women/i.test(label))) return 'women';
  // Read after women, and only as a whole word: "women" carries "men" inside it.
  if (labels.some((label) => /\bmen\b/i.test(label))) return 'men';
  return null;
}

const toCells = (row, reading) => [
  row.position ?? '',
  row.name || '',
  row.title || '',
  row.company || '',
  row.cohort_label || '',
  weighed(row) ? round(row.elo) : '',
  round(row.elo_recorded),
  row.appearances || 0,
  row.borda_cast ? round(row.borda_cast) : '',
  row.borda_projected ? round(row.borda_projected) : '',
  row.holistic ? round(row.holistic, 1) : '',
  row.wins || 0,
  row.losses || 0,
  row.borda_projected > 0 || row.appearances > 0 ? round(row.combined_index, 1) : '',
  row.claimed ? 'Verified claim' : 'Unclaimed',
  reading,
  row.id || '',
  row.id ? `${window.location.origin}/profiles/${row.id}` : '',
];

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'all';

const stamp = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const sheetFor = (name, rows, reading) => ({
  name,
  widths: WIDTHS,
  rows: [HEADER, ...rows.map((row) => toCells(row, reading))],
});

export function buildResultsWorkbook(rows = [], { mode = 'live', scopeLabel = 'Every open cohort' } = {}) {
  const reading = mode === 'internal' ? 'Internal review' : 'Community';
  const women = rows.filter((row) => segmentFor(row) === 'women');
  const men = rows.filter((row) => segmentFor(row) === 'men');

  const blob = buildWorkbook([
    sheetFor('Overall', rows, reading),
    sheetFor('Women', women, reading),
    sheetFor('Men', men, reading),
  ]);

  return {
    blob,
    filename: `top100-standings-${slugify(scopeLabel)}-${
      mode === 'internal' ? 'internal-review' : 'community'
    }-${stamp()}.xlsx`,
    counts: { overall: rows.length, women: women.length, men: men.length },
  };
}