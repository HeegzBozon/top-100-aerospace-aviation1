import { ArrowRight, BookOpen, Newspaper } from "lucide-react";
import { Link } from "react-router-dom";
import IssueCoverPlate from "./IssueCoverPlate";
import { issueFacts } from "./useCurrentIssue";
import { ISSUE_FIELD_OPTION, ISSUE_OPTION, NEWSSTAND_OPTION } from "./startMenuConfig";
import {
  PRIMARY_CTA_CLASS,
  PRIMARY_CTA_STYLE,
  QUIET_KEY_CLASS,
  QUIET_KEY_STYLE,
} from "./issueActions";

// What the phone opens on: the issue itself.
//
// A visitor arriving here is not asked which program they would like — the publication is
// the front of the house, so it is the first thing on the glass, with one key that opens it.
// The cover is laid wide rather than standing, because a full cover would take the whole
// picture and push the way in below the fold; the field reading and the newsstand stand
// under it as the two quieter ways in, and the program menu follows underneath.
export default function StartIssueLead({ issue, loading, selectedKey }) {
  const facts = issueFacts(issue);
  const selected = selectedKey === ISSUE_OPTION.key;

  return (
    <section aria-label="The current issue" className="mt-3 shrink-0">
      <div className="flex items-baseline justify-between gap-2">
        <p className="truncate text-[8px] font-bold uppercase tracking-[0.24em] text-editorial-gold/90">
          {loading ? "Opening the issue" : facts.kicker}
        </p>
        <p className="shrink-0 text-[8px] font-bold uppercase tracking-[0.2em] text-editorial-cream/40">
          Free to read
        </p>
      </div>

      <Link
        to={ISSUE_OPTION.to}
        aria-label={`Open ${facts.title}`}
        className="mt-2 block rounded-[5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-editorial-gold/70"
      >
        <IssueCoverPlate facts={facts} variant="banner" />
      </Link>

      <p className="mt-2.5 font-heading text-[15px] italic leading-snug text-editorial-cream/85">
        {facts.subtitle}
      </p>

      {/* The one thing the surface is asking for. It is the whole width of the glass and a
          thumb high, because it is the door the publication is opened by. */}
      <Link
        to={ISSUE_OPTION.to}
        data-hh-key={ISSUE_OPTION.key}
        aria-current={selected ? "true" : undefined}
        className={`${PRIMARY_CTA_CLASS} mt-2.5 h-11 w-full text-[10px] tracking-[0.2em]`}
        style={{
          ...PRIMARY_CTA_STYLE,
          ...(selected
            ? { boxShadow: "0 0 0 1px rgb(var(--editorial-gold-rgb) / 0.85), 0 16px 32px -16px rgb(var(--editorial-gold-rgb) / 0.9)" }
            : null),
        }}
      >
        Start reading
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>

      <div className="mt-1.5 flex gap-1.5">
        <Link
          to={ISSUE_FIELD_OPTION.to}
          data-hh-key={ISSUE_FIELD_OPTION.key}
          aria-current={selectedKey === ISSUE_FIELD_OPTION.key ? "true" : undefined}
          className={`${QUIET_KEY_CLASS} h-8 flex-1 text-[8px] tracking-[0.16em]`}
          style={QUIET_KEY_STYLE}
        >
          <BookOpen className="h-3 w-3" />
          Field reading
        </Link>
        <Link
          to={NEWSSTAND_OPTION.to}
          data-hh-key={NEWSSTAND_OPTION.key}
          aria-current={selectedKey === NEWSSTAND_OPTION.key ? "true" : undefined}
          className={`${QUIET_KEY_CLASS} h-8 flex-1 text-[8px] tracking-[0.16em]`}
          style={QUIET_KEY_STYLE}
        >
          <Newspaper className="h-3 w-3" />
          Newsstand
        </Link>
      </div>
    </section>
  );
}