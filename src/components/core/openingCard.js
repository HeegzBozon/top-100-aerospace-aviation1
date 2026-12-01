// The opening card, and the links that already know where they are going.
//
// Every load opens the way a game opens: the Colony plate with Start and the Main
// Menu, then the title card. That is right for someone arriving at the house. It is
// wrong for a promoted link: /vote is sent to a person in a post or a message, and its
// whole promise is that it lands on the ballot. Standing the plate in front of it makes
// the invitation a detour through a menu it never asked for.
//
// So a direct-entry route retires the opening for the session: the card is not drawn,
// and the plate is marked seen as well, so it cannot follow them in on the next tap.

const BOOT_KEY = 'colony-boot-seen';

// The routes that carry their own door. Anchored on the whole path so nothing else can
// borrow them by accident. /mediakit is the same promise in another dress: it is the
// media kit a sponsor is sent to from a mail or a deck, and a buyer is not a Fellow —
// standing the plate in front of it hands a stranger a menu instead of a rate card. The
// legacy /patronage address is kept here too, so the redirect it makes is never hidden
// behind the plate either.
// /media-kit is a door that only ever redirects now, and the plate must not be drawn in
// front of a redirect: a sponsor following an old link would be handed the menu, then the
// media kit, having asked only for the rate card.
// An issue of the magazine is the other address the house hands out: the studio's preview
// link and the reader's own File menu both send /magazine/:issueId to a writer, a patron or
// a reviewer, and they were sent to read the book — not to be shown a menu and asked to
// choose a door. The plate over a deep-linked issue took the address away from them and left
// reloading as the only way back, so the issue answers for itself like the ballot does.
const DIRECT_ENTRY = [
  /^\/vote$/i,
  /^\/viralpost2022$/i,
  /^\/viralpost2026$/i,
  // One featured post is the address the series hands out: a Fellow shares their own
  // feature link, and the plate over it turns the share into a menu. The index and its
  // entries answer for themselves together, so the shape beneath the index is listed
  // here rather than the index alone.
  /^\/viralpost2026\/featured\/[^/]+$/i,
  /^\/mediakit$/i,
  /^\/patronage$/i,
  /^\/media-kit(\/.*)?$/i,
  /^\/magazine\/[^/]+$/i,
  /^\/Top100Women2025$/i,
  /^\/Top100AerospaceAviation202[12]$/i,
  /^\/archive\/(68a4e3ee564cf684ff502a06|6a6b70136ccb7c358f77dd7f|6a6b7954c924445e2599968d)$/i,
  /^\/volume-(one|two)-top100$/i,
  // The archive index is a reading surface, not a door into the house: someone who
  // follows it was sent to read the record, and the plate over it handed them the menu
  // instead, so the page behind it was never seen.
  /^\/archivelanding$/i,
];

function currentPath() {
  try {
    const path = window.location.pathname.replace(/\/+$/, '');
    return path || '/';
  } catch {
    return '/';
  }
}

// A room link is the same promise: a host hands /colony?room=<key> to a guest and the
// whole point is that they arrive standing in that room. The plate in front of it turns
// an invitation into a menu, so a room that was asked for by name answers for itself.
function isRoomLink(path) {
  try {
    return /^\/colony$/i.test(path) && /[?&]room=/.test(window.location.search);
  } catch {
    return false;
  }
}

// Whether the surface the reader asked for answers for itself.
export function takesOwnDoor() {
  const path = currentPath();
  return DIRECT_ENTRY.some((pattern) => pattern.test(path)) || isRoomLink(path);
}

// The plate is spent: this visitor did not come in through it, so it must not appear
// over the surface they did come in on.
export function retireOpening() {
  try {
    sessionStorage.setItem(BOOT_KEY, '1');
  } catch {
    // A browser in private mode has no storage. The card is simply skipped this load.
  }
}