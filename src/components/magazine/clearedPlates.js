/**
 * CLEARED PHOTOGRAPHY — the real aerospace and aviation pictures the book may print.
 *
 * Why this file exists
 * --------------------
 * A publication that reports on a year cannot illustrate that year with drawings of it.
 * Every plate here is an actual photograph of an actual flight, made in the cycle the
 * issue covers, and every one of them is cleared for editorial use:
 *
 *   U.S. Government works — NASA imagery carries no copyright in the United States
 *   (17 U.S.C. §105) and NASA releases its stills for editorial and educational use.
 *   NASA asks for one thing in return, and it is the thing this file exists to keep:
 *   the credit, printed with the picture.
 *
 * Nothing here is hotlinked. Each asset was taken from the NASA Image and Video Library
 * and uploaded into this app's own storage, so the book is not depending on a third-party
 * host staying up, changing a path, or refusing a referrer. The archive's own identifier
 * is kept beside every plate so the picture can always be traced back to its source, and
 * `source` is the public page it was taken from.
 *
 * How to add a plate
 * ------------------
 *   1. Find the picture in the NASA Image and Video Library (images.nasa.gov).
 *   2. Take the `~large` derivative, not `~orig`: the originals run to tens of megabytes
 *      and a page cannot carry one.
 *   3. Upload it into the app's public storage and paste the returned URL here.
 *   4. Copy the title, date and photographer from the archive record EXACTLY. The credit
 *      under the plate is the archive's, not ours — we do not reword it.
 *   5. Write the caption as a sentence: what it is, where it was, and when.
 *
 * A plate's key is what a page record stores, never the URL: replacing a picture then
 * means editing one line here rather than hunting a URL through the issue.
 */

export const CLEARED_PLATES = {
  /* The cover. The full Artemis II stack at sunset, the night before the decade's
     first crewed lunar flight left the pad. */
  artemisStackSunset: {
    url: 'https://base44.app/api/apps/68996845be6727838fdb822e/files/mp/public/68996845be6727838fdb822e/6e462b0f2665d0357f29e1131bbc6492_cover-Artemis-II-at-the-pad-sunset-01282026-14.jpg',
    title: 'Sun sets on Full Artemis II Stack at Launch Pad 39B',
    caption: 'The full Artemis II stack at Launch Pad 39B, Kennedy Space Center. 2 February 2026.',
    credit: 'NASA / Sam Lott',
    date: '2026-02-02',
    archiveId: 'Artemis II at the pad sunset 01282026_14',
  },

  /* The letter. The room the flight was flown from, three flight directors at the glass
     during the lunar flyby — the people behind the record rather than the record itself. */
  missionControlFlyby: {
    url: 'https://base44.app/api/apps/68996845be6727838fdb822e/files/mp/public/68996845be6727838fdb822e/5e30ec16acbf83b51f7cfbc074744b75_p5-letter-jsc2026e020501.jpg',
    title: 'Lunar Flyby in Mission Control',
    caption:
      'Flight Directors Diane Dailey, Pooja Jesrani and Paul Konyha in the White Flight Control Room during the Artemis II lunar flyby. 6 April 2026.',
    credit: 'NASA / Robert Markowitz',
    date: '2026-04-06',
    archiveId: 'jsc2026e020501',
  },

  /* The ascent plate. Artemis II lifting off at 6:35 p.m. ET on 1 April 2026. */
  artemisLaunchAscent: {
    url: 'https://base44.app/api/apps/68996845be6727838fdb822e/files/mp/public/68996845be6727838fdb822e/fc7f9fee101f160fa3a640706467c23d_p17-divider-SLS-MAF-20260401-ArtemisIILaunch-08.jpg',
    title: 'Artemis II launch',
    caption: 'Artemis II lifts off from Launch Complex 39B at 6:35 p.m. ET. 1 April 2026.',
    credit: 'NASA / Michael DeMocker',
    date: '2026-04-01',
    archiveId: 'SLS_MAF_20260401_ArtemisIILaunch_08',
  },

  /* The section plate. The same flight, a different frame and a different photographer:
     the book opens its register on the moment the field was watching. */
  artemisLaunchFull: {
    url: 'https://base44.app/api/apps/68996845be6727838fdb822e/files/mp/public/68996845be6727838fdb822e/8f9adfa2e2e2ab37758db91c95958178_p7-ascent-KSC-04012026-Artemis-II-Launch-1.jpg',
    title: 'Artemis II Launch',
    caption: 'Artemis II, the first crewed flight of the SLS and Orion. 1 April 2026.',
    credit: 'NASA / Brandon Hancock',
    date: '2026-04-01',
    archiveId: 'KSC-04012026-Artemis II_Launch-1',
  },

  /* In orbit. Commander Reid Wiseman at the window of Orion, looking back at Earth. */
  homeFromOrion: {
    url: 'https://base44.app/api/apps/68996845be6727838fdb822e/files/mp/public/68996845be6727838fdb822e/9d5960b5211453ccfed7adde0a8cce9e_p10-orbit-art002e009007.jpg',
    title: 'Home, Seen from Orion',
    caption: 'Commander Reid Wiseman at the window of Orion, looking back at Earth. 4 April 2026.',
    credit: 'NASA',
    date: '2026-04-04',
    archiveId: 'art002e009007',
  },

  /* The aviation plate. The X-59 on engine runs at Armstrong — the year's quietest
     loud thing, and the reason the book is about aviation as well as space. */
  x59Sunrise: {
    url: 'https://base44.app/api/apps/68996845be6727838fdb822e/files/mp/public/68996845be6727838fdb822e/7bf9692ee5a411d879988c7b424a3f07_p16-field-AFRC2026-0048-41.jpg',
    title: "NASA's X-59 at Sunrise",
    caption:
      'The X-59 quiet supersonic research aircraft during engine run testing, Armstrong Flight Research Center. 12 March 2026.',
    credit: 'NASA / Jim Ross',
    date: '2026-03-12',
    archiveId: 'AFRC2026-0048-41',
  },

  /* The night side. Airglow along the horizon, 259 miles above Colombia. */
  airglowHorizon: {
    url: 'https://base44.app/api/apps/68996845be6727838fdb822e/files/mp/public/68996845be6727838fdb822e/c018af4f67c8af5b6998341f43d25aa9_p27-night-iss074e0531901.jpg',
    title: "A bright orange airglow outlines Earth's horizon beneath the starry expanse of the night sky",
    caption:
      "Airglow along Earth's horizon from the International Space Station, 259 miles above Colombia. 19 April 2026.",
    credit: 'NASA',
    date: '2026-04-19',
    archiveId: 'iss074e0531901',
  },

  /* The close. The stack on the mobile launcher before first light — the book ends where
     the cover began, in the other direction. */
  padBeforeFirstLight: {
    url: 'https://base44.app/api/apps/68996845be6727838fdb822e/files/mp/public/68996845be6727838fdb822e/29269ad856a6d536eb9ec340bcfdd99d_p28-pad-KSC-SLS-03302026-Artemis-II-sunrise-at-t.jpg',
    title: "NASA's SLS Rocket and Orion Spacecraft during sunrise at Launch Pad 39B",
    caption:
      'The SLS and Orion on the mobile launcher at Launch Pad 39B, before first light. 30 March 2026.',
    credit: 'NASA / Sam Lott',
    date: '2026-03-30',
    archiveId: 'KSC - SLS_03302026_Artemis II sunrise at the pad 4',
  },
};

/** One plate by key. Returns null for a key that is not cleared, so a page can fall back
 *  to its own background rather than printing a broken picture. */
export const plate = (key) => (key ? CLEARED_PLATES[key] || null : null);

/** The public archive page a plate was taken from, for the record rather than the page. */
export const plateSource = (entry) =>
  entry?.archiveId ? `https://images.nasa.gov/details/${encodeURIComponent(entry.archiveId)}` : null;

/** The photography credits, one line per plate, for the issue's credits plate. */
export const plateCreditLines = () =>
  Object.values(CLEARED_PLATES).map((p) => `${p.title} — ${p.credit}, ${p.date.slice(0, 4)}`);