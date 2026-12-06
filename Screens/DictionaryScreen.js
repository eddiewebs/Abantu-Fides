import React, { useRef, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from "react-native";
import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";
import { supabase } from "../lib/supabase";
import BiblicalKeyboard from "../components/BiblicalKeyboard";
import { searchLexicon } from "../lib/fidesLexicon";

const LANGUAGES = ["Koine Greek", "Biblical Hebrew", "Biblical Aramaic"];

export default function DictionaryScreen() {
  const { colors } = useTheme();
  const inputRef = useRef(null);
  const [language, setLanguage] = useState("Koine Greek");
  const [direction, setDirection] = useState("biblical-to-english");
  const [input, setInput] = useState("");
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [keyboardVisible, setKeyboardVisible] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [translationError, setTranslationError] = useState("");
  const [translationResult, setTranslationResult] = useState(null);
  const [lexiconResult, setLexiconResult] = useState(null);
  const isRightToLeft = language !== "Koine Greek" && direction === "biblical-to-english";

  function insertAtCursor(value) {
    const start = selection?.start ?? input.length;
    const end = selection?.end ?? start;
    const next = input.slice(0, start) + value + input.slice(end);
    const cursor = start + value.length;
    setInput(next);
    setSelection({ start: cursor, end: cursor });
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function backspace() {
    const start = selection?.start ?? input.length;
    const end = selection?.end ?? start;
    if (start !== end) {
      const next = input.slice(0, start) + input.slice(end);
      setInput(next);
      setSelection({ start, end: start });
      return;
    }
    if (start === 0) return;
    const previous = start > 1 && /[\u0300-\u036f\u0591-\u05c7]/u.test(input[start - 1]) ? start - 2 : start - 1;
    const next = input.slice(0, previous) + input.slice(end);
    setInput(next);
    setSelection({ start: previous, end: previous });
  }

  function chooseLanguage(value) {
    setLanguage(value);
    setInput("");
    setSelection({ start: 0, end: 0 });
  }

  async function translate() {
    const submittedText = input.trim();
    if (!submittedText) {
      setTranslationError("Enter a word or sentence first.");
      return;
    }
    if (submittedText.length > 2000) {
      setTranslationError("Please keep each request under 2,000 characters.");
      return;
    }

    setTranslating(true);
    setTranslationError("");
    setTranslationResult(null);
    setLexiconResult(null);
    try {
      // Verified FIDES lexicon is always checked before AI translation.
      // If no verified single-word entry exists, continue to the AI service.
      try {
        const verifiedMatch = await searchLexicon({
          language,
          text: submittedText,
        });
        if (verifiedMatch) {
          setLexiconResult(verifiedMatch);
          return;
        }
      } catch (lexiconLookupError) {
        // A temporary lexicon lookup issue must not prevent the AI fallback.
      }

      const { data, error } = await supabase.functions.invoke("fides-translate", {
        body: { language, direction, text: submittedText },
      });
      if (error) {
        let message = error.message || "The translation service could not be reached.";
        try {
          const details = await error.context?.json?.();
          if (details?.error) message = details.error;
        } catch {}
        throw new Error(message);
      }
      if (!data?.ok || !data?.analysis) {
        throw new Error(data?.error || "The translation service returned an incomplete result.");
      }
      setTranslationResult(data);
    } catch (error) {
      setTranslationError(error?.message || "Translation failed. Please try again.");
    } finally {
      setTranslating(false);
    }
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
      <View style={[styles.hero, { backgroundColor: colors.burgundy }]}>
        <Text style={styles.eyebrow}>FIDES LANGUAGE TOOLS</Text>
        <Text style={styles.heroTitle}>Biblical Dictionary</Text>
        <Text style={styles.heroDescription}>Explore words, sentences, roots and grammar across the biblical languages.</Text>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Choose a language</Text>
      <View style={styles.languageRow}>
        {LANGUAGES.map((item) => {
          const selected = language === item;
          return (
            <TouchableOpacity key={item} onPress={() => chooseLanguage(item)} style={[styles.languageChip, { backgroundColor: selected ? colors.burgundy : colors.surface, borderColor: selected ? colors.burgundy : colors.border }]}>
              <Text style={[styles.languageText, { color: selected ? "#FFFFFF" : colors.text }]}>{item}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 19 }]}>Translation direction</Text>
      <View style={[styles.directionBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity onPress={() => setDirection("biblical-to-english")} style={[styles.directionButton, direction === "biblical-to-english" && { backgroundColor: colors.burgundy }]}>
          <Text style={[styles.directionText, { color: direction === "biblical-to-english" ? "#FFFFFF" : colors.text }]}>{language === "Koine Greek" ? "Greek" : language === "Biblical Hebrew" ? "Hebrew" : "Aramaic"} → English</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setDirection("english-to-biblical")} style={[styles.directionButton, direction === "english-to-biblical" && { backgroundColor: colors.burgundy }]}>
          <Text style={[styles.directionText, { color: direction === "english-to-biblical" ? "#FFFFFF" : colors.text }]}>English → {language === "Koine Greek" ? "Greek" : language === "Biblical Hebrew" ? "Hebrew" : "Aramaic"}</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.inputCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.inputHeading}>
          <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 0 }]}>{direction === "biblical-to-english" ? "Enter a word or sentence" : "Enter English text"}</Text>
          <TouchableOpacity onPress={() => { setInput(""); setSelection({ start: 0, end: 0 }); }}>
            <Text style={[styles.clearText, { color: colors.gold }]}>Clear</Text>
          </TouchableOpacity>
        </View>
        <TextInput
          ref={inputRef}
          value={input}
          onChangeText={setInput}
          onSelectionChange={(event) => setSelection(event.nativeEvent.selection)}
          selection={selection}
          placeholder={direction === "biblical-to-english" ? (language === "Koine Greek" ? "Enter Greek text..." : "Enter text in Hebrew script...") : "Enter an English word or sentence..."}
          placeholderTextColor={colors.muted}
          multiline
          textAlignVertical="top"
          writingDirection={isRightToLeft ? "rtl" : "ltr"}
          textAlign={isRightToLeft ? "right" : "left"}
          style={[styles.textInput, { color: colors.text, borderColor: colors.border, writingDirection: isRightToLeft ? "rtl" : "ltr", textAlign: isRightToLeft ? "right" : "left" }]}
        />
        <View style={styles.keyboardControls}>
          <TouchableOpacity onPress={() => setKeyboardVisible((value) => !value)} style={[styles.keyboardToggle, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={[styles.keyboardToggleText, { color: colors.gold }]}>{keyboardVisible ? "Hide FIDES keyboard" : "Show FIDES keyboard"}</Text>
          </TouchableOpacity>
          <Text style={[styles.helper, { color: colors.muted }]}>You can also use your device keyboard.</Text>
        </View>
      </View>

      {keyboardVisible && direction === "biblical-to-english" && (
        <BiblicalKeyboard
          language={language}
          colors={colors}
          onInsert={insertAtCursor}
          onBackspace={backspace}
          onClear={() => { setInput(""); setSelection({ start: 0, end: 0 }); }}
          onSpace={() => insertAtCursor(" ")}
        />
      )}

      <TouchableOpacity onPress={translate} disabled={translating} activeOpacity={0.85} style={[styles.translateButton, { backgroundColor: colors.burgundy, opacity: translating ? 0.65 : 1 }]}>
        <Text style={styles.translateButtonText}>{translating ? "Analysing..." : "Translate and analyse"}</Text>
      </TouchableOpacity>

      {!!lexiconResult && (
        <View style={[styles.resultCard, { backgroundColor: colors.surface, borderColor: colors.gold }]}>
          <Text style={[styles.resultHeading, { color: colors.burgundy }]}>FIDES lexicon result</Text>
          <Text style={[styles.noticeText, { color: colors.muted }]}>
            Existing FIDES entries are shown with their academic status. AI-generated drafts are not verified.
          </Text>
          {lexiconResult.entries.map((entry) => (
            <View key={entry.id} style={[styles.wordCard, { backgroundColor: colors.surfaceAlt, marginTop: 10 }]}>
              <Text style={[styles.wordTitle, { color: colors.burgundy }]}>
                {entry.lemma} {entry.transliteration ? "· " + entry.transliteration : ""}
              </Text>
              {!!entry.pronunciation && <Text style={[styles.resultMeta, { color: colors.muted }]}>Pronunciation: {entry.pronunciation}</Text>}
              {!!entry.part_of_speech && <Text style={[styles.noticeText, { color: colors.text }]}>Part of speech: {entry.part_of_speech}</Text>}
              {!!entry.grammatical_notes && <Text style={[styles.noticeText, { color: colors.text }]}>Grammar: {entry.grammatical_notes}</Text>}
              {entry.matchedForms?.map((form, index) => (
                <Text key={index} style={[styles.resultMeta, { color: colors.muted }]}>
                  Matched form: {form.form}{form.morphology ? " · " + form.morphology : ""}
                </Text>
              ))}
              {!!entry.senses?.length && (
                <View style={styles.analysisList}>
                  <Text style={[styles.resultHeading, { color: colors.text }]}>Meanings</Text>
                  {entry.senses.map((sense) => (
                    <View key={sense.id}>
                      <Text style={[styles.noticeText, { color: colors.text }]}>
                        {sense.sense_number}. {sense.gloss} · {sense.verification_status}
                      </Text>
                      {!!sense.definition && <Text style={[styles.noticeText, { color: colors.text }]}>{sense.definition}</Text>}
                      {!!sense.contextual_note && <Text style={[styles.resultMeta, { color: colors.muted }]}>{sense.contextual_note}</Text>}
                    </View>
                  ))}
                </View>
              )}
              {!!entry.references?.length && (
                <View style={styles.analysisList}>
                  <Text style={[styles.resultHeading, { color: colors.text }]}>Reviewed Scripture references</Text>
                  {entry.references.map((reference) => (
                    <Text key={reference.id} style={[styles.noticeText, { color: colors.text }]}>
                      {reference.reference_label}
                    </Text>
                  ))}
                </View>
              )}
              {!!entry.source && (
                <View style={styles.sourceNotice}>
                  <Text style={[styles.resultMeta, { color: colors.muted }]}>
                    Source: {entry.source.citation_text || [entry.source.author, entry.source.title, entry.source.edition, entry.source.publisher, entry.source.publication_year].filter(Boolean).join(", ")}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      {!!translationError && (
        <View style={[styles.resultCard, { backgroundColor: colors.surface, borderColor: "#B3484B" }]}>
          <Text style={[styles.resultHeading, { color: "#B3484B" }]}>Translation could not be completed</Text>
          <Text style={[styles.noticeText, { color: colors.text }]}>{translationError}</Text>
        </View>
      )}

      {!!translationResult && (
        <View style={[styles.resultCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.resultHeading, { color: colors.burgundy }]}>Translation</Text>
          <Text style={[styles.resultTranslation, { color: colors.text }]}>{translationResult.analysis.translation || "No translation supplied."}</Text>
          {!!translationResult.analysis.transliteration && <Text style={[styles.resultMeta, { color: colors.muted }]}>Transliteration: {translationResult.analysis.transliteration}</Text>}
          {!!translationResult.analysis.sentence_explanation && <Text style={[styles.noticeText, { color: colors.text }]}>{translationResult.analysis.sentence_explanation}</Text>}
          {!!translationResult.analysis.word_analysis?.length && (
            <View style={styles.analysisList}>
              <Text style={[styles.resultHeading, { color: colors.text }]}>Word analysis</Text>
              {translationResult.analysis.word_analysis.map((word, index) => (
                <View key={index} style={[styles.wordCard, { backgroundColor: colors.surfaceAlt }]}>
                  <Text style={[styles.wordTitle, { color: colors.burgundy }]}>{word.word || "Word"} {word.lemma ? "· " + word.lemma : ""}</Text>
                  {!!word.transliteration && <Text style={[styles.resultMeta, { color: colors.muted }]}>{word.transliteration}</Text>}
                  {!!word.part_of_speech && <Text style={[styles.noticeText, { color: colors.text }]}>Part of speech: {word.part_of_speech}</Text>}
                  {!!word.morphology && <Text style={[styles.noticeText, { color: colors.text }]}>Grammar: {word.morphology}</Text>}
                  {!!word.meanings?.length && <Text style={[styles.noticeText, { color: colors.text }]}>Meanings: {word.meanings.join(", ")}</Text>}
                  {!!word.contextual_role && <Text style={[styles.noticeText, { color: colors.muted }]}>{word.contextual_role}</Text>}
                </View>
              ))}
            </View>
          )}
          {!!translationResult.analysis.scripture_references?.length && (
            <View style={styles.analysisList}>
              <Text style={[styles.resultHeading, { color: colors.text }]}>Possible Scripture references</Text>
              <Text style={[styles.noticeText, { color: colors.text }]}>{translationResult.analysis.scripture_references.join(" · ")}</Text>
            </View>
          )}
          {!!translationResult.analysis.confidence_note && <Text style={[styles.noticeText, { color: colors.muted }]}>Caution: {translationResult.analysis.confidence_note}</Text>}
          <View style={[styles.sourceNotice, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
            <Text style={[styles.statusText, { color: colors.gold }]}>{translationResult.notice}</Text>
          </View>
        </View>
      )}

      <View style={[styles.notice, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
        <Text style={[styles.noticeTitle, { color: colors.text }]}>Academic accuracy matters</Text>
        <Text style={[styles.noticeText, { color: colors.muted }]}>FIDES will distinguish verified dictionary definitions from contextual AI explanations. Scripture references and grammatical claims will be shown only when supported by reliable sources.</Text>
        <Text style={[styles.statusText, { color: colors.gold }]}>Existing FIDES entries, including AI-generated drafts, are searched first. If no matching entry exists, AI analysis is requested. New AI single-word analyses are saved as drafts for later searches and academic review.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 30 },
  hero: { borderRadius: 16, padding: 19, marginBottom: 19 },
  eyebrow: { color: "#E8D4A7", fontFamily: FONTS.body, fontSize: 9, fontWeight: "bold", letterSpacing: 1.6 },
  heroTitle: { color: "#FFFFFF", fontFamily: FONTS.heading, fontSize: 23, fontWeight: "bold", marginTop: 8 },
  heroDescription: { color: "#F1E7DC", fontFamily: FONTS.body, fontSize: 12, lineHeight: 19, marginTop: 6 },
  sectionTitle: { fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold", marginTop: 5, marginBottom: 9 },
  languageRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  languageChip: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 10 },
  languageText: { fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold" },
  directionBox: { flexDirection: "row", borderWidth: 1, borderRadius: 11, padding: 4, gap: 4 },
  directionButton: { flex: 1, minHeight: 42, borderRadius: 8, alignItems: "center", justifyContent: "center", paddingHorizontal: 5 },
  directionText: { fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold", textAlign: "center" },
  inputCard: { borderWidth: 1, borderRadius: 14, padding: 13, marginTop: 16 },
  inputHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  clearText: { fontFamily: FONTS.body, fontSize: 11, fontWeight: "bold" },
  textInput: { minHeight: 112, maxHeight: 220, borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 18, lineHeight: 27, marginTop: 8 },
  keyboardControls: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 10 },
  keyboardToggle: { borderRadius: 8, paddingHorizontal: 11, paddingVertical: 8 },
  keyboardToggleText: { fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold" },
  helper: { fontFamily: FONTS.body, fontSize: 9 },
  translateButton: { minHeight: 49, borderRadius: 11, justifyContent: "center", alignItems: "center", marginTop: 15 },
  translateButtonText: { color: "#FFFFFF", fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold" },
  resultCard: { borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 15 },
  resultHeading: { fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold", marginTop: 5 },
  resultTranslation: { fontFamily: FONTS.heading, fontSize: 20, lineHeight: 29, marginTop: 9 },
  resultMeta: { fontFamily: FONTS.body, fontSize: 10, marginTop: 5 },
  analysisList: { marginTop: 13, gap: 8 },
  wordCard: { borderRadius: 10, padding: 10, marginTop: 5 },
  wordTitle: { fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold" },
  notice: { borderWidth: 1, borderRadius: 12, padding: 14, marginTop: 14 },
  noticeTitle: { fontFamily: FONTS.body, fontSize: 12, fontWeight: "bold" },
  noticeText: { fontFamily: FONTS.body, fontSize: 11, lineHeight: 17, marginTop: 6 },
  statusText: { fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold", marginTop: 9 },
});
