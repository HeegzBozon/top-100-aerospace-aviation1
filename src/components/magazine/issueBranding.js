// The volume's own line.
//
// An issue is branded once — the season it belongs to, the volume it makes, the number it
// carries — and that one line is printed wherever the book names itself: above the title on
// the cover, under the masthead, at the head of the contents, in the colophon at the back.
// It is held on the issue rather than typed into each page, so the masthead edits the
// volume's line in one place and every surface that names the volume follows.

export function seasonLine(issue) {
  if (!issue) return '';
  const printed = String(issue.cover_kicker || '').trim();
  if (printed) return printed;
  return issue.issue_number ? `Issue #${issue.issue_number}` : '';
}

// The title as the book prints it, with the volume's line stripped out of it. A title that
// already carries the number would otherwise print it twice.
export function issueTitle(issue) {
  const raw = String(issue?.title || '').trim();
  return raw.replace(/\s*[—–-]\s*issue\s*#?\s*\d+.*$/i, '').trim() || raw;
}

export default { seasonLine, issueTitle };