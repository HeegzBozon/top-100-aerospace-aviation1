import { Loader2, ArrowUpRight } from 'lucide-react';
import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';
import { COHORT_COPY } from '@/components/issue44/issueConfig';
import MagazineLink from '@/components/magazine/MagazineLink';
import { PAGE_SCROLL_ATTR } from '@/components/magazine/pageTeleprompter';
import useIssueStandings from '@/components/issue44/useIssueStandings';

// The words page beside the face: what first place is, in this edition.
//
// Nothing here is a biography. The book has not interviewed the person who stands first,
// and it will not put a sentence in their mouth: what is printed is the standing, the field
// it was read from, and the way to the record that holds the rest.
const EDITION = {
  overall: { standing: 'overall', read: 'the whole field as one order, every Fellow measured this cycle' },
  women: { standing: 'among women', read: 'the women measured this cycle, in their own order' },
  men: { standing: 'among men', read: 'the men measured this cycle, in their own order' },
};

export default function FirstPlaceRecord({ page, pageNumber, totalPages, scrollRef }) {
  const cohort = page?.results_cohort || 'overall';
  const copy = COHORT_COPY?.[cohort] || {};
  const edition = EDITION[cohort] || EDITION.overall;
  const { editions, meta, loading, error } = useIssueStandings();
  const first = (editions?.[cohort] || [])[0] || null;
  const field = meta?.field || 0;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden" style={{ background: P.cream }}>
      <div className="page-scroll flex-1 overflow-y-auto" {...{ [PAGE_SCROLL_ATTR]: '' }} ref={scrollRef}>
        <div className="px-6 pb-6 pt-7 sm:px-8">
          <p className="text-[9px] font-bold uppercase tracking-[0.4em]" style={{ color: P.gold }}>
            The Measurement
          </p>
          <h2 className="mt-2 font-serif text-2xl leading-tight" style={{ color: P.navy }}>
            {copy.label || 'The register'}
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

          {!loading && !first && (
            <p className="py-8 text-[11px] leading-relaxed" style={{ color: 'rgba(30,58,90,0.6)' }}>
              {error
                ? 'The register did not answer. Open the issue’s board to read it again.'
                : 'This edition has no standing yet. The register is read live and will appear here once it does.'}
            </p>
          )}

          {first && (
            <>
              <p className="font-serif text-[1.6rem] leading-none" style={{ color: P.navy }}>
                {first.name}
              </p>
              <p className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.24em]" style={{ color: P.copper }}>
                Position 01 of 100 &middot; {edition.standing}
              </p>
              <p className="mt-2.5 text-[10px] leading-relaxed" style={{ color: 'rgba(30,58,90,0.5)' }}>
                {[first.title, first.country].filter(Boolean).join(' \u00b7 ')}
                {field ? ` \u00b7 from a field of ${field} measured this cycle` : ''}
              </p>

              <p className="mt-5 text-[13px] leading-relaxed" style={{ color: 'rgba(30,58,90,0.8)' }}>
                One hundred places are printed in this register, and the first of them is not a
                different kind of record from the hundredth. The same nomination, the same
                evaluation, the same reading of the same field. It is simply where the field came
                to rest.
              </p>
              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'rgba(30,58,90,0.72)' }}>
                Read {edition.read}. The register is measured rather than fixed, so it is read
                live wherever it is printed: the page beside this one and the register behind it
                can never disagree about who stands first.
              </p>

              <div className="mt-5 flex flex-col gap-2">
                <MagazineLink
                  href={`/profiles/${first.id}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ background: P.copper, color: P.cream, outlineColor: P.navy }}
                >
                  Open the record
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </MagazineLink>
                <MagazineLink
                  href={`/Top100AerospaceAviation2026/field?edition=${cohort}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ border: `1px solid ${P.navy}`, color: P.navy, outlineColor: P.copper }}
                >
                  Read the whole register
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