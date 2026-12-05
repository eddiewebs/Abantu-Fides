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

const PROGRESS_STORAGE_KEY = 'ABANTU_FIDES_BIBLICAL_HEBREW_B04_PROGRESS';

const LESSONS = [
  {
    id: 1,
    title: 'Advanced Verbal Semantics and Aspect',
    objective: 'Analyse verbal forms through morphology, clause type, discourse setting and lexical meaning.',
    explanation: 'Biblical Hebrew verbal forms do not map neatly onto English tense labels. Interpret qatal, yiqtol, wayyiqtol, weqatal, participles and infinitives in relation to syntax and discourse. Aspect, modality, temporal reference and information structure interact; no single form should be translated by a rigid formula.',
    examples: [
      'כָּתַב — kāṯaḇ — he wrote / has written (context dependent)',
      'יִכְתֹּב — yiḵtōḇ — he may write / will write / writes (context dependent)',
      'וְכָתַב — wəḵāṯaḇ — and/then he will write or writes (construction dependent)',
      'כֹּתֵב — kōṯēḇ — writing / one who writes',
    ],
    questions: [
      { prompt: 'What is the safest approach to interpreting a Hebrew verbal form?', options: ['Use form, syntax, lexical meaning and discourse context together', 'Translate every qatal as simple past', 'Ignore the clause around the verb'], answer: 0, explanation: 'Verbal interpretation requires morphology and context; English tense labels alone are insufficient.' },
      { prompt: 'Which statement about yiqtol is most accurate?', options: ['It always means future', 'It can have modal, habitual, future or other context-sensitive values', 'It is never finite'], answer: 1, explanation: 'The prefix conjugation has a range of functions determined by context and construction.' },
      { prompt: 'Why distinguish wayyiqtol from weqatal?', options: ['They have different forms and common discourse functions', 'They are identical spellings', 'Both are noun cases'], answer: 0, explanation: 'The forms differ morphologically and often function differently in narrative and other clause sequences.' },
    ],
  },
  {
    id: 2,
    title: 'Weqatal, Clause Chaining and Discourse Structure',
    objective: 'Recognise weqatal and examine how clauses continue instructions, predictions and related discourse sequences.',
    explanation: 'Weqatal is commonly analysed as waw attached to a qatal-form verb. In many contexts it occurs in modal or prospective sequences, including instructions and predictions, but its function is construction-sensitive. Analyse the preceding clause, discourse genre and verbal form rather than assigning one universal translation.',
    examples: [
      'וְשָׁמַרְתָּ — wəšāmartā — and you shall keep (in a command sequence)',
      'וְאָהַבְתָּ — wəʾāhaḇtā — and you shall love (Deuteronomy 6:5)',
      'וְהָיָה — wəhāyāh — and it shall be / and it will happen (context dependent)',
    ],
    questions: [
      { prompt: 'Weqatal is formally associated with which combination?', options: ['Waw + qatal-form verb', 'Article + participle', 'Preposition + infinitive absolute'], answer: 0, explanation: 'The label describes waw attached to a qatal-form verbal form.' },
      { prompt: 'Where is weqatal often found?', options: ['In modal or prospective sequences, including instructions', 'Only in nominal construct chains', 'Only in poetry headings'], answer: 0, explanation: 'Weqatal commonly appears in instruction, prediction and related discourse constructions.' },
      { prompt: 'Can weqatal be translated with one fixed English tense in every passage?', options: ['Yes', 'No'], answer: 1, explanation: 'Its value depends on clause relations, discourse and context.' },
    ],
  },
  {
    id: 3,
    title: 'Subordinate Clauses and Embedded Syntax',
    objective: 'Identify temporal, causal, conditional, purpose and complement clauses.',
    explanation: 'Biblical Hebrew expresses subordination through conjunctions, particles, infinitive constructions, relative clauses and word order. וְכִי, כִּי, אִם, לְמַעַן and temporal expressions can introduce or contribute to clause relations, but their meanings vary by context. Determine how each clause relates logically to its governing clause.',
    examples: [
      'כִּי — kî — because / that / when / indeed (context dependent)',
      'אִם — ʾim — if',
      'לְמַעַן — ləmaʿan — so that / in order that',
      'בְּיוֹם — bəyôm — on the day when',
    ],
    questions: [
      { prompt: 'Which particle commonly introduces a conditional clause?', options: ['אִם', 'הַ־', 'אֵת'], answer: 0, explanation: 'אִם commonly means “if”, though context still matters.' },
      { prompt: 'Why is כִּי difficult to translate with one English word?', options: ['It has several context-dependent functions', 'It is always a verb', 'It marks only plural nouns'], answer: 0, explanation: 'כִּי can mark cause, content, time, emphasis and other relations.' },
      { prompt: 'What should a reader determine when analysing a subordinate clause?', options: ['Its logical and syntactic relationship to the main clause', 'Only the number of letters', 'Only the English word order'], answer: 0, explanation: 'Syntax and discourse determine how the subordinate clause functions.' },
    ],
  },
  {
    id: 4,
    title: 'Relative Clauses, Apposition and Information Structure',
    objective: 'Analyse relative clauses and distinguish restrictive, explanatory and appositional relationships.',
    explanation: 'The relative particle אֲשֶׁר introduces clauses that qualify or identify a referent. Relative clauses may be restrictive or explanatory. Biblical Hebrew also uses apposition and fronting to organise information and emphasis. Identify the antecedent, the relative clause boundary and any resumptive element where present.',
    examples: [
      'הָאִישׁ אֲשֶׁר רָאִיתִי — hāʾîš ʾăšer rāʾîtî — the man whom I saw',
      'הַמָּקוֹם אֲשֶׁר — hammāqôm ʾăšer — the place where',
      'אֲשֶׁר — ʾăšer — who / whom / which / that / where (according to context)',
    ],
    questions: [
      { prompt: 'What is a common function of אֲשֶׁר?', options: ['Introducing a relative clause', 'Marking the definite article', 'Forming a verb stem'], answer: 0, explanation: 'אֲשֶׁר commonly introduces a relative clause.' },
      { prompt: 'In a relative clause, what is the antecedent?', options: ['The noun or expression that the clause relates to', 'The final accent mark', 'The verb’s lexical root only'], answer: 0, explanation: 'The antecedent is the expression modified or specified by the relative clause.' },
      { prompt: 'Why should a reader inspect clause boundaries?', options: ['To determine which words belong syntactically together', 'To remove all conjunctions', 'To convert every clause into a noun'], answer: 0, explanation: 'Clause boundaries are essential for interpreting grammatical relationships.' },
    ],
  },
  {
    id: 5,
    title: 'Discourse Analysis: Topic, Focus and Word Order',
    objective: 'Examine marked word order, fronting, topic continuity and focus in prose.',
    explanation: 'Biblical Hebrew is not simply a language with one fixed word order. Verb-initial clauses are common in prose, while fronted constituents can signal topic, contrast, focus or discourse linkage. Interpret fronting in its literary and syntactic context; do not assume that every departure from a common order has the same pragmatic effect.',
    examples: [
      'וְהָאָדָם — wəhāʾāḏām — “as for the human/man…” (topic-sensitive context)',
      'אֶת־הַדָּבָר — ʾeṯ-haddāḇār — the object marker + “the matter/word”',
      'וַיֹּאמֶר אֵלָיו — wayyōʾmer ʾēlāw — and he said to him',
    ],
    questions: [
      { prompt: 'What can fronting of a constituent signal?', options: ['Topic, contrast or focus depending on context', 'A mandatory passive voice', 'A plural suffix'], answer: 0, explanation: 'Marked word order can organise information and highlight discourse elements.' },
      { prompt: 'Is Biblical Hebrew prose restricted to one invariant word order?', options: ['Yes', 'No'], answer: 1, explanation: 'Word order varies according to syntax, genre and information structure.' },
      { prompt: 'What is required before assigning a pragmatic meaning to fronting?', options: ['Analysis of clause syntax and surrounding discourse', 'A guess based on English word order', 'Ignoring the verb'], answer: 0, explanation: 'Pragmatic interpretation must be grounded in the Hebrew clause and discourse.' },
    ],
  },
  {
    id: 6,
    title: 'Biblical Hebrew Poetry and Parallelism',
    objective: 'Recognise major forms of poetic parallelism and interpret imagery without flattening poetic meaning.',
    explanation: 'Hebrew poetry frequently uses parallel lines whose relationships may be synonymous, antithetic, synthetic, climactic or otherwise complementary. These labels are analytical aids, not rigid boxes. Attend to line structure, sound, imagery, lexical repetition and the poem’s larger movement.',
    examples: [
      'יְהוָה רֹעִי — YHWH rōʿî — YHWH is my shepherd (Psalm 23:1)',
      'יַרְבִּיצֵנִי — yarbiṣēnî — he makes me lie down (Psalm 23:2)',
      'עַל־מֵי מְנֻחוֹת — ʿal-mê mənûḥōṯ — beside waters of rest (Psalm 23:2)',
      'Parallelism is a relationship between poetic lines, not simply two identical words.',
    ],
    questions: [
      { prompt: 'What is antithetic parallelism?', options: ['A relationship in which the second line contrasts with the first', 'A list of unrelated roots', 'A verb with two suffixes'], answer: 0, explanation: 'Antithetic parallelism sets contrasting ideas or clauses in relation.' },
      { prompt: 'What should an interpreter examine in Hebrew poetry?', options: ['Line structure, imagery, lexical choices and context', 'Only a literal word-for-word English order', 'Only the number of syllables'], answer: 0, explanation: 'Poetic interpretation integrates form, imagery, language and literary context.' },
      { prompt: 'Are parallelism categories absolute rules?', options: ['Yes', 'No, they are descriptive tools', 'They apply only to prose'], answer: 1, explanation: 'Poetic lines can combine or exceed traditional categories.' },
    ],
  },
  {
    id: 7,
    title: 'Particles, Negation, Oaths and Discourse Markers',
    objective: 'Interpret high-frequency particles according to their syntactic and discourse functions.',
    explanation: 'Particles such as לֹא, אַל, הֲלֹא, הִנֵּה, גַּם, אַךְ and אֲבָל contribute negation, prohibition, questions, presentation, addition, restriction or contrast. Their scope matters: determine which constituent or proposition is being negated, emphasised or contrasted.',
    examples: [
      'לֹא — lōʾ — not (common negation)',
      'אַל — ʾal — do not (often with prohibitions)',
      'הִנֵּה — hinnēh — behold / look',
      'גַּם — gam — also / even',
    ],
    questions: [
      { prompt: 'Which particle is commonly used in prohibitions?', options: ['אַל', 'אֵת', 'הַ־'], answer: 0, explanation: 'אַל commonly appears with prohibitive or negative commands.' },
      { prompt: 'What does scope mean in analysing negation?', options: ['Which word, phrase or proposition the negation affects', 'The number of consonants in a root', 'The position of the cantillation mark only'], answer: 0, explanation: 'Negation scope determines what is being denied or prohibited.' },
      { prompt: 'What is a common function of הִנֵּה?', options: ['Presenting or drawing attention to something', 'Marking a feminine plural noun', 'Creating the Niphal stem'], answer: 0, explanation: 'הִנֵּה is a presentative particle, often translated “behold” or “look”.' },
    ],
  },
  {
    id: 8,
    title: 'Textual Criticism and the Masoretic Tradition',
    objective: 'Distinguish the consonantal text, Masoretic vocalisation, accents and textual witnesses.',
    explanation: 'The Masoretic Text preserves consonants together with a system of vocalisation, accents and marginal notes developed by the Masoretes. Textual criticism compares witnesses and readings to assess the history of the text. The Septuagint, Samaritan Pentateuch, Dead Sea Scrolls and other witnesses must be evaluated carefully; a difference is not automatically an error or proof of a preferred reading.',
    examples: [
      'כתיב — kəṯîḇ — written form',
      'קרי — qəreʾ — reading tradition / “read” note',
      'נִקּוּד — niqqûḏ — vocalisation points',
      'טְעָמִים — ṭəʿāmîm — accent signs',
    ],
    questions: [
      { prompt: 'What do the Masoretic accents contribute?', options: ['Cantillation and syntactic/discourse indications', 'Only modern punctuation marks', 'A replacement for the consonantal text'], answer: 0, explanation: 'The accents guide chanting and can also reflect syntactic and interpretive divisions.' },
      { prompt: 'What is textual criticism concerned with?', options: ['Evaluating textual witnesses and variant readings', 'Memorising only English translations', 'Changing every unusual Hebrew form'], answer: 0, explanation: 'Textual criticism studies witnesses and variants to assess the textual history.' },
      { prompt: 'Does a variant reading automatically prove that the Masoretic Text is wrong?', options: ['Yes', 'No'], answer: 1, explanation: 'Variants require careful evaluation of date, character, context and textual evidence.' },
    ],
  },
  {
    id: 9,
    title: 'Exegetical Method: From Morphology to Interpretation',
    objective: 'Integrate lexical, morphological, syntactic, literary and historical observations in a defensible interpretation.',
    explanation: 'Responsible exegesis proceeds from observation to interpretation. Establish the text, identify clause structure, analyse forms and lexical usage, examine literary context and genre, then assess historical and theological implications. Distinguish what the Hebrew grammar demonstrates from what is inferred through broader context or theological synthesis.',
    examples: [
      'Text → morphology → syntax → discourse → literary context → interpretation',
      'Lexical range is not the same as the meaning of a word in every occurrence.',
      'A grammatical observation should be supported by the actual form and clause.',
    ],
    questions: [
      { prompt: 'Which sequence best represents a disciplined exegetical method?', options: ['Text, morphology, syntax, discourse and context', 'Personal conclusion first, then select words to support it', 'Ignore the Hebrew and rely only on a dictionary gloss'], answer: 0, explanation: 'Interpretation should be grounded in the text and progressively contextualised.' },
      { prompt: 'Does a dictionary list every possible sense as active in each occurrence?', options: ['Yes', 'No'], answer: 1, explanation: 'Context selects and constrains a word’s sense; not every lexical possibility is present at once.' },
      { prompt: 'What makes a grammatical claim academically defensible?', options: ['Evidence from the form, syntax and context with appropriate references', 'Confidence without textual evidence', 'A translation copied without analysis'], answer: 0, explanation: 'Claims must be demonstrable from the text and supported by sound reference works.' },
    ],
  },
  {
    id: 10,
    title: 'Capstone Reading: Psalm 23 and Integrated Exegesis',
    objective: 'Apply advanced grammatical and literary analysis to a short poetic passage.',
    explanation: 'Use Psalm 23 in the Masoretic Text. Observe the nominal clause יְהוָה רֹעִי (“YHWH is my shepherd”), the imperfect אֶחְסָר (“I shall lack / be in want”), the wayyiqtol וַיְנַהֲלֵנִי (“and he leads me”), and the parallel imagery of paths, valley, rod and staff. Distinguish poetic imagery from grammatical form and consult the Hebrew text directly before making claims about individual words.',
    examples: [
      'יְהוָה רֹעִי — YHWH rōʿî — YHWH is my shepherd (Psalm 23:1)',
      'לֹא אֶחְסָר — lōʾ ʾeḥsār — I shall not lack (Psalm 23:1)',
      'יַרְבִּיצֵנִי — yarbiṣēnî — he makes me lie down (Psalm 23:2)',
      'יַנְחֵנִי — yanḥēnî — he leads me (Psalm 23:2)',
    ],
    questions: [
      { prompt: 'What kind of clause is יְהוָה רֹעִי in Psalm 23:1?', options: ['A verbless/nominal clause', 'A Niphal imperative', 'A construct infinitive'], answer: 0, explanation: 'The clause identifies YHWH as “my shepherd” without an overt finite copular verb.' },
      { prompt: 'What is the interpretive value of the shepherd imagery?', options: ['It contributes to the poem’s metaphorical portrayal of divine care and guidance', 'It is merely a list of unrelated nouns', 'It changes every verb into a noun'], answer: 0, explanation: 'The metaphor shapes the poem’s portrayal of provision, guidance and protection.' },
      { prompt: 'Which critical text should be consulted for the Masoretic wording of Psalm 23?', options: ['Biblia Hebraica Stuttgartensia, Psalm 23', 'An unrelated English paraphrase', 'A grammar’s model paradigm alone'], answer: 0, explanation: 'Consult the Hebrew text in BHS and use grammars and commentaries to support analysis.' },
    ],
  },
];
const REFERENCES = [
  'Joüon, Paul, and Takamitsu Muraoka. A Grammar of Biblical Hebrew. 2nd ed. Rome: Pontificio Istituto Biblico, 2006.',
  'Waltke, Bruce K., and M. O’Connor. An Introduction to Biblical Hebrew Syntax. Winona Lake, IN: Eisenbrauns, 1990.',
  'Arnold, Bill T., and John H. Choi. A Guide to Biblical Hebrew Syntax. Cambridge: Cambridge University Press, 2003.',
  'Van der Merwe, Christo H. J., Jackie A. Naudé, and Jan H. Kroeze. A Biblical Hebrew Reference Grammar. 2nd ed. London: Bloomsbury T&T Clark, 2017.',
  'Berlin, Adele. The Dynamics of Biblical Parallelism. 2nd ed. Grand Rapids: Eerdmans, 2008.',
  'Tov, Emanuel. Textual Criticism of the Hebrew Bible. 3rd ed. Minneapolis: Fortress Press, 2012.',
  'Biblia Hebraica Stuttgartensia. Edited by Karl Elliger and Wilhelm Rudolph. Stuttgart: Deutsche Bibelgesellschaft, 1997. Psalm 23.',
];

export default function BiblicalHebrewB04Screen({ onBack }) {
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
        console.log('Biblical Hebrew B04 progress loading error:', error);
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
        console.log('Biblical Hebrew B04 progress saving error:', error);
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
        <Text style={[styles.brand, { color: palette.gold }]}>ABANTU FIDES · B04</Text>
        <Text style={[styles.heading, { color: palette.burgundy }]}>Advanced Biblical Hebrew</Text>
        <Text style={[styles.hebrewTitle, { color: palette.text }]}>עִבְרִית מִקְרָאִית</Text>
        <Text style={[styles.intro, { color: palette.muted }]}>
          An advanced academic study of Hebrew syntax, discourse, poetry, textual criticism and exegetical method.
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
