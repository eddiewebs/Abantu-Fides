import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/colors';

/*
  ABANTU FIDES
  Koine Greek — B01 Foundation

  Reconstructed nine-lesson pathway.
  Progress is held in screen state and is not yet saved
  to Supabase or AsyncStorage.
*/
const PROGRESS_STORAGE_KEY = 'ABANTU_FIDES_KOINE_B01_PROGRESS';
const LESSONS = [
  {
    id: 1,
    title: 'The Greek Alphabet',
    subtitle: 'Recognising the 24 Greek letters',
    objective:
      'Recognise the Greek alphabet, identify its letters, and distinguish
uppercase from lowercase forms.',
    sections: [
      {
        heading: '1. Introduction',
        body:
          'Koine Greek is the form of Greek used in much of the New
Testament. Learning to read it begins with recognising its alphabet. The
Greek alphabet has 24 letters.',
      },
      {
        heading: '2. The 24 letters',
        body:
          'Learn each letter by looking at its uppercase form, lowercase
form, and traditional name.',
      },
      {
        heading: '3. Reading practice',
        body:
          'Read the letters aloud in sequence. Pay attention to letters
that look different from familiar English letters.',
      },
    ],
    examples: [
      'Α α — Alpha',
      'Β β — Beta',
      'Γ γ — Gamma',
      'Δ δ — Delta',
      'Ε ε — Epsilon',
      'Ζ ζ — Zeta',
      'Η η — Eta',
      'Θ θ — Theta',
      'Ι ι — Iota',
      'Κ κ — Kappa',
      'Λ λ — Lambda',
      'Μ μ — Mu',
      'Ν ν — Nu',
      'Ξ ξ — Xi',
      'Ο ο — Omicron',
      'Π π — Pi',
      'Ρ ρ — Rho',
      'Σ σ/ς — Sigma',
      'Τ τ — Tau',
      'Υ υ — Upsilon',
      'Φ φ — Phi',
      'Χ χ — Chi',
      'Ψ ψ — Psi',
      'Ω ω — Omega',
    ],
    note:
      'Sigma has two lowercase forms: σ is normally used within a word,
while ς is used at the end of a word.',
    questions: [
      {
        prompt: 'How many letters are in the Greek alphabet?',
        options: ['22', '24', '26', '28'],
        answer: 1,
        explanation: 'The Greek alphabet contains 24 letters.',
      },
      {
        prompt: 'Which lowercase letter is the final form of sigma?',
        options: ['σ', 'ς', 'ζ', 'ξ'],
        answer: 1,
        explanation: 'The final form of sigma is ς.',
      },
    ],
  },
  {
    id: 2,
    title: 'Greek Vowels',
    subtitle: 'Identifying the seven vowel letters',
    objective:
      'Identify the seven Greek vowel letters and distinguish vowels from
consonants.',
    sections: [
      {
        heading: '1. What is a vowel?',
        body:
          'A vowel is a speech sound produced without a significant
obstruction of the airflow. Greek has seven vowel letters.',
      },
      {
        heading: '2. The seven vowels',
        body:
          'The seven Greek vowel letters are alpha, epsilon, eta, iota,
omicron, upsilon, and omega.',
      },
      {
        heading: '3. Identifying vowels',
        body:
          'When you see a Greek letter, ask whether it belongs to the seven
vowel letters. Do not identify a letter as a vowel merely because it looks
familiar.',
      },
    ],
    examples: [
      'α — Alpha',
      'ε — Epsilon',
      'η — Eta',
      'ι — Iota',
      'ο — Omicron',
      'υ — Upsilon',
      'ω — Omega',
    ],
    note:
      'The remaining 17 letters of the Greek alphabet are consonant
letters. Some vowels can represent different sounds depending on their
context and pronunciation system.',
    questions: [
      {
        prompt: 'Which group contains only Greek vowels?',
        options: [
          'α, ε, η, ι, ο, υ, ω',
          'α, β, γ, δ, ε, ζ, η',
          'β, γ, δ, θ, κ, λ, μ',
          'ι, κ, λ, μ, ν, ξ, ο',
        ],
        answer: 0,
        explanation:
          'The seven vowel letters are α, ε, η, ι, ο, υ, and ω.',
      },
      {
        prompt: 'Is the letter β (beta) a vowel or a consonant?',
        options: ['Vowel', 'Consonant'],
        answer: 1,
        explanation: 'Beta (β) is a consonant.',
      },
    ],
  },
  {
    id: 3,
    title: 'Greek Consonants',
    subtitle: 'Recognising consonant letters',
    objective:
      'Identify Greek consonants and recognise their traditional names and
forms.',
    sections: [
      {
        heading: '1. Understanding consonants',
        body:
          'Consonants are speech sounds produced with some degree of
obstruction or narrowing of the airflow. Greek has 17 consonant letters.',
      },
      {
        heading: '2. Consonant recognition',
        body:
          'Learn to distinguish consonants from the seven vowel letters.
Notice the shapes of letters such as β, γ, δ, θ, φ, χ, and ψ.',
      },
      {
        heading: '3. Special attention',
        body:
          'Some Greek consonants have sounds that may differ from their
closest English equivalents. Pronunciation conventions can also vary
between teaching traditions.',
      },
    ],
    examples: [
      'β — Beta',
      'γ — Gamma',
      'δ — Delta',
      'ζ — Zeta',
      'θ — Theta',
      'κ — Kappa',
      'λ — Lambda',
      'μ — Mu',
      'ν — Nu',
      'ξ — Xi',
      'π — Pi',
      'ρ — Rho',
      'σ/ς — Sigma',
      'τ — Tau',
      'φ — Phi',
      'χ — Chi',
      'ψ — Psi',
    ],
    note:
      'The Greek letter γ can have a different pronunciation before certain
other consonants. More detailed pronunciation rules will be studied later.',
    questions: [
      {
        prompt: 'Which of these is a Greek consonant?',
        options: ['α', 'ε', 'β', 'ω'],
        answer: 2,
        explanation: 'Beta (β) is a consonant.',
      },
      {
        prompt: 'How many consonant letters are in the Greek alphabet?',
        options: ['7', '15', '17', '24'],
        answer: 2,
        explanation: 'There are 17 consonant letters and 7 vowel letters.',
      },
    ],
  },
  {
    id: 4,
    title: 'Greek Diphthongs',
    subtitle: 'Understanding vowel combinations',
    objective:
      'Recognise common Greek diphthongs and distinguish them from
individual vowel letters.',
    sections: [
      {
        heading: '1. What is a diphthong?',
        body:
          'A diphthong is a combination of two vowel letters representing a
single vowel sound or a historically combined vowel sound in the language
being studied.',
      },
      {
        heading: '2. Common combinations',
        body:
          'Commonly taught Koine Greek diphthongs include αι, ει, οι, αυ,
ευ, ου, and υι.',
      },
      {
        heading: '3. Recognition',
        body:
          'Look for two vowel letters appearing together. Learn to
recognise the combination as a unit before moving on to its pronunciation.',
      },
    ],
    examples: [
      'αι',
      'ει',
      'οι',
      'αυ',
      'ευ',
      'ου',
      'υι',
    ],
    note:
      'Pronunciation changed over the history of Greek. The exact sound
taught for a diphthong may depend on whether a course uses a reconstructed
ancient pronunciation or a later traditional pronunciation.',
    questions: [
      {
        prompt: 'Which option is a common Greek diphthong?',
        options: ['βγ', 'αι', 'κτ', 'λμ'],
        answer: 1,
        explanation: 'αι is a commonly taught Greek diphthong.',
      },
      {
        prompt: 'How many vowel letters are combined in a diphthong?',
        options: ['One', 'Two', 'Three', 'Four'],
        answer: 1,
        explanation:
          'A diphthong combines two vowel letters.',
      },
    ],
  },
  {
    id: 5,
    title: 'Breathing Marks and Accents',
    subtitle: 'Reading Greek marks correctly',
    objective:
      'Recognise smooth and rough breathing marks and identify the three
Greek accent marks.',
    sections: [
      {
        heading: '1. Breathing marks',
        body:
          'In traditional printed Greek, a word beginning with a vowel or
diphthong normally carries a breathing mark. The smooth breathing mark (᾿)
indicates no added h sound. The rough breathing mark (῾) indicates an h
sound in traditional classroom pronunciation.',
      },
      {
        heading: '2. Accent marks',
        body:
          'Greek uses three accent marks: acute (´), grave (`), and
circumflex (῀). These marks are important when reading and studying Greek
words.',
      },
      {
        heading: '3. Reading carefully',
        body:
          'Breathing marks and accents are written above or around letters.
Learn to notice them rather than ignoring them when reading a word.',
      },
    ],
    examples: [
      'ἀ — Alpha with smooth breathing',
      'ἁ — Alpha with rough breathing',
      'ά — Acute accent example',
      'ὰ — Grave accent example',
      'ᾶ — Circumflex accent example',
    ],
    note:
      'The examples are written in polytonic Greek. In standard printed
Greek, breathing marks appear on the initial vowel or diphthong of a word,
and rho at the beginning of a word takes a rough breathing mark.',
    questions: [
      {
        prompt: 'What does a rough breathing mark traditionally indicate?',
        options: [
          'An added h sound',
          'A silent letter',
          'A plural noun',
          'A question',
        ],
        answer: 0,
        explanation:
          'The rough breathing mark indicates an h sound in traditional
classroom pronunciation.',
      },
      {
        prompt: 'Which is NOT one of the three Greek accent marks?',
        options: ['Acute', 'Grave', 'Circumflex', 'Tilde'],
        answer: 3,
        explanation:
          'The three traditional Greek accents are acute, grave, and
circumflex.',
      },
    ],
  },
  {
    id: 6,
    title: 'Pronunciation and Syllables',
    subtitle: 'Learning to read Greek aloud',
    objective:
      'Practise reading Greek letter combinations, recognising syllables,
and using a consistent pronunciation system.',
    sections: [
      {
        heading: '1. Pronunciation',
        body:
          'Pronunciation is the way a written word is spoken. Greek
pronunciation changed over time, so academic courses may use different
systems.',
      },
      {
        heading: '2. Syllables',
        body:
          'A syllable is a unit of pronunciation organised around a vowel
sound. Learning to identify syllables helps you read unfamiliar words.',
      },
      {
        heading: '3. Practice',
        body:
          'Read slowly, identify the vowels, notice consonants around them,
and then pronounce the word according to the system taught in your course.',
      },
    ],
    examples: [
      'λόγος — logos',
      'θεός — theos',
      'γραφή — graphē',
      'ἄνθρωπος — anthrōpos',
    ],
    note:
      'The transliterations above are learning aids, not a substitute for
learning the Greek letters. Follow one consistent pronunciation system
during this foundation course.',
    questions: [
      {
        prompt: 'What is a syllable?',
        options: [
          'A unit of pronunciation',
          'A punctuation mark',
          'A type of consonant',
          'A Greek accent',
        ],
        answer: 0,
        explanation:
          'A syllable is a unit of pronunciation organised around a vowel
sound.',
      },
      {
        prompt: 'Why should learners use a consistent pronunciation system?'
,
        options: [
          'To avoid learning the alphabet',
          'To practise reading consistently',
          'To remove all accents',
          'To change Greek spelling',
        ],
        answer: 1,
        explanation:
          'A consistent system helps learners practise and compare
pronunciation accurately.',
      },
    ],
  },
  {
    id: 7,
    title: 'Reading Simple Greek Words',
    subtitle: 'Combining letters into words',
    objective:
      'Apply alphabet recognition, vowel knowledge, consonant knowledge,
and breathing marks to read simple Greek words.',
    sections: [
      {
        heading: '1. From letters to words',
        body:
          'Reading Greek words requires combining the skills learned in the
previous lessons. Identify each letter before attempting to pronounce the
whole word.',
      },
      {
        heading: '2. Observe word structure',
        body:
          'Notice the vowels, consonants, accents, and breathing marks.
These features help you understand how a word is written and read.',
      },
      {
        heading: '3. Read and repeat',
        body:
          'Read each example slowly. First identify the letters, then read
the word using the pronunciation convention taught in class.',
      },
    ],
    examples: [
      'θεός — God',
      'λόγος — word',
      'βίβλος — book',
      'φῶς — light',
      'ζωή — life',
    ],
    note:
      'These are introductory vocabulary examples. Their full grammatical
use and meaning in New Testament passages will be studied in later levels.',
    questions: [
      {
        prompt: 'What does θεός mean?',
        options: ['Book', 'God', 'Light', 'Life'],
        answer: 1,
        explanation: 'θεός means God.',
      },
      {
        prompt: 'What does φῶς mean?',
        options: ['Word', 'Life', 'Light', 'Book'],
        answer: 2,
        explanation: 'φῶς means light.',
      },
    ],
  },
  {
    id: 8,
    title: 'Basic Koine Greek Vocabulary',
    subtitle: 'Building your first vocabulary',
    objective:
      'Recognise selected introductory Koine Greek words and connect their
written forms with basic meanings.',
    sections: [
      {
        heading: '1. Why vocabulary matters',
        body:
          'Vocabulary is essential for reading the New Testament. Learning
common words helps you recognise meaning when you begin studying sentences
and passages.',
      },
      {
        heading: '2. Learn words in context',
        body:
          'A Greek word can have more than one meaning depending on its
grammatical form and context. The English meanings here are introductory
glosses.',
      },
      {
        heading: '3. Revision',
        body:
          'Read the Greek word, say it aloud, recall its basic meaning, and
then use it in a simple revision exercise.',
      },
    ],
    examples: [
      'θεός — God',
      'λόγος — word',
      'ἄνθρωπος — human being / person',
      'ἀγάπη — love',
      'ζωή — life',
      'φῶς — light',
      'γραφή — writing / Scripture',
      'κύριος — lord / master',
    ],
    note:
      'A vocabulary gloss is a starting point, not a complete dictionary
definition. Meaning must be checked in context as your studies advance.',
    questions: [
      {
        prompt: 'Which Greek word is commonly glossed as “love”?',
        options: ['ἀγάπη', 'φῶς', 'βίβλος', 'θεός'],
        answer: 0,
        explanation: 'ἀγάπη is commonly glossed as love.',
      },
      {
        prompt: 'Which word is commonly glossed as “life”?',
        options: ['λόγος', 'ζωή', 'γραφή', 'κύριος'],
        answer: 1,
        explanation: 'ζωή is commonly glossed as life.',
      },
    ],
  },
  {
    id: 9,
    title: 'B01 Foundation Assessment',
    subtitle: 'Review and test your foundation',
    objective:
      'Demonstrate understanding of the Greek alphabet, vowels, consonants,
diphthongs, marks, pronunciation, reading, and basic vocabulary.',
    sections: [
      {
        heading: '1. Before the assessment',
        body:
          'Review all eight previous lessons. Make sure you can recognise
the 24 letters, identify the seven vowels, and distinguish vowels from
consonants.',
      },
      {
        heading: '2. What is assessed?',
        body:
          'The assessment checks letter recognition, vowel identification,
consonant identification, diphthong recognition, breathing marks, accents,
introductory reading, and basic vocabulary.',
      },
      {
        heading: '3. Your next step',
        body:
          'After completing the assessment, revise any topic you found
difficult before proceeding to the next learning level.',
      },
    ],
    examples: [
      'Alphabet: 24 letters',
      'Vowels: α, ε, η, ι, ο, υ, ω',
      'Consonants: 17 letters',
      'Common diphthongs: αι, ει, οι, αυ, ευ, ου, υι',
      'Breathing marks: smooth and rough',
      'Accents: acute, grave, circumflex',
    ],
    note:
      'This is a foundation-level review. A formal course examination can
be added later with a larger question bank, pass mark, and recorded
academic result.',
    questions: [
      {
        prompt: 'Which statement about the Greek alphabet is correct?',
        options: [
          'It has 24 letters, including 7 vowel letters',
          'It has 26 letters, including 5 vowel letters',
          'It has 20 letters, including 10 vowel letters',
          'It has 30 letters, including 7 vowel letters',
        ],
        answer: 0,
        explanation:
          'The Greek alphabet has 24 letters, of which 7 are vowel letters.'
,
      },
      {
        prompt: 'Which word means “light”?',
        options: ['θεός', 'φῶς', 'ζωή', 'ἀγάπη'],
        answer: 1,
        explanation: 'φῶς means light.',
      },
      {
        prompt: 'Which set contains the three traditional Greek accents?',
        options: [
          'Acute, grave, circumflex',
          'Smooth, rough, acute',
          'Dot, comma, circumflex',
          'Acute, tilde, apostrophe',
        ],
        answer: 0,
        explanation:
          'The three traditional accents are acute, grave, and circumflex.',
      },
    ],
  },
];

