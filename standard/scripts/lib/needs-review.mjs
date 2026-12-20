// The one reader of the review marker (standard ADR-057, revised by standard ADR-058): an
// artifact written under `suggest` or `stub` opens with a blockquote starting
// `[NEEDS REVIEW]` that names a backlog row as `Backlog: <ID>.`. self-verify counts the
// files carrying it, elicitation-provenance proves the named rows exist, and the dashboard
// lists them - all three through this file, so they cannot disagree about what a marker is.

const HAS_MARKER_RE = /^>\s*\[NEEDS REVIEW\]/m;
const MARKER_BLOCK_RE = /^>\s*\[NEEDS REVIEW\][^\n]*(?:\n>[^\n]*)*/gm;
const BACKLOG_ID_RE = /Backlog:\s*([A-Za-z][\w-]*)\s*\./;

// The block is read as its prose, not as its markup: `\s` spans the newline but stops at the
// next line's `>`, so a marker whose id wrapped onto the next quoted line - which any repo
// that wraps prose at a column will write - would otherwise name no row at all.
const unquote = (block) => block.replace(/^>[ \t]?/gm, "");

// A marker inside a fenced block is an example of one - the records that define the marker
// quote it that way - and an example waits on nobody.
const unfenced = (text) => {
  let fence = null;
  return text
    .split("\n")
    .map((line) => {
      const m = line.match(/^\s*(`{3,}|~{3,})/);
      if (m && (!fence || (m[1][0] === fence[0] && m[1].length >= fence.length))) {
        fence = fence ? null : m[1];
        return "";
      }
      return fence ? "" : line;
    })
    .join("\n");
};

export const hasMarker = (text) => HAS_MARKER_RE.test(unfenced(text));

// Every marker block in the text, in order: the backlog id it names (null when it names
// none) and its prose with the label and line breaks taken out.
export const markers = (text) =>
  (unfenced(text).match(MARKER_BLOCK_RE) || []).map((block) => {
    const prose = unquote(block);
    return {
      backlog: BACKLOG_ID_RE.exec(prose)?.[1] ?? null,
      note: prose.replace(/^\s*\[NEEDS REVIEW\]\s*/, "").replace(/\s+/g, " ").trim(),
    };
  });
