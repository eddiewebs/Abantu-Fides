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

const PROGRESS_STORAGE_KEY = 'ABANTU_FIDES_BIBLICAL_ARAMAIC_B03_PROGRESS';

const LESSONS = [
  {
    id: 1,
    title: 'The Aramaic Verbal Stem System',
    objective: 'Understand how verbal stems modify the meaning of a root and identify the Peal as the basic reference stem.',
    explanation: 'Biblical Aramaic verbs are commonly described through stem patterns. Peal is the basic stem; other stems modify the lexical or grammatical contribution of the root. The traditional labels differ slightly among grammars, and not every root occurs in every stem. Do not assume that a stem label alone supplies a complete translation. Identify the root, observe the actual form, consult the lexical entry and interpret the verb in its clause.',
    examples: [
      'Peal — the basic stem, often expressing the simple action or state.',
      'Pael — commonly associated with intensive or factitive nuance, depending on the verb.',
      'Haphel — commonly associated with causative meaning.',
      'Stem names describe patterns; the meaning of an individual verb must be checked in context.'
    ],
    questions: [
      { prompt: 'Which stem is normally treated as the basic Aramaic stem?', options: ['Peal', 'Haphel', 'Ittaphal'], answer: 0, explanation: 'Peal is the basic stem used as a point of comparison.' },
      { prompt: 'What is the safest way to interpret a stem?', options: ['Use the stem label alone', 'Analyse the form, root, lexical meaning and context', 'Translate every stem with one fixed English word'], answer: 1, explanation: 'Stem patterns contribute to meaning, but individual verbs and contexts must be examined.' },
      { prompt: 'Does every Aramaic root occur in every stem?', options: ['Yes, always', 'No, distribution varies by verb', 'Only in poetry'], answer: 1, explanation: 'A root is not necessarily attested in every stem.' }
    ]
  },
  {
    id: 2,
    title: 'Pael: Intensive and Factitive Patterns',
    objective: 'Recognise the function commonly associated with Pael while avoiding mechanical translation.',
    explanation: 'Pael is traditionally described as an intensive or factitive stem in Aramaic. Depending on the lexical item, it may express an intensified action, an action performed with a particular result, or a meaning that has become conventional for that verb. The relationship between Peal and Pael is not perfectly predictable. When reading a Pael form, identify its root and consult a lexicon or grammar rather than inventing an intensive English gloss.',
    examples: [
      'Pael — a stem pattern distinct from Peal.',
      'Intensive — a traditional description of one possible semantic contribution.',
      'Factitive — a description for causing or bringing about a state in some verbs.',
      'A dictionary entry should confirm the attested meaning of the individual verb.'
    ],
    questions: [
      { prompt: 'Which descriptions are commonly associated with Pael?', options: ['Intensive or factitive', 'Only plural', 'A noun state'], answer: 0, explanation: 'Pael is often described in intensive or factitive terms, though lexical meanings vary.' },
      { prompt: 'Can Pael always be translated by adding “strongly” to the English verb?', options: ['Yes', 'No; the lexical meaning and context must be checked', 'Only in Daniel'], answer: 1, explanation: 'A stem does not create one automatic English translation.' },
      { prompt: 'What should be identified before interpreting a Pael verb?', options: ['Its root and actual form', 'Only the verse number', 'The English word order'], answer: 0, explanation: 'Root and morphology provide the basis for grammatical interpretation.' }
    ]
  },
  {
    id: 3,
    title: 'Haphel: Causative Meaning',
    objective: 'Explain the common causative contribution of Haphel and distinguish grammatical form from contextual translation.',
    explanation: 'Haphel is commonly treated as a causative stem: an agent causes someone or something to perform an action or enter a state. The exact English rendering depends on the verb and its argument structure. Compare the stem with the lexical root and ask who performs the action, who causes it and what participant is affected. A causative gloss is a useful starting point, not a substitute for examining the attested passage.',
    examples: [
      'Causative — causing another participant to perform an action or enter a state.',
      'Agent — the participant who initiates or causes the event.',
      'Causee — the participant caused to act or undergo a state.',
      'Analyse the verb together with its subject, objects and surrounding clause.'
    ],
    questions: [
      { prompt: 'What meaning is commonly associated with Haphel?', options: ['Causative', 'Construct state', 'Definite article'], answer: 0, explanation: 'Haphel is commonly described as a causative stem.' },
      { prompt: 'In a causative event, what is the causee?', options: ['The participant caused to act or undergo a state', 'The vowel sign', 'The dictionary heading'], answer: 0, explanation: 'The causee is the participant whose action or state is brought about.' },
      { prompt: 'Why must the whole clause be examined?', options: ['To identify participants and the verb’s contextual sense', 'Because roots have no meaning', 'Because Aramaic is read left to right'], answer: 0, explanation: 'The clause reveals how the verb relates to its participants.' }
    ]
  },
  {
    id: 4,
    title: 'Passive and Reflexive Stem Patterns',
    objective: 'Recognise traditional passive and reflexive stem descriptions and use them carefully in translation.',
    explanation: 'Aramaic grammars describe additional stem patterns, including forms traditionally associated with passive or reflexive meanings. Labels such as Ithpeel and Ittaphal are used in descriptions of Biblical Aramaic, although terminology and analysis can differ among reference works. A passive construction foregrounds the affected participant rather than the agent; a reflexive construction relates the action back to its subject. Do not assign either meaning from a label without checking the particular verb and context.',
    examples: [
      'Passive voice — the subject is presented as affected by the action.',
      'Reflexive meaning — the subject is involved in an action directed back toward itself.',
      'Ithpeel / Ittaphal — traditional labels encountered in Aramaic stem descriptions.',
      'Check the precise paradigm and terminology in the grammar being used.'
    ],
    questions: [
      { prompt: 'What is a typical feature of passive voice?', options: ['The subject is affected by the action', 'The subject must always be the agent', 'The verb becomes a noun'], answer: 0, explanation: 'Passive clauses present the subject as undergoing or being affected by an action.' },
      { prompt: 'What does reflexive meaning commonly indicate?', options: ['An action related back to the subject', 'A plural noun', 'A conjunction'], answer: 0, explanation: 'Reflexive meaning relates the action to the subject itself.' },
      { prompt: 'Why should stem terminology be checked in a grammar?', options: ['Reference works may differ in labels and analysis', 'There is no Aramaic grammar', 'Stem labels are always English words'], answer: 0, explanation: 'Consulting a specialist grammar avoids confusing similar traditional labels.' }
    ]
  },
  {
    id: 5,
    title: 'Infinitives and Verbal Nouns',
    objective: 'Distinguish finite verbs from infinitival forms and understand common infinitive functions.',
    explanation: 'An infinitive is a non-finite verbal form. It does not independently mark person in the way a finite verb does, but it can express an action or event and participate in larger constructions. Depending on the construction, an infinitive may express purpose, complement a verb or function in a noun-like way. Identify its form and syntactic role before choosing an English translation such as “to do”, “doing” or “in order to do”.',
    examples: [
      'Finite verb — a verbal form marked for person and number, among other features.',
      'Infinitive — a non-finite form naming or expressing an action.',
      'Purpose — an infinitive may explain why an action is performed.',
      'Complement — an infinitive may complete the meaning of another verb.'
    ],
    questions: [
      { prompt: 'What distinguishes an infinitive from a finite verb?', options: ['It is non-finite and does not mark person in the same way', 'It is always a plural noun', 'It must be the first word'], answer: 0, explanation: 'An infinitive is non-finite, unlike a person-marked finite verb.' },
      { prompt: 'Which function may an infinitive express?', options: ['Purpose', 'Only grammatical gender', 'Only punctuation'], answer: 0, explanation: 'Infinitival constructions can express purpose among other functions.' },
      { prompt: 'How should an infinitive be translated?', options: ['According to its construction and clause context', 'Always as “yesterday”', 'By ignoring the governing verb'], answer: 0, explanation: 'The syntactic relationship determines the most suitable English rendering.' }
    ]
  },
  {
    id: 6,
    title: 'Participles: Verbal and Nominal Uses',
    objective: 'Identify participles and distinguish their verbal, adjectival and substantival functions.',
    explanation: 'Participles combine verbal and nominal properties. They may describe an action or state, modify a noun like an adjective, or function as a noun referring to a participant. Their interpretation depends on morphology, agreement, syntax and discourse. A participle should not automatically be translated as an English “-ing” form. Determine whether it is functioning as a predicate, modifier or substantive in the passage.',
    examples: [
      'Verbal use — the participle contributes to a verbal predicate or description.',
      'Adjectival use — the participle modifies a noun.',
      'Substantival use — the participle functions as a noun, such as “the one who …”.',
      'Interpret participles by their grammatical role, not by an English suffix.'
    ],
    questions: [
      { prompt: 'Which functions can a participle have?', options: ['Verbal, adjectival and substantival', 'Only conjunctional', 'Only punctuation'], answer: 0, explanation: 'Participles can function in several ways depending on their syntax.' },
      { prompt: 'Is every participle best translated with an English “-ing” form?', options: ['Yes', 'No; its syntactic function determines translation', 'Only in prose'], answer: 1, explanation: 'English participial forms do not map mechanically onto Aramaic participles.' },
      { prompt: 'What should be examined to identify a participle’s function?', options: ['Morphology, agreement and clause context', 'Only the number of letters', 'Only the chapter title'], answer: 0, explanation: 'Its form and syntactic environment reveal its function.' }
    ]
  },
  {
    id: 7,
    title: 'Relative Clauses and the Particle דִּי',
    objective: 'Analyse דִּי in context and recognise its role in relative and other clause relationships.',
    explanation: 'The particle דִּי is highly frequent in Biblical Aramaic and has several uses. It can introduce relative clauses and can mark relationships often expressed in English by “who”, “which”, “that” or “of”. In some constructions it participates in a genitival relationship; in others it links a clause to an antecedent. Do not give דִּי one fixed gloss. Identify what it connects and how the clause functions in the sentence.',
    examples: [
      'דִּי — dî — who / which / that / of, according to construction.',
      'Antecedent — the word or expression to which a relative clause relates.',
      'Relative clause — a subordinate clause that modifies or identifies an expression.',
      'Translate the relationship expressed by דִּי, not merely the particle in isolation.'
    ],
    questions: [
      { prompt: 'Which particle is a major marker in Biblical Aramaic relative constructions?', options: ['דִּי', 'אֵת', 'καί'], answer: 0, explanation: 'דִּי is a frequent Aramaic particle used in several linking functions.' },
      { prompt: 'Why can דִּי not be translated with one fixed English word?', options: ['Its function varies by construction', 'It has no grammatical function', 'It is always a verb'], answer: 0, explanation: 'Its meaning depends on the relationship it marks in context.' },
      { prompt: 'What is an antecedent?', options: ['The expression to which a relative clause relates', 'A verb ending', 'A vowel point'], answer: 0, explanation: 'A relative clause commonly modifies or identifies its antecedent.' }
    ]
  },
  {
    id: 8,
    title: 'Negation, Conjunctions and Clause Relations',
    objective: 'Recognise common negation and coordination patterns and explain how clauses are connected.',
    explanation: 'Biblical Aramaic uses particles and conjunctions to connect clauses and express negation. לָא is a common negative particle, while וְ commonly coordinates words or clauses. The particle דִּי may introduce dependent relationships, and other particles contribute questions, emphasis or contrast. A careful reader marks each clause, identifies its connector and asks whether the relationship is additive, explanatory, conditional, causal or contrasting.',
    examples: [
      'לָא — lā — not / no (common negative particle).',
      'וְ — wə — and; its precise discourse force depends on context.',
      'Clause coordination — linking clauses of comparable syntactic status.',
      'Subordination — one clause functions within or depends on another.'
    ],
    questions: [
      { prompt: 'Which particle commonly expresses negation in Biblical Aramaic?', options: ['לָא', 'וְ', 'דִּי'], answer: 0, explanation: 'לָא is a common negative particle.' },
      { prompt: 'What is a common function of וְ?', options: ['Coordination such as “and”', 'Marking a noun as feminine', 'Indicating a verb root'], answer: 0, explanation: 'וְ commonly connects words and clauses.' },
      { prompt: 'What should a reader identify when analysing connected clauses?', options: ['The connector and the logical relationship', 'Only the number of vowels', 'Only the English punctuation'], answer: 0, explanation: 'Connectors help reveal the structure and flow of the discourse.' }
    ]
  },
  {
    id: 9,
    title: 'Word Order and Discourse Structure',
    objective: 'Read Aramaic clauses by identifying grammatical roles rather than relying on English word order.',
    explanation: 'Word order in Biblical Aramaic contributes to discourse organisation, but it does not replace morphology and syntax. A clause may place a topic or fronted element before the verbal predicate. Pronouns, agreement, case-like relationships expressed through constructions and the wider context help identify grammatical roles. When translating, first map the clause structure; only then produce natural English word order. Distinguish what the sentence says from what it emphasises.',
    examples: [
      'Topic — the entity or subject matter about which a clause makes a statement.',
      'Focus — information presented as prominent or contrastive.',
      'Predicate — what is asserted about the subject or topic.',
      'Do not identify subject and object from position alone.'
    ],
    questions: [
      { prompt: 'What is the safest method for identifying grammatical roles?', options: ['Use morphology, syntax and context together', 'Assume the first word is always the subject', 'Copy English word order'], answer: 0, explanation: 'Word order alone is not sufficient to analyse an Aramaic clause.' },
      { prompt: 'What is the topic of a clause?', options: ['What the clause is about', 'The final vowel sign', 'The dictionary publisher'], answer: 0, explanation: 'The topic is the entity or matter about which the clause makes an assertion.' },
      { prompt: 'What should happen before producing a natural English translation?', options: ['Map the Aramaic clause structure', 'Delete all particles', 'Reverse every word mechanically'], answer: 0, explanation: 'Structural analysis helps preserve the relationships expressed in the source.' }
    ]
  },
  {
    id: 10,
    title: 'Guided Reading: Daniel 3:16–18 and Ezra 6:14',
    objective: 'Integrate B03 grammar through close reading of selected Biblical Aramaic passages.',
    explanation: 'Daniel 3:16–18 presents the response of Shadrach, Meshach and Abed-Nego to the king. Read the passage as connected discourse: identify the participants, finite verbal forms, negative and conditional expressions, and the contrast between divine deliverance and the speakers’ resolve. Ezra 6:14 summarises the building work and names the God of Israel. Use a critical edition and a reliable translation while working through the Aramaic. For each clause, record the verb, subject, complements, particles and discourse relationship. This lesson is a guided method, not a substitute for a complete textual commentary.',
    examples: [
      'Daniel 3:16–18 — analyse the speakers’ response and the conditional logic of their statement.',
      'לָא — lā — recognise the negative particle where it occurs.',
      'דִּי — dî — examine its linking or relative function in each occurrence.',
      'Ezra 6:14 — observe the clause structure and the named participants in the building report.'
    ],
    questions: [
      { prompt: 'Which passages are used for this guided reading?', options: ['Daniel 3:16–18 and Ezra 6:14', 'Psalm 23 and Luke 1', 'Genesis 1 and John 1'], answer: 0, explanation: 'These two passages provide connected prose for applying intermediate Aramaic analysis.' },
      { prompt: 'What should be recorded for each clause?', options: ['Verb, participants, complements and particles', 'Only an English paraphrase', 'Only the verse number'], answer: 0, explanation: 'A clause analysis records its grammatical structure and discourse links.' },
      { prompt: 'What is the role of a critical edition and reliable translation?', options: ['To support careful textual and contextual analysis', 'To replace learning grammar', 'To remove the need to read the Aramaic'], answer: 0, explanation: 'Textual and translation resources support, but do not replace, direct analysis.' }
    ]
  }
];

const REFERENCES = [
  'Rosenthal, Franz. A Grammar of Biblical Aramaic. 7th expanded ed. Wiesbaden: Harrassowitz, 2006.',
  'Greenspahn, Frederick E. An Introduction to Aramaic. Corrected 2nd ed. Atlanta: Society of Biblical Literature, 2007.',
  'Muraoka, Takamitsu. A Biblical Aramaic Reader: With an Outline Grammar. Leuven: Peeters, 2015.',
  'Cook, Edward. Biblical Aramaic and Related Dialects: An Introduction. Cambridge: Cambridge University Press, 2022.',
  'Biblia Hebraica Stuttgartensia. Edited by Karl Elliger and Wilhelm Rudolph. Stuttgart: Deutsche Bibelgesellschaft, 1997. Daniel 3 and Ezra 6.'
];

export default function BiblicalAramaicB03Screen({ onBack }) {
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
        console.log('Biblical Aramaic B03 progress loading error:', error);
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
        console.log('Biblical Aramaic B03 progress saving error:', error);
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
          ABANTU FIDES · B03
        </Text>
        <Text style={[styles.heading, { color: palette.burgundy }]}>
          Intermediate Biblical Aramaic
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