export default function LanguagePathwayScreen({ onBack }) {
  const { colors } = useTheme();

  const [selectedLesson, setSelectedLesson] = useState(null);
  const [answers, setAnswers] = useState({});
  const [completedLessons, setCompletedLessons] = useState([]);
  const [progressLoaded, setProgressLoaded] = useState(false);

useEffect(() => {
  async function loadProgress() {
    try {
      const savedProgress = await AsyncStorage.getItem(
        PROGRESS_STORAGE_KEY
      );

      if (savedProgress) {
        const parsed = JSON.parse(savedProgress);

        setAnswers(parsed.answers || {});
        setCompletedLessons(parsed.completedLessons || []);
      }
    } catch (error) {
      console.log('Progress loading error:', error);
    } finally {
      setProgressLoaded(true);
    }
  }

  loadProgress();
}, []);

useEffect(() => {
  if (!progressLoaded) return;

  async function saveProgress() {
    try {
      await AsyncStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify({
          answers,
          completedLessons,
        })
      );
    } catch (error) {
      console.log('Progress saving error:', error);
    }
  }

  saveProgress();
}, [answers, completedLessons, progressLoaded]);

  const completedCount = completedLessons.length;
  const progress = Math.round(
    (completedCount / LESSONS.length) * 100
  );

  const currentLesson = selectedLesson
    ? LESSONS.find((lesson) => lesson.id === selectedLesson)
    : null;

  const getQuestionKey = (lessonId, questionIndex) =>
    `${lessonId}-${questionIndex}`;

  const submitAnswer = (lessonId, questionIndex, optionIndex) => {
    const key = getQuestionKey(lessonId, questionIndex);

    setAnswers((previous) => ({
      ...previous,
      [key]: optionIndex,
    }));
  };

  const lessonIsPassed = (lesson) => {
    return lesson.questions.every((question, index) => {
      const key = getQuestionKey(lesson.id, index);
      return answers[key] === question.answer;
    });
  };

  const finishLesson = (lesson) => {
    if (!lessonIsPassed(lesson)) return;

    setCompletedLessons((previous) =>
      previous.includes(lesson.id)
        ? previous
        : [...previous, lesson.id]
    );
  };

