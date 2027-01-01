import { ArrowRight, BookOpen, Newspaper } from "lucide-react";
import { Link } from "react-router-dom";
import IssueCoverPlate from "@/components/start/IssueCoverPlate";
import { issueFacts } from "@/components/start/useCurrentIssue";
import { ISSUE_FIELD_OPTION, ISSUE_OPTION, NEWSSTAND_OPTION } from "@/components/start/startMenuConfig";
import {
  PRIMARY_CTA_CLASS,
  PRIMARY_CTA_STYLE,
  QUIET_KEY_CLASS,
  QUIET_KEY_STYLE,
} from "@/components/start/issueActions";

// What the desk opens on: the issue, standing on the cover.
//
// The masthead is still the house's — it is the same title the book prints — but the thing
// being offered is the volume itself: the issue's own stamp above it, the cover standing at
// the right with its credit line under it, and one struck key that opens the reader. The
// field reading and the newsstand stand beside that key as the quieter ways in, so the whole
// of the press is one press away rather than three screens deep.
export default function DesktopIssueLead({ issue, loading }) {
  const facts = issueFacts(issue);
  const credits = facts.credits;

  return (
    <div className="grid items-center gap-12 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:gap-16 lg:pt-12">
      <div className="ds-rise" style={{ animationDelay: "90ms" }}>
        <p className="flex items-center gap-4 text-[9.5px] font-bold uppercase tracking-[0.42em] text-editorial-gold">
          {loading ? "Opening the issue" : facts.kicker}
          <span
            className="h-px w-14"
            style={{ background: "linear-gradient(90deg, rgb(var(--editorial-gold-rgb) / 0.7), transparent)" }}
          />
        </p>

        <h1 className="ds-metal mt-5 font-heading text-[clamp(3.4rem,5.4vw,6rem)] leading-[0.84] tracking-[-0.02em]">
          TOP 100
        </h1>

        <p className="mt-3 text-[clamp(0.72rem,0.95vw,0.95rem)] font-bold uppercase tracking-[0.44em] text-editorial-cream/70">
          Aerospace &amp; Aviation
        </p>

        <p className="mt-6 max-w-xl font-heading text-[clamp(1.05rem,1.5vw,1.55rem)] italic leading-snug text-editorial-cream/85">
          {facts.subtitle}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to={ISSUE_OPTION.to}
            data-hh-key={ISSUE_OPTION.key}
            className={`${PRIMARY_CTA_CLASS} h-[50px] px-8 text-[11px] tracking-[0.22em]`}
            style={PRIMARY_CTA_STYLE}
          >
            Start reading
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            to={ISSUE_FIELD_OPTION.to}
            data-hh-key={ISSUE_FIELD_OPTION.key}
            className={`${QUIET_KEY_CLASS} h-[50px] px-5 text-[10px] tracking-[0.2em]`}
            style={QUIET_KEY_STYLE}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Field reading
          </Link>

          <Link
            to={NEWSSTAND_OPTION.to}
            data-hh-key={NEWSSTAND_OPTION.key}
            className={`${QUIET_KEY_CLASS} h-[50px] px-5 text-[10px] tracking-[0.2em]`}
            style={QUIET_KEY_STYLE}
          >
            <Newspaper className="h-3.5 w-3.5" />
            Newsstand
          </Link>
        </div>

        <div className="mt-7 flex items-center gap-4">
          <span
            className="h-px w-20 shrink-0"
            style={{ background: "linear-gradient(90deg, rgb(var(--editorial-copper-rgb)), rgb(var(--editorial-gold-rgb)))" }}
          />
          <p className="font-heading text-[14.5px] italic tracking-[0.015em] text-editorial-cream/60">
            Higher, Further, Faster.
          </p>
        </div>
      </div>

      <figure className="ds-rise mx-auto w-full max-w-[340px]" style={{ animationDelay: "220ms" }}>
        <Link
          to={ISSUE_OPTION.to}
          aria-label={`Open ${facts.title}`}
          className="block rounded-[5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-editorial-gold/70"
        >
          <IssueCoverPlate facts={facts} variant="standing" />
        </Link>

        {/* The cover's own credit: the photograph is the issue's, and it is named the way a
            cover names it rather than left as an unattributed picture. */}
        {credits?.subject || credits?.photographer ? (
          <figcaption className="mt-3 text-[9px] leading-relaxed tracking-[0.06em] text-editorial-cream/45">
            {credits?.subject ? <span className="block">{credits.subject}</span> : null}
            {credits?.photographer ? (
              <span className="mt-1 block uppercase tracking-[0.2em] text-editorial-cream/35">
                {credits.photographer}
              </span>
            ) : null}
          </figcaption>
        ) : null}
      </figure>
    </div>
  );
}