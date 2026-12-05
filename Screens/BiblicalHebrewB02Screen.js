import React, { useEffect, useState } from 'react';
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

const PROGRESS_STORAGE_KEY =
  'ABANTU_FIDES_BIBLICAL_HEBREW_B02_PROGRESS';

const LESSONS = [
  {
    id: 1,
    title: 'Biblical Hebrew Nouns: Gender',
    subtitle: 'Recognising masculine and feminine nouns',
    objective:
      'Identify grammatical gender and understand why grammatical gender
does not always correspond to biological sex.',
    sections: [
      {
        heading: '1. Grammatical gender',
        body:
          'Biblical Hebrew nouns are grammatically masculine or feminine.
Gender is a grammatical category. It often corresponds to natural sex when
referring to people, but not always. Objects, places and abstract concepts
also have grammatical gender.',
      },
      {
        heading: '2. Common feminine indicators',
        body:
          'Many feminine nouns end in הָ or ת. These endings are useful
indicators, but they are not universal rules. Some feminine nouns have no
feminine-looking ending. Some nouns with these endings require lexical
confirmation.',
      },
      {
        heading: '3. Why gender matters',
        body:
          'Adjectives, pronouns and verbs can agree with the grammatical
gender of the noun or subject. Correctly identifying gender therefore helps
the reader interpret a sentence.',
      },
      {
        heading: '4. Biblical example',
        body:
          'Genesis 1:4 uses הָאוֹר (hāʾôr, “the light”) with טוֹב (ṭôḇ,
“good”). Both are masculine singular forms. Genesis 1:10 uses הָאָרֶץ
(hāʾāreṣ, “the earth/land”), a feminine noun.',
      },
    ],
    examples: [
      'אִישׁ — ʾîš — man (masculine)',
      'אִשָּׁה — ʾiššâ — woman (feminine)',
      'מֶלֶךְ — meleḵ — king (masculine)',
      'מַלְכָּה — malkâ — queen (feminine)',
      'אֶרֶץ — ʾereṣ — land/earth (feminine)',
    ],
    note:
      'Do not decide a noun’s gender from its final letter alone. Learn the
gender with each vocabulary item and verify uncertain forms in a Hebrew
lexicon.',
    questions: [
      {
        question: 'What is the grammatical gender of אֶרֶץ?',
        options: ['Masculine', 'Feminine', 'It has no gender'],
        answer: 1,
        explanation: 'אֶרֶץ (“land/earth”) is grammatically feminine.',
      },
      {
        question: 'Which statement about feminine endings is correct?',
        options: [
          'Every noun ending in ה is feminine without exception.',
          'Feminine endings are useful indicators, but there are
exceptions.',
          'Hebrew nouns have no grammatical gender.',
        ],
        answer: 1,
        explanation:
          'Endings such as ה and ת are common feminine indicators, but
gender must be learned lexically.',
      },
      {
        question: 'Why is noun gender important?',
        options: [
          'It determines alphabetic order.',
          'It affects agreement with adjectives, pronouns and verbs.',
          'It tells us the age of a noun.',
        ],
        answer: 1,
        explanation:
          'Gender is important for grammatical agreement and sentence
interpretation.',
      },
    ],
  },

  {
    id: 2,
    title: 'Singular, Plural and Dual Forms',
    subtitle: 'Understanding number in Hebrew nouns',
    objective:
      'Recognise singular, plural and dual-shaped forms without treating
plural endings as exceptionless rules.',
    sections: [
      {
        heading: '1. Singular',
        body:
          'A singular noun normally refers to one person, object or
concept. Examples include מֶלֶךְ (“king”) and סוּס (“horse”).',
      },
      {
        heading: '2. Common plural patterns',
        body:
          'Many masculine nouns form the plural with ־ִים (-îm), while many
feminine nouns use ־וֹת (-ôt). These are common patterns, not rigid rules.
Some nouns have irregular or historically unexpected forms.',
      },
      {
        heading: '3. The dual',
        body:
          'Biblical Hebrew has a dual form, commonly marked by ־ַיִם
(-ayim), especially with pairs and certain time or body-part expressions.
Some forms with this ending have become conventional lexical forms and do
not always mean exactly two.',
      },
      {
        heading: '4. Biblical examples',
        body:
          'בָּנִים means “sons/children” and is a masculine plural form.
בָּנוֹת means “daughters” and is feminine plural. יָדַיִם means “two
hands”. הַשָּׁמַיִם (“the heavens/sky”) has a dual-shaped form, but its
conventional meaning is not simply “two heavens”.',
      },
    ],
    examples: [
      'מֶלֶךְ — king; מְלָכִים — kings',
      'סוּס — horse; סוּסִים — horses',
      'בֵּן — son; בָּנִים — sons/children',
      'בַּת — daughter; בָּנוֹת — daughters',
      'יָד — hand; יָדַיִם — two hands',
      'שָׁמַיִם — heavens/sky (dual-shaped form)',
    ],
    note:
      'The ending often suggests number and gender, but lexical exceptions
are frequent. Always check the dictionary form and the context.',
    questions: [
      {
        question: 'Which ending commonly marks masculine plural nouns?',
        options: ['־וֹת', '־ִים', '־ָה'],
        answer: 1,
        explanation: '־ִים (-îm) is a common masculine plural ending.',
      },
      {
        question: 'What does יָדַיִם normally mean?',
        options: ['One hand', 'Two hands', 'Many people'],
        answer: 1,
        explanation: 'יָדַיִם is the dual form of יָד (“hand”).',
      },
      {
        question: 'Which statement about הַשָּׁמַיִם is most accurate?',
        options: [
          'It always means exactly two heavens.',
          'It is a dual-shaped form conventionally meaning the heavens or
sky.',
          'It is a singular feminine noun.',
        ],
        answer: 1,
        explanation:
          'The form has a dual shape, but its conventional meaning is “the
heavens/sky”.',
      },
    ],
  },

  {
    id: 3,
    title: 'The Definite Article הַ',
    subtitle: 'Reading “the” in Biblical Hebrew',
    objective:
      'Recognise the Hebrew definite article and understand its normal
pointing and consonant doubling.',
    sections: [
      {
        heading: '1. The definite article',
        body:
          'Biblical Hebrew commonly expresses “the” by prefixing הַ־ to a
noun. The article is attached to the following word rather than written as
a separate word.',
      },
      {
        heading: '2. Dagesh forte',
        body:
          'The article commonly has הַ with pataḥ, and the following
consonant normally receives dagesh forte when it can be doubled. For
example, הַמֶּלֶךְ means “the king”.',
      },
      {
        heading: '3. Guttural consonants',
        body:
          'Guttural consonants generally do not take dagesh forte. These
include א, ה, ח and ע; ר also normally resists it. The article vowel may
therefore change. For example, הָאָרֶץ means “the earth/land”.',
      },
      {
        heading: '4. Meaning and use',
        body:
          'The article marks a noun as definite in context. It can be
translated “the”, but definiteness in Hebrew is not limited to the article.
Proper names, construct chains and pronominal suffixes can also indicate
definiteness.',
      },
    ],
    examples: [
      'מֶלֶךְ — a king; הַמֶּלֶךְ — the king',
      'סֵפֶר — a book; הַסֵּפֶר — the book',
      'אֶרֶץ — land/earth; הָאָרֶץ — the land/earth',
      'הַשָּׁמַיִם — the heavens (Genesis 1:1)',
    ],
    note:
      'The article is not a free-standing word. Do not confuse הַ־, the
article, with ה as a root consonant or with other uses of ה.',
    questions: [
      {
        question: 'Which form means “the king”?',
        options: ['מֶלֶךְ', 'הַמֶּלֶךְ', 'מְלָכִים'],
        answer: 1,
        explanation: 'הַ־ is the definite article: הַמֶּלֶךְ, “the king”.',
      },
      {
        question: 'What normally happens to the consonant after the
article?',
        options: [
          'It normally receives dagesh forte if it can be doubled.',
          'It is always removed.',
          'It always becomes a vowel.',
        ],
        answer: 0,
        explanation:
          'The following consonant normally receives dagesh forte, with
important exceptions.',
      },
      {
        question: 'Why does הָאָרֶץ not show dagesh in א?',
        options: [
          'Aleph is a guttural and normally does not take dagesh forte.',
          'The word is plural.',
          'The article is absent.',
        ],
        answer: 0,
        explanation:
          'Gutturals generally resist dagesh forte; the article vowel may
be adjusted.',
      },
    ],
  },

  {
    id: 4,
    title: 'Adjectives and Agreement',
    subtitle: 'How Hebrew adjectives relate to nouns',
    objective:
      'Identify attributive and predicative adjectives and recognise
agreement in gender, number and definiteness.',
    sections: [
      {
        heading: '1. Adjectives describe nouns',
        body:
          'An adjective gives information about a noun, such as its quality
or condition. In Biblical Hebrew, an attributive adjective normally follows
the noun it describes.',
      },
      {
        heading: '2. Agreement',
        body:
          'An attributive adjective normally agrees with its noun in
gender, number and definiteness. A definite noun with an attributive
adjective normally has the article on both words.',
      },
      {
        heading: '3. Attributive example',
        body:
          'הַיּוֹם הַטּוֹב means “the good day”. Both the noun and its
attributive adjective are definite.',
      },
      {
        heading: '4. Predicative use',
        body:
          'A predicative adjective makes a statement about the subject. It
normally does not take the article merely because the subject is definite.
For example, הַדָּבָר טוֹב can mean “the matter is good”. Predicate
adjectives may precede or follow the subject depending on the construction
and emphasis.',
      },
      {
        heading: '5. Biblical example',
        body:
          'Genesis 1:4 contains כִּי־טוֹב (“that it was good”). Here טוֹב
functions predicatively in the statement about the light.',
      },
    ],
    examples: [
      'דָּבָר טוֹב — a good thing (attributive)',
      'הַדָּבָר הַטּוֹב — the good thing (definite attributive)',
      'הַדָּבָר טוֹב — the thing is good (predicative reading)',
      'כִּי־טוֹב — that it was good (Genesis 1:4)',
    ],
    note:
      'Do not identify an adjective as attributive or predicative by word
order alone. Check definiteness, agreement and the syntax of the clause.',
    questions: [
      {
        question: 'Where does an attributive adjective normally appear?',
        options: [
          'Before the noun in every case.',
          'After the noun it describes.',
          'Only at the end of a paragraph.',
        ],
        answer: 1,
        explanation:
          'The normal order for a Hebrew attributive adjective is noun
followed by adjective.',
      },
      {
        question: 'In הַיּוֹם הַטּוֹב, why does הַ appear on both words?',
        options: [
          'Both noun and attributive adjective are definite.',
          'The phrase is a verb.',
          'The second word is a preposition.',
        ],
        answer: 0,
        explanation:
          'A definite noun and its attributive adjective normally both
carry the article.',
      },
      {
        question: 'What is the function of טוֹב in כִּי־טוֹב in Genesis
1:4?',
        options: [
          'A predicative adjective in a statement of goodness.',
          'A plural noun.',
          'A direct object marker.',
        ],
        answer: 0,
        explanation:
          'טוֹב describes the subject predicatively: “that it was good”.',
      },
    ],
  },

  {
    id: 5,
    title: 'The Construct Chain',
    subtitle: 'Expressing possession and relationships',
    objective:
      'Recognise construct relationships and understand how definiteness
works across a construct chain.',
    sections: [
      {
        heading: '1. What is a construct chain?',
        body:
          'A construct chain links two or more nouns to express
relationships such as possession, association or description. English often
translates the relationship with “of” or with a possessive form.',
      },
      {
        heading: '2. Construct noun and absolute noun',
        body:
          'The first noun is in the construct state. The following noun is
in the absolute state. The first noun is grammatically dependent on the
following noun.',
      },
      {
        heading: '3. Definiteness',
        body:
          'The first noun in a construct chain normally cannot take the
definite article. If the final noun is definite, the whole chain is
definite.',
      },
      {
        heading: '4. Biblical examples',
        body:
          'בֵּית יְהוָה means “the house of the LORD”. בֵּית הַמֶּלֶךְ
means “the house of the king”. The final noun determines the definiteness
of the complete chain.',
      },
      {
        heading: '5. Form changes',
        body:
          'Some nouns change their vowels or endings in the construct
state, especially in the plural and with certain common nouns. Do not
assume every construct form is identical to its absolute form.',
      },
    ],
    examples: [
      'בַּיִת — house',
      'בֵּית מֶלֶךְ — house of a king',
      'בֵּית הַמֶּלֶךְ — the house of the king',
      'דְּבַר־יְהוָה — the word of the LORD',
      'בֵּית יְהוָה — the house of the LORD',
    ],
    note:
      'A construct chain is a grammatical relationship, not simply two
nouns placed next to each other. Identify the head noun and the final noun
before translating.',
    questions: [
      {
        question: 'Which noun normally determines definiteness in a
construct chain?',
        options: [
          'The first noun only.',
          'The final noun.',
          'The verb in the previous sentence.',
        ],
        answer: 1,
        explanation:
          'The final noun determines the definiteness of the complete
construct chain.',
      },
      {
        question: 'Why does בֵּית הַמֶּלֶךְ not place הַ on בֵּית?',
        options: [
          'The first noun in a construct chain normally cannot take the
article.',
          'בֵּית is a verb.',
          'Hebrew has no definite articles.',
        ],
        answer: 0,
        explanation:
          'The first noun is in the construct state; definiteness comes
from הַמֶּלֶךְ.',
      },
      {
        question: 'What is a reasonable translation of בֵּית יְהוָה?',
        options: [
          'The house of the LORD',
          'A good king',
          'The word of the earth',
        ],
        answer: 0,
        explanation:
          'בֵּית is “house of” in this construct relationship, followed by
the divine name.',
      },
    ],
  },

  {
    id: 6,
    title: 'Independent Personal Pronouns',
    subtitle: 'I, you, he, she, we and they',
    objective:
      'Recognise the principal independent personal pronouns and their
grammatical persons, genders and numbers.',
    sections: [
      {
        heading: '1. First person',
        body:
          'אֲנִי and אָנֹכִי mean “I”. אֲנַחְנוּ means “we”. Both forms for
“I” occur in Biblical Hebrew; their distribution and usage vary by context
and period.',
      },
      {
        heading: '2. Second person',
        body:
          'אַתָּה means “you” masculine singular; אַתְּ means “you”
feminine singular. אַתֶּם is masculine plural. אַתֵּנָּה is a feminine
plural form.',
      },
      {
        heading: '3. Third person',
        body:
          'הוּא means “he/it” masculine singular; הִיא means “she/it”
feminine singular. הֵם is a masculine plural form, and הֵנָּה is a feminine
plural form.',
      },
      {
        heading: '4. Pronouns may be omitted',
        body:
          'Hebrew verb forms often identify the subject through person,
gender and number. Therefore, an independent pronoun is not required in
every sentence. It may be used for emphasis, contrast or clarity.',
      },
      {
        heading: '5. Biblical example',
        body:
          'Deuteronomy 6:4 includes יְהוָה אֶחָד (“the LORD is one”). אֶחָד
is a masculine singular form agreeing with the masculine singular subject.',
      },
    ],
    examples: [
      'אֲנִי — I',
      'אָנֹכִי — I',
      'אַתָּה — you (masculine singular)',
      'אַתְּ — you (feminine singular)',
      'הוּא — he/it (masculine singular)',
      'הִיא — she/it (feminine singular)',
      'אֲנַחְנוּ — we',
      'הֵם — they (masculine plural)',
      'הֵנָּה — they (feminine plural)',
    ],
    note:
      'Pronoun forms and spelling can vary in the biblical corpus. Learn
the standard forms and pay attention to the pointing in the particular
verse.',
    questions: [
      {
        question: 'Which pronoun means “she” or “it” (feminine singular)?',
        options: ['הוּא', 'הִיא', 'אַתֶּם'],
        answer: 1,
        explanation: 'הִיא is the third-person feminine singular pronoun.',
      },
      {
        question: 'What does אֲנַחְנוּ mean?',
        options: ['I', 'You (feminine singular)', 'We'],
        answer: 2,
        explanation: 'אֲנַחְנוּ means “we”.',
      },
      {
        question: 'Why can a Hebrew sentence omit an independent subject
pronoun?',
        options: [
          'The verb form can identify the subject.',
          'Hebrew sentences never have subjects.',
          'Pronouns are always plural.',
        ],
        answer: 0,
        explanation:
          'Person, gender and number are often expressed in the verb form
itself.',
      },
    ],
  },

  {
    id: 7,
    title: 'Pronominal Suffixes on Nouns',
    subtitle: 'Expressing “my”, “his” and “their”',
    objective:
      'Recognise common possessive suffixes attached to nouns and interpret
them in context.',
    sections: [
      {
        heading: '1. What is a pronominal suffix?',
        body:
          'A pronominal suffix is a short form attached to another word.
When attached to a noun, it commonly expresses possession or relationship:
“my house”, “his house” or “their house”.',
      },
      {
        heading: '2. First-person singular',
        body:
          'The suffix ־ִי commonly expresses “my” when attached to a noun.
For example, רֹעִי in Psalm 23:1 means “my shepherd”.',
      },
      {
        heading: '3. Third-person masculine singular',
        body:
          'The suffix ־וֹ commonly expresses “his” or “its” on many noun
forms. For example, בֵּיתוֹ means “his house”. The precise form and vowel
pattern depend on the noun and its morphological class.',
      },
      {
        heading: '4. Plural possession',
        body:
          'Plural possessors are also expressed with suffixes. For example,
־ָם commonly represents “their” (masculine plural) on many forms. Suffix
forms vary according to the noun pattern.',
      },
      {
        heading: '5. Biblical example',
        body:
          'Psalm 23:1 reads יְהוָה רֹעִי לֹא אֶחְסָר — “The LORD is my
shepherd; I shall not lack.” The suffix ־ִי in רֹעִי expresses “my”.',
      },
    ],
    examples: [
      'רֹעֶה — shepherd',
      'רֹעִי — my shepherd (Psalm 23:1)',
      'סוּסִי — my horse (illustrative form)',
      'בֵּיתוֹ — his house (illustrative form)',
      'דְּבָרָם — their word (illustrative form)',
    ],
    note:
      'Possessive suffixes can change the vowel pattern of a noun. The
examples are common patterns, not a complete suffix paradigm. Always check
the noun class and the exact biblical form.',
    questions: [
      {
        question: 'What does the suffix ־ִי commonly express on a noun?',
        options: ['My', 'Their', 'You (plural)'],
        answer: 0,
        explanation:
          '־ִי commonly expresses first-person singular possession: “my”.',
      },
      {
        question: 'In רֹעִי, what does the suffix communicate?',
        options: ['Our', 'My', 'His'],
        answer: 1,
        explanation: 'רֹעִי means “my shepherd” in Psalm 23:1.',
      },
      {
        question: 'Why should suffix forms be learned with noun patterns?',
        options: [
          'The noun vowel pattern may change when a suffix is attached.',
          'Suffixes never attach to nouns.',
          'Every noun takes exactly the same vowels.',
        ],
        answer: 0,
        explanation:
          'Suffixation can affect the noun’s vowels and sometimes its form.'
,
      },
    ],
  },

  {
    id: 8,
    title: 'Prepositions and the Conjunction וְ',
    subtitle: 'Connecting words and expressing relationships',
    objective:
      'Identify common prepositions and the conjunction waw in biblical
sentences.',
    sections: [
      {
        heading: '1. Common prepositions',
        body:
          'בְּ commonly means “in”, “at” or “with”; לְ commonly means “to”
or “for”; מִן means “from”; אֶל means “to/toward”; עַל can mean “on”,
“over” or “concerning”. Context determines the best translation.',
      },
      {
        heading: '2. Inseparable prepositions',
        body:
          'בְּ, לְ and כְּ are commonly attached directly to the following
word. They are called inseparable prepositions. Their vowels may change in
certain environments, including before the definite article.',
      },
      {
        heading: '3. The conjunction וְ',
        body:
          'The prefix וְ commonly means “and”. It attaches to the following
word. Its vocalisation can vary according to the sound and grammatical
environment that follows.',
      },
      {
        heading: '4. The direct object marker אֵת',
        body:
          'אֵת often marks a definite direct object. It is not normally
translated as a separate English word. It must not be confused with other
forms that may look similar but have different functions.',
      },
      {
        heading: '5. Biblical example',
        body:
          'Genesis 1:1 contains בְּרֵאשִׁית, בָּרָא, אֱלֹהִים, אֵת,
הַשָּׁמַיִם, וְאֵת and הָאָרֶץ. In this verse, אֵת functions as a definite
direct-object marker.',
      },
    ],
    examples: [
      'בְּ — in, at, with',
      'לְ — to, for',
      'כְּ — like, as',
      'מִן — from',
      'אֶל — to, toward',
      'עַל — on, over, concerning',
      'וְ — and',
      'אֵת — definite direct-object marker',
    ],
    note:
      'Do not translate every preposition with one fixed English word.
Biblical Hebrew prepositions have ranges of meaning that depend on syntax
and context.',
    questions: [
      {
        question: 'Which prefix commonly means “and”?',
        options: ['וְ', 'מִן', 'אֶל'],
        answer: 0,
        explanation: 'וְ is the common conjunction “and”.',
      },
      {
        question: 'What is the common function of אֵת in Genesis 1:1?',
        options: [
          'It marks a definite direct object.',
          'It means “from”.',
          'It is the verb “created”.',
        ],
        answer: 0,
        explanation:
          'אֵת marks the definite direct objects הַשָּׁמַיִם and הָאָרֶץ.',
      },
      {
        question: 'Which group contains the three common inseparable
prepositions?',
        options: [
          'בְּ, לְ, כְּ',
          'מִן, אֶל, עַל',
          'הוּא, הִיא, הֵם',
        ],
        answer: 0,
        explanation:
          'בְּ, לְ and כְּ are commonly attached to the following word.',
      },
    ],
  },

  {
    id: 9,
    title: 'Guided Biblical Reading: Genesis 1:1–2',
    subtitle: 'Applying grammar to the Hebrew text',
    objective:
      'Analyse selected words from Genesis 1:1–2 by identifying nouns,
articles, prepositions, conjunctions and verb forms.',
    sections: [
      {
        heading: '1. Genesis 1:1 — Hebrew text',
        body:
          'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ׃',
      },
      {
        heading: '2. Word-by-word observations',
        body:
          'בְּרֵאשִׁית — commonly translated “in the beginning”; בָּרָא —
“he created” (Qal perfect, third masculine singular); אֱלֹהִים — “God”; אֵת
— definite direct-object marker; הַשָּׁמַיִם — “the heavens/sky”; וְאֵת —
“and” plus the object marker; הָאָרֶץ — “the earth/land”.',
      },
      {
        heading: '3. A note on אֱלֹהִים',
        body:
          'אֱלֹהִים has a plural-looking form, but when it refers to the
God of Israel it normally takes singular agreement. The verb בָּרָא is
singular. Form and syntactic agreement must both be considered.',
      },
      {
        heading: '4. Genesis 1:2 — Hebrew text',
        body:
          'וְהָאָרֶץ הָיְתָה תֹהוּ וָבֹהוּ וְחֹשֶׁךְ עַל־פְּנֵי תְהוֹם׃',
      },
      {
        heading: '5. Reading observations',
        body:
          'וְהָאָרֶץ — “and the earth”; הָיְתָה — “was” (Qal perfect, third
feminine singular); תֹהוּ וָבֹהוּ — a traditional expression often rendered
“formless and void”; חֹשֶׁךְ — “darkness”; עַל־פְּנֵי — “over the
face/surface of”; תְהוֹם — “the deep”. Notice the feminine singular form
הָיְתָה with the feminine subject הָאָרֶץ.',
      },
    ],
    examples: [
      'בָּרָא — he created (Genesis 1:1)',
      'הַשָּׁמַיִם — the heavens/sky (Genesis 1:1)',
      'הָאָרֶץ — the earth/land (Genesis 1:1)',
      'הָיְתָה — she/it was (Genesis 1:2)',
      'חֹשֶׁךְ — darkness (Genesis 1:2)',
    ],
    note:
      'The translation and syntax of בְּרֵאשִׁית in Genesis 1:1 have been
