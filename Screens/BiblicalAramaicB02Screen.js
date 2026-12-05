import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/colors';

const PROGRESS_STORAGE_KEY = 'ABANTU_FIDES_BIBLICAL_ARAMAIC_B02_PROGRESS';

const LESSONS = [
  {
    id: 1,
    title: 'Review and Reading Fluency',
    objective: 'Consolidate B01 reading skills and approach longer Aramaic expressions accurately.',
    explanation: 'B02 begins by strengthening the reading habits developed in B01. Read from right to left, identify consonants, recognise the Masoretic vowel signs, and then consider word boundaries and syntax. The Aramaic phrase עֲנֵה דָנִיֵּאל וְאָמַר in Daniel 2:20 means “Daniel answered and said.” Notice that a short sequence can contain a verb, a personal name and a coordinated verb. Do not translate by matching isolated words alone; observe how the words function together.',
    examples: [
      'עֲנֵה — ʿănēh — answered',
      'דָנִיֵּאל — dāniyyēl — Daniel',
      'וְאָמַר — wəʾămar — and said',
      'עֲנֵה דָנִיֵּאל וְאָמַר — Daniel answered and said (Daniel 2:20)',
    ],
    questions: [
      { prompt: 'What is the meaning of עֲנֵה דָנִיֵּאל וְאָמַר in Daniel 2:20?', options: ['Daniel answered and said', 'The king built a house', 'The heavens were opened'], answer: 0, explanation: 'The expression introduces Daniel’s response: “Daniel answered and said.”' },
      { prompt: 'What should guide the reading of a phrase?', options: ['Only isolated dictionary glosses', 'Word forms, syntax and context together', 'English word order alone'], answer: 1, explanation: 'Meaning emerges from morphology, syntax and literary context.' },
      { prompt: 'In which direction is the Aramaic phrase read?', options: ['Right to left', 'Left to right', 'Bottom to top'], answer: 0, explanation: 'Biblical Aramaic in the square script is read from right to left.' },
    ],
  },
  {
    id: 2,
    title: 'Noun States in Context',
    objective: 'Distinguish absolute, emphatic and construct states and interpret them within a phrase.',
    explanation: 'Biblical Aramaic nouns are commonly described through three states: absolute, emphatic and construct. The emphatic state often functions as the determined form, while the construct state marks a noun in a close relationship with a following genitive. The absolute state occurs in a range of syntactic environments. State is a morphological and syntactic category; it should not be reduced to a mechanical rule that every emphatic noun must be translated with “the”. Always inspect the phrase and its context.',
    examples: [
      'מַלְכָּא — malkā — king / the king (emphatic form in context)',
      'מַלְכוּ — malkû — kingdom (form to recognise in the corpus)',
      'בֵּית מַלְכָּא — bēṯ malkā — the king’s house / house of the king',
      'דִּי — dî — who, which, that / of (context-dependent particle)',
    ],
    questions: [
      { prompt: 'Which set names the three traditional Aramaic noun states?', options: ['Absolute, emphatic and construct', 'Past, present and future', 'Active, passive and middle'], answer: 0, explanation: 'These are the standard state categories used in describing Aramaic nouns.' },
      { prompt: 'What is a common role of the construct state?', options: ['It links a noun to a following genitive', 'It marks a verb as past', 'It indicates a question'], answer: 0, explanation: 'A construct noun forms a close grammatical relationship with the following genitive.' },
      { prompt: 'How should the emphatic state be translated?', options: ['Always by adding “the” without exception', 'By considering its syntax and context', 'Always as a plural'], answer: 1, explanation: 'The emphatic state often has a determined function, but translation depends on context.' },
    ],
  },
  {
    id: 3,
    title: 'Gender and Number of Nouns',
    objective: 'Recognise singular and plural nouns and identify grammatical gender where the form permits.',
    explanation: 'Biblical Aramaic nouns have grammatical gender and number. Masculine and feminine patterns are not identical in every noun, and plural formation must be learned from actual paradigms rather than guessed from English. The plural ending often provides a clue, but the full form and its state matter. Some nouns have irregular or historically conditioned patterns. Build a vocabulary notebook that records the singular, plural, state and a biblical reference for each new noun.',
    examples: [
      'מַלְכִּין — malkîn — kings (masculine plural form)',
      'מַלְכָּא — malkā — king (singular emphatic form)',
      'שְׁמַיָּא — šĕmayyā — heavens',
      'אַרְעָא — ʾarʿā — earth / land',
    ],
    questions: [
      { prompt: 'Which grammatical features should be recorded when learning an Aramaic noun?', options: ['Gender, number and state', 'Only its English spelling', 'Only its first letter'], answer: 0, explanation: 'These features help identify how the noun behaves in a sentence.' },
      { prompt: 'Can every plural noun be formed by applying one simple English-like rule?', options: ['Yes, without exceptions', 'No, forms and patterns must be learned', 'Only by doubling the first letter'], answer: 1, explanation: 'Aramaic plural patterns vary and should be learned from grammatical paradigms and texts.' },
      { prompt: 'What does מַלְכִּין represent in the example given?', options: ['Kings', 'A queen', 'A verb meaning to write'], answer: 0, explanation: 'מַלְכִּין is a masculine plural form meaning “kings”.' },
    ],
  },
  {
    id: 4,
    title: 'Adjectives and Agreement',
    objective: 'Understand how adjectives relate to nouns and why agreement is important for interpretation.',
    explanation: 'Adjectives in Biblical Aramaic agree with the nouns they modify in relevant grammatical features, including gender, number and state. An adjective may be attributive, describing a noun within a noun phrase, or predicative, making a statement about the subject. Word order and the presence or absence of a copular verb must be considered. Do not identify an adjective from its English position; determine its form and syntactic relationship in the Aramaic clause.',
    examples: [
      'טָב — ṭāḇ — good (adjectival form; analyse its context)',
      'רַב — raḇ — great / many (context-dependent)',
      'מַלְכָּא — malkā — the king',
      'Agreement is tested by comparing the adjective’s form with its noun.',
    ],
    questions: [
      { prompt: 'What is a key feature of adjective agreement?', options: ['The adjective relates grammatically to the noun it modifies', 'The adjective always comes first', 'The adjective never changes form'], answer: 0, explanation: 'Agreement helps identify the relationship between adjective and noun.' },
      { prompt: 'What is an attributive adjective?', options: ['An adjective that describes a noun within a noun phrase', 'A verb expressing an action', 'A conjunction joining clauses'], answer: 0, explanation: 'An attributive adjective modifies a noun directly.' },
      { prompt: 'What should you inspect before translating an adjective?', options: ['Its form and syntactic relationship to the noun', 'Only its position in an English translation', 'Its number of letters'], answer: 0, explanation: 'Morphology and syntax determine how the adjective functions.' },
    ],
  },
  {
    id: 5,
    title: 'Construct Chains and Relationships',
    objective: 'Analyse noun relationships and distinguish a construct chain from an ordinary sequence of words.',
    explanation: 'A construct chain expresses a close relationship between nouns, often rendered in English with “of” or a possessive construction. The first noun is the construct noun; the following noun is the genitive. In Biblical Aramaic, the construct relationship is not marked by inserting an English-style preposition between the nouns. A chain may contain more than two nouns. Read the complete phrase before deciding how to express the relationship naturally in English.',
    examples: [
      'בֵּית מַלְכָּא — bēṯ malkā — house of the king / the king’s house',
      'אֱלָהּ שְׁמַיָּא — ʾĕlāh šĕmayyā — God of heaven (phrase pattern; consult context)',
      'בֵּית — bēṯ — house',
      'מַלְכָּא — malkā — king',
    ],
    questions: [
      { prompt: 'In a construct chain, what is the role of the first noun?', options: ['It is the construct noun', 'It is always the verb', 'It is always the adjective'], answer: 0, explanation: 'The first noun is in construct relationship with the following genitive.' },
      { prompt: 'How is a construct relationship often expressed in English?', options: ['With “of” or a possessive form', 'Only with “because”', 'With a question mark'], answer: 0, explanation: 'English often uses “of” or a possessive to express the relationship.' },
      { prompt: 'What is the safest way to translate a multiword construct phrase?', options: ['Analyse the whole chain and its context', 'Translate each word without considering the phrase', 'Reverse every word mechanically'], answer: 0, explanation: 'The whole chain expresses a grammatical relationship that must be interpreted together.' },
    ],
  },
  {
    id: 6,
    title: 'Pronominal Suffixes on Nouns',
    objective: 'Understand how attached pronoun suffixes express possession and personal reference.',
    explanation: 'Aramaic pronominal suffixes attach to nouns and can express relationships such as “his”, “their” or “my”. The suffix is not a separate word in the written form. Its shape depends on person, number, gender and the form of the host noun. A reliable analysis identifies the noun stem first and then the suffix. Because suffix paradigms contain distinctions and allomorphy, consult a full paradigm in a grammar rather than extrapolating from a single example.',
    examples: [
      'סֵפֶר — sēper — book (illustrative lexical form)',
      'סִפְרֵהּ — siprēh — his book (illustrative morphology; verify paradigm in grammar)',
      'Suffixes may encode first, second or third person.',
      'A suffix attached to a noun commonly expresses possession or association.',
    ],
    questions: [
      { prompt: 'What can a pronominal suffix attached to a noun express?', options: ['Possession or personal reference', 'Only a question', 'A new alphabet letter'], answer: 0, explanation: 'A noun suffix can express relations such as “his” or “their”.' },
      { prompt: 'What is the first step in analysing a noun with a suffix?', options: ['Identify the noun stem and then the suffix', 'Ignore the noun stem', 'Translate the suffix as a complete sentence'], answer: 0, explanation: 'Separating stem and suffix helps reveal the grammatical structure.' },
      { prompt: 'Why should learners consult a complete suffix paradigm?', options: ['Suffix forms vary with grammatical features and host forms', 'All suffixes are identical', 'Suffixes have no grammatical meaning'], answer: 0, explanation: 'Person, number, gender and stem patterns affect the forms.' },
    ],
  },
  {
    id: 7,
    title: 'Prepositions with Pronominal Suffixes',
    objective: 'Analyse a preposition and its attached suffix as one grammatical unit.',
    explanation: 'Prepositions can take pronominal suffixes. The resulting form expresses a relation between the preposition and a participant, such as “in him”, “to them” or “upon me”. The preposition’s meaning remains context-sensitive: בְּ may mean “in”, “by” or “with”; לְ may mean “to” or “for”; and עַל may mean “upon”, “over” or “concerning”. Identify the preposition, identify the suffix and then test the meaning in the clause.',
    examples: [
      'בְּ — bə — in / by / with',
      'לְ — lə — to / for',
      'עַל — ʿal — upon / over / concerning',
      'Preposition + suffix = one inflected prepositional form.',
    ],
    questions: [
      { prompt: 'What is the correct method for analysing an inflected preposition?', options: ['Identify the base preposition and attached suffix', 'Treat it as an unrelated noun', 'Ignore its context'], answer: 0, explanation: 'The preposition and suffix together express the relationship.' },
      { prompt: 'Which range of meanings can בְּ have?', options: ['In, by or with', 'Only “under”', 'Only “because”'], answer: 0, explanation: 'Its exact meaning depends on the construction and context.' },
      { prompt: 'Why is context important when translating a preposition?', options: ['One preposition can express several related meanings', 'Prepositions never have meaning', 'Context changes the alphabet'], answer: 0, explanation: 'The clause determines which sense best fits.' },
    ],
  },
  {
    id: 8,
    title: 'The Peal Suffix Conjugation',
    objective: 'Recognise the basic Peal stem and understand the function of suffix-conjugation forms.',
    explanation: 'The Peal is the basic verbal stem in Biblical Aramaic. Its suffix-conjugation paradigm is traditionally associated with completed events or states, but the form’s interpretation is shaped by clause type and discourse context. Learn the paradigm by person, number and gender, and identify the verbal root before interpreting the ending. The label “perfect” is common in grammars, but it should not be treated as a simple one-to-one equivalent of English past tense.',
    examples: [
      'כְּתַב — kəṯaḇ — he wrote (Peal suffix-conjugation example)',
      'כְּתַבְתְּ — kəṯaḇt — you wrote (form to compare in a paradigm)',
      'Root כתב — K-T-B — write',
      'Analyse root + stem pattern + personal ending + clause context.',
    ],
    questions: [
      { prompt: 'What is the Peal?', options: ['The basic verbal stem in Biblical Aramaic', 'A noun state', 'A vowel sign'], answer: 0, explanation: 'Peal is the basic stem from which other stem patterns are compared.' },
      { prompt: 'What is a useful way to study a suffix-conjugation verb?', options: ['Identify root, stem and personal ending', 'Memorise only its English gloss', 'Ignore its ending'], answer: 0, explanation: 'The ending contributes grammatical information and should be analysed.' },
      { prompt: 'Does a suffix-conjugation form always equal English past tense?', options: ['No; context and discourse affect interpretation', 'Yes, without exception', 'It always means future'], answer: 0, explanation: 'Traditional tense labels are useful, but they do not replace contextual interpretation.' },
    ],
  },
  {
    id: 9,
    title: 'Prefix Conjugation and Participles',
    objective: 'Distinguish major verbal form patterns and recognise the participle as a verbal-nominal form.',
    explanation: 'Biblical Aramaic uses prefix-conjugation forms and participles in addition to suffix-conjugation forms. Prefix-conjugation forms can express different values depending on syntax, modality and discourse; they should not be assigned a fixed English tense without context. Participles can function verbally or nominally and may describe an ongoing action, a state or a participant. Identify the form first, then examine its clause and surrounding discourse.',
    examples: [
      'יִכְתֻּב — yiḵtub — he may/will write (illustrative prefix-conjugation form; context-dependent)',
      'כָּתֵב — kāṯēḇ — writing / one who writes (participial pattern; context-dependent)',
      'The prefix-conjugation is identified partly by its prefixed person markers.',
      'A participle can function as a verbal form or as a noun/adjective.',
    ],
    questions: [
      { prompt: 'Which feature helps identify a prefix-conjugation form?', options: ['A person marker prefixed to the verbal form', 'A noun’s construct state', 'An English article'], answer: 0, explanation: 'Prefix-conjugation forms use prefixed person markers.' },
      { prompt: 'How can a participle function?', options: ['Verbally or nominally', 'Only as punctuation', 'Only as a preposition'], answer: 0, explanation: 'Participles have both verbal and nominal/adjectival uses.' },
      { prompt: 'What should determine the translation of a prefix-conjugation form?', options: ['Morphology, syntax and discourse context', 'Its first letter alone', 'The English tense chosen in advance'], answer: 0, explanation: 'The form’s interpretation depends on its grammatical and discourse environment.' },
    ],
  },
  {
    id: 10,
    title: 'Guided Reading: Daniel 2:20 and Ezra 5:11',
    objective: 'Apply B02 grammar to short authentic Biblical Aramaic expressions.',
    explanation: 'Daniel 2:20 begins with עֲנֵה דָנִיֵּאל וְאָמַר, “Daniel answered and said,” and continues with praise of God’s wisdom and might. Ezra 5:11 includes אֲנַחְנָא הִמּוֹ עַבְדֹוהִי דִּי־אֱלָהּ שְׁמַיָּא וְאַרְעָא, commonly translated “We are servants of the God of heaven and earth.” In this phrase, אֲנַחְנָא means “we”; עַבְדֹוהִי means “his servants”; and דִּי introduces a relationship often rendered “of”. Work through the phrase by identifying each word’s form and role. Consult the Masoretic text and a grammar for a full analysis.',
    examples: [
      'אֲנַחְנָא — ʾănaḥnā — we (Ezra 5:11)',
      'עַבְדֹוהִי — ʿaḇdōhî — his servants (Ezra 5:11)',
      'דִּי — dî — who / which / that / of (context-dependent)',
      'שְׁמַיָּא וְאַרְעָא — šĕmayyā wəʾarʿā — heaven and earth (Ezra 5:11)',
    ],
    questions: [
      { prompt: 'What does אֲנַחְנָא mean in Ezra 5:11?', options: ['We', 'He', 'The king'], answer: 0, explanation: 'אֲנַחְנָא is the first-person plural pronoun “we”.' },
      { prompt: 'What does עַבְדֹוהִי mean in the cited phrase?', options: ['His servants', 'Their houses', 'The heavens'], answer: 0, explanation: 'The form refers to “his servants” in Ezra 5:11.' },
      { prompt: 'What is the best approach to translating the whole phrase?', options: ['Analyse each form and its relationship in context', 'Translate only the first word', 'Ignore suffixes and particles'], answer: 0, explanation: 'The phrase’s meaning depends on pronouns, suffixes, particles and syntax together.' },
    ],
  },
];

