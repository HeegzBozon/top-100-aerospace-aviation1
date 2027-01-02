import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import { base44 } from "@/api/base44Client";
import { hourPhase, isReturningVisitor, markVisit, pickHint } from "./appOpening";
import AdminQuickActions from "@/components/start/AdminQuickActions";
import CoverArt from "@/components/magazine/CoverArt";
import { COVER_ART, COVER_SKY, useVolumePortraits } from "@/components/magazine/coverArt";
import useCurrentIssue, { issueFacts } from "@/components/start/useCurrentIssue";
import { ISSUE_OPTION } from "@/components/start/startMenuConfig";
import { PRIMARY_CTA_CLASS, PRIMARY_CTA_STYLE } from "@/components/start/issueActions";

// The opening card.
//
// It used to greet the visitor and hand them a menu. The house is opened by its publication,
// so the card is now the cover of the current issue: the volume's own stamp, the masthead
// over the cover photograph, one struck key that starts reading, and — for whoever would
// rather walk in — the way to the title screen. Any tap still takes the card away, so it
// never stands between a reader and the app.
const LOGO = "/brand/top100-mark-128.png";
const SEQUENCE_MS = 4400;
const DEPART_MS = 740;

export default function AppSplash() {
  const navigate = useNavigate();
  const [phase] = useState(() => hourPhase());
  const [hint] = useState(() => pickHint());
  const { issue } = useCurrentIssue();
  const facts = issueFacts(issue);
  const { portraits, failed } = useVolumePortraits();
  // Read before the visit is marked, so a first visit is never greeted as a return.
  const [who, setWho] = useState(() => ({ back: false, first: "" }));
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  const close = useCallback(() => setLeaving(true), []);
  const startReading = useCallback(() => {
    // The card is spent the moment the book is asked for: BootSequence retires the opening
    // on the route change, so the reader is never handed a menu on the way to the issue.
    navigate(ISSUE_OPTION.to);
  }, [navigate]);

  // A welcome, and the first mark this device leaves.
  useEffect(() => {
    const returning = isReturningVisitor();
    setWho((prev) => ({ ...prev, back: returning }));
    markVisit();
    // The static card in index.html has been on screen since the document arrived.
    // This card is now painted over it, so the handover can be made.
    document.getElementById("boot-shell")?.remove();
    let cancelled = false;
    base44.auth
      .me()
      .then((me) => {
        if (cancelled) return;
        const first = (me?.full_name || "").split(" ")[0];
        setWho({ back: true, first });
      })
      .catch(() => {
        // A visitor: the card stays impersonal.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(close, SEQUENCE_MS);
    return () => window.clearTimeout(timer);
  }, [close]);

  useEffect(() => {
    if (!leaving) return undefined;
    const timer = window.setTimeout(() => setGone(true), DEPART_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  if (gone) return null;

  const stamp = moment().format("ddd D MMM · HH:mm");

  return (
    <div
      className={`as-frame ${leaving ? "as-depart" : ""}`}
      style={{ background: phase.sky }}
      role="status"
      aria-label={`${facts.kicker}. Start reading the issue.`}
    >
      {/* The cover itself, full bleed: the card IS the issue being handed over. */}
      {facts.cover ? (
        <CoverArt
          image={failed ? COVER_ART : COVER_SKY}
          portraits={portraits}
          variant="splash"
          className="as-veil"
        />
      ) : null}

      {/* The house's navy over it, deep at the head and the foot and thinnest across the
          middle, so the type holds wherever the photograph is light. */}
      <div
        className="as-veil pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(178deg, rgb(var(--editorial-navy-rgb) / 0.86) 0%, rgb(var(--editorial-navy-rgb) / 0.14) 46%, rgb(var(--editorial-navy-rgb) / 0.94) 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: "inset 0 0 130px rgb(var(--editorial-navy-rgb) / 0.70)" }}
      />

      {/* Any tap enters */}
      <button
        type="button"
        onClick={close}
        aria-label="Skip the opening"
        className="absolute inset-0 z-10 cursor-default"
      />

      {/* The operator's key, in the corner of the plate: drawn for an admin alone, and
          taking the card away with it as it opens the surface it was asked for. */}
      <div className="pointer-events-auto absolute right-5 top-16 z-40 md:right-12 md:top-28">
        <AdminQuickActions variant="desk" onNavigate={close} />
      </div>

      <div className="pointer-events-none relative z-20 flex h-full flex-col justify-between px-7 py-8 md:px-16 md:py-14">
        <div className="as-mark flex items-center gap-3">
          <img src={LOGO} alt="" className="h-8 w-8 object-contain md:h-10 md:w-10" />
          <span className="text-[9px] font-bold uppercase tracking-[0.34em] text-editorial-gold">
            TOP 100 Aerospace &amp; Aviation
          </span>
          <span className="ml-auto text-[8px] font-bold uppercase tracking-[0.3em] text-editorial-cream/40">
            MMXXVI
          </span>
        </div>

        <div className="max-w-2xl">
          <p
            className="as-rise text-[9px] font-bold uppercase tracking-[0.34em] text-editorial-gold"
            style={{ animationDelay: "0.35s" }}
          >
            {facts.kicker}
          </p>

          <div
            className="as-rule mt-4 h-px w-36 md:w-64"
            style={{
              background:
                "linear-gradient(90deg, rgb(var(--editorial-copper-rgb)), rgb(var(--editorial-gold-rgb)) 58%, transparent)",
            }}
          />

          <h1
            className="as-title mt-5 font-heading text-[2.5rem] leading-[0.94] tracking-[-0.01em] text-editorial-cream md:text-7xl"
          >
            TOP 100
          </h1>

          <p className="mt-2.5 text-[9px] font-bold uppercase tracking-[0.34em] text-editorial-cream/70 md:text-[11px]">
            Aerospace &amp; Aviation
          </p>

          <p className="as-rise mt-4 max-w-xl font-heading text-[15px] italic leading-snug text-editorial-cream/85 md:text-xl">
            {facts.subtitle}
          </p>

          {/* The one thing the card asks for, and the way to the title screen for whoever
              would rather walk in than read. */}
          <div
            className="as-rise pointer-events-auto mt-6 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "1.1s" }}
          >
            <button
              type="button"
              onClick={startReading}
              className={`${PRIMARY_CTA_CLASS} h-12 px-7 text-[10.5px] tracking-[0.22em] md:h-[52px] md:px-9 md:text-[11.5px]`}
              style={PRIMARY_CTA_STYLE}
            >
              Start reading
            </button>

            <button
              type="button"
              onClick={close}
              className="inline-flex h-12 items-center px-2 text-[9px] font-bold uppercase tracking-[0.26em] text-editorial-cream/60 transition-colors hover:text-editorial-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-editorial-gold/60 md:h-[52px] md:text-[10px]"
            >
              Enter the house
            </button>
          </div>

          {who.back && who.first ? (
            <p
              className="as-rise mt-4 text-[8.5px] font-bold uppercase tracking-[0.3em] text-editorial-gold/85"
              style={{ animationDelay: "1.6s" }}
            >
              Welcome back, {who.first}
            </p>
          ) : null}
        </div>

        <div>
          <div className="h-px w-full bg-editorial-cream/15">
            <div
              className="as-hair h-px w-full"
              style={{
                background:
                  "linear-gradient(90deg, rgb(var(--editorial-copper-rgb)), rgb(var(--editorial-gold-rgb)))",
                animationDuration: `${SEQUENCE_MS}ms`,
              }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between gap-4 text-[8px] font-bold uppercase tracking-[0.3em] text-editorial-cream/50">
            <span className="as-rise" style={{ animationDelay: "2.2s" }}>
              {hint}
            </span>
            <span>{stamp}</span>
          </div>
        </div>
      </div>

      {/* The dissolve: the projector hands the frame over to the app's own surface */}
      {leaving ? (
        <div
          className="as-handoff pointer-events-none absolute inset-0 z-30"
          style={{ background: "rgb(var(--editorial-cream-rgb))" }}
        />
      ) : null}
    </div>
  );
}