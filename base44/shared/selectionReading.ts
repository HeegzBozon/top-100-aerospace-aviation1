// One reading of the selection ledger.
//
// The operator's monitor and the published issue must never hold two different orders of
// the same field, so the scoring lives here once and both desks import it. The monitor
// reads it as a ledger, with every column it needs to audit a mark; the issue reads it as
// a result, with the position and nothing behind it. Neither invents its own arithmetic.
//
// What is returned is a position. What is never returned is a weight: the coefficients in
// scoreStandings stay in this file, and no caller can print them.

export const VOTABLE = ['active', 'approved', 'winner', 'finalist'];

export function normalise(values) {
  const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (!nums.length) return { min: 0, max: 0 };
  return { min: Math.min(...nums), max: Math.max(...nums) };
}

export function norm(value, range) {
  return range.max === range.min ? 0 : (value - range.min) / (range.max - range.min);
}

// Elo recomputed from the marks of one view alone, oldest first, everyone starting level.
// It is a reading, never a write: no figure from it reaches a Fellow's record.
export function eloFromMarks(marks) {
  const order = [...marks].sort((a, b) => new Date(a.created_date).getTime() - new Date(b.created_date).getTime());
  const ratings = new Map();
  const tally = new Map();
  const current = (id) => (ratings.has(id) ? ratings.get(id) : 1200);
  const bump = (id, won) => {
    const row = tally.get(id) || { wins: 0, losses: 0, appearances: 0 };
    row.appearances += 1;
    won ? (row.wins += 1) : (row.losses += 1);
    tally.set(id, row);
  };
  order.forEach((m) => {
    const w = m.winner_nominee_id;
    const l = m.loser_nominee_id;
    if (!w || !l) return;
    const rw = current(w);
    const rl = current(l);
    const expected = 1 / (1 + Math.pow(10, (rl - rw) / 400));
    const delta = Math.round(24 * (1 - expected));
    ratings.set(w, rw + delta);
    ratings.set(l, rl - delta);
    bump(w, true);
    bump(l, false);
  });
  return { ratings, tally };
}

// A ranked list, scored: first place is worth the most, and nothing below the hundredth
// name is worth anything at all.
export function tallyBorda(lists) {
  const scores = new Map();
  lists.forEach((list) => {
    (Array.isArray(list) ? list : []).forEach((id, index) => {
      const points = Math.max(0, 100 - index);
      if (points > 0) scores.set(id, (scores.get(id) || 0) + points);
    });
  });
  return scores;
}

// Which editions a nominee holds, not just the one the pointer names. A Fellow can sit in
// a women's edition and the overall field at once, so the memberships travel with the row
// and the segment is resolved once, from the memberships rather than the pointer.
export function membershipsOf(nominee, labelById) {
  const ids = [nominee?.season_id, ...(Array.isArray(nominee?.season_ids) ? nominee.season_ids : [])].filter(Boolean);
  return Array.from(new Set(ids.map((id) => labelById[id]).filter(Boolean)));
}

export function segmentOf(labels) {
  if (labels.some((label) => /women/i.test(label))) return 'women';
  // Read after women, and only as a whole word: "women" carries "men" inside it.
  if (labels.some((label) => /\bmen\b/i.test(label))) return 'men';
  return null;
}

// The order itself: three readings of the same field, combined, sorted, and numbered.
export function scoreStandings(rows) {
  const e = normalise(rows.map((r) => r.elo));
  const b = normalise(rows.map((r) => r.borda_projected));
  const h = normalise(rows.map((r) => r.holistic));

  return rows
    .map((r) => {
      const index = (0.4 * norm(r.elo, e) + 0.35 * norm(r.borda_projected, b) + 0.25 * norm(r.holistic, h)) * 100;
      return { ...r, combined_index: Math.round(index * 10) / 10 };
    })
    .sort((x, y) => y.combined_index - x.combined_index)
    .map((r, i) => ({ ...r, position: i + 1 }));
}

// Every mark in the view, not a page of them. The baseline is recomputed from the whole
// set, and a capped slice would score a different field than the one being read.
export async function listMarks(service, query) {
  const all = [];
  let cursor = null;
  let rounds = 0;
  while (rounds !== 8) {
    rounds += 1;
    const options = { sort: '-created_date', limit: 500 };
    if (cursor) options.cursor = cursor;
    const page = await service.entities.PairwiseVote.filter(query, options).catch(() => null);
    const items = page?.items || (Array.isArray(page) ? page : []);
    all.push(...items);
    if (!page?.has_more || !page?.next_cursor) break;
    cursor = page.next_cursor;
  }
  return all;
}

// Saved ballots, read to their end: the projected tally is built from every one of them.
export async function listSavedBallots(service, seasonQuery) {
  const all = [];
  let cursor = null;
  let rounds = 0;
  while (rounds !== 25) {
    rounds += 1;
    const options = { sort: '-created_date', limit: 200 };
    if (cursor) options.cursor = cursor;
    const page = await service.entities.RankedVote.filter(seasonQuery, options).catch(() => null);
    const items = page?.items || (Array.isArray(page) ? page : []);
    all.push(...items);
    if (!page?.has_more || !page?.next_cursor) break;
    cursor = page.next_cursor;
  }
  return all;
}