ALTER TABLE public.lesson_build_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_build_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slide_image_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slide_image_audit ENABLE ROW LEVEL SECURITY;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.lesson_build_jobs, public.lesson_build_state, public.lesson_cache, public.slide_image_cache FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.lesson_build_jobs, public.lesson_build_state, public.lesson_cache, public.slide_image_cache TO service_role;

DROP POLICY IF EXISTS "build jobs insertable by anyone" ON public.lesson_build_jobs;
DROP POLICY IF EXISTS "build jobs updatable by anyone" ON public.lesson_build_jobs;
DROP POLICY IF EXISTS "build state insertable by anyone" ON public.lesson_build_state;
DROP POLICY IF EXISTS "build state updatable by anyone" ON public.lesson_build_state;
DROP POLICY IF EXISTS "lesson_cache insertable by anyone" ON public.lesson_cache;
DROP POLICY IF EXISTS "lesson_cache updatable by anyone" ON public.lesson_cache;
DROP POLICY IF EXISTS "slide_image_cache insertable by anyone" ON public.slide_image_cache;
DROP POLICY IF EXISTS "slide_image_cache updatable by anyone" ON public.slide_image_cache;

REVOKE ALL ON TABLE public.slide_image_audit FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.slide_image_audit TO service_role;
DROP POLICY IF EXISTS "audit readable by anyone" ON public.slide_image_audit;
DROP POLICY IF EXISTS "audit insertable by anyone" ON public.slide_image_audit;
DROP POLICY IF EXISTS slide_image_audit_service_only ON public.slide_image_audit;
CREATE POLICY slide_image_audit_service_only ON public.slide_image_audit FOR ALL TO service_role USING (true) WITH CHECK (true);

NOTIFY pgrst, 'reload schema';