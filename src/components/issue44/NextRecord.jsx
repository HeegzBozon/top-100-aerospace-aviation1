import { Link } from 'react-router-dom';
import { Loader2, ArrowUpRight } from 'lucide-react';
import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';
import { COHORT_COPY } from '@/components/issue44/issueConfig';
import MagazineLink from '@/components/magazine/MagazineLink';
import { PAGE_SCROLL_ATTR } from '@/components/magazine/pageTeleprompter';
import useIssueStandings from '@/components/issue44/useIssueStandings';

// The words page beside the two faces: what second and third are, in this edition.
//
// Where an edition's first already stands on a spread of their own, the pair opens with
// the two who follow and names the first once, so no one is printed twice and the reader
// is never left wondering where the top of the register went.
const EDITION = {
  overall: 'overall',
  women: 'among women',
  men: 'among men',
};

// The editions whose first place already holds a spread of their own.
const FIRST_HAS_SPREAD = { overall: true, women: false, men: true };

export default function NextRecord({ page, pageNumber, totalPages, scrollRef }) {
  const cohort = page?.results_cohort || 'overall';
  const copy = COHORT_COPY?.[cohort] || {};
  const { editions, loading, error } = useIssueStandings();
  const rows = (editions?.[cohort] || []).slice(1, 3);
  const first = (editions?.[cohort] || [])[0] || null;
  const namedFirst = !FIRST_HAS_SPREAD[cohort] && first;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden" style={{ background: P.cream }}>
      <div className="page-scroll flex-1 overflow-y-auto" {...{ [PAGE_SCROLL_ATTR]: '' }} ref={scrollRef}>
        <div className="px-6 pb-6 pt-7 sm:px-8">
          <p className="text-[9px] font-bold uppercase tracking-[0.4em]" style={{ color: P.gold }}>
            The Measurement
          </p>
          <h2 className="mt-2 font-serif text-2xl leading-tight" style={{ color: P.navy }}>
            Second and third, {EDITION[cohort] || 'overall'}
          </h2>
          {copy.kicker && (
            <p className="mt-1.5 text-[9.5px] leading-snug" style={{ color: 'rgba(30,58,90,0.55)' }}>
              {copy.kicker}
            </p>
          )}
          <div className="my-4 h-px w-10" style={{ background: P.copper }} />

          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-4 w-4 animate-spin" style={{ color: P.copper }} />
            </div>
          )}

          {!loading && rows.length === 0 && (
            <p className="py-8 text-[11px] leading-relaxed" style={{ color: 'rgba(30,58,90,0.6)' }}>
              {error
                ? 'The register did not answer. Open the issue’s board to read it again.'
                : 'This edition has no second place yet. The register is read live and will appear here once it does.'}
            </p>
          )}

          {!loading && rows.length > 0 && (
            <>
              <ul className="space-y-3">
                {rows.map((row) => (
                  <li key={row.id} className="flex items-start gap-3">
                    <span className="w-6 flex-none pt-0.5 font-mono text-[11px] leading-none" style={{ color: P.gold }}>
                      {String(row.position).padStart(2, '0')}
                    </span>
                    <Link
                      to={`/profiles/${row.id}`}
                      className="group min-w-0 flex-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{ outlineColor: P.copper }}
                    >
                      <span
                        className="block font-serif text-[15px] leading-tight group-hover:underline decoration-1 underline-offset-4"
                        style={{ color: P.navy, textDecorationColor: `${P.copper}88` }}
                      >
                        {row.name}
                      </span>
                      {(row.title || row.country) && (
                        <span className="mt-0.5 block text-[9px] uppercase leading-snug tracking-[0.14em]" style={{ color: P.copper }}>
                          {[row.title, row.country].filter(Boolean).join(' \u00b7 ')}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="my-4 h-px w-10" style={{ background: `${P.copper}66` }} />

              {namedFirst && (
                <p className="mb-3 text-[10.5px] leading-relaxed" style={{ color: 'rgba(30,58,90,0.62)' }}>
                  {first.name} stands first {EDITION[cohort]}, and is printed with the overall
                  register.
                </p>
              )}

              <p className="text-[13px] leading-relaxed" style={{ color: 'rgba(30,58,90,0.8)' }}>
                A register is read at its head, and its head is more than one name. Second and
                third are not a lesser printing of the first: they are the measure of how close
                the field runs, and what the top of it actually looks like when it is taken as a
                whole.
              </p>
              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'rgba(30,58,90,0.72)' }}>
                Every standing here is read live from the record rather than frozen into the
                page, so the order printed beside these two can never disagree with the register
                behind them.
              </p>

              <div className="mt-5">
                <MagazineLink
                  href={`/Top100AerospaceAviation2026/field?edition=${cohort}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ background: P.copper, color: P.cream, outlineColor: P.navy }}
                >
                  Read the whole register
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </MagazineLink>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex-shrink-0 px-6 py-1 text-center" style={{ borderTop: `1px solid ${P.gold}20` }}>
        <span className="text-[10px] font-mono" style={{ color: 'rgba(30,58,90,0.3)' }}>
          {String(pageNumber).padStart(2, '0')}
          <span style={{ opacity: 0.5 }}> / {String(totalPages).padStart(2, '0')}</span>
        </span>
      </div>
    </div>
  );
}