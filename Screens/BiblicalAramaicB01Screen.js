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

const PROGRESS_STORAGE_KEY = 'ABANTU_FIDES_BIBLICAL_ARAMAIC_B01_PROGRESS';

const LESSONS = [
  {
    "id": 1,
    "title": "The Place of Aramaic in the Bible",
    "objective": "Identify the Biblical Aramaic corpus and distinguish the language from Hebrew while recognising their historical relationship.",
    "explanation": "Aramaic is a Northwest Semitic language closely related to Hebrew. Biblical Aramaic appears chiefly in Ezra 4:8–6:18; 7:12–26 and Daniel 2:4b–7:28, with a short Aramaic sentence in Jeremiah 10:11. Genesis 31:47 preserves Aramaic and Hebrew names for the same memorial. Biblical Aramaic is a literary variety represented in these biblical passages; it should not be treated as identical to every later Aramaic dialect.",
    "examples": [
      "עֲרָמִית — ʿărāmît — Aramaic (language name)",
      "אֲרָם — ʾărām — Aram",
      "דָּנִיֵּאל — dāniyyēl — Daniel (book containing a major Aramaic section)",
      "עֶזְרָא — ʿezrāʾ — Ezra (book containing Aramaic documents)"
    ],
    "questions": [
      {
        "prompt": "Where is a substantial portion of Biblical Aramaic found?",
        "options": [
          "Daniel 2:4b–7:28",
          "The whole Gospel of Mark",
          "The book of Psalms only"
        ],
        "answer": 0,
        "explanation": "Daniel 2:4b–7:28 is a major continuous section of Biblical Aramaic."
      },
      {
        "prompt": "How is Aramaic related to Hebrew?",
        "options": [
          "They are unrelated language families",
          "They are closely related Northwest Semitic languages",
          "Aramaic is a form of Greek"
        ],
        "answer": 1,
        "explanation": "Both belong to the Northwest Semitic branch and share historical linguistic features."
      },
      {
        "prompt": "Should Biblical Aramaic be equated with every later Aramaic dialect?",
        "options": [
          "Yes, all varieties are identical",
          "No, historical varieties differ",
          "Only modern pronunciation matters"
        ],
        "answer": 1,
        "explanation": "Aramaic developed into multiple historical varieties; the biblical corpus represents a particular literary variety."
      }
    ]
  },
  {
    "id": 2,
    "title": "The Aramaic Writing System",
    "objective": "Recognise the square-script writing convention used in printed editions of Biblical Aramaic.",
    "explanation": "Biblical Aramaic is written from right to left in the Jewish square script familiar from printed Biblical Hebrew. The script represents consonants; later Masoretic scribes supplied vowel points and accent signs in the received vocalised tradition. The letters are historically related to the same Aramaic alphabetic tradition from which the square Hebrew script developed. Learn letter names and forms carefully, and remember that some letters change shape at word-final position.",
    "examples": [
      "א — ʾālep̄",
      "ב — bēṯ",
      "ג — gāmel",
      "ד — dāleṯ",
      "מ / ם — mēm / final mēm",
      "נ / ן — nūn / final nūn"
    ],
    "questions": [
      {
        "prompt": "In which direction is Biblical Aramaic written?",
        "options": [
          "Left to right",
          "Right to left",
          "Top to bottom"
        ],
        "answer": 1,
        "explanation": "The square script used in printed Biblical Aramaic is written from right to left."
      },
      {
        "prompt": "What do the consonantal letters primarily represent?",
        "options": [
          "Consonants",
          "English syllables",
          "Musical notes"
        ],
        "answer": 0,
        "explanation": "The alphabet is consonantal; vowel points are added in the vocalised tradition."
      },
      {
        "prompt": "What is a final letter form?",
        "options": [
          "A special form used at the end of certain words",
          "A mark that always begins a sentence",
          "A vowel sign"
        ],
        "answer": 0,
        "explanation": "Several letters have distinct word-final forms, such as ם and ן."
      }
    ]
  },
  {
    "id": 3,
    "title": "Consonants, Pronunciation and Begadkephat",
    "objective": "Identify consonant groups and understand why pronunciation cannot be inferred from English spelling alone.",
    "explanation": "Biblical Aramaic consonants include guttural sounds, sibilants, emphatic consonants and stops. The letters בגדכפת are associated in the Masoretic reading tradition with a distinction between stop and spirant realisations, marked in pointed texts by dagesh in relevant positions. Actual pronunciation is reconstructed through comparative Semitic evidence and later reading traditions; modern classroom transliteration is a learning aid, not a recording of an ancient speaker.",
    "examples": [
      "בּ / ב — b / ḇ (traditional stop/spirant distinction)",
      "כּ / כ — k / ḵ",
      "תּ / ת — t / ṯ",
      "ח — ḥ (voiceless pharyngeal)",
      "ע — ʿ (pharyngeal consonant in traditional transliteration)"
    ],
    "questions": [
      {
        "prompt": "Which group is traditionally called begadkephat?",
        "options": [
          "בגדכפת",
          "אהחע",
          "מלנס"
        ],
        "answer": 0,
        "explanation": "The term refers to ב, ג, ד, כ, פ and ת."
      },
      {
        "prompt": "What does dagesh help indicate in relevant begadkephat letters?",
        "options": [
          "A stop pronunciation in the traditional system",
          "A plural noun",
          "A word's English translation"
        ],
        "answer": 0,
        "explanation": "In the relevant traditional reading system, dagesh marks the stop rather than spirant realisation."
      },
      {
        "prompt": "Is a modern transliteration an exact recording of ancient pronunciation?",
        "options": [
          "Yes, without uncertainty",
          "No, it is a scholarly learning convention",
          "It replaces the original script"
        ],
        "answer": 1,
        "explanation": "Transliteration represents sounds according to a convention; historical pronunciation involves reconstruction."
      }
    ]
  },
  {
    "id": 4,
    "title": "Vowels, Syllables and Reading Practice",
    "objective": "Recognise common Masoretic vowel signs and practise reading pointed Aramaic words.",
    "explanation": "Printed editions of Biblical Aramaic commonly present the consonants with Tiberian Masoretic vowel points and accents. The vowel signs guide a traditional reading of the text. Beginners should identify the consonant first, then the vowel sign, and finally read the syllable from right to left. Shewa and reduced vowels require care; do not assume that every written vowel has the same duration or stress.",
    "examples": [
      "מַלְכָּא — malkā — the king",
      "עַלְמִין — ʿalmîn — forever / ages",
      "אֱלָהּ — ʾĕlāh — God",
      "שְׁמַיָּא — šĕmayyā — the heavens"
    ],
    "questions": [
      {
        "prompt": "What is the recommended first step when reading a pointed word?",
        "options": [
          "Identify the consonants and their order",
          "Translate before reading",
          "Ignore the vowel points"
        ],
        "answer": 0,
        "explanation": "Recognise the consonantal sequence, then combine each consonant with its vowel information."
      },
      {
        "prompt": "What do Masoretic vowel points provide?",
        "options": [
          "Vocalisation guidance in the received reading tradition",
          "A replacement alphabet",
          "A modern English translation"
        ],
        "answer": 0,
        "explanation": "The points record a vocalisation tradition associated with the Masoretic text."
      },
      {
        "prompt": "Which direction should you follow when reading the printed word מַלְכָּא?",
        "options": [
          "From right to left",
          "From left to right",
          "Alternating directions"
        ],
        "answer": 0,
        "explanation": "The square script is read from right to left."
      }
    ]
  },
  {
    "id": 5,
    "title": "First Vocabulary: People, Places and Common Words",
    "objective": "Learn a small foundational vocabulary and recognise recurring words in the biblical corpus.",
    "explanation": "Vocabulary should be learned with its form, pronunciation, meaning and an example from context. The word מַלְכָּא means “the king” in Biblical Aramaic; אֱלָהּ means “God”; שְׁמַיָּא means “the heavens”; and אַרְעָא means “the earth/land”. A gloss is only a starting point: the precise sense depends on the sentence and literary setting.",
    "examples": [
      "מַלְכָּא — malkā — the king",
      "אֱלָהּ — ʾĕlāh — God",
      "שְׁמַיָּא — šĕmayyā — the heavens",
      "אַרְעָא — ʾarʿā — earth / land",
      "בֵּית — bēṯ — house"
    ],
    "questions": [
      {
        "prompt": "What does מַלְכָּא mean?",
        "options": [
          "The king",
          "The river",
          "The book"
        ],
        "answer": 0,
        "explanation": "מַלְכָּא is the Aramaic word for “the king”."
      },
      {
        "prompt": "Which word means “God” in Biblical Aramaic?",
        "options": [
          "אֱלָהּ",
          "אַרְעָא",
          "בֵּית"
        ],
        "answer": 0,
        "explanation": "אֱלָהּ (ʾĕlāh) is a common Biblical Aramaic word for God."
      },
      {
        "prompt": "Why should vocabulary be studied in context?",
        "options": [
          "A gloss alone may not express the exact sense in every passage",
          "Context is never relevant",
          "Every word has only one possible meaning"
        ],
        "answer": 0,
        "explanation": "Syntax and context help determine how a word functions in a particular passage."
      }
    ]
  },
  {
    "id": 6,
    "title": "Pronouns and Personal Reference",
    "objective": "Recognise independent personal pronouns and distinguish person, number and gender where marked.",
    "explanation": "Biblical Aramaic has independent personal pronouns and pronominal suffixes. Forms distinguish first, second and third person, and may distinguish singular and plural; second- and third-person forms also show gender distinctions in relevant paradigms. Learn pronouns as complete forms before analysing suffixes attached to nouns, prepositions and verbs. Paradigm details should be checked against a Biblical Aramaic grammar.",
    "examples": [
      "אֲנָה — ʾănā — I",
      "אַנְתְּ — ʾant — you (feminine singular)",
      "אַנְתּוּן — ʾanttûn — you (masculine plural)",
      "הוּא — hû — he / it",
      "הִיא — hî — she / it"
    ],
    "questions": [
      {
        "prompt": "What does אֲנָה mean?",
        "options": [
          "I",
          "You plural",
          "They"
        ],
        "answer": 0,
        "explanation": "אֲנָה is the first-person singular independent pronoun."
      },
      {
        "prompt": "What grammatical information can Aramaic pronouns encode?",
        "options": [
          "Person, number and in some forms gender",
          "Only tense",
          "Only case"
        ],
        "answer": 0,
        "explanation": "Pronoun forms distinguish person and number, with gender distinctions in relevant forms."
      },
      {
        "prompt": "What is a pronominal suffix?",
        "options": [
          "A pronoun attached to another word",
          "A punctuation mark",
          "A verb tense"
        ],
        "answer": 0,
        "explanation": "Pronominal suffixes attach to words such as nouns, prepositions and verbs."
      }
    ]
  },
  {
    "id": 7,
    "title": "Nouns: Gender, Number and the Emphatic State",
    "objective": "Recognise basic noun categories and understand the importance of noun state in Aramaic.",
    "explanation": "Biblical Aramaic nouns have grammatical gender and number. A distinctive feature of Aramaic nominal morphology is the state system, commonly described in terms of absolute, emphatic and construct forms. The emphatic state often functions as the ordinary determined or definite form in Biblical Aramaic, but its use is not mechanically equivalent to adding the English word “the” in every context. Learn forms in their syntactic setting.",
    "examples": [
      "מַלְכָּא — malkā — the king (emphatic form)",
      "מַלְכִין — malkîn — kings (plural form; analyse context)",
      "בֵּית — bēṯ — house",
      "בֵּית מַלְכָּא — bēṯ malkā — the king's house / house of the king"
    ],
    "questions": [
      {
        "prompt": "Which three states are commonly taught for Aramaic nouns?",
        "options": [
          "Absolute, emphatic and construct",
          "Past, present and future",
          "Active, passive and middle"
        ],
        "answer": 0,
        "explanation": "The traditional state categories are absolute, emphatic and construct."
      },
      {
        "prompt": "What is a common function of the emphatic state in Biblical Aramaic?",
        "options": [
          "It often marks a determined or definite noun",
          "It always marks a verb",
          "It marks only plural nouns"
        ],
        "answer": 0,
        "explanation": "The emphatic state frequently functions as a determined form, though context remains important."
      },
      {
        "prompt": "What grammatical category is expressed by masculine and feminine noun classes?",
        "options": [
          "Gender",
          "Tense",
          "Voice"
        ],
        "answer": 0,
        "explanation": "Masculine and feminine are grammatical gender categories."
      }
    ]
  },
  {
    "id": 8,
    "title": "Prepositions and Attached Pronoun Suffixes",
    "objective": "Identify common prepositions and begin recognising pronominal suffixes attached to them.",
    "explanation": "Common Biblical Aramaic prepositions include בְּ (“in, with, by”), לְ (“to, for”), כְּ (“like, as”) and עַל (“upon, concerning”). Prepositions can take pronominal suffixes, creating forms that express relations such as “in him”, “to them” or “upon me”. Analyse the base preposition first, then identify the suffix and its person, number and gender.",
    "examples": [
      "בְּ — bə — in / with / by",
      "לְ — lə — to / for",
      "כְּ — kə — like / as",
      "עַל — ʿal — upon / over / concerning",
      "עֲלֵיהוֹן — ʿălêhôn — upon them (illustrative suffixal form)"
    ],
    "questions": [
      {
        "prompt": "Which preposition commonly means “to” or “for”?",
        "options": [
          "לְ",
          "עַל",
          "כְּ"
        ],
        "answer": 0,
        "explanation": "לְ commonly expresses “to” or “for”, depending on context."
      },
      {
        "prompt": "What should be identified when analysing a preposition with a suffix?",
        "options": [
          "The base preposition and the attached pronoun",
          "Only the English gloss",
          "The word's font"
        ],
        "answer": 0,
        "explanation": "Separate the preposition from its suffix to understand the grammatical relationship."
      },
      {
        "prompt": "What can עַל mean?",
        "options": [
          "Upon, over or concerning",
          "Only “I”",
          "Only “king”"
        ],
        "answer": 0,
        "explanation": "עַל has a range of spatial and extended meanings selected by context."
      }
    ]
  },
  {
    "id": 9,
    "title": "The Aramaic Verb: Root and Basic Forms",
    "objective": "Understand the consonantal root and begin distinguishing the major finite verbal patterns.",
    "explanation": "Like Hebrew, Biblical Aramaic verbs are commonly organised around consonantal roots, often with three radicals. The verbal system includes suffix-conjugation and prefix-conjugation forms, as well as participles and infinitives. Traditional labels such as “perfect” and “imperfect” are useful starting points, but interpretation depends on syntax, aspect, modality and discourse context. Do not assign English tense mechanically from a form alone.",
    "examples": [
      "כְּתַב — kəṯaḇ — he wrote (suffix-conjugation form)",
      "יִכְתֻּב — yiḵtub — he may/will write (prefix-conjugation form; context dependent)",
      "כָּתֵב — kāṯēḇ — writing / writer (participial form; context dependent)",
      "כתב — K-T-B — illustrative consonantal root associated with writing"
    ],
    "questions": [
      {
        "prompt": "What is a verbal root?",
        "options": [
          "A set of consonants associated with a lexical meaning",
          "An English sentence",
          "A vowel point"
        ],
        "answer": 0,
        "explanation": "Roots provide a consonantal base from which related verbal and nominal forms are built."
      },
      {
        "prompt": "Which statement about the Aramaic verb is safest?",
        "options": [
          "Interpret forms with morphology, syntax and context together",
          "Every suffix-conjugation form always means past in English",
          "The root alone gives the full sentence meaning"
        ],
        "answer": 0,
        "explanation": "Verbal meaning is shaped by form, clause structure and discourse context."
      },
      {
        "prompt": "Which is a useful beginner distinction in the finite verb system?",
        "options": [
          "Suffix-conjugation and prefix-conjugation",
          "Masculine and feminine alphabets",
          "Uppercase and lowercase"
        ],
        "answer": 0,
        "explanation": "These are two major finite verbal form patterns in Biblical Aramaic."
      }
    ]
  },
  {
    "id": 10,
    "title": "First Guided Reading: Daniel 2:4",
    "objective": "Read a short opening expression from the Aramaic section of Daniel and identify vocabulary and grammar.",
    "explanation": "Daniel 2:4 marks the transition into the Aramaic section with the words וַיְדַבְּרוּ הַכַּשְׂדִּים לַמֶּלֶךְ אֲרָמִית. The Aramaic response begins מַלְכָּא לְעָלְמִין חֱיִי, conventionally rendered “O king, live forever!” Observe מַלְכָּא (“the king”) and לְעָלְמִין (“for ever / to the ages”) and the imperative חֱיִי (“live!”). This short greeting is an initial reading exercise, not a complete grammatical analysis of the chapter.",
    "examples": [
      "מַלְכָּא — malkā — O king / the king (vocative sense in the greeting)",
      "לְעָלְמִין — ləʿālmîn — for ever / to the ages",
      "חֱיִי — ḥĕyî — live! (imperative)",
      "מַלְכָּא לְעָלְמִין חֱיִי — O king, live for ever! (Daniel 2:4)"
    ],
    "questions": [
      {
        "prompt": "What does the greeting מַלְכָּא לְעָלְמִין חֱיִי mean?",
        "options": [
          "O king, live for ever!",
          "The prophet wrote a book",
          "The heavens are above the earth"
        ],
        "answer": 0,
        "explanation": "This is the conventional sense of the Aramaic greeting in Daniel 2:4."
      },
      {
        "prompt": "Which word in the greeting is the imperative “live!”?",
        "options": [
          "חֱיִי",
          "מַלְכָּא",
          "לְעָלְמִין"
        ],
        "answer": 0,
        "explanation": "חֱיִי is the imperative form meaning “live!”."
      },
      {
        "prompt": "Where does this Aramaic greeting occur?",
        "options": [
          "Daniel 2:4",
          "Psalm 23:1",
          "Luke 1:1"
        ],
        "answer": 0,
        "explanation": "The greeting appears at the beginning of the Aramaic section in Daniel 2:4."
      }
    ]
  }
];
const REFERENCES = [
  "Rosenthal, Franz. A Grammar of Biblical Aramaic. 7th revised ed. Wiesbaden: Harrassowitz, 2006.",
  "Kaufman, Stephen A. The Akkadian Influences on Aramaic. Chicago: University of Chicago Press, 1974.",
  "Muraoka, Takamitsu. A Biblical Hebrew and Aramaic Lexicon. (Consult a dedicated Biblical Aramaic lexicon alongside the grammar.)",
  "Brown, Francis, S. R. Driver, and Charles A. Briggs. A Hebrew and English Lexicon of the Old Testament. Oxford: Clarendon Press, 1907. Use with caution and verify Aramaic entries against specialist resources.",
  "Biblia Hebraica Stuttgartensia. Edited by Karl Elliger and Wilhelm Rudolph. Stuttgart: Deutsche Bibelgesellschaft, 1997. Consult the Aramaic passages in Ezra, Daniel and Jeremiah."
];

export default function BiblicalAramaicB01Screen({ onBack }) {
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
        console.log('Biblical Aramaic B01 progress loading error:', error);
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
        console.log('Biblical Aramaic B01 progress saving error:', error);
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
        <Text style={[styles.backText, { color: palette.burgundy }]}>‹  Back to Biblical Aramaic</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={[styles.brand, { color: palette.gold }]}>ABANTU FIDES · B01</Text>
        <Text style={[styles.heading, { color: palette.burgundy }]}>Foundations of Biblical Aramaic</Text>
        <Text style={[styles.aramaicTitle, { color: palette.text }]}>אֲרָמִית מִקְרָאִית</Text>
        <Text style={[styles.intro, { color: palette.muted }]}>
          A structured introduction to the language, script, vocabulary and foundational grammar of the Aramaic portions of Scripture.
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

                <Text style={[styles.sectionLabel, { color: palette.gold }]}>ARAMAIC EXAMPLES</Text>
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
          Consult these grammars and the cited critical text for deeper study. Aramaic examples are introductory; verify forms and readings against the cited biblical text and specialist grammar.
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
