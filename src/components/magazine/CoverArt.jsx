import { cn } from '@/lib/utils';
import PortraitSphere from '@/components/magazine/PortraitSphere';

// The cover's picture.
//
// Two things are set together: the sky, and the body the volume's own faces make. The sky is
// framed four ways — the book's cover, the plate standing on a desk, the wide banner in the
// glass of a phone, and the opening card — and the body is seated in the open centre of each,
// so the cover a reader is handed is the cover everywhere it appears.
//
// The two scrims are the cover's own furniture: they are what lets the masthead hold at the
// head of the plate and the year hold at its foot, whatever the sky behind them is doing.

const FRAMING = {
  cover: { position: '50% 50%', sphere: 'min(80cqw, 74cqh)', sphereY: '44%', scrims: true },
  standing: { position: '50% 48%', sphere: 'min(78cqw, 72cqh)', sphereY: '44%', scrims: true },
  banner: { position: '50% 40%', sphere: 'min(72cqw, 86cqh)', sphereY: '46%', scrims: true },
  splash: { position: '50% 45%', sphere: 'min(86cqw, 62cqh)', sphereY: '46%', scrims: false },
};

export default function CoverArt({ image, portraits, variant = 'cover', className = '' }) {
  const frame = FRAMING[variant] || FRAMING.cover;

  return (
    <div
      className={cn('absolute inset-0 overflow-hidden', className)}
      style={{ isolation: 'isolate', containerType: 'size' }}
      aria-hidden="true"
    >
      {image ? (
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: frame.position }}
        />
      ) : null}

      {portraits?.length ? (
        <PortraitSphere
          portraits={portraits}
          style={{
            left: '50%',
            top: frame.sphereY,
            width: frame.sphere,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ) : null}

      {frame.scrims ? (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(7,15,31,0.74) 0%, rgba(7,15,31,0.20) 20%, rgba(7,15,31,0) 36%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(0deg, rgba(7,15,31,0.88) 0%, rgba(7,15,31,0.44) 15%, rgba(7,15,31,0) 38%)',
            }}
          />
        </>
      ) : null}
    </div>
  );
}