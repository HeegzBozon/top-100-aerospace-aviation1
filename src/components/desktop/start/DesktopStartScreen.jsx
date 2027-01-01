import StartMetaRow from "@/components/start/StartMetaRow";
import TitleCardQr from "@/components/start/TitleCardQr";
import DesktopStartSky from "./DesktopStartSky";
import DesktopStartRail from "./DesktopStartRail";
import DesktopIssueLead from "./DesktopIssueLead";
import DesktopCyclePanel from "./DesktopCyclePanel";
import DesktopSurfaceIndex from "./DesktopSurfaceIndex";
import "../deskTitle.css";

// What a desk opens on. The phone gets the glass; the desk gets the cover: the hour's sky
// over the whole plate, the issue's stamp and its cover standing at the right, one struck
// key that opens the reader, the cycle read as instrument figures underneath, and the
// program menu listed below that. The publication leads; the menu is still the menu.
export default function DesktopStartScreen({
  user = null,
  phase,
  status,
  onRetry,
  menuItems,
  signedIn,
  voteLive,
  vote,
  notifyOpen,
  onNotifyChange,
  issue = null,
  issueLoading = false,
  adminActions = null,
}) {
  return (
    /* The plate is measured against the tube rather than the window: the cover fills
       exactly the picture it is printed on, and never leaves a scroll of empty sky
       under the last rule. */
    <div
      className="relative min-h-[calc(100vh-var(--imac-top)-var(--imac-bottom))] overflow-hidden"
      style={{ background: phase.sky }}
    >
      <DesktopStartSky phase={phase} />

      {/* The operator's key, held in the cover's top corner: drawn only for an admin. */}
      {adminActions && <div className="absolute right-6 top-6 z-30">{adminActions}</div>}

      <div className="relative mx-auto flex min-h-[calc(100vh-var(--imac-top)-var(--imac-bottom))] w-full max-w-[1180px] flex-col px-12 pb-32 pt-9 xl:px-16">
        <DesktopStartRail phase={phase} />
        <DesktopIssueLead issue={issue} loading={issueLoading} />
        <div className="mt-12">
          <DesktopCyclePanel
            status={status}
            onRetry={onRetry}
            signedIn={signedIn}
            voteLive={voteLive}
            vote={vote}
            notifyOpen={notifyOpen}
            onNotifyChange={onNotifyChange}
          />
        </div>
        <DesktopSurfaceIndex items={menuItems} />

        {/* The badge is pinned at the foot of the cover: printed at a size a camera reads
            across a desk, so the record is handed over by being scanned rather than by
            copying a name across. Tapping it opens it full screen. */}
        <div className="mt-auto flex items-end justify-between gap-8 pt-14">
          <div className="min-w-0 flex-1">
            <StartMetaRow />
          </div>
          <TitleCardQr user={user} variant="desk" />
        </div>
      </div>

    </div>
  );
}