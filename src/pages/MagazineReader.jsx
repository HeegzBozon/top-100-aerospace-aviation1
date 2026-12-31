import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Loader2, BookX } from 'lucide-react';
import { MAGAZINE_PALETTE as P } from '@/components/magazine/magazineConfig';
import IssueOpening from '@/components/magazine/IssueOpening';
import CinematicFlipbook from '@/components/magazine/CinematicFlipbook';
import SinglePageReader from '@/components/magazine/SinglePageReader';
import PdfViewer from '@/components/magazine/PdfViewer';
import GlassIssueOpening from '@/components/magazine/glass/GlassIssueOpening';
import GlassIssueReader from '@/components/magazine/glass/GlassIssueReader';
import useIssueEditMenu from '@/components/magazine/glass/useIssueEditMenu';
import useIssueFileMenu from '@/components/magazine/glass/useIssueFileMenu';
import { useToast } from '@/components/ui/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { SKIM_SPEED } from '@/components/magazine/useCinematicPlayback';
import { pageFromUrl } from '@/components/magazine/issueDeepLink';

// The volume's own address names a year, not a database key. So the reader resolves an
// issue number to the issue it stands for — the published one where there is a choice —
// and the address a reader is handed never carries an id.
async function resolveIssueId(issueNumber) {
  const found = await base44.entities.MagazineIssue.filter(
    { issue_number: issueNumber },
    { sort: '-created_date', limit: 5 }
  );
  const rows = Array.isArray(found) ? found : found?.items || [];
  return (rows.find((row) => row.status === 'published') || rows[0])?.id || null;
}

