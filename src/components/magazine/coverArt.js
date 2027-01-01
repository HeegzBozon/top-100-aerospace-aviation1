import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

// The cover of the current volume, drawn as one plate.
//
// The volume's hundred stand in the sky as a single luminous sphere — a body made of its own
// faces — with the Earth's limb below them and a launch climbing off the horizon. It is one
// artwork rather than a photograph with something pasted onto it, so the cover holds together
// in a thumbnail, a share card and a printed plate alike.
export const COVER_ART =
  'https://media.base44.com/images/public/68996845be6727838fdb822e/306284c66ee148fb1c0eb30d9b4f7354_generated_image.png';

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

// A volume's cover is dressed in the faces of that volume. Only the volume being read now has
// a plate that is true to it, so an archived cover keeps the photograph it was printed with.
export function useLiveVolume() {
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

  return live;
}