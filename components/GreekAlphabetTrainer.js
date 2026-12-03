import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';

const COLORS = {
  burgundy: '#541C2B',
  burgundyDark: '#3D1420',
  gold: '#B18A4A',
  paper: '#F5F0E7',
  surface: '#FFFCF6',
  ink: '#292522',
  muted: '#746B64',
  correct: '#287A4B',
  incorrect: '#B33A3A',
};

const LETTERS = [
  { upper: 'Α', lower: 'α', name: 'Alpha', latin: 'A', sound: 'a', example: 'ἀγάπη' },
  { upper: 'Β', lower: 'β', name: 'Beta', latin: 'B', sound: 'b', example: 'βίβλος' },
  { upper: 'Γ', lower: 'γ', name: 'Gamma', latin: 'G', sound: 'g', example: 'γραφή' },
  { upper: 'Δ', lower: 'δ', name: 'Delta', latin: 'D', sound: 'd', example: 'δόξα' },
  { upper: 'Ε', lower: 'ε', name: 'Epsilon', latin: 'E', sound: 'e', example: 'ἐν' },
  { upper: 'Ζ', lower: 'ζ', name: 'Zeta', latin: 'Z', sound: 'z', example: 'ζωή' },
  { upper: 'Η', lower: 'η', name: 'Eta', latin: 'Ē', sound: 'ē (long e)', example: 'ἡμέρα' },
  { upper: 'Θ', lower: 'θ', name: 'Theta', latin: 'Th', sound: 'th (aspirated t in reconstructed pronunciation)', example: 'θεός' },
  { upper: 'Ι', lower: 'ι', name: 'Iota', latin: 'I', sound: 'i', example: 'Ἰησοῦς' },
  { upper: 'Κ', lower: 'κ', name: 'Kappa', latin: 'K', sound: 'k', example: 'καί' },
  { upper: 'Λ', lower: 'λ', name: 'Lambda', latin: 'L', sound: 'l', example: 'λόγος' },
  { upper: 'Μ', lower: 'μ', name: 'Mu', latin: 'M', sound: 'm', example: 'μαθητής' },
  { upper: 'Ν', lower: 'ν', name: 'Nu', latin: 'N', sound: 'n', example: 'νόμος' },
  { upper: 'Ξ', lower: 'ξ', name: 'Xi', latin: 'X', sound: 'ks', example: 'ξύλον' },
  { upper: 'Ο', lower: 'ο', name: 'Omicron', latin: 'O', sound: 'o', example: 'ὄνομα' },
  { upper: 'Π', lower: 'π', name: 'Pi', latin: 'P', sound: 'p', example: 'πατήρ' },
  { upper: 'Ρ', lower: 'ρ', name: 'Rho', latin: 'R', sound: 'r', example: 'ῥῆμα' },
  { upper: 'Σ', lower: 'σ / ς', name: 'Sigma', latin: 'S', sound: 's', example: 'σωτηρία' },
  { upper: 'Τ', lower: 'τ', name: 'Tau', latin: 'T', sound: 't', example: 'τόπος' },
  { upper: 'Υ', lower: 'υ', name: 'Upsilon', latin: 'Y', sound: 'ü / u (varies by period)', example: 'υἱός' },
  { upper: 'Φ', lower: 'φ', name: 'Phi', latin: 'Ph', sound: 'ph (aspirated p in reconstructed pronunciation)', example: 'φῶς' },
  { upper: 'Χ', lower: 'χ', name: 'Chi', latin: 'Ch', sound: 'kh (aspirated k in reconstructed pronunciation)', example: 'Χριστός' },
  { upper: 'Ψ', lower: 'ψ', name: 'Psi', latin: 'Ps', sound: 'ps', example: 'ψυχή' },
  { upper: 'Ω', lower: 'ω', name: 'Omega', latin: 'Ō', sound: 'ō (long o)', example: 'ὥρα' },
];

const shuffleOptions = (correct, index) => {
  const pool = LETTERS.filter((_, i) => i !== index);
  const chosen = [pool[(index + 3) % pool.length], pool[(index + 9) % pool.length], pool[(index + 15) % pool.length]];
  return [correct, ...chosen].sort((a, b) => (LETTERS.indexOf(a) + index) % 4 - (LETTERS.indexOf(b) + index) % 4);
};

