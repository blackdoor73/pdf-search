/**
 * Combines a page's embedded text layer with what OCR read from its image.
 *
 * OCR runs on any page under PAGE_TEXT_CHAR_MIN characters, which includes
 * genuine digital pages that are simply short (a title page, a one-line
 * notice). Replacing the text layer there swaps exact text for a guess, and a
 * misread makes a word that is plainly in the document unfindable. So the
 * text layer always survives and OCR only ever adds to it.
 *
 * Pure and dependency-free so it is unit-testable under `node --test`.
 */

/** Same words, ignoring the case and spacing differences OCR introduces. */
function lineKey(line: string): string {
  return line.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
}

/**
 * Text-layer lines first, then the OCR lines that are not repeats of them.
 * Without the repeat check, every match on such a page would count twice.
 */
export function mergeOcrLines(textLines: string[], ocrLines: string[]): string[] {
  const known = new Set(textLines.map(lineKey));
  return [...textLines, ...ocrLines.filter((l) => !known.has(lineKey(l)))];
}
