import { cn } from "@/lib/utils";
import CoverArt from "@/components/magazine/CoverArt";
import { COVER_ART, COVER_SKY, useVolumePortraits } from "@/components/magazine/coverArt";

// The cover, as the plate the house hands a reader.
//
// It is the same object on every surface that opens on the issue: the printed cover seated
// in a copper hairline with the light falling on it. `banner` lays it wide in the glass of a
// phone, where a full cover would take the whole screen and leave the way in below the fold;
// `standing` stands it upright on a desk, the way a copy is set down beside the reader.
//
// No type is printed over the picture: the cover carries its own masthead, and a stamp laid
// across it would fight the cover it is supposed to hand over. The issue's own line is set
// beside the plate, by whichever surface is holding it.
export default function IssueCoverPlate({ facts, variant = "banner", className = "" }) {
  const { portraits, failed } = useVolumePortraits();
  const shape = variant === "standing" ? "aspect-[3/4] w-full" : "aspect-[16/9] w-full";

  return (
    <div
      className={cn("relative overflow-hidden rounded-[5px]", shape, className)}
      style={{
        background:
          "linear-gradient(168deg, rgb(var(--editorial-navy-rgb)) 0%, rgb(var(--editorial-navy-rgb) / 0.82) 100%)",
        boxShadow:
          "inset 0 0 0 1px rgb(var(--editorial-copper-rgb) / 0.6), 0 18px 38px -18px rgba(3,6,13,0.85)",
      }}
    >
      {facts.cover ? (
        /* The same composed plate the book prints: the photograph, and the volume's hundred
           standing in it. One component draws both, so the cover a reader is handed on the
           title screen is the cover they then open. */
        <CoverArt
          image={failed ? COVER_ART : COVER_SKY}
          portraits={portraits}
          variant={variant === "standing" ? "standing" : "banner"}
        />
      ) : (
        /* A cover that has not answered yet is still a cover: the house's own plate, set
           rather than left blank, so the surface never reads as a broken image. */
        <div className="flex h-full w-full flex-col justify-between p-3 md:p-5">
          <span
            className="h-px w-10 md:w-16"
            style={{ background: "linear-gradient(90deg, rgb(var(--editorial-copper-rgb)), rgb(var(--editorial-gold-rgb)) 58%, transparent)" }}
          />
          <div>
            <p className="font-heading text-[clamp(1rem,2.2vw,1.9rem)] leading-none text-editorial-cream">
              TOP 100
            </p>
            <p className="mt-1.5 text-[7px] font-bold uppercase tracking-[0.3em] text-editorial-cream/55 md:text-[9px]">
              Aerospace &amp; Aviation
            </p>
          </div>
        </div>
      )}
    </div>
  );
}