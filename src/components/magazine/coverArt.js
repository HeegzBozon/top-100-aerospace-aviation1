import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

// The volume's sphere: the hundred, held as one object, printed for the cover.
//
// It is artwork rather than a live composition — a single rendered ball of faces screens
// onto the cover photograph far better than a hundred separate pictures ever could, and it
// holds still in a thumbnail, a share card and a printed plate alike.
export const COVER_SPHERE =
  'https://media.base44.com/images/public/68996845be6727838fdb822e/c42201d7e7ffc7f51b9185aa8075255e_generated_image.png';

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
// a face set that is true to it, so an archived cover keeps the plate it was printed with.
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