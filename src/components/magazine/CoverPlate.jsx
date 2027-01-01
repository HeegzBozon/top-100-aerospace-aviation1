import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';
import CoverArt from '@/components/magazine/CoverArt';
import { COVER_SPHERE, useLiveVolume } from '@/components/magazine/coverArt';

// The cover of a volume.
//
// A cover is a photograph and the decisions made over it, not a title card. The real
// photograph holds the plate; standing in it is the volume itself — its own hundred, held as
// one sphere. The masthead takes the head, the year closes it at the foot, and nothing else
// is printed: a cover that has to explain itself is not a cover.
//
// Everything is measured in `cqw` — one per cent of this cover's own width — so the plate is
// composed once and holds its proportions whether the book gives it 400 units or 620.

const SERIF = 'var(--font-heading)';
const SANS = 'var(--font-body)';

export default function CoverPlate({ image, issue, page }) {
  const live = useLiveVolume();
  const isLiveVolume = live != null && Number(issue?.issue_number) === Number(live);
  const credits = issue?.cover_credits || {};
  const year = (String(issue?.title || '').match(/\b(20\d{2})\b/) || [])[1] || '';

  // The photograph's credit is the price of printing it: a page that sets its own credit is
  // preferred, so a plate and the line it asks for always travel together.
  const credit = page?.background_credit
    ? `Cover photograph: ${page.background_credit}`
    : [credits.subject, credits.photographer ? `Photograph ${credits.photographer}` : '']
        .filter(Boolean)
        .join(' · ');

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ containerType: 'inline-size', background: P.navyVoid }}
    >
      <CoverArt image={image} sphere={isLiveVolume ? COVER_SPHERE : null} variant="cover" />

      {/* The plate's own edge: a rose gold hairline inside a quieter second rule. */}
      <span
        className="pointer-events-none absolute"
        style={{ inset: '2.25cqw', border: `1px solid ${P.gold}66` }}
      />
      <span
        className="pointer-events-none absolute"
        style={{ inset: '3.25cqw', border: `1px solid ${P.gold}1f` }}
      />

      {/* The masthead. */}
      <div className="absolute inset-x-0 top-0 text-center" style={{ padding: '6.5cqw 7.5cqw 0' }}>
        <p
          style={{
            fontFamily: SERIF,
            fontSize: '11.5cqw',
            lineHeight: 0.84,
            letterSpacing: '-0.015em',
            color: P.cream,
            textShadow: '0 0.5cqw 5cqw rgba(7,15,31,0.75)',
          }}
        >
          TOP 100
        </p>
        <p
          style={{
            marginTop: '1.6cqw',
            fontFamily: SANS,
            fontSize: '1.9cqw',
            fontWeight: 700,
            letterSpacing: '0.42em',
            textTransform: 'uppercase',
            color: P.gold,
          }}
        >
          Aerospace &amp; Aviation
        </p>
        <span
          className="mx-auto block"
          style={{
            width: '8cqw',
            height: '0.25cqw',
            marginTop: '2.6cqw',
            background: `${P.gold}99`,
          }}
        />
      </div>

      {/* The foot: what the volume is, and who made the cover. */}
      <div className="absolute inset-x-0 bottom-0 text-center" style={{ padding: '0 7.5cqw 6cqw' }}>
        <span
          className="block"
          style={{
            height: '0.25cqw',
            background: `linear-gradient(90deg, rgba(201,168,124,0) 0%, ${P.gold}AA 50%, rgba(201,168,124,0) 100%)`,
          }}
        />
        <p
          style={{
            marginTop: '2.8cqw',
            fontFamily: SERIF,
            fontSize: '3.7cqw',
            lineHeight: 1.2,
            color: P.cream,
            textShadow: '0 0.3cqw 3cqw rgba(7,15,31,0.8)',
          }}
        >
          {year ? `The ${year} Edition` : issue?.title || ''}
        </p>
        {credit && (
          <p
            style={{
              marginTop: '1.8cqw',
              fontFamily: SANS,
              fontSize: '1.35cqw',
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: P.gold,
            }}
          >
            {credit}
          </p>
        )}
      </div>
    </div>
  );
}