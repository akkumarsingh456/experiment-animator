# Gemini topic chat setup

The topic notes popup uses the project's server-side AI configuration. It prefers Gemini when configured and falls back to the existing Lovable AI Gateway when Gemini is unavailable. Teachers click Send, review the reply, then Insert notes. No provider key or external login is required from teachers.

## Owner setup

1. Keep GEMINI_API_KEY in this project's Lovable Settings > Secrets if Gemini is desired. The already configured LOVABLE_API_KEY gateway is also supported. Never paste provider-key values into chat, GitHub, browser code or a VITE_ variable.
2. Deploy supabase/functions/gemini-topic-chat/index.ts with supabase/config.toml. Cloud secrets are read by this backend using Deno.env. The website server uses its managed SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to call it. The function checks the server credential and rejects anonymous calls.
3. Publish/update the website and verify Send, a real Gemini reply, then Insert notes. Frontend publishing alone does not deploy a new backend function. A build does not verify the live AI connection.

Copyable Lovable request:

> Deploy the gemini-topic-chat backend function from the synced repository using the existing GEMINI_API_KEY and supabase/config.toml. Preserve its server-credential authentication. Ensure the website server has its managed SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY connection. Verify a Gemini topic reply, then publish. Never expose secrets to the browser.

## Connection and limitations

If the website server already has a direct GEMINI_API_KEY, it uses Gemini directly. Otherwise it uses the protected backend bridge. If Gemini is unavailable or not configured, the existing server-side Lovable AI Gateway is used when available. Cloud Secrets do not necessarily populate the website SSR process.env runtime. Backend deployment, missing credentials and quota problems have separate safe error messages. The teacher's website sign-in is not a Google AI credential and is never sent to an AI provider.

Default model: gemini-3.1-flash-lite. Optional GEMINI_TOPIC_CHAT_MODEL selects another account-supported model. Free-tier eligibility and quotas depend on Google; unlimited replies are not promised.

The explicit Add notes chat answers from Gemini subject knowledge without requiring an extracted passage. Its replies are labelled AI drafts for teacher review, not verified NCERT extracts. Legacy source-grounded recovery retains source-evidence checks. On connection failure, matching textbook excerpts may be shown with an explicit source label. Existing notes are preserved. Other generation/PYQ provider configuration is unchanged.

References:
- https://docs.lovable.dev/features/secrets
- https://ai.google.dev/gemini-api/docs/api-key
- https://ai.google.dev/gemini-api/docs/billing
