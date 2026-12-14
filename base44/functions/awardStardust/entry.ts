import { createClientFromRequest } from 'npm:@base44/sdk@0.5.0';
import { grantStardust } from '../../shared/stardust.ts';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  if (!(await base44.auth.isAuthenticated())) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const user = await base44.auth.me();
    if (!user) {
      return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 });
    }

    const { action_type } = await req.json();

    if (!action_type) {
      return new Response(JSON.stringify({ error: 'Missing required parameter: action_type.' }), { status: 400 });
    }

    // One grant per action type per day. A reward is paid for an action, not per call,
    // so repeating the request cannot mint stardust.
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    const priorPage = await base44.asServiceRole.entities.RewardGrant.filter(
      { user_id: user.id, reason_code: String(action_type).toUpperCase() },
      '-granted_at',
      50
    );
    const priorRows = Array.isArray(priorPage) ? priorPage : (priorPage?.items || []);
    const alreadyToday = priorRows.some(
      (g) => new Date(g.granted_at || g.created_date).getTime() >= dayStart.getTime()
    );
    if (alreadyToday) {
      return new Response(JSON.stringify({
        success: true,
        stardust_awarded: 0,
        message: 'This action has already been rewarded today.',
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const result = await grantStardust(base44.asServiceRole, {
      user_id: user.id,
      action_type,
      multiplier: 1
    });

    return new Response(JSON.stringify({
      success: true,
      stardust_awarded: result.points_awarded,
      new_total: result.new_total,
      message: result.message,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in awardStardust function:', error);
    return new Response(JSON.stringify({ error: 'An internal server error occurred.', details: error.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
    });
  }
});