discussed extensively by scholars. This lesson teaches basic lexical and
morphological observations without claiming to settle every interpretive
question.',
    questions: [
      {
        question: 'What is the grammatical form of בָּרָא in Genesis 1:1?',
        options: [
          'Qal perfect, third masculine singular',
          'Qal imperfect, first plural',
          'A feminine noun',
        ],
        answer: 0,
        explanation:
          'בָּרָא is the Qal perfect 3ms form of the root ברא.',
      },
      {
        question: 'Why is אֱלֹהִים followed by the singular verb בָּרָא
here?',
        options: [
          'The word always means many gods.',
          'When referring to the God of Israel, it normally takes singular
agreement.',
          'The verb has no person or number.',
        ],
        answer: 1,
        explanation:
          'אֱלֹהִים has a plural form but normally takes singular agreement
in this reference.',
      },
      {
        question: 'What does הָיְתָה mean in Genesis 1:2?',
        options: ['He created', 'She/it was', 'They will build'],
        answer: 1,
        explanation:
          'הָיְתָה is a Qal perfect feminine singular form of היה.',
      },
    ],
  },

  {
    id: 10,
    title: 'B02 Comprehensive Assessment',
    subtitle: 'Demonstrating grammatical understanding',
    objective:
      'Integrate the principal B02 topics through grammatical recognition
and biblical interpretation.',
    sections: [
      {
        heading: '1. Assessment guidance',
        body:
          'Read each question carefully. Identify the Hebrew form before
choosing its meaning or grammatical function. Do not rely only on the
English translation.',
      },
      {
        heading: '2. Revision checklist',
        body:
          'Review noun gender; singular, plural and dual forms; the
definite article; adjective agreement; construct chains; independent
pronouns; noun suffixes; prepositions; conjunction waw; and the guided
reading of Genesis 1:1–2.',
      },
      {
        heading: '3. Academic standard',
        body:
          'A successful student should explain why a form has a particular
grammatical function, not merely memorise an English equivalent. Where a
form is irregular or context-dependent, state that limitation.',
      },
    ],
    examples: [
      'הַמֶּלֶךְ — the king',
      'בָּנִים — sons/children',
      'בֵּית הַמֶּלֶךְ — the house of the king',
      'הִיא — she/it',
      'רֹעִי — my shepherd',
      'וְ — and',
      'הָיְתָה — she/it was',
    ],
    note:
      'The assessment is formative. Review the explanation after each
answer and revisit the relevant lesson before proceeding.',
    questions: [
      {
        question:
          'Which phrase is a definite construct chain meaning “the house of
the king”?',
        options: [
          'הַבַּיִת מֶלֶךְ',
          'בֵּית הַמֶּלֶךְ',
          'מֶלֶךְ בֵּית',
        ],
        answer: 1,
        explanation:
          'בֵּית הַמֶּלֶךְ is a construct chain; the final noun is
definite.',
      },
      {
        question: 'Which form means “my shepherd” in Psalm 23:1?',
        options: ['רֹעִי', 'רֹעֶה', 'רֹעִים'],
        answer: 0,
        explanation:
          'רֹעִי contains the first-person singular suffix ־ִי.',
      },
      {
        question: 'Which statement about Hebrew adjectives is correct?',
        options: [
          'Attributive adjectives normally follow the noun and agree with
it.',
          'Adjectives never agree with nouns.',
          'Every adjective must be a verb.',
        ],
        answer: 0,
        explanation:
          'Attributive adjectives normally follow and agree with their
nouns.',
      },
      {
        question: 'Which word is the conjunction “and”?',
        options: ['וְ', 'אֵת', 'עַל'],
        answer: 0,
        explanation: 'וְ is the conjunction “and”.',
      },
      {
        question:
          'Which form is feminine singular for “she/it was”?',
        options: ['בָּרָא', 'הָיְתָה', 'הֵם'],
        answer: 1,
        explanation:
          'הָיְתָה is feminine singular, as used with הָאָרֶץ in Genesis
1:2.',
      },
    ],
  },
];

