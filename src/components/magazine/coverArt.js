import { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import useIssueStandings from '@/components/issue44/useIssueStandings';

// The cover of the current volume, drawn as one plate.
//
// The volume's hundred stand in the sky as a single body made of its own faces — the published
// reading's own portraits, not a decorative globe — with the Earth's limb below them and a
// launch climbing off the horizon. The sky is the house's plate; the body is drawn from the
// hundred over it, so the cover belongs to the volume it is printed for.

// The sky: a night field over the limb, a nebular haze, the city lights of the night side and a
// launch on the horizon. Deliberately open at the centre, where the body is set.
export const COVER_SKY =
  'https://media.base44.com/images/public/68996845be6727838fdb822e/cfd16daf7e8ce55e69985103ca775491_generated_image.png';

// The whole plate, for surfaces that cannot wait on a hundred portraits (a share card, a
// thumbnail): the sky and the body composed in one file.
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

// The hundred's portraits, in the order the ledger holds them, read from the one reading the
// platform publishes. The hook behind it caches the reading for the session, so the cover, the
// title screen and the opening card together take it once.
export function useVolumePortraits() {
  const { editions, loading, error } = useIssueStandings();
  const rows = editions?.overall?.length ? editions.overall : editions?.women || [];
  const portraits = useMemo(
    () => rows.map((row) => row.avatar_url).filter(Boolean).slice(0, 100),
    [rows]
  );

  // While the reading is being taken the sky is printed on its own and the body arrives into
  // it; only a reading that actually failed falls back to the composed plate, so the cover
  // never swaps one picture for another under the reader.
  return { portraits, failed: !loading && !!error };
}