import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/colors';

const PROGRESS_STORAGE_KEY = 'ABANTU_FIDES_BIBLICAL_HEBREW_B03_PROGRESS';

const LESSONS = [
  {
    id: 1,
    title: 'The Qal Perfect: Completed Action and Subject Agreement',
    objective: 'Recognise the Qal perfect and identify person, gender and number from its endings.',
    explanation: 'The Qal perfect commonly presents a situation as a whole. In many contexts it refers to a completed past action, but its temporal force depends on syntax and discourse. The lexical form is traditionally cited as קָטַל (qāṭal), “he killed”.',
    examples: [
      'קָטַל — qāṭal — he killed',
      'קָטְלָה — qāṭəlāh — she killed',
      'קָטַלְתָּ — qāṭaltā — you (masculine singular) killed',
      'קָטַלְנוּ — qāṭalnû — we killed',
    ],
    questions: [
      { prompt: 'Which form is the usual Qal perfect 3rd masculine singular?', options: ['קָטַל', 'קְטֹל', 'יִקְטֹל'], answer: 0, explanation: 'קָטַל is the conventional Qal perfect 3ms citation form.' },
      { prompt: 'What person, gender and number is קָטְלָה?', options: ['2nd feminine singular', '3rd feminine singular', '1st common plural'], answer: 1, explanation: 'The ending ־ָה marks the Qal perfect 3fs in this strong-verb paradigm.' },
      { prompt: 'Which ending commonly marks Qal perfect 1st common plural?', options: ['־נוּ', '־תֶּם', '־ָה'], answer: 0, explanation: '־נוּ is the 1cp ending, as in קָטַלְנוּ.' },
    ],
  },
  {
    id: 2,
    title: 'The Qal Imperfect: Prefixes and Personal Forms',
    objective: 'Distinguish prefix conjugation forms and understand why context determines aspect and time.',
    explanation: 'The Qal imperfect (often called the prefix conjugation) uses person markers before the stem and, in some forms, suffixes as well. It can express incomplete, habitual, modal or future-oriented situations according to context; it should not be reduced to a simple “future tense”.',
    examples: [
      'יִקְטֹל — yiqṭōl — he may/will kill',
      'תִּקְטֹל — tiqṭōl — she may/will kill; or you (masculine singular) may/will kill',
      'אֶקְטֹל — ʾeqṭōl — I may/will kill',
      'נִקְטֹל — niqṭōl — we may/will kill',
    ],
    questions: [
      { prompt: 'Which prefix commonly marks Qal imperfect 1st common singular?', options: ['אֶ־', 'יְ־', 'נִ־'], answer: 0, explanation: 'The aleph prefix marks 1cs in the regular Qal imperfect paradigm.' },
      { prompt: 'Why is “future tense” an incomplete description of the imperfect?', options: ['It is never used for future meaning', 'It can express modal, habitual and other imperfective meanings', 'It is only a noun form'], answer: 1, explanation: 'The form has a range of contextual functions, including modal and habitual uses.' },
      { prompt: 'The prefix נִ־ commonly marks which subject?', options: ['We', 'He', 'They (feminine)'], answer: 0, explanation: 'The 1cp imperfect commonly begins with נִ־, as in נִקְטֹל.' },
    ],
  },
  {
    id: 3,
    title: 'Wayyiqtol and Biblical Hebrew Narrative',
    objective: 'Identify wayyiqtol forms and explain their role in sequential narrative.',
    explanation: 'Wayyiqtol is a distinctive form of the prefix conjugation, usually introduced by וַ־ with characteristic vocalic and accentual patterns. In classical prose it frequently advances the main line of past narrative. Do not confuse it with every word beginning with וְ־.',
    examples: [
      'וַיֹּאמֶר — wayyōʾmer — and he said',
      'וַיֵּלֶךְ — wayyēleḵ — and he went',
      'וַיִּקְרָא — wayyiqrāʾ — and he called',
    ],
    questions: [
      { prompt: 'What is a major discourse function of wayyiqtol in Biblical Hebrew prose?', options: ['Advancing sequential narrative', 'Marking every adjective', 'Forming the construct state'], answer: 0, explanation: 'Wayyiqtol commonly carries the main sequence of past narrative.' },
      { prompt: 'Which item is a wayyiqtol form?', options: ['וַיֹּאמֶר', 'מֶלֶךְ', 'טוֹב'], answer: 0, explanation: 'וַיֹּאמֶר is the common narrative form “and he said”.' },
      { prompt: 'Does every Hebrew word beginning with וְ־ function as wayyiqtol?', options: ['Yes', 'No'], answer: 1, explanation: 'The conjunction וְ־ is widespread; wayyiqtol has a specific verbal form and morphology.' },
    ],
  },
  {
    id: 4,
    title: 'Imperative, Jussive and Cohortative',
    objective: 'Distinguish direct commands, third-person volition and first-person volition.',
    explanation: 'The imperative normally addresses a second-person subject. The jussive commonly expresses a wish, request or command concerning a third-person subject. The cohortative expresses first-person volition (“let me/us…”). Their forms overlap with other prefix-conjugation forms, so morphology and context must be considered together.',
    examples: [
      'קְטֹל — qəṭōl — kill! (masculine singular imperative of the model verb)',
      'יִקְטֹל — yiqṭōl — may he kill / he may kill (context dependent)',
      'אֶקְטְלָה — ʾeqṭəlāh — let me kill',
    ],
    questions: [
      { prompt: 'Which form normally addresses a second-person subject with a command?', options: ['Imperative', 'Cohortative', 'Infinitive absolute'], answer: 0, explanation: 'The imperative is the direct second-person command form.' },
      { prompt: 'Which category commonly expresses first-person volition?', options: ['Jussive', 'Cohortative', 'Passive participle'], answer: 1, explanation: 'The cohortative expresses “let me/us…” or first-person resolve.' },
      { prompt: 'Which category is commonly associated with third-person wishes or commands?', options: ['Jussive', 'Imperative', 'Construct noun'], answer: 0, explanation: 'The jussive commonly expresses third-person volition.' },
    ],
  },
  {
    id: 5,
    title: 'Infinitive Construct and Infinitive Absolute',
    objective: 'Recognise the two infinitive forms and describe their common syntactic functions.',
    explanation: 'The infinitive construct can take prepositions and pronominal suffixes and often functions in temporal, purpose or complement constructions. The infinitive absolute is an independent verbal noun form, frequently used with a finite verb for emphasis or in other specialised constructions.',
    examples: [
      'לִכְתֹּב — liḵtōḇ — to write',
      'בִּכְתֹּב — biḵtōḇ — when/in writing (context dependent)',
      'מוֹת תָּמוּת — mōṯ tāmûṯ — you shall surely die (infinitive absolute + finite verb)',
    ],
    questions: [
      { prompt: 'Which infinitive commonly combines with prepositions such as לְ־ and בְּ־?', options: ['Infinitive construct', 'Infinitive absolute', 'Qal imperative'], answer: 0, explanation: 'The infinitive construct regularly occurs with prepositions.' },
      { prompt: 'What is a well-known function of an infinitive absolute before or with a finite verb?', options: ['Emphasis or intensification', 'Plural marking on nouns', 'Indicating the construct state'], answer: 0, explanation: 'The infinitive absolute can intensify or emphasise a finite verbal expression.' },
      { prompt: 'In לִכְתֹּב, what is the prefixed לְ־ doing?', options: ['It is a preposition attached to an infinitive construct', 'It is a definite article', 'It is a plural ending'], answer: 0, explanation: 'The lamed preposition commonly precedes the infinitive construct.' },
    ],
  },
  {
    id: 6,
    title: 'Qal Participles: Active and Passive',
    objective: 'Identify participles and understand their adjectival, substantival and verbal uses.',
    explanation: 'The Qal active participle of a strong verb often has the pattern קֹטֵל (masculine singular), while the Qal passive participle often has the pattern קָטוּל. Participles can describe an ongoing activity, function as adjectives or serve substantivally. The exact meaning depends on the verb and context.',
    examples: [
      'כֹּתֵב — kōṯēḇ — writing / one who writes',
      'כְּתוּב — kəṯûḇ — written (passive participial form)',
      'שֹׁמֵר — šōmēr — guarding / one who guards',
    ],
    questions: [
      { prompt: 'Which pattern commonly represents a Qal active participle masculine singular?', options: ['קֹטֵל', 'קָטוּל', 'קָטַלְנוּ'], answer: 0, explanation: 'קֹטֵל is the familiar Qal active participle pattern for strong verbs.' },
      { prompt: 'A Hebrew participle may function as…', options: ['Only a past-tense verb', 'An adjective, noun or verbal expression', 'Only a conjunction'], answer: 1, explanation: 'Participles have adjectival, substantival and verbal uses.' },
      { prompt: 'Which form is commonly used as a passive participle pattern?', options: ['קָטוּל', 'יִקְטֹל', 'קְטֹל'], answer: 0, explanation: 'קָטוּל is the common Qal passive participle pattern.' },
    ],
  },
  {
    id: 7,
    title: 'The Niphal Stem: Form and Meaning',
    objective: 'Recognise common Niphal forms while avoiding simplistic one-to-one voice labels.',
    explanation: 'Niphal is often passive or middle in meaning, and some verbs have lexicalised or reflexive senses. Its perfect commonly shows נִ־ at the beginning; the imperfect often has a characteristic assimilation of nun, visible in the doubled following consonant where the form permits. Meaning must be established lexically and contextually.',
    examples: [
      'נִכְתַּב — niḵtaḇ — it was written',
      'יִכָּתֵב — yikkāṯēḇ — it will/may be written',
      'נִשְׁמַר — nišmar — he was guarded / kept himself (context dependent)',
    ],
    questions: [
      { prompt: 'Which form is a typical Niphal perfect 3ms?', options: ['נִכְתַּב', 'כָּתַב', 'הִכְתִּיב'], answer: 0, explanation: 'נִכְתַּב is a standard Niphal perfect form, “it was written”.' },
      { prompt: 'Niphal should be translated mechanically as passive in every occurrence.', options: ['True', 'False'], answer: 1, explanation: 'Niphal can be passive, middle, reflexive or lexicalised depending on the verb and context.' },
      { prompt: 'What often happens to the nun in a Niphal imperfect form?', options: ['It may assimilate to the following consonant', 'It always disappears without a trace', 'It becomes a plural suffix'], answer: 0, explanation: 'The prefixed nun commonly assimilates, with doubling of the next consonant where possible.' },
    ],
  },
  {
    id: 8,
    title: 'Piel, Pual, Hiphil and Hophal: Stem Recognition',
    objective: 'Recognise common derived-stem patterns and interpret them cautiously.',
    explanation: 'Piel and Pual are traditionally associated with active and passive counterparts in many verbs; Hiphil and Hophal often express causative relationships. These are tendencies, not universal translation formulas. Stem meaning is lexical and contextual, and some verbs have specialised meanings in particular stems.',
    examples: [
      'קִטֵּל — qiṭṭēl — model Piel perfect',
      'קֻטַּל — quṭṭal — model Pual perfect',
      'הִקְטִיל — hiqṭîl — model Hiphil perfect',
      'הָקְטַל — hoqṭal — model Hophal perfect',
    ],
    questions: [
      { prompt: 'Which stem is often associated with causative meaning?', options: ['Hiphil', 'Qal only', 'Construct state'], answer: 0, explanation: 'Hiphil frequently expresses causative meaning, though lexical usage varies.' },
      { prompt: 'Which stem is commonly the passive counterpart associated with Piel?', options: ['Pual', 'Hiphil', 'Qal'], answer: 0, explanation: 'Pual is often the passive counterpart to Piel.' },
      { prompt: 'Should stem labels replace dictionary and contextual analysis?', options: ['Yes', 'No'], answer: 1, explanation: 'Stem patterns guide analysis, but lexical meaning and context remain essential.' },
    ],
  },
  {
    id: 9,
    title: 'Weak Verbs: Recognising Irregular Root Behaviour',
    objective: 'Identify major weak-verb classes and explain why their forms differ from strong verbs.',
    explanation: 'Weak verbs contain root consonants that affect the regular paradigm. Important classes include I-nun, I-guttural, III-he, hollow (II-waw/yod), geminate and other guttural patterns. The root remains the basis of analysis even when a consonant assimilates, weakens or is not visible in a particular form.',
    examples: [
      'נָתַן — nāṯan — he gave (I-nun root נתן)',
      'קָם — qām — he arose (hollow root קום)',
      'בָּנָה — bānāh — he built (III-he root בנה)',
      'סָבַב — sāḇaḇ — he went around (geminate-type root pattern סבב)',
    ],
    questions: [
      { prompt: 'A hollow verb commonly has which root structure?', options: ['A weak middle radical, often ו or י', 'A weak first radical only', 'No root consonants'], answer: 0, explanation: 'Hollow verbs typically have a weak second radical, often historically waw or yod.' },
      { prompt: 'Which root is an example of III-he?', options: ['בנה', 'נתן', 'קום'], answer: 0, explanation: 'בנה has ה as its third root consonant.' },
      { prompt: 'Why must weak verbs be studied by root class?', options: ['Their morphology may differ from strong-verb patterns', 'They have no meaning', 'They are always nouns'], answer: 0, explanation: 'Weak radicals can assimilate, contract or otherwise alter expected forms.' },
    ],
  },
  {
    id: 10,
    title: 'Guided Reading and Integrated Analysis: Jonah 1:1–3',
    objective: 'Apply verbal morphology, syntax and discourse awareness to a short biblical narrative.',
    explanation: 'Read the Masoretic Text carefully. In Jonah 1:1–3, note וַיְהִי (“and it happened”), וַיֹּאמֶר (“and he said”), קוּם (“arise!”), לֵךְ (“go!”), וַיָּקָם (“and he arose”), and וַיֵּרֶד (“and he went down”). These forms illustrate narrative sequencing and commands. Always verify each form in its clause and in a critical Hebrew text.',
    examples: [
      'וַיְהִי דְּבַר־יְהוָה — “Now the word of the LORD came…” (Jonah 1:1)',
      'וַיֹּאמֶר — “and he said” (Jonah 1:2)',
      'קוּם לֵךְ — “Arise, go” (Jonah 1:2)',
      'וַיָּקָם יוֹנָה — “Jonah arose” (Jonah 1:3)',
    ],
    questions: [
      { prompt: 'In Jonah 1:2, what is the function of קוּם לֵךְ?', options: ['Two commands addressed to Jonah', 'A plural noun phrase', 'A construct chain'], answer: 0, explanation: 'Both are imperative forms used in the divine commission.' },
      { prompt: 'What is the narrative role of וַיָּקָם in Jonah 1:3?', options: ['It advances the narrative sequence', 'It marks a definite article', 'It is a preposition'], answer: 0, explanation: 'The wayyiqtol form advances the sequence: “and Jonah arose”.' },
      { prompt: 'Which source should be consulted to verify the exact Masoretic wording?', options: ['Biblia Hebraica Stuttgartensia, Jonah 1:1–3', 'An English-only paraphrase', 'An unrelated lexicon entry'], answer: 0, explanation: 'BHS is a standard critical edition of the Hebrew Bible; consult the passage directly.' },
    ],
  },
];