const REFERENCES = [
  'Rosenthal, Franz. A Grammar of Biblical Aramaic. 7th expanded ed. Wiesbaden: Harrassowitz, 2006.',
  'Greenspahn, Frederick E. An Introduction to Aramaic. Corrected 2nd ed. Atlanta: Society of Biblical Literature, 2007.',
  'Muraoka, Takamitsu. A Biblical Aramaic Reader: With an Outline Grammar. Leuven: Peeters, 2015.',
  'Cook, Edward. Biblical Aramaic and Related Dialects: An Introduction. Cambridge: Cambridge University Press, 2022.',
  'Biblia Hebraica Stuttgartensia. Edited by Karl Elliger and Wilhelm Rudolph. Stuttgart: Deutsche Bibelgesellschaft, 1997. Daniel 2 and Ezra 5.',
];

export default function BiblicalAramaicB02Screen({ onBack }) {
  const { colors } = useTheme();
  const [answers, setAnswers] = useState({});
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expandedLesson, setExpandedLesson] = useState(1);

  const palette = {
    background: colors.background || '#F5F0E7',
    surface: colors.surface || '#FFFCF6',
    burgundy: colors.burgundy || '#541C2B',
    gold: colors.gold || '#B18A4A',
    text: colors.text || '#292524',
    muted: colors.muted || '#77716D',
    border: colors.border || '#DED5C8',
    correct: '#287A4B',
    incorrect: '#A33B36',
  };

  useEffect(() => {
    let active = true;

    async function loadProgress() {
      try {
        const stored = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
        if (!stored) return;
        const parsed = JSON.parse(stored);
        const savedAnswers =
          parsed && parsed.answers && typeof parsed.answers === 'object'
            ? parsed.answers
            : {};

        const validAnswers = {};
        LESSONS.forEach((lesson) => {
          lesson.questions.forEach((question, questionIndex) => {
            const key = `${lesson.id}-${questionIndex}`;
            const value = savedAnswers[key];
            if (
              Number.isInteger(value) &&
              value >= 0 &&
              value < question.options.length
            ) {
              validAnswers[key] = value;
            }
          });
        });

        if (active) setAnswers(validAnswers);
      } catch (error) {
        console.log('Biblical Aramaic B02 progress loading error:', error);
      } finally {
        if (active) setProgressLoaded(true);
      }
    }

    loadProgress();
    return () => { active = false; };
  }, []);

  const completedLessonIds = useMemo(
    () =>
      LESSONS.filter((lesson) =>
        lesson.questions.every((question, questionIndex) => {
          const key = `${lesson.id}-${questionIndex}`;
          return answers[key] === question.answer;
        })
      ).map((lesson) => lesson.id),
    [answers]
  );

  const totalQuestions = LESSONS.reduce(
    (total, lesson) => total + lesson.questions.length,
    0
  );

  const answeredCorrectly = LESSONS.reduce(
    (total, lesson) =>
      total +
      lesson.questions.filter((question, questionIndex) => {
        const key = `${lesson.id}-${questionIndex}`;
        return answers[key] === question.answer;
      }).length,
    0
  );

  const completionPercent = Math.round(
    (completedLessonIds.length / LESSONS.length) * 100
  );

  useEffect(() => {
    if (!progressLoaded) return;

    async function saveProgress() {
      setSaving(true);
      try {
        await AsyncStorage.setItem(
          PROGRESS_STORAGE_KEY,
          JSON.stringify({
            answers,
            completedLessons: completedLessonIds,
          })
        );
      } catch (error) {
        console.log('Biblical Aramaic B02 progress saving error:', error);
      } finally {
        setSaving(false);
      }
    }

    saveProgress();
  }, [answers, completedLessonIds, progressLoaded]);

  const chooseAnswer = (lessonId, questionIndex, optionIndex) => {
    const key = `${lessonId}-${questionIndex}`;
    setAnswers((current) => ({ ...current, [key]: optionIndex }));
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <Text style={[styles.backText, { color: palette.burgundy }]}>
          ‹  Back to Biblical Aramaic
        </Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={[styles.brand, { color: palette.gold }]}>
          ABANTU FIDES · B02
        </Text>
        <Text style={[styles.heading, { color: palette.burgundy }]}>
          Elementary Biblical Aramaic
        </Text>
        <Text style={[styles.aramaicTitle, { color: palette.text }]}>
          אֲרָמִית מִקְרָאִית
        </Text>
        <Text style={[styles.intro, { color: palette.muted }]}>
          Develop your understanding of noun forms, construct relationships,
          suffixes and foundational verbal patterns through guided biblical
          reading.
        </Text>
      </View>

      <View style={[styles.progressCard, { backgroundColor: palette.burgundy }]}>
        <Text style={styles.progressEyebrow}>COURSE PROGRESS</Text>
        <Text style={styles.progressNumber}>{completionPercent}%</Text>
        <Text style={styles.progressText}>
          {completedLessonIds.length} of {LESSONS.length} lessons mastered · {answeredCorrectly} of {totalQuestions} questions correct
        </Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${completionPercent}%` }]} />
        </View>
        <Text style={styles.savingText}>
          {saving ? 'Saving progress…' : progressLoaded ? 'Progress saved on this device' : 'Loading progress…'}
        </Text>
      </View>

      {LESSONS.map((lesson) => {
        const isExpanded = expandedLesson === lesson.id;
        const isComplete = completedLessonIds.includes(lesson.id);

        return (
          <View
            key={lesson.id}
            style={[
              styles.lessonCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <TouchableOpacity
              onPress={() => setExpandedLesson(isExpanded ? 0 : lesson.id)}
              style={styles.lessonHeader}
            >
              <View
                style={[
                  styles.lessonNumber,
                  { backgroundColor: isComplete ? palette.correct : palette.burgundy },
                ]}
              >
                <Text style={styles.lessonNumberText}>
                  {String(lesson.id).padStart(2, '0')}
                </Text>
              </View>

              <View style={styles.lessonHeadingWrap}>
                <Text style={[styles.lessonTitle, { color: palette.text }]}>
                  {lesson.title}
                </Text>
                <Text
                  style={[
                    styles.lessonStatus,
                    { color: isComplete ? palette.correct : palette.muted },
                  ]}
                >
                  {isComplete ? 'Lesson mastered' : 'Study and complete all questions'}
                </Text>
              </View>

              <Text style={[styles.chevron, { color: palette.gold }]}>
                {isExpanded ? '−' : '+'}
              </Text>
            </TouchableOpacity>

            {isExpanded && (
              <View style={styles.lessonBody}>
                <Text style={[styles.sectionLabel, { color: palette.gold }]}>
                  LEARNING OBJECTIVE
                </Text>
                <Text style={[styles.bodyText, { color: palette.text }]}>
                  {lesson.objective}
                </Text>

                <Text style={[styles.sectionLabel, { color: palette.gold }]}>
                  ACADEMIC EXPLANATION
                </Text>
                <Text style={[styles.bodyText, { color: palette.text }]}>
                  {lesson.explanation}
                </Text>

                <Text style={[styles.sectionLabel, { color: palette.gold }]}>
                  ARAMAIC EXAMPLES
                </Text>
                {lesson.examples.map((example, index) => (
                  <Text
                    key={index}
                    style={[styles.exampleText, { color: palette.text }]}
                  >
                    {example}
                  </Text>
                ))}

                <Text style={[styles.sectionLabel, { color: palette.gold }]}>
                  KNOWLEDGE CHECK
                </Text>
                {lesson.questions.map((question, questionIndex) => {
                  const key = `${lesson.id}-${questionIndex}`;
                  const selected = answers[key];
                  const hasAnswered = Number.isInteger(selected);
                  const isCorrect = hasAnswered && selected === question.answer;

                  return (
                    <View key={key} style={styles.questionBlock}>
                      <Text style={[styles.questionText, { color: palette.text }]}>
                        {questionIndex + 1}. {question.prompt}
                      </Text>

                      {question.options.map((option, optionIndex) => {
                        const chosen = selected === optionIndex;
                        const correctOption = optionIndex === question.answer;

                        return (
                          <TouchableOpacity
                            key={optionIndex}
                            onPress={() => chooseAnswer(lesson.id, questionIndex, optionIndex)}
                            style={[
                              styles.option,
                              {
                                borderColor: chosen
                                  ? correctOption ? palette.correct : palette.incorrect
                                  : palette.border,
                                backgroundColor: chosen
                                  ? correctOption ? '#E6F2E9' : '#F8E8E6'
                                  : palette.surface,
                              },
                            ]}
                          >
                            <Text style={[styles.optionText, { color: palette.text }]}>
                              {String.fromCharCode(65 + optionIndex)}. {option}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}

                      {hasAnswered && (
                        <Text
                          style={[
                            styles.feedback,
                            { color: isCorrect ? palette.correct : palette.incorrect },
                          ]}
                        >
                          {isCorrect ? 'Correct. ' : 'Not quite.'} {question.explanation}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}

      <View
        style={[
          styles.referencesCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.referencesTitle, { color: palette.burgundy }]}>
          Academic References
        </Text>
        <Text style={[styles.referenceNote, { color: palette.muted }]}>
          Use these specialist grammars and the cited biblical passages to
          verify paradigms and deepen your analysis.
        </Text>
        {REFERENCES.map((reference, index) => (
          <Text key={index} style={[styles.referenceText, { color: palette.text }]}>
            {index + 1}. {reference}
          </Text>
        ))}
      </View>

      <Text style={[styles.footer, { color: palette.muted }]}>
        ABANTU FIDES · Faith. Knowledge. Wisdom.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 45 },
  backButton: { paddingVertical: 8, marginBottom: 8 },
  backText: { fontSize: 14, fontWeight: '600' },
  header: { marginBottom: 18 },
  brand: { fontFamily: FONTS.heading, fontSize: 10, fontWeight: 'bold', letterSpacing: 2 },
  heading: { fontFamily: FONTS.heading, fontSize: 25, fontWeight: 'bold', marginTop: 8 },
  aramaicTitle: { fontSize: 19, marginTop: 7, textAlign: 'right' },
  intro: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 20, marginTop: 8 },
  progressCard: { borderRadius: 18, padding: 18, marginBottom: 17 },
  progressEyebrow: { color: '#E3C58E', fontSize: 10, fontWeight: 'bold', letterSpacing: 1.8 },
  progressNumber: { color: '#FFF9EF', fontSize: 32, fontWeight: 'bold', marginTop: 5 },
  progressText: { color: '#F5EBDD', fontSize: 11, lineHeight: 17, marginTop: 4 },
  track: { height: 7, backgroundColor: '#79515C', borderRadius: 8, overflow: 'hidden', marginTop: 14 },
  fill: { height: '100%', backgroundColor: '#D8B66D', borderRadius: 8 },
  savingText: { color: '#E3C58E', fontSize: 10, marginTop: 9 },
  lessonCard: { borderWidth: 1, borderRadius: 14, marginBottom: 11, overflow: 'hidden' },
  lessonHeader: { flexDirection: 'row', alignItems: 'center', padding: 13 },
  lessonNumber: { width: 39, height: 39, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  lessonNumberText: { color: '#FFFFFF', fontSize: 11, fontWeight: 'bold' },
  lessonHeadingWrap: { flex: 1 },
  lessonTitle: { fontFamily: FONTS.heading, fontSize: 13, fontWeight: 'bold', lineHeight: 18 },
  lessonStatus: { fontSize: 10, marginTop: 4 },
  chevron: { fontSize: 22, marginLeft: 8 },
  lessonBody: { paddingHorizontal: 14, paddingBottom: 16 },
  sectionLabel: { fontSize: 10, fontWeight: 'bold', letterSpacing: 1.2, marginTop: 13, marginBottom: 6 },
  bodyText: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 19 },
  exampleText: { fontSize: 12, lineHeight: 19, marginBottom: 4 },
  questionBlock: { marginTop: 13 },
  questionText: { fontSize: 12, fontWeight: '600', lineHeight: 18, marginBottom: 7 },
  option: { borderWidth: 1, borderRadius: 9, padding: 10, marginBottom: 6 },
  optionText: { fontSize: 11, lineHeight: 16 },
  feedback: { fontSize: 11, lineHeight: 17, marginTop: 3 },
  referencesCard: { borderWidth: 1, borderRadius: 14, padding: 15, marginTop: 8 },
  referencesTitle: { fontFamily: FONTS.heading, fontSize: 16, fontWeight: 'bold' },
  referenceNote: { fontSize: 11, lineHeight: 17, marginTop: 6, marginBottom: 8 },
  referenceText: { fontSize: 10, lineHeight: 16, marginBottom: 7 },
  footer: { fontSize: 10, textAlign: 'center', marginTop: 25 },
});
