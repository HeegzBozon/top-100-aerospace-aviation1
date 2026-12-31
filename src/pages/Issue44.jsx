import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useIssueStandings from '@/components/issue44/useIssueStandings';
import useIssueFavorites from '@/components/issue44/useIssueFavorites';
import IssueResultsBoard from '@/components/issue44/IssueResultsBoard';
import { COHORT_KEYS, METHOD_NOTE } from '@/components/issue44/issueConfig';

// Issue 44: the reading of the 2026 volume.
//
// The publication in its second dress. The magazine is the book — bound, turned, read as a
// film. This is the same volume laid open as a field: the three editions across the head,
// and every Fellow in it a door, a search and a shelf. Nothing here measures anyone; it
// reads a measurement already taken, and it reads it in the order the field set.

const ISSUE_NUMBER = 44;

// The issue is addressed by its number rather than by an id, so the link a reader is handed
// never carries a database key. A draft resolves to nothing, which is the honest answer:
// the book is not out yet.
function useIssueLink() {
  const [issue, setIssue] = useState(null);

  useEffect(() => {
    let alive = true;
    base44.entities.MagazineIssue
      .filter({ issue_number: ISSUE_NUMBER }, { sort: '-created_date', limit: 5 })
      .then((res) => {
        const rows = Array.isArray(res) ? res : res?.items || [];
        const published = rows.find((row) => row.status === 'published') || rows[0] || null;
        if (alive) setIssue(published);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  return issue;
}

const initialEdition = () => {
  try {
    const asked = new URLSearchParams(window.location.search).get('edition');
    return COHORT_KEYS.includes(asked) ? asked : 'overall';
  } catch {
    return 'overall';
  }
};

function Figure({ value, label }) {
  return (
    <div className="min-w-0">
      <p className="font-heading text-[clamp(1.6rem,3.4vw,2.4rem)] leading-none tabular-nums text-editorial-gold">{value}</p>
      <p className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.22em] text-editorial-cream/55">{label}</p>
    </div>
  );
}

export default function Issue44() {
  const { editions, meta, loading, error, reload } = useIssueStandings();
  const favorites = useIssueFavorites();
  const issue = useIssueLink();
  const [cohort] = useState(initialEdition);

  useEffect(() => {
    const previous = document.title;
    document.title = 'Season IV · Volume VIII · Issue #44 · TOP 100 Aerospace & Aviation';
    return () => { document.title = previous; };
  }, []);

  const favouritesSet = useMemo(() => new Set(favorites.ids), [favorites.ids]);

  return (
    <div className="min-h-screen bg-editorial-cream">
      {/* ── The masthead ─────────────────────────────────────────────────────── */}
      <header className="relative overflow-hidden bg-editorial-navy">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(120% 90% at 50% -10%, rgba(201,168,124,0.16) 0%, rgba(30,58,90,0) 58%), radial-gradient(rgba(250,248,245,0.05) 1px, rgba(250,248,245,0) 1.4px)',
            backgroundSize: 'auto, 22px 22px',
          }}
        />
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-12 pt-5 sm:px-6 sm:pb-16 sm:pt-7 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/newsstand"
              className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-editorial-cream/70 transition-colors hover:text-editorial-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-gold"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              The Newsstand
            </Link>
            <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-editorial-gold">
              Issue 44 · 2026
            </p>
          </div>

          <div className="mt-10 sm:mt-14">
            {issue?.cover_kicker && (
              <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.34em] text-editorial-gold/70">
                {issue.cover_kicker}
              </p>
            )}
            <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-editorial-gold">
              The Measurement
            </p>
            <h1 className="mt-4 max-w-[16ch] font-heading text-[clamp(2.5rem,7.2vw,4.6rem)] leading-[0.95] tracking-[-0.01em] text-editorial-cream">
              The 2026 Volume
            </h1>
            <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-editorial-cream/72 sm:text-[15px]">
              The hundred Fellows who stand highest in this cycle, held in the order the field
              set. Three editions, one register. Read it straight through, search for a name you
              already know, or find your way in by country, by field, or by the Fellows you have
              kept.
            </p>
          </div>

          <div className="mt-9 flex flex-wrap items-end gap-x-10 gap-y-6 border-t border-editorial-gold/25 pt-6">
            <Figure value={loading ? '—' : meta?.overall ?? 0} label="Fellows per edition" />
            <Figure value={3} label="Editions" />
            <Figure value={loading ? '—' : meta?.countries ?? 0} label="Countries in the hundred" />
            <div className="ml-auto flex flex-wrap items-center gap-3">
              {issue && (
                <Link
                  to="/Top100AerospaceAviation2026"
                  className="inline-flex items-center gap-2 rounded-[2px] bg-editorial-copper px-5 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-editorial-cream transition-colors hover:bg-editorial-gold hover:text-editorial-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-gold"
                >
                  Read the issue
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
              <a
                href="#register-heading"
                className="inline-flex items-center gap-2 rounded-[2px] border border-editorial-cream/30 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-editorial-cream transition-colors hover:border-editorial-gold hover:text-editorial-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-gold"
              >
                The register
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* ── The register ─────────────────────────────────────────────────────── */}
      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <IssueResultsBoard
          editions={editions}
          meta={meta}
          loading={loading}
          error={error}
          onRetry={reload}
          favorites={{ ids: favorites.ids, has: (id) => favouritesSet.has(id), toggle: favorites.toggle }}
          initialCohort={cohort}
        />

        {/* ── How the order was taken ────────────────────────────────────────── */}
        <section className="mt-20 border-t-2 border-editorial-copper pt-8" aria-labelledby="method-heading">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-14">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-editorial-label">Methodology</p>
              <h2 id="method-heading" className="mt-3 font-heading text-[clamp(1.6rem,3vw,2.2rem)] leading-tight text-editorial-navy">
                How this order was taken
              </h2>
              <p className="mt-3 text-[11.5px] leading-relaxed text-editorial-navy/60">
                What is shown is the position the field gave each Fellow. What is never shown is
                how the field was weighted.
              </p>
            </div>
            <div className="space-y-4">
              {METHOD_NOTE.map((paragraph, index) => (
                <p key={index} className="text-[13px] leading-[1.75] text-editorial-navy/78">
                  {paragraph}
                </p>
              ))}
              <p className="text-[13px] leading-[1.75] text-editorial-navy/78">
                Each edition publishes its top hundred, numbered within itself. The order is one
                reading of one field: the women and the men are that order cut by edition, never a
                second scoring.
              </p>
            </div>
          </div>
        </section>

        {/* ── The shelf, and the way on ─────────────────────────────────────── */}
        <section className="mt-14 grid gap-6 border-t border-editorial-navy/15 pt-8 sm:grid-cols-2" aria-label="Keep reading">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-editorial-label">Your shelf</p>
            <h2 className="mt-2 font-heading text-[22px] leading-tight text-editorial-navy">
              {favorites.ids.length
                ? `${favorites.ids.length} Fellow${favorites.ids.length === 1 ? '' : 's'} kept`
                : 'Keep the ones you want to come back to'}
            </h2>
            <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-editorial-navy/65">
              {favorites.signedIn
                ? 'The mark on a plate keeps that Fellow on your shelf. It travels with your account, so the next time you open the issue they are waiting.'
                : 'The mark on a plate keeps that Fellow on your shelf. It is held with your account, so signing in is what makes it last.'}
            </p>
          </div>
          <div className="sm:border-l sm:border-editorial-navy/12 sm:pl-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-editorial-label">The issue</p>
            <h2 className="mt-2 font-heading text-[22px] leading-tight text-editorial-navy">
              Read it as it prints
            </h2>
            <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-editorial-navy/65">
              The volume is also bound as a magazine, with the letter, the measurement and the
              features set in their pages.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {issue ? (
                <Link
                  to="/Top100AerospaceAviation2026"
                  className="rounded-[2px] bg-editorial-navy px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-editorial-cream transition-colors hover:bg-editorial-copper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-copper"
                >
                  Open the magazine
                </Link>
              ) : (
                <span className="text-[11px] text-editorial-navy/50">The bound issue is not out yet.</span>
              )}
              <Link
                to="/newsstand"
                className="rounded-[2px] border border-editorial-navy/25 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-editorial-navy transition-colors hover:border-editorial-copper hover:text-editorial-label focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-copper"
              >
                The Newsstand
              </Link>
            </div>
          </div>
        </section>

        <p className="mt-12 text-[10px] leading-relaxed text-editorial-navy/45">
          The register carries the record only. Nothing in it is ordered, featured or priced by
          payment, and no Fellow&rsquo;s position is moved by what they sell, whether they are
          available for work, or who has supported this publication.
        </p>
      </main>
    </div>
  );
}