import { useEffect } from 'react';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { MAGAZINE_PALETTE as P, PORTRAIT_FOCUS } from '@/components/magazine/magazineConfig';
import { seasonLine } from '@/components/magazine/issueBranding';
import PinnedPageHead from '@/components/magazine/PinnedPageHead';
import PortraitPlate from '@/components/magazine/PortraitPlate';
import FaceSpread from '@/components/magazine/FaceSpread';
import PageImageBand from '@/components/magazine/PageImageBand';
import Centerfold from '@/components/magazine/Centerfold';
import HouseAdPage from '@/components/magazine/HouseAdPage';
import AdAstraPage from '@/components/magazine/AdAstraPage';
import { CENTERFOLD_LABEL, HOUSE_AD_LABEL, PATRON_LABEL } from '@/components/magazine/editionBands';
import HonoreeLink, { nomineeIndex, resolveNomineeId } from '@/components/magazine/HonoreeLink';
import MagazineLink, { TextWithLinks } from '@/components/magazine/MagazineLink';
import { usePageTeleprompter, PAGE_SCROLL_ATTR } from '@/components/magazine/pageTeleprompter';
import { useReadAlong, READ_ALONG_ATTR } from '@/components/magazine/readAlong';
import ReadAlongCursor from '@/components/magazine/ReadAlongCursor';
import TipJar from '@/components/magazine/TipJar';
import PanelGrid from '@/components/magazine/PanelGrid';
import ChapterDivider from '@/components/magazine/ChapterDivider';
import CreditsPage from '@/components/magazine/CreditsPage';
import TravelNote from '@/components/magazine/TravelNote';
import ResultsSpread from '@/components/issue44/ResultsSpread';
import FirstPlaceFace from '@/components/issue44/FirstPlaceFace';
import FirstPlaceRecord from '@/components/issue44/FirstPlaceRecord';
import NextFaces from '@/components/issue44/NextFaces';
import NextRecord from '@/components/issue44/NextRecord';

// The blocks that make up a page's head: what pins to the top of the frame while the body
// runs beneath it.
const HEAD_TYPES = ['kicker', 'heading', 'byline'];

// A run of two or more consecutive image blocks that carry narration and no attribution is a
// panel sheet: the page's comic grammar, gathered here so the page can play it in beats.
const asPanel = (block) => block.type === 'image' && block.url && block.text && !block.attribution;

function groupPanels(blocks) {
  const items = [];
  for (let i = 0; i < blocks.length; i += 1) {
    if (!asPanel(blocks[i])) {
      items.push({ index: i, block: blocks[i] });
      continue;
    }
    let end = i;
    while (end < blocks.length && asPanel(blocks[end])) end += 1;
    if (end - i >= 2) {
      items.push({ index: i, panels: blocks.slice(i, end) });
      i = end - 1;
    } else {
      items.push({ index: i, block: blocks[i] });
    }
  }
  return items;
}