export default function GreekAlphabetTrainer() {
  const [mode, setMode] = useState('learn');
  const [letterIndex, setLetterIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedName, setSelectedName] = useState(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);

  const current = LETTERS[letterIndex];
  const question = LETTERS[questionIndex];
  const options = useMemo(
    () => shuffleOptions(question, questionIndex).map((item) => item.name),
    [questionIndex]
  );

  const startPractice = () => {
    setMode('practice');
    setQuestionIndex(0);
    setSelectedName(null);
    setScore(0);
    setAnswered(false);
  };

  const chooseAnswer = (name) => {
    if (answered) return;
    setSelectedName(name);
    setAnswered(true);
    if (name === question.name) setScore((value) => value + 1);
  };

  const nextQuestion = () => {
    setQuestionIndex((value) => (value + 1) % LETTERS.length);
    setSelectedName(null);
    setAnswered(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>KOINE GREEK · B01</Text>
        <Text style={styles.title}>Greek Alphabet Trainer</Text>
        <Text style={styles.subtitle}>
          Learn the 24 letters, recognise their forms, and practise their names.
        </Text>
      </View>

      <View style={styles.tabs}>
        <Pressable
          onPress={() => setMode('learn')}
          style={[styles.tab, mode === 'learn' && styles.activeTab]}
        >
          <Text style={[styles.tabText, mode === 'learn' && styles.activeTabText]}>Learn letters</Text>
        </Pressable>
        <Pressable
          onPress={startPractice}
          style={[styles.tab, mode === 'practice' && styles.activeTab]}
        >
          <Text style={[styles.tabText, mode === 'practice' && styles.activeTabText]}>Practise</Text>
        </Pressable>
      </View>

      {mode === 'learn' ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.letterCard}>
            <Text style={styles.counter}>LETTER {letterIndex + 1} OF 24</Text>
            <View style={styles.glyphRow}>
              <Text style={styles.glyph}>{current.upper}</Text>
              <Text style={styles.glyph}>{current.lower.split(' / ')[0]}</Text>
            </View>
            <Text style={styles.letterName}>{current.name}</Text>
            <Text style={styles.detail}>Latin equivalent: {current.latin}</Text>
            <Text style={styles.detail}>Approximate sound: {current.sound}</Text>
            <View style={styles.exampleBox}>
              <Text style={styles.exampleLabel}>BIBLICAL GREEK EXAMPLE</Text>
              <Text style={styles.exampleWord}>{current.example}</Text>
            </View>
            {current.name === 'Sigma' ? (
              <Text style={styles.note}>
                Sigma has two lowercase forms: σ at the beginning or middle of a word, and ς at the end.
              </Text>
            ) : null}
            <View style={styles.controls}>
              <Pressable
                onPress={() => setLetterIndex((value) => (value + 23) % 24)}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Previous</Text>
              </Pressable>
              <Pressable
                onPress={() => setLetterIndex((value) => (value + 1) % 24)}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Next letter</Text>
              </Pressable>
            </View>
          </View>
          <Text style={styles.gridHeading}>All 24 letters</Text>
          <View style={styles.grid}>
            {LETTERS.map((letter, index) => (
              <Pressable
                key={letter.name}
                onPress={() => setLetterIndex(index)}
                style={[styles.gridCell, index === letterIndex && styles.gridCellActive]}
              >
                <Text style={[styles.gridGlyph, index === letterIndex && styles.gridGlyphActive]}>
                  {letter.lower.split(' / ')[0]}
                </Text>
                <Text style={[styles.gridName, index === letterIndex && styles.gridNameActive]}>
                  {letter.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.practiceCard}>
          <Text style={styles.counter}>QUESTION {questionIndex + 1} OF 24</Text>
          <Text style={styles.questionPrompt}>Choose the correct name for this letter:</Text>
          <Text style={styles.questionGlyph}>{question.lower.split(' / ')[0]}</Text>
          <View style={styles.options}>
            {options.map((name) => {
              const isCorrect = name === question.name;
              const isSelected = selectedName === name;
              return (
                <Pressable
                  key={name}
                  disabled={answered}
                  onPress={() => chooseAnswer(name)}
                  style={[
                    styles.option,
                    answered && isCorrect && styles.optionCorrect,
                    answered && isSelected && !isCorrect && styles.optionIncorrect,
                  ]}
                >
                  <Text style={styles.optionText}>{name}</Text>
                </Pressable>
              );
            })}
          </View>
          {answered ? (
            <Text style={[styles.feedback, selectedName === question.name ? styles.good : styles.bad]}>
              {selectedName === question.name
                ? 'Correct! Well done.'
                : 'Not quite. The correct answer is ' + question.name + '.'}
            </Text>
          ) : null}
          <View style={styles.scoreRow}>
            <Text style={styles.detail}>Correct answers: {score}</Text>
            <Text style={styles.detail}>Attempted: {questionIndex + (answered ? 1 : 0)}</Text>
          </View>
          <Pressable
            disabled={!answered}
            onPress={nextQuestion}
            style={[styles.primaryButton, !answered && styles.disabledButton]}
          >
            <Text style={styles.primaryButtonText}>Next question</Text>
          </Pressable>
          <Text style={styles.note}>
            Pronunciation guidance is approximate. Koine Greek pronunciation changed over time, and teaching conventions differ.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: COLORS.paper, borderRadius: 18, padding: 16, marginVertical: 12 },
  heading: { marginBottom: 16 },
  eyebrow: { color: COLORS.gold, fontSize: 11, fontWeight: '800', letterSpacing: 1.4 },
  title: { color: COLORS.burgundy, fontSize: 23, fontWeight: '800', marginTop: 5 },
  subtitle: { color: COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 6 },
  tabs: { flexDirection: 'row', backgroundColor: '#E8DFD2', borderRadius: 12, padding: 4, marginBottom: 14 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 9 },
  activeTab: { backgroundColor: COLORS.burgundy },
  tabText: { color: COLORS.burgundy, fontWeight: '700', fontSize: 13 },
  activeTabText: { color: '#FFFFFF' },
  letterCard: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 18, alignItems: 'center' },
  counter: { color: COLORS.gold, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  glyphRow: { flexDirection: 'row', alignItems: 'center', gap: 24, marginTop: 12 },
  glyph: { color: COLORS.burgundy, fontSize: 62, fontWeight: '600' },
  letterName: { color: COLORS.ink, fontSize: 23, fontWeight: '800', marginTop: 3 },
  detail: { color: COLORS.muted, fontSize: 13, marginTop: 6, textAlign: 'center' },
  exampleBox: { backgroundColor: COLORS.paper, width: '100%', borderRadius: 12, padding: 12, alignItems: 'center', marginTop: 16 },
  exampleLabel: { color: COLORS.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  exampleWord: { color: COLORS.burgundy, fontSize: 25, marginTop: 5 },
  note: { color: COLORS.muted, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 14 },
  controls: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 18 },
  primaryButton: { flex: 1, backgroundColor: COLORS.burgundy, borderRadius: 10, paddingVertical: 13, alignItems: 'center', marginTop: 12 },
  primaryButtonText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  secondaryButton: { flex: 1, borderColor: COLORS.burgundy, borderWidth: 1, borderRadius: 10, paddingVertical: 13, alignItems: 'center', marginTop: 12 },
  secondaryButtonText: { color: COLORS.burgundy, fontWeight: '800', fontSize: 13 },
  gridHeading: { color: COLORS.burgundy, fontSize: 16, fontWeight: '800', marginTop: 18, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridCell: { width: '23%', minHeight: 68, backgroundColor: COLORS.surface, borderRadius: 10, paddingVertical: 7, alignItems: 'center', justifyContent: 'center' },
  gridCellActive: { backgroundColor: COLORS.burgundy },
  gridGlyph: { color: COLORS.burgundy, fontSize: 23, fontWeight: '700' },
  gridGlyphActive: { color: '#FFFFFF' },
  gridName: { color: COLORS.muted, fontSize: 9, marginTop: 2 },
  gridNameActive: { color: '#FFFFFF' },
  practiceCard: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 18, alignItems: 'center' },
  questionPrompt: { color: COLORS.ink, fontSize: 15, fontWeight: '700', textAlign: 'center', marginTop: 18 },
  questionGlyph: { color: COLORS.burgundy, fontSize: 76, marginVertical: 12 },
  options: { width: '100%', gap: 9 },
  option: { borderWidth: 1, borderColor: '#D9CDBD', borderRadius: 10, padding: 13, alignItems: 'center' },
  optionCorrect: { borderColor: COLORS.correct, backgroundColor: '#E6F2E9' },
  optionIncorrect: { borderColor: COLORS.incorrect, backgroundColor: '#F8E8E6' },
  optionText: { color: COLORS.ink, fontWeight: '700', fontSize: 14 },
  feedback: { fontSize: 13, fontWeight: '800', marginTop: 14 },
  good: { color: COLORS.correct },
  bad: { color: COLORS.incorrect },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 8 },
  disabledButton: { opacity: 0.4 },
});
