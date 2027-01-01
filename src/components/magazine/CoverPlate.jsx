import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';
import PortraitGlobe from '@/components/magazine/PortraitGlobe';

// The cover of a volume.
//
// A cover is a photograph and the decisions made over it, not a title card. The real
// photograph holds the plate; over it stands the volume itself — its own hundred faces laid
// on a sphere, so the cover is a portrait of the field rather than of a rocket. The masthead
// takes the head, the issue's own features are sold under the globe, and the year closes it
// at the foot.
//
// Everything is measured in `cqw` — one per cent of this cover's own width — so the plate is
// composed once and holds its proportions whether the book gives it 400 units or 620.

const SERIF = 'var(--font-heading)';
const SANS = 'var(--font-body)';

// The lines a cover sells the issue by. They are the issue's own features, in the order the
// book runs them, so a cover line can never promise something the issue does not hold.
const HOUSE_LINES = new Set([
  'contents',
  "editor's letter",
  'editor’s letter',
  'overall',
  'women',
  'men',
  'find your way in',
  'photography',
  'the 2026 year',
]);

function coverLines(articles = [], limit = 2) {
  const seen = new Set();
  const lines = [];
  for (const article of articles) {
    const title = String(article?.title || '').trim();
    if (!title || title.length > 46) continue;
    if (article?.status && article.status !== 'published') continue;
    const key = title.toLowerCase();
    if (HOUSE_LINES.has(key) || seen.has(key)) continue;
    seen.add(key);
    lines.push(title);
    if (lines.length === limit) break;
  }
  return lines;
}

export default function CoverPlate({ image, issue, page, articles = [] }) {
  const lines = coverLines(articles);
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
      <img
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{
          objectPosition: '50% 42%',
          filter: 'brightness(0.62) saturate(0.8) contrast(1.08)',
        }}
      />

      {/* The plate's light: the photograph falls away from the globe, so the ball sits in
          the frame rather than on a picture. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(58% 42% at 50% 46%, rgba(7,15,31,0.06) 0%, rgba(7,15,31,0.52) 58%, rgba(7,15,31,0.90) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(7,15,31,0.92) 0%, rgba(7,15,31,0.42) 16%, rgba(7,15,31,0) 30%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(0deg, rgba(7,15,31,0.96) 0%, rgba(7,15,31,0.72) 18%, rgba(7,15,31,0) 42%)',
        }}
      />

      {/* The volume, held as a globe. */}
      <div
        className="absolute"
        style={{
          left: '50%',
          top: '33.5cqw',
          width: '58cqw',
          height: '58cqw',
          transform: 'translateX(-50%)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            borderRadius: '9999px',
            background:
              'radial-gradient(circle at 50% 50%, rgba(184,115,51,0.30) 0%, rgba(184,115,51,0) 68%)',
            transform: 'scale(1.18)',
          }}
        />
        <PortraitGlobe issueNumber={issue?.issue_number} />
      </div>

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
      <div
        className="absolute inset-x-0 top-0 text-center"
        style={{ padding: '6.5cqw 7.5cqw 0' }}
      >
        <p
          style={{
            fontFamily: SERIF,
            fontSize: '13cqw',
            lineHeight: 0.82,
            letterSpacing: '-0.02em',
            color: P.cream,
            textShadow: '0 0.5cqw 5cqw rgba(7,15,31,0.65)',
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
          style={{ width: '8cqw', height: '0.25cqw', marginTop: '2.6cqw', background: `${P.gold}99` }}
        />
        {(issue?.cover_kicker || '').trim() && (
          <p
            style={{
              marginTop: '2.2cqw',
              fontFamily: SANS,
              fontSize: '1.65cqw',
              fontWeight: 700,
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: 'rgba(250,248,245,0.72)',
            }}
          >
            {issue.cover_kicker}
          </p>
        )}
      </div>

      {/* The issue's own features, sold under the globe. */}
      {lines.length > 0 && (
        <div
          className="absolute text-center"
          style={{ left: '7.5cqw', right: '7.5cqw', top: '95.5cqw' }}
        >
          {lines.map((line) => (
            <p
              key={line}
              style={{
                fontFamily: SERIF,
                fontSize: '3.5cqw',
                lineHeight: 1.25,
                color: P.cream,
                textShadow: '0 0.3cqw 3cqw rgba(7,15,31,0.85)',
              }}
            >
              {line}
            </p>
          ))}
        </div>
      )}

      {/* The foot: what the volume is, and who made the cover. */}
      <div
        className="absolute inset-x-0 bottom-0 text-center"
        style={{ padding: '0 7.5cqw 6cqw' }}
      >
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
          }}
        >
          {year ? `The ${year} Edition` : issue?.title || ''}
        </p>
        {issue?.subtitle && (
          <p
            style={{
              marginTop: '1.2cqw',
              fontFamily: SANS,
              fontSize: '1.8cqw',
              letterSpacing: '0.08em',
              color: 'rgba(250,248,245,0.62)',
            }}
          >
            {issue.subtitle}
          </p>
        )}
        {credit && (
          <p
            style={{
              marginTop: '2.2cqw',
              fontFamily: SANS,
              fontSize: '1.4cqw',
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