const REFERENCES = [
  'Joüon, Paul, and Takamitsu Muraoka. A Grammar of Biblical Hebrew. 2nd ed. Rome: Pontificio Istituto Biblico, 2006.',
  'Waltke, Bruce K., and M. O’Connor. An Introduction to Biblical Hebrew Syntax. Winona Lake, IN: Eisenbrauns, 1990.',
  'Lambdin, Thomas O. Introduction to Biblical Hebrew. New York: Charles Scribner’s Sons, 1971.',
  'Arnold, Bill T., and John H. Choi. A Guide to Biblical Hebrew Syntax. Cambridge: Cambridge University Press, 2003.',
  'Kelley, Page H. Biblical Hebrew: An Introductory Grammar. 2nd ed. Grand Rapids: Eerdmans, 1992.',
  'Biblia Hebraica Stuttgartensia. Edited by Karl Elliger and Wilhelm Rudolph. 5th corrected edition. Stuttgart: Deutsche Bibelgesellschaft, 1997. Jonah 1:1–3.',
];

export default function BiblicalHebrewB03Screen({ onBack }) {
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
        console.log('Biblical Hebrew B03 progress loading error:', error);
      } finally {
        if (active) setProgressLoaded(true);
      }
    }

    loadProgress();
    return () => {
      active = false;
    };
  }, []);

  const completedLessonIds = useMemo(() => {
    return LESSONS.filter((lesson) =>
      lesson.questions.every((question, questionIndex) => {
        const key = `${lesson.id}-${questionIndex}`;
        return answers[key] === question.answer;
      })
    ).map((lesson) => lesson.id);
  }, [answers]);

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
        console.log('Biblical Hebrew B03 progress saving error:', error);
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
        <Text style={[styles.backText, { color: palette.burgundy }]}>‹  Back to Biblical Hebrew</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={[styles.brand, { color: palette.gold }]}>ABANTU FIDES · B03</Text>
        <Text style={[styles.heading, { color: palette.burgundy }]}>Intermediate Biblical Hebrew</Text>
        <Text style={[styles.hebrewTitle, { color: palette.text }]}>עִבְרִית מִקְרָאִית</Text>
        <Text style={[styles.intro, { color: palette.muted }]}>
          A structured study of verbal morphology, derived stems, weak verbs and guided reading.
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
              <View style={[styles.lessonNumber, { backgroundColor: isComplete ? palette.correct : palette.burgundy }]}>
                <Text style={styles.lessonNumberText}>{String(lesson.id).padStart(2, '0')}</Text>
              </View>
              <View style={styles.lessonHeadingWrap}>
                <Text style={[styles.lessonTitle, { color: palette.text }]}>{lesson.title}</Text>
                <Text style={[styles.lessonStatus, { color: isComplete ? palette.correct : palette.muted }]}>
                  {isComplete ? 'Lesson mastered' : 'Study and complete all questions'}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: palette.gold }]}>{isExpanded ? '−' : '+'}</Text>
            </TouchableOpacity>

            {isExpanded && (
              <View style={styles.lessonBody}>
                <Text style={[styles.sectionLabel, { color: palette.gold }]}>LEARNING OBJECTIVE</Text>
                <Text style={[styles.bodyText, { color: palette.text }]}>{lesson.objective}</Text>

                <Text style={[styles.sectionLabel, { color: palette.gold }]}>ACADEMIC EXPLANATION</Text>
                <Text style={[styles.bodyText, { color: palette.text }]}>{lesson.explanation}</Text>

                <Text style={[styles.sectionLabel, { color: palette.gold }]}>HEBREW EXAMPLES</Text>
                {lesson.examples.map((example, index) => (
                  <Text key={index} style={[styles.exampleText, { color: palette.text }]}>{example}</Text>
                ))}

                <Text style={[styles.sectionLabel, { color: palette.gold }]}>KNOWLEDGE CHECK</Text>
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
                                borderColor: chosen ? (correctOption ? palette.correct : palette.incorrect) : palette.border,
                                backgroundColor: chosen ? (correctOption ? '#E6F2E9' : '#F8E8E6') : palette.surface,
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
                        <Text style={[styles.feedback, { color: isCorrect ? palette.correct : palette.incorrect }]}>
                          {isCorrect ? 'Correct. ' : 'Not quite. '} {question.explanation}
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

      <View style={[styles.referencesCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Text style={[styles.referencesTitle, { color: palette.burgundy }]}>Academic References</Text>
        <Text style={[styles.referenceNote, { color: palette.muted }]}>
          Consult these grammars and the cited critical text for deeper study. Hebrew examples are pedagogical; analyse each form in its biblical context.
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
  hebrewTitle: { fontSize: 19, marginTop: 7, textAlign: 'right' },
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
