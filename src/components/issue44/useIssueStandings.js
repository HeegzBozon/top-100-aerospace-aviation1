import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { mergeMap, canonicalId } from '@/lib/nomineeMerge';
import { combineStandings } from '@/lib/cohortStandings';

// The 2026 volume, read the way the published edition page reads its own: from openly
// readable collections, in the browser, with no operator gate in the way. The order comes
// from the same combination the edition uses, so the issue and the edition can never hold
// two different readings of one season.
//
// Three editions are resolved. Each cohort is measured as its own field, exactly as it is
// voted as its own pool; the overall reading is the three pools held together.

const VOTABLE = ['active', 'approved', 'winner', 'finalist'];

const poolQuery = (seasonId) => ({
  $or: [{ season_ids: seasonId }, { season_id: seasonId }],
  status: { $in: VOTABLE },
});

async function readPool(seasonId) {
  const res = await base44.entities.Nominee.filter(poolQuery(seasonId), { sort: '-updated_date', limit: 1000 });
  return Array.isArray(res) ? res : res.items || [];
}

async function readTally(seasonId) {
  const res = await base44.functions.invoke('getBordaTally', { season_id: seasonId }).catch(() => null);
  return res?.data || res || { rows: [] };
}

// One edition, resolved to canonical master records so a superseded duplicate never
// appears twice and never takes two places in the order.
function resolveEdition(rows, pool) {
  const merged = mergeMap(pool);
  const byId = new Map(pool.map((nominee) => [nominee.id, nominee]));
  const seen = new Set();
  const out = [];

  rows.forEach((row) => {
    const canonical = canonicalId(row.id, merged) || row.id;
    if (seen.has(canonical)) return;
    seen.add(canonical);
    const full = byId.get(canonical) || byId.get(row.id) || {};
    out.push({
      id: canonical,
      name: row.name || full.name || 'Fellow',
      title: full.title || full.professional_role || row.title || '',
      company: full.company || full.organization || row.company || '',
      country: full.country || row.country || '',
      industry: full.industry || '',
      avatar_url: full.avatar_url || full.photo_url || row.avatar_url || null,
      claimed: full.claim_status === 'approved',
    });
  });

  out.forEach((row, index) => { row.position = index + 1; });
  return out;
}

async function loadVolume() {
  const seasons = await base44.entities.Season.list('-created_date', 50);
  const open = (seasons || []).filter((season) => season.cohort_key);
  const pick = (key) => open.find((season) => season.cohort_key === key) || null;

  const women = pick('women');
  const men = pick('men');
  const angels = pick('angels');

  if (!women || !men) {
    throw new Error('The 2026 editions could not be resolved.');
  }

  const cohorts = { women, men, angels };
  const keys = Object.keys(cohorts).filter((key) => cohorts[key]);

  const pools = {};
  const tallies = {};
  await Promise.all(
    keys.map(async (key) => {
      pools[key] = await readPool(cohorts[key].id);
      tallies[key] = await readTally(cohorts[key].id);
    }),
  );

  // One tally for the whole field: a row is keyed by nominee, so the three readings fold
  // into one without ever counting a ballot twice.
  const allRows = keys.flatMap((key) => (Array.isArray(tallies[key]?.rows) ? tallies[key].rows : []));
  const wholeField = keys.flatMap((key) => pools[key]);

  const build = (pool, tally) => resolveEdition(combineStandings({ pool, tally }), pool);

  const editions = {
    women: build(pools.women, tallies.women),
    men: build(pools.men, tallies.men),
    overall: build(wholeField, { rows: allRows }),
  };

  return {
    editions,
    meta: {
      overall: editions.overall.length,
      women: editions.women.length,
      men: editions.men.length,
      countries: new Set(editions.overall.map((row) => row.country).filter(Boolean)).size,
      portraits: editions.overall.filter((row) => row.avatar_url).length,
      claimed: editions.overall.filter((row) => row.claimed).length,
    },
  };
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