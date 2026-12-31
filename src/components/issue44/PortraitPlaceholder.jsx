import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';

const initialsOf = (name) =>
  String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

const FACE = {
  sm: 'text-[32px]',
  md: 'text-[46px]',
  lg: 'text-[clamp(2.6rem,4.2vw,4.4rem)]',
};

// The plate for a record with no portrait filed.
//
// Never a grey silhouette. The house sets the plate itself: its own navy ground, the
// field's fine star grid behind it, one rose-gold arc turning off the trim, the Fellow's
// initials in the masthead face, and a hairline closing the plate so it reads as printed
// rather than as a picture that failed to load. An unfilled record is a fact worth
// printing, and it should look like the rest of the book while it is being printed.
export default function PortraitPlaceholder({ name, size = 'md', className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(160deg, ${P.navy} 0%, ${P.navyDeep} 56%, ${P.navyVoid} 100%)`,
      }}
    >
      {/* The field: a fine grid of stars, as it is struck across the masthead. */}
      <span
        className="absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(rgba(250,248,245,0.24) 0.6px, transparent 0.8px)',
          backgroundSize: '8px 8px',
          opacity: 0.45,
        }}
      />

      {/* One arc in rose gold, and a second in copper, both running off the trim. */}
      <span
        className="absolute rounded-full"
        style={{
          width: '124%',
          aspectRatio: '1',
          right: '-48%',
          top: '-34%',
          border: `1px solid ${P.gold}30`,
        }}
      />
      <span
        className="absolute rounded-full"
        style={{
          width: '88%',
          aspectRatio: '1',
          left: '-40%',
          bottom: '-32%',
          border: `1px solid ${P.copper}22`,
        }}
      />

      {/* The initials carry the plate: set large in the masthead face, closed by a short
          rose-gold rule the way a monogram is. */}
      <div className="relative flex flex-col items-center">
        <span
          className={`font-serif leading-[0.82] ${FACE[size] || FACE.md}`}
          style={{ color: P.cream, letterSpacing: '-0.015em' }}
        >
          {initialsOf(name)}
        </span>
        <span className="mt-1.5 h-px w-7" style={{ background: `${P.gold}8C` }} />
      </div>

      <span className="absolute" style={{ inset: '5px', border: `1px solid ${P.gold}26` }} />
    </div>
  );
}