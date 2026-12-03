/**
 * ABANTU FIDES — Koine Greek B02 curriculum blueprint
 *
 * Purpose:
 * A standalone, content-first curriculum module for the second beginner
 * Koine Greek unit. It intentionally has no React Native dependencies and
 * is not yet wired into LanguagePathwayScreen.
 *
 * Academic note:
 * Forms are presented in a standard introductory Koine paradigm. Greek
 * pronunciation varied by period and region; the course should distinguish
 * spelling, morphology, and reconstructed pronunciation rather than imply
 * one universally certain ancient sound system.
 */

export const KOINE_GREEK_B02 = {
  id: 'B02',
  title: 'Greek Nouns, Articles, and Modifiers',
  level: 'Beginner — building on B01',
  description:
    'Develop the ability to recognize and interpret noun forms, the article, adjectives, pronouns, and common prepositional phrases in New Testament Greek.',
  prerequisites: [
    'Recognize the Greek alphabet and read simple words.',
    'Distinguish singular from plural.',
    'Recall the five Greek cases and their common functions.',
    'Recognize the present active indicative at an introductory level.',
  ],
  learningOutcomes: [
    'Identify the form and function of the Greek definite article.',
    'Recognize common first-, second-, and selected third-declension noun forms.',
    'Explain how adjectives agree with the nouns they modify.',
    'Recognize common personal and demonstrative pronouns in context.',
    'Interpret common prepositions by observing the case they govern.',
    'Use morphology and context together when translating short phrases.',
  ],
  lessons: [
    {
      id: 'B02-L01',
      title: 'The Greek Definite Article',
      objectives: [
        'Recognize the article in masculine, feminine, and neuter forms.',
        'Identify case and number from an article form.',
        'Understand that the article does more than simply translate English “the”.',
      ],
      sections: [
        {
          heading: 'What the article does',
          body:
            'The Greek definite article is declined. Its form changes according to gender, number, and case. It often corresponds to English “the”, but its use is not identical to English usage. Do not assume that every Greek article must be translated with a separate English word.',
        },
        {
          heading: 'Singular forms',
          body:
            'Masculine: nominative ὁ, genitive τοῦ, dative τῷ, accusative τόν. Feminine: nominative ἡ, genitive τῆς, dative τῇ, accusative τήν. Neuter: nominative  τό, genitive τοῦ, dative τῷ, accusative τό.',
        },
        {
          heading: 'Plural forms',
          body:
            'Masculine: nominative οἱ, genitive τῶν, dative τοῖς, accusative τούς. Feminine: nominative αἱ, genitive τῶν, dative ταῖς, accusative τάς. Neuter: nominative τά, genitive τῶν, dative τοῖς, accusative τά.',
        },
        {
          heading: 'A useful recognition rule',
          body:
            'The neuter nominative and accusative have the same form in both numbers. In the plural, neuter nominative and accusative commonly end in -α. Use agreement and sentence context to identify their role.',
        },
      ],
      examples: [
        { greek: 'ὁ λόγος', gloss: 'the word (masculine nominative singular)' },
        { greek: 'τοῦ θεοῦ', gloss: 'of God (masculine genitive singular)' },
        { greek: 'τῷ κυρίῳ', gloss: 'to / for the Lord (masculine dative singular)' },
        { greek: 'τὰ τέκνα', gloss: 'the children (neuter nominative or accusative plural)' },
      ],
      questions: [
        {
          question: 'Which form is the masculine nominative singular article?',
          options: ['ὁ', 'τῆς', 'τοῖς', 'τήν'],
          answer: 'ὁ',
          explanation: 'ὁ is the masculine nominative singular form.',
        },
        {
          question: 'Which case is represented by τοῦ in the phrase τοῦ θεοῦ?',
          options: ['Nominative', 'Genitive', 'Dative', 'Accusative'],
          answer: 'Genitive',
          explanation: 'τοῦ is the masculine or neuter genitive singular article.',
        },
        {
          question: 'What is a common feature of neuter nominative and accusative forms?',
          options: [
            'They are always different.',
            'They are identical in form.',
            'They occur only in the plural.',
            'They never take an article.',
          ],
          answer: 'They are identical in form.',
          explanation: 'Neuter nouns and their articles have the same nominative and accusative form.',
        },
      ],
    },
    {
      id: 'B02-L02',
      title: 'First-Declension Nouns',
      objectives: [
        'Recognize common first-declension feminine nouns.',
        'Identify case and number from familiar endings.',
        'Use the article to help identify a noun form.',
      ],
      sections: [
        {
          heading: 'The first declension',
          body:
            'Many first-declension nouns are feminine and have stems ending in alpha or eta. Their genitive singular commonly ends in -ης or -ας, while the dative singular commonly ends in -ῃ or -ᾳ. Learn each noun with its article and genitive form.',
        },
        {
          heading: 'A model noun: τιμή',
          body:
            'Singular: nominative τιμή, genitive τιμῆς, dative τιμῇ, accusative τιμήν. Plural: nominative τιμαί, genitive τιμῶν, dative τιμαῖς, accusative τιμάς.',
        },
        {
          heading: 'Why the genitive matters',
          body:
            'A dictionary commonly gives the nominative and genitive singular. The genitive helps identify the noun’s declension and stem. Do not identify a noun by its nominative ending alone.',
        },
      ],
      examples: [
        { greek: 'ἡ τιμή', gloss: 'the honour (nominative singular)' },
        { greek: 'τῆς τιμῆς', gloss: 'of the honour (genitive singular)' },
        { greek: 'τῇ τιμῇ', gloss: 'to / for the honour (dative singular)' },
        { greek: 'τὰς τιμάς', gloss: 'the honours (accusative plural)' },
      ],
      questions: [
        {
          question: 'What is the genitive singular of τιμή?',
          options: ['τιμήν', 'τιμῆς', 'τιμαί', 'τιμαῖς'],
          answer: 'τιμῆς',
          explanation: 'The genitive singular form is τιμῆς.',
        },
        {
          question: 'Which form is the dative singular?',
          options: ['τιμή', 'τιμῆς', 'τιμῇ', 'τιμάς'],
          answer: 'τιμῇ',
          explanation: 'The dative singular of τιμή is τιμῇ.',
        },
        {
          question: 'Why should a learner memorize the genitive singular?',
          options: [
            'It identifies the noun’s gender by itself in every case.',
            'It helps identify the declension and stem.',
            'It replaces the nominative in every sentence.',
            'It is always the plural form.',
          ],
          answer: 'It helps identify the declension and stem.',
          explanation: 'The genitive singular is an important dictionary form for identifying noun patterns.',
        },
      ],
    },
    {
      id: 'B02-L03',
      title: 'Second-Declension Nouns',
      objectives: [
        'Recognize common masculine and neuter second-declension nouns.',
        'Compare masculine and neuter nominative and accusative forms.',
        'Identify familiar case endings in short phrases.',
      ],
      sections: [
        {
          heading: 'Masculine model: λόγος',
          body:
            'Singular: nominative λόγος, genitive λόγου, dative λόγῳ, accusative λόγον. Plural: nominative λόγοι, genitive λόγων, dative λόγοις, accusative λόγους.',
        },
        {
          heading: 'Neuter model: δῶρον',
          body:
            'Singular: nominative δῶρον, genitive δώρου, dative δώρῳ, accusative δῶρον. Plural: nominative δῶρα, genitive δώρων, dative δώροις, accusative δῶρα.',
        },
        {
          heading: 'The neuter rule',
          body:
            'For neuter nouns, nominative and accusative forms are identical. In the second-declension plural, the nominative and accusative commonly end in -α. This is a form rule, not a guarantee that every neuter noun belongs to the second declension.',
        },
      ],
      examples: [
        { greek: 'ὁ λόγος', gloss: 'the word' },
        { greek: 'τοῦ λόγου', gloss: 'of the word' },
        { greek: 'τῷ λόγῳ', gloss: 'to / for the word' },
        { greek: 'τὰ δῶρα', gloss: 'the gifts (neuter nominative or accusative plural)' },
      ],
      questions: [
        {
          question: 'What is the genitive singular of λόγος?',
          options: ['λόγον', 'λόγῳ', 'λόγου', 'λόγοι'],
          answer: 'λόγου',
          explanation: 'λόγου is the genitive singular form.',
        },
        {
          question: 'Which is the nominative plural of λόγος?',
          options: ['λόγους', 'λόγοι', 'λόγων', 'λόγῳ'],
          answer: 'λόγοι',
          explanation: 'λόγοι is nominative plural; λόγους is accusative plural.',
        },
        {
          question: 'Which statement about δῶρα is correct?',
          options: [
            'It is genitive singular.',
            'It is neuter nominative or accusative plural.',
            'It is masculine dative plural.',
            'It is feminine accusative singular.',
          ],
          answer: 'It is neuter nominative or accusative plural.',
          explanation: 'Neuter second-declension nominative and accusative plural commonly end in -α.',
        },
      ],
    },
    {
      id: 'B02-L04',
      title: 'An Introduction to Third-Declension Nouns',
      objectives: [
        'Understand why third-declension stems may look different.',
        'Recognize selected forms of σάρξ.',
        'Use the genitive singular to help identify the stem.',
      ],
      sections: [
        {
          heading: 'A different pattern',
          body:
            'Third-declension nouns do not share one simple nominative ending. The nominative singular can conceal the stem, so the genitive singular is especially useful. Learn a noun’s article, nominative, and genitive together.',
        },
        {
          heading: 'A model example: σάρξ',
          body:
            'The noun σάρξ (“flesh”) has genitive singular σαρκός. The genitive reveals the stem σαρκ-. Selected forms: nominative singular σάρξ, genitive singular σαρκός, dative singular σαρκί, accusative singular σάρκα; nominative plural σάρκες, genitive plural σαρκῶν, dative plural σαρξί(ν), accusative plural σάρκας.',
        },
        {
          heading: 'Sound and spelling changes',
          body:
            'The nominative σάρξ reflects a spelling change where κ and ς combine as ξ. Do not assume that the final letter of the nominative is the unchanged stem. Compare the genitive and other forms.',
        },
      ],
      examples: [
        { greek: 'ἡ σάρξ', gloss: 'the flesh (nominative singular)' },
        { greek: 'τῆς σαρκός', gloss: 'of the flesh (genitive singular)' },
        { greek: 'τῇ σαρκί', gloss: 'to / for the flesh (dative singular)' },
      ],
      questions: [
        {
          question: 'Which form helps reveal the stem of σάρξ?',
          options: ['σάρξ', 'σαρκός', 'σάρκα', 'σάρκες'],
          answer: 'σαρκός',
          explanation: 'The genitive singular σαρκός reveals the stem σαρκ-.',
        },
        {
          question: 'What is the dative singular of σάρξ?',
          options: ['σάρκα', 'σάρκες', 'σαρκί', 'σαρκῶν'],
          answer: 'σαρκί',
          explanation: 'σαρκί is the dative singular.',
        },
        {
          question: 'Why is the nominative singular not always enough to identify a third-declension stem?',
          options: [
            'The nominative is never a real Greek form.',
            'The nominative may show spelling changes that hide the stem.',
            'Third-declension nouns have no genitive.',
            'All third-declension nouns are indeclinable.',
          ],
          answer: 'The nominative may show spelling changes that hide the stem.',
          explanation: 'The genitive singular often makes the stem clearer.',
        },
      ],
    },
    {
      id: 'B02-L05',
      title: 'Adjectives and Agreement',
      objectives: [
        'Recognize the three gender forms of a common adjective.',
        'Explain agreement in gender, number, and case.',
        'Distinguish attributive and predicate positions at an introductory level.',
      ],
      sections: [
        {
          heading: 'Agreement',
          body:
            'A Greek adjective normally agrees with the noun it modifies in gender, number, and case. Agreement does not mean that the adjective and noun must have identical endings; it means their grammatical features match.',
        },
        {
          heading: 'A model adjective: ἀγαθός',
          body:
            'The basic masculine, feminine, and neuter nominative singular forms are ἀγαθός, ἀγαθή, and ἀγαθόν (“good”). The adjective changes its ending to agree with the noun’s gender, number, and case.',
        },
        {
          heading: 'Attributive position',
          body:
            'An adjective in attributive position is closely associated with the noun, often appearing with the article, for example ὁ ἀγαθὸς λόγος (“the good word”). Word order and article placement matter; do not translate by word order alone.',
        },
        {
          heading: 'Predicate position',
          body:
            'An adjective in predicate position makes a statement about the noun, for example ἀγαθὸς ὁ λόγος or ὁ λόγος ἀγαθός (“the word is good”). The article and context help identify the construction.',
        },
      ],
      examples: [
        { greek: 'ὁ ἀγαθὸς λόγος', gloss: 'the good word (attributive position)' },
        { greek: 'ἡ ἀγαθὴ ὁδός', gloss: 'the good way (attributive position)' },
        { greek: 'τὸ ἀγαθὸν δῶρον', gloss: 'the good gift (attributive position)' },
      ],
      questions: [
        {
          question: 'In what features does an adjective normally agree with its noun?',
          options: [
            'Word order only',
            'Gender, number, and case',
            'Tense, voice, and mood',
            'Person and tense only',
          ],
          answer: 'Gender, number, and case',
          explanation: 'Adjectives normally agree with the nouns they modify in gender, number, and case.',
        },
        {
          question: 'Which is the neuter nominative singular form of ἀγαθός?',
          options: ['ἀγαθή', 'ἀγαθός', 'ἀγαθόν', 'ἀγαθοῖς'],
          answer: 'ἀγαθόν',
          explanation: 'ἀγαθόν is the neuter nominative singular form.',
        },
        {
          question: 'What does ὁ ἀγαθὸς λόγος mean?',
          options: ['The good word', 'Of the good word', 'To the good word', 'The words are good'],
          answer: 'The good word',
          explanation: 'The adjective is attributive and modifies λόγος.',
        },
      ],
    },
    {
      id: 'B02-L06',
      title: 'Pronouns and Prepositional Phrases',
      objectives: [
        'Recognize common personal pronouns.',
        'Recognize selected forms and uses of αὐτός.',
        'Identify the case governed by common prepositions.',
      ],
      sections: [
        {
          heading: 'Personal pronouns',
          body:
            'Common nominative personal pronouns include ἐγώ (“I”) and σύ (“you”, singular). Their forms change by case. Greek often omits a subject pronoun when the verb ending already identifies the person; an expressed pronoun may add emphasis or contrast.',
        },
        {
          heading: 'The pronoun αὐτός',
          body:
            'αὐτός can function as “he”, “she”, or “it” in appropriate contexts, and it can also mean “same” or “self” in particular constructions. Its meaning depends on grammatical position and context. Do not assign one English meaning to every occurrence.',
        },
        {
          heading: 'Prepositions govern cases',
          body:
            'A preposition is interpreted together with the case of its object. Common introductory patterns include ἐν + dative (“in” or “by”), εἰς + accusative (“into” or “to”), ἐκ / ἐξ + genitive (“out of” or “from”), and ἀπό + genitive (“from” or “away from”).',
        },
        {
          heading: 'A preposition with more than one case',
          body:
            'διά with the genitive commonly expresses “through” or “by means of”; διά with the accusative commonly expresses “because of”. πρός commonly takes the accusative in Koine and may express movement or orientation “toward”. Always check the construction and context.',
        },
      ],
      examples: [
        { greek: 'ἐν τῷ κόσμῳ', gloss: 'in the world (ἐν + dative)' },
        { greek: 'εἰς τὸν οἶκον', gloss: 'into the house (εἰς + accusative)' },
        { greek: 'ἐκ τοῦ κόσμου', gloss: 'out of the world (ἐκ + genitive)' },
        { greek: 'διὰ τοῦ λόγου', gloss: 'through the word (διά + genitive)' },
        { greek: 'διὰ τὴν ἀγάπην', gloss: 'because of the love (διά + accusative)' },
      ],
      questions: [
        {
          question: 'Which case normally follows ἐν in the introductory Koine pattern?',
          options: ['Nominative', 'Genitive', 'Dative', 'Accusative'],
          answer: 'Dative',
          explanation: 'ἐν normally takes the dative in Koine Greek.',
        },
        {
          question: 'Which phrase means “into the house”?',
          options: ['ἐν τῷ οἴκῳ', 'εἰς τὸν οἶκον', 'ἐκ τοῦ οἴκου', 'ἀπὸ τοῦ οἴκου'],
          answer: 'εἰς τὸν οἶκον',
          explanation: 'εἰς takes the accusative and commonly indicates movement into or toward.',
        },
        {
          question: 'What is a common meaning of διά with the genitive?',
          options: ['Because of', 'Through', 'Under', 'Without'],
          answer: 'Through',
          explanation: 'διά + genitive commonly expresses “through” or “by means of”.',
        },
      ],
    },
  ],
};

export default KOINE_GREEK_B02;
