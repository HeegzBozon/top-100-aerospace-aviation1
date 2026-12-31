import { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import FellowPlate from '@/components/issue44/FellowPlate';
import FellowRow from '@/components/issue44/FellowRow';
import { COHORT_COPY, COHORT_KEYS, PATHS, pathByKey } from '@/components/issue44/issueConfig';

const PLATES = 12;
const PAGE = 24;

const chip = (active) =>
  `rounded-full border px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-copper ${
    active
      ? 'border-editorial-navy bg-editorial-navy text-editorial-cream'
      : 'border-editorial-navy/20 bg-transparent text-editorial-navy hover:border-editorial-copper hover:text-editorial-label'
  }`;

const fieldClass =
  'w-full appearance-none rounded-[2px] border border-editorial-navy/20 bg-editorial-cream px-3 py-2 text-[12px] text-editorial-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-copper';

function Skeletons() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="rounded-[2px] bg-editorial-navy/[0.07]" style={{ aspectRatio: '4 / 5' }} />
          <div className="mt-3 h-3 w-3/4 rounded bg-editorial-navy/[0.08]" />
          <div className="mt-2 h-2 w-1/2 rounded bg-editorial-navy/[0.06]" />
        </div>
      ))}
    </div>
  );
}

// The register, as a reader works it.
//
// Three editions across the head, then the ways in: a name you already have, a country, a
// field, a shelf of your own. Everything below is the same field, read differently, so the
// position beside a name is the position the field gave them and never a position the
// filter invented.
export default function IssueResultsBoard({ editions, meta, loading, error, onRetry, favorites, initialCohort = 'overall' }) {
  const [cohort, setCohort] = useState(initialCohort);
  const [path, setPath] = useState('measured');
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('');
  const [field, setField] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [shown, setShown] = useState(PAGE);

  const edition = editions?.[cohort] || [];

  const countries = useMemo(
    () => [...new Set(edition.map((row) => row.country).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [edition],
  );
  const fields = useMemo(
    () => [...new Set(edition.map((row) => row.industry).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [edition],
  );

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    let out = edition.filter((row) => {
      if (country && row.country !== country) return false;
      if (field && row.industry !== field) return false;
      if (savedOnly && !favorites.has(row.id)) return false;
      if (!needle) return true;
      return [row.name, row.title, row.company, row.country]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(needle));
    });
    out = pathByKey(path).apply(out);
    return out;
  }, [edition, query, country, field, savedOnly, favorites, path]);

  useEffect(() => { setShown(PAGE); }, [cohort, path, query, country, field, savedOnly]);

  const filtering = Boolean(query || country || field || savedOnly || path !== 'measured');
  const clearAll = () => {
    setQuery('');
    setCountry('');
    setField('');
    setSavedOnly(false);
    setPath('measured');
  };

  const lead = rows.slice(0, Math.min(PLATES, shown));
  const rest = rows.slice(lead.length, shown);

  return (
    <section aria-labelledby="register-heading">
      {/* The three editions */}
      <div className="border-y border-editorial-navy/12 py-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-editorial-label">Three editions</p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose an edition">
          {COHORT_KEYS.map((key) => {
            const count = editions?.[key]?.length ?? meta?.[key];
            const active = cohort === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCohort(key)}
                aria-pressed={active}
                className={`flex min-w-[7.5rem] flex-1 items-baseline justify-between gap-3 rounded-[2px] border px-4 py-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-copper sm:flex-none ${
                  active
                    ? 'border-editorial-navy bg-editorial-navy'
                    : 'border-editorial-navy/20 bg-transparent hover:border-editorial-copper'
                }`}
              >
                <span className={`font-heading text-[16px] leading-none ${active ? 'text-editorial-cream' : 'text-editorial-navy'}`}>
                  {COHORT_COPY[key].label}
                </span>
                <span
                  className={`font-mono text-[10px] tabular-nums ${active ? 'text-editorial-gold' : 'text-editorial-navy/45'}`}
                >
                  {count ?? '\u2014'}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-editorial-navy/65">{COHORT_COPY[cohort].note}</p>
      </div>

      {/* The ways in */}
      <div className="pt-6">
        <h3 id="register-heading" className="font-heading text-[22px] leading-tight text-editorial-navy sm:text-[26px]">
          The register
        </h3>

        <div className="mt-4 flex flex-col gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-editorial-navy/40" aria-hidden="true" />
            <label htmlFor="fellow-search" className="sr-only">
              Search this edition by name, role or organisation
            </label>
            <input
              id="fellow-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, role or organisation"
              className="w-full rounded-[2px] border border-editorial-navy/20 bg-editorial-cream py-2.5 pl-9 pr-9 text-[13px] text-editorial-navy placeholder:text-editorial-navy/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-copper"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear the search"
                className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-editorial-navy/50 hover:text-editorial-navy"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Ways of reading the register">
            {PATHS.map((entry) => (
              <button
                key={entry.key}
                type="button"
                onClick={() => setPath(entry.key)}
                aria-pressed={path === entry.key}
                className={chip(path === entry.key)}
              >
                {entry.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSavedOnly((on) => !on)}
              aria-pressed={savedOnly}
              className={chip(savedOnly)}
            >
              My shelf{favorites.ids.length ? ` · ${favorites.ids.length}` : ''}
            </button>
          </div>

          {(countries.length > 1 || fields.length > 1) && (
            <div className="grid gap-3 sm:grid-cols-2">
              {countries.length > 1 && (
                <div>
                  <label htmlFor="fellow-country" className="mb-1 block text-[9.5px] font-bold uppercase tracking-[0.2em] text-editorial-label">
                    Country
                  </label>
                  <select id="fellow-country" value={country} onChange={(event) => setCountry(event.target.value)} className={fieldClass}>
                    <option value="">Every country</option>
                    {countries.map((entry) => (
                      <option key={entry} value={entry}>{entry}</option>
                    ))}
                  </select>
                </div>
              )}
              {fields.length > 1 && (
                <div>
                  <label htmlFor="fellow-field" className="mb-1 block text-[9.5px] font-bold uppercase tracking-[0.2em] text-editorial-label">
                    Field
                  </label>
                  <select id="fellow-field" value={field} onChange={(event) => setField(event.target.value)} className={fieldClass}>
                    <option value="">Every field</option>
                    {fields.map((entry) => (
                      <option key={entry} value={entry}>{entry}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-editorial-navy/10 pt-3">
            <p className="text-[11px] uppercase tracking-[0.16em] text-editorial-navy/55" aria-live="polite">
              {loading ? 'Reading the field' : `${rows.length} ${rows.length === 1 ? 'Fellow' : 'Fellows'}${filtering ? ' in this reading' : ` · ${COHORT_COPY[cohort].label}`}`}
            </p>
            {filtering && (
              <button
                type="button"
                onClick={clearAll}
                className="text-[10px] font-bold uppercase tracking-[0.16em] text-editorial-label underline decoration-1 underline-offset-4 hover:text-editorial-navy"
              >
                Clear the reading
              </button>
            )}
          </div>
        </div>
      </div>

      {/* The field */}
      <div className="mt-8">
        {loading ? (
          <Skeletons />
        ) : error ? (
          <div className="rounded-[2px] border border-editorial-copper/40 bg-editorial-sand/40 px-5 py-10 text-center">
            <p className="font-heading text-[19px] text-editorial-navy">The register could not be read.</p>
            <p className="mx-auto mt-2 max-w-sm text-[12px] leading-relaxed text-editorial-navy/65">
              The measurement is served from the record, and the record did not answer. Nothing has been lost.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 rounded-[2px] bg-editorial-navy px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-editorial-cream hover:bg-editorial-copper"
            >
              Read it again
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-[2px] border border-editorial-navy/15 bg-editorial-sand/30 px-5 py-12 text-center">
            <p className="font-heading text-[20px] text-editorial-navy">
              {savedOnly && !favorites.ids.length ? 'Your shelf is empty.' : 'No Fellow answers that.'}
            </p>
            <p className="mx-auto mt-2 max-w-sm text-[12px] leading-relaxed text-editorial-navy/65">
              {savedOnly && !favorites.ids.length
                ? 'Keep a Fellow with the mark on their plate and they will be waiting here the next time you open the issue.'
                : 'This edition holds nothing under that reading. Clear it and the whole field comes back.'}
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-5 rounded-[2px] border border-editorial-navy/30 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-editorial-navy hover:border-editorial-copper hover:text-editorial-label"
            >
              Clear the reading
            </button>
          </div>
        ) : (
          <>
            {lead.length > 0 && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
                {lead.map((row) => (
                  <FellowPlate
                    key={row.id}
                    row={row}
                    marked={favorites.has(row.id)}
                    onToggle={favorites.toggle}
                  />
                ))}
              </div>
            )}

            {rest.length > 0 && (
              <div className="mt-10">
                <p className="mb-2 text-[9.5px] font-bold uppercase tracking-[0.24em] text-editorial-label">
                  The register continues
                </p>
                {rest.map((row) => (
                  <FellowRow key={row.id} row={row} marked={favorites.has(row.id)} onToggle={favorites.toggle} />
                ))}
              </div>
            )}

            {shown < rows.length && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShown((count) => count + PAGE)}
                  className="rounded-[2px] border border-editorial-navy/25 px-6 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-editorial-navy transition-colors hover:border-editorial-copper hover:text-editorial-label"
                >
                  Read the next {Math.min(PAGE, rows.length - shown)}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}