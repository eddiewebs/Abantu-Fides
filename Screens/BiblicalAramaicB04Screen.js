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

const PROGRESS_STORAGE_KEY = 'ABANTU_FIDES_BIBLICAL_ARAMAIC_B04_PROGRESS';

const LESSONS = [
  {
    id: 1,
    title: 'Advanced Reading Method and Textual Awareness',
    objective: 'Establish a disciplined method for reading Biblical Aramaic while distinguishing the transmitted text from editorial presentation.',
    explanation: 'Advanced reading begins with the consonantal text and its textual witnesses, then considers vocalisation, morphology, syntax and discourse. The Masoretic vocalisation is an important interpretive tradition, but it should not be confused with the consonantal sequence itself. When a reading appears difficult, record the form as transmitted before proposing an explanation. Consult a critical edition and its apparatus where available; do not silently replace a difficult reading with a familiar translation.',
    examples: [
      'Consonantal text — the sequence of consonants represented in the manuscript tradition.',
      'Vocalisation — the pointing system that records a reading tradition.',
      'Textual variant — a difference between witnesses or editions that may affect interpretation.',
      'Method: transcribe, parse, analyse the clause, compare evidence, then translate.'
    ],
    questions: [
      { prompt: 'What should an advanced reader record before proposing an emendation?', options: ['The transmitted form as it stands', 'Only a preferred English translation', 'A guessed root'], answer: 0, explanation: 'Record the actual reading first; any proposed correction must be identified as a proposal.' },
      { prompt: 'What is the distinction between consonantal text and vocalisation?', options: ['They are identical categories', 'The consonantal sequence and the notation of a reading tradition are distinguishable', 'Vocalisation is the English translation'], answer: 1, explanation: 'The consonantal text and the vocalisation represent related but distinguishable layers.' },
      { prompt: 'What is the responsible use of a textual apparatus?', options: ['To compare documented readings and evaluate evidence', 'To ignore difficult readings', 'To replace grammatical analysis'], answer: 0, explanation: 'An apparatus helps readers assess textual evidence rather than avoid it.' }
    ]
  },
  {
    id: 2,
    title: 'Advanced Morphological Parsing',
    objective: 'Integrate root identification, stem, conjugation, person, number, gender and clause function when parsing verbs.',
    explanation: 'A complete verbal parse identifies the lexical root where possible, the stem pattern, the conjugational form, person, number and gender where marked, and the syntactic role in the clause. Not every feature is transparently expressed in every form, and weak roots may show changes that obscure their consonantal pattern. Distinguish a morphological label from a lexical gloss: parsing describes form; a lexicon and context help establish meaning.',
    examples: [
      'Root — the lexical consonantal base associated with a word family.',
      'Stem — a derived verbal pattern such as Peal or Haphel.',
      'Conjugation — the inflectional pattern used to express verbal categories.',
      'A sound parse states what the form shows and marks uncertainty where evidence is insufficient.'
    ],
    questions: [
      { prompt: 'Which set best represents a complete verbal analysis?', options: ['Root, stem, form, inflectional features and syntax', 'Only an English tense label', 'Only the number of consonants'], answer: 0, explanation: 'Advanced parsing combines morphology with the verb’s syntactic role.' },
      { prompt: 'What is the difference between a parse and a lexical gloss?', options: ['A parse describes grammatical form; a gloss gives a contextual lexical sense', 'They are always identical', 'A gloss identifies manuscript paper'], answer: 0, explanation: 'Form and meaning are related but should not be collapsed into one label.' },
      { prompt: 'How should uncertain features be reported?', options: ['State the uncertainty and explain the evidence', 'Invent a definite answer', 'Omit the form entirely'], answer: 0, explanation: 'Academic analysis makes the limits of the evidence explicit.' }
    ]
  },
  {
    id: 3,
    title: 'Weak Roots and Morphological Variation',
    objective: 'Recognise why weak or historically conditioned roots may display non-obvious forms.',
    explanation: 'Some Aramaic roots contain consonants whose historical or phonological behaviour affects the visible form. Such roots may show contraction, assimilation, vowel change or other alternations across forms. A reader should compare related forms in the paradigm and consult a grammar rather than forcing every form into a strong-root pattern. Similar-looking forms are not automatically forms of the same root; lexical identification must be checked.',
    examples: [
      'Weak root — a root whose consonants show particular morphological or phonological behaviour.',
      'Assimilation — a sound becomes more like a neighbouring sound.',
      'Contraction — two elements combine or a sequence is reduced.',
      'Compare attested forms across the paradigm before identifying the root.'
    ],
    questions: [
      { prompt: 'Why can a weak-root form differ visibly from a strong-root pattern?', options: ['Phonological and historical processes affect the form', 'Weak roots have no morphology', 'All vowels disappear in Aramaic'], answer: 0, explanation: 'Weak-root paradigms may involve sound changes and irregular-looking forms.' },
      { prompt: 'What is assimilation?', options: ['A sound becoming more like a neighbouring sound', 'A noun becoming plural', 'A translation becoming literal'], answer: 0, explanation: 'Assimilation describes a sound change influenced by a neighbouring sound.' },
      { prompt: 'What is the best way to identify an unfamiliar weak form?', options: ['Compare paradigms and consult a grammar and lexicon', 'Guess from English word order', 'Assume it is a different alphabet'], answer: 0, explanation: 'Paradigmatic and lexical evidence is needed for responsible identification.' }
    ]
  },
  {
    id: 4,
    title: 'Verbal Syntax and Argument Structure',
    objective: 'Analyse how verbs relate to agents, affected participants, complements and clauses.',
    explanation: 'A verb’s argument structure concerns the participants and complements associated with its lexical meaning and grammatical construction. Identify the subject, objects and any prepositional or clausal complements. A causative form may introduce a causer and a causee; a passive construction may foreground an affected participant. These relationships are not determined by English word order alone. Parse the verbal form and examine agreement, particles and the full clause.',
    examples: [
      'Agent — the participant that performs or initiates an action.',
      'Patient — a participant affected by an action.',
      'Causer and causee — participants in a causative event.',
      'Argument structure — the pattern of participants and complements associated with a verb.'
    ],
    questions: [
      { prompt: 'What does argument structure describe?', options: ['The participants and complements associated with a verb', 'The shape of a manuscript page', 'Only the verb’s spelling'], answer: 0, explanation: 'Argument structure concerns how a predicate relates to its participants.' },
      { prompt: 'In a causative event, what is the causer?', options: ['The participant who brings about the event', 'The participant who is always passive', 'The written vowel point'], answer: 0, explanation: 'The causer initiates or brings about the event.' },
      { prompt: 'Why is English word order insufficient for parsing an Aramaic clause?', options: ['Morphology, agreement and syntax also identify roles', 'Aramaic has no clauses', 'Every Aramaic word is a noun'], answer: 0, explanation: 'Grammatical roles must be established from the Aramaic form and construction.' }
    ]
  },
  {
    id: 5,
    title: 'Subordination, Complement and Relative Clauses',
    objective: 'Distinguish clause functions and analyse how דִּי links phrases and clauses.',
    explanation: 'A subordinate clause may modify a noun, complete the meaning of a predicate or express a circumstance such as time or condition. The particle דִּי can introduce or connect several kinds of dependent relationships in Biblical Aramaic. Its function must be established from the construction, not from a single memorised English equivalent. Identify the clause boundary, its relation to the main clause and the expression it modifies or completes.',
    examples: [
      'Relative clause — a subordinate clause that modifies or identifies an antecedent.',
      'Complement clause — a clause completing the meaning of a verb or expression.',
      'דִּי (dî) — a frequent linking particle whose translation depends on construction.',
      'Ask: what does the dependent clause modify, complete or explain?'
    ],
    questions: [
      { prompt: 'What does a relative clause normally do?', options: ['Modify or identify an antecedent', 'Always express a command', 'Replace every verb'], answer: 0, explanation: 'A relative clause relates to an antecedent and gives information about it.' },
      { prompt: 'How should דִּי be interpreted?', options: ['By examining the relationship it marks in context', 'With one fixed English gloss in every sentence', 'As a personal pronoun in every occurrence'], answer: 0, explanation: 'The particle has several functions; syntax determines its contextual value.' },
      { prompt: 'What is a complement clause?', options: ['A clause that completes the meaning of a predicate or expression', 'A clause that must be a question', 'A list of dictionary entries'], answer: 0, explanation: 'Complement clauses fill a syntactic role required or licensed by an expression.' }
    ]
  },
  {
    id: 6,
    title: 'Discourse Particles, Cohesion and Emphasis',
    objective: 'Interpret particles and conjunctions as signals of cohesion, contrast, emphasis and logical relations.',
    explanation: 'Particles do more than connect adjacent words: they help organise a text and signal how clauses relate. The conjunction וְ often coordinates material, while דִּי and other particles participate in dependent constructions. Negative, interrogative and emphatic expressions must be read within their discourse setting. Do not assume that one particle always corresponds to one English conjunction. Mark the clauses, identify repeated expressions and explain how each connector advances the argument or narrative.',
    examples: [
      'Cohesion — linguistic links that help a text function as a connected whole.',
      'וְ — commonly coordinates; its discourse force is context-sensitive.',
      'Negation — identify the scope of the negative particle, not merely its presence.',
      'Emphasis and contrast are established from syntax and discourse, not punctuation alone.'
    ],
    questions: [
      { prompt: 'What is discourse cohesion?', options: ['The linguistic links that connect parts of a text', 'The number of letters in a word', 'A verb’s dictionary spelling'], answer: 0, explanation: 'Cohesion concerns the links that make a text connected.' },
      { prompt: 'Why should the scope of negation be identified?', options: ['It shows which word, phrase or clause is being negated', 'It determines the alphabet order', 'It removes the need for translation'], answer: 0, explanation: 'A negative particle may affect different units; its scope matters for meaning.' },
      { prompt: 'Can וְ always be translated mechanically as “and”?', options: ['No; its function depends on syntax and discourse', 'Yes, in every context', 'Only when it begins a verse'], answer: 0, explanation: 'The conjunction often means “and”, but its relationship may be rendered differently in context.' }
    ]
  },
  {
    id: 7,
    title: 'Aramaic in the Persian Period and Scribal Context',
    objective: 'Situate Biblical Aramaic within its historical and literary setting without confusing related dialects.',
    explanation: 'The Aramaic portions of Ezra and Daniel belong to a wider history of Aramaic language use across the ancient Near East. Imperial Aramaic and Biblical Aramaic are related, but a text should not be assigned a dialectal feature merely because it resembles a form in another corpus. Historical setting, genre, manuscript transmission and linguistic evidence all matter. Use comparative evidence carefully and distinguish what is directly attested in the biblical text from broader historical reconstruction.',
    examples: [
      'Corpus — a defined body of texts used for linguistic study.',
      'Imperial Aramaic — a historically important variety represented in administrative documents.',
      'Dialect comparison — useful when similarities and differences are documented.',
      'Historical context informs interpretation but does not replace close reading.'
    ],
    questions: [
      { prompt: 'How should Biblical Aramaic be compared with Imperial Aramaic?', options: ['As related varieties, while testing each feature against its own evidence', 'As exactly the same text tradition', 'Without considering historical evidence'], answer: 0, explanation: 'Comparison is valuable, but related varieties should not be treated as identical.' },
      { prompt: 'What is a linguistic corpus?', options: ['A defined collection of texts for study', 'A single English dictionary gloss', 'A grammatical gender'], answer: 0, explanation: 'A corpus is a body of texts examined as linguistic evidence.' },
      { prompt: 'What is the proper role of historical context?', options: ['To inform interpretation alongside linguistic evidence', 'To replace analysis of the actual text', 'To determine every word without evidence'], answer: 0, explanation: 'Historical context contributes to interpretation but must be integrated with textual analysis.' }
    ]
  },
  {
    id: 8,
    title: 'Translation, Ambiguity and Exegetical Decisions',
    objective: 'Produce a defensible translation and explain where grammatical or lexical ambiguity remains.',
    explanation: 'A responsible translation begins with a grammatical analysis and then expresses the sense in clear target-language prose. Some forms permit more than one interpretation. In such cases, list the plausible options, identify the evidence for each and explain why one is preferred. Distinguish lexical ambiguity, syntactic ambiguity and textual uncertainty. Do not hide uncertainty behind confident wording, and do not claim that a translation is a word-for-word reproduction of the source.',
    examples: [
      'Literal working translation — a provisional rendering that keeps close to the source structure.',
      'Literary translation — a clear rendering that communicates the sense in natural language.',
      'Exegetical decision — a reasoned choice among possible interpretations.',
      'Document alternatives and evidence when the text remains ambiguous.'
    ],
    questions: [
      { prompt: 'What should an interpreter do when two readings are plausible?', options: ['Compare evidence and explain the preferred reading', 'Pretend there is no ambiguity', 'Choose the longer English sentence'], answer: 0, explanation: 'Interpretive choices should be supported by linguistic and textual evidence.' },
      { prompt: 'What is syntactic ambiguity?', options: ['Uncertainty about how words or clauses relate grammatically', 'Uncertainty about the colour of ink', 'A spelling difference in English only'], answer: 0, explanation: 'Syntactic ambiguity concerns more than one possible grammatical structure.' },
      { prompt: 'Why distinguish a working translation from a literary translation?', options: ['They serve different purposes in analysis and communication', 'One must always be incorrect', 'The source text changes between them'], answer: 0, explanation: 'A close working rendering aids analysis; a literary rendering communicates the sense naturally.' }
    ]
  },
  {
    id: 9,
    title: 'Guided Exegesis: Daniel 7:13–14',
    objective: 'Apply advanced reading skills to the Aramaic vision of the one like a son of man.',
    explanation: 'Read Daniel 7:13–14 in a critical edition and compare more than one reliable translation. Identify the temporal setting, the figure described as כְּבַר אֱנָשׁ, the approach to the Ancient of Days and the authority, glory and kingdom granted in the passage. Analyse the clauses and repeated expressions before drawing theological conclusions. Distinguish the grammatical observations from later interpretive traditions, and cite the wording that supports each exegetical claim.',
    examples: [
      'כְּבַר אֱנָשׁ — kəḇar ʾĕnāš — “like a son of man” / “like a human being” (contextual rendering).',
      'עַתִּיק יוֹמִין — ʿattîq yômîn — “Ancient of Days”.',
      'מַלְכוּ — malkû — “kingdom”; examine its role in the clause.',
      'Separate grammatical observation, literary interpretation and theological reception.'
    ],
    questions: [
      { prompt: 'Which passage is the focus of this guided exegesis?', options: ['Daniel 7:13–14', 'Ezra 6:14 only', 'Daniel 1:1–2'], answer: 0, explanation: 'Daniel 7:13–14 is the selected Aramaic vision passage.' },
      { prompt: 'What is the best order for an exegetical reading?', options: ['Analyse wording and clauses before drawing conclusions', 'Begin with a conclusion and ignore the wording', 'Use only a later interpretation'], answer: 0, explanation: 'Close reading grounds interpretation in the passage itself.' },
      { prompt: 'Why distinguish grammatical observations from theological reception?', options: ['They are different levels of analysis and should be related carefully', 'They can never be discussed together', 'Grammar has no bearing on meaning'], answer: 0, explanation: 'The distinction makes the reasoning transparent while allowing theological interpretation to engage the text.' }
    ]
  },
  {
    id: 10,
    title: 'Capstone: Integrated Reading of Ezra 6:1–18',
    objective: 'Complete an integrated analysis of a longer Aramaic narrative, from textual observation to translation and interpretation.',
    explanation: 'The closing unit of Ezra 6 offers a sustained narrative in Biblical Aramaic. Work through the passage in manageable clauses. Identify verbal forms, noun states, construct relationships, particles, subordinate clauses and discourse transitions. Note the officials, royal decree, building activity and dedication narrative. Prepare a translation, a short grammatical commentary and a concise account of the passage’s literary movement. Verify difficult forms in a specialist grammar and lexicon, and cite the edition used.',
    examples: [
      'Textual observation — record the form and its location before interpreting it.',
      'Morphological analysis — parse nouns, verbs, particles and attached elements.',
      'Syntactic analysis — show how phrases and clauses relate.',
      'Final portfolio — translation, selected parses, clause diagram and interpretive summary.'
    ],
    questions: [
      { prompt: 'Which passage is used for the B04 capstone?', options: ['Ezra 6:1–18', 'Psalm 150', 'Matthew 5:1–12'], answer: 0, explanation: 'Ezra 6:1–18 provides a longer Aramaic narrative for integrated reading.' },
      { prompt: 'Which items belong in the capstone portfolio?', options: ['Translation, selected parses, clause analysis and summary', 'Only a list of English words', 'Only a personal opinion'], answer: 0, explanation: 'The portfolio should demonstrate textual, morphological, syntactic and interpretive work.' },
      { prompt: 'What should support an interpretation of a difficult form?', options: ['The text, grammar, lexicon and documented evidence', 'A guess based on sound alone', 'An unrelated modern phrase'], answer: 0, explanation: 'Interpretation should be grounded in verifiable linguistic and textual evidence.' }
    ]
  }
];

