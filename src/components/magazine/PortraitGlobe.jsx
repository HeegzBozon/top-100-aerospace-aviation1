import { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import useIssueStandings from '@/components/issue44/useIssueStandings';
import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';

// A volume's cover is made of the volume's own people.
//
// The hundred are laid on a sphere the way a globe is drawn — rings of latitude, each ring
// carrying as many faces as its circle can hold — and then projected flat. Depth is carried
// by size and light rather than by geometry, so the ball reads as solid without a single
// photograph being stretched.
//
// Only the volume the platform is reading now has a face set that is true to it. An archived
// volume keeps the plate it was printed with, so a cover from an earlier year can never be
// dressed in today's faces.

const RING_LATITUDES = [-76, -52, -26, 0, 26, 52, 76];

function spherePositions() {
  const positions = [];
  RING_LATITUDES.forEach((latitude, ring) => {
    const lat = (latitude * Math.PI) / 180;
    const count = Math.max(3, Math.round(20 * Math.cos(lat)));
    // Every other ring is turned by half a step, so faces interlock instead of stacking
    // into visible spokes running pole to pole.
    const offset = ring % 2 ? Math.PI / count : 0;
    for (let index = 0; index < count; index += 1) {
      const lon = (index / count) * Math.PI * 2 + offset;
      positions.push({
        x: Math.cos(lat) * Math.sin(lon),
        y: Math.sin(lat),
        z: Math.cos(lat) * Math.cos(lon),
      });
    }
  });
  return positions;
}

const POSITIONS = spherePositions();

// Which issue the platform is reading at the moment. Held for the session: a volume changes
// when a new one is bound, which never happens mid-reading.
let liveVolume = null;
function liveVolumeNumber() {
  if (!liveVolume) {
    liveVolume = base44.entities.MagazineIssue
      .filter({ status: 'published' }, { sort: '-issue_number', limit: 1 })
      .then((page) => (page.items || [])[0]?.issue_number ?? null)
      .catch(() => null);
  }
  return liveVolume;
}

function GlobeFaces() {
  const { editions } = useIssueStandings();

  const faces = useMemo(
    () => (editions?.overall || []).map((row) => row.avatar_url).filter(Boolean),
    [editions]
  );

  if (!faces.length) {
    return (
      <div
        className="h-full w-full"
        style={{
          borderRadius: '9999px',
          border: `1px solid ${P.gold}33`,
          background: `radial-gradient(circle at 34% 26%, ${P.navy} 0%, ${P.navyVoid} 78%)`,
        }}
      />
    );
  }

  return (
    <div
      className="relative h-full w-full"
      style={{
        borderRadius: '9999px',
        overflow: 'hidden',
        background: P.navyVoid,
        boxShadow: `0 0 0 1px ${P.gold}3d, 0 3cqw 8cqw -3cqw rgba(3,8,15,0.95)`,
      }}
    >
      {POSITIONS.map((point, index) => {
        const depth = (point.z + 1) / 2;
        const size = 12.6 * (0.76 + 0.26 * depth);
        return (
          <img
            key={index}
            src={faces[index % faces.length]}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute object-cover"
            style={{
              left: `${50 + point.x * 47}%`,
              top: `${50 - point.y * 47}%`,
              width: `${size}%`,
              height: `${size}%`,
              transform: 'translate(-50%, -50%)',
              borderRadius: '9999px',
              zIndex: Math.round(depth * 100),
              opacity: 0.18 + 0.82 * Math.pow(depth, 1.5),
              filter: `saturate(${0.5 + 0.4 * depth}) brightness(${0.72 + 0.4 * depth})`,
            }}
          />
        );
      })}

      {/* The sphere's own light: a highlight off the shoulder, shade beneath, and the
          falloff that keeps the faces inside a ball rather than on a disc. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: '9999px',
          background:
            'radial-gradient(circle at 34% 26%, rgba(250,248,245,0.30) 0%, rgba(250,248,245,0.05) 26%, rgba(7,15,31,0) 46%, rgba(7,15,31,0.42) 74%, rgba(7,15,31,0.80) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: '9999px',
          boxShadow: `inset 0 0 0 1px ${P.gold}59, inset 0 0 3cqw rgba(184,115,51,0.26)`,
        }}
      />
    </div>
  );
}

export default function PortraitGlobe({ issueNumber }) {
  const [live, setLive] = useState(undefined);

  useEffect(() => {
    let alive = true;
    liveVolumeNumber().then((value) => {
      if (alive) setLive(value);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (live === undefined || live === null) return null;
  if (Number(issueNumber) !== Number(live)) return null;

  return (
    <div className="h-full w-full">
      <GlobeFaces />
    </div>
  );
}