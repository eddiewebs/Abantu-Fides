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
  { upper: 'Β', lower: 'β', name: 'Beta', latin: 'B', sound: 'b in an early reconstructed pronunciation; later Koine pronunciation developed', example: 'βίβλος' },
  { upper: 'Γ', lower: 'γ', name: 'Gamma', latin: 'G', sound: 'g; its sound can change before certain consonants', example: 'γραφή' },
  { upper: 'Δ', lower: 'δ', name: 'Delta', latin: 'D', sound: 'd in an early reconstructed pronunciation; later pronunciation developed', example: 'δόξα' },
  { upper: 'Ε', lower: 'ε', name: 'Epsilon', latin: 'E', sound: 'short e', example: 'ἐν' },
  { upper: 'Ζ', lower: 'ζ', name: 'Zeta', latin: 'Z', sound: 'z (historical realisation varied)', example: 'ζωή' },
  { upper: 'Η', lower: 'η', name: 'Eta', latin: 'Ē', sound: 'long ē in the classical system; later Koine pronunciation changed', example: 'ἡμέρα' },
  { upper: 'Θ', lower: 'θ', name: 'Theta', latin: 'Th', sound: 'aspirated t in an early reconstructed system; later a fricative', example: 'θεός' },
  { upper: 'Ι', lower: 'ι', name: 'Iota', latin: 'I', sound: 'i', example: 'Ἰησοῦς' },
  { upper: 'Κ', lower: 'κ', name: 'Kappa', latin: 'K', sound: 'k', example: 'καί' },
  { upper: 'Λ', lower: 'λ', name: 'Lambda', latin: 'L', sound: 'l', example: 'λόγος' },
  { upper: 'Μ', lower: 'μ', name: 'Mu', latin: 'M', sound: 'm', example: 'μαθητής' },
  { upper: 'Ν', lower: 'ν', name: 'Nu', latin: 'N', sound: 'n', example: 'νόμος' },
  { upper: 'Ξ', lower: 'ξ', name: 'Xi', latin: 'X', sound: 'ks', example: 'ξύλον' },
  { upper: 'Ο', lower: 'ο', name: 'Omicron', latin: 'O', sound: 'short o', example: 'ὄνομα' },
  { upper: 'Π', lower: 'π', name: 'Pi', latin: 'P', sound: 'p', example: 'πατήρ' },
  { upper: 'Ρ', lower: 'ρ', name: 'Rho', latin: 'R', sound: 'r; initial rho may carry a rough breathing mark', example: 'ῥῆμα' },
  { upper: 'Σ', lower: 'σ / ς', name: 'Sigma', latin: 'S', sound: 's', example: 'σωτηρία' },
  { upper: 'Τ', lower: 'τ', name: 'Tau', latin: 'T', sound: 't', example: 'τόπος' },
  { upper: 'Υ', lower: 'υ', name: 'Upsilon', latin: 'Y', sound: 'ü in an earlier reconstructed system; later Koine pronunciation changed', example: 'υἱός' },
  { upper: 'Φ', lower: 'φ', name: 'Phi', latin: 'Ph', sound: 'aspirated p in an early reconstructed system; later a fricative', example: 'φῶς' },
  { upper: 'Χ', lower: 'χ', name: 'Chi', latin: 'Ch', sound: 'aspirated k in an early reconstructed system; later a fricative', example: 'Χριστός' },
  { upper: 'Ψ', lower: 'ψ', name: 'Psi', latin: 'Ps', sound: 'ps', example: 'ψυχή' },
  { upper: 'Ω', lower: 'ω', name: 'Omega', latin: 'Ō', sound: 'long ō in the classical system; later Koine pronunciation changed', example: 'ὥρα' },
];

const shuffle = (items) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const getOptions = (correctLetter) => {
  const distractors = shuffle(
    LETTERS.filter((letter) => letter.name !== correctLetter.name)
  ).slice(0, 3);
  return shuffle([correctLetter, ...distractors]).map((letter) => letter.name);
};

