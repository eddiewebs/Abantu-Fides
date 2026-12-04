import React, { useMemo, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/colors';
import GreekAlphabetTrainer from '../components/GreekAlphabetTrainer';
import KOINE_GREEK_B02 from '../curriculum/koineGreekB02';

const B02_LEVEL = {
  code: KOINE_GREEK_B02.id,
  title: 'Beginner Grammar',
  description: KOINE_GREEK_B02.description,
  lessons: KOINE_GREEK_B02.lessons.map(lesson => ({
    id: lesson.id,
    title: lesson.title,
    description: lesson.objectives.join(' '),
    content: [
      ...lesson.sections.map(section => ({
        heading: section.heading,
        body: section.body,
      })),
      {
        heading: 'Examples',
        body: lesson.examples
          .map(example => example.greek + ' — ' + example.gloss)
          .join('\n'),
      },
    ],
    exercise: lesson.questions.map(question => ({
      question: question.question,
      answer: question.options,
      correct: question.options.indexOf(question.answer),
      explanation: question.explanation,
    })),
  })),
};

const LANGUAGE_DATA = {
  'Koine Greek': {
    symbol: 'Α',
    subtitle: 'The language of the New Testament',
    description:
      'Study the Greek language of the New Testament through its alphabet, vocabulary, morphology, syntax and biblical texts.',
    available: true,
    levels: [
      {
        code: 'B01',
        title: 'Foundation',
        description:
          'Greek alphabet, pronunciation, accents, basic vocabulary and introductory grammar.',
        lessons: [
          {
            id: 'B01-L01',
            title: 'Introduction to the Greek Alphabet',
            description: 'Understand the Greek writing system and its letters.',
            content: [
              {
                heading: '1. Introduction',
                body:
                  'Koine Greek is the form of Greek used in much of the New Testament. Its writing system uses a Greek alphabet consisting of 24 letters.',
              },
              {
                heading: '2. The Greek Alphabet',
                body:
                  'The Greek alphabet has uppercase and lowercase forms. Learning both forms is essential for reading Greek texts.',
              },
              {
                heading: '3. The 24 Greek Letters',
                body:
                  'Α α — Alpha\nΒ β — Beta\nΓ γ — Gamma\nΔ δ — Delta\nΕ ε — Epsilon\nΖ ζ — Zeta\nΗ η — Eta\nΘ θ — Theta\nΙ ι — Iota\nΚ κ — Kappa\nΛ λ — Lambda\nΜ μ — Mu\nΝ ν — Nu\nΞ ξ — Xi\nΟ ο — Omicron\nΠ π — Pi\nΡ ρ — Rho\nΣ σ/ς — Sigma\nΤ τ — Tau\nΥ υ — Upsilon\nΦ φ — Phi\nΧ χ — Chi\nΨ ψ — Psi\nΩ ω — Omega',
              },
              {
                heading: '4. Vowels and Consonants',
                body:
                  'The seven Greek vowel letters are α, ε, η, ι, ο, υ and ω. The remaining seventeen letters are consonants.',
              },
              {
                heading: '5. Important Observation',
                body:
                  'The lowercase letter sigma has two written forms: σ appears at the beginning or middle of a word, while ς appears at the end of a word.',
              },
              {
                heading: '6. Biblical Connection',
                body:
                  'The Greek word λόγος (logos) means word, statement or message, depending on context. It appears in John 1:1: Ἐν ἀρχῇ ἦν ὁ λόγος.',
              },
            ],
            exercise: [
              {
                question: 'How many letters are in the Greek alphabet?',
                answer: ['22', '24', '26'],
                correct: 1,
              },
              {
                question: 'Which letter has a special final form?',
                answer: ['Alpha', 'Sigma', 'Beta'],
                correct: 1,
              },
              {
                question: 'Which of these is a Greek vowel?',
                answer: ['β', 'δ', 'η'],
                correct: 2,
              },
            ],
          },
        ],
      },
      B02_LEVEL,
      {
        code: 'B03',
        title: 'Intermediate Grammar',
        description:
          'Advanced morphology, verb systems, participles, infinitives and syntactical analysis.',
        lessons: [],
      },
      {
        code: 'B04',
        title: 'Advanced Grammar',
        description:
          'Advanced syntax, discourse analysis and interpretation of New Testament passages.',
        lessons: [],
      },
    ],
  },

  'Biblical Hebrew': {
    symbol: 'א',
    subtitle: 'The language of much of the Old Testament',
    description:
      'Explore Biblical Hebrew through its writing system, vocabulary, morphology, grammar and biblical passages.',
    available: false,
    levels: [],
  },

  'Biblical Aramaic': {
    symbol: 'א',
    subtitle: 'An additional biblical language pathway',
    description:
      'A dedicated pathway for studying the Aramaic portions of the Hebrew Bible.',
    available: false,
    levels: [],
  },
};

export default function LanguagePathwayScreen({ language, onBack }) {
  const { colors } = useTheme();

  const [selectedLevel, setSelectedLevel] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const data = LANGUAGE_DATA[language];

  const allQuestionsAnswered = useMemo(() => {
    if (!selectedLesson) return false;
    return selectedLesson.exercise.every((question, index) =>
      Number.isInteger(answers[index])
    );
  }, [selectedLesson, answers]);

  if (!data) return null;

  function goBack() {
    if (selectedLesson) {
      setSelectedLesson(null);
      setAnswers({});
      setSubmitted(false);
    } else if (selectedLevel) {
      setSelectedLevel(null);
    } else if (onBack) {
      onBack();
    }
  }

  function chooseAnswer(questionIndex, answerIndex) {
    if (submitted) return;

    setAnswers(previous => ({
      ...previous,
      [questionIndex]: answerIndex,
    }));
  }

  function submitExercise() {
    if (!allQuestionsAnswered) return;
    setSubmitted(true);
  }

  function getScore() {
    if (!selectedLesson) return 0;
    return selectedLesson.exercise.filter(
      (question, index) => answers[index] === question.correct
    ).length;
  }

  function openLesson(lesson) {
    setSelectedLesson(lesson);
    setAnswers({});
    setSubmitted(false);
  }

  const buttonStyle = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity onPress={goBack} style={styles.backButton}>
        <Text style={[styles.backText, { color: colors.gold }]}>
          ← {selectedLesson ? 'Back to Lessons' :
             selectedLevel ? 'Back to Levels' : 'Back to Languages'}
        </Text>
      </TouchableOpacity>

      {!selectedLevel && !selectedLesson && (
        <>
          <View style={[styles.hero, buttonStyle]}>
            <View style={[styles.symbolContainer, { backgroundColor: colors.surfaceAlt }]}>
              <Text style={[styles.symbol, { color: colors.gold }]}>
                {data.symbol}
              </Text>
            </View>

            <Text style={[styles.heading, { color: colors.burgundy }]}>
              {language}
            </Text>

            <Text style={[styles.subtitle, { color: colors.gold }]}>
              {data.subtitle}
            </Text>

            <Text style={[styles.description, { color: colors.muted }]}>
              {data.description}
            </Text>
          </View>

          {data.available ? (
            <>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Academic Levels
              </Text>

              <Text style={[styles.sectionDescription, { color: colors.muted }]}>
                Select a level to explore its lessons.
              </Text>

              {data.levels.map((level, index) => (
                <TouchableOpacity
                  key={level.code}
                  activeOpacity={0.75}
                  onPress={() => setSelectedLevel(level)}
                  style={[styles.levelCard, buttonStyle]}
                >
                  <View style={styles.levelTop}>
                    <View style={[styles.levelCode, { backgroundColor: colors.surfaceAlt }]}>
                      <Text style={[styles.codeText, { color: colors.gold }]}>
                        {level.code}
                      </Text>
                    </View>

                    <Text style={[styles.levelNumber, { color: colors.muted }]}>
                      LEVEL {index + 1}
                    </Text>
                  </View>

                  <Text style={[styles.levelTitle, { color: colors.text }]}>
                    {level.title}
                  </Text>

                  <Text style={[styles.levelDescription, { color: colors.muted }]}>
                    {level.description}
                  </Text>

                  <Text style={[styles.openText, { color: colors.gold }]}>
                    Open Level →
                  </Text>
                </TouchableOpacity>
              ))}
            </>
          ) : (
            <View style={[styles.levelCard, buttonStyle]}>
              <Text style={[styles.levelTitle, { color: colors.burgundy }]}>
                Academic pathway in development
              </Text>
              <Text style={[styles.description, { color: colors.muted }]}>
                This language will receive its own structured curriculum.
              </Text>
            </View>
          )}
        </>
      )}

      {selectedLevel && !selectedLesson && (
        <>
          <Text style={[styles.heading, { color: colors.burgundy }]}>
            {selectedLevel.code}: {selectedLevel.title}
          </Text>

          <Text style={[styles.sectionDescription, { color: colors.muted }]}>
            Select a lesson to begin studying.
          </Text>

          {selectedLevel.lessons.length > 0 ? (
            selectedLevel.lessons.map((lesson, index) => (
              <TouchableOpacity
                key={lesson.id}
                activeOpacity={0.75}
                onPress={() => openLesson(lesson)}
                style={[styles.levelCard, buttonStyle]}
              >
                <Text style={[styles.codeText, { color: colors.gold }]}>
                  LESSON {String(index + 1).padStart(2, '0')}
                </Text>

                <Text style={[styles.levelTitle, { color: colors.text }]}>
                  {lesson.title}
                </Text>

                <Text style={[styles.levelDescription, { color: colors.muted }]}>
                  {lesson.description}
                </Text>

                <Text style={[styles.openText, { color: colors.gold }]}>
                  Start Lesson →
                </Text>
              </TouchableOpacity>
            ))
          ) : (
            <View style={[styles.levelCard, buttonStyle]}>
              <Text style={[styles.levelTitle, { color: colors.text }]}>
                Curriculum development
              </Text>
              <Text style={[styles.description, { color: colors.muted }]}>
                The academic lessons for this level have not yet been added.
              </Text>
            </View>
          )}
        </>
      )}

      {selectedLesson && (
        <>
          <Text style={[styles.heading, { color: colors.burgundy }]}>
            {selectedLesson.title}
          </Text>

          <Text style={[styles.sectionDescription, { color: colors.muted }]}>
            {selectedLesson.id} · {language}
          </Text>

          {selectedLesson.content.map((section, index) => (
            <View key={index} style={[styles.lessonSection, buttonStyle]}>
              <Text style={[styles.levelTitle, { color: colors.burgundy }]}>
                {section.heading}
              </Text>

              <Text style={[styles.lessonText, { color: colors.text }]}>
                {section.body}
              </Text>
            </View>
          ))}

          {selectedLesson.id === 'B01-L01' && language === 'Koine Greek' && (
            <View style={[styles.lessonSection, buttonStyle]}>
              <Text style={[styles.levelTitle, { color: colors.burgundy }]}>
                Interactive Alphabet Practice
              </Text>
              <Text style={[styles.sectionDescription, { color: colors.muted }]}>
                Explore all 24 letters, then test your recognition.
              </Text>
              <GreekAlphabetTrainer />
            </View>
          )}

          <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 25 }]}>
            Knowledge Check
          </Text>

          <Text style={[styles.sectionDescription, { color: colors.muted }]}>
            Answer every question to check your understanding.
          </Text>

          {selectedLesson.exercise.map((question, questionIndex) => (
            <View key={questionIndex} style={[styles.lessonSection, buttonStyle]}>
              <Text style={[styles.levelTitle, { color: colors.text }]}>
                {questionIndex + 1}. {question.question}
              </Text>

              {question.answer.map((answer, answerIndex) => {
                const isSelected = answers[questionIndex] === answerIndex;
                const isCorrect = question.correct === answerIndex;
                const isWrongSelection = submitted && isSelected && !isCorrect;

                return (
                  <TouchableOpacity
                    key={answerIndex}
                    onPress={() => chooseAnswer(questionIndex, answerIndex)}
                    disabled={submitted}
                    style={[
                      styles.answerButton,
                      {
                        backgroundColor: submitted && isCorrect
                          ? colors.surfaceAlt
                          : isSelected
                            ? colors.surfaceAlt
                            : colors.background,
                        borderColor: isSelected ? colors.gold : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.answerText, { color: colors.text }]}>
                      {answer}
                      {submitted && isCorrect ? '  ✓' : ''}
                      {isWrongSelection ? '  ✕' : ''}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              {submitted && question.explanation ? (
                <Text style={[styles.explanationText, { color: colors.muted }]}>
                  {question.explanation}
                </Text>
              ) : null}
            </View>
          ))}

          {!submitted ? (
            <>
              {!allQuestionsAnswered && (
                <Text style={[styles.sectionDescription, { color: colors.muted }]}>
                  Complete all questions before submitting.
                </Text>
              )}
              <TouchableOpacity
                onPress={submitExercise}
                disabled={!allQuestionsAnswered}
                style={[
                  styles.submitButton,
                  {
                    backgroundColor: colors.burgundy,
                    opacity: allQuestionsAnswered ? 1 : 0.5,
                  },
                ]}
              >
                <Text style={styles.submitText}>Check My Answers</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={[styles.lessonSection, buttonStyle]}>
              <Text style={[styles.levelTitle, { color: colors.burgundy }]}>
                Your Score: {getScore()} / {selectedLesson.exercise.length}
              </Text>
              <Text style={[styles.lessonText, { color: colors.text }]}>
                {getScore() === selectedLesson.exercise.length
                  ? 'Excellent work! You answered every question correctly.'
                  : 'Good attempt. Review the explanations and practise again.'}
              </Text>

              <TouchableOpacity
                onPress={() => {
                  setAnswers({});
                  setSubmitted(false);
                }}
              >
                <Text style={[styles.openText, { color: colors.gold }]}>
                  Try Again
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}

      <View style={[styles.academicNote, { backgroundColor: colors.surface, borderLeftColor: colors.gold }]}>
        <Text style={[styles.noteTitle, { color: colors.burgundy }]}>
          Academic Standard
        </Text>
        <Text style={[styles.description, { color: colors.muted }]}>
          Learning materials will be reviewed for linguistic accuracy, biblical relevance and consistency before publication.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 18, paddingBottom: 35 },
  backButton: { alignSelf: 'flex-start', paddingVertical: 10, marginBottom: 12 },
  backText: { fontFamily: FONTS.body, fontSize: 13, fontWeight: 'bold' },
  hero: { padding: 22, borderRadius: 17, borderWidth: 1, alignItems: 'center', marginBottom: 26 },
  symbolContainer: { width: 76, height: 76, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  symbol: { fontSize: 43, fontWeight: 'bold' },
  heading: { fontFamily: FONTS.heading, fontSize: 23, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontFamily: FONTS.body, fontSize: 13, textAlign: 'center', marginTop: 7 },
  description: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 21, marginTop: 12 },
  sectionTitle: { fontFamily: FONTS.heading, fontSize: 19, fontWeight: 'bold', marginBottom: 5 },
  sectionDescription: { fontFamily: FONTS.body, fontSize: 12, marginTop: 5, marginBottom: 14 },
  levelCard: { padding: 18, borderRadius: 14, borderWidth: 1, marginBottom: 13 },
  levelTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 },
  levelCode: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  codeText: { fontWeight: 'bold', fontSize: 13 },
  levelNumber: { fontFamily: FONTS.body, fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  levelTitle: { fontFamily: FONTS.heading, fontSize: 17, fontWeight: 'bold' },
  levelDescription: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 20, marginTop: 7 },
  openText: { fontFamily: FONTS.body, fontWeight: 'bold', fontSize: 12, marginTop: 15 },
  lessonSection: { padding: 17, borderRadius: 13, borderWidth: 1, marginTop: 12 },
  lessonText: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 24, marginTop: 10 },
  explanationText: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 19, marginTop: 12 },
  answerButton: { padding: 13, borderWidth: 1, borderRadius: 9, marginTop: 9 },
  answerText: { fontFamily: FONTS.body, fontSize: 13 },
  submitButton: { padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 18 },
  submitText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  academicNote: { padding: 17, borderRadius: 12, borderLeftWidth: 4, marginTop: 25 },
  noteTitle: { fontFamily: FONTS.heading, fontSize: 16, fontWeight: 'bold' },
});
