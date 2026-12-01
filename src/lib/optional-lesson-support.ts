/** Keep optional AI teaching aids from holding a source-grounded lesson open. */
export async function withOptionalLessonSupport<T>(
  lesson: T,
  enhance: () => Promise<T>,
  timeoutMs = 20_000,
): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      enhance().catch(() => lesson),
      new Promise<T>((resolve) => {
        timeout = setTimeout(() => resolve(lesson), timeoutMs);
      }),
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
