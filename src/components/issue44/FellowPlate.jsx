import { Link } from 'react-router-dom';
import MarkButton from '@/components/issue44/MarkButton';
import { PORTRAIT_FOCUS } from '@/components/magazine/magazineConfig';

const initials = (name) =>
  String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

// A Fellow at the head of a reading.
//
// The portrait is the plate; the number is the position the field gave them, set in the
// house's serif so it reads as a page number rather than as a score. Where no portrait has
// been filed the plate is set in type — never a grey silhouette — because an unfilled
// record is a fact worth printing, not an error worth hiding.
export default function FellowPlate({ row, marked, onToggle, showPosition = true }) {
  const label = row?.name || 'this Fellow';

  return (
    <article className="group relative">
      <Link
        to={`/profiles/${row.id}`}
        className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-copper"
        aria-label={`${row.name}${row.title ? `, ${row.title}` : ''}. Open the record.`}
      >
        <div className="relative overflow-hidden rounded-[2px] bg-editorial-sand" style={{ aspectRatio: '4 / 5' }}>
          {row.avatar_url ? (
            <img
              src={row.avatar_url}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              style={PORTRAIT_FOCUS}
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center"
              style={{
                background:
                  'linear-gradient(168deg, rgba(30,58,90,0.06) 0%, rgba(30,58,90,0.02) 52%, rgba(184,115,51,0.10) 100%)',
              }}
            >
              <span className="font-heading text-[clamp(1.6rem,4vw,2.6rem)] leading-none text-editorial-navy/35">
                {initials(row.name)}
              </span>
            </div>
          )}

          {showPosition && (
            <span
              className="absolute left-0 top-0 flex min-w-[2.1rem] items-center justify-center px-1.5 py-1 font-heading text-[15px] leading-none tabular-nums"
              style={{ background: 'rgba(7,15,31,0.82)', color: 'rgb(var(--editorial-gold-rgb))' }}
            >
              {row.position}
            </span>
          )}

          {row.claimed && (
            <span
              className="absolute bottom-0 left-0 right-0 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.18em]"
              style={{
                color: 'rgb(var(--editorial-cream-rgb))',
                background: 'linear-gradient(180deg, rgba(7,15,31,0) 0%, rgba(7,15,31,0.78) 100%)',
              }}
            >
              Confirmed
            </span>
          )}
        </div>

        <div className="pt-2.5">
          <h3 className="font-heading text-[15px] leading-tight text-editorial-navy group-hover:underline decoration-1 underline-offset-4">
            {row.name}
          </h3>
          {row.title && (
            <p className="mt-1 text-[11px] leading-snug text-editorial-label">{row.title}</p>
          )}
          {(row.company || row.country) && (
            <p className="mt-0.5 text-[10.5px] leading-snug text-editorial-navy/55">
              {[row.company, row.country].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      </Link>

      <MarkButton
        marked={marked}
        onToggle={() => onToggle?.(row.id)}
        label={label}
        className="absolute right-1.5 top-1.5"
      />
    </article>
  );
}