const REFERENCES = [
  'Rosenthal, Franz. A Grammar of Biblical Aramaic. 7th expanded ed. Wiesbaden: Harrassowitz, 2006.',
  'Greenspahn, Frederick E. An Introduction to Aramaic. Corrected 2nd ed. Atlanta: Society of Biblical Literature, 2007.',
  'Muraoka, Takamitsu. A Biblical Aramaic Reader: With an Outline Grammar. Leuven: Peeters, 2015.',
  'Cook, Edward. Biblical Aramaic and Related Dialects: An Introduction. Cambridge: Cambridge University Press, 2022.',
  'Biblia Hebraica Stuttgartensia. Edited by Karl Elliger and Wilhelm Rudolph. Stuttgart: Deutsche Bibelgesellschaft, 1997. Daniel 7 and Ezra 6.'
];

export default function BiblicalAramaicB04Screen({ onBack }) {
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
        console.log('Biblical Aramaic B04 progress loading error:', error);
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
        console.log('Biblical Aramaic B04 progress saving error:', error);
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
          ABANTU FIDES · B04
        </Text>
        <Text style={[styles.heading, { color: palette.burgundy }]}>
          Advanced Biblical Aramaic
        </Text>
        <Text style={[styles.aramaicTitle, { color: palette.text }]}>
          אֲרָמִית מִקְרָאִית
        </Text>
        <Text style={[styles.intro, { color: palette.muted }]}>
          Bring morphology, syntax, textual awareness and exegesis together
          through advanced reading of the Aramaic Scriptures.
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
          verify forms, compare readings and deepen your exegesis.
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
