import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const GREEK_LOWER = [
  ["α","β","γ","δ","ε","ζ","η","θ"],
  ["ι","κ","λ","μ","ν","ξ","ο","π"],
  ["ρ","σ","ς","τ","υ","φ","χ","ψ","ω"],
];
const GREEK_UPPER = [
  ["Α","Β","Γ","Δ","Ε","Ζ","Η","Θ"],
  ["Ι","Κ","Λ","Μ","Ν","Ξ","Ο","Π"],
  ["Ρ","Σ","Τ","Υ","Φ","Χ","Ψ","Ω"],
];
const GREEK_MARKS = [
  ["ά","έ","ή","ί","ό","ύ","ώ"],
  ["ὰ","ὲ","ὴ","ὶ","ὸ","ὺ","ὼ"],
  ["ἀ","ἁ","ἐ","ἑ","ἠ","ἡ","ἰ","ἱ"],
  ["ὀ","ὁ","ὐ","ὑ","ὠ","ὡ","ϊ","ϋ"],
  ["ᾳ","ῃ","ῳ","ΐ","ΰ","ῥ","Ῥ"],
];
const HEBREW_ROWS = [
  ["א","ב","ג","ד","ה","ו","ז","ח","ט"],
  ["י","כ","ך","ל","מ","ם","נ","ן"],
  ["ס","ע","פ","ף","צ","ץ","ק","ר","ש","ת"],
];
const HEBREW_MARKS = [
  ["ְ","ֱ","ֲ","ֳ","ִ","ֵ","ֶ","ַ","ָ"],
  ["ֹ","ֻ","ּ","ֿ","ׁ","ׂ","ֽ","־"],
];

export default function BiblicalKeyboard({ language, colors, onInsert, onBackspace, onClear, onSpace }) {
  const [uppercase, setUppercase] = useState(false);
  const [showMarks, setShowMarks] = useState(false);
  const isGreek = language === "Koine Greek";
  const rows = useMemo(() => isGreek ? (uppercase ? GREEK_UPPER : GREEK_LOWER) : HEBREW_ROWS, [isGreek, uppercase]);
  const marks = isGreek ? GREEK_MARKS : HEBREW_MARKS;

  function renderKey(character, index, rowIndex) {
    return (
      <TouchableOpacity
        key={character + "-" + rowIndex + "-" + index}
        activeOpacity={0.7}
        onPress={() => onInsert(character)}
        accessibilityRole="button"
        accessibilityLabel={"Insert " + character}
        style={[styles.key, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Text style={[styles.keyText, { color: colors.text }]}>{character}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
      <View style={styles.heading}>
        <Text style={[styles.headingText, { color: colors.text }]}>{language} keyboard</Text>
        <TouchableOpacity onPress={() => setShowMarks((value) => !value)} style={[styles.smallButton, { backgroundColor: colors.surface }]}>
          <Text style={[styles.smallButtonText, { color: colors.gold }]}>{showMarks ? "Letters" : isGreek ? "Accents & breathings" : "Vowels & marks"}</Text>
        </TouchableOpacity>
      </View>

      {(showMarks ? marks : rows).map((row, rowIndex) => (
        <View key={"row-" + rowIndex} style={styles.keyRow}>
          {row.map((character, index) => renderKey(character, index, rowIndex))}
        </View>
      ))}

      {!showMarks && isGreek && (
        <View style={styles.keyRow}>
          <TouchableOpacity onPress={() => setUppercase((value) => !value)} style={[styles.actionKey, { backgroundColor: colors.surface }]}>
            <Text style={[styles.actionText, { color: colors.gold }]}>{uppercase ? "abc" : "ABC"}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowMarks(true)} style={[styles.actionKey, { backgroundColor: colors.surface }]}>
            <Text style={[styles.actionText, { color: colors.gold }]}>Polytonic</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.keyRow}>
        <TouchableOpacity onPress={onBackspace} style={[styles.actionKey, { backgroundColor: colors.surface }]}>
          <Text style={[styles.actionText, { color: colors.text }]}>⌫</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onSpace} style={[styles.spaceKey, { backgroundColor: colors.surface }]}>
          <Text style={[styles.actionText, { color: colors.text }]}>Space</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onInsert("·")} style={[styles.actionKey, { backgroundColor: colors.surface }]}>
          <Text style={[styles.actionText, { color: colors.text }]}>·</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onInsert(".")} style={[styles.actionKey, { backgroundColor: colors.surface }]}>
          <Text style={[styles.actionText, { color: colors.text }]}>.</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onClear} style={[styles.actionKey, { backgroundColor: colors.surface }]}>
          <Text style={[styles.actionText, { color: "#B3484B" }]}>Clear</Text>
        </TouchableOpacity>
      </View>
      <Text style={[styles.note, { color: colors.muted }]}>
        {isGreek ? "Greek · left to right · tap a key to insert at the cursor" : "Hebrew-script keyboard · right to left · tap a key to insert at the cursor"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderWidth: 1, borderRadius: 14, padding: 9, marginTop: 12, gap: 7 },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, paddingHorizontal: 2 },
  headingText: { fontSize: 12, fontWeight: "bold" },
  smallButton: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7 },
  smallButtonText: { fontSize: 10, fontWeight: "bold" },
  keyRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 5 },
  key: { minWidth: 30, minHeight: 39, flexGrow: 1, flexBasis: 25, borderWidth: 1, borderRadius: 7, justifyContent: "center", alignItems: "center", paddingHorizontal: 3 },
  keyText: { fontSize: 17, textAlign: "center" },
  actionKey: { minWidth: 42, minHeight: 38, flexGrow: 1, borderRadius: 7, justifyContent: "center", alignItems: "center", paddingHorizontal: 8 },
  actionText: { fontSize: 11, fontWeight: "bold" },
  spaceKey: { minWidth: 80, minHeight: 38, flexGrow: 3, borderRadius: 7, justifyContent: "center", alignItems: "center" },
  note: { fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 2 },
});
