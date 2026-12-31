import { Loader2 } from 'lucide-react';
import { MAGAZINE_PALETTE as P, PORTRAIT_FOCUS } from '@/components/magazine/magazineConfig';
import { COHORT_COPY } from '@/components/issue44/issueConfig';
import HonoreeLink from '@/components/magazine/HonoreeLink';
import useIssueStandings from '@/components/issue44/useIssueStandings';

// The first of an edition, at the size of the page.
//
// The register is measured, so the name at its top is read live rather than frozen into
// blocks: the book can never print a first place the platform has since changed. The page
// holds the face, the standing and the way through to the record; the page facing it
// carries the read.
export default function FirstPlaceFace({ page, pageNumber, totalPages }) {
  const cohort = page?.results_cohort || 'overall';
  const copy = COHORT_COPY?.[cohort] || {};
  const { editions, loading, error } = useIssueStandings();
  const first = (editions?.[cohort] || [])[0] || null;

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: P.navyVoid }}>
      {first?.avatar_url ? (
        <img
          src={first.avatar_url}
          alt={first.name || ''}
          className="absolute inset-0 h-full w-full object-cover"
          style={PORTRAIT_FOCUS}
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: `radial-gradient(120% 96% at 50% 12%, ${P.navy} 0%, ${P.navyVoid} 100%)` }}
        />
      )}

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(7,15,31,0.20) 0%, rgba(7,15,31,0.04) 30%, rgba(7,15,31,0.92) 100%)',
        }}
      />

      {/* The paper's own rule, held inside the trim rather than run to the edge. */}
      <span className="pointer-events-none absolute" style={{ inset: 9, border: `1px solid ${P.gold}3D` }} />

      <div className="absolute inset-x-0 bottom-0 px-6 pb-6 pt-10">
        <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.42em]" style={{ color: P.gold }}>
          {copy.label || 'The Measurement'}
        </p>

        {loading && (
          <div className="flex items-center gap-2 py-3">
            <Loader2 className="h-4 w-4 animate-spin" style={{ color: P.gold }} />
            <span className="text-[9px] uppercase tracking-[0.22em]" style={{ color: 'rgba(250,248,245,0.6)' }}>
              Reading the register
            </span>
          </div>
        )}

        {!loading && !first && (
          <p className="max-w-[32ch] py-2 text-[11px] leading-relaxed" style={{ color: 'rgba(250,248,245,0.72)' }}>
            {error
              ? 'The register did not answer. It is read again on the next page.'
              : 'This edition has no standing yet. The register is read again on the next page.'}
          </p>
        )}

        {first && (
          <>
            <HonoreeLink nomineeId={first.id} name={first.name} className="group block w-fit">
              <h2
                className="font-serif text-[2rem] leading-[0.95] group-hover:underline decoration-1 underline-offset-4"
                style={{ color: P.cream, textDecorationColor: `${P.gold}88` }}
              >
                {first.name}
              </h2>
            </HonoreeLink>
            {(first.title || first.country) && (
              <p className="mt-2 text-[10px] uppercase tracking-[0.2em]" style={{ color: 'rgba(250,248,245,0.72)' }}>
                {[first.title, first.country].filter(Boolean).join(' \u00b7 ')}
              </p>
            )}
            <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.3em]" style={{ color: P.gold }}>
              Position 01 of 100
            </p>
          </>
        )}
      </div>

      <span className="absolute bottom-3 right-4 font-mono text-[9px]" style={{ color: 'rgba(250,248,245,0.42)' }}>
        {String(pageNumber).padStart(2, '0')}
        <span style={{ opacity: 0.5 }}> / {String(totalPages).padStart(2, '0')}</span>
      </span>
    </div>
  );
}