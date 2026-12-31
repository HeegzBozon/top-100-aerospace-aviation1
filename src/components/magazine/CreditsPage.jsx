import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';
import PinnedPageHead from '@/components/magazine/PinnedPageHead';
import { PAGE_SCROLL_ATTR } from '@/components/magazine/pageTeleprompter';

// A volume is never the work of the people whose names are printed in it. The credits plate
// names everyone else: the ones who wrote in, pushed back, made an introduction, sent a
// photograph, or kept the house honest through the year.
//
// The page is composed from blocks under one convention, so it stays editable in the studio
// rather than being frozen here: the first heading is the title, every body before the next
// heading is the opening, and each heading after it opens a group whose names are its body,
// one name to a line. Nothing about a name is measured, weighted or ordered.
export default function CreditsPage({ blocks = [], pageNumber, totalPages, scrollRef }) {
  const kicker = blocks.find((b) => b.type === 'kicker');
  const title = blocks.find((b) => b.type === 'heading');
  const titleIndex = title ? blocks.indexOf(title) : -1;

  const opening = [];
  const groups = [];

  blocks.forEach((block, i) => {
    if (i === titleIndex) return;
    if (block.type === 'heading') {
      groups.push({ label: block.text, names: [] });
      return;
    }
    if (block.type !== 'body') return;
    if (!groups.length) {
      opening.push(block.text);
      return;
    }
    const names = String(block.text || '')
      .split('\n')
      .map((name) => name.trim())
      .filter(Boolean);
    groups[groups.length - 1].names.push(...names);
  });

  return (
    <div className="w-full h-full overflow-hidden flex flex-col" style={{ background: P.cream }}>
      <div className="page-scroll flex-1 overflow-y-auto" {...{ [PAGE_SCROLL_ATTR]: '' }} ref={scrollRef}>
        <PinnedPageHead className="px-6 sm:px-8">
          {kicker && (
            <p className="text-[10px] font-bold uppercase tracking-[0.4em] mb-2" style={{ color: P.gold }}>
              {kicker.text}
            </p>
          )}
          {title && (
            <h2 className="font-serif text-xl sm:text-2xl leading-tight" style={{ color: P.navy }}>
              {title.text}
            </h2>
          )}
        </PinnedPageHead>

        <div className="px-6 pb-6 pt-5 sm:px-8">
          {opening.map((text, i) => (
            <p key={i} className="text-xs sm:text-sm leading-relaxed mb-3" style={{ color: 'rgba(30,58,90,0.8)' }}>
              {text}
            </p>
          ))}

          <div className="mt-5 space-y-5">
            {groups.map((group) => (
              <div key={group.label}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[9px] font-bold uppercase tracking-[0.24em]" style={{ color: P.copper }}>
                    {group.label}
                  </span>
                  <div className="flex-1 h-px" style={{ background: 'rgba(30,58,90,0.12)' }} />
                </div>
                <ul className="columns-2 gap-x-6">
                  {group.names.map((name, i) => (
                    <li
                      key={`${name}-${i}`}
                      className="break-inside-avoid text-[11px] leading-[1.75]"
                      style={{ color: P.navy }}
                    >
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-shrink-0 px-6 py-1 text-center" style={{ borderTop: `1px solid ${P.gold}20` }}>
        <span className="text-[10px] font-mono" style={{ color: 'rgba(30,58,90,0.3)' }}>
          {String(pageNumber).padStart(2, '0')}{' '}
          <span style={{ opacity: 0.5 }}>/ {String(totalPages).padStart(2, '0')}</span>
        </span>
      </div>
    </div>
  );
}