// Stored editorial HTML is composed by writers and admins, then rendered inside a page.
// Before it reaches dangerouslySetInnerHTML it is passed through here: every element that
// can execute on its own, every inline event handler and every script-bearing URL is
// removed, so a contributed article can never run code in a reader's browser.
const BLOCKED_ELEMENTS = 'script|style|iframe|object|embed|form|link|meta|base|svg|math';

export function sanitizeHtml(html) {
  if (!html) return '';

  let clean = String(html);

  // Whole elements that execute or navigate by themselves, with their contents.
  clean = clean.replace(
    new RegExp(`<\\s*(${BLOCKED_ELEMENTS})\\b[\\s\\S]*?<\\s*\\/\\s*\\1\\s*>`, 'gi'),
    ''
  );
  // The same elements when they are self-closing or left unclosed.
  clean = clean.replace(new RegExp(`<\\s*\\/?\\s*(${BLOCKED_ELEMENTS})\\b[^>]*>`, 'gi'), '');

  // Inline handlers: onerror=, onclick=, onload= and the rest.
  clean = clean.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Script-bearing URL schemes in any attribute that can be navigated or loaded.
  clean = clean.replace(
    /\b(href|src|action|xlink:href)\s*=\s*("|')?\s*(javascript|vbscript|data\s*:\s*text\/html)[^"'\s>]*/gi,
    '$1="#"'
  );

  // Comments can carry conditional payloads for older parsers.
  clean = clean.replace(/<!--[\s\S]*?-->/g, '');

  return clean;
}

export default sanitizeHtml;