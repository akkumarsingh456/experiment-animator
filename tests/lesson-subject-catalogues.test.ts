import { describe, expect, it } from "vitest";
import { lessonSubjectsForClass, subjectsForClass } from "@/lib/ncert-syllabus";

describe("lesson subject selector catalogues", () => {
  it.each(["9", "10"])("shows only the four available catalogues for Class %s", klass => {
    expect(lessonSubjectsForClass(klass)).toEqual(["Social Science", "Science", "Mathematics", "Computer Science"]);
  });

  it.each(["11", "12"])("shows only the four available catalogues for Class %s", klass => {
    expect(lessonSubjectsForClass(klass)).toEqual(["Physics", "Chemistry", "Mathematics", "Computer Science"]);
  });

  it("keeps language chapters in the syllabus data without exposing them in the lesson selector", () => {
    expect(subjectsForClass("10")).toContain("Hindi");
    expect(lessonSubjectsForClass("10")).not.toEqual(expect.arrayContaining(["English", "Hindi", "Sanskrit"]));
  });
});
