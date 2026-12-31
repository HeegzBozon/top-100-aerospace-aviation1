import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { MAGAZINE_PALETTE as P, PORTRAIT_FOCUS } from '@/components/magazine/magazineConfig';
import { COHORT_COPY, COHORT_KEYS } from '@/components/issue44/issueConfig';
import useIssueStandings from '@/components/issue44/useIssueStandings';

const SHOWN = 8;

const initials = (name) =>
  String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

// The measurement, on the page.
//
// One spread of the issue holds one edition: the head of the field, set as plates with the
// position the field gave each Fellow, then the way into the whole register. The edition is
// switched on the page itself — three keys at the head, pressed rather than typed, so the
// spread works under a thumb as well as a pointer.
//
// The full register is not printed here. A book cannot hold five hundred portraits, and a
// reader looking for one name wants a field to search, not a hundred pages to turn. The
// spread therefore does what a magazine does: it opens the story, and hands the reader the
// index.
export default function ResultsSpread({ page }) {
  const fixed = page?.results_cohort || 'overall';
  const [cohort, setCohort] = useState(fixed);
  const { editions, loading, error } = useIssueStandings();
  const rows = (editions?.[cohort] || []).slice(0, SHOWN);
  const copy = COHORT_COPY[cohort] || COHORT_COPY.overall;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden" style={{ background: P.cream }}>
      <div className="page-scroll flex-1 overflow-y-auto">
        <div className="px-5 pb-4 pt-5">
          <p className="text-[8px] font-bold uppercase tracking-[0.34em]" style={{ color: P.gold }}>
            The Measurement
          </p>
          <h2 className="mt-1.5 font-serif text-[26px] leading-none" style={{ color: P.navy }}>
            {copy.label}
          </h2>
          <p className="mt-1.5 text-[9.5px] leading-snug" style={{ color: 'rgba(30,58,90,0.55)' }}>
            {copy.kicker}
          </p>

          {/* The three editions stand on every spread, so a reader can move between the
              registers without turning back to the contents. The edition this page opens
              on is struck; the other two are a press away. */}
          <div className="mt-3.5 flex items-center gap-2">
            <span className="text-[7px] font-bold uppercase tracking-[0.26em]" style={{ color: P.copper }}>
              Editions
            </span>
            <span className="h-px flex-1" style={{ background: 'rgba(30,58,90,0.14)' }} />
          </div>

          <div className="mt-1.5 flex gap-1">
            {COHORT_KEYS.map((key) => {
              const active = cohort === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCohort(key)}
                  aria-pressed={active}
                  className="flex-1 rounded-[2px] border py-1.5 text-[8.5px] font-bold uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    borderColor: active ? P.navy : 'rgba(30,58,90,0.22)',
                    background: active ? P.navy : 'transparent',
                    color: active ? P.cream : P.navy,
                    outlineColor: P.copper,
                  }}
                >
                  {COHORT_COPY[key].label}
                </button>
              );
            })}
          </div>

          <div className="my-3 h-px w-10" style={{ background: P.copper }} />

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-4 w-4 animate-spin" style={{ color: P.copper }} />
            </div>
          ) : error ? (
            <p className="py-8 text-[10px] leading-relaxed" style={{ color: 'rgba(30,58,90,0.6)' }}>
              The register did not answer. Open the issue&rsquo;s board to read it again.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-3.5">
              {rows.map((row) => (
                <Link
                  key={row.id}
                  to={`/profiles/${row.id}`}
                  className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ outlineColor: P.copper }}
                >
                  <div className="relative overflow-hidden rounded-[2px]" style={{ aspectRatio: '4 / 5', background: 'rgba(30,58,90,0.06)' }}>
                    {row.avatar_url ? (
                      <img
                        src={row.avatar_url}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                        style={PORTRAIT_FOCUS}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <span className="font-serif text-[19px] leading-none" style={{ color: 'rgba(30,58,90,0.3)' }}>
                          {initials(row.name)}
                        </span>
                      </div>
                    )}
                    <span
                      className="absolute left-0 top-0 flex min-w-[1.6rem] items-center justify-center px-1 py-0.5 font-serif text-[11px] leading-none tabular-nums"
                      style={{ background: 'rgba(7,15,31,0.82)', color: P.gold }}
                    >
                      {row.position}
                    </span>
                  </div>
                  <p className="mt-1 font-serif text-[10.5px] leading-tight" style={{ color: P.navy }}>
                    {row.name}
                  </p>
                  {row.title && (
                    <p className="mt-0.5 line-clamp-1 text-[7.5px] uppercase tracking-[0.1em]" style={{ color: P.copper }}>
                      {row.title}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex-none px-5 pb-3 pt-2" style={{ borderTop: `1px solid ${P.gold}2E` }}>
        <Link
          to={`/issue-44?edition=${cohort}`}
          className="flex items-center justify-between rounded-[2px] px-3 py-2 text-[8px] font-bold uppercase tracking-[0.16em] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ background: P.copper, color: P.cream, outlineColor: P.navy }}
        >
          Read the whole register
          <span aria-hidden="true">→</span>
        </Link>
        <p className="mt-1.5 text-center text-[7px] uppercase tracking-[0.16em]" style={{ color: 'rgba(30,58,90,0.4)' }}>
          Search, sort and keep your own shelf
        </p>
      </div>
    </div>
  );
}