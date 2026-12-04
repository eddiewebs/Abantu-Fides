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

const PROGRESS_STORAGE_KEY = 'ABANTU_FIDES_KOINE_B02_PROGRESS';

const LESSONS = [
  {
    id: 1,
    title: 'Greek Nouns and Gender',
    subtitle: 'Understanding nouns and grammatical gender',
    objective:
      'Identify Greek nouns and understand grammatical gender, number and
the dictionary form of a noun.',
    sections: [
      { heading: '1. Nouns and grammatical function', body: 'A noun names a person, place, object or concept. In Koine Greek, nouns have grammatical gender, number and case. These features help show how a noun relates to other words in a sentence.' },
      { heading: '2. The three grammatical genders', body: 'Greek nouns are masculine (ἀρσενικόν), feminine (θηλυκόν) or neuter (οὐδέτερον). Gender is a grammatical property and does not necessarily describe biological sex. Learn each noun with its article rather than guessing gender from its English meaning.' },
      { heading: '3. Number and dictionary forms', body: 'Greek nouns have singular and plural forms. Vocabulary is commonly learned from the nominative singular together with the genitive singular and article, for example ὁ λόγος, τοῦ λόγου. The genitive helps identify the noun’s declension pattern.' },
    ],
    examples: [
      'ὁ λόγος — the word (masculine nominative singular)',
      'ἡ γραφή — the writing / Scripture (feminine nominative singular)',
      'τὸ τέκνον — the child (neuter nominative singular)',
      'οἱ λόγοι — the words (masculine nominative plural)',
      'τὰ τέκνα — the children (neuter nominative plural)',
    ],
    note:
      'Grammatical gender does not always correspond to biological sex, and a noun ending alone is not always enough to identify gender. Memorise the article and genitive form with each vocabulary item. Identify case and number from the complete form and its sentence context.',
    questions: [
      {
        prompt: 'How many grammatical genders does Koine Greek have?',
        options: ['Two', 'Three', 'Four', 'Five'],
        answer: 1,
        explanation: 'Greek nouns have masculine, feminine and neuter
gender.',
      },
      {
        prompt: 'What is the grammatical gender of λόγος?',
        options: ['Feminine', 'Neuter', 'Masculine'],
        answer: 2,
        explanation: 'λόγος is masculine, as shown by ὁ λόγος.',
      },
      {
        prompt: 'Does grammatical gender always indicate biological sex?',
        options: ['Yes', 'No'],
        answer: 1,
        explanation: 'Grammatical gender is a grammatical category, not
necessarily biological sex.',
      },
    ],
  },
  {
    id: 2,
    title: 'The Definite Article',
    subtitle: 'Learning ὁ, ἡ and τό',
    objective:
      'Recognise the Greek definite article and understand how it agrees
with nouns in gender, number and case.',
    sections: [
      { heading: '1. The Greek definite article', body: 'The Greek definite article often corresponds to English “the”. Unlike English, it changes form according to gender, number and case. It is therefore an important grammatical signal.' },
      { heading: '2. Nominative singular forms', body: 'The masculine nominative singular article is ὁ, the feminine is ἡ, and the neuter is τό. Learn these forms with nouns: ὁ λόγος, ἡ γραφή and τὸ τέκνον.' },
      { heading: '3. Agreement with nouns', body: 'An article agrees with its noun in gender, number and case. For example, ὁ λόγος is masculine singular nominative, while αἱ γραφαί is feminine plural nominative. The article can help identify a noun’s grammatical form.' },
    ],
    examples: [
      'ὁ λόγος — the word (masculine nominative singular)',
      'ἡ γραφή — the writing (feminine nominative singular)',
      'τὸ τέκνον — the child (neuter nominative singular)',
      'οἱ λόγοι — the words (masculine nominative plural)',
      'αἱ γραφαί — the writings (feminine nominative plural)',
      'τὰ τέκνα — the children (neuter nominative plural)',
    ],
    note:
      'The forms ὁ, ἡ and τό are nominative singular forms, not the complete article system. Greek articles decline through the cases and numbers. Always check agreement in gender, number and case.',
    questions: [
      {
        prompt: 'Which is the masculine nominative singular article?',
        options: ['ἡ', 'ὁ', 'τό', 'αἱ'],
        answer: 1,
        explanation: 'ὁ is the masculine nominative singular article.',
      },
      {
        prompt: 'Which article appears with γραφή in the nominative
singular?',
        options: ['ὁ', 'τό', 'ἡ', 'οἱ'],
        answer: 2,
        explanation: 'ἡ γραφή is feminine singular.',
      },
      {
        prompt: 'What must an article agree with?',
        options: [
          'Only the meaning',
          'Gender, number and case',
          'Only the spelling',
          'The English translation',
        ],
        answer: 1,
        explanation: 'The article agrees with its noun in gender, number
and case.',
      },
    ],
  },
  {
    id: 3,
    title: 'First Declension Nouns',
    subtitle: 'Recognising common feminine noun patterns',
    objective:
      'Recognise common first-declension noun forms and understand how
their endings change.',
    sections: [
      { heading: '1. What is a declension?', body: 'A declension is the pattern by which a noun changes form for case and number. Koine Greek nouns are conventionally grouped into first, second and third declensions. The genitive singular is especially useful for identifying a noun’s pattern.' },
      { heading: '2. First-declension patterns', body: 'Many first-declension nouns are feminine and have nominative singular endings in -α or -η. Their genitive singular commonly ends in -ας or -ης, but the exact pattern depends on the noun and its stem.' },
      { heading: '3. The paradigm of γραφή', body: 'γραφή is a feminine first-declension noun. Its singular forms are ἡ γραφή (nominative), τῆς γραφῆς (genitive), τῇ γραφῇ (dative) and τὴν γραφήν (accusative). The article changes with the noun.' },
    ],
    examples: [
      'ἡ γραφή — the writing (nominative singular)',
      'τῆς γραφῆς — of the writing (genitive singular)',
      'τῇ γραφῇ — to / for the writing (dative singular)',
      'τὴν γραφήν — the writing (accusative singular)',
      'αἱ γραφαί — the writings (nominative plural)',
      'τῶν γραφῶν — of the writings (genitive plural)',
      'ταῖς γραφαῖς — to / for the writings (dative plural)',
      'τὰς γραφάς — the writings (accusative plural)',
    ],
    note:
      'These forms illustrate one common first-declension pattern, not every first-declension noun. Learn each noun’s complete paradigm and pay attention to accent and article. English prepositions are guides to common functions, not fixed meanings of Greek endings.',
    questions: [
      {
        prompt: 'Which noun is a common first-declension example?',
        options: ['λόγος', 'γραφή', 'τέκνον', 'ἔργον'],
        answer: 1,
        explanation: 'γραφή is a feminine first-declension noun.',
      },
      {
        prompt: 'What is the genitive singular of γραφή?',
        options: ['γραφῇ', 'γραφήν', 'γραφῆς', 'γραφαί'],
        answer: 2,
        explanation: 'The genitive singular is γραφῆς.',
      },
      {
        prompt: 'What does a declension describe?',
        options: [
          'How nouns change their forms',
          'How verbs express tense',
          'How accents are written',
          'How Greek letters are named',
        ],
        answer: 0,
        explanation: 'Declension describes the changing forms of nouns and
related words.',
      },
    ],
  },
  {
    id: 4,
    title: 'Second Declension Nouns',
    subtitle: 'Learning -ος and -ον noun patterns',
    objective:
      'Identify common second-declension masculine and neuter nouns and
recognise their case endings.',
    sections: [
      { heading: '1. Second-declension patterns', body: 'Many masculine second-declension nouns have nominative singular endings in -ος, while many neuter nouns end in -ον. These are common patterns; check the article and dictionary form rather than determining gender from an ending alone.' },
      { heading: '2. Masculine example: λόγος', body: 'λόγος (“word”) is a masculine second-declension noun. Its singular forms are ὁ λόγος (nominative), τοῦ λόγου (genitive), τῷ λόγῳ (dative) and τὸν λόγον (accusative).' },
      { heading: '3. Neuter example: τέκνον', body: 'τέκνον (“child”) is a neuter second-declension noun. Nominative and accusative forms are identical within the same number: τὸ τέκνον in the singular and τὰ τέκνα in the plural.' },
    ],
    examples: [
      'ὁ λόγος — the word (nominative singular)',
      'τοῦ λόγου — of the word (genitive singular)',
      'τῷ λόγῳ — to / for the word (dative singular)',
      'τὸν λόγον — the word (accusative singular)',
      'οἱ λόγοι — the words (nominative plural)',
      'τῶν λόγων — of the words (genitive plural)',
      'τὰ τέκνα — the children (neuter nominative or accusative plural)',
    ],
    note:
      'For neuter nouns, nominative and accusative forms are identical in both singular and plural. The neuter plural nominative and accusative commonly ends in -α. When forms are identical, use the article, agreement and sentence construction to identify their function.',
    questions: [
      {
        prompt: 'Which ending commonly identifies a masculine
second-declension nominative singular noun?',
        options: ['-ος', '-η', '-αι', '-ων'],
        answer: 0,
        explanation: 'Many masculine second-declension nouns end in -ος.',
      },
      {
        prompt: 'What is the genitive singular of λόγος?',
        options: ['λόγῳ', 'λόγον', 'λόγου', 'λόγοι'],
        answer: 2,
        explanation: 'The genitive singular is λόγου.',
      },
      {
        prompt: 'What is a characteristic of neuter nouns?',
        options: [
          'They have no plural',
          'Nominative and accusative forms are identical',
          'They are always feminine',
          'They never use articles',
        ],
        answer: 1,
        explanation: 'Neuter nominative and accusative forms are identical
in the same number.',
      },
    ],
  },
  {
    id: 5,
    title: 'The Nominative and Genitive Cases',
    subtitle: 'Understanding subjects and relationships',
    objective:
      'Identify the nominative and genitive cases and explain their common
functions.',
    sections: [
      { heading: '1. What is grammatical case?', body: 'Case marks the grammatical relationship of a noun, pronoun or article to other elements in a sentence. Koine Greek is traditionally taught with five cases: nominative, genitive, dative, accusative and vocative.' },
      { heading: '2. The nominative case', body: 'The nominative commonly marks the subject of a finite verb. It can also function as a predicate nominative with a linking verb. In ὁ λόγος ἐστὶν ἀληθής, ὁ λόγος is the nominative subject.' },
      { heading: '3. The genitive case', body: 'The genitive commonly expresses possession, source, relationship, description or other associations. In ἡ φωνὴ τοῦ θεοῦ (the voice of God), τοῦ θεοῦ is genitive. Its exact interpretation depends on construction and context.' },
      { heading: '4. The other cases', body: 'The dative commonly marks an indirect object, means or other relationships. The accusative commonly marks a direct object or extent. The vocative is used in direct address, as in κύριε (Lord!). B02 introduces the nominative, genitive, dative and accusative in its main lessons.' },
    ],
    examples: [
      'ὁ λόγος — the word (nominative singular)',
      'τοῦ λόγου — of the word (genitive singular)',
      'ἡ φωνὴ τοῦ θεοῦ — the voice of God (θεοῦ: genitive)',
      'ὁ δοῦλος τοῦ κυρίου — the servant of the Lord (κυρίου: genitive)',
      'κύριε — Lord! (vocative: direct address)',
    ],
    note:
      'Do not translate every genitive with “of”, every dative with “to” or “for”, or every accusative as a direct object. These are common introductory functions, not exhaustive definitions. Identify the grammatical form first, then interpret its function in context. The traditional five-case framework includes the vocative, whose forms sometimes overlap with other cases.',
    questions: [
      {
        prompt: 'Which case commonly marks the subject?',
        options: ['Genitive', 'Dative', 'Nominative', 'Accusative'],
        answer: 2,
        explanation: 'The nominative commonly marks the subject.',
      },
      {
        prompt: 'Which case commonly expresses possession or relationship?',
        options: ['Genitive', 'Nominative', 'Accusative', 'Vocative'],
        answer: 0,
        explanation: 'The genitive commonly expresses possession and other
relationships.',
      },
      {
        prompt: 'What is the case of τοῦ λόγου?',
        options: ['Nominative', 'Genitive', 'Dative', 'Accusative'],
        answer: 1,
        explanation: 'τοῦ λόγου is genitive singular.',
      },
    ],
  },
  {
    id: 6,
    title: 'The Dative and Accusative Cases',
    subtitle: 'Recognising recipients and direct objects',
    objective:
      'Understand common uses of the dative and accusative cases in Koine
Greek.',
    sections: [
      { heading: '1. The dative case', body: 'The dative commonly identifies the recipient or beneficiary of an action (indirect object). It can also express means or instrument and other relationships. Its precise function depends on the construction and context.' },
      { heading: '2. The accusative case', body: 'The accusative commonly marks the direct object: the person or thing directly affected by the action of a verb. It can also express extent, direction or other functions in particular constructions.' },
      { heading: '3. Distinguishing the two cases', body: 'Consider ὁ διδάσκαλος δίδωσιν τὸ βιβλίον τῷ μαθητῇ. The teacher is the subject (nominative), the book is the direct object (accusative), and the student is the recipient (dative). Examine endings and sentence context together.' },
    ],
    examples: [
      'τῷ θεῷ — to / for God (dative singular)',
      'τῷ λόγῳ — by / with the word (possible instrumental dative)',
      'τὸν λόγον — the word (accusative singular)',
      'βλέπω τὸν ἄνθρωπον — I see the man (accusative direct object)',
      'ὁ διδάσκαλος δίδωσιν τὸ βιβλίον τῷ μαθητῇ. — The teacher gives the book to the student.',
    ],
    note:
      'Do not assume that every dative means “to” or “for”, or that every accusative is a direct object. These are common introductory functions, not exhaustive definitions. Identify the grammatical form first, then interpret its function in context. τὸ βιβλίον is neuter and has the same form in the nominative and accusative singular; its role here is identified through sentence construction.',
    questions: [
      {
        prompt: 'Which case commonly marks an indirect object?',
        options: ['Nominative', 'Dative', 'Genitive', 'Vocative'],
        answer: 1,
        explanation: 'The dative commonly marks an indirect object.',
      },
      {
        prompt: 'Which case commonly marks a direct object?',
        options: ['Accusative', 'Nominative', 'Genitive', 'Dative'],
        answer: 0,
        explanation: 'The accusative commonly marks the direct object.',
      },
      {
        prompt: 'What is the case of τῷ θεῷ?',
        options: ['Nominative', 'Genitive', 'Dative', 'Accusative'],
        answer: 2,
        explanation: 'τῷ θεῷ is dative singular.',
      },
    ],
  },
  {
    id: 7,
    title: 'Greek Adjectives',
    subtitle: 'Describing nouns through agreement',
    objective:
      'Recognise adjectives and understand their agreement with nouns in
gender, number and case.',
    sections: [
      { heading: '1. What is an adjective?', body: 'An adjective describes or qualifies a noun. In Koine Greek, adjectives can function attributively, directly describing a noun, or predicatively, making a statement about a noun. Examples include ἀγαθός (good), ἀληθής (true) and ἅγιος (holy).' },
      { heading: '2. Agreement in gender, number and case', body: 'A Greek adjective normally agrees with the noun it modifies in gender, number and case. Its ending does not have to be identical to the noun ending. ὁ ἀγαθὸς λόγος is masculine singular nominative; ἡ ἀγαθὴ γραφή is feminine singular nominative; τὸ ἀγαθὸν τέκνον is neuter singular nominative.' },
      { heading: '3. Attributive position', body: 'An attributive adjective directly describes a noun. It commonly appears between the article and noun, as in ὁ ἀγαθὸς λόγος (the good word). It can also follow the noun when the article is repeated: ὁ λόγος ὁ ἀγαθός. The article pattern helps identify the construction.' },
      { heading: '4. Predicate position', body: 'A predicate adjective makes a statement about the noun. For example, ὁ λόγος ἀγαθός ἐστιν means “the word is good”. The adjective is not enclosed in the same attributive article pattern.' },
    ],
    examples: [
      'ὁ ἀγαθὸς λόγος — the good word (attributive position)',
      'ἡ ἀγαθὴ γραφή — the good writing (feminine agreement)',
      'τὸ ἀγαθὸν τέκνον — the good child (neuter agreement)',
      'ὁ λόγος ὁ ἀγαθός — the good word (second attributive position)',
      'ὁ λόγος ἀγαθός ἐστιν — the word is good (predicate position)',
    ],
    note:
      'Adjectives normally agree with their nouns in gender, number and case; their endings may differ from the noun endings. Their position in relation to the article helps distinguish attributive from predicate constructions. Examine the complete phrase rather than relying on word order alone.',
    questions: [
      {
        prompt: 'What does an adjective do?',
        options: [
          'Describes a noun',
          'Names a verb tense',
          'Marks punctuation',
          'Replaces every article',
        ],
        answer: 0,
        explanation: 'An adjective describes or identifies a noun.',
      },
      {
        prompt: 'An adjective normally agrees with its noun in which
features?',
        options: [
          'Tense and voice',
          'Gender, number and case',
          'Person and mood',
          'Spelling and accent only',
        ],
        answer: 1,
        explanation: 'Adjectives normally agree with nouns in gender,
number and case.',
      },
      {
        prompt: 'What does ἀγαθός mean?',
        options: ['Holy', 'Word', 'Good', 'Child'],
        answer: 2,
        explanation: 'ἀγαθός means good.',
      },
    ],
  },
  {
    id: 8,
    title: 'Basic Sentence Construction',
    subtitle: 'Putting nouns and grammar together',
    objective:
      'Analyse simple Koine Greek sentences using articles, nouns, cases
and adjectives.',
    sections: [
      { heading: '1. Greek word order', body: 'Greek word order is more flexible than English because case endings and agreement help identify grammatical relationships. Word order is not random: it can contribute emphasis, information structure and style. Do not assume that the first noun is always the subject.' },
      { heading: '2. Identify the grammatical roles', body: 'Begin by locating the verb. Then identify the nominative subject, any accusative direct object and any dative recipient or other complement. Check articles, noun endings, adjective agreement and the meaning of the verb together.' },
      { heading: '3. Analyse before translating', body: 'Identify each word’s form; determine its likely grammatical function; observe how the words relate; then express the sentence naturally in English. A good translation communicates the sentence meaning rather than mechanically replacing each Greek word with an English word.' },
      { heading: '4. A complete example', body: 'In ὁ διδάσκαλος δίδωσιν τὸ βιβλίον τῷ μαθητῇ, ὁ διδάσκαλος is the nominative subject, δίδωσιν is the verb, τὸ βιβλίον is the accusative direct object, and τῷ μαθητῇ is the dative recipient. The sentence means “The teacher gives the book to the student.”' },
    ],
    examples: [
      'ὁ ἄνθρωπος βλέπει τὸν λόγον. — The person sees the word.',
      'ὁ θεὸς ἀγαθός ἐστιν. — God is good.',
      'ἡ γραφὴ ἀληθής ἐστιν. — The writing is true.',
      'ὁ διδάσκαλος δίδωσιν τὸ βιβλίον τῷ μαθητῇ. — The teacher gives the book to the student.',
    ],
    note:
      'These are introductory sentences. Some Greek forms look identical across cases, and some verbs take complements that do not map neatly onto English. Use morphology, syntax, lexical meaning and context together. Do not translate solely by word order.',
    questions: [
      {
        prompt: 'In ὁ ἄνθρωπος βλέπει τὸν λόγον, which word is the subject?'
,
        options: ['βλέπει', 'τὸν λόγον', 'ὁ ἄνθρωπος', 'λόγον'],
        answer: 2,
        explanation: 'ὁ ἄνθρωπος is nominative and functions as the
subject.',
      },
      {
        prompt: 'In the same sentence, what is the direct object?',
        options: ['ὁ ἄνθρωπος', 'τὸν λόγον', 'βλέπει', 'ὁ'],
        answer: 1,
        explanation: 'τὸν λόγον is accusative and functions as the direct
object.',
      },
      {
        prompt: 'Why can Greek word order be flexible?',
        options: [
          'Greek has no grammar',
          'Case endings help show grammatical relationships',
          'Greek has no verbs',
          'All words mean the same thing',
        ],
        answer: 1,
        explanation: 'Case endings help identify the grammatical role of
words.',
      },
    ],
  },
  {
    id: 9,
    title: 'B02 Comprehensive Assessment',
    subtitle: 'Test your elementary Greek knowledge',
    objective:
      'Demonstrate understanding of nouns, gender, articles, declensions,
cases, adjectives and basic sentence construction.',
    sections: [
      { heading: '1. Assessment preparation', body: 'Review Lessons 1–8. Be prepared to identify noun gender and number, recognise article agreement, distinguish common first- and second-declension patterns, and identify the nominative, genitive, dative and accusative in context.' },
      { heading: '2. Demonstrate grammatical analysis', body: 'You should be able to identify a nominative subject, explain common genitive relationships, recognise a dative recipient, identify an accusative direct object, and explain adjective agreement and attributive or predicate position.' },
      { heading: '3. Translate with context', body: 'For a short sentence, identify the verb and the forms of nouns and articles before translating. Remember that case functions are not one-to-one English equivalents and that word order can contribute emphasis.' },
      { heading: '4. Progression to B03', body: 'B03 should build on this foundation with more extensive paradigms, third-declension patterns, verbal morphology, vocabulary development and guided reading. Completing this in-app assessment indicates progress through B02; it is not an accredited academic qualification.' },
    ],
    examples: [
      'Nominative: ὁ λόγος — the word',
      'Genitive: τοῦ λόγου — of the word',
      'Dative: τῷ λόγῳ — to / for the word',
      'Accusative: τὸν λόγον — the word (direct object)',
      'Adjective: ὁ ἀγαθὸς λόγος — the good word',
      'Predicate adjective: ὁ λόγος ἀγαθός ἐστιν — the word is good',
      'Vocative: κύριε — Lord! (direct address)',
    ],
    note:
      'This in-app assessment reviews selected B02 learning outcomes. It is not a formally accredited examination and does not award an official academic qualification. A correct score demonstrates performance on these questions, not complete mastery of every feature of Koine Greek grammar.',
    questions: [
      {
        prompt: 'Which case commonly marks the subject?',
        options: ['Accusative', 'Genitive', 'Nominative', 'Dative'],
        answer: 2,
        explanation: 'The nominative commonly marks the subject.',
      },
      {
        prompt: 'Which is the genitive singular of λόγος?',
        options: ['λόγῳ', 'λόγου', 'λόγον', 'λόγοι'],
        answer: 1,
        explanation: 'τοῦ λόγου is the genitive singular.',
      },
      {
        prompt: 'Which article is feminine nominative singular?',
        options: ['ὁ', 'τό', 'ἡ', 'οἱ'],
        answer: 2,
        explanation: 'ἡ is feminine nominative singular.',
      },
      {
        prompt: 'Which case commonly marks a direct object?',
        options: ['Nominative', 'Accusative', 'Genitive', 'Dative'],
        answer: 1,
        explanation: 'The accusative commonly marks a direct object.',
      },
      {
        prompt: 'What does ἀγαθός mean?',
        options: ['Word', 'Child', 'Good', 'Writing'],
        answer: 2,
        explanation: 'ἀγαθός means good.',
      },,
      {
        prompt: 'In ὁ διδάσκαλος δίδωσιν τὸ βιβλίον τῷ μαθητῇ, which word is the dative recipient?',
        options: ['ὁ διδάσκαλος', 'τὸ βιβλίον', 'τῷ μαθητῇ', 'δίδωσιν'],
        answer: 2,
        explanation: 'τῷ μαθητῇ is dative singular and identifies the recipient in this sentence.',
      },
      {
        prompt: 'Which case is used for direct address, as in κύριε?',
        options: ['Genitive', 'Vocative', 'Dative', 'Accusative'],
        answer: 1,
        explanation: 'κύριε is the vocative singular form used to address someone directly.',
      },
      {
        prompt: 'Which phrase places the adjective in predicate position?',
        options: ['ὁ ἀγαθὸς λόγος', 'ὁ λόγος ὁ ἀγαθός', 'ὁ λόγος ἀγαθός ἐστιν', 'τὸ ἀγαθὸν τέκνον'],
        answer: 2,
        explanation: 'In ὁ λόγος ἀγαθός ἐστιν, ἀγαθός makes a statement about the subject: the word is good.',
      },
      {
        prompt: 'Which statement about neuter nouns is correct?',
        options: ['They have no accusative case', 'Their nominative and accusative forms are identical within the same number', 'They are always plural', 'They never take an article'],
        answer: 1,
        explanation: 'Neuter nouns have identical nominative and accusative forms within the singular and within the plural.',
      },
      {
        prompt: 'What should guide the translation of a Greek noun when its case has several possible functions?',
        options: ['Its English spelling', 'Its position as the first word only', 'Morphology, syntax, lexical meaning and context', 'A fixed English preposition for every case'],
        answer: 2,
        explanation: 'Greek case functions must be interpreted through form, construction, lexical meaning and context.',
      }
    ],
  },
];

