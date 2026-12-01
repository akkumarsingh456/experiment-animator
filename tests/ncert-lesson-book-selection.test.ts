import { describe, expect, it } from "vitest";
import { selectNcertChapterBook } from "@/lib/ncert-lesson-book-selection";

const candidate = (id: string, file_name: string, evidenceScore: number) => ({
  id,
  file_name,
  chapterPage: null,
  contentsPage: null,
  printedPage: null,
  evidenceScore,
});

describe("selectNcertChapterBook", () => {
  it("chooses the volume with the strongest chapter evidence", () => {
    const partTwo = candidate("part-two", "NCERT_CLASS_12_PHYSICS_2.pdf", 10000);
    const partOne = candidate("part-one", "NCERT_CLASS_12_PHYSICS_1.pdf", 0);
    expect(selectNcertChapterBook([partOne, partTwo], "Physics")?.id).toBe("part-two");
  });

  it("does not guess a textbook when no chapter evidence exists", () => {
    expect(
      selectNcertChapterBook(
        [
          candidate("part-one", "NCERT_CLASS_12_PHYSICS_1.pdf", 0),
          candidate("part-two", "NCERT_CLASS_12_PHYSICS_2.pdf", 0),
        ],
        "Physics",
      ),
    ).toBeUndefined();
  });

  it("honors a teacher's explicit book choice even when automatic chapter evidence is missing", () => {
    const partOne = candidate("part-one", "NCERT_CLASS_12_PHYSICS_1.pdf", 0);
    const partTwo = candidate("part-two", "NCERT_CLASS_12_PHYSICS_2.pdf", 0);
    expect(selectNcertChapterBook([partOne, partTwo], "Physics", "part-two")?.id).toBe("part-two");
  });

  it("prefers Physics Part I only when chapter evidence is tied", () => {
    const partTwo = candidate("part-two", "NCERT_CLASS_12_PHYSICS_2.pdf", 6000);
    const partOne = candidate("part-one", "NCERT_CLASS_12_PHYSICS_1.pdf", 6000);
    expect(selectNcertChapterBook([partTwo, partOne], "Physics")?.id).toBe("part-one");
  });
});
