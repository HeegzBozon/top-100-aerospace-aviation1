import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';

// A section opens on a plate, not on a page: a deep navy field lit from above, a fine
// printed tooth over it, one hairline frame and one number. The spread is set as a single
// plate across the gutter — the number and the name on the left, the line that opens the
// part on the right — so the frame is drawn open on the edge that meets its other half and
// closes only when a half is turned to on its own.
const WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

const plate = {
  backgroundImage:
    `radial-gradient(${P.cream}0d 1px, transparent 1.3px), ` +
    `radial-gradient(118% 84% at 50% 0%, ${P.navy} 0%, ${P.navyVoid} 76%)`,
  backgroundSize: '19px 19px, auto',
};

const frame = (side) => ({
  position: 'absolute',
  inset: 15,
  borderTop: `1px solid ${P.gold}30`,
  borderBottom: `1px solid ${P.gold}30`,
  borderLeft: side === 'right' ? 'none' : `1px solid ${P.gold}30`,
  borderRight: side === 'left' ? 'none' : `1px solid ${P.gold}30`,
  pointerEvents: 'none',
});

// The plate's artwork, when the issue gives it one. Two halves of a spread share a single
// plate: each crops the same picture from its own edge, so the section opens across the
// gutter as one image rather than as the same image printed twice. The scrim over it is the
// plate's own navy, so the number and the name read at any exposure.
function PlateArt({ imageUrl, side }) {
  if (!imageUrl) return null;
  return (
    <>
      <img
        src={imageUrl}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
        style={{
          objectPosition:
            side === 'right' ? 'right center' : side === 'left' ? 'left center' : 'center',
        }}
      />
      {/* The plate's own navy over its art: enough to seat the number and the name, light
          enough that the picture still reads as a picture rather than as a dark rectangle. */}
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            `linear-gradient(180deg, ${P.navyVoid}cc 0%, ${P.navyVoid}9e 46%, ${P.navyVoid}e6 100%)`,
        }}
      />
    </>
  );
}

// The picture's credit, printed small at the foot of the plate. A section plate is a
// photograph before it is a signpost, and a photograph printed without its maker's name is
// a picture the book has no right to. It is set on the half that closes the spread rather
// than on both, so a spread reads as one credit across the gutter instead of two.
function PlateCredit({ credit, alone }) {
  if (!credit) return null;
  return (
    <p
      className={`absolute text-[7px] font-bold uppercase tracking-[0.22em] ${alone ? 'inset-x-0 bottom-[22px] text-center' : 'bottom-[22px] right-6 text-right'}`}
      style={{ color: `${P.cream}8a` }}
    >
      {credit}
    </p>
  );
}

export default function ChapterDivider({ page, carries = '', side, imageUrl, credit }) {
  const num = page.chapter_number != null ? String(page.chapter_number).padStart(2, '0') : null;
  const word = page.chapter_number != null ? (WORDS[page.chapter_number - 1] || num) : null;
  const label = page.chapter_label || 'Chapter';

  // The right-hand half: one sentence, set in the serif, opened by a rule. Nothing else.
  if (side === 'right') {
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col items-start justify-center pl-9 pr-7 text-left" style={plate}>
        <PlateArt imageUrl={imageUrl} side={side} />
        <span aria-hidden="true" style={frame(side)} />
        <PlateCredit credit={credit} alone={false} />
        <div className="relative">
          <div className="w-10 h-px mb-5 ppc-rise" style={{ background: P.copper }} />
          {carries && (
            <p
              className="font-serif leading-[1.5] ppc-rise"
              style={{ color: `${P.cream}d9`, fontSize: 'clamp(0.95rem, 2.6vw, 1.22rem)', maxWidth: '24ch', animationDelay: '0.15s' }}
            >
              {carries}
            </p>
          )}
        </div>
      </div>
    );
  }

  // The left-hand half, and the plate as it stands alone: the number behind, the name in
  // front, and three struck dots under it — the only ornament a section plate needs.
  const alone = side !== 'left';
  return (
    <div
      className={`relative w-full h-full overflow-hidden flex flex-col justify-center ${alone ? 'items-center text-center px-8' : 'items-end text-right pl-8 pr-7'}`}
      style={plate}
    >
      <PlateArt imageUrl={imageUrl} side={side} />
      <span aria-hidden="true" style={frame(side)} />
      {/* Only the plate that stands on its own carries the credit here: in a spread the
          right-hand half prints it, so the credit appears once across the gutter. */}
      {alone && <PlateCredit credit={credit} alone />}
      {num && (
        <span
          aria-hidden="true"
          className="absolute font-serif select-none pointer-events-none leading-none"
          style={{
            color: `${P.gold}10`,
            fontSize: 'clamp(6rem, 26vw, 11rem)',
            right: alone ? 'auto' : 2,
            left: alone ? '50%' : 'auto',
            top: '50%',
            transform: alone ? 'translate(-50%, -50%)' : 'translateY(-50%)',
          }}
        >
          {num}
        </span>
      )}
      <div className="relative">
        {word && (
          <p className="text-[9px] font-bold uppercase tracking-[0.44em] mb-4 ppc-rise" style={{ color: P.gold }}>
            Section {word}
          </p>
        )}
        <div className={`w-8 h-px mb-4 ppc-rise ${alone ? 'mx-auto' : 'ml-auto'}`} style={{ background: P.copper, animationDelay: '0.15s' }} />
        <h2
          className="font-serif leading-[1.06] ppc-rise"
          style={{ color: P.cream, fontSize: 'clamp(1.6rem, 5.4vw, 2.7rem)', animationDelay: '0.25s' }}
        >
          {label}
        </h2>
        <div className={`mt-6 flex gap-1.5 ppc-rise ${alone ? 'justify-center' : 'justify-end'}`} style={{ animationDelay: '0.4s' }}>
          {[0, 1, 2].map((i) => (
            <span key={i} className="w-1 h-1 rounded-full" style={{ background: P.copper, opacity: 0.85 - i * 0.22 }} />
          ))}
        </div>
        {/* Standing on its own, the plate takes the line its other half would have carried. */}
        {alone && carries && (
          <p className="mt-5 ppc-rise" style={{ color: `${P.cream}99`, fontSize: '0.8rem', maxWidth: '30ch', animationDelay: '0.55s' }}>
            {carries}
          </p>
        )}
      </div>
    </div>
  );
}