import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const LANGUAGES = ["Koine Greek", "Biblical Hebrew", "Biblical Aramaic"];
const LANGUAGE_CODES: Record<string, string> = {
  "Koine Greek": "grc",
  "Biblical Hebrew": "hbo",
  "Biblical Aramaic": "arc",
};
const DIRECTIONS = ["biblical-to-english", "english-to-biblical"];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function getOutputText(response: any): string {
  if (typeof response.output_text === "string") return response.output_text;
  const parts: string[] = [];
  for (const item of response.output ?? []) {
    if (item.type !== "message") continue;
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && typeof content.text === "string") {
        parts.push(content.text);
      }
    }
  }
  return parts.join("\n").trim();
}

function normalizeTerm(value: string): string {
  return value.normalize("NFC").trim().toLocaleLowerCase();
}

function isSingleWord(value: string): boolean {
  return !!value && !/\s/u.test(value.trim());
}

async function saveAiDraft(
  admin: any,
  language: string,
  submittedText: string,
  analysis: any,
  model: string,
) {
  const languageCode = LANGUAGE_CODES[language];
  const firstWord = Array.isArray(analysis?.word_analysis)
    ? analysis.word_analysis.find((item: any) => item && typeof item === "object")
    : null;

  const lemma = typeof firstWord?.lemma === "string" && firstWord.lemma.trim()
    ? firstWord.lemma.trim().normalize("NFC")
    : submittedText.trim().normalize("NFC");
  const normalizedLemma = normalizeTerm(lemma);
  const partOfSpeech = typeof firstWord?.part_of_speech === "string" && firstWord.part_of_speech.trim()
    ? firstWord.part_of_speech.trim()
    : "unknown";

  if (!languageCode || !normalizedLemma || normalizedLemma.length > 100) {
    return { saved: false, reason: "The AI did not return a usable dictionary lemma." };
  }

  let entry: any = null;
  const existing = await admin
    .from("fides_lexicon_entries")
    .select("id, entry_status")
    .eq("language_code", languageCode)
    .eq("normalized_lemma", normalizedLemma)
    .eq("part_of_speech", partOfSpeech)
    .maybeSingle();

  if (existing.error) throw existing.error;
  entry = existing.data;

  if (!entry) {
    const inserted = await admin
      .from("fides_lexicon_entries")
      .insert({
        language_code: languageCode,
        lemma,
        normalized_lemma: normalizedLemma,
        transliteration: typeof firstWord?.transliteration === "string" ? firstWord.transliteration : null,
        part_of_speech: partOfSpeech,
        grammatical_notes: typeof firstWord?.morphology === "string" ? firstWord.morphology : null,
        entry_status: "draft",
        primary_source_id: null,
        editorial_notes: `AI-generated draft created by model ${model}. No scholarly source has been attached; academic review is required.`,
      })
      .select("id, entry_status")
      .single();

    if (inserted.error) {
      // Another request may have inserted the same lemma at the same time.
      if (inserted.error.code !== "23505") throw inserted.error;
      const retry = await admin
        .from("fides_lexicon_entries")
        .select("id, entry_status")
        .eq("language_code", languageCode)
        .eq("normalized_lemma", normalizedLemma)
        .eq("part_of_speech", partOfSpeech)
        .single();
      if (retry.error) throw retry.error;
      entry = retry.data;
    } else {
      entry = inserted.data;
    }
  }

  const meanings = Array.isArray(firstWord?.meanings)
    ? firstWord.meanings.filter((value: unknown) => typeof value === "string" && value.trim()).slice(0, 8)
    : [];

  if (meanings.length) {
    const senseRows = meanings.map((gloss: string, index: number) => ({
      entry_id: entry.id,
      sense_number: index + 1,
      gloss: gloss.trim().slice(0, 300),
      definition: typeof firstWord?.contextual_role === "string"
        ? firstWord.contextual_role.slice(0, 1200)
        : "AI-generated preliminary explanation; requires academic review.",
      source_id: null,
      verification_status: "unreviewed",
    }));

    const senses = await admin
      .from("fides_lexicon_senses")
      .upsert(senseRows, { onConflict: "entry_id,sense_number", ignoreDuplicates: true });
    if (senses.error) throw senses.error;
  }

  const submittedForm = submittedText.trim().normalize("NFC");
  if (normalizeTerm(submittedForm) !== normalizedLemma) {
    const form = await admin
      .from("fides_lexicon_forms")
      .upsert({
        entry_id: entry.id,
        form: submittedForm,
        normalized_form: normalizeTerm(submittedForm),
        transliteration: typeof firstWord?.transliteration === "string" ? firstWord.transliteration : null,
        morphology: typeof firstWord?.morphology === "string" ? firstWord.morphology : "AI-proposed form; requires academic review.",
        source_id: null,
        verification_status: "unreviewed",
      }, { onConflict: "entry_id,normalized_form,morphology", ignoreDuplicates: true });
    if (form.error) throw form.error;
  }

  return {
    saved: true,
    entry_id: entry.id,
    entry_status: entry.entry_status,
    lemma,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "Use POST for translation requests." }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return json({ error: "Please sign in before using the Dictionary." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const publishableKeys = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
    const legacyAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const publishableKey = publishableKeys
      ? JSON.parse(publishableKeys).default
      : legacyAnonKey;

    if (!supabaseUrl || !publishableKey) {
      console.error("Supabase function environment is missing required public project configuration.");
      return json({ error: "The translation service is not configured correctly." }, 500);
    }

    const token = authorization.slice("Bearer ".length);
    const authClient = createClient(supabaseUrl, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !userData?.user) {
      return json({ error: "Your session is invalid or has expired. Please sign in again." }, 401);
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return json({ error: "The request body must be valid JSON." }, 400);
    }

    const { language, direction, text } = body ?? {};
    if (!LANGUAGES.includes(language)) return json({ error: "Choose a supported biblical language." }, 400);
    if (!DIRECTIONS.includes(direction)) return json({ error: "Choose a supported translation direction." }, 400);
    if (typeof text !== "string" || !text.trim()) return json({ error: "Enter a word or sentence first." }, 400);
    if (text.length > 2000) return json({ error: "Please keep each request under 2,000 characters." }, 413);

    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) {
      return json({ error: "The AI provider key has not been added to Supabase yet." }, 503);
    }

    const model = Deno.env.get("OPENAI_MODEL") || "gpt-6.2-sol";
    const languageLabel = language;
    const directionLabel = direction === "biblical-to-english"
      ? languageLabel + " to English"
      : "English to " + languageLabel;

    const instructions = `You are the academic biblical-language assistant for ABANTU FIDES.
Analyse the submitted text for the translation direction: ${directionLabel}.
The language selected is ${languageLabel}. Distinguish Koine Greek, Biblical Hebrew, and Biblical Aramaic; never silently substitute one for another.
For a single word, identify the dictionary lemma/root where possible, the submitted inflected form, transliteration/pronunciation, part of speech, morphology, and context-sensitive meanings.
For a sentence, provide a readable translation and explain important word forms and syntax.
Never invent a lexicon citation, manuscript reading, biblical occurrence, or Scripture reference. If you cannot verify an occurrence, say so. Do not claim that a generated English-to-ancient-language translation is an attested biblical quotation. Mark reconstructed translations as proposed/reconstructed.
Clearly distinguish established linguistic information from contextual interpretation. If the text is ambiguous, give alternatives and explain why.
Return valid JSON only with this exact shape:
{
 "translation": "string",
 "transliteration": "string",
 "word_analysis": [
  {"word":"string","lemma":"string","transliteration":"string","part_of_speech":"string","morphology":"string","meanings":["string"],"contextual_role":"string"}
 ],
 "sentence_explanation": "string",
 "scripture_references": ["string"],
 "source_status": "AI analysis; not yet checked against the FIDES verified lexicon",
 "confidence_note": "string"
}
If the input is English to a biblical language, explain that the rendering is a proposed translation unless a specific attested text is identified. Use empty arrays or empty strings when information is unavailable; do not guess.`;

    const aiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        instructions,
        input: text.trim(),
      }),
    });

    const responseData = await aiResponse.json();
    if (!aiResponse.ok) {
      console.error("AI provider request failed:", aiResponse.status, responseData?.error?.code || responseData?.error?.type || "unknown");
      if (aiResponse.status === 429) return json({ error: "The translation service is busy or its usage limit has been reached. Please try again later." }, 429);
      return json({ error: "The translation provider could not complete this request. Please try again later." }, 502);
    }

    const outputText = getOutputText(responseData);
    if (!outputText) return json({ error: "The translation provider returned an empty result. Please try again." }, 502);

    let analysis;
    try {
      const cleaned = outputText.replace(/^\uFEFF/, "").trim().replace(/^\x60{3}(?:json)?\s*/i, "").replace(/\s*\x60{3}$/i, "");
      analysis = JSON.parse(cleaned);
    } catch {
      console.error("AI response was not valid JSON.");
      return json({ error: "The translation result could not be formatted. Please try again." }, 502);
    }

    let lexiconSave: any = { saved: false, reason: "Only single-word searches from a biblical language are saved as AI drafts." };
    if (direction === "biblical-to-english" && isSingleWord(text)) {
      // Supabase now exposes project secret keys through SUPABASE_SECRET_KEYS.
      // The key is used only in this server-side function and is never returned to the app.
      let secretKey: string | null = null;
      const secretKeysValue = Deno.env.get("SUPABASE_SECRET_KEYS");
      if (secretKeysValue) {
        try {
          const parsedSecretKeys = JSON.parse(secretKeysValue);
          const candidate = typeof parsedSecretKeys?.default === "string"
            ? parsedSecretKeys.default
            : Object.values(parsedSecretKeys || {}).find((value: unknown) => typeof value === "string");
          secretKey = typeof candidate === "string" ? candidate : null;
        } catch {
          console.error("SUPABASE_SECRET_KEYS is not valid JSON.");
        }
      }

      if (!secretKey) {
        lexiconSave = { saved: false, reason: "The Supabase server-side secret key is not available to this function." };
      } else {
        try {
          const admin = createClient(supabaseUrl, secretKey, {
            auth: { persistSession: false, autoRefreshToken: false },
          });
          lexiconSave = await saveAiDraft(admin, language, text, analysis, model);
        } catch (saveError) {
          console.error("AI lexicon draft could not be saved:", saveError);
          lexiconSave = { saved: false, reason: "The AI answer was returned, but its draft could not be saved." };
        }
      }
    }

    const notice = lexiconSave.saved
      ? "AI-generated draft saved to the FIDES lexicon. It is not academically verified."
      : "AI-generated analysis. It has not yet been cross-checked against the FIDES verified lexicon.";

    return json({
      ok: true,
      language,
      direction,
      analysis,
      provider: "OpenAI Responses API",
      model,
      verified_lexicon: false,
      lexicon_save: lexiconSave,
      notice,
    });
  } catch (error) {
    console.error("FIDES translation function error:", error);
    return json({ error: "An unexpected translation service error occurred." }, 500);
  }
});