export default function KoineGreekB02Screen({ onBack }) {
  const { colors } = useTheme();

  const [selectedLesson, setSelectedLesson] = useState(null);
  const [answers, setAnswers] = useState({});
  const [completedLessons, setCompletedLessons] = useState([]);
  const [progressLoaded, setProgressLoaded] = useState(false);

  useEffect(() => {
    async function loadProgress() {
      try {
        const saved = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);

        if (saved) {
          const parsed = JSON.parse(saved);
          const savedAnswers = parsed.answers || {};
          const validCompleted = (parsed.completedLessons || []).filter((lessonId) => {
            const lesson = LESSONS.find((item) => item.id === lessonId);
            return lesson && lesson.questions.every(
              (question, index) => savedAnswers[`${lessonId}-${index}`] === question.answer
            );
          });
          setAnswers(savedAnswers);
          setCompletedLessons(validCompleted);
        }
      } catch (error) {
        console.log('B02 progress loading error:', error);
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
          JSON.stringify({ answers, completedLessons })
        );
      } catch (error) {
        console.log('B02 progress saving error:', error);
      }
    }

    saveProgress();
  }, [answers, completedLessons, progressLoaded]);

  const completedCount = completedLessons.length;
  const progress = Math.round((completedCount / LESSONS.length) * 100);

  const currentLesson = selectedLesson
    ? LESSONS.find((lesson) => lesson.id === selectedLesson)
    : null;

  const questionKey = (lessonId, index) => `${lessonId}-${index}`;

  const submitAnswer = (lessonId, questionIndex, optionIndex) => {
    const key = questionKey(lessonId, questionIndex);

    setAnswers((previous) => ({
      ...previous,
      [key]: optionIndex,
    }));

    const lesson = LESSONS.find(
      (item) => item.id === lessonId
    );

    const correctAnswer = lesson.questions[questionIndex].answer;

    if (optionIndex !== correctAnswer) {
      setCompletedLessons((previous) =>
        previous.filter((id) => id !== lessonId)
      );
    }
  };

  const lessonIsPassed = (lesson) =>
    lesson.questions.every(
      (question, index) =>
        answers[questionKey(lesson.id, index)] === question.answer
    );

  const finishLesson = (lesson) => {
    if (!lessonIsPassed(lesson)) return;

    setCompletedLessons((previous) =>
      previous.includes(lesson.id) ? previous : [...previous, lesson.id]
    );
  };

  const goToLesson = (step) => {
    if (!currentLesson) return;

    const next = LESSONS.find(
      (lesson) => lesson.id === currentLesson.id + step
    );

    setSelectedLesson(next ? next.id : null);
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
          if (selectedLesson) setSelectedLesson(null);
          else if (onBack) onBack();
        }}
        style={[styles.backButton, { borderColor: palette.border }]}
      >
        <Text style={{ color: palette.burgundy, fontWeight: '600' }}>
          ← {selectedLesson ? 'All lessons' : 'Back'}
        </Text>
      </TouchableOpacity>

      <Text style={[styles.brand, { color: palette.gold }]}>
        ABANTU FIDES
      </Text>
      <Text style={[styles.heading, { color: palette.burgundy }]}>
        Koine Greek
      </Text>
      <Text style={[styles.subtitle, { color: palette.muted }]}>
        B02 — Elementary Level
      </Text>
    </View>
  );

  const renderProgress = () => (
    <View
      style={[
        styles.progressCard,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <View style={styles.progressTop}>
        <Text style={[styles.cardTitle, { color: palette.text }]}>
          Your B02 learning progress
        </Text>
        <Text style={[styles.progressPercent, { color: palette.gold }]}>
          {progress}%
        </Text>
      </View>

      <View style={[styles.progressTrack, { backgroundColor: palette.border
}]}>
        <View
          style={[
            styles.progressFill,
            { backgroundColor: palette.gold, width: `${progress}%` },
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
          B02 Learning Pathway
        </Text>
        <Text style={[styles.smallText, { color: palette.muted }]}>
          All lessons are open. Learn at your own pace.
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
              { backgroundColor: palette.surface, borderColor:
palette.border },
            ]}
          >
            <View
              style={[
                styles.lessonNumber,
                { backgroundColor: isCompleted ? palette.correct :
palette.burgundy },
              ]}
            >
              <Text style={styles.lessonNumberText}>{lesson.id}</Text>
            </View>

            <View style={styles.lessonDetails}>
              <Text style={[styles.lessonTitle, { color: palette.text }]}>
                {lesson.title}
              </Text>
              <Text style={[styles.lessonSubtitle, { color: palette.muted
}]}>
                {lesson.subtitle}
              </Text>
              <Text
                style={[
                  styles.lessonStatus,
                  { color: isCompleted ? palette.correct : palette.gold },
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

  const renderLessonContent = () => {
    if (!currentLesson) return null;

    const allCorrect = lessonIsPassed(currentLesson);
    const isCompleted = completedLessons.includes(currentLesson.id);

    return (
      <>
        <View
          style={[
            styles.lessonIntro,
            { backgroundColor: palette.surface, borderColor: palette.border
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
              { backgroundColor: palette.surface, borderColor:
palette.border },
            ]}
          >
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
            { backgroundColor: palette.surface, borderColor: palette.border
},
          ]}
        >
          <Text style={[styles.contentHeading, { color: palette.burgundy
}]}>
            Greek examples
          </Text>
          {currentLesson.examples.map((example, index) => (
            <View
              key={`example-${index}`}
              style={[styles.exampleRow, { borderBottomColor:
palette.border }]}
            >
              <Text style={[styles.exampleText, { color: palette.text }]}>
                {example}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.noteCard,
            { backgroundColor: palette.surface, borderColor: palette.gold },
          ]}
        >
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
          const key = questionKey(currentLesson.id, questionIndex);
          const selectedAnswer = answers[key];
          const hasAnswered = selectedAnswer !== undefined;
          const isCorrect = selectedAnswer === question.answer;

          return (
            <View
              key={key}
              style={[
                styles.questionCard,
                { backgroundColor: palette.surface, borderColor:
palette.border },
              ]}
            >
              <Text style={[styles.questionNumber, { color: palette.gold
}]}>
                QUESTION {questionIndex + 1}
              </Text>
              <Text style={[styles.questionText, { color: palette.text }]}>
                {question.prompt}
              </Text>

              {question.options.map((option, optionIndex) => {
                const isSelected = selectedAnswer === optionIndex;
                const isRight = optionIndex === question.answer;

                let optionBorder = palette.border;
                if (hasAnswered && isRight) optionBorder = palette.correct;
                else if (isSelected && !isCorrect) optionBorder =
palette.incorrect;

                return (
                  <TouchableOpacity
                    key={`${key}-${optionIndex}`}
                    onPress={() =>
                      submitAnswer(currentLesson.id, questionIndex,
optionIndex)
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
                    <Text style={[styles.optionText, { color: palette.text
}]}>
                      {String.fromCharCode(65 + optionIndex)}. {option}
                    </Text>
                    {hasAnswered && isRight && (
                      <Text style={{ color: palette.correct }}>✓</Text>
                    )}
                  </TouchableOpacity>
                );
              })}

              {hasAnswered && (
                <Text
                  style={[
                    styles.feedback,
                    { color: isCorrect ? palette.correct :
palette.incorrect },
                  ]}
                >
                  {isCorrect ? 'Correct! ' : 'Not quite. '}
                  {question.explanation}
                </Text>
              )}
            </View>
          );
        })}

        <TouchableOpacity
          disabled={!allCorrect}
          onPress={() => finishLesson(currentLesson)}
          style={[
            styles.primaryButton,
            { backgroundColor: allCorrect ? palette.burgundy :
palette.muted },
          ]}
        >
          <Text style={styles.primaryButtonText}>
            {isCompleted ? 'Lesson completed ✓' : 'Complete lesson'}
          </Text>
        </TouchableOpacity>

        {!allCorrect && (
          <Text style={[styles.smallText, { color: palette.muted }]}>
            Answer all questions correctly to complete this lesson.
          </Text>
        )}

        {isCompleted && (
          <Text style={[styles.successText, { color: palette.correct }]}>
            Excellent work. This lesson is marked as completed.
          </Text>
        )}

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
            <Text style={{ color: palette.burgundy }}>← Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => goToLesson(1)}
            style={[styles.secondaryButton, { borderColor: palette.border
}]}
          >
            <Text style={{ color: palette.burgundy }}>
              {currentLesson.id === LESSONS.length ? 'Back to lessons' : 'Next
→'}
            </Text>
          </TouchableOpacity>
        </View>
      </>
    );
  };

  if (!progressLoaded) {
    return (
      <View style={[styles.loading, { backgroundColor: palette.background
}]}>
        <Text style={{ color: palette.burgundy }}>Loading B02 progress...</
Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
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
  container: { flex: 1 },
  contentContainer: { padding: 18, paddingBottom: 40 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { marginBottom: 20 },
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
  subtitle: { fontFamily: FONTS.body, fontSize: 14, marginTop: 5 },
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
  cardTitle: { fontFamily: FONTS.heading, fontSize: 16, fontWeight: 'bold'
},
  progressPercent: { fontSize: 18, fontWeight: 'bold' },
  progressTrack: {
    height: 8,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 13,
    marginBottom: 9,
  },
  progressFill: { height: '100%', borderRadius: 10 },
  smallText: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 18,
marginTop: 5 },
  sectionHeading: { marginBottom: 12 },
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
  lessonNumberText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  lessonDetails: { flex: 1 },
  lessonTitle: { fontFamily: FONTS.heading, fontSize: 15, fontWeight: 'bold'
},
  lessonSubtitle: { fontFamily: FONTS.body, fontSize: 12, marginTop: 4 },
  lessonStatus: { fontFamily: FONTS.body, fontSize: 11, fontWeight: 'bold',
marginTop: 7 },
  lessonIntro: { borderWidth: 1, borderRadius: 14, padding: 17,
marginBottom: 13 },
  lessonLabel: { fontSize: 11, fontWeight: 'bold', letterSpacing: 1.5 },
  lessonHeading: { fontFamily: FONTS.heading, fontSize: 23, fontWeight:
'bold', marginTop: 7 },
  contentCard: { borderWidth: 1, borderRadius: 13, padding: 16,
marginBottom: 12 },
  contentHeading: { fontFamily: FONTS.heading, fontSize: 16, fontWeight:
'bold', marginBottom: 9 },
  bodyText: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 23 },
  exampleRow: { paddingVertical: 9, borderBottomWidth: 1 },
  exampleText: { fontFamily: FONTS.body, fontSize: 15, lineHeight: 22 },
  noteCard: {
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  questionCard: { borderWidth: 1, borderRadius: 13, padding: 15, marginTop:
12 },
  questionNumber: { fontSize: 10, fontWeight: 'bold', letterSpacing: 1.2 },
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
  optionText: { fontFamily: FONTS.body, fontSize: 13, flex: 1, lineHeight:
19 },
  feedback: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 19,
marginTop: 7 },
  primaryButton: { padding: 15, borderRadius: 11, alignItems: 'center',
marginTop: 18 },
  primaryButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  successText: {
    fontFamily: FONTS.body,
    fontWeight: 'bold',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
  },
  navigationRow: { flexDirection: 'row', justifyContent: 'space-between',
marginTop: 20 },
  secondaryButton: { borderWidth: 1, borderRadius: 9, paddingVertical: 12,
paddingHorizontal: 16 },
  footer: { fontFamily: FONTS.body, fontSize: 11, textAlign: 'center',
marginTop: 30 },
});