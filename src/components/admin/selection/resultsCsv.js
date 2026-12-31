// The monitor's results, written out as a file the desk can keep.
//
// A CSV, because the ledger is read in spreadsheets: one row per nominee in the reading
// that is on the glass, with the cohort and the reading named in every row so a file that
// outlives the session still says what it is. Nothing here is a figure the board does not
// already print — each measure is exported at the precision its column shows, a blank cell
// means nothing is on record for that measure (the board's dash, never a zero), and the
// weights behind the combined hint stay where they are.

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
  'Claimed',
  'Reading',
  'Record id',
  'Profile',
];

const cell = (value) => {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const round = (value, places = 0) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  const factor = 10 ** places;
  return Math.round(n * factor) / factor;
};

// A dash on the board is a blank cell in the file: the same fact, said the way a
// spreadsheet can count it.
const weighed = (row) => row.appearances > 0 || row.elo !== 1200;

const readingLabel = (mode) => (mode === 'internal' ? 'Internal review' : 'Community');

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

export function buildResultsCsv(rows = [], { mode = 'live', scopeLabel = 'Every open cohort' } = {}) {
  const reading = readingLabel(mode);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const lines = rows.map((row) =>
    [
      row.position ?? '',
      row.name,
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
      row.id,
      row.id ? `${origin}/profiles/${row.id}` : '',
    ]
      .map(cell)
      .join(',')
  );

  return {
    filename: `top100-standings-${slugify(scopeLabel)}-${mode === 'internal' ? 'internal-review' : 'community'}-${stamp()}.csv`,
    text: [HEADER.map(cell).join(','), ...lines].join('\r\n'),
  };
}

// Hand the file to the browser. The object URL is revoked once the download has been
// taken up, so a long session never leaks one per press.
export function downloadCsvFile(filename, text) {
  const blob = new Blob(['\ufeff', text], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}