// Issue 44: the reading of the 2026 volume.
//
// The three editions the volume publishes, and the ways a reader is invited into them.
// Every path below is a reading of the same field — a filter and an order over records the
// platform already holds. None of them reads payment, availability or patronage, and none
// of them moves a Fellow's position: a path changes what is in front of the reader, never
// what the measurement said.

export const COHORT_KEYS = ['overall', 'women', 'men'];

export const COHORT_COPY = {
  overall: {
    label: 'Overall',
    kicker: 'The whole field',
    note: 'Every Fellow measured this cycle, held as one field.',
  },
  women: {
    label: 'Women',
    kicker: "The women's edition",
    note: 'The women named to the 2026 volume, measured together.',
  },
  men: {
    label: 'Men',
    kicker: "The men's edition",
    note: 'The men named to the 2026 volume, measured together.',
  },
};

// A path is a way of reading, not a ranking. Each is applied to the edition already in
// hand, so switching editions never changes what a path means.
export const PATHS = [
  {
    key: 'measured',
    label: 'The measured order',
    note: 'As the field stands.',
    apply: (rows) => rows,
  },
  {
    key: 'unclaimed',
    label: 'Waiting to be claimed',
    note: 'Records no one has confirmed yet.',
    apply: (rows) => rows.filter((row) => !row.claimed),
  },
  {
    key: 'claimed',
    label: 'Confirmed records',
    note: 'Fellows who have claimed their entry.',
    apply: (rows) => rows.filter((row) => row.claimed),
  },
  {
    key: 'az',
    label: 'A to Z',
    note: 'Alphabetical, for finding a name you already have.',
    apply: (rows) => [...rows].sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''))),
  },
];

export const pathByKey = (key) => PATHS.find((path) => path.key === key) || PATHS[0];

// The house line on what a reader is looking at. Weights are never printed: a band is
// visible, a formula is not.
export const METHOD_NOTE = [
  'A Fellow is named by the field, then measured against the field. Every person on these pages was put forward by someone else, and every one of them stood in the same comparison as everyone beside them.',
  'What is measured is standing among peers: who the field holds in regard, tested against itself until the order settles. What is never measured is what a Fellow pays, what a Fellow sells, whether a Fellow is available for work, or who has supported this publication. None of it is read by the measurement, the directory or the order you are reading now.',
  'The order is a reading taken on a single day. It is not a verdict, and it is not permanent. A record that is thin today can be full by the next volume, and a Fellow who is unclaimed today can claim their entry this afternoon.',
];