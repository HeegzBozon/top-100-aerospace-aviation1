import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { resolveCohorts } from '../../shared/votingWindow.ts';
import { resolveSeededBallots } from '../../shared/ballotSeed.ts';
import { listPool } from '../../shared/ballotMeasurement.ts';
import {
  eloFromMarks,
  listMarks,
  listSavedBallots,
  membershipsOf,
  scoreStandings,
  segmentOf,
  tallyBorda,
} from '../../shared/selectionReading.ts';

// The published result of the current cycle: the top hundred of each edition, in the order
// the ledger holds. Public by design, because the issue is a publication and a reader
// should not have to be on staff to read it.
//
// The order is not computed here. It is computed by shared/selectionReading.ts, the same
// module the operator's monitor scores with, so the issue and the spreadsheet a Fellow
// downloads can never disagree about who is fifth.
//
// What leaves this function is a position, a name and a face. No weight, no coefficient
// and no per-mark detail crosses the boundary: a band is visible, a formula never is.

const PUBLISHED = 100;

// The reading is expensive to take — every live mark, every saved ballot, the whole pool —
// and it only changes when someone casts. A short-lived cache in the isolate keeps a busy
// surface from taking it once per reader.
const TTL_MS = 5 * 60 * 1000;
let cache: { at: number; data: any } | null = null;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const service = base44.asServiceRole;

    if (cache && Date.now() - cache.at < TTL_MS) {
      return Response.json({ ...cache.data, cached: true });
    }

    const { cohorts, open } = await resolveCohorts(service);

    // The same scope the monitor reads: the open cohorts, or — before anything opens —
    // the current ones. Archived editions hold immutable pools and never weigh in.
    const liveIds = (open.length ? open : cohorts.filter((c) => c.status !== 'archived')).map((c) => c.id);
    if (!liveIds.length) {
      return Response.json({ success: true, editions: { overall: [], women: [], men: [] }, totals: { overall: 0, women: 0, men: 0 } });
    }

    const labelById: Record<string, string> = {};
    cohorts.forEach((c: any) => { labelById[c.id] = c.cohort_label || c.name; });
    const scopedCohorts = cohorts.filter((c: any) => liveIds.includes(c.id));
    const seasonQuery = { season_id: { $in: liveIds } };

    const [nominees, marks, ballots, drafts] = await Promise.all([
      listPool(service, liveIds),
      listMarks(service, { ...seasonQuery, is_test: { $ne: true } }),
      listSavedBallots(service, seasonQuery),
      resolveSeededBallots(service, scopedCohorts).catch(() => []),
    ]);

    // A draft is never a vote, but the projection reads it as if it were: the field is
    // ordered by the ballots in hand, cast and seeded, so the issue is meaningful before
    // the first ballot is filed.
    const projected = tallyBorda([
      ...ballots.map((b: any) => b.ballot),
      ...drafts.map((d: any) => d.nominee_ids),
    ]);
    const baseline = eloFromMarks(marks);

    const scoped = (nominees || []).filter((n: any) => {
      const ids = [n.season_id, ...(n.season_ids || [])].filter(Boolean);
      return ids.some((id: string) => liveIds.includes(id));
    });

    const rows = scoped.map((n: any) => {
      const labels = membershipsOf(n, labelById);
      return {
        id: n.id,
        name: n.name || 'Fellow',
        title: n.title || n.professional_role || null,
        company: n.company || n.organization || null,
        country: n.country || null,
        industry: n.industry || null,
        avatar_url: n.avatar_url || n.photo_url || null,
        claimed: n.claim_status === 'approved',
        segment: segmentOf(labels),
        elo: baseline.ratings.get(n.id) || 1200,
        borda_projected: projected.get(n.id) || 0,
        holistic: n.holistic_score || 0,
      };
    });

    const standings = scoreStandings(rows);

    // A hundred places, numbered within the edition being read. The order is the field's
    // order — the women's hundred is the women of the one order, not a second scoring —
    // and field_position carries where that Fellow stands in the whole field.
    const cut = (list: any[]) =>
      list.slice(0, PUBLISHED).map((row, index) => ({
        id: row.id,
        name: row.name,
        title: row.title,
        company: row.company,
        country: row.country,
        industry: row.industry,
        avatar_url: row.avatar_url,
        claimed: row.claimed,
        position: index + 1,
        field_position: row.position,
      }));

    const women = standings.filter((r) => r.segment === 'women');
    const men = standings.filter((r) => r.segment === 'men');

    const data = {
      success: true,
      generated_at: new Date().toISOString(),
      published: PUBLISHED,
      editions: { overall: cut(standings), women: cut(women), men: cut(men) },
      totals: { overall: standings.length, women: women.length, men: men.length },
    };

    cache = { at: Date.now(), data };
    return Response.json(data);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}