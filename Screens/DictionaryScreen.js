import React, { useRef, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from "react-native";
import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";
import BiblicalKeyboard from "../components/BiblicalKeyboard";

const LANGUAGES = ["Koine Greek", "Biblical Hebrew", "Biblical Aramaic"];

export default function DictionaryScreen() {
  const { colors } = useTheme();
  const inputRef = useRef(null);
  const [language, setLanguage] = useState("Koine Greek");
  const [direction, setDirection] = useState("biblical-to-english");
  const [input, setInput] = useState("");
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [keyboardVisible, setKeyboardVisible] = useState(true);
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

  function translate() {
    Alert.alert(
      "Translation service not connected yet",
      "The Dictionary interface and keyboard are being prepared. Next we will connect the secure FIDES translation service and verified biblical-language lexicons."
    );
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

      <TouchableOpacity onPress={translate} activeOpacity={0.85} style={[styles.translateButton, { backgroundColor: colors.burgundy }]}>
        <Text style={styles.translateButtonText}>Translate and analyse</Text>
      </TouchableOpacity>

      <View style={[styles.notice, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
        <Text style={[styles.noticeTitle, { color: colors.text }]}>Academic accuracy matters</Text>
        <Text style={[styles.noticeText, { color: colors.muted }]}>FIDES will distinguish verified dictionary definitions from contextual AI explanations. Scripture references and grammatical claims will be shown only when supported by reliable sources.</Text>
        <Text style={[styles.statusText, { color: colors.gold }]}>Translation engine and verified lexicons: connection stage pending.</Text>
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
  notice: { borderWidth: 1, borderRadius: 12, padding: 14, marginTop: 14 },
  noticeTitle: { fontFamily: FONTS.body, fontSize: 12, fontWeight: "bold" },
  noticeText: { fontFamily: FONTS.body, fontSize: 11, lineHeight: 17, marginTop: 6 },
  statusText: { fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold", marginTop: 9 },
});
