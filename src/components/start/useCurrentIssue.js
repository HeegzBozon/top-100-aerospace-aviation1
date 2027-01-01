import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

// The issue the house opens on.
//
// The publication is the front of the app now, so three surfaces ask the same question at
// once — the plate, the opening card and the title screen — and every one of them needs the
// same record before it can print the cover. One module-level promise answers all three:
// the first caller fetches, the rest wait on it, and a record that has already answered is
// never asked for again in the same session.
export const CURRENT_ISSUE_NUMBER = 44;

let cached = null;
let pending = null;

function load() {
  if (cached) return Promise.resolve(cached);
  if (!pending) {
    pending = base44.entities.MagazineIssue
      .filter({ issue_number: CURRENT_ISSUE_NUMBER }, { limit: 1 })
      .then((page) => {
        const items = Array.isArray(page) ? page : page?.items || [];
        cached = items[0] || null;
        pending = null;
        return cached;
      })
      .catch(() => {
        pending = null;
        return null;
      });
  }
  return pending;
}

export default function useCurrentIssue() {
  const [state, setState] = useState(() =>
    cached
      ? { issue: cached, loading: false, failed: false }
      : { issue: null, loading: true, failed: false },
  );

  useEffect(() => {
    if (cached) return undefined;
    let alive = true;
    load().then((issue) => {
      if (!alive) return;
      setState({ issue, loading: false, failed: !issue });
    });
    return () => {
      alive = false;
    };
  }, []);

  return state;
}

// The facts a cover plate prints, composed in one place so the plate, the opening card and
// the desk all say the same thing about the same issue — and so a record that has not
// answered yet still prints the house's own line rather than a blank.
export function issueFacts(issue) {
  return {
    title: issue?.title || "TOP 100 Aerospace & Aviation 2026",
    kicker: issue?.cover_kicker || "Season IV · Volume VIII · Issue #44",
    subtitle: issue?.subtitle || "Three editions, one register",
    cover: issue?.cover_image_url || null,
    credits: issue?.cover_credits || null,
  };
}