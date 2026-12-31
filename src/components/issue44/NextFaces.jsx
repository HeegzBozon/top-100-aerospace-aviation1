import { Loader2 } from 'lucide-react';
import { MAGAZINE_PALETTE as P, PORTRAIT_FOCUS } from '@/components/magazine/magazineConfig';
import { COHORT_COPY } from '@/components/issue44/issueConfig';
import HonoreeLink from '@/components/magazine/HonoreeLink';
import useIssueStandings from '@/components/issue44/useIssueStandings';

// The two who follow the first, on the page together.
//
// A spread is shared rather than doubled: the second and the third of an edition stand one
// above the other on the same plate, each with the standing the field gave them, so the
// book can open the head of a register without giving a second person a first person's
// page. Read live, like every other measurement in the issue.
export default function NextFaces({ page, pageNumber, totalPages }) {
  const cohort = page?.results_cohort || 'overall';
  const copy = COHORT_COPY?.[cohort] || {};
  const { editions, loading } = useIssueStandings();
  const rows = (editions?.[cohort] || []).slice(1, 3);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden" style={{ background: P.navyVoid }}>
      {loading && (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-4 w-4 animate-spin" style={{ color: P.gold }} />
        </div>
      )}

      {!loading && rows.length === 0 && (
        <div className="flex flex-1 items-center justify-center px-8 text-center">
          <p className="text-[11px] leading-relaxed" style={{ color: 'rgba(250,248,245,0.66)' }}>
            This edition has no second place yet. The register is read live and will appear here
            once it does.
          </p>
        </div>
      )}

      {!loading &&
        rows.map((row, i) => (
          <div
            key={row.id}
            className="relative min-h-0 flex-1 overflow-hidden"
            style={i > 0 ? { borderTop: `1px solid ${P.gold}59` } : undefined}
          >
            {row.avatar_url ? (
              <img
                src={row.avatar_url}
                alt={row.name || ''}
                className="absolute inset-0 h-full w-full object-cover"
                style={PORTRAIT_FOCUS}
              />
            ) : (
              <div
                className="absolute inset-0"
                style={{ background: `radial-gradient(120% 96% at 50% 10%, ${P.navy} 0%, ${P.navyVoid} 100%)` }}
              />
            )}

            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(7,15,31,0.24) 0%, rgba(7,15,31,0.06) 34%, rgba(7,15,31,0.93) 100%)',
              }}
            />

            <div className="absolute inset-x-0 bottom-0 px-5 pb-4 pt-10">
              {i === 0 && (
                <p className="mb-1.5 text-[8px] font-bold uppercase tracking-[0.4em]" style={{ color: P.gold }}>
                  {copy.label || 'The Measurement'}
                </p>
              )}
              <p className="font-mono text-[10px] leading-none tracking-[0.2em]" style={{ color: P.gold }}>
                {String(row.position).padStart(2, '0')}
              </p>
              <HonoreeLink nomineeId={row.id} name={row.name} className="group mt-1 block w-fit">
                <h3
                  className="font-serif text-[1.35rem] leading-tight group-hover:underline decoration-1 underline-offset-4"
                  style={{ color: P.cream, textDecorationColor: `${P.gold}88` }}
                >
                  {row.name}
                </h3>
              </HonoreeLink>
              {(row.title || row.country) && (
                <p className="mt-1 pr-10 text-[9px] uppercase leading-snug tracking-[0.16em]" style={{ color: 'rgba(250,248,245,0.7)' }}>
                  {[row.title, row.country].filter(Boolean).join(' \u00b7 ')}
                </p>
              )}
            </div>
          </div>
        ))}

      <span className="pointer-events-none absolute bottom-3 right-4 font-mono text-[9px]" style={{ color: 'rgba(250,248,245,0.42)' }}>
        {String(pageNumber).padStart(2, '0')}
        <span style={{ opacity: 0.5 }}> / {String(totalPages).padStart(2, '0')}</span>
      </span>
    </div>
  );
}