export default function GreekAlphabetTrainer() {
  const [mode, setMode] = useState('learn');
  const [letterIndex, setLetterIndex] = useState(0);
  const [questionOrder, setQuestionOrder] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedName, setSelectedName] = useState(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [completed, setCompleted] = useState(false);

  const current = LETTERS[letterIndex];
  const question = questionOrder.length ? questionOrder[questionIndex] : null;
  const options = useMemo(
    () => (question ? getOptions(question) : []),
    [question]
  );

  const startPractice = () => {
    setQuestionOrder(shuffle(LETTERS));
    setQuestionIndex(0);
    setSelectedName(null);
    setScore(0);
    setAnswered(false);
    setCompleted(false);
    setMode('practice');
  };

  const chooseAnswer = (name) => {
    if (answered || completed || !question) return;
    setSelectedName(name);
    setAnswered(true);
    if (name === question.name) setScore((value) => value + 1);
  };

  const nextQuestion = () => {
    if (!answered) return;
    if (questionIndex === questionOrder.length - 1) {
      setCompleted(true);
      return;
    }
    setQuestionIndex((value) => value + 1);
    setSelectedName(null);
    setAnswered(false);
  };

  const progress = questionOrder.length
    ? Math.round(((questionIndex + (answered ? 1 : 0)) / questionOrder.length) * 100)
    : 0;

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
        <ScrollView showsVerticalScrollIndicator={false} nestedScrollEnabled>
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
                Sigma has two lowercase forms: σ at the beginning or middle of a word, and ς at the end. They are forms of the same letter.
              </Text>
            ) : null}
            {current.name === 'Rho' ? (
              <Text style={styles.note}>
                At the beginning of a word, rho commonly takes a rough breathing mark, as in ῥῆμα. The mark is not a separate letter.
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
          <Text style={styles.note}>
            Sound descriptions are introductory approximations, not a single universal pronunciation rule. Koine Greek pronunciation changed across time and place.
          </Text>
        </ScrollView>
      ) : completed ? (
        <View style={styles.practiceCard}>
          <Text style={styles.counter}>PRACTICE COMPLETE</Text>
          <Text style={styles.resultScore}>{score} / 24</Text>
          <Text style={styles.resultTitle}>
            {score === 24 ? 'Excellent work!' : score >= 18 ? 'Good progress!' : 'Keep practising!'}
          </Text>
          <Text style={styles.detail}>
            You correctly identified {score} of the 24 letters ({Math.round((score / 24) * 100)}%).
          </Text>
          <Text style={styles.note}>
            Review the letters you found difficult, then try another shuffled round.
          </Text>
          <Pressable onPress={startPractice} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Practise again</Text>
          </Pressable>
          <Pressable onPress={() => setMode('learn')} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Review letters</Text>
          </Pressable>
        </View>
      ) : question ? (
        <View style={styles.practiceCard}>
          <Text style={styles.counter}>QUESTION {questionIndex + 1} OF 24</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: progress + '%' }]} />
          </View>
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
            <Text style={styles.detail}>Correct: {score}</Text>
            <Text style={styles.detail}>Answered: {questionIndex + (answered ? 1 : 0)} / 24</Text>
          </View>
          <Pressable
            disabled={!answered}
            onPress={nextQuestion}
            style={[styles.primaryButton, !answered && styles.disabledButton]}
          >
            <Text style={styles.primaryButtonText}>
              {questionIndex === 23 ? 'See results' : 'Next question'}
            </Text>
          </Pressable>
          <Text style={styles.note}>
            This practice round presents each letter once. Your score is shown when all 24 questions are complete.
          </Text>
        </View>
      ) : null}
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
  primaryButton: { alignSelf: 'stretch', backgroundColor: COLORS.burgundy, borderRadius: 10, paddingVertical: 13, paddingHorizontal: 14, alignItems: 'center', marginTop: 12 },
  primaryButtonText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  secondaryButton: { alignSelf: 'stretch', borderColor: COLORS.burgundy, borderWidth: 1, borderRadius: 10, paddingVertical: 13, paddingHorizontal: 14, alignItems: 'center', marginTop: 12 },
  secondaryButtonText: { color: COLORS.burgundy, fontWeight: '800', fontSize: 13 },\n  rowButton: { flex: 1 },
  gridHeading: { color: COLORS.burgundy, fontSize: 16, fontWeight: '800', marginTop: 18, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridCell: { width: '23%', minHeight: 68, backgroundColor: COLORS.surface, borderRadius: 10, paddingVertical: 7, alignItems: 'center', justifyContent: 'center' },
  gridCellActive: { backgroundColor: COLORS.burgundy },
  gridGlyph: { color: COLORS.burgundy, fontSize: 23, fontWeight: '700' },
  gridGlyphActive: { color: '#FFFFFF' },
  gridName: { color: COLORS.muted, fontSize: 9, marginTop: 2 },
  gridNameActive: { color: '#FFFFFF' },
  practiceCard: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 18, alignItems: 'center' },
  progressTrack: { width: '100%', height: 6, backgroundColor: '#E8DFD2', borderRadius: 5, overflow: 'hidden', marginTop: 12 },
  progressFill: { height: 6, backgroundColor: COLORS.gold, borderRadius: 5 },
  questionPrompt: { color: COLORS.ink, fontSize: 15, fontWeight: '700', textAlign: 'center', marginTop: 18 },
  questionGlyph: { color: COLORS.burgundy, fontSize: 76, marginVertical: 12 },
  options: { width: '100%', gap: 9 },
  option: { borderWidth: 1, borderColor: '#D9CDBD', borderRadius: 10, padding: 13, alignItems: 'center' },
  optionCorrect: { borderColor: COLORS.correct, backgroundColor: '#E6F2E9' },
  optionIncorrect: { borderColor: COLORS.incorrect, backgroundColor: '#F8E8E6' },
  optionText: { color: COLORS.ink, fontWeight: '700', fontSize: 14 },
  feedback: { fontSize: 13, fontWeight: '800', marginTop: 14, textAlign: 'center' },
  good: { color: COLORS.correct },
  bad: { color: COLORS.incorrect },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 8 },
  resultScore: { color: COLORS.burgundy, fontSize: 42, fontWeight: '900', marginTop: 18 },
  resultTitle: { color: COLORS.ink, fontSize: 20, fontWeight: '800', marginTop: 8 },
  disabledButton: { opacity: 0.4 },
});
