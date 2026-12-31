import { Link } from 'react-router-dom';
import MarkButton from '@/components/issue44/MarkButton';

// One line of the register.
//
// A row is for scanning: position, name, what they do, where they work. The whole row is
// the door into the record, and the mark sits beside it rather than inside it, so pressing
// one never means pressing both.
export default function FellowRow({ row, marked, onToggle }) {
  const line = [row.title, row.company].filter(Boolean).join(', ');

  return (
    <div className="relative flex items-center gap-3 border-b border-editorial-navy/10 py-2.5 sm:gap-4">
      <span className="w-8 flex-none text-right font-heading text-[13px] leading-none tabular-nums text-editorial-copper">
        {row.position}
      </span>

      <Link
        to={`/profiles/${row.id}`}
        className="min-w-0 flex-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-copper"
      >
        <p className="truncate font-heading text-[15px] leading-tight text-editorial-navy hover:underline decoration-1 underline-offset-4">
          {row.name}
        </p>
        {line && <p className="mt-0.5 truncate text-[11.5px] leading-snug text-editorial-navy/60">{line}</p>}
      </Link>

      <span className="hidden flex-none text-[10.5px] text-editorial-label sm:block">{row.country || ''}</span>

      {row.claimed && (
        <span
          className="hidden flex-none rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.16em] sm:block"
          style={{ color: 'rgb(var(--editorial-label-rgb))', border: '1px solid rgba(184,115,51,0.4)' }}
        >
          Confirmed
        </span>
      )}

      <MarkButton marked={marked} onToggle={() => onToggle?.(row.id)} label={row.name} />
    </div>
  );
}