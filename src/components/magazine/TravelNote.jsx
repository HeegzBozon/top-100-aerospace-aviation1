import { ArrowUpRight } from 'lucide-react';
import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';
import MagazineLink from '@/components/magazine/MagazineLink';

// A placed line.
//
// The book carries two kinds of writing: what the house says, and what it is paid to print.
// This is the second, and it is drawn so a reader can tell them apart at a glance — a hairline
// copper rule, a small-caps label that names the partner, one sentence of plain speech, and the
// address. It never wears the frame of an editorial page and it never pretends to be one.
//
// It also says who is paid, because a reader is owed that before they press the link: the
// disclosure is part of the placement, not a note added under it.
export default function TravelNote({ block }) {
  if (!block?.url) return null;

  return (
    <aside
      className="mb-5"
      style={{ borderTop: `1px solid ${P.copper}59`, paddingTop: 10 }}
      aria-label="A placement from the house's travel desk"
    >
      <p
        className="text-[8.5px] font-bold uppercase tracking-[0.26em]"
        style={{ color: P.copper }}
      >
        {block.caption || 'The Travel Desk'}
      </p>

      {block.text && (
        <p
          className="mt-1.5 text-[10.5px] leading-relaxed"
          style={{ color: 'rgba(30,58,90,0.72)' }}
        >
          {block.text}
        </p>
      )}

      <MagazineLink
        href={block.url}
        className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.18em] underline decoration-1 underline-offset-[3px] transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ color: P.copper, outlineColor: P.navy }}
      >
        Book travel
        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
      </MagazineLink>

      {block.attribution && (
        <p
          className="mt-2 text-[8.5px] leading-relaxed"
          style={{ color: 'rgba(30,58,90,0.45)' }}
        >
          {block.attribution}
        </p>
      )}
    </aside>
  );
}