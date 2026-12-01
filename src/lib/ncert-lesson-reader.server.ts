import { bookMatchesLesson } from "@/lib/generate.functions";
import { isNcertBookCandidateForSubject, isNcertExtractedTextForSubject } from "@/lib/ncert-book-language";
import { selectNcertChapterBook } from "@/lib/ncert-lesson-book-selection";

const clean = (value: string) => value.toLowerCase().replace(/\.pdf$/i, "").replace(/^chapter\s*\d+\s*[:.\-]?\s*/i, "").replace(/\([^)]*\)/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

type PageRow = { page_number: number; text: string };
type BookRow = { id: string; class: string; subject: string; chapter: string; file_name: string; storage_path: string; source_kind?: string | null };

function findContentsEntry(pageRows: PageRow[], wanted: string) {
  for (const row of pageRows) {
    const text = String(row.text || "");
    if (!/\b(?:contents|table of contents)\b/i.test(text.slice(0, 1400))) continue;
    const lines = text.split(/\r?\n/).map(line => line.replace(/[.·…]{2,}/g, " ").trim()).filter(Boolean);
    for (let index = 0; index < lines.length; index++) {
      if (wanted.length < 4 || !clean(lines[index]).includes(wanted)) continue;
      for (const candidate of lines.slice(index, Math.min(lines.length, index + 3))) {
        const trailing = candidate.match(/(?:^|\s)(\d{1,3})\s*$/);
        if (trailing && Number(trailing[1]) > 0) return { contentsPage: row.page_number, printedPage: Number(trailing[1]) };
      }
    }
  }
  return { contentsPage: null as number | null, printedPage: null as number | null };
}

async function readBookPages(db: any, bookId: string): Promise<PageRow[]> {
  const rows: PageRow[] = [];
  for (let from = 0; ; from += 500) {
    const { data, error } = await db.from("ncert_pages").select("page_number,text")
      .eq("book_id", bookId).order("page_number", { ascending: true }).range(from, from + 499);
    if (error) return rows;
    rows.push(...((data || []) as PageRow[]));
    if (!data || data.length < 500) break;
  }
  return rows;
}

export async function resolveNcertLessonBook(data: { klass: string; subject: string; chapter: string; bookId?: string }) {
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const rows: BookRow[] = [];
  for (let from = 0; ; from += 500) {
    const { data: batch, error } = await db.from("ncert_books")
      .select("id,class,subject,chapter,file_name,storage_path,source_kind")
      .order("id", { ascending: true }).range(from, from + 499);
    if (error) throw new Error("The uploaded textbook library could not be checked: " + error.message);
    rows.push(...((batch || []) as BookRow[]));
    if (!batch || batch.length < 500) break;
  }

  const requestedSubject = data.subject.trim().toLowerCase();
  const isJuniorScience = Number(data.klass.replace(/\D/g, "")) <= 10 && requestedSubject === "science";
  const candidates = rows.filter(book => {
    if (!book.storage_path || book.source_kind === "reference" || !isNcertBookCandidateForSubject(book, data.subject)) return false;
    const metadata = { class: String(book.class || ""), subject: String(book.subject || ""), file_name: book.file_name, chapter: book.chapter };
    if (!bookMatchesLesson(metadata, data.klass, data.subject)) return false;
    const identity = String(book.file_name || "") + " " + String(book.chapter || "");
    if (isJuniorScience && /political[_\s-]*science|democratic[_\s-]*politics|social[_\s-]*science|civics|history|geography|economics/i.test(identity)) return false;
    if (requestedSubject === "political science" && /\bscience\b/i.test(String(book.file_name || "").replace(/political[_\s-]*science/ig, ""))) return false;
    return true;
  });
  // A teacher may pick a different uploaded NCERT edition. Keep all normal
  // class, subject and English-language checks; never trust a browser path.
  const scopedCandidates = data.bookId ? candidates.filter(book => book.id === data.bookId) : candidates;
  if (!scopedCandidates.length) return null;

  const wanted = clean(data.chapter);
  // Check the extracted contents/index of every eligible volume before selecting.
  // This prevents a valid Part II PDF from winning merely because it was uploaded first.
  const inspected = (await Promise.all(scopedCandidates.map(async book => {
    const pageRows = await readBookPages(db, book.id);
    const contents = findContentsEntry(pageRows, wanted);
    const chapterRow = pageRows.find(row => {
      const text = String(row.text || "");
      return !/\b(?:contents|table of contents|index)\b/i.test(text.slice(0, 900)) && wanted.length >= 5 && clean(text).includes(wanted);
    });
    const chapterPage = chapterRow && Number.isInteger(chapterRow.page_number) && chapterRow.page_number > 0 ? chapterRow.page_number : null;
    const metadataExact = clean(String(book.chapter || "")) === wanted || clean(String(book.file_name || "")) === wanted;
    const evidenceScore = contents.printedPage ? 10000 : chapterPage ? 6000 : metadataExact ? 3000 : 0;
    const languageMatches = isNcertExtractedTextForSubject(pageRows.slice(0, 12).map(row => row.text || "").join(" "), data.subject);
    return { book, contents, chapterPage, evidenceScore, languageMatches };
  }))).filter(item => item.languageMatches);
  const selected = selectNcertChapterBook(inspected.map(item => ({
    ...item.book,
    contentsPage: item.contents.contentsPage,
    printedPage: item.contents.printedPage,
    chapterPage: item.chapterPage,
    evidenceScore: item.evidenceScore,
  })), data.subject, data.bookId);
  if (!selected) return null;
  const chosen = selected;
  const { data: stored, error: storedError } = await db.from("ncert_books")
    .select("id,class,subject,chapter,file_name,storage_path")
    .eq("id", chosen.id).maybeSingle();
  if (storedError || !stored?.storage_path) return null;

  const signed = await db.storage.from("ncert-pdfs").createSignedUrl(stored.storage_path, 300);
  if (!signed.data?.signedUrl) throw new Error("The uploaded textbook PDF could not be opened.");
  return {
    id: stored.id as string,
    name: stored.file_name as string,
    signedUrl: signed.data.signedUrl,
    chapterPage: chosen.chapterPage,
    contentsPage: chosen.contentsPage,
    printedPage: chosen.printedPage,
  };
}
