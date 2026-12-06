# ABANTU FIDES translation backend

## What this function does

The `fides-translate` Supabase Edge Function accepts authenticated requests from the signed-in FIDES app, validates the selected language/direction and input length, then calls the OpenAI Responses API. The OpenAI key is read only from the Edge Function environment.

Supported language labels:
- Koine Greek
- Biblical Hebrew
- Biblical Aramaic

The current AI response is explicitly marked as not verified against the FIDES lexicon. Do not present it as a source-verified dictionary entry until the lexicon integration and academic review stage is complete.

## Deploy in Supabase

1. Open the Supabase project dashboard for project `kcqrsptahskzsmhnlfjn`.
2. Open **Edge Functions** and create a function named `fides-translate`.
3. Use the complete source from `supabase/functions/fides-translate/index.ts` as its entrypoint.
4. Keep JWT verification enabled. The function is for signed-in FIDES users.
5. Open **Edge Function Secrets** and confirm:
   - `OPENAI_API_KEY` = your OpenAI Platform API key
   - `SUPABASE_SECRET_KEYS` is available as a default project secret. The function reads its `default` key for server-side lexicon writes.
   - `OPENAI_MODEL` = the model enabled for your OpenAI API account (optional; the code has a fallback).
6. Deploy the function.

Never paste the OpenAI API key or Supabase secret key into Expo Snack, React Native source, GitHub, or a chat message. Supabase secret keys are server-only. This function reads the default value from the server-provided `SUPABASE_SECRET_KEYS` environment variable; it does not require manually copying a key into the function source.

## Billing note

OpenAI API usage is billed separately from a ChatGPT subscription. Configure API billing and usage limits in the OpenAI Platform before enabling the function for students.

## App integration

`Screens/DictionaryScreen.js` calls:

```js
supabase.functions.invoke("fides-translate", {
  body: { language, direction, text }
});
```

The app expects `{ ok: true, analysis, notice }` on success.

## Before production

- Add server-side per-user quotas/rate limiting and usage monitoring.
- Add request timeouts and a cost budget.
- Cross-check outputs against licensed/verified lexicons and academic references.
- Test Greek, Hebrew, and Aramaic with qualified reviewers.
- Do not label AI-generated English-to-ancient-language output as an attested biblical quotation.
