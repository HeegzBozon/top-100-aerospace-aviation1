import { useEffect, useRef, useState } from 'react';
import { Check, Download } from 'lucide-react';
import { buildResultsCsv, downloadCsvFile } from './resultsCsv';

// The results key on the standings board.
//
// It writes exactly the field the board is showing — the reading on the glass, the cohort
// in scope, and the search if one is standing — so the count on the key is the count in the
// file. It is one press on both machines, and it says so when the file has been handed over
// rather than leaving the operator wondering whether the press landed.

export default function ResultsDownload({ rows = [], mode = 'live', scopeLabel = 'Every open cohort' }) {
  const [saved, setSaved] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleDownload = () => {
    const { filename, text } = buildResultsCsv(rows, { mode, scopeLabel });
    downloadCsvFile(filename, text);
    setSaved(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(false), 2400);
  };

  const empty = rows.length === 0;
  const label = saved ? 'Saved' : `Download ${rows.length}`;

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={empty}
      title={empty ? 'Nothing to download in this reading' : `${label} results as a CSV`}
      aria-label={empty ? 'Nothing to download in this reading' : `${label} results as a CSV`}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-editorial-navy/15 bg-white px-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-editorial-navy/60 transition hover:border-editorial-copper/50 hover:text-editorial-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-editorial-copper/60 disabled:opacity-40 disabled:hover:border-editorial-navy/15 disabled:hover:text-editorial-navy/60"
    >
      {saved ? (
        <Check className="h-3.5 w-3.5 text-editorial-copper" aria-hidden="true" />
      ) : (
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}