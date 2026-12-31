import { Bookmark } from 'lucide-react';

// Keeping a Fellow.
//
// One key, in two sizes, worn by a plate and by a row. It is a toggle with its state
// announced, so a reader who cannot see the fill still knows whether the Fellow is on
// their shelf. A visitor who is not signed in is told what the key does before it is
// pressed, and the press sends them through the platform's own sign-in.
export default function MarkButton({ marked, onToggle, label, size = 'sm', className = '' }) {
  const box = size === 'lg' ? 'h-8 w-8' : 'h-7 w-7';
  const glyph = size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onToggle?.();
      }}
      aria-pressed={marked}
      aria-label={marked ? `Remove ${label} from my shelf` : `Keep ${label} on my shelf`}
      title={marked ? 'On my shelf' : 'Keep on my shelf'}
      className={`${box} flex flex-none items-center justify-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-copper ${className}`}
      style={{
        borderColor: marked ? 'rgb(var(--editorial-copper-rgb))' : 'rgba(30,58,90,0.22)',
        background: marked ? 'rgb(var(--editorial-copper-rgb))' : 'rgba(250,248,245,0.94)',
        color: marked ? 'rgb(var(--editorial-cream-rgb))' : 'rgb(var(--editorial-navy-rgb))',
      }}
    >
      <Bookmark className={glyph} fill={marked ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
}