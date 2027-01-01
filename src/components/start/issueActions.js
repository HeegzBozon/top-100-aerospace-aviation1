// The keys the publication is opened with, shared by the phone's title screen, the desk's
// cover and the opening card — one family of controls on all three, so the way into the
// issue looks and behaves the same wherever a reader meets it.
//
// The primary is struck in the house metal: cream turning to rose gold turning to copper,
// with navy ink on it, because it is the one thing on the surface the reader is being asked
// to do. The quiet keys beside it are outlined in rose gold, which carries AA on navy.
export const PRIMARY_CTA_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-full font-bold uppercase text-editorial-navy transition-transform duration-200 hover:brightness-105 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-editorial-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-editorial-navy";

export const PRIMARY_CTA_STYLE = {
  background:
    "linear-gradient(135deg, rgb(var(--editorial-cream-rgb)) 0%, rgb(var(--editorial-gold-rgb)) 54%, rgb(var(--editorial-copper-rgb)) 100%)",
  boxShadow: "0 16px 32px -16px rgb(var(--editorial-gold-rgb) / 0.85)",
};

export const QUIET_KEY_CLASS =
  "inline-flex items-center justify-center gap-1.5 rounded-full border font-bold uppercase transition-colors duration-200 hover:bg-editorial-cream/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-editorial-gold/60";

export const QUIET_KEY_STYLE = {
  borderColor: "rgb(var(--editorial-gold-rgb) / 0.42)",
  color: "rgb(var(--editorial-gold-rgb) / 0.95)",
};