export default function MagazineReader({ issueNumber = null }) {
  const { issueId: routeIssueId } = useParams();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [issue, setIssue] = useState(null);
  const [pages, setPages] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // A link that names a page goes straight to it: the opening is not played in front of
  // someone who was sent to a particular spread.
  const [opened, setOpened] = useState(() => pageFromUrl() !== null);
  // The title screen's Start over: the issue opens at its cover with the last pass wiped,
  // rather than at the spread it was left on.
  const [restart, setRestart] = useState(false);
  const [mode, setMode] = useState('flipbook'); // flipbook | single
  const [pdfSignedUrl, setPdfSignedUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  // Every issue, volume and flipbook opens with its film on Skim: a quick pass through the
  // book first, and the reader slows it down where a page earns the time.
  const [playbackSpeed, setPlaybackSpeed] = useState(SKIM_SPEED);

  // Load issue and pages
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        // An issue has two addresses: its id, and the year it is about. The book resolves
        // whichever it was handed, so a reader sent to the volume's own name lands in the
        // book rather than on a menu.
        const issueId = routeIssueId || (issueNumber == null ? null : await resolveIssueId(issueNumber));
        if (!issueId) throw new Error('Issue not found');
        const issueData = await base44.entities.MagazineIssue.get(issueId);
        setIssue(issueData);
        // For published issues, show only published pages/articles.
        // For draft/preview issues, load all (RLS lets admins see drafts; non-admins see only published).
        const isLive = issueData.status === 'published';
        const pageQuery = isLive ? { issue_id: issueId, status: 'published' } : { issue_id: issueId };
        const pageRes = await base44.entities.MagazinePage.filter(
          pageQuery,
          { sort: 'page_number', limit: 200 }
        );
        setPages(pageRes.items || []);

        const articleQuery = isLive ? { issue_id: issueId, status: 'published' } : { issue_id: issueId };
        const articleRes = await base44.entities.MagazineArticle.filter(
          articleQuery,
          { sort: 'order', limit: 200 }
        );
        setArticles(articleRes.items || []);

        // If PDF mode, get signed URL
        if (issueData.assembly_mode === 'pdf' && issueData.cover_pdf_uri) {
          try {
            const signed = await base44.integrations.Core.CreateFileSignedUrl({
              file_uri: issueData.cover_pdf_uri,
              expires_in: 3600,
            });
            setPdfSignedUrl(signed.signed_url);
          } catch (e) {
            console.error('Failed to create signed URL', e);
          }
        }
      } catch (e) {
        setError(e.message || 'Failed to load issue');
      } finally {
        setLoading(false);
      }
    };
    if (routeIssueId || issueNumber != null) load();
  }, [routeIssueId, issueNumber]);

  // The issue's File menu on a desk: the machine's own list carries the issue while a desk
  // reader is open — the PDF a reader keeps, and the link to hand out — reported in the
  // machine's notices. On the handheld the glass reader registers the fuller list, with the
  // honoree standing under the ring beside these two, so this one stands down there.
  useIssueFileMenu({
    issue,
    pages,
    articles,
    enabled: !isMobile && opened,
    present: 'toast',
    onNotice: ({ tone, title, message }) =>
      toast({
        title,
        description: message,
        variant: tone === 'error' ? 'destructive' : 'default',
      }),
  });

  // The issue's Edit menu on a desk: a note to the masthead about the article being read,
  // or a correction proposed against it. Both are filed on the same sheet the glass files
  // from — the sheet stands over the desk too — and both belong to the masthead, never to
  // the measurement.
  const editMenu = useIssueEditMenu({
    issue,
    pages,
    articles,
    enabled: !isMobile && opened,
  });

  // Keyboard navigation
  useEffect(() => {
    if (!opened) return;
    const handler = (e) => {
      if (e.key === 'ArrowLeft') {
        // handled by flipbook/single-page internally
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [opened]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: P.navyVoid }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: P.gold }} />
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 text-center" style={{ background: P.navyVoid }}>
        <div>
          <BookX className="w-12 h-12 mx-auto mb-4" style={{ color: P.gold }} />
          <h2 className="text-xl font-serif mb-2" style={{ color: P.cream }}>Issue not found</h2>
          <p className="text-sm" style={{ color: 'rgba(250,248,245,0.5)' }}>
            {error || 'This issue may not be published yet.'}
          </p>
        </div>
      </div>
    );
  }

  // Cinematic opening. On the handheld it plays inside the glass, seated in the device
  // rather than over it, with both ways in walked on the ring.
  if (!opened) {
    const opening = {
      issue,
      onBegin: () => { setRestart(false); setOpened(true); },
      // The film picks up where this machine left the issue; Start over is the same film
      // begun again from the cover.
      onAutoPlay: ({ restart: fromCover = false } = {}) => {
        setRestart(fromCover);
        setOpened(true);
        setIsPlaying(true);
      },
    };
    return isMobile ? <GlassIssueOpening {...opening} /> : <IssueOpening {...opening} />;
  }

  const isPdf = issue.assembly_mode === 'pdf';

  // On the handheld the issue is read on the glass: the contents walked on the ring,
  // one page standing open at a time, and the film started and stopped from the same
  // hand. The desk keeps the flipbook, which is the shape for a pointer and a wide
  // picture.
  if (isMobile) {
    return (
      <GlassIssueReader
        issue={issue}
        pages={pages}
        articles={articles}
        signedUrl={pdfSignedUrl}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        speed={playbackSpeed}
        setSpeed={setPlaybackSpeed}
        restart={restart}
      />
    );
  }

  // Both ways of reading an issue carry the same switch between them, in their own head
  // band — the reader wears its controls rather than having a control laid over the page.
  const modeProps = isPdf
    ? {}
    : { mode, onModeChange: pages.length > 0 ? setMode : undefined };

  return (
    <>
    <div className="relative">
      {isPdf ? (
        <PdfViewer issue={issue} signedUrl={pdfSignedUrl} mode={mode} />
      ) : mode === 'flipbook' ? (
        <CinematicFlipbook
          pages={pages}
          articles={articles}
          issue={issue}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          speed={playbackSpeed}
          setSpeed={setPlaybackSpeed}
          restartFromCover={restart}
          {...modeProps}
        />
      ) : (
        <SinglePageReader
          pages={pages}
          articles={articles}
          issue={issue}
          {...modeProps}
        />
      )}
    </div>

    {/* The sheet the Edit menu files from, standing over the desk */}
    {editMenu.panel}
    </>
  );
}