// Renders a single magazine page's content based on its layout type and blocks.
// Used by both the flipbook and single-page reader.
export default function PageRenderer({ page, issue, articles = [], pageNumber, totalPages, playing = false, autoscroll = false, speed = 1, paused = false, progress = null, onOverflow, onRollDone, side = null, readAlong = false, reading = true, active = true, pages = [], onGoToPage }) {
  // A page carries something to read only if it sets body copy — the same words its dwell
  // is reckoned from. Every other kind of page is looked at, so read along leaves it alone
  // and the roll it had before stands.
  const pageBlocks = page.content_blocks || [];
  const hasCopy = pageBlocks.some((block) => block.type === 'body' || block.type === 'pull_quote');
  // One page at a time: with read along on, only the page standing under the film is read.
  // Any other page on the glass is looked at, not read, and keeps the behaviour it had.
  const following = readAlong && hasCopy && reading && active;

  // A page that runs past its frame rolls under the reader as a teleprompter at reading
  // pace — while the issue plays as a film and while it is read by hand. A page can be put
  // on hold on its own: the roll of the left-hand page has nothing to do with the right's.
  const { ref: scrollRef, overflow, done: rolled } = usePageTeleprompter({
    playing,
    pageKey: page?.id || pageNumber,
    // Read along draws the frame after the word, so the roll stands down: one hand on the
    // page at a time, never two pulling the same scroll against each other.
    autoscroll: autoscroll && !following,
    speed,
    paused,
  });
  // Read along: the same clock the page is held for, pointed at the type.
  const { cursor } = useReadAlong({
    containerRef: scrollRef,
    pageKey: page?.id || pageNumber,
    enabled: following,
    playing,
    paused,
    speed,
  });
  // The reader only offers a hold to a page that actually runs past its frame, so the
  // page tells the book whether it has anything to roll.
  const rollKey = page?.id || pageNumber;
  useEffect(() => {
    onOverflow?.(rollKey, overflow > 0);
  }, [onOverflow, rollKey, overflow]);
  // Whether this page has been rolled to its last line. The book holds two pages open and
  // rolls one at a time, so it is told when the page under the reader has been read.
  useEffect(() => {
    onRollDone?.(rollKey, rolled);
  }, [onRollDone, rollKey, rolled]);

  const blocks = pageBlocks;
  const bg = page.background_image_url;
  const credits = issue.cover_credits || {};
  // The people this page is about, resolved once: a page stores names, the profile is
  // keyed by id. An edition page points at its article, a plate tile at its own name.
  const nomineeByTitle = nomineeIndex(articles);
  const pageNomineeId =
    page.nominee_id || articles.find((article) => article.id === page.article_id)?.nominee_id || null;

  // The pages the edition places rather than measures, marked in their own first line: a
  // centerfold, and the two labelled placements — the house's own advertisement, and the
  // patron's slot. They are drawn in their own frames so neither reads as editorial.
  const pageMark = blocks[0]?.type === 'kicker' ? String(blocks[0].text || '') : '';
  if (pageMark.startsWith(CENTERFOLD_LABEL)) {
    return <Centerfold blocks={blocks} imageUrl={bg} pageNumber={pageNumber} totalPages={totalPages} />;
  }
  if (pageMark === HOUSE_AD_LABEL || pageMark === PATRON_LABEL) {
    return <HouseAdPage blocks={blocks} label={pageMark} pageNumber={pageNumber} totalPages={totalPages} />;
  }

  // The back cover: the finished plate closes the book exactly as it is printed, with no
  // type drawn over it and no folio in its corner.
  if (page.layout_type === 'back_cover') {
    return (
      <div className="relative w-full h-full overflow-hidden" style={{ background: P.navy }}>
        {bg && <img src={bg} alt="" className="absolute inset-0 w-full h-full object-cover" />}
        {/* The closing address, printed into the foot of the plate. A scrim of the issue's
            own navy means the founder's line reads whatever the photograph is doing
            beneath it, and the rose gold rule across the head of the band makes it part of
            the plate rather than a button dropped on top of it. */}
        <div
          className="absolute inset-x-0 bottom-0 flex flex-col items-center px-8 pb-7 pt-20"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,15,31,0) 0%, rgba(7,15,31,0.62) 42%, rgba(7,15,31,0.92) 100%)',
          }}
        >
          <span
            className="mb-5 h-px w-full max-w-[180px]"
            style={{ background: `linear-gradient(90deg, transparent, ${P.gold}90, transparent)` }}
          />
          <TipJar />
        </div>
      </div>
    );
  }

  // Cover page. A cover with a photograph is led by it; a cover without one is set in
  // type — the masthead mark, the issue, the rule, and the credit stack — which is how
  // an institutional publication covers an edition rather than leaving a navy blank.
  if (page.layout_type === 'cover') {
    // A cover supplied as finished artwork carries its own type, so it is shown as printed;
    // a cover composed here draws the masthead, the issue and the rule over the plate.
    const drawCopy = (page.content_blocks || []).length > 0;
    const season = seasonLine(issue);

    // A cover with art is a magazine cover, not a title card: the masthead sits at the head
    // of the plate and the issue names itself at the foot, so the picture keeps the middle
    // of the frame and no type is ever set across the subject's face.
    if (bg && drawCopy) {
      return (
        <div className="relative w-full h-full overflow-hidden" style={{ background: P.navy }}>
          <img src={bg} alt="" className="absolute inset-0 w-full h-full object-cover" />

          {/* The head of the plate: the masthead, and under it the volume's own line. */}
          <div
            className="absolute inset-x-0 top-0 px-7 pb-16 pt-6 text-center"
            style={{
              background:
                'linear-gradient(180deg, rgba(7,15,31,0.86) 0%, rgba(7,15,31,0.44) 56%, rgba(7,15,31,0) 100%)',
            }}
          >
            <p
              className="font-serif leading-none"
              style={{ color: P.cream, fontSize: 'clamp(1.5rem, 6.6vw, 2.35rem)', letterSpacing: '0.02em' }}
            >
              TOP 100
            </p>
            <p className="mt-1.5 text-[7.5px] font-bold uppercase tracking-[0.34em]" style={{ color: P.gold }}>
              Aerospace &amp; Aviation
            </p>
            {season && (
              <>
                <span className="mx-auto mt-3 block h-px w-9" style={{ background: `${P.gold}80` }} />
                <p
                  className="mt-2.5 text-[7px] font-bold uppercase tracking-[0.26em]"
                  style={{ color: 'rgba(250,248,245,0.74)' }}
                >
                  {season}
                </p>
              </>
            )}
          </div>

          {/* The foot: what the volume is, and who made the cover. */}
          <div
            className="absolute inset-x-0 bottom-0 px-7 pb-7 pt-20 text-center"
            style={{
              background:
                'linear-gradient(180deg, rgba(7,15,31,0) 0%, rgba(7,15,31,0.74) 44%, rgba(7,15,31,0.95) 100%)',
            }}
          >
            <h1 className="font-serif text-xl leading-tight sm:text-2xl" style={{ color: P.cream }}>
              {issue.title}
            </h1>
            {issue.subtitle && (
              <p className="mt-1.5 text-[10px]" style={{ color: 'rgba(250,248,245,0.66)' }}>{issue.subtitle}</p>
            )}
            {(page.background_credit || credits.subject || credits.photographer) && (
              <p className="mt-3 text-[7px] font-bold uppercase tracking-[0.24em]" style={{ color: P.gold }}>
                {/* The photograph's credit is the price of printing it: small, at the foot,
                    and exactly as the source archive records it. A page that sets its own
                    background credit is preferred over the issue's cover credits, so the
                    plate and its credit always travel together. */}
                {page.background_credit
                  ? `Cover photograph: ${page.background_credit}`
                  : [
                      credits.subject ? `Cover: ${credits.subject}` : '',
                      credits.photographer ? `Photograph ${credits.photographer}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
              </p>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="relative w-full h-full overflow-hidden" style={{ background: P.navy }}>
        {bg && <img src={bg} alt="" className="absolute inset-0 w-full h-full object-cover" />}
        {bg && drawCopy && (
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(7,15,31,0.3) 0%, rgba(7,15,31,0.7) 100%)' }} />
        )}
        <div className="relative w-full h-full flex flex-col items-center justify-center p-8 text-center">
          {!drawCopy ? null : <>
          {!bg && (
            <>
              <span className="absolute" style={{ inset: '14px', border: `1px solid ${P.gold}45` }} />
              <span
                className="absolute font-serif select-none pointer-events-none leading-none"
                style={{ color: `${P.gold}12`, fontSize: 'clamp(2.6rem, 21vw, 6.5rem)', letterSpacing: '-0.02em' }}
              >
                TOP 100
              </span>
            </>
          )}
          <span className="relative text-[10px] font-bold uppercase tracking-[0.4em] mb-4 ppc-rise" style={{ color: P.gold, animationDelay: '0.2s' }}>
            {season}
          </span>
          <h1 className="relative font-serif text-2xl sm:text-3xl leading-tight max-w-[15ch] ppc-rise" style={{ color: P.cream, animationDelay: '0.4s' }}>
            {issue.title}
          </h1>
          {issue.subtitle && (
            <p className="relative text-sm mt-3 ppc-rise" style={{ color: 'rgba(250,248,245,0.7)', animationDelay: '0.6s' }}>{issue.subtitle}</p>
          )}
          <div className="relative w-12 h-px mt-6 ppc-rise" style={{ background: P.gold, animationDelay: '0.8s' }} />
          {(credits.subject || credits.photographer || credits.writer) && (
            <div className="relative mt-8 ppc-rise" style={{ animationDelay: '1s' }}>
              <p className="text-[9px] font-bold uppercase tracking-[0.3em] mb-2" style={{ color: 'rgba(201,168,124,0.6)' }}>On the Cover</p>
              {credits.subject && <p className="text-xs" style={{ color: 'rgba(250,248,245,0.8)' }}>{credits.subject}</p>}
              {credits.photographer && <p className="text-[10px] mt-1" style={{ color: 'rgba(250,248,245,0.5)' }}>Photography by {credits.photographer}</p>}
              {credits.writer && <p className="text-[10px]" style={{ color: 'rgba(250,248,245,0.5)' }}>Written by {credits.writer}</p>}
            </div>
          )}
          </>}
        </div>
      </div>
    );
  }

  // Table of Contents
  //
  // A contents page is an index, so every line in it is a door: the folio prints the page
  // and the line turns the book to it.
  //
  // It is built from the PAGES, not from the article records. A page is what the book
  // actually prints — its heading, its folio, its plate — and an issue can carry pages that
  // never had an article filed against them. An index built from the articles silently
  // leaves those out, and a contents with a gap in it is worse than no contents at all.
  // Read from the pages, the index can never drift from what is bound.
  if (page.layout_type === 'toc') {
    const sections = issue.sections || [];
    const season = seasonLine(issue);

    const EDITION = {
      overall: 'The register, overall',
      women: 'The register, women',
      men: 'The register, men',
    };
    const FIRST_LABEL = {
      overall: 'First, overall',
      women: 'First, women',
      men: 'First, men',
    };
    const NEXT_LABEL = {
      overall: 'Second and third, overall',
      women: 'Second and third, women',
      men: 'Second and third, men',
    };
    // The pages that are not entries: the cover, the masthead behind it, and the contents
    // itself. A section made only of those is a section the index does not name.
    const UNLISTED = ['cover', 'masthead', 'toc'];

    const contents = sections
      .map((section) => {
        // A page that never had an article filed against it still belongs to the hand that
        // wrote the run it sits in, so the credit is read from the section rather than left
        // blank on the middle pages of a letter.
        const sectionWriter =
          articles.find((a) => a.section_id === section.id && a.writer_credit)?.writer_credit || null;

        // The articles filed against this section, and the one a page belongs to: the last
        // filed at or before its folio. A letter that runs across four pages is one story,
        // and one line in the index, not four.
        const filed = articles.filter(
          (a) => a.section_id === section.id && typeof a.page_number === 'number'
        );
        const articleAt = (n) =>
          filed.reduce(
            (best, a) => (a.page_number <= n && (!best || a.page_number > best.page_number) ? a : best),
            null
          );

        const rows = [];
        pages
          .filter((p) => p.section_id === section.id && !UNLISTED.includes(p.layout_type))
          // Half of a section plate carries no name of its own: it is the other half of the
          // opening beside it, so it is turned to by turning to its twin.
          .filter((p) => p.layout_type !== 'chapter_divider' || p.chapter_label)
          .slice()
          .sort((a, b) => a.page_number - b.page_number)
          .forEach((p) => {
            const heading = (p.content_blocks || []).find((b) => b.type === 'heading')?.text;
            // A spread, an opening and a register stand on their own: they are the things a
            // reader turns to, not pages a story happens to run across.
            const pair = p.layout_type === 'next_face' || p.layout_type === 'next_record';
            const spread =
              pair || p.layout_type === 'first_face' || p.layout_type === 'first_record';
            const stands =
              spread || p.layout_type === 'chapter_divider' || p.layout_type === 'results';
            const article = stands ? null : articleAt(p.page_number);

            // What a run is filed under: the spread it belongs to, the article that opened
            // it, or the page itself when nothing was ever filed against it.
            const key = spread
              ? `${pair ? 'next' : 'first'}:${p.results_cohort || 'overall'}`
              : stands || !article
                ? `p:${p.id}`
                : `a:${article.id}`;

            const last = rows[rows.length - 1];
            if (last && last.key === key) {
              last.to = p.page_number;
              return;
            }

            rows.push({
              key,
              from: p.page_number,
              to: p.page_number,
              title: spread
                ? (pair ? NEXT_LABEL : FIRST_LABEL)[p.results_cohort || 'overall']
                : p.layout_type === 'results'
                  ? EDITION[p.results_cohort] || 'The register'
                  : p.layout_type === 'chapter_divider'
                    ? p.chapter_label
                    : heading || article?.title || section.name,
              teaser: spread
                ? pair
                  ? 'The two who follow the first, on one plate'
                  : 'The top of the register, in a face and a page'
                : p.layout_type === 'results'
                  ? 'The edition, read live from the record'
                  : article?.teaser || null,
              // A portrait page is about its subject, not by them: the byline belongs to
              // the article beside it, so it is never printed under her own name.
              writer: p.layout_type === 'profile' ? null : article?.writer_credit || sectionWriter,
              photographer: article?.photographer_credit || null,
              opening: p.layout_type === 'chapter_divider',
            });
          });

        return {
          ...section,
          rows,
          from: rows.length ? rows[0].from : null,
          to: rows.length ? rows[rows.length - 1].to : null,
        };
      })
      .filter((section) => section.rows.length);

    const foliosOf = (from, to) => {
      if (!from) return '';
      const first = String(from).padStart(2, '0');
      if (!to || to === from) return first;
      return `${first}–${String(to).padStart(2, '0')}`;
    };

    // The book is turned by folio, not by array position: the index is read off the issue
    // itself, so a jump lands on the page printed beside it.
    const turnTo = (n) => {
      const index = pages.findIndex((p) => p.page_number === n);
      onGoToPage?.(index >= 0 ? index : Math.max(0, n - 1));
    };

    const line = (row) => (
      <>
        <span className="w-12 flex-shrink-0 text-right text-[10px] font-mono" style={{ color: P.gold }}>
          {foliosOf(row.from, row.to)}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={`block leading-tight group-hover:underline decoration-1 underline-offset-2 ${
              row.opening ? 'text-[10px] font-bold uppercase tracking-[0.18em]' : 'text-xs font-medium'
            }`}
            style={{
              color: row.opening ? P.copper : P.navy,
              textDecorationColor: `${P.copper}88`,
            }}
          >
            {row.title}
          </span>
          {row.teaser && (
            <span className="mt-0.5 block text-[10px] leading-tight" style={{ color: 'rgba(30,58,90,0.5)' }}>
              {row.teaser}
            </span>
          )}
          {(row.writer || row.photographer) && (
            <span className="mt-0.5 block text-[9px]" style={{ color: 'rgba(184,115,51,0.7)' }}>
              {row.writer}
              {row.writer && row.photographer ? ' · ' : ''}
              {row.photographer}
            </span>
          )}
        </span>
        {onGoToPage && (
          <ChevronRight
            className="h-3 w-3 flex-none self-center opacity-30 transition-opacity group-hover:opacity-100"
            style={{ color: P.copper }}
            aria-hidden="true"
          />
        )}
      </>
    );

    const lineRow = (row) =>
      onGoToPage ? (
        <button
          key={row.key}
          type="button"
          onClick={() => turnTo(row.from)}
          className="group -mx-1 flex w-full items-baseline gap-2 rounded-sm px-1 py-1.5 text-left transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: P.copper }}
          aria-label={`Turn to page ${row.from}: ${row.title}`}
        >
          {line(row)}
        </button>
      ) : (
        <div key={row.key} className="flex items-baseline gap-2 py-1.5">
          {line(row)}
        </div>
      );

    return (
      <div className="w-full h-full overflow-hidden flex flex-col" style={{ background: P.cream }}>
        <div className="page-scroll flex-1 overflow-y-auto" {...{ [PAGE_SCROLL_ATTR]: '' }} ref={scrollRef}>
          <PinnedPageHead className="px-6 sm:px-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.4em] mb-2" style={{ color: P.gold }}>Contents</p>
            <h2 className="font-serif text-xl sm:text-2xl" style={{ color: P.navy }}>{issue.title}</h2>
            {season && (
              <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.26em]" style={{ color: P.copper }}>
                {season}
              </p>
            )}
            {issue.subtitle && <p className="text-[11px] mt-1" style={{ color: 'rgba(30,58,90,0.5)' }}>{issue.subtitle}</p>}
          </PinnedPageHead>
          <div className="space-y-5 px-6 pb-6 pt-5 sm:px-8">
            {contents.map((section) => (
              <div key={section.id}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: P.copper }}>{section.name}</span>
                  <div className="flex-1 h-px" style={{ background: 'rgba(30,58,90,0.1)' }} />
                  <span className="text-[9px] font-mono" style={{ color: 'rgba(30,58,90,0.4)' }}>{foliosOf(section.from, section.to)}</span>
                </div>
                {section.rows.map(lineRow)}
              </div>
            ))}
            {contents.length === 0 && (
              <p className="text-xs text-center py-8" style={{ color: 'rgba(30,58,90,0.4)' }}>
                This issue has no pages to index yet.
              </p>
            )}
          </div>
        </div>
        <div className="flex-shrink-0 px-6 py-1 text-center" style={{ borderTop: `1px solid ${P.gold}20` }}>
          <span className="text-[10px] font-mono" style={{ color: 'rgba(30,58,90,0.3)' }}>
            {String(pageNumber).padStart(2, '0')} <span style={{ opacity: 0.5 }}>/ {String(totalPages).padStart(2, '0')}</span>
          </span>
        </div>
      </div>
    );
  }

  // The credits plate: the people the volume owes, named once at the front of the book.
  if (page.layout_type === 'credits') {
    return <CreditsPage blocks={blocks} pageNumber={pageNumber} totalPages={totalPages} scrollRef={scrollRef} />;
  }

  // Chapter divider: a part of the book, or one region of the index opened by its own
  // line — what the opening carries, stated before a reader turns into it.
  if (page.layout_type === 'chapter_divider') {
    const carries = blocks[0]?.type === 'body' ? blocks[0].text : '';
    return (
      <ChapterDivider
        page={page}
        carries={carries}
        side={side}
        imageUrl={page.background_image_url}
        credit={page.background_credit}
      />
    );
  }

  // Pull quote: her voice at the size of the paper. When the page carries the read as
  // well, the quote is the plate at its head and the body runs beneath it — and the page
  // rolls, so it is read rather than flashed.
  if (page.layout_type === 'pull_quote') {
    const quoteBlock = blocks.find((b) => b.type === 'pull_quote') || {};
    const kicker = blocks.find((b) => b.type === 'kicker');
    const read = blocks.filter((b) => b.type === 'body');

    if (!read.length) {
      return (
        <div className="relative w-full h-full flex flex-col items-center justify-center p-10 text-center" style={{ background: P.cream }}>
          <div className="text-6xl font-serif leading-none mb-4" style={{ color: P.gold, opacity: 0.3 }}>“</div>
          <p className="font-serif text-lg sm:text-xl leading-relaxed ppc-rise" style={{ color: P.navy }}>
            {quoteBlock.text || 'A pull quote will appear here.'}
          </p>
          {quoteBlock.attribution && (
            <p className="text-xs mt-6 ppc-rise" style={{ color: P.copper, animationDelay: '0.2s' }}>— {quoteBlock.attribution}</p>
          )}
        </div>
      );
    }

    return (
      <div className="w-full h-full overflow-hidden flex flex-col" style={{ background: P.cream }}>
        <div className="page-scroll flex-1 overflow-y-auto" {...{ [PAGE_SCROLL_ATTR]: '' }} ref={scrollRef}>
          <ReadAlongCursor cursor={cursor} />
          <div className="px-6 pb-6 pt-7 sm:px-8">
            {kicker?.text && (
              <p className="mb-4 text-[9px] font-bold uppercase tracking-[0.4em]" style={{ color: P.copper }}>{kicker.text}</p>
            )}
            <div className="font-serif text-5xl leading-none mb-3" style={{ color: P.gold, opacity: 0.32 }}>“</div>
            <p className="font-serif text-xl leading-snug sm:text-2xl" style={{ color: P.navy }}>
              {quoteBlock.text || 'A pull quote will appear here.'}
            </p>
            {quoteBlock.attribution && (
              <p className="mt-5 text-[10px] uppercase tracking-[0.24em]" style={{ color: P.copper }}>
                — {quoteBlock.attribution}
              </p>
            )}
            <div className="my-5 h-px w-12" style={{ background: `${P.copper}66` }} />
            {read.map((block, i) => <BlockRenderer key={i} block={block} lead={i === 0} />)}
          </div>
        </div>
        <div className="flex-shrink-0 px-6 py-1 text-center" style={{ borderTop: `1px solid ${P.gold}20` }}>
          <span className="text-[10px] font-mono" style={{ color: 'rgba(30,58,90,0.3)' }}>
            {String(pageNumber).padStart(2, '0')} <span style={{ opacity: 0.5 }}>/ {String(totalPages).padStart(2, '0')}</span>
          </span>
        </div>
      </div>
    );
  }

  // The measurement, on the page.
  //
  // One edition of the published field, held as a spread: the head of the register in
  // portraits and positions, the three editions switched on the page itself, and the whole
  // register one press away. It reads live rather than being frozen into blocks, so the
  // issue can never print an order the platform has since changed.
  if (page.layout_type === 'results') {
    return <ResultsSpread page={page} />;
  }

  // The first of an edition, held as a spread: the face on one page, the standing and the
  // way through to the record on the page facing it. Both halves read the register live,
  // keyed by results_cohort, so neither can print a first place the platform has changed.
  if (page.layout_type === 'first_face') {
    return <FirstPlaceFace page={page} pageNumber={pageNumber} totalPages={totalPages} />;
  }

  if (page.layout_type === 'first_record') {
    return (
      <FirstPlaceRecord
        page={page}
        pageNumber={pageNumber}
        totalPages={totalPages}
        scrollRef={scrollRef}
      />
    );
  }

  // The two who follow the first, on a spread they share — also read live.
  if (page.layout_type === 'next_face') {
    return <NextFaces page={page} pageNumber={pageNumber} totalPages={totalPages} />;
  }

  if (page.layout_type === 'next_record') {
    return (
      <NextRecord
        page={page}
        pageNumber={pageNumber}
        totalPages={totalPages}
        scrollRef={scrollRef}
      />
    );
  }

  // The face page of a spread: the portrait to the trim, her standing and name over it.
  if (page.layout_type === 'feature_spread') {
    return (
      <FaceSpread
        blocks={blocks}
        imageUrl={bg}
        pageNumber={pageNumber}
        totalPages={totalPages}
        nomineeId={pageNomineeId}
      />
    );
  }

  // Colophon
  // Ad Astra: the back of the book — the issue's calls to action gathered with the part and
  // page each came from, then the issue's own parts, then the colophon.
  if (page.layout_type === 'colophon') {
    return (
      <AdAstraPage
        page={page}
        issue={issue}
        pages={pages}
        pageNumber={pageNumber}
        totalPages={totalPages}
        scrollRef={scrollRef}
        onGoToPage={onGoToPage}
      />
    );
  }

  // Masthead
  if (page.layout_type === 'masthead') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center" style={{ background: P.cream }}>
        <span className="text-[10px] font-bold uppercase tracking-[0.4em] mb-4" style={{ color: P.gold }}>TOP 100</span>
        <h2 className="font-serif text-xl mb-2" style={{ color: P.navy }}>{issue.title}</h2>
        {seasonLine(issue) && (
          <p className="text-[8px] font-bold uppercase tracking-[0.28em] mb-1.5" style={{ color: P.copper }}>
            {seasonLine(issue)}
          </p>
        )}
        {issue.subtitle && <p className="text-xs" style={{ color: 'rgba(30,58,90,0.5)' }}>{issue.subtitle}</p>}
        <div className="w-10 h-px my-6" style={{ background: P.copper }} />
        {issue.preface && <p className="text-xs leading-relaxed max-w-xs" style={{ color: 'rgba(30,58,90,0.7)' }}>{issue.preface}</p>}
      </div>
    );
  }

  // Profile. A portrait page leads with the face, full width and cropped at the top
  // rather than to a thumbnail: the region she is indexed under, her name, her stand,
  // the country she works from, her own words, then the institutional read.
  if (page.layout_type === 'profile') {
    const image = blocks.find((b) => b.type === 'image');
    const heading = blocks.find((b) => b.type === 'heading');
    const byline = blocks.find((b) => b.type === 'byline');
    const kicker = blocks.find((b) => b.type === 'kicker');
    // The head — the region she is indexed under, her name, her stand — is the page's own
    // plate, so the body picks up with what follows it. The portrait is the banner above
    // the plate, not a block of the body.
    // The lead portrait is the banner above her plate. Any further photograph the editor
    // sets on the page runs with the body, so a second plate is composed into the read
    // instead of being dropped.
    const leadImageIndex = blocks.findIndex((b) => b.type === 'image');
    const rest = blocks.filter((b, i) => i !== leadImageIndex && !['kicker', 'heading', 'byline'].includes(b.type));
    const firstBody = rest.findIndex((b) => b.type === 'body');

    return (
      <div className="w-full h-full overflow-hidden flex flex-col" style={{ background: P.cream }}>
        <div className="page-scroll flex-1 overflow-y-auto" {...{ [PAGE_SCROLL_ATTR]: '' }} ref={scrollRef}>
          <ReadAlongCursor cursor={cursor} />
          {image?.url ? (
            <figure className="relative">
              {/* The crop steps from side to side down the run, so a wall of portraits
                  never reads as the same photograph a hundred times over. */}
              <img
                src={image.url}
                alt={heading?.text || ''}
                className="w-full h-60 sm:h-80 object-cover"
                style={{ ...PORTRAIT_FOCUS, objectPosition: pageNumber % 2 ? '46% 24%' : '54% 18%' }}
              />
              {image.caption && (
                <figcaption
                  className="absolute bottom-0 left-0 right-0 px-4 py-2.5 text-[8.5px] font-bold uppercase tracking-[0.24em]"
                  style={{ color: P.cream, background: 'linear-gradient(180deg, rgba(7,15,31,0) 0%, rgba(7,15,31,0.78) 100%)' }}
                >
                  {image.caption}
                </figcaption>
              )}
            </figure>
          ) : (
            <div className="h-16" />
          )}
          {/* The plate is the page's banner, and it pins: once the portrait has gone by,
              the region, the name and the stand stay at the head of the frame, with the
              portrait itself collapsed into a seal beside them. */}
          <PinnedPageHead className="px-5 pt-3 sm:px-7" portraitUrl={image?.url}>
            {kicker?.text && (
              <p className="text-[9px] font-bold uppercase tracking-[0.32em] mb-2" style={{ color: P.gold }}>{kicker.text}</p>
            )}
            {heading?.text && (
              <HonoreeLink
                nomineeId={pageNomineeId}
                name={heading.text}
                className="group block w-fit"
              >
                <h2
                  className="font-serif text-2xl sm:text-3xl leading-tight group-hover:underline decoration-1 underline-offset-4"
                  style={{ color: P.navy, textDecorationColor: `${P.copper}88` }}
                >
                  {heading.text}
                </h2>
              </HonoreeLink>
            )}
            {byline?.text && <p className="text-[11px] mt-2 leading-relaxed" style={{ color: P.copper }}>{byline.text}</p>}
            {pageNomineeId && (
              <HonoreeLink
                nomineeId={pageNomineeId}
                name={heading?.text}
                className="mt-2 flex w-fit items-center gap-1 text-[8px] font-bold uppercase tracking-[0.26em]"
                style={{ color: P.copper }}
              >
                Open profile <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
              </HonoreeLink>
            )}
          </PinnedPageHead>
          <div className="px-5 pb-6 pt-4 sm:px-7">
            <div className="w-10 h-px mb-4" style={{ background: `${P.copper}66` }} />
            {rest.map((block, i) => (
              block.type === 'image'
                ? <PageImageBand key={i} block={block} />
                : <BlockRenderer key={i} block={block} lead={i === firstBody} />
            ))}
          </div>
        </div>
        <div className="flex-shrink-0 px-6 py-1 text-center" style={{ borderTop: `1px solid ${P.gold}20` }}>
          <span className="text-[10px] font-mono" style={{ color: 'rgba(30,58,90,0.3)' }}>
            {String(pageNumber).padStart(2, '0')} <span style={{ opacity: 0.5 }}>/ {String(totalPages).padStart(2, '0')}</span>
          </span>
        </div>
      </div>
    );
  }

  // A plate: two faces or more held on one page, each with the standing it holds. The page
  // carries photographs and nothing to read, so it never rolls — it is looked at.
  // A tile is a photograph the composer gave a name and a standing to — which is how a
  // plate is told apart from an article that happens to carry pictures.
  const plateTiles = blocks.filter((b) => b.type === 'image' && b.text && b.attribution);
  if (plateTiles.length >= 2) {
    return (
      <PortraitPlate
        label={blocks.find((b) => b.type === 'kicker')?.text}
        tiles={plateTiles.map((tile) => ({
          url: tile.url,
          name: tile.text,
          line: tile.caption,
          standing: tile.attribution,
          nomineeId: resolveNomineeId(tile.nominee_id, tile.text, nomineeByTitle),
        }))}
        pageNumber={pageNumber}
        totalPages={totalPages}
      />
    );
  }

  // Default: article page with content blocks. The opening kicker, title and byline are
  // the page's head, and they pin; the body picks up beneath them, so nothing is set twice.
  const leadBody = blocks.findIndex((b) => b.type === 'body');
  let headEnd = 0;
  while (headEnd < blocks.length && HEAD_TYPES.includes(blocks[headEnd].type)) headEnd += 1;

  return (
    <div className="w-full h-full overflow-hidden flex flex-col" style={{ background: P.cream }}>
      <div className="page-scroll flex-1 overflow-y-auto" {...{ [PAGE_SCROLL_ATTR]: '' }} ref={scrollRef}>
        <ReadAlongCursor cursor={cursor} />
        {headEnd > 0 && (
          <PinnedPageHead className="px-6 sm:px-8">
            {blocks.slice(0, headEnd).map((block, i) => <BlockRenderer key={i} block={block} />)}
          </PinnedPageHead>
        )}
        <div className="px-6 pb-6 pt-4 sm:px-8">
          {groupPanels(blocks.slice(headEnd)).map((item) => (
            item.panels
              // A sheet of panels — the page's own beats, unfolded as the issue plays.
              ? <PanelGrid key={`panels-${item.index}`} panels={item.panels} progress={playing ? progress : null} />
              : <BlockRenderer key={item.index} block={item.block} lead={headEnd + item.index === leadBody} />
          ))}
        </div>
      </div>
      {/* Page number footer */}
      <div className="flex-shrink-0 px-6 py-1 text-center" style={{ borderTop: `1px solid ${P.gold}20` }}>
        <span className="text-[10px] font-mono" style={{ color: 'rgba(30,58,90,0.3)' }}>
          {String(pageNumber).padStart(2, '0')} <span style={{ opacity: 0.5 }}>/ {String(totalPages).padStart(2, '0')}</span>
        </span>
      </div>
    </div>
  );
}

function BlockRenderer({ block, lead = false }) {
  switch (block.type) {
    case 'kicker':
      return <p className="text-[10px] font-bold uppercase tracking-[0.3em] mb-3" style={{ color: P.gold }}>{block.text}</p>;
    case 'heading':
      // A page's title is its title: set at a size a reader meets it at, not at the size
      // of a section break inside the copy.
      return <h2 className="font-serif text-xl sm:text-2xl leading-tight mb-3" style={{ color: P.navy }}>{block.text}</h2>;
    case 'byline':
      return (
        <p className="text-xs italic mb-4" style={{ color: P.copper }}>
          <TextWithLinks text={block.text} linkClassName="underline decoration-1 underline-offset-2" linkStyle={{ color: P.copper }} />
        </p>
      );
    case 'signature':
      // Where a letter is signed: the name set in the face the book is set in, under one
      // copper rule, with the volume it was written for printed small beneath it.
      return (
        <div className="mt-6 mb-4">
          <div className="w-10 h-px mb-3" style={{ background: P.copper }} />
          <p className="font-serif italic leading-none" style={{ color: P.navy, fontSize: '1.45rem' }}>
            {block.text}
          </p>
          {block.attribution && (
            <p className="mt-2.5 text-[9px] font-bold uppercase tracking-[0.3em]" style={{ color: P.copper }}>
              {block.attribution}
            </p>
          )}
        </div>
      );
    case 'body': {
      // The page's opening paragraph is set with a drop cap, the way a magazine opens
      // a story — dropped only when it opens on a letter, never on a figure.
      const opened = lead && /^[A-Za-z]/.test(block.text || '');
      return (
        <p
          className={`leading-relaxed mb-3 ${lead ? 'text-[13px] sm:text-[15px]' : 'text-xs sm:text-sm'} ${opened ? 'first-letter:float-left first-letter:font-serif first-letter:text-[2.6rem] first-letter:leading-[0.78] first-letter:pr-1.5 first-letter:text-[#B87333]' : ''}`}
          style={{ color: 'rgba(30,58,90,0.8)' }}
          {...{ [READ_ALONG_ATTR]: '' }}
        >
          <TextWithLinks
            text={block.text}
            linkClassName="underline decoration-1 underline-offset-2"
            linkStyle={{ color: P.copper }}
          />
        </p>
      );
    }
    case 'cta': {
      // The page's own action: an address printed as a key rather than as body copy, so a
      // reader who has just been told what to do can do it without leaving the paper.
      return (
        <div className="mb-4">
          <MagazineLink
            href={block.url}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ background: P.copper, color: P.cream, outlineColor: P.navy }}
          >
            {block.text || 'Read more'}
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </MagazineLink>
          {block.caption && (
            <p className="mt-1.5 text-[10px]" style={{ color: 'rgba(30,58,90,0.45)' }}>{block.caption}</p>
          )}
        </div>
      );
    }
    case 'house_note':
      // A placed line rather than editorial: the house's travel desk, set where a magazine
      // prints a small advertisement. It is drawn in its own rule and names who is paid, so a
      // reader always knows which of the two kinds of writing they are looking at.
      return <TravelNote block={block} />;
    case 'image':
      // A picture set in the body is a plate, not a thumbnail: it runs to the trim of the
      // page on both sides, square-cut, and its caption sits under it in the small caps the
      // book credits with. A picture carrying narration is a panel, and panels are gathered
      // and played by the page rather than printed here.
      if (!block.text) {
        return (
          <figure className="-mx-6 mb-5 sm:-mx-8">
            {block.url && (
              <img src={block.url} alt={block.caption || ''} className="block w-full h-auto" />
            )}
            {(block.caption || block.attribution) && (
              <figcaption className="mt-2 px-6 sm:px-8">
                {block.caption && (
                  <span
                    className="block text-[8.5px] font-bold uppercase leading-relaxed tracking-[0.22em]"
                    style={{ color: 'rgba(30,58,90,0.42)' }}
                  >
                    {block.caption}
                  </span>
                )}
                {/* The credit belongs to whoever made the picture, printed in the copper the
                    book reserves for its record lines and exactly as the archive records it.
                    A plate the book cannot credit is a plate the book does not print. */}
                {block.attribution && (
                  <span
                    className="mt-1 block text-[8px] font-bold uppercase leading-relaxed tracking-[0.18em]"
                    style={{ color: P.copper }}
                  >
                    {block.attribution}
                  </span>
                )}
              </figcaption>
            )}
          </figure>
        );
      }
      return (
        <figure className="mb-4">
          {block.url && <img src={block.url} alt={block.caption || ''} className="w-full rounded-lg mb-1" />}
          {block.caption && <figcaption className="text-[10px] text-center" style={{ color: 'rgba(30,58,90,0.4)' }}>{block.caption}</figcaption>}
          {block.attribution && (
            <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-center" style={{ color: P.copper }}>
              {block.attribution}
            </p>
          )}
        </figure>
      );
    case 'pull_quote':
      return (
        <blockquote className="my-4 pl-4" style={{ borderLeft: `3px solid ${P.gold}` }}>
          <p
            className="font-serif text-base italic leading-relaxed"
            style={{ color: P.navy }}
            {...{ [READ_ALONG_ATTR]: '' }}
          >
            {block.text}
          </p>
          {block.attribution && <p className="text-xs mt-2" style={{ color: P.copper }}>— {block.attribution}</p>}
        </blockquote>
      );
    case 'divider':
      return <div className="w-12 h-px mx-auto my-4" style={{ background: P.gold, opacity: 0.4 }} />;
    case 'spacer':
      return <div className="h-4" />;
    default:
      return null;
  }
}