import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';
import CoverArt from '@/components/magazine/CoverArt';
import { COVER_ART, COVER_SKY, useLiveVolume, useVolumePortraits } from '@/components/magazine/coverArt';

// The cover of a volume.
//
// A cover is a picture and the decisions made over it, not a title card. The current volume is
// dressed in its own plate: its hundred standing in the sky as one sphere, the Earth's limb
// beneath them, a launch climbing off the horizon. The masthead takes the head, the year closes
// it at the foot, and nothing else is printed — a cover that has to explain itself is not a cover.
//
// Everything is measured in `cqw` — one per cent of this cover's own width — so the plate is
// composed once and holds its proportions whether the book gives it 400 units or 620.

const SERIF = 'var(--font-heading)';
const SANS = 'var(--font-body)';

export default function CoverPlate({ image, issue, page }) {
  const live = useLiveVolume();
  const { portraits, failed: readingFailed } = useVolumePortraits();
  const isLiveVolume = live != null && Number(issue?.issue_number) === Number(live);
  const credits = issue?.cover_credits || {};
  const year = (String(issue?.title || '').match(/\b(20\d{2})\b/) || [])[1] || '';

  // The volume being read now carries the house's own plate, so it is credited to the studio.
  // An archived volume keeps the photograph it was printed with, and the credit that came with
  // it — a page that sets its own credit is preferred, so a plate and its line travel together.
  const credit = isLiveVolume
    ? 'Artwork · TOP 100 Studio'
    : page?.background_credit
      ? `Cover photograph: ${page.background_credit}`
      : [credits.subject, credits.photographer ? `Photograph ${credits.photographer}` : '']
          .filter(Boolean)
          .join(' · ');

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ containerType: 'inline-size', background: P.navyVoid }}
    >
      {/* The current volume is dressed in its own hundred. Until the reading answers, the
          composed plate stands in — so the cover is never a sky with a hole in it. */}
      <CoverArt
        image={isLiveVolume ? (readingFailed ? COVER_ART : COVER_SKY) : image}
        portraits={isLiveVolume ? portraits : null}
        variant="cover"
      />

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