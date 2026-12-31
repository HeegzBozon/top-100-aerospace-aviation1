import { useCallback, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

// A reader's own shelf: the Fellows they have kept from the issue.
//
// The record is the platform's Favorite entity, keyed to the signed-in reader, so a mark
// survives the machine it was made on. Nothing is kept in local storage: a shelf held only
// in a browser is a shelf lost with the browser.
//
// A visitor who is not signed in is told what a mark costs and given the platform's own
// sign-in, returning to the page they were reading rather than to a menu.

const asArray = (res) => (Array.isArray(res) ? res : res?.items || []);

export default function useIssueFavorites() {
  const [state, setState] = useState({ status: 'loading', email: null, ids: [] });

  useEffect(() => {
    let alive = true;

    base44.auth
      .me()
      .then(async (me) => {
        if (!me?.email) {
          if (alive) setState({ status: 'anon', email: null, ids: [] });
          return;
        }
        const rows = await base44.entities.Favorite
          .filter({ user_email: me.email, entity_type: 'Nominee' }, { sort: '-created_date', limit: 500 })
          .catch(() => []);
        if (alive) setState({ status: 'ready', email: me.email, ids: asArray(rows).map((row) => row.entity_id) });
      })
      .catch(() => {
        if (alive) setState({ status: 'anon', email: null, ids: [] });
      });

    return () => { alive = false; };
  }, []);

  const toggle = useCallback(async (nomineeId) => {
    if (!nomineeId) return;
    if (state.status === 'anon' || !state.email) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }

    const had = state.ids.includes(nomineeId);
    const next = had ? state.ids.filter((id) => id !== nomineeId) : [...state.ids, nomineeId];
    setState((prev) => ({ ...prev, ids: next }));

    try {
      if (had) {
        const rows = asArray(
          await base44.entities.Favorite.filter({
            user_email: state.email,
            entity_type: 'Nominee',
            entity_id: nomineeId,
          }),
        );
        await Promise.all(rows.map((row) => base44.entities.Favorite.delete(row.id)));
      } else {
        await base44.entities.Favorite.create({
          user_email: state.email,
          entity_type: 'Nominee',
          entity_id: nomineeId,
        });
      }
    } catch (error) {
      // The shelf is put back the way it was: a mark that did not reach the record is not
      // a mark, and a reader must never be told a Fellow was kept when they were not.
      setState((prev) => ({ ...prev, ids: state.ids }));
    }
  }, [state]);

  return {
    ids: state.ids,
    signedIn: state.status === 'ready',
    loading: state.status === 'loading',
    has: (id) => state.ids.includes(id),
    toggle,
  };
}