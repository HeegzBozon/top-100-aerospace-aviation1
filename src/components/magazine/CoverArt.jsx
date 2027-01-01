import { cn } from '@/lib/utils';

// The cover's picture, composed rather than drawn.
//
// Two things make the plate: the real photograph the volume was printed over, and the volume
// itself — a sphere of its own faces — standing in the sky above it. The sphere is screened
// onto the photograph, so it reads as an object in that landscape rather than a picture pasted
// on one, and its own black ground simply falls away into the sky.
//
// One component draws it for the book, the phone's title screen, the desk's cover and the
// opening card, so the cover a reader is handed is the same cover everywhere it appears.

const FRAMING = {
  cover: { size: 62, top: 52, scrims: true },
  standing: { size: 70, top: 47, scrims: true },
  banner: { size: 50, top: 54, scrims: true },
  splash: { size: 78, top: 50, scrims: false },
};

export default function CoverArt({ image, sphere, variant = 'cover', className = '' }) {
  const frame = FRAMING[variant] || FRAMING.cover;

  return (
    <div
      className={cn('absolute inset-0 overflow-hidden', className)}
      style={{ isolation: 'isolate' }}
      aria-hidden="true"
    >
      {image ? (
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            objectPosition: '50% 46%',
            filter: 'brightness(0.74) saturate(0.82) contrast(1.06)',
          }}
        />
      ) : null}

      {/* The sky falls into shadow where the sphere stands, so the ball has something to
          dissolve into and the photograph stays readable around it. */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% ${frame.top}%, rgba(3,8,15,0.94) 0%, rgba(3,8,15,0.64) 40%, rgba(3,8,15,0) 78%)`,
        }}
      />

      {sphere ? (
        <img
          src={sphere}
          alt=""
          className="absolute"
          style={{
            left: '50%',
            top: `${frame.top}%`,
            width: `${frame.size}%`,
            transform: 'translate(-50%, -50%)',
            mixBlendMode: 'screen',
            filter: 'contrast(1.08) saturate(1.04)',
          }}
        />
      ) : null}

      {frame.scrims ? (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(7,15,31,0.88) 0%, rgba(7,15,31,0.28) 18%, rgba(7,15,31,0) 34%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(0deg, rgba(7,15,31,0.94) 0%, rgba(7,15,31,0.60) 16%, rgba(7,15,31,0) 40%)',
            }}
          />
        </>
      ) : null}
    </div>
  );
}