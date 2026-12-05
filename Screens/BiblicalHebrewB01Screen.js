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

const PROGRESS_STORAGE_KEY =
  'ABANTU_FIDES_BIBLICAL_HEBREW_B01_PROGRESS';

const LESSONS = [
  {
    id: 1,
    title: 'The Hebrew Alphabet',
    subtitle: 'Learning the 22 consonant letters',
    objective:
      'Recognise the 22 consonant letters of Biblical Hebrew, their
traditional names, and their basic transliteration.',
    sections: [
      {
        heading: '1. The Hebrew writing system',
        body:
          'Biblical Hebrew is written from right to left. Its alphabet
contains 22 basic consonant letters. The traditional Hebrew script used in
printed biblical texts is commonly called square script. Hebrew letters
represent consonants; vowel signs are introduced separately in this course.'
,
      },
      {
        heading: '2. The 22 consonants',
        body:
          'Learn the letters in their traditional order. The
transliterations below are academic conventions, not a complete description
of every historical or modern pronunciation.',
      },
      {
        heading: '3. Letters that need special attention',
        body:
          'Several Hebrew letters represent sounds that do not have exact
equivalents in ordinary English. Aleph (א) and ayin (ע) historically
represented distinct consonants. Het (ח) is a guttural consonant. Tsade (צ)
is commonly transliterated ṣ. Shin and sin share one written letter (שׁ /
שׂ), distinguished by the position of a dot.',
      },
    ],
    alphabet: [
      ['א', 'Aleph', 'ʾ'],
      ['ב', 'Bet', 'b'],
      ['ג', 'Gimel', 'g'],
      ['ד', 'Dalet', 'd'],
      ['ה', 'He', 'h'],
      ['ו', 'Waw', 'w'],
      ['ז', 'Zayin', 'z'],
      ['ח', 'Het', 'ḥ'],
      ['ט', 'Tet', 'ṭ'],
      ['י', 'Yod', 'y'],
      ['כ', 'Kaf', 'k'],
      ['ל', 'Lamed', 'l'],
      ['מ', 'Mem', 'm'],
      ['נ', 'Nun', 'n'],
      ['ס', 'Samekh', 's'],
      ['ע', 'Ayin', 'ʿ'],
      ['פ', 'Pe', 'p'],
      ['צ', 'Tsade', 'ṣ'],
      ['ק', 'Qof', 'q'],
      ['ר', 'Resh', 'r'],
      ['שׁ', 'Shin', 'š'],
      ['שׂ', 'Sin', 'ś'],
      ['ת', 'Tav', 't'],
    ],
    examples: [
      {
        hebrew: 'אָב',
        transliteration: 'ʾāḇ',
        meaning: 'father',
        reference: 'Genesis 2:24',
      },
      {
        hebrew: 'אֵל',
        transliteration: 'ʾēl',
        meaning: 'God / god',
        reference: 'Common biblical vocabulary',
      },
      {
        hebrew: 'שָׁלוֹם',
        transliteration: 'šālôm',
        meaning: 'peace / well-being',
        reference: 'Common biblical vocabulary',
      },
    ],
    note:
      'There are 22 consonant letters, not 23. The chart displays both shin
and sin because שׁ and שׂ represent different consonantal values, although
they use the same base letter. Do not count them as two additional alphabet
letters.',
    questions: [
      {
        prompt: 'How many basic consonant letters are in the Hebrew
alphabet?',
        options: ['20', '22', '24', '26'],
        answer: 1,
        explanation:
          'The Hebrew alphabet contains 22 basic consonant letters.',
      },
      {
        prompt: 'In which direction is Hebrew normally written?',
        options: [
          'Left to right',
          'Top to bottom',
          'Right to left',
          'Bottom to top',
        ],
        answer: 2,
        explanation:
          'Biblical Hebrew is written and read from right to left.',
      },
      {
        prompt: 'Which letter is commonly transliterated as ḥ?',
        options: ['ח', 'ה', 'כ', 'ק'],
        answer: 0,
        explanation:
          'Het (ח) is conventionally transliterated ḥ.',
      },
    ],
  },

  {
    id: 2,
    title: 'The Five Final Forms',
    subtitle: 'Recognising letters at the end of words',
    objective:
      'Identify the five Hebrew letters that change their written shape at
the end of a word.',
    sections: [
      {
        heading: '1. What are final forms?',
        body:
          'Five Hebrew consonants have a special written form when they
occur at the end of a word. These are called final forms. They do not
represent five new consonants or new sounds. They are positional forms of
letters already learned.',
      },
      {
        heading: '2. The five pairs',
        body:
          'Mem becomes final mem (מ → ם). Nun becomes final nun (נ → ן).
Kaf becomes final kaf (כ → ך). Pe becomes final pe (פ → ף). Tsade becomes
final tsade (צ → ץ).',
      },
      {
        heading: '3. Reading final forms',
        body:
          'The final form is used at the end of a word, not merely at the
end of a syllable. You must recognise the final shape and connect it to its
ordinary form when reading vocabulary.',
      },
    ],
    finalForms: [
      ['כ', 'ך', 'Kaf', 'k / ḵ'],
      ['מ', 'ם', 'Mem', 'm'],
      ['נ', 'ן', 'Nun', 'n'],
      ['פ', 'ף', 'Pe', 'p / p̄'],
      ['צ', 'ץ', 'Tsade', 'ṣ'],
    ],
    examples: [
      {
        hebrew: 'מֶלֶךְ',
        transliteration: 'meleḵ',
        meaning: 'king',
        reference: 'Common biblical vocabulary',
      },
      {
        hebrew: 'יָמִים',
        transliteration: 'yāmîm',
        meaning: 'days',
        reference: 'Common biblical vocabulary',
      },
      {
        hebrew: 'אֶרֶץ',
        transliteration: 'ʾereṣ',
        meaning: 'land / earth',
        reference: 'Genesis 1:1',
      },
    ],
    note:
      'Final kaf (ך) is still kaf, final mem (ם) is still mem, and so on.
The shape changes because of position, not because the letter becomes a
different consonant.',
    questions: [
      {
        prompt: 'How many Hebrew letters have special final forms?',
        options: ['Three', 'Four', 'Five', 'Six'],
        answer: 2,
        explanation:
          'Five letters have special final forms.',
      },
      {
        prompt: 'Which is the final form of מ?',
        options: ['ן', 'ם', 'ך', 'ץ'],
        answer: 1,
        explanation:
          'Mem (מ) becomes final mem (ם).',
      },
      {
        prompt: 'Which ordinary letter corresponds to ץ?',
        options: ['צ', 'פ', 'כ', 'נ'],
        answer: 0,
        explanation:
          'Final tsade (ץ) corresponds to ordinary tsade (צ).',
      },
    ],
  },

  {
    id: 3,
    title: 'Letter Groups and Pronunciation',
    subtitle: 'Understanding important consonant groups',
    objective:
      'Recognise the Begadkephat letters, guttural letters, and the
distinction between shin and sin.',
    sections: [
      {
        heading: '1. The Begadkephat group',
        body:
          'Six letters form the traditional Begadkephat group: ב ג ד כ פ ת.
In the Masoretic pointing system, these letters may take a dagesh lene,
which historically distinguished stop-like pronunciations from softer
fricative pronunciations. The distinction is especially clear in בּ / ב and
כּ / כ in many teaching conventions.',
      },
      {
        heading: '2. The guttural letters',
        body:
          'The principal guttural letters are א, ה, ח and ע. Resh (ר)
sometimes shares certain grammatical behaviours with gutturals, but it is
not technically one of the four principal guttural letters. Gutturals
influence vowel patterns and generally resist doubling by dagesh forte.',
      },
      {
        heading: '3. Shin and sin',
        body:
          'The letter ש has two possible values. A dot on the upper right
gives shin (שׁ), transliterated š. A dot on the upper left gives sin (שׂ),
transliterated ś. The dot is essential for distinguishing these readings.',
      },
      {
        heading: '4. Pronunciation traditions',
        body:
          'Historical Hebrew pronunciation cannot be reduced to one modern
accent. This course uses a practical academic transliteration. Some modern
and traditional communities pronounce certain consonants differently. The
written Hebrew form and its grammatical function remain the primary
learning targets.',
      },
    ],
    examples: [
      {
        hebrew: 'בּ',
        transliteration: 'b',
        meaning: 'Bet with dagesh',
        reference: 'Consonant example',
      },
      {
        hebrew: 'ב',
        transliteration: 'ḇ',
        meaning: 'Bet without dagesh',
        reference: 'Consonant example',
      },
      {
        hebrew: 'שׁ',
        transliteration: 'š',
        meaning: 'Shin',
        reference: 'Consonant example',
      },
      {
        hebrew: 'שׂ',
        transliteration: 'ś',
        meaning: 'Sin',
        reference: 'Consonant example',
      },
    ],
    note:
      'Do not assume that every Begadkephat letter has a clearly different
sound in every modern Hebrew pronunciation tradition. The historical
distinction and the Masoretic grammatical rules are what matter for
Biblical Hebrew study.',
    questions: [
      {
        prompt: 'Which list contains the six Begadkephat letters?',
        options: [
          'א ה ח ע ר י',
          'ב ג ד כ פ ת',
          'מ נ ס צ ק ר',
          'א ב ג ד ה ו',
        ],
        answer: 1,
        explanation:
          'The six Begadkephat letters are ב ג ד כ פ ת.',
      },
      {
        prompt: 'Which group contains the four principal guttural letters?',
        options: [
          'א ה ח ע',
          'ב ג ד כ',
          'מ נ ס צ',
          'י כ ל מ',
        ],
        answer: 0,
        explanation:
          'The principal gutturals are aleph, he, het and ayin.',
      },
      {
        prompt: 'Where is the dot in shin (שׁ)?',
        options: [
          'Upper left',
          'Upper right',
          'Below the letter',
          'Inside the letter',
        ],
        answer: 1,
        explanation:
          'The dot on the upper right marks shin; upper left marks sin.',
      },
    ],
  },

  {
    id: 4,
    title: 'The Hebrew Vowel Points',
    subtitle: 'Learning the Masoretic niqqud system',
    objective:
      'Recognise the principal vowel signs and understand how they are
written with consonants.',
    sections: [
      {
        heading: '1. What is niqqud?',
        body:
          'Niqqud is the system of vowel points used in printed pointed
Hebrew. In the Masoretic tradition, these signs appear mainly below, above,
or inside consonants. They guide the reader in pronouncing the traditional
vocalisation of the consonantal text.',
      },
      {
        heading: '2. The principal vowel signs',
        body:
          'The common vowel signs include qamets (ָ), pataḥ (ַ), segol (ֶ),
tsere (ֵ), hireq (ִ), holam (ֹ), qibbuts (ֻ), and shureq (וּ). These signs
are associated with the broad vowel qualities a, e, i, o and u. Traditional
grammar also classifies vowels by length and historical development.',
      },
      {
        heading: '3. Reading consonant and vowel together',
        body:
          'Read the consonant together with its vowel sign. For example,
בָּ represents bā, בַּ represents ba, בֶּ represents be, בֵּ represents bē,
and בִּ represents bi. A vowel sign is read with the consonant to which it
belongs.',
      },
      {
        heading: '4. Vowel letters',
        body:
          'Some consonant letters can also help represent vowels. The
letters ו, י and ה may function as vowel letters, traditionally called
matres lectionis (“mothers of reading”). Their function must be understood
from the word and its spelling; they are not automatically vowels every
time they appear.',
      },
    ],
    vowels: [
      ['ָ', 'Qamets', 'ā / a'],
      ['ַ', 'Pataḥ', 'a'],
      ['ֶ', 'Segol', 'e'],
      ['ֵ', 'Tsere', 'ē'],
      ['ִ', 'Hireq', 'i'],
      ['ֹ', 'Holam', 'ō'],
      ['ֻ', 'Qibbuts', 'u'],
      ['וּ', 'Shureq', 'û'],
    ],
    examples: [
      {
        hebrew: 'בָּרָא',
        transliteration: 'bārāʾ',
        meaning: 'he created',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'אוֹר',
        transliteration: 'ʾôr',
        meaning: 'light',
        reference: 'Genesis 1:3',
      },
      {
        hebrew: 'רוּחַ',
        transliteration: 'rûaḥ',
        meaning: 'wind / spirit',
        reference: 'Genesis 1:2',
      },
    ],
    note:
      'The vowel signs are not separate consonant letters. Also,
traditional long and short vowel categories are not always equivalent to
modern differences in vowel duration. The course will distinguish vowel
quality, historical length and spelling rather than treating them as
identical.',
    questions: [
      {
        prompt: 'What is the Hebrew system of vowel points called?',
        options: ['Niqqud', 'Dagesh', 'Shewa', 'Maqqef'],
        answer: 0,
        explanation:
          'Niqqud is the system of vowel points.',
      },
      {
        prompt: 'Which sign is the hireq?',
        options: ['ָ', 'ֶ', 'ִ', 'ֹ'],
        answer: 2,
        explanation:
          'Hireq is the vowel point written ִ.',
      },
      {
        prompt: 'Which letters may function as vowel letters?',
        options: [
          'ב ג ד',
          'ו י ה',
          'מ נ ס',
          'א ח ע',
        ],
        answer: 1,
        explanation:
          'Waw, yod and he may function as matres lectionis.',
      },
    ],
  },

  {
    id: 5,
    title: 'Shewa and Reduced Vowels',
    subtitle: 'Understanding ְ and the hataf vowels',
    objective:
      'Distinguish vocal shewa from silent shewa and recognise the three
composite shewa signs.',
    sections: [
      {
        heading: '1. The shewa sign',
        body:
          'Shewa is written as two vertical dots below a consonant (ְ). It
has two major functions. Vocal shewa represents a very short vowel-like
sound, commonly represented as ə in academic transliteration. Silent shewa
indicates that the consonant closes a syllable and does not have its own
vowel sound.',
      },
      {
        heading: '2. Vocal shewa',
        body:
          'A vocal shewa is pronounced. One important introductory pattern
is shewa under the first consonant of a word, as in בְּרֵאשִׁית (bərēʾšît).
Other rules depend on syllable structure, neighbouring signs and
grammatical context.',
      },
      {
        heading: '3. Silent shewa',
        body:
          'A silent shewa marks a consonant without a following vowel sound
and commonly closes a syllable. For example, the final kaf in מֶלֶךְ has a
silent shewa. The consonant is pronounced, but the shewa itself is not a
separate vowel.',
      },
      {
        heading: '4. Composite shewa: hataf vowels',
        body:
          'The three composite shewa signs are hataf pataḥ (ֲ), hataf segol
(ֱ), and hataf qamets (ֳ). They are reduced vowels, commonly associated
with guttural consonants. Their vowel qualities are approximately a, e and
o respectively in the academic convention used here.',
      },
      {
        heading: '5. Do not guess from the sign alone',
        body:
          'Shewa classification requires attention to the position of the
sign, syllable structure and grammatical rules. A beginner should learn
common patterns first and consult a grammar when a word presents a more
complex case.',
      },
    ],
    examples: [
      {
        hebrew: 'בְּרֵאשִׁית',
        transliteration: 'bərēʾšît',
        meaning: 'in the beginning',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'מֶלֶךְ',
        transliteration: 'meleḵ',
        meaning: 'king',
        reference: 'Common biblical vocabulary',
      },
      {
        hebrew: 'חֲכָמִים',
        transliteration: 'ḥăḵāmîm',
        meaning: 'wise men',
        reference: 'Common biblical vocabulary',
      },
    ],
    note:
      'Shewa is not always pronounced as a full English “e”. Its vocal
realisation is short and may vary by tradition. Do not label every shewa
vocal or every shewa silent without examining its grammatical environment.',
    questions: [
      {
        prompt: 'Which sign represents shewa?',
        options: ['ִ', 'ְ', 'ֹ', 'ֻ'],
        answer: 1,
        explanation:
          'Shewa is written with two vertical dots below a consonant.',
      },
      {
        prompt: 'What does a silent shewa normally indicate?',
        options: [
          'A long vowel',
          'A consonant without its own vowel sound',
          'A doubled vowel',
          'A new consonant letter',
        ],
        answer: 1,
        explanation:
          'Silent shewa marks a consonant without a vowel sound and
commonly closes a syllable.',
      },
      {
        prompt: 'Which is the hataf segol sign?',
        options: ['ֲ', 'ֳ', 'ֱ', 'ְ'],
        answer: 2,
        explanation:
          'Hataf segol is written ֱ.',
      },
    ],
  },

  {
    id: 6,
    title: 'Syllables, Stress and Dagesh',
    subtitle: 'Understanding how Hebrew words are structured',
    objective:
      'Recognise basic syllable structure, word stress, dagesh lene and
dagesh forte.',
    sections: [
      {
        heading: '1. Hebrew syllables',
        body:
          'A Hebrew syllable normally contains one vowel nucleus. A
syllable may be open (ending in a vowel) or closed (ending in a consonant).
Shewa, vowel length and consonant behaviour all help determine syllable
division.',
      },
      {
        heading: '2. Word stress',
        body:
          'Many Biblical Hebrew words are stressed on the final syllable,
traditionally called milra. Others have penultimate stress, called milel.
The Masoretic accentuation system provides important information about
stress and the chanting and division of the biblical text.',
      },
      {
        heading: '3. Dagesh lene',
        body:
          'Dagesh lene is the dot placed in one of the six Begadkephat
letters. It marks the historically harder or stop-like pronunciation of
that consonant. Its distribution is connected to the beginning of a word or
the position after a closed syllable or pause.',
      },
      {
        heading: '4. Dagesh forte',
        body:
          'Dagesh forte marks consonant doubling. In academic
transliteration, the consonant is normally represented twice. It is
different from dagesh lene, which does not double the consonant. The
guttural letters generally resist dagesh forte, with some complex
exceptions in the Masoretic tradition.',
      },
      {
        heading: '5. A useful comparison',
        body:
          'In בָּרָא, the dot in the first bet is dagesh lene because it
begins the word. In a form such as אִשָּׁה, the dot in shin represents
dagesh forte and indicates doubling. The grammatical environment determines
the type of dagesh.',
      },
    ],
    examples: [
      {
        hebrew: 'בָּרָא',
        transliteration: 'bārāʾ',
        meaning: 'he created; initial bet with dagesh lene',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'אִשָּׁה',
        transliteration: 'ʾiššāh',
        meaning: 'woman / wife; dagesh forte in shin',
        reference: 'Genesis 2:22',
      },
      {
        hebrew: 'מִדְבָּר',
        transliteration: 'midbār',
        meaning: 'wilderness',
        reference: 'Common biblical vocabulary',
      },
    ],
    note:
      'A dot inside a letter is not automatically dagesh forte. It may be
dagesh lene, dagesh forte, or another related marking such as mappiq in
final he. Identify the letter and its grammatical environment before
deciding what the dot means.',
    questions: [
      {
        prompt: 'What does dagesh forte normally indicate?',
        options: [
          'A doubled consonant',
          'A silent vowel',
          'A final letter form',
          'A word boundary',
        ],
        answer: 0,
        explanation:
          'Dagesh forte marks consonant doubling.',
      },
      {
        prompt: 'Which group can take dagesh lene?',
        options: [
          'The four principal gutturals',
          'The six Begadkephat letters',
          'Only the vowels',
          'Only final forms',
        ],
        answer: 1,
        explanation:
          'Dagesh lene occurs in the six Begadkephat consonants.',
      },
      {
        prompt: 'What does an open syllable end in?',
        options: [
          'A consonant cluster',
          'A vowel',
          'A final letter only',
          'A silent shewa only',
        ],
        answer: 1,
        explanation:
          'An open syllable ends in a vowel.',
      },
    ],
  },

  {
    id: 7,
    title: 'Reading and Basic Biblical Vocabulary',
    subtitle: 'Applying the alphabet and vowel system',
    objective:
      'Read common pointed Hebrew words and connect their spelling with
basic biblical meanings.',
    sections: [
      {
        heading: '1. Read from right to left',
        body:
          'Start at the right-hand side of the Hebrew word. Identify each
consonant and its vowel signs, then combine them into syllables. Do not
read the letters from left to right as you might read English.',
      },
      {
        heading: '2. Recognise familiar vocabulary',
        body:
          'Biblical Hebrew vocabulary often appears in recurring passages
and expressions. Learn the consonantal root where possible, but remember
that the meaning of a word depends on its form and context.',
      },
      {
        heading: '3. Reading is more than transliteration',
        body:
          'Transliteration is a learning aid. The aim is to recognise and
read the Hebrew script directly, identify the word, and understand its
grammatical function in a sentence.',
      },
    ],
    examples: [
      {
        hebrew: 'אֱלֹהִים',
        transliteration: 'ʾĕlōhîm',
        meaning: 'God / gods',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'אָרֶץ',
        transliteration: 'ʾāreṣ',
        meaning: 'land / earth',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'שָׁמַיִם',
        transliteration: 'šāmayim',
        meaning: 'heavens / sky',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'אוֹר',
        transliteration: 'ʾôr',
        meaning: 'light',
        reference: 'Genesis 1:3',
      },
      {
        hebrew: 'יוֹם',
        transliteration: 'yôm',
        meaning: 'day',
        reference: 'Genesis 1:5',
      },
      {
        hebrew: 'מַיִם',
        transliteration: 'mayim',
        meaning: 'water',
        reference: 'Genesis 1:2',
      },
    ],
    note:
      'Some Hebrew words have more than one possible English translation.
For example, אֶרֶץ can mean earth, land or territory. Choose the meaning
that fits the passage rather than assuming that one English word always
represents it.',
    questions: [
      {
        prompt: 'What is the meaning of אוֹר?',
        options: ['Water', 'Light', 'Earth', 'King'],
        answer: 1,
        explanation:
          'אוֹר means light, as in Genesis 1:3.',
      },
      {
        prompt: 'Which Hebrew word means heavens or sky?',
        options: ['אָרֶץ', 'יוֹם', 'שָׁמַיִם', 'מַיִם'],
        answer: 2,
        explanation:
          'שָׁמַיִם means heavens or sky.',
      },
      {
        prompt: 'What is the meaning of יוֹם?',
        options: ['Day', 'Night', 'Light', 'Beginning'],
        answer: 0,
        explanation:
          'יוֹם means day.',
      },
    ],
  },

  {
    id: 8,
    title: 'Guided Biblical Reading: Genesis 1:1',
    subtitle: 'Reading the Hebrew creation account',
    objective:
      'Read Genesis 1:1 in pointed Hebrew and identify the basic meaning
and grammatical role of its words.',
    sections: [
      {
        heading: '1. The Hebrew text',
        body:
          'Read the verse from right to left. The text below presents the
traditional Masoretic vocalisation in a simplified display without the full
set of cantillation accents.',
        hebrew:
          'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ׃',
      },
      {
        heading: '2. Word-by-word reading',
        body:
          'בְּרֵאשִׁית — “in the beginning”. It contains the preposition
בְּ (“in”) and the noun רֵאשִׁית (“beginning”). Its exact syntactic
interpretation in Genesis 1:1 has been discussed by Hebrew grammarians and
translators.',
        hebrew: 'בְּרֵאשִׁית',
      },
      {
        heading: '3. The verb',
        body:
          'בָּרָא — “he created”. This is a Qal perfect, third-person
masculine singular form of the verb ברא. In this clause it expresses the
act of creating.',
        hebrew: 'בָּרָא',
      },
      {
        heading: '4. The subject',
        body:
          'אֱלֹהִים — “God” in this context. Its form is morphologically
plural, but in Genesis 1:1 it refers to the singular God of Israel. The
verb בָּרָא is singular, agreeing with the singular subject in this
sentence.',
        hebrew: 'אֱלֹהִים',
      },
      {
        heading: '5. The object marker and objects',
        body:
          'אֵת is the definite direct-object marker. It is normally not
translated into English. הַשָּׁמַיִם means “the heavens”. וְאֵת contains
the conjunction וְ (“and”) joined to the object marker. הָאָרֶץ means “the
earth”.',
        hebrew:
          'אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ',
      },
      {
        heading: '6. A careful translation',
        body:
          'A familiar English translation is: “In the beginning God created
the heavens and the earth.” This is a translation of the whole Hebrew
clause, not a mechanical one-word-for-one-word substitution.',
      },
    ],
    examples: [
      {
        hebrew: 'בְּרֵאשִׁית',
        transliteration: 'bərēʾšît',
        meaning: 'in the beginning',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'בָּרָא',
        transliteration: 'bārāʾ',
        meaning: 'he created',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'אֱלֹהִים',
        transliteration: 'ʾĕlōhîm',
        meaning: 'God',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'אֵת',
        transliteration: 'ʾēt',
        meaning: 'definite direct-object marker',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'הַשָּׁמַיִם',
        transliteration: 'haššāmayim',
        meaning: 'the heavens',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'וְאֵת',
        transliteration: 'wəʾēt',
        meaning: 'and [the object marker]',
        reference: 'Genesis 1:1',
      },
      {
        hebrew: 'הָאָרֶץ',
        transliteration: 'hāʾāreṣ',
        meaning: 'the earth',
        reference: 'Genesis 1:1',
      },
    ],
    note:
      'The form אֱלֹהִים must not be explained simply as “a plural word
meaning many gods” in this verse. Its morphology is plural in form, but its
referent and its verbal agreement here are singular. Also, the precise
syntax of בְּרֵאשִׁית is a matter of scholarly discussion; this lesson
teaches the familiar traditional translation while acknowledging the
grammatical question.',
    questions: [
      {
        prompt: 'Which word in Genesis 1:1 means “he created”?',
        options: ['אֱלֹהִים', 'בָּרָא', 'אֵת', 'הָאָרֶץ'],
        answer: 1,
        explanation:
          'בָּרָא is the Qal perfect third-person masculine singular of
ברא.',
      },
      {
        prompt: 'What is the function of אֵת in Genesis 1:1?',
        options: [
          'It means “God”',
          'It marks a definite direct object',
          'It means “beginning”',
          'It is the verb “created”',
        ],
        answer: 1,
        explanation:
          'אֵת marks the definite direct object and is normally not
translated.',
      },
      {
        prompt: 'What does הָאָרֶץ mean in this verse?',
        options: ['The heavens', 'The light', 'The earth', 'The beginning'],
        answer: 2,
        explanation:
          'הָאָרֶץ means the earth or land.',
      },
    ],
  },

  {
    id: 9,
    title: 'B01 Comprehensive Assessment',
    subtitle: 'Demonstrating your foundational Hebrew knowledge',
    objective:
      'Demonstrate understanding of the alphabet, final forms, consonant
groups, vowel points, shewa, dagesh, vocabulary and Genesis 1:1.',
    sections: [
      {
        heading: '1. Before you begin',
        body:
          'This assessment reviews the main concepts taught in B01. Read
each question carefully. You must answer every question correctly to mark
the assessment as completed. If you make a mistake, review the relevant
lesson and try again.',
      },
      {
        heading: '2. What this assessment measures',
        body:
          'You will be assessed on recognition of the Hebrew alphabet,
final forms, Begadkephat letters, gutturals, vowel points, shewa, dagesh
and the vocabulary and grammar of Genesis 1:1.',
      },
    ],
    examples: [
      {
        hebrew: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים',
        transliteration: 'bərēʾšît bārāʾ ʾĕlōhîm',
        meaning: 'In the beginning God created',
        reference: 'Genesis 1:1',
      },
    ],
    note:
      'Passing this assessment demonstrates completion of the B01
introductory material. It does not by itself demonstrate full reading
fluency or mastery of Biblical Hebrew grammar. Continued reading and later
grammatical study are necessary.',
    questions: [
      {
        prompt: 'How many consonant letters are in the Hebrew alphabet?',
        options: ['20', '22', '24', '26'],
        answer: 1,
        explanation:
          'The Hebrew alphabet contains 22 basic consonant letters.',
      },
      {
        prompt: 'Which is the final form of נ?',
        options: ['ך', 'ם', 'ן', 'ף'],
        answer: 2,
        explanation:
          'Nun (נ) becomes final nun (ן).',
      },
      {
        prompt: 'Which group contains the six Begadkephat letters?',
        options: [
          'א ה ח ע ר',
          'ב ג ד כ פ ת',
          'מ נ ס צ ק',
          'י ל מ נ ר',
        ],
        answer: 1,
        explanation:
          'The six Begadkephat letters are ב ג ד כ פ ת.',
      },
      {
        prompt: 'What is the name of the Hebrew vowel-pointing system?',
        options: ['Niqqud', 'Maqqef', 'Dagesh', 'Aleph-bet'],
        answer: 0,
        explanation:
          'Niqqud is the system of vowel points.',
      },
      {
        prompt: 'Which sign represents shewa?',
        options: ['ֶ', 'ְ', 'ִ', 'ָ'],
        answer: 1,
        explanation:
          'Shewa is written ְ.',
      },
      {
        prompt: 'What does dagesh forte indicate?',
        options: [
          'A doubled consonant',
          'A final letter',
          'A long vowel',
          'A word separator',
        ],
        answer: 0,
        explanation:
          'Dagesh forte indicates consonant doubling.',
      },
      {
        prompt: 'Which word means “light” in Genesis 1:3?',
        options: ['מַיִם', 'אוֹר', 'יוֹם', 'אָרֶץ'],
        answer: 1,
        explanation:
          'אוֹר means light.',
      },
      {
        prompt: 'What is the meaning of בָּרָא in Genesis 1:1?',
        options: [
          'God',
          'The heavens',
          'He created',
          'The earth',
        ],
        answer: 2,
        explanation:
          'בָּרָא means he created.',
      },
      {
        prompt: 'What is the function of אֵת in Genesis 1:1?',
        options: [
          'Definite direct-object marker',
          'Plural ending',
          'Verb ending',
          'Vowel point',
        ],
        answer: 0,
        explanation:
          'אֵת marks a definite direct object.',
      },
      {
        prompt: 'Which statement about אֱלֹהִים in Genesis 1:1 is correct?',
        options: [
          'It refers to many gods in this clause',
          'It is a verb',
          'It has a plural form but refers to the singular God here',
          'It means earth',
        ],
        answer: 2,
        explanation:
          'Its form is morphologically plural, but its referent and verbal
agreement are singular in this verse.',
      },
    ],
  },
];