const isLessonUnlocked = (lessonId) => {
  if (lessonId === 1) return true;

  return completedLessons.includes(lessonId - 1);
};

const openLesson = (lessonId) => {
  if (!isLessonUnlocked(lessonId)) return;

  setSelectedLesson(lessonId);
};

 const goToNextLesson = () => {
  if (!currentLesson) return;

  // The current lesson must be completed first.
  if (!completedLessons.includes(currentLesson.id)) return;

  const nextLesson = LESSONS.find(
    (lesson) => lesson.id === currentLesson.id + 1
  );

  if (nextLesson && isLessonUnlocked(nextLesson.id)) {
    setSelectedLesson(nextLesson.id);
  } else {
    setSelectedLesson(null);
  }
};

  const goToPreviousLesson = () => {
    if (!currentLesson) return;

    const previousLesson = LESSONS.find(
      (lesson) => lesson.id === currentLesson.id - 1
    );

    if (previousLesson) {
      setSelectedLesson(previousLesson.id);
    } else {
      setSelectedLesson(null);
    }
  };

  const isDark = colors.background === '#211F1E';

  const palette = {
    background: colors.background || '#F5F0E7',
    surface: colors.surface || '#FFFCF6',
    burgundy: colors.burgundy || '#541C2B',
    gold: colors.gold || '#B18A4A',
    text: colors.text || (isDark ? '#F5F0E7' : '#292524'),
    muted: colors.muted || '#77716D',
    border: colors.border || '#DED5C8',
    correct: '#287A4B',
    incorrect: '#B43D3D',
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => {
          if (selectedLesson) {
            setSelectedLesson(null);
          } else if (onBack) {
            onBack();
          }
        }}
        style={[
          styles.backButton,
          { borderColor: palette.border },
        ]}>
        <Text style={{ color: palette.burgundy, fontWeight: '600' }}>
          ← {selectedLesson ? 'All lessons' : 'Back'}
        </Text>
      </TouchableOpacity>

      <Text
        style={[
          styles.brand,
          { color: palette.gold },
        ]}>
        ABANTU FIDES
      </Text>

      <Text
        style={[
          styles.heading,
          { color: palette.burgundy },
        ]}>
        Koine Greek
      </Text>

      <Text
        style={[
          styles.subtitle,
          { color: palette.muted },
        ]}>
        B01 — Foundation Level
      </Text>
    </View>
  );

  const renderProgress = () => (
    <View
      style={[
        styles.progressCard,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}>
      <View style={styles.progressTop}>
        <Text style={[styles.cardTitle, { color: palette.text }]}>
          Your learning progress
        </Text>

        <Text style={[styles.progressPercent, { color: palette.gold }]}>
          {progress}%
        </Text>
      </View>

      <View
        style={[
          styles.progressTrack,
          { backgroundColor: palette.border },
        ]}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: palette.gold,
              width: `${progress}%`,
            },
          ]}
        />
      </View>

      <Text style={[styles.smallText, { color: palette.muted }]}>
        {completedCount} of {LESSONS.length} lessons completed
      </Text>
    </View>
  );

  const renderLessonList = () => (
    <>
      <View style={styles.sectionHeading}>
        <Text style={[styles.sectionTitle, { color: palette.burgundy }]}>
          B01 Learning Pathway
        </Text>

        <Text style={[styles.smallText, { color: palette.muted }]}>
          Complete the lessons in sequence.
        </Text>
      </View>

      {LESSONS.map((lesson) => {
        const isCompleted = completedLessons.includes(lesson.id);

        return (
          <TouchableOpacity
            key={lesson.id}
            onPress={() => openLesson(lesson.id)}
            style={[
              styles.lessonCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}>
            <View
              style={[
                styles.lessonNumber,
                {
                  backgroundColor: isCompleted
                    ? palette.correct
                    : palette.burgundy,
                },
              ]}>
              <Text style={styles.lessonNumberText}>
                {lesson.id}
              </Text>
            </View>

            <View style={styles.lessonDetails}>
              <Text
                style={[
                  styles.lessonTitle,
                  { color: palette.text },
                ]}>
                {lesson.title}
              </Text>

              <Text
                style={[
                  styles.lessonSubtitle,
                  { color: palette.muted },
                ]}>
                {lesson.subtitle}
              </Text>

              <Text
                style={[
                  styles.lessonStatus,
                  {
                    color: isCompleted
                      ? palette.correct
                      : palette.gold,
                  },
                ]}>
                {isCompleted ? 'Completed' : 'Open lesson →'}
              </Text>
            </View>

            <Text style={{ color: palette.gold, fontSize: 20 }}>
              {isCompleted ? '✓' : '›'}
            </Text>
          </TouchableOpacity>
        );
      })}
    </>
  );

  const renderLessonContent = () => {
    if (!currentLesson) return null;

    const allQuestionsCorrect = lessonIsPassed(currentLesson);
    const isCompleted = completedLessons.includes(currentLesson.id);

    return (
      <>
        <View
          style={[
            styles.lessonIntro,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}>
          <Text style={[styles.lessonLabel, { color: palette.gold }]}>
            LESSON {currentLesson.id} OF {LESSONS.length}
          </Text>

          <Text style={[styles.lessonHeading, { color: palette.burgundy }]}>
            {currentLesson.title}
          </Text>

          <Text style={[styles.lessonSubtitle, { color: palette.muted }]}>
            {currentLesson.subtitle}
          </Text>

          <Text style={[styles.bodyText, { color: palette.text }]}>
            {currentLesson.objective}
          </Text>
        </View>

        {currentLesson.sections.map((section, index) => (
          <View
            key={`${currentLesson.id}-section-${index}`}
            style={[
              styles.contentCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}>
            <Text style={[styles.contentHeading, { color: palette.burgundy
}]}>
              {section.heading}
            </Text>

            <Text style={[styles.bodyText, { color: palette.text }]}>
              {section.body}
            </Text>
          </View>
        ))}

        <View
          style={[
            styles.contentCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}>
          <Text style={[styles.contentHeading, { color: palette.burgundy
}]}>
            Greek examples
          </Text>

          {currentLesson.examples.map((example, index) => (
            <View
              key={`${currentLesson.id}-example-${index}`}
              style={[
                styles.exampleRow,
                { borderBottomColor: palette.border },
              ]}>
              <Text style={[styles.exampleText, { color: palette.text }]}>
                {example}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.noteCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.gold,
            },
          ]}>
          <Text style={[styles.contentHeading, { color: palette.burgundy
}]}>
            Important note
          </Text>

          <Text style={[styles.bodyText, { color: palette.text }]}>
            {currentLesson.note}
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: palette.burgundy }]}>
          Knowledge check
        </Text>

        <Text style={[styles.smallText, { color: palette.muted }]}>
          Answer every question correctly to complete this lesson.
        </Text>

        {currentLesson.questions.map((question, questionIndex) => {
          const key = getQuestionKey(
            currentLesson.id,
            questionIndex
          );

          const selectedAnswer = answers[key];
          const hasAnswered = selectedAnswer !== undefined;
          const isCorrect = selectedAnswer === question.answer;

          return (
            <View
              key={key}
              style={[
                styles.questionCard,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                },
              ]}>
              <Text style={[styles.questionNumber, { color: palette.gold
}]}>
                QUESTION {questionIndex + 1}
              </Text>

              <Text style={[styles.questionText, { color: palette.text }]}>
                {question.prompt}
              </Text>

              {question.options.map((option, optionIndex) => {
                const isSelected = selectedAnswer === optionIndex;
                const isRightOption = optionIndex === question.answer;

                let optionBorder = palette.border;

                if (hasAnswered && isRightOption) {
                  optionBorder = palette.correct;
                } else if (isSelected && !isCorrect) {
                  optionBorder = palette.incorrect;
                }

                return (
                  <TouchableOpacity
                    key={`${key}-option-${optionIndex}`}
                    onPress={() =>
                      submitAnswer(
                        currentLesson.id,
                        questionIndex,
                        optionIndex
                      )
                    }
                    style={[
                      styles.option,
                      {
                        borderColor: optionBorder,
                        backgroundColor:
                          isSelected
                            ? `${palette.gold}18`
                            : palette.background,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.optionText,
                        { color: palette.text },
                      ]}>
                      {String.fromCharCode(65 + optionIndex)}. {option}
                    </Text>

                    {hasAnswered && isRightOption && (
                      <Text style={{ color: palette.correct }}>✓</Text>
                    )}
                  </TouchableOpacity>
                );
              })}

              {hasAnswered && (
                <Text
                  style={[
                    styles.feedback,
                    {
                      color: isCorrect
                        ? palette.correct
                        : palette.incorrect,
                    },
                  ]}>
                  {isCorrect ? 'Correct! ' : 'Not quite. '}
                  {question.explanation}
                </Text>
              )}
            </View>
          );
        })}

        <TouchableOpacity
          disabled={!allQuestionsCorrect}
          onPress={() => finishLesson(currentLesson)}
          style={[
            styles.primaryButton,
            {
              backgroundColor: allQuestionsCorrect
                ? palette.burgundy
                : palette.muted,
            },
          ]}>
          <Text style={styles.primaryButtonText}>
            {isCompleted ? 'Lesson completed ✓' : 'Complete lesson'}
          </Text>
        </TouchableOpacity>

        {!allQuestionsCorrect && (
          <Text style={[styles.smallText, { color: palette.muted }]}>
            Answer all questions correctly to unlock lesson completion.
          </Text>
        )}

        {isCompleted && (
          <Text style={[styles.successText, { color: palette.correct }]}>
            Excellent work. This lesson is marked as completed.
          </Text>
        )}

        <View style={styles.navigationRow}>
          <TouchableOpacity
            onPress={goToPreviousLesson}
            disabled={currentLesson.id === 1}
            style={[
              styles.secondaryButton,
              {
                borderColor: palette.border,
                opacity: currentLesson.id === 1 ? 0.4 : 1,
              },
            ]}>
            <Text style={{ color: palette.burgundy }}>
              ← Previous
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={goToNextLesson}
            style={[
              styles.secondaryButton,
              { borderColor: palette.border },
            ]}>
            <Text style={{ color: palette.burgundy }}>
              {currentLesson.id === LESSONS.length
                ? 'Back to lessons'
                : 'Next →'}
            </Text>
          </TouchableOpacity>
        </View>
      </>
    );
  };

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: palette.background },
      ]}
      contentContainerStyle={styles.contentContainer}>
      {renderHeader()}

      {selectedLesson ? (
        renderLessonContent()
      ) : (
        <>
          {renderProgress()}
          {renderLessonList()}
        </>
      )}

      <Text style={[styles.footer, { color: palette.muted }]}>
        ABANTU FIDES · Faith. Knowledge. Wisdom.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  contentContainer: {
    padding: 18,
    paddingBottom: 40,
  },

  header: {
    marginBottom: 20,
  },

  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderRadius: 9,
    marginBottom: 18,
  },

  brand: {
    fontFamily: FONTS.heading,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 5,
  },

  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    marginTop: 5,
  },

  progressCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 25,
  },

  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  cardTitle: {
    fontFamily: FONTS.heading,
    fontSize: 16,
    fontWeight: 'bold',
  },

  progressPercent: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  progressTrack: {
    height: 8,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 13,
    marginBottom: 9,
  },

  progressFill: {
    height: '100%',
    borderRadius: 10,
  },

  smallText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  sectionHeading: {
    marginBottom: 12,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 5,
  },

  lessonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 13,
    padding: 14,
    marginBottom: 10,
  },

  lessonNumber: {
    width: 39,
    height: 39,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  lessonNumberText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  lessonDetails: {
    flex: 1,
  },

  lessonTitle: {
    fontFamily: FONTS.heading,
    fontSize: 15,
    fontWeight: 'bold',
  },

  lessonSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 12,
    marginTop: 4,
  },

  lessonStatus: {
    fontFamily: FONTS.body,
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 7,
  },

  lessonIntro: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 17,
    marginBottom: 13,
  },

  lessonLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  lessonHeading: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 7,
  },

  contentCard: {
    borderWidth: 1,
    borderRadius: 13,
    padding: 16,
    marginBottom: 12,
  },

  contentHeading: {
    fontFamily: FONTS.heading,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 9,
  },

  bodyText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 23,
  },

  exampleRow: {
    paddingVertical: 9,
    borderBottomWidth: 1,
  },

  exampleText: {
    fontFamily: FONTS.body,
    fontSize: 15,
    lineHeight: 22,
  },

  noteCard: {
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },

  questionCard: {
    borderWidth: 1,
    borderRadius: 13,
    padding: 15,
    marginTop: 12,
  },

  questionNumber: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },

  questionText: {
    fontFamily: FONTS.heading,
    fontSize: 15,
    fontWeight: 'bold',
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 12,
  },

  option: {
    borderWidth: 1,
    borderRadius: 9,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  optionText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    flex: 1,
    lineHeight: 19,
  },

  feedback: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },

  primaryButton: {
    padding: 15,
    borderRadius: 11,
    alignItems: 'center',
    marginTop: 18,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  successText: {
    fontFamily: FONTS.body,
    fontWeight: 'bold',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
  },

  navigationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },

  secondaryButton: {
    borderWidth: 1,
    borderRadius: 9,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },

  footer: {
    fontFamily: FONTS.body,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 30,
  },
});