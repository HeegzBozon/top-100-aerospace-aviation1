import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

// Issue 44's results, read from the one reading the platform publishes.
//
// The order is not computed in the browser. It is taken from getIssueStandings, which
// scores through the same shared module the operator's monitor does — so the issue, the
// register and the spreadsheet a Fellow downloads can never disagree about who is fifth.
// What arrives is a hundred places per edition: a position, a name and a face, and nothing
// behind them. Weights never cross that boundary.
//
// The endpoint holds the reading for a few minutes at a time, so a reader turning pages
// does not re-take it, and neither does the second reader after them.

const EMPTY = { overall: [], women: [], men: [] };

const metaOf = (editions, totals) => {
  const overall = editions?.overall || [];
  return {
    overall: overall.length,
    women: editions?.women?.length || 0,
    men: editions?.men?.length || 0,
    // The size of the field the hundred were drawn from, not the size of the hundred.
    field: totals?.overall || 0,
    countries: new Set(overall.map((row) => row.country).filter(Boolean)).size,
    portraits: overall.filter((row) => row.avatar_url).length,
    claimed: overall.filter((row) => row.claimed).length,
  };
};

async function loadVolume() {
  const res = await base44.functions.invoke('getIssueStandings', {}).catch((error) => {
    throw new Error(error?.message || 'The measurement could not be read.');
  });
  const data = res?.data || res;
  if (!data || data.error) throw new Error(data?.error || 'The measurement could not be read.');
  const editions = data.editions || EMPTY;
  return { editions, meta: metaOf(editions, data.totals) };
}

let cache = { status: 'idle', editions: null, meta: null, error: null };
let inflight = null;

function startLoad() {
  if (inflight) return inflight;
  cache = { status: 'loading', editions: null, meta: null, error: null };
  inflight = loadVolume()
    .then(({ editions, meta }) => {
      cache = { status: 'ready', editions, meta, error: null };
      return { editions, meta };
    })
    .catch((error) => {
      cache = { status: 'error', editions: null, meta: null, error };
      throw error;
    })
    .finally(() => { inflight = null; });
  return inflight;
}

export function resetVolumeCache() {
  cache = { status: 'idle', editions: null, meta: null, error: null };
  inflight = null;
}

export default function useIssueStandings() {
  const [snapshot, setSnapshot] = useState(cache);

  useEffect(() => {
    let alive = true;

    if (cache.status === 'ready') {
      setSnapshot(cache);
      return undefined;
    }

    startLoad()
      .then(({ editions, meta }) => {
        if (alive) setSnapshot({ status: 'ready', editions, meta, error: null });
      })
      .catch((error) => {
        if (alive) setSnapshot({ status: 'error', editions: null, meta: null, error });
      });

    return () => { alive = false; };
  }, []);

  return {
    editions: snapshot.editions,
    meta: snapshot.meta,
    loading: snapshot.status === 'idle' || snapshot.status === 'loading',
    error: snapshot.error,
    reload: () => { resetVolumeCache(); setSnapshot(cache); startLoad().catch(() => {}); },
  };
}