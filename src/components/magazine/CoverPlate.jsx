import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';

// The cover of a volume.
//
// A cover is a photograph and the decisions made over it, not a title card. The masthead
// takes the head of the plate, the issue's own features are sold down the left in the
// language of a newsstand, and the year closes it at the foot. Everything is set in the
// book's own 400 × 560 design units, so the cover scales with the pages behind it and the
// type stays vector-sharp at any size the spread gives it.
//
// The photograph is never graded away: a navy veil deepens the head and the foot only as
// far as the type needs, and the middle of the frame — the subject — is left alone.

const SERIF = 'var(--font-heading)';
const SANS = 'var(--font-body)';

// The lines a cover sells the issue by. They are the issue's own features, in the order
// the book runs them, so a cover line can never promise something the issue does not hold.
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

function coverLines(articles = [], limit = 3) {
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
  const number = issue?.issue_number ? String(issue.issue_number) : '';

  // The photograph's credit is the price of printing it: a page that sets its own credit
  // is preferred, so a plate and the line it asks for always travel together.
  const credit = page?.background_credit
    ? `Cover photograph: ${page.background_credit}`
    : [credits.subject, credits.photographer ? `Photograph ${credits.photographer}` : '']
        .filter(Boolean)
        .join(' · ');

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: P.navyVoid }}>
      <img
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: '50% 45%', filter: 'saturate(0.95) contrast(1.05) brightness(0.97)' }}
      />

      {/* The grade. Navy deepens the head and the foot as far as the type needs, and a
          warm lift pools at the base so the plate reads as lit rather than dimmed. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(7,15,31,0.90) 0%, rgba(7,15,31,0.58) 20%, rgba(7,15,31,0.10) 42%, rgba(7,15,31,0) 56%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(0deg, rgba(7,15,31,0.96) 0%, rgba(7,15,31,0.80) 16%, rgba(7,15,31,0.26) 38%, rgba(7,15,31,0) 54%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(80% 42% at 50% 102%, rgba(184,115,51,0.22) 0%, rgba(184,115,51,0) 72%)',
        }}
      />

      {/* The plate's own edge: a rose gold hairline inside a quieter second rule. */}
      <span
        className="pointer-events-none absolute"
        style={{ inset: 9, border: `1px solid ${P.gold}66` }}
      />
      <span
        className="pointer-events-none absolute"
        style={{ inset: 13, border: `1px solid ${P.gold}1f` }}
      />

      {/* The masthead. */}
      <div className="absolute inset-x-0 top-0 text-center" style={{ padding: '26px 30px 0' }}>
        <p
          style={{
            fontFamily: SERIF,
            fontSize: 70,
            lineHeight: 0.82,
            letterSpacing: '-0.02em',
            color: P.cream,
            textShadow: '0 2px 20px rgba(7,15,31,0.6)',
          }}
        >
          TOP 100
        </p>
        <p
          style={{
            marginTop: 7,
            fontFamily: SANS,
            fontSize: 7.5,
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
          style={{ width: 32, height: 1, marginTop: 11, background: `${P.gold}99` }}
        />
        {(issue?.cover_kicker || '').trim() && (
          <p
            style={{
              marginTop: 9,
              fontFamily: SANS,
              fontSize: 6.5,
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

      {/* The issue's own features, sold down the left. */}
      {lines.length > 0 && (
        <div className="absolute" style={{ left: 26, right: 96, bottom: 122 }}>
          {lines.map((line, index) => (
            <div key={line} style={{ marginBottom: index === lines.length - 1 ? 0 : 13 }}>
              <span
                className="block"
                style={{ width: 20, height: 1, marginBottom: 6, background: P.gold }}
              />
              <p
                style={{
                  fontFamily: SERIF,
                  fontSize: 15.5,
                  lineHeight: 1.16,
                  color: P.cream,
                  textShadow: '0 1px 12px rgba(7,15,31,0.8)',
                }}
              >
                {line}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* The issue flash, set where a newsstand cover keeps it. */}
      {number && (
        <div
          className="absolute flex flex-col items-center justify-center rounded-full"
          style={{
            right: 26,
            bottom: 122,
            width: 58,
            height: 58,
            border: `1px solid ${P.gold}80`,
            background: 'rgba(7,15,31,0.42)',
          }}
        >
          <span style={{ fontFamily: SERIF, fontSize: 17, lineHeight: 1, color: P.cream }}>
            №{number}
          </span>
          {year && (
            <span
              style={{
                marginTop: 3,
                fontFamily: SANS,
                fontSize: 5.5,
                fontWeight: 700,
                letterSpacing: '0.26em',
                color: P.gold,
              }}
            >
              {year}
            </span>
          )}
        </div>
      )}

      {/* The foot: what the volume is, and who made the cover. */}
      <div className="absolute inset-x-0 bottom-0 text-center" style={{ padding: '0 30px 24px' }}>
        <span
          className="block"
          style={{
            height: 1,
            background: `linear-gradient(90deg, rgba(201,168,124,0) 0%, ${P.gold}AA 50%, rgba(201,168,124,0) 100%)`,
          }}
        />
        <p
          style={{
            marginTop: 11,
            fontFamily: SERIF,
            fontSize: 14.5,
            lineHeight: 1.2,
            color: P.cream,
          }}
        >
          {year ? `The ${year} Edition` : issue?.title || ''}
        </p>
        {issue?.subtitle && (
          <p
            style={{
              marginTop: 5,
              fontFamily: SANS,
              fontSize: 7,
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
              marginTop: 9,
              fontFamily: SANS,
              fontSize: 5.5,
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