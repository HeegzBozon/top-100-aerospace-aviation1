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
  cover: { position: '50% 50%', sphere: 'min(80cqw, 74cqh)', x: '50%', y: '44%', scrims: true },
  standing: { position: '50% 48%', sphere: 'min(78cqw, 72cqh)', x: '50%', y: '44%', scrims: true },
  banner: { position: '50% 40%', sphere: 'min(72cqw, 86cqh)', x: '50%', y: '46%', scrims: true },
  // The opening card prints its type down the left of the plate, so the body is held smaller
  // and a wash is laid from that edge — the faces stay legible without the words fighting them.
  splash: { position: '50% 45%', sphere: 'min(72cqw, 58cqh)', x: '50%', y: '44%', scrims: false, wash: true },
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
            left: frame.x,
            top: frame.y,
            width: frame.sphere,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ) : null}

      {frame.wash ? (
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(7,15,31,0.92) 0%, rgba(7,15,31,0.60) 34%, rgba(7,15,31,0.12) 62%, rgba(7,15,31,0) 84%)',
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