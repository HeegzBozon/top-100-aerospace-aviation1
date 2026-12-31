// The published order of a measured field.
//
// One definition, used twice: the published edition page (useTop100WomenNominees) and the
// publication itself (Issue 44). A field is ordered by the standing its members already
// hold, with the ranked-choice tally folded in where ballots exist. Where no ballot has
// been cast — the ordinary state of a season in progress — the order is the field's own
// standing, unchanged, which is why this must be one function rather than two.
//
// Nothing here returns a weight. The combination below is the platform's published
// arithmetic and is never printed on a surface: a reader is given an order, never a formula.

export function deriveStandingsRows(pool) {
  return pool
    .map((n) => ({
      nomineeId: n.id,
      nomineeName: n.name,
      avatarUrl: n.avatar_url || n.photo_url || null,
      title: n.title || n.professional_role || '',
      company: n.company || n.organization || '',
      country: n.country || null,
      aura: Math.round(n.aura_score || n.starpower_score || n.elo_rating || 0),
      elo_rating: n.elo_rating || 1200,
    }))
    .sort((a, b) => b.aura - a.aura);
}

// The field in its published order. `tally` is the aggregate ballot reading for the same
// pool (or for every pool it draws from), keyed by nominee id.
export function combineStandings({ pool, tally }) {
  const standingsRows = deriveStandingsRows(pool);
  const rows = Array.isArray(tally?.rows) ? tally.rows : [];
  const scoreMap = {};

  standingsRows.forEach((nominee) => {
    scoreMap[nominee.nomineeId] = {
      nomineeId: nominee.nomineeId,
      bordaScore: 0,
      totalVotes: 0,
      firstChoiceVotes: 0,
    };
  });

  rows.forEach((row) => {
    const entry = scoreMap[row.nominee_id];
    if (!entry) return;
    entry.bordaScore += row.borda_score || 0;
    entry.totalVotes += row.total_votes || 0;
    entry.firstChoiceVotes += row.first_choice_votes || 0;
  });

  const rcvResults = Object.values(scoreMap)
    .filter((nominee) => nominee.totalVotes > 0)
    .sort((a, b) => b.bordaScore - a.bordaScore)
    .map((nominee, index) => ({ ...nominee, rcvRank: index + 1 }));

  const rcvMap = new Map(rcvResults.map((nominee) => [nominee.nomineeId, nominee]));
  const maxAura = Math.max(...standingsRows.map((nominee) => nominee.aura || 0), 1);
  const maxBorda = Math.max(...rcvResults.map((nominee) => nominee.bordaScore || 0), 1);

  const combined = standingsRows
    .map((nominee, index) => {
      const rcvInfo = rcvMap.get(nominee.nomineeId) || { bordaScore: 0, rcvRank: null };
      const normalizedAura = ((nominee.aura || 0) / maxAura) * 100;
      const normalizedRcv = (rcvInfo.bordaScore / maxBorda) * 100;

      return {
        id: nominee.nomineeId,
        name: nominee.nomineeName,
        avatar_url: nominee.avatarUrl,
        title: nominee.title,
        company: nominee.company,
        country: nominee.country,
        aura_score: nominee.aura,
        elo_rating: nominee.elo_rating,
        borda_score: rcvInfo.bordaScore,
        combinedScore: normalizedAura * 0.5 + normalizedRcv * 0.5,
        auraRank: index + 1,
        rcvRank: rcvInfo.rcvRank,
      };
    })
    .sort((a, b) => b.combinedScore - a.combinedScore);

  combined.forEach((nominee, index) => { nominee.finalRank = index + 1; });

  return combined;
}