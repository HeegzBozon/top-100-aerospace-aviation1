import { useCallback, useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { chooseWomenIssue } from '@/components/magazine/womenEdition';
import { issueReaderPath } from '@/components/magazine/issueAddress';
import {
  ISSUE_STATUS_LABELS,
  byDateDesc,
  dayLabel,
  firstLine,
} from './newsstandConfig';
import { newsletterNotes } from './newsletterArchive';
import { ARCHIVE_VOLUMES } from '@/components/archive/archiveVolumes';

const rows = (result) => (Array.isArray(result) ? result : result?.items || []);

// A bulletin is stock once it is out. Drafts and queued posts stay behind the counter, and
// an archived one has been pulled; everything else is on the stand.
const isStocked = (bulletin) => {
  if (['draft', 'scheduled', 'archived'].includes(bulletin.status)) return false;
  if (!bulletin.published_date) return true;
  const date = new Date(bulletin.published_date);
  return Number.isNaN(date.getTime()) || date <= new Date();
};

const EMPTY = { loading: true, error: null, issues: [], edition: null, bulletins: [], nominees: [], series: [] };
const WIRE_EMPTY = { loading: true, error: null, items: [], sources: [] };

// The stand's stock: the bound editions and the bulletins — the house's own release notes
// and the writing Fellows file. Two reads in one round trip.
export default function useNewsstand() {
  const [stock, setStock] = useState(EMPTY);
  // The wire is read from the two networks on its own round trip, so a network that is down
  // leaves the rest of the stand standing.
  const [wire, setWire] = useState(WIRE_EMPTY);

  const load = useCallback(() => {
    setStock((prev) => ({ ...prev, loading: true, error: null }));
    return Promise.all([
      // One edition on the rack: the TOP 100 Women edition the house is printing. The same
      // resolver the title screen and the edition's own route use picks it, so the front page
      // and the reader can never disagree about which issue is the live one.
      base44.entities.MagazineIssue.filter({}, { sort: '-created_date', limit: 50 }),
      base44.entities.Bulletin.filter({}, { sort: '-published_date', limit: 80 }),
      // The spotlights are the honorees themselves: each one's own page. Read in name order,
      // so the stand implies no standing of its own.
      base44.entities.Nominee.filter({ status: 'active' }, { sort: 'name', limit: 100 }),
      // Release notes have one source: released platform-scope status updates.
      base44.entities.StatusUpdate.filter({ scope: 'platform', status: 'released' }, { sort: '-released_at', limit: 50 }),
      // The Top Viral Posts series is read from its own public index. It prints as a leaf of
      // its own, so a series that cannot be read leaves that leaf unstocked rather than
      // shuttering the stand.
      base44.functions.invoke('getPublicViralPosts', {}).catch(() => null),
    ])
      .then(([issues, bulletins, nominees, notes, viral]) => {
        const allIssues = rows(issues);
        const viralBody = viral && typeof viral === 'object' && 'data' in viral ? viral.data : viral;
        setStock({
          loading: false,
          error: null,
          issues: allIssues,
          edition: chooseWomenIssue(allIssues),
          bulletins: rows(bulletins),
          nominees: rows(nominees),
          notes: rows(notes),
          series: Array.isArray(viralBody?.posts) ? viralBody.posts : [],
        });
      })
      .catch((error) => {
        setStock({
          loading: false,
          error: error?.message || 'The stand could not be read.',
          issues: [],
          bulletins: [],
          nominees: [],
          notes: [],
          series: [],
        });
      });
  }, []);

  const loadWire = useCallback(() => {
    setWire((prev) => ({ ...prev, loading: true, error: null }));
    return base44.functions
      .invoke('getSocialFeed', {})
      .then((res) => {
        const data = res?.data || {};
        setWire({
          loading: false,
          error: null,
          items: data.items || [],
          sources: data.sources || [],
        });
      })
      .catch((error) => {
        setWire({
          loading: false,
          error: error?.message || 'The wire could not be read.',
          items: [],
          sources: [],
        });
      });
  }, []);

  useEffect(() => {
    load();
    loadWire();
  }, [load, loadWire]);

  const sections = useMemo(() => {
    // The bound volumes: exactly as many as the archive holds, each read as the flip book
    // bound for it. A volume whose book is out — published, archived, or the edition the
    // house is printing now — hands over to the reader; one still at the press has no book
    // to give yet, so it falls back to its roster. Publishing a staged draft is what moves
    // it onto the reader, with no code to change.
    const issueById = new Map(stock.issues.map((issue) => [issue.id, issue]));
    const isBound = (issue) =>
      !!issue && (['published', 'archived'].includes(issue.status) || issue.id === stock.edition?.id);
    const volumes = ARCHIVE_VOLUMES.map((volume) => {
      const issue = volume.issueId ? issueById.get(volume.issueId) : null;
      return {
        key: `volume-${volume.seasonId}`,
        rack: 'volumes',
        kicker: volume.note || volume.year,
        title: volume.title,
        subtitle: volume.year,
        foot: volume.volume,
        meta: issue ? ISSUE_STATUS_LABELS[issue.status] || '' : '',
        cover: issue?.cover_image_url || (volume.livePath ? stock.edition?.cover_image_url : '') || '',
        to: isBound(issue) ? issueReaderPath(issue) : volume.livePath || volume.path,
      };
    });

    // Each honoree, read on their own page.
    const spotlights = stock.nominees
      .filter((nominee) => nominee.name)
      .map((nominee) => ({
        key: `spotlight-${nominee.id}`,
        rack: 'spotlights',
        kicker: [nominee.title, nominee.company].filter(Boolean).join(' · ') || 'Honoree',
        title: nominee.name,
        meta: nominee.country || '',
        teaser: nominee.description || '',
        to: `/profiles/${nominee.id}`,
      }));

    const stocked = stock.bulletins
      .filter(isStocked)
      .sort(byDateDesc('published_date', 'created_date'));

    const asBulletin = (bulletin) => {
      const body = bulletin.rich_body || bulletin.body || '';
      return {
        key: `bulletin-${bulletin.id}`,
        rack: 'release',
        kicker: 'Platform note',
        title: bulletin.title || firstLine(body, 90) || 'Bulletin',
        meta: [bulletin.author_name, dayLabel(bulletin.published_date || bulletin.created_date)]
          .filter(Boolean)
          .join(' · '),
        teaser: bulletin.title ? firstLine(body, 170) : '',
        body,
        html: !!bulletin.rich_body,
        link: bulletin.link || '',
        expandable: true,
      };
    };

    return {
      // A post is set as one line of stock: the source printed above it, its own words below,
      // and the address it goes out from.
      wire: wire.items.map((post) => ({
        key: post.id,
        rack: 'wire',
        kicker: 'LinkedIn',
        title: firstLine(post.text, 220) || 'A photograph',
        meta: [post.account, dayLabel(post.publishedAt)].filter(Boolean).join(' · '),
        mediaUrl: post.mediaUrl,
        href: post.permalink,
      })),
      volumes,
      spotlights,
      // The issues under the house's name: every edition the founder has mailed, newest
      // first, numbered by its own date. The archive is a fixed record, so it is read from the
      // series itself rather than from platform bulletins.
      newsletter: newsletterNotes(),
      // The series: the posts the house has staged from the Fellows' own accounts. Order is the
      // series' own — it prints by reach — and it is never a standing of the Fellows. Each post
      // is read on its own page, so the row hands over rather than opening where it stands.
      series: (stock.series || [])
        .filter((post) => post.slug)
        .map((post) => ({
          key: `viral-${post.slug}`,
          rack: 'series',
          kicker: 'Top Viral Posts',
          title: post.nominee_name || 'A featured post',
          meta: [post.impressions ? `${post.impressions} impressions` : null, post.nominee_title, post.nominee_company]
            .filter((line) => line && line !== 'not found')
            .join(' · '),
          teaser: firstLine(post.takeaway, 170),
          plate: post.screenshot_url || '',
          to: `/viralpost2026/featured/${post.slug}`,
        })),
      // And the notes pinned by the door: what the platform itself shipped.
      release: (stock.notes || []).map((note) => ({
        key: `note-${note.id}`,
        rack: 'release',
        kicker: note.season_name || 'Platform note',
        title: note.title,
        meta: [note.author_name, dayLabel(note.released_at || note.created_date)].filter(Boolean).join(' · '),
        teaser: firstLine(note.body || '', 170),
        body: note.body || '',
        html: false,
        link: '',
        expandable: true,
      })),
    };
  }, [stock, wire]);

  return { ...stock, sections, wire, reload: load, reloadWire: loadWire };
}