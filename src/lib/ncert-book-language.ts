const NON_ENGLISH_BOOK_MARKERS = /\b(?:hindi|bhautiki|bhautik(?:i)?|vigyan|rasayan|bhag)\b|[\u0900-\u097f]/iu;

/**
 * Primary lesson sources must be explicitly NCERT-named PDFs. Matching class
 * and subject metadata alone must not admit Oswaal, PW or coaching PDFs.
 * English-script NCERT filenames may omit the word English; Hindi markers
 * are always rejected.
 */
export function isEnglishNcertBookCandidate(book: { file_name?: string | null; chapter?: string | null }) {
  const fileName = String(book.file_name || "").replace(/[_-]+/g, " ").trim();
  if (!/\bncert\b/i.test(fileName)) return false;
  const identity = fileName + " " + String(book.chapter || "");
  return !NON_ENGLISH_BOOK_MARKERS.test(identity.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim());
}

/** Native-language lessons may use their own NCERT editions; other subjects
 * continue to require the English-script edition. */
export function isNcertBookCandidateForSubject(book: { file_name?: string | null; chapter?: string | null }, subject: string) {
  if (/^(hindi|sanskrit)$/i.test(subject.trim())) {
    return /\bncert\b/i.test(String(book.file_name || "").replace(/[_-]+/g, " ").trim());
  }
  return isEnglishNcertBookCandidate(book);
}

/** Catch a Hindi edition when its filename or catalogue metadata is wrong. */
export function isEnglishNcertExtractedText(text: string) {
  const devanagari = (text.match(/[\u0900-\u097f]/gu) || []).length;
  const latin = (text.match(/[A-Za-z]/gu) || []).length;
  const letters = devanagari + latin;
  // Ignore short cover text or occasional Hindi examples in an English book.
  return letters < 100 || devanagari < 80 || devanagari / letters <= 0.18;
}

export function isNcertExtractedTextForSubject(text: string, subject: string) {
  if (!/^(hindi|sanskrit)$/i.test(subject.trim())) return isEnglishNcertExtractedText(text);
  const devanagari = (text.match(/[\u0900-\u097f]/gu) || []).length;
  const latin = (text.match(/[A-Za-z]/gu) || []).length;
  const letters = devanagari + latin;
  // Short front matter cannot reliably establish a language; exact class and
  // subject metadata plus an NCERT filename remain required by the caller.
  return letters < 100 || devanagari / letters > 0.18;
}