export default function BiblicalHebrewB01Screen({ onBack }) {
  const { colors } = useTheme();

  const [selectedLesson, setSelectedLesson] = useState(null);
  const [answers, setAnswers] = useState({});
  const [completedLessons, setCompletedLessons] = useState([]);
  const [progressLoaded, setProgressLoaded] = useState(false);

  useEffect(() => {
    async function loadProgress() {
      try {
        const saved = await AsyncStorage.getItem(
          PROGRESS_STORAGE_KEY
        );

        if (saved) {
          const parsed = JSON.parse(saved);
          const savedAnswers = parsed.answers || {};

          const validCompleted = (parsed.completedLessons || []).filter(
            (lessonId) => {
              const lesson = LESSONS.find(
                (item) => item.id === lessonId
              );

              return (
                lesson &&
                lesson.questions.every(
                  (question, index) =>
                    savedAnswers[`${lessonId}-${index}`] ===
                    question.answer
                )
              );
            }
          );

          setAnswers(savedAnswers);
          setCompletedLessons(validCompleted);
        }
      } catch (error) {
        console.log('Biblical Hebrew B01 loading error:', error);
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
        console.log('Biblical Hebrew B01 saving error:', error);
      }
    }

    saveProgress();
  }, [answers, completedLessons, progressLoaded]);

  const currentLesson = selectedLesson
    ? LESSONS.find((lesson) => lesson.id === selectedLesson)
    : null;

  const questionKey = (lessonId, index) =>
    `${lessonId}-${index}`;

  const submitAnswer = (lessonId, questionIndex, optionIndex) => {
    const key = questionKey(lessonId, questionIndex);

    setAnswers((previous) => ({
      ...previous,
      [key]: optionIndex,
    }));

    const lesson = LESSONS.find(
      (item) => item.id === lessonId
    );

    const correctAnswer =
      lesson.questions[questionIndex].answer;

    if (optionIndex !== correctAnswer) {
      setCompletedLessons((previous) =>
        previous.filter((id) => id !== lessonId)
      );
    }
  };

  const lessonIsPassed = (lesson) =>
    lesson.questions.every(
      (question, index) =>
        answers[questionKey(lesson.id, index)] ===
        question.answer
    );

  const finishLesson = (lesson) => {
    if (!lessonIsPassed(lesson)) return;

    setCompletedLessons((previous) =>
      previous.includes(lesson.id)
        ? previous
        : [...previous, lesson.id]
    );
  };

  const goToLesson = (step) => {
    if (!currentLesson) return;

    const next = LESSONS.find(
      (lesson) => lesson.id === currentLesson.id + step
    );

    setSelectedLesson(next ? next.id : null);
  };

  const completedCount = completedLessons.length;
  const progress = Math.round(
    (completedCount / LESSONS.length) * 100
  );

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

  const renderHebrew = (value, size = 29) => (
    <Text
      style={[
        styles.hebrewText,
        {
          color: palette.text,
          fontSize: size,
        },
      ]}
    >
      {value}
    </Text>
  );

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
        ]}
      >
        <Text
          style={{
            color: palette.burgundy,
            fontWeight: '600',
          }}
        >
          ← {selectedLesson ? 'All lessons' : 'Back'}
        </Text>
      </TouchableOpacity>

      <Text style={[styles.brand, { color: palette.gold }]}>
        ABANTU FIDES
      </Text>

      <Text style={[styles.heading, { color: palette.burgundy }]}>
        Biblical Hebrew
      </Text>

      <Text style={[styles.subtitle, { color: palette.muted }]}>
        B01 — Foundational Level
      </Text>

      <Text style={[styles.hebrewTitle, { color: palette.text }]}>
        עִבְרִית מִקְרָאִית
      </Text>

      <Text style={[styles.smallText, { color: palette.muted }]}>
        Biblical Hebrew · Introductory Course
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
      ]}
    >
      <View style={styles.progressTop}>
        <Text style={[styles.cardTitle, { color: palette.text }]}>
          Your B01 learning progress
        </Text>

        <Text style={[styles.progressPercent, { color: palette.gold }]}>
          {progress}%
        </Text>
      </View>

      <View
        style={[
          styles.progressTrack,
          { backgroundColor: palette.border },
        ]}
      >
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

  const renderAlphabet = (letters) => (
    <View
      style={[
        styles.contentCard,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <Text style={[styles.contentHeading, { color: palette.burgundy }]}>
        Hebrew consonants
      </Text>

      <View style={styles.alphabetGrid}>
        {letters.map((letter, index) => (
          <View
            key={`letter-${index}`}
            style={[
              styles.alphabetItem,
              {
                backgroundColor: palette.background,
                borderColor: palette.border,
              },
            ]}
          >
            {renderHebrew(letter[0], 31)}

            <Text
              style={[
                styles.alphabetName,
                { color: palette.text },
              ]}
            >
              {letter[1]}
            </Text>

            <Text
              style={[
                styles.smallText,
                { color: palette.muted, textAlign: 'center' },
              ]}
            >
              {letter[2]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderFinalForms = (forms) => (
    <View
      style={[
        styles.contentCard,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <Text style={[styles.contentHeading, { color: palette.burgundy }]}>
        Ordinary and final forms
      </Text>

      {forms.map((form, index) => (
        <View
          key={`final-${index}`}
          style={[
            styles.finalFormRow,
            { borderBottomColor: palette.border },
          ]}
        >
          <View style={styles.finalFormLetters}>
            {renderHebrew(form[0], 30)}
            {renderHebrew('→', 20)}
            {renderHebrew(form[1], 30)}
          </View>

          <View style={styles.finalFormDetails}>
            <Text style={[styles.exampleMeaning, { color: palette.text }]}>
              {form[2]}
            </Text>

            <Text style={[styles.smallText, { color: palette.muted }]}>
              {form[3]}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderVowels = (vowels) => (
    <View
      style={[
        styles.contentCard,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <Text style={[styles.contentHeading, { color: palette.burgundy }]}>
        Principal vowel signs
      </Text>

      <View style={styles.vowelGrid}>
        {vowels.map((vowel, index) => (
          <View
            key={`vowel-${index}`}
            style={[
              styles.vowelItem,
              {
                backgroundColor: palette.background,
                borderColor: palette.border,
              },
            ]}
          >
            <Text style={[styles.vowelSymbol, { color: palette.burgundy }]}>
              {vowel[0]}
            </Text>

            <Text style={[styles.alphabetName, { color: palette.text }]}>
              {vowel[1]}
            </Text>

            <Text style={[styles.smallText, { color: palette.muted }]}>
              {vowel[2]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderLessonList = () => (
    <>
      <View style={styles.sectionHeading}>
        <Text style={[styles.sectionTitle, { color: palette.burgundy }]}>
          B01 Learning Pathway
        </Text>

        <Text style={[styles.smallText, { color: palette.muted }]}>
          Nine lessons · Learn and practise at your own pace.
        </Text>
      </View>

      {LESSONS.map((lesson) => {
        const isCompleted = completedLessons.includes(lesson.id);

        return (
          <TouchableOpacity
            key={lesson.id}
            onPress={() => setSelectedLesson(lesson.id)}
            style={[
              styles.lessonCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <View
              style={[
                styles.lessonNumber,
                {
                  backgroundColor: isCompleted
                    ? palette.correct
                    : palette.burgundy,
                },
              ]}
            >
              <Text style={styles.lessonNumberText}>
                {lesson.id}
              </Text>
            </View>

            <View style={styles.lessonDetails}>
              <Text style={[styles.lessonTitle, { color: palette.text }]}>
                {lesson.title}
              </Text>

              <Text
                style={[
                  styles.lessonSubtitle,
                  { color: palette.muted },
                ]}
              >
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
                ]}
              >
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

  const renderExamples = (examples) => (
    <View
      style={[
        styles.contentCard,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <Text style={[styles.contentHeading, { color: palette.burgundy }]}>
        Biblical Hebrew examples
      </Text>

      {examples.map((example, index) => (
        <View
          key={`example-${index}`}
          style={[
            styles.exampleRow,
            { borderBottomColor: palette.border },
          ]}
        >
          {renderHebrew(example.hebrew, 28)}

          <Text style={[styles.transliteration, { color: palette.gold }]}>
            {example.transliteration}
          </Text>

          <Text style={[styles.exampleMeaning, { color: palette.text }]}>
            {example.meaning}
          </Text>

          <Text style={[styles.smallText, { color: palette.muted }]}>
            {example.reference}
          </Text>
        </View>
      ))}
    </View>
  );

  const renderLessonContent = () => {
    if (!currentLesson) return null;

    const allCorrect = lessonIsPassed(currentLesson);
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
          ]}
        >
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
            key={`section-${index}`}
            style={[
              styles.contentCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <Text
              style={[
                styles.contentHeading,
                { color: palette.burgundy },
              ]}
            >
              {section.heading}
            </Text>

            <Text style={[styles.bodyText, { color: palette.text }]}>
              {section.body}
            </Text>

            {section.hebrew
              ? renderHebrew(section.hebrew, 29)
              : null}
          </View>
        ))}

        {currentLesson.alphabet
          ? renderAlphabet(currentLesson.alphabet)
          : null}

        {currentLesson.finalForms
          ? renderFinalForms(currentLesson.finalForms)
          : null}

        {currentLesson.vowels
          ? renderVowels(currentLesson.vowels)
          : null}

        {renderExamples(currentLesson.examples)}

        <View
          style={[
            styles.noteCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.gold,
            },
          ]}
        >
          <Text
            style={[
              styles.contentHeading,
              { color: palette.burgundy },
            ]}
          >
            Important academic note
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
          const key = questionKey(currentLesson.id, questionIndex);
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
              ]}
            >
              <Text
                style={[
                  styles.questionNumber,
                  { color: palette.gold },
                ]}
              >
                QUESTION {questionIndex + 1}
              </Text>

              <Text
                style={[
                  styles.questionText,
                  { color: palette.text },
                ]}
              >
                {question.prompt}
              </Text>

              {question.options.map((option, optionIndex) => {
                const isSelected = selectedAnswer === optionIndex;
                const isRight = optionIndex === question.answer;

                let optionBorder = palette.border;

                if (hasAnswered && isRight) {
                  optionBorder = palette.correct;
                } else if (isSelected && !isCorrect) {
                  optionBorder = palette.incorrect;
                }

                return (
                  <TouchableOpacity
                    key={`${key}-${optionIndex}`}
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
                        backgroundColor: isSelected
                          ? `${palette.gold}18`
                          : palette.background,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        { color: palette.text },
                      ]}
                    >
                      {String.fromCharCode(65 + optionIndex)}. {option}
                    </Text>

                    {hasAnswered && isRight ? (
                      <Text style={{ color: palette.correct }}>✓</Text>
                    ) : null}
                  </TouchableOpacity>
                );
              })}

              {hasAnswered ? (
                <Text
                  style={[
                    styles.feedback,
                    {
                      color: isCorrect
                        ? palette.correct
                        : palette.incorrect,
                    },
                  ]}
                >
                  {isCorrect ? 'Correct! ' : 'Not quite. '}
                  {question.explanation}
                </Text>
              ) : null}
            </View>
          );
        })}

        <TouchableOpacity
          disabled={!allCorrect}
          onPress={() => finishLesson(currentLesson)}
          style={[
            styles.primaryButton,
            {
              backgroundColor: allCorrect
                ? palette.burgundy
                : palette.muted,
            },
          ]}
        >
          <Text style={styles.primaryButtonText}>
            {isCompleted ? 'Lesson completed ✓' : 'Complete lesson'}
          </Text>
        </TouchableOpacity>

        {!allCorrect ? (
          <Text style={[styles.smallText, { color: palette.muted }]}>
            Answer all questions correctly to complete this lesson.
          </Text>
        ) : null}

        {isCompleted ? (
          <Text style={[styles.successText, { color: palette.correct }]}>
            Excellent work. This lesson is marked as completed.
          </Text>
        ) : null}

        <View style={styles.navigationRow}>
          <TouchableOpacity
            onPress={() => goToLesson(-1)}
            disabled={currentLesson.id === 1}
            style={[
              styles.secondaryButton,
              {
                borderColor: palette.border,
                opacity: currentLesson.id === 1 ? 0.4 : 1,
              },
            ]}
          >
            <Text style={{ color: palette.burgundy }}>
              ← Previous
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => goToLesson(1)}
            style={[
              styles.secondaryButton,
              { borderColor: palette.border },
            ]}
          >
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

  if (!progressLoaded) {
    return (
      <View
        style={[
          styles.loading,
          { backgroundColor: palette.background },
        ]}
      >
        <Text style={{ color: palette.burgundy }}>
          Loading Biblical Hebrew B01 progress...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: palette.background },
      ]}
      contentContainerStyle={styles.contentContainer}
    >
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
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  hebrewTitle: {
    fontSize: 27,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: 15,
    lineHeight: 43,
  },
  hebrewText: {
    writingDirection: 'rtl',
    textAlign: 'right',
    fontSize: 29,
    lineHeight: 48,
    marginTop: 8,
    marginBottom: 8,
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
  alphabetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  alphabetItem: {
    width: '23%',
    minHeight: 94,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 9,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alphabetName: {
    fontFamily: FONTS.body,
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 3,
  },
  finalFormRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    paddingVertical: 9,
  },
  finalFormLetters: {
    width: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  finalFormDetails: {
    flex: 1,
  },
  vowelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  vowelItem: {
    width: '31%',
    minHeight: 92,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 9,
    padding: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vowelSymbol: {
    fontSize: 31,
    lineHeight: 43,
    textAlign: 'center',
  },
  exampleRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  transliteration: {
    fontFamily: FONTS.body,
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 2,
  },
  exampleMeaning: {
    fontFamily: FONTS.body,
    fontSize: 14,
    marginTop: 3,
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