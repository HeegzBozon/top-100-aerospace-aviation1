import { useEffect, useRef, useState } from 'react';
import { Check, Download } from 'lucide-react';
import { buildResultsWorkbook } from './resultsWorkbook';
import { downloadWorkbook } from '@/lib/xlsx';

// The results key on the standings board.
//
// It writes exactly the field the board is showing — the reading on the glass, the cohort
// in scope, and the search if one is standing — as one spreadsheet with the whole field on
// its first sheet and the women's and men's editions beside it. The count on the key is the
// count in the workbook's first sheet, and it says so once the file has been handed over
// rather than leaving the operator wondering whether the press landed.

export default function ResultsDownload({ rows = [], mode = 'live', scopeLabel = 'Every open cohort' }) {
  const [saved, setSaved] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleDownload = () => {
    const { blob, filename, counts } = buildResultsWorkbook(rows, { mode, scopeLabel });
    downloadWorkbook(blob, filename);
    setSaved(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(false), 2400);
    return counts;
  };

  const empty = rows.length === 0;
  const label = saved ? 'Saved' : `Download ${rows.length}`;

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={empty}
      title={
        empty
          ? 'Nothing to download in this reading'
          : `${label} results as a spreadsheet — Overall, Women and Men`
      }
      aria-label={
        empty
          ? 'Nothing to download in this reading'
          : `${label} results as a spreadsheet with Overall, Women and Men sheets`
      }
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