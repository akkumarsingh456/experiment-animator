import { describe, expect, it, vi } from "vitest";
import { withOptionalLessonSupport } from "@/lib/optional-lesson-support";

describe("optional lesson support", () => {
  it("returns AI additions when they finish within the budget", async () => {
    await expect(
      withOptionalLessonSupport("core lesson", async () => "lesson with aids", 100),
    ).resolves.toBe("lesson with aids");
  });

  it("keeps the source-grounded lesson when optional enrichment fails", async () => {
    await expect(
      withOptionalLessonSupport(
        "core lesson",
        async () => {
          throw new Error("AI unavailable");
        },
        100,
      ),
    ).resolves.toBe("core lesson");
  });

  it("returns the lesson promptly when optional enrichment stalls", async () => {
    vi.useFakeTimers();
    try {
      const never = new Promise<string>(() => {});
      const pending = withOptionalLessonSupport("core lesson", () => never, 50);
      await vi.advanceTimersByTimeAsync(50);
      await expect(pending).resolves.toBe("core lesson");
    } finally {
      vi.useRealTimers();
    }
  });
});