const COURSE_REFERENCES = [
  'Putnam, Frederic Clarke. A New Grammar of Biblical Hebrew. Sheffield
Phoenix Press, 2010.',
  'Joüon, Paul, and Takamitsu Muraoka. A Grammar of Biblical Hebrew.
Revised edition. Pontifical Biblical Institute, 2006.',
  'Arnold, Bill T., and John H. Choi. A Guide to Biblical Hebrew Syntax.
2nd edition. Cambridge University Press, 2018.',
  'Elliger, Karl, and Wilhelm Rudolph, editors. Biblia Hebraica
Stuttgartensia. Deutsche Bibelgesellschaft, 1997.',
  'Brown, Francis, S. R. Driver, and Charles A. Briggs. A Hebrew and
English Lexicon of the Old Testament. Clarendon Press, 1907.',
];

export default function BiblicalHebrewB02Screen() {
  const { colors } = useTheme();

  const [selectedLesson, setSelectedLesson] = useState(0);
  const [answers, setAnswers] = useState({});
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [showReferences, setShowReferences] = useState(false);

  const lesson = LESSONS[selectedLesson];

  // Completion is calculated from the saved answers.
  // A lesson is complete only when every answer is correct.
  const completedLessons = LESSONS
    .filter((item) =>
      item.questions.every(
        (question, index) =>
          answers[`${item.id}-${index}`] === question.answer
      )
    )
    .map((item) => item.id);

  const progress = completedLessons.length / LESSONS.length;

  const totalQuestions = LESSONS.reduce(
    (sum, item) => sum + item.questions.length,
    0
  );

  const palette = {
    background: colors.background,
    surface: colors.surface,
    primary: colors.burgundy,
    gold: colors.gold,
    text: colors.text || colors.burgundy,
    muted: colors.muted,
    border: colors.border,
    success: '#287A50',
    incorrect: '#B33A3A',
  };

  // Load this course's independent progress.
  useEffect(() => {
    let active = true;

    const loadProgress = async () => {
      try {
        const saved = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);

        if (saved) {
          const parsed = JSON.parse(saved);

          if (
            active &&
            parsed &&
            parsed.answers &&
            typeof parsed.answers === 'object' &&
            !Array.isArray(parsed.answers)
          ) {
            setAnswers(parsed.answers);
          }
        }
      } catch (error) {
        console.warn(
          'Unable to load Biblical Hebrew B02 progress:',
          error
        );
      } finally {
        if (active) {
          setProgressLoaded(true);
        }
      }
    };

    loadProgress();

    return () => {
      active = false;
    };
  }, []);

  // Save answers only after the initial progress load is complete.
  useEffect(() => {
    if (!progressLoaded) return;

    const saveProgress = async () => {
      try {
        await AsyncStorage.setItem(
          PROGRESS_STORAGE_KEY,
          JSON.stringify({ answers })
        );
      } catch (error) {
        console.warn(
          'Unable to save Biblical Hebrew B02 progress:',
          error
        );
      }
    };

    saveProgress();
  }, [answers, progressLoaded]);

  const handleAnswer = (questionPosition, optionIndex) => {
    const answerKey = `${lesson.id}-${questionPosition}`;

    setAnswers((previous) => ({
      ...previous,
      [answerKey]: optionIndex,
    }));
  };

  if (!progressLoaded) {
    return (
      <View
        style={[
          styles.loading,
          { backgroundColor: palette.background },
        ]}>
        <ActivityIndicator size="large" color={palette.gold} />
        <Text style={[styles.loadingText, { color: palette.muted }]}>
          Loading your Hebrew B02 progress...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: palette.background }}
      contentContainerStyle={styles.container}>

      {/* COURSE HEADER */}
      <View
        style={[
          styles.hero,
          {
            backgroundColor: palette.primary,
            borderColor: palette.gold,
          },
        ]}>
        <Text style={styles.eyebrow}>
          ABANTU FIDES · BIBLICAL HEBREW
        </Text>

        <Text style={styles.heroTitle}>
          B02 — Grammar and Reading
        </Text>

        <Text style={styles.heroSubtitle}>
          Faith. Knowledge. Wisdom.
        </Text>

        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>
            Course progress
          </Text>

          <Text style={styles.progressValue}>
            {completedLessons.length}/{LESSONS.length} lessons
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress * 100}%` },
            ]}
          />
        </View>

        <Text style={styles.progressPercent}>
          {Math.round(progress * 100)}% completed
        </Text>
      </View>

      {/* COURSE STATISTICS */}
      <View style={styles.statsRow}>
        <View
          style={[
            styles.statCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}>
          <Text style={[styles.statNumber, { color: palette.primary }]}>
            {LESSONS.length}
          </Text>
          <Text style={[styles.statLabel, { color: palette.muted }]}>
            Lessons
          </Text>
        </View>

        <View
          style={[
            styles.statCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}>
          <Text style={[styles.statNumber, { color: palette.primary }]}>
            {completedLessons.length}
          </Text>
          <Text style={[styles.statLabel, { color: palette.muted }]}>
            Completed
          </Text>
        </View>

        <View
          style={[
            styles.statCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}>
          <Text style={[styles.statNumber, { color: palette.primary }]}>
            {totalQuestions}
          </Text>
          <Text style={[styles.statLabel, { color: palette.muted }]}>
            Questions
          </Text>
        </View>
      </View>

      {/* LESSON LIST */}
      <Text style={[styles.sectionTitle, { color: palette.primary }]}>
        Course lessons
      </Text>

      {LESSONS.map((item, index) => {
        const isCompleted = completedLessons.includes(item.id);
        const isSelected = selectedLesson === index;

        return (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.85}
            onPress={() => setSelectedLesson(index)}
            style={[
              styles.lessonCard,
              {
                backgroundColor: palette.surface,
                borderColor: isSelected
                  ? palette.gold
                  : palette.border,
                borderWidth: isSelected ? 2 : 1,
              },
            ]}>
            <View style={styles.lessonCardTop}>
              <Text style={[styles.lessonNumber, { color: palette.gold }]}>
                LESSON {String(item.id).padStart(2, '0')}
              </Text>

              <Text
                style={[
                  styles.status,
                  {
                    color: isCompleted
                      ? palette.success
                      : palette.muted,
                  },
                ]}>
                {isCompleted ? '✓ Completed' : 'In progress'}
              </Text>
            </View>

            <Text style={[styles.lessonTitle, { color: palette.primary }]}>
              {item.title}
            </Text>

            <Text style={[styles.lessonSubtitle, { color: palette.muted }]}>
              {item.subtitle}
            </Text>
          </TouchableOpacity>
        );
      })}

      {/* SELECTED LESSON */}
      <View
        style={[
          styles.lessonContent,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
          },
        ]}>
        <Text style={[styles.lessonKicker, { color: palette.gold }]}>
          LESSON {String(lesson.id).padStart(2, '0')}
        </Text>

        <Text style={[styles.contentTitle, { color: palette.primary }]}>
          {lesson.title}
        </Text>

        <Text style={[styles.objective, { color: palette.muted }]}>
          Learning objective: {lesson.objective}
        </Text>

        {/* TEACHING SECTIONS */}
        {lesson.sections.map((section, index) => (
          <View
            key={`${lesson.id}-section-${index}`}
            style={styles.contentSection}>
            <Text style={[styles.subheading, { color: palette.primary }]}>
              {section.heading}
            </Text>

            <Text style={[styles.bodyText, { color: palette.text }]}>
              {section.body}
            </Text>
          </View>
        ))}

        {/* HEBREW EXAMPLES */}
        <Text style={[styles.subheading, { color: palette.primary }]}>
          Hebrew examples
        </Text>

        {lesson.examples.map((example, index) => (
          <View
            key={`${lesson.id}-example-${index}`}
            style={styles.exampleRow}>
            <Text style={[styles.bullet, { color: palette.gold }]}>
              ◆
            </Text>

            <Text style={[styles.exampleText, { color: palette.text }]}>
              {example}
            </Text>
          </View>
        ))}

        {/* ACADEMIC NOTE */}
        <View
          style={[
            styles.note,
            {
              backgroundColor: palette.background,
              borderLeftColor: palette.gold,
            },
          ]}>
          <Text style={[styles.noteTitle, { color: palette.primary }]}>
            Academic note
          </Text>

          <Text style={[styles.bodyText, { color: palette.text }]}>
            {lesson.note}
          </Text>
        </View>

        {/* KNOWLEDGE CHECK */}
        <Text style={[styles.subheading, { color: palette.primary }]}>
          Knowledge check
        </Text>

        <Text style={[styles.helperText, { color: palette.muted }]}>
          Answer every question correctly to complete this lesson.
        </Text>

        {lesson.questions.map((question, questionPosition) => {
          const answerKey = `${lesson.id}-${questionPosition}`;
          const selectedAnswer = answers[answerKey];
          const hasAnswered = selectedAnswer !== undefined;
          const isCorrect = selectedAnswer === question.answer;

          return (
            <View
              key={answerKey}
              style={[
                styles.questionCard,
                { borderColor: palette.border },
              ]}>
              <Text style={[styles.questionNumber, { color: palette.gold
}]}>
                QUESTION {questionPosition + 1}
              </Text>

              <Text style={[styles.questionText, { color: palette.text }]}>
                {question.question}
              </Text>

              {question.options.map((option, optionIndex) => {
                const isChosen = selectedAnswer === optionIndex;
                const isRightOption = question.answer === optionIndex;

                let optionBorder = palette.border;
                let optionBackground = palette.background;
                let optionTextColor = palette.text;

                if (isChosen && isCorrect) {
                  optionBorder = palette.success;
                  optionBackground = '#E7F3EA';
                  optionTextColor = palette.success;
                } else if (isChosen && !isCorrect) {
                  optionBorder = palette.incorrect;
                  optionBackground = '#F9E9E7';
                  optionTextColor = palette.incorrect;
                }

                return (
                  <TouchableOpacity
                    key={`${answerKey}-${optionIndex}`}
                    activeOpacity={0.8}
                    onPress={() =>
                      handleAnswer(questionPosition, optionIndex)
                    }
                    style={[
                      styles.option,
                      {
                        borderColor: optionBorder,
                        backgroundColor: optionBackground,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.optionText,
                        { color: optionTextColor },
                      ]}>
                      {String.fromCharCode(65 + optionIndex)}. {option}
                    </Text>

                    {hasAnswered && isRightOption ? (
                      <Text
                        style={{
                          color: palette.success,
                          fontWeight: 'bold',
                        }}>
                        ✓
                      </Text>
                    ) : null}
                  </TouchableOpacity>
                );
              })}

              {hasAnswered ? (
                <Text
                  style={[
                    styles.explanation,
                    {
                      color: isCorrect
                        ? palette.success
                        : palette.incorrect,
                    },
                  ]}>
                  {isCorrect ? 'Correct. ' : 'Not quite. '}
                  {question.explanation}
                </Text>
              ) : null}
            </View>
          );
        })}

        {/* LESSON COMPLETION */}
        {completedLessons.includes(lesson.id) ? (
          <View style={styles.completedBanner}>
            <Text style={styles.completedText}>
              ✓ Lesson completed successfully
            </Text>
          </View>
        ) : (
          <Text style={[styles.incompleteText, { color: palette.muted }]}>
            Complete all questions correctly to record this lesson as
completed.
          </Text>
        )}

        {/* LESSON NAVIGATION */}
        <View style={styles.navigation}>
          <TouchableOpacity
            disabled={selectedLesson === 0}
            onPress={() =>
              setSelectedLesson((value) => value - 1)
            }
            style={[
              styles.navButton,
              {
                backgroundColor:
                  selectedLesson === 0
                    ? palette.border
                    : palette.primary,
              },
            ]}>
            <Text style={styles.navButtonText}>
              Previous
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            disabled={selectedLesson === LESSONS.length - 1}
            onPress={() =>
              setSelectedLesson((value) => value + 1)
            }
            style={[
              styles.navButton,
              {
                backgroundColor:
                  selectedLesson === LESSONS.length - 1
                    ? palette.border
                    : palette.primary,
              },
            ]}>
            <Text style={styles.navButtonText}>
              Next lesson
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ACADEMIC REFERENCES */}
      <TouchableOpacity
        onPress={() => setShowReferences((value) => !value)}
        style={[
          styles.referenceToggle,
          {
            backgroundColor: palette.primary,
            borderColor: palette.gold,
          },
        ]}>
        <Text style={styles.referenceToggleText}>
          {showReferences
            ? 'Hide academic references'
            : 'View academic references'}
        </Text>
      </TouchableOpacity>

      {showReferences ? (
        <View
          style={[
            styles.referenceCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}>
          <Text style={[styles.subheading, { color: palette.primary }]}>
            Bibliography and primary text
          </Text>

          {COURSE_REFERENCES.map((reference, index) => (
            <Text
              key={`reference-${index}`}
              style={[styles.referenceText, { color: palette.text }]}>
              {index + 1}. {reference}
            </Text>
          ))}

          <Text style={[styles.referenceText, { color: palette.text }]}>
            Primary biblical passages: Genesis 1:1–10; Deuteronomy 6:4;
            Psalm 23:1. Hebrew wording follows the Masoretic Text.
          </Text>
        </View>
      ) : null}

      {/* COURSE COMPLETION */}
      {completedLessons.length === LESSONS.length ? (
        <View style={styles.courseComplete}>
          <Text style={styles.courseCompleteTitle}>
            B02 COURSE COMPLETED
          </Text>

          <Text style={styles.courseCompleteText}>
            You have completed all ten Biblical Hebrew B02 lessons.
            Review the grammatical explanations and biblical examples
            before advancing.
          </Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontFamily: FONTS.body,
  },
  container: {
    padding: 16,
    paddingBottom: 36,
  },
  hero: {
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 14,
  },
  eyebrow: {
    color: '#E9D8B5',
    fontSize: 10,
    letterSpacing: 1.2,
    fontWeight: 'bold',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontFamily: FONTS.heading,
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 12,
  },
  heroSubtitle: {
    color: '#E9D8B5',
    fontFamily: FONTS.body,
    marginTop: 5,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  progressLabel: {
    color: '#FFFFFF',
    fontFamily: FONTS.body,
    fontSize: 12,
  },
  progressValue: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  progressTrack: {
    height: 9,
    borderRadius: 10,
    backgroundColor: '#77515A',
    overflow: 'hidden',
    marginTop: 9,
  },
  progressFill: {
    height: '100%',
    borderRadius: 10,
    backgroundColor: '#D6B36E',
  },
  progressPercent: {
    color: '#FFFFFF',
    textAlign: 'right',
    fontSize: 11,
    marginTop: 6,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 22,
  },
  statCard: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 21,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 11,
    marginTop: 3,
  },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  lessonCard: {
    padding: 14,
    borderRadius: 13,
    marginBottom: 9,
  },
  lessonCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lessonNumber: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },
  status: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  lessonTitle: {
    fontFamily: FONTS.heading,
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 7,
  },
  lessonSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 12,
    marginTop: 4,
  },
  lessonContent: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
  },
  lessonKicker: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  contentTitle: {
    fontFamily: FONTS.heading,
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 6,
  },
  objective: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 9,
    marginBottom: 18,
  },
  contentSection: {
    marginBottom: 17,
  },
  subheading: {
    fontFamily: FONTS.heading,
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 7,
  },
  bodyText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
  },
  exampleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bullet: {
    fontSize: 9,
    marginRight: 9,
    marginTop: 4,
  },
  exampleText: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
  },
  note: {
    padding: 13,
    borderRadius: 10,
    borderLeftWidth: 4,
    marginTop: 15,
    marginBottom: 8,
  },
  noteTitle: {
    fontFamily: FONTS.heading,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  helperText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  questionCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    marginTop: 10,
  },
  questionNumber: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },
  questionText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: 'bold',
    lineHeight: 21,
    marginTop: 7,
    marginBottom: 10,
  },
  option: {
    borderWidth: 1,
    borderRadius: 9,
    padding: 11,
    marginTop: 7,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionText: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 18,
  },
  explanation: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 10,
  },
  completedBanner: {
    backgroundColor: '#E7F3EA',
    padding: 13,
    borderRadius: 10,
    marginTop: 17,
  },
  completedText: {
    color: '#21633F',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 13,
  },
  incompleteText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 16,
    textAlign: 'center',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 22,
  },
  navButton: {
    flex: 1,
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  navButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  referenceToggle: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  referenceToggleText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  referenceCard: {
    borderWidth: 1,
    borderRadius: 13,
    padding: 15,
    marginTop: 10,
  },
  referenceText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 9,
  },
  courseComplete: {
    backgroundColor: '#E7F3EA',
    borderRadius: 13,
    padding: 17,
    marginTop: 18,
  },
  courseCompleteTitle: {
    color: '#21633F',
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'center',
  },
  courseCompleteText: {
    color: '#28563D',
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
  },
});