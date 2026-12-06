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
 * Searches the FIDES lexicon, including AI-generated drafts.
 * Entry and sense status are returned so the UI can label reliability clearly.
 * Deprecated entries and disputed forms are never returned.
 */
export async function searchLexicon({ language, text }) {
  const languageCode = LANGUAGE_CODES[language];
  const normalized = normalizeTerm(text);

  // Exact single-word lookups only. Sentences continue to the AI service.
  if (!languageCode || !normalized || /\s/u.test(normalized)) return null;

  const entryColumns = "id, language_code, lemma, normalized_lemma, transliteration, pronunciation, part_of_speech, grammatical_notes, entry_status, primary_source_id";

  const lemmaResult = await supabase
    .from("fides_lexicon_entries")
    .select(entryColumns)
    .eq("language_code", languageCode)
    .eq("normalized_lemma", normalized)
    .neq("entry_status", "deprecated")
    .limit(10);

  if (lemmaResult.error) throw lemmaResult.error;

  const formResult = await supabase
    .from("fides_lexicon_forms")
    .select("entry_id, form, normalized_form, transliteration, morphology, grammatical_notes, verification_status")
    .eq("normalized_form", normalized)
    .in("verification_status", ["verified", "reviewed", "unreviewed"])
    .limit(10);

  if (formResult.error) throw formResult.error;

  const formRows = formResult.data || [];
  const ids = Array.from(new Set([
    ...(lemmaResult.data || []).map((entry) => entry.id),
    ...formRows.map((form) => form.entry_id),
  ]));

  if (!ids.length) return null;

  const entryResult = await supabase
    .from("fides_lexicon_entries")
    .select(entryColumns)
    .eq("language_code", languageCode)
    .neq("entry_status", "deprecated")
    .in("id", ids);

  if (entryResult.error) throw entryResult.error;

  const entries = await Promise.all((entryResult.data || []).map(async (entry) => {
    const [senseResult, referenceResult, sourceResult] = await Promise.all([
      supabase
        .from("fides_lexicon_senses")
        .select("id, sense_number, gloss, definition, contextual_note, verification_status")
        .eq("entry_id", entry.id)
        .neq("verification_status", "disputed")
        .order("sense_number", { ascending: true }),
      supabase
        .from("fides_lexicon_references")
        .select("id, book_code, chapter, verse_start, verse_end, reference_label, reference_kind, notes, verification_status")
        .eq("entry_id", entry.id)
        .in("verification_status", ["verified", "reviewed"])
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

// Backward-compatible export for any screen still using the previous function name.
export const searchVerifiedLexicon = searchLexicon;
