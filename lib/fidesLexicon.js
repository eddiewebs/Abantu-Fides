import { supabase } from "./supabase";

const LANGUAGE_CODES = {
  "Koine Greek": "grc",
  "Biblical Hebrew": "hbo",
  "Biblical Aramaic": "arc",
};

function normalizeTerm(value) {
  return String(value || "").normalize("NFC").trim().toLocaleLowerCase();
}

/**
 * Searches only entries and forms explicitly marked verified.
 * Returns null when no verified single-word match exists.
 */
export async function searchVerifiedLexicon({ language, text }) {
  const languageCode = LANGUAGE_CODES[language];
  const normalized = normalizeTerm(text);

  // This first version intentionally handles exact single-word lookups.
  // Sentences and multi-word phrases continue to the translation service.
  if (!languageCode || !normalized || /\s/u.test(normalized)) return null;

  const lemmaResult = await supabase
    .from("fides_lexicon_entries")
    .select("id, language_code, lemma, normalized_lemma, transliteration, pronunciation, part_of_speech, grammatical_notes, primary_source_id")
    .eq("language_code", languageCode)
    .eq("normalized_lemma", normalized)
    .eq("entry_status", "verified")
    .limit(10);

  if (lemmaResult.error) throw lemmaResult.error;

  const formResult = await supabase
    .from("fides_lexicon_forms")
    .select("entry_id, form, normalized_form, transliteration, morphology, grammatical_notes")
    .eq("normalized_form", normalized)
    .eq("verification_status", "verified")
    .limit(10);

  if (formResult.error) throw formResult.error;

  const formRows = (formResult.data || []);
  const ids = Array.from(new Set([
    ...(lemmaResult.data || []).map((entry) => entry.id),
    ...formRows.map((form) => form.entry_id),
  ]));

  if (!ids.length) return null;

  const entryResult = await supabase
    .from("fides_lexicon_entries")
    .select("id, language_code, lemma, normalized_lemma, transliteration, pronunciation, part_of_speech, grammatical_notes, primary_source_id")
    .eq("language_code", languageCode)
    .eq("entry_status", "verified")
    .in("id", ids);

  if (entryResult.error) throw entryResult.error;

  const entries = await Promise.all((entryResult.data || []).map(async (entry) => {
    const [senseResult, referenceResult, sourceResult] = await Promise.all([
      supabase
        .from("fides_lexicon_senses")
        .select("id, sense_number, gloss, definition, contextual_note")
        .eq("entry_id", entry.id)
        .eq("verification_status", "verified")
        .order("sense_number", { ascending: true }),
      supabase
        .from("fides_lexicon_references")
        .select("id, book_code, chapter, verse_start, verse_end, reference_label, reference_kind, notes")
        .eq("entry_id", entry.id)
        .eq("verification_status", "verified")
        .order("chapter", { ascending: true }),
      entry.primary_source_id
        ? supabase
            .from("fides_lexicon_sources")
            .select("id, title, author, editor, edition, publisher, publication_year, citation_text, source_url")
            .eq("id", entry.primary_source_id)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);

    if (senseResult.error) throw senseResult.error;
    if (referenceResult.error) throw referenceResult.error;
    if (sourceResult.error) throw sourceResult.error;

    return {
      ...entry,
      senses: senseResult.data || [],
      references: referenceResult.data || [],
      source: sourceResult.data || null,
      matchedForms: formRows.filter((form) => form.entry_id === entry.id),
      matchedAsLemma: entry.normalized_lemma === normalized,
    };
  }));

  return entries.length ? { query: text, entries } : null;
}
