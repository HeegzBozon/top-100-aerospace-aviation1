// The address a volume is read at.
//
// Every issue answers at /magazine/:id — the id-addressed door the studio hands a reviewer,
// which must keep working for every issue in the archive. The annual volume also has a year
// of its own, and that year is the address the house hands out, so anything that builds a
// reader link asks here rather than assembling one by hand and quietly promoting the id.

const SEASON_ADDRESS = {
  44: '/Top100AerospaceAviation2026',
};

const idOf = (issueOrId) => (typeof issueOrId === 'string' ? issueOrId : issueOrId?.id);
const numberOf = (issueOrId) => (typeof issueOrId === 'object' ? issueOrId?.issue_number : null);

const named = (issueOrId) => {
  const number = numberOf(issueOrId);
  return number != null ? SEASON_ADDRESS[number] || null : null;
};

// The book, standing open.
export function issueReaderPath(issueOrId) {
  return named(issueOrId) || `/magazine/${idOf(issueOrId)}`;
}

// The same volume laid open as a field rather than as a book. Only a volume with a year of
// its own has this second reading; anything else falls back to its book.
export function issueFieldPath(issueOrId) {
  const address = named(issueOrId);
  return address ? `${address}/field` : `/magazine/${idOf(issueOrId)}`;
}

export default { issueReaderPath, issueFieldPath };