import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const source = (path: string) => readFile(new URL(path, import.meta.url), "utf8");

describe("repository data-access safeguards", () => {
  it("keeps source records read-only to browsers and textbook PDFs private", async () => {
    const policy = await source("../supabase/migrations/20261016010000_lock_source_library.sql");
    const freeze = await source("../supabase/migrations/20261024010000_freeze_source_library.sql");
    expect(policy).toContain("REVOKE ALL ON public.%I FROM anon, authenticated");
    expect(policy).toContain("UPDATE storage.buckets SET public=false WHERE id='ncert-pdfs'");
    expect(policy).toContain("source_library_no_direct_access ON storage.objects AS RESTRICTIVE");
    expect(freeze).toContain("CREATE TRIGGER source_library_frozen");
    expect(freeze).toContain("source_book_storage_frozen");
  });

  it("keeps image diagnostics private to the server", async () => {
    const migration = await source("../supabase/migrations/20261122010000_private_slide_image_audit.sql");
    expect(migration).toContain("REVOKE ALL ON TABLE public.slide_image_audit FROM PUBLIC, anon, authenticated");
    expect(migration).toContain("slide_image_audit_service_only");
  });

  it("requires a verified sign-in and prevents public shared-image replacement", async () => {
    const functions = await source("../src/lib/shared-topic-visual.functions.ts");
    expect(functions).toContain("readLibraryIdentity()");
    expect(functions).toContain("if(!user)throw new Error('Sign in with a verified teacher account");
    expect(functions).toContain("upsert:false");
  });
});
