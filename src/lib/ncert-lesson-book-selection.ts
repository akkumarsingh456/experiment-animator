export type ChapterBookCandidate = {
  id: string;
  file_name: string;
  chapterPage: number | null;
  contentsPage: number | null;
  printedPage: number | null;
  evidenceScore: number;
};

/** Pick only a PDF whose extracted index, chapter text, or exact metadata
 * supports the requested chapter. Never guess from class/subject alone. */
export function selectNcertChapterBook<T extends ChapterBookCandidate>(
  candidates: T[],
  subject: string,
  preferredBookId?: string,
): T | undefined {
  if (preferredBookId) return candidates.find(candidate => candidate.id === preferredBookId);
  const ranked = [...candidates].sort((a, b) => {
    if (b.evidenceScore !== a.evidenceScore) return b.evidenceScore - a.evidenceScore;
    const aPartOne = /(?:part|physics)[ _-]*1(?:\D|$)|(?:^|[_ -])1\.pdf$/i.test(a.file_name);
    const bPartOne = /(?:part|physics)[ _-]*1(?:\D|$)|(?:^|[_ -])1\.pdf$/i.test(b.file_name);
    if (aPartOne !== bPartOne && /\bphysics\b/i.test(subject)) return aPartOne ? -1 : 1;
    return 0;
  });
  return ranked[0]?.evidenceScore > 0 ? ranked[0] : undefined;
}
