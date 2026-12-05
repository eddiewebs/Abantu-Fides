import React, { useEffect, useState } from 'react';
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

const PROGRESS_STORAGE_KEY = 'ABANTU_FIDES_KOINE_B04_PROGRESS';

const makeLesson = (
  id, title, subtitle, objective, sections, examples, note, questions
) => ({
  id, title, subtitle, objective, sections, examples, note, questions,
});

const LESSONS = [
  makeLesson(1, 'Advanced Case Syntax', 'Interpreting case by grammatical
function and context', 'Analyse nominative, genitive, dative, accusative
and vocative forms within complete New Testament clauses.', [
    { heading: '1. Case is function, not merely translation', body: 'Case
marks the grammatical relationship of a noun, pronoun or article to other
words. A nominative commonly marks a subject or predicate nominative. A
genitive expresses several relationships, including possession, source and
description. A dative may express recipient, means or other relationships.
An accusative commonly marks a direct object, but it has additional uses. A
vocative marks direct address.' },
    { heading: '2. Predicate nominative in John 1:1', body: 'The clause καὶ
θεὸς ἦν ὁ λόγος means “and the Word was God” or, more literally, “and the
Word was divine” depending on the interpretive discussion. ὁ λόγος is the
articular nominative subject. θεός is an anarthrous predicate nominative
placed before the verb. The absence of the article does not automatically
make θεός indefinite. Syntax and context must be considered together.' },
    { heading: '3. A method for case analysis', body: 'First identify the
form and its article. Next identify agreement and the governing verb or
preposition. Then identify the phrase function. Finally translate the
clause in context. Do not assign a fixed English preposition to every
genitive or dative.' },
  ], [
    'John 1:1 — καὶ θεὸς ἦν ὁ λόγος — θεὸς: predicate nominative; ὁ λόγος:
subject.',
    'John 1:1 — πρὸς τὸν θεόν — τὸν θεόν: accusative after πρός.',
    'John 1:1 — ἐν ἀρχῇ — ἀρχῇ: dative after ἐν.',
  ], 'The grammatical label does not settle every theological or semantic
question. In John 1:1, distinguish the syntactic observation that θεός is a
predicate nominative from the separate interpretive discussion about its
force. Never argue that anarthrous automatically means “a god”.', [
    { prompt: 'In John 1:1, which phrase is the grammatical subject?',
options: ['θεὸς', 'ὁ λόγος', 'ἐν ἀρχῇ', 'πρὸς τὸν θεόν'], answer: 1,
explanation: 'ὁ λόγος is the articular nominative subject.' },
    { prompt: 'In πρὸς τὸν θεόν, what case follows πρός?', options: [
'Nominative', 'Genitive', 'Dative', 'Accusative'], answer: 3, explanation: 'In
this construction πρός takes the accusative.' },
    { prompt: 'Does an anarthrous predicate noun automatically mean
indefinite?', options: ['Yes, always', 'No; context and syntax matter', 'Only
in John', 'Only in poetry'], answer: 1, explanation: 'The absence of the
article does not by itself determine definiteness or qualitative force.' },
  ]),
  makeLesson(2, 'Advanced Genitive Constructions', 'Possession, source,
description and objective relationships', 'Recognise common genitive
relationships and avoid translating every genitive with “of”.', [
    { heading: '1. The genitive has several relationships', body: 'The
genitive can express possession, source, material, description, part-whole
relationships and other meanings. Grammar books also discuss subjective and
objective genitives. These labels describe relationships between the
genitive noun and the head noun; the surrounding context determines the
most likely interpretation.' },
    { heading: '2. Subjective and objective genitives', body: 'A subjective
genitive names the subject of an action implied by a noun. An objective
genitive names the object of that implied action. For example, “the love of
God” in English can mean God loves someone or someone loves God. Greek
syntax and the wider context must guide the decision.' },
    { heading: '3. Read the whole phrase', body: 'In Romans 1:1, εὐαγγέλιον
θεοῦ means “gospel of God”. The genitive θεοῦ is clear, but deciding
whether the relationship is source, possession or another closely related
sense requires interpretation. Do not force a narrow label when the context
does not settle it.' },
  ], [
    'Romans 1:1 — εὐαγγέλιον θεοῦ — θεοῦ: genitive dependent on εὐαγγέλιον.'
,
    'John 1:14 — δόξαν ὡς μονογενοῦς παρὰ πατρός — πατρός: genitive after
παρά.',
    'Romans 8:39 — ἀπὸ τῆς ἀγάπης τοῦ θεοῦ — τοῦ θεοῦ: genitive dependent
on ἀγάπης.',
  ], 'Genitive categories are analytical tools, not mechanical
translations. Some phrases allow more than one plausible nuance. State what
the form is, identify its syntactic relationship, and explain why your
contextual interpretation is preferable.', [
    { prompt: 'Which case is θεοῦ in εὐαγγέλιον θεοῦ?', options: [
'Nominative', 'Genitive', 'Dative', 'Accusative'], answer: 1,
explanation: 'θεοῦ
is genitive singular.' },
    { prompt: 'What is a subjective genitive?', options: ['The object of an
implied action', 'The subject of an implied action', 'A direct address', 'A
verb in the subjunctive'], answer: 1, explanation: 'A subjective genitive
represents the subject of the action implied by the head noun.' },
    { prompt: 'What should determine the interpretation of a genitive?',
options: ['One fixed English word', 'The noun ending alone', 'Syntax and
context', 'The length of the sentence'], answer: 2, explanation: 'The
construction and context guide the interpretation.' },
  ]),
  makeLesson(3, 'Prepositions and Their Cases', 'How prepositions shape
relationships in a clause', 'Identify prepositions, their governed cases
and the relationships they express in context.', [
    { heading: '1. Prepositions govern cases', body: 'A Greek preposition
normally governs a particular case or cases. The case contributes to the
relationship expressed by the prepositional phrase. Learn each preposition
together with its possible case patterns rather than memorising only one
English equivalent.' },
    { heading: '2. Examples from John 1:1', body: 'In ἐν ἀρχῇ, ἐν governs
the dative ἀρχῇ and expresses a temporal setting, “in the beginning”. In
πρὸς τὸν θεόν, πρός governs the accusative τὸν θεόν and expresses
relationship or orientation, “with God”. The preposition and its case must
be read together.' },
    { heading: '3. One preposition may have different meanings', body: 'διά
with the genitive commonly expresses means or agency, while διά with the
accusative commonly expresses cause or reason. ἐκ with the genitive often
expresses source or origin. These are common patterns, not substitutes for
contextual interpretation.' },
  ], [
    'John 1:1 — ἐν ἀρχῇ — ἐν + dative: temporal setting.',
    'John 1:1 — πρὸς τὸν θεόν — πρός + accusative: relationship or
orientation.',
    'John 1:3 — δι’ αὐτοῦ — διά + genitive: “through him”.',
    'John 1:12 — ἐκ θεοῦ ἐγεννήθησαν — ἐκ + genitive: source or origin.',
  ], 'Do not confuse a preposition with the case it governs. In δι’ αὐτοῦ,
the form αὐτοῦ is genitive because διά governs the genitive in this use. In
a different construction, the same preposition can govern another case and
express a different relationship.', [
    { prompt: 'Which case follows ἐν in ἐν ἀρχῇ?', options: ['Nominative',
'Genitive', 'Dative', 'Accusative'], answer: 2, explanation: 'ἐν governs
the dative here.' },
    { prompt: 'In δι’ αὐτοῦ, what case is αὐτοῦ?', options: ['Genitive',
'Dative', 'Accusative', 'Vocative'], answer: 0, explanation: 'διά with the
genitive expresses means or mediation in this phrase.' },
    { prompt: 'What is the best way to interpret a prepositional phrase?',
options: ['Ignore the case', 'Translate the preposition alone', 'Consider
preposition, case and context', 'Always use the first dictionary meaning'],
answer: 2, explanation: 'All three contribute to the meaning.' },
  ]),
  makeLesson(4, 'The Article and Substantival Constructions', 'When an
article turns another word into a noun phrase', 'Recognise substantival
articles and distinguish attributive, predicate and other article
constructions.', [
    { heading: '1. The article can make a phrase substantival', body: 'The
Greek article can accompany a noun, adjective, participle or other
expression. An article with an adjective or participle can create a noun
phrase meaning “the one who…” or “those who…”. The grammatical role is
determined by the complete sentence.' },
    { heading: '2. A biblical example', body: 'In Matthew 5:3, οἱ πτωχοὶ τῷ
πνεύματι means “the poor in spirit”. οἱ is the masculine nominative plural
article and πτωχοί is an adjective used substantivally. Together they form
a noun phrase.' },
    { heading: '3. Article position matters', body: 'An attributive
adjective commonly appears between the article and noun, or after the noun
with a repeated article. A predicate adjective commonly appears outside
those attributive patterns. These patterns are useful, but do not interpret
article position without considering the clause.' },
  ], [
    'Matthew 5:3 — οἱ πτωχοὶ τῷ πνεύματι — οἱ πτωχοί: “the poor”.',
    'John 1:1 — ὁ λόγος — article plus noun: “the Word”.',
    'John 3:16 — πᾶς ὁ πιστεύων — “everyone who believes”; articular
participial phrase.',
  ], 'The article does not have a single English translation in every
construction. Sometimes it marks a noun phrase, sometimes it identifies a
particular referent, and sometimes it participates in a larger grammatical
pattern.', [
    { prompt: 'In οἱ πτωχοί, what is πτωχοί?', options: ['A finite verb', 'An
adjective used substantivally', 'A preposition', 'An infinitive'], answer: 1,
explanation: 'The article and adjective form the noun phrase “the poor”.' },
    { prompt: 'What does πᾶς ὁ πιστεύων mean in John 3:16?', options:
['Everyone
who believes', 'The one who wrote', 'The one who sends', 'Every word'],
answer: 0, explanation: 'The articular participle identifies the person who
believes.' },
    { prompt: 'Should article position be interpreted without context?',
options: ['Yes', 'No'], answer: 1, explanation: 'Article patterns must be
interpreted in the full construction.' },
  ]),
  makeLesson(5, 'Pronouns and Reference', 'Tracing antecedents and
identifying what a pronoun refers to', 'Analyse personal, demonstrative and
relative pronouns by form, agreement and discourse reference.', [
    { heading: '1. Pronouns have form and reference', body: 'A pronoun has
grammatical features such as case, number and gender. Its referent is the
person or thing to which it points. The referent is often a nearby noun,
but it may be understood from the wider discourse.' },
    { heading: '2. Personal pronouns', body: 'Personal pronouns can refer
to participants already mentioned or understood. Their case is determined
by their grammatical role or governing construction. For example, αὐτοῦ in
δι’ αὐτοῦ in John 1:3 is genitive because it follows διά in this
construction.' },
    { heading: '3. Reference is not always nearest-word matching', body: 'A
pronoun may refer to an earlier noun phrase, a whole idea or a participant
known from the discourse. Check grammatical agreement, meaning and the
argument of the passage before assigning an antecedent.' },
  ], [
    'John 1:3 — πάντα δι’ αὐτοῦ ἐγένετο — αὐτοῦ: “him”, genitive singular.',
    'John 1:12 — ὅσοι δὲ ἔλαβον αὐτόν — αὐτόν: “him”, accusative singular.',
    'John 1:14 — ἐθεασάμεθα τὴν δόξαν αὐτοῦ — αὐτοῦ: “his”, genitive
singular.',
  ], 'A pronoun’s grammatical form and its referent are two different
questions. Identify the form first; then establish the referent from
grammar and discourse. Do not assume the nearest noun is always the
antecedent.', [
    { prompt: 'What case is αὐτοῦ in δι’ αὐτοῦ?', options: ['Nominative',
'Genitive', 'Dative', 'Accusative'], answer: 1, explanation: 'διά governs
the genitive in this construction.' },
    { prompt: 'What does antecedent mean?', options: ['The verb tense', 'The
noun or expression a pronoun refers to', 'The article ending', 'A
preposition'], answer: 1, explanation: 'An antecedent is the expression to
which a pronoun refers.' },
    { prompt: 'What should guide pronoun reference?', options: ['Nearest
word only', 'Letter count', 'Agreement, syntax and discourse', 'English
word order only'], answer: 2, explanation: 'Pronoun reference requires
grammatical and contextual analysis.' },
  ]),
  makeLesson(6, 'Relative Clauses', 'Understanding ὅς, ἥ, ὅ and their
clauses', 'Identify relative pronouns, antecedents and the grammatical
function of a relative pronoun inside its clause.', [
    { heading: '1. What is a relative clause?', body: 'A relative clause
modifies or identifies a noun or pronoun. It is commonly introduced by a
relative pronoun such as ὅς, ἥ or ὅ. The pronoun agrees with its antecedent
in gender and number, while its case is determined by its function inside
the relative clause.' },
    { heading: '2. Agreement and case', body: 'A relative pronoun may have
the same gender and number as its antecedent but a different case. The
antecedent supplies the reference; the relative clause supplies the
grammatical role. This distinction is essential when translating complex
sentences.' },
    { heading: '3. A reading method', body: 'Find the relative pronoun.
Locate its likely antecedent. Identify the pronoun’s case and its role
inside the relative clause. Then translate the relative clause and
reconnect it to the main clause.' },
  ], [
    'John 1:3 — ὃ γέγονεν — ὃ: neuter singular relative pronoun functioning
as the subject of γέγονεν in the commonly printed punctuation of this
clause.',
    'John 1:7 — οὗτος ἦλθεν εἰς μαρτυρίαν — read the surrounding context to
trace the referent of οὗτος.',
    'John 1:12 — ὅσοι δὲ ἔλαβον αὐτόν — ὅσοι: “as many as”; a relative
expression introducing a group.',
  ], 'John 1:3 has a well-known punctuation and clause-boundary discussion
around ὃ γέγονεν. This lesson follows the common punctuation in which ὃ is
read with the following clause. Do not build a major interpretation on
punctuation alone.', [
    { prompt: 'What does a relative clause normally do?', options: ['Modifies
or identifies a noun or pronoun', 'Always gives a command', 'Always
expresses possession', 'Replaces every finite verb'], answer: 0,
explanation: 'A relative clause commonly functions adjectivally.' },
    { prompt: 'What determines the case of a relative pronoun?', options: ['Its
antecedent only', 'Its function inside its own clause', 'The English
translation', 'The length of the clause'], answer: 1, explanation: 'The
relative pronoun’s case is determined by its role in the relative clause.'
},
    { prompt: 'What normally determines a relative pronoun’s gender and
number?', options: ['The antecedent', 'The following preposition only', 'The
verb mood', 'The English noun'], answer: 0, explanation: 'It normally
agrees with its antecedent in gender and number.' },
  ]),
  makeLesson(7, 'Adjectival and Substantival Participles', 'Reading
participles as modifiers and noun phrases', 'Distinguish adjectival and
substantival participles and parse their verbal and adjectival features.', [
    { heading: '1. The participle is both verbal and adjectival', body: 'A
Greek participle carries verbal features such as tense-form and voice, and
adjectival features such as case, number and gender. It may modify a noun,
function as a noun phrase, or express a circumstance related to a main
verb.' },
    { heading: '2. Adjectival participles', body: 'An adjectival participle
modifies a noun or pronoun. In John 1:29, ὁ αἴρων is “the one who takes
away”. The participle αἴρων is present active nominative masculine singular
and agrees with the article ὁ.' },
    { heading: '3. Substantival participles', body: 'A substantival
participle functions as a noun phrase. In John 3:16, πᾶς ὁ πιστεύων means
“everyone who believes”. The participle identifies a person by the action
expressed by the verb.' },
  ], [
    'John 1:29 — ὁ αἴρων τὴν ἁμαρτίαν τοῦ κόσμου — “the one taking away the
sin of the world”.',
    'John 3:16 — πᾶς ὁ πιστεύων — “everyone who believes”.',
    'John 1:12 — τοῖς πιστεύουσιν εἰς τὸ ὄνομα αὐτοῦ — “those who believe
in his name”.',
  ], 'A participle is not automatically translated with an English “-ing”
form. Its function may be adjectival, substantival or adverbial. Determine
the syntax before choosing an English rendering.', [
    { prompt: 'Which features does a participle share with an adjective?',
options: ['Person and mood', 'Case, number and gender', 'Only tense', 'Only
voice'], answer: 1, explanation: 'A participle declines for case, number
and gender.' },
    { prompt: 'In John 1:29, what is ὁ αἴρων?', options: ['An adjectival
participle phrase', 'An infinitive', 'A finite imperative', 'A
prepositional phrase'], answer: 0, explanation: 'It identifies the one who
takes away.' },
    { prompt: 'What does πᾶς ὁ πιστεύων mean?', options: ['Every
word', 'Everyone
who believes', 'The one who sends', 'The one who was written'], answer: 1,
explanation: 'The articular participle functions substantivally.' },
  ]),
  makeLesson(8, 'Adverbial Participles and the Genitive Absolute', 'Time,
cause, condition and accompanying action', 'Recognise common adverbial
participle functions and identify a genitive absolute construction.', [
    { heading: '1. Adverbial participles', body: 'An adverbial participle
modifies the main verbal idea by expressing a circumstance. Depending on
context, it may express time, cause, means, condition, concession or
accompanying action. The participle’s form alone does not determine which
relationship is intended.' },
    { heading: '2. The genitive absolute', body: 'A genitive absolute is a
participial construction whose participle and expressed subject are in the
genitive case and are grammatically independent of the main clause. It
commonly supplies a circumstance such as time or cause.' },
    { heading: '3. A New Testament example', body: 'Luke 8:49 contains ἔτι
αὐτοῦ λαλοῦντος, “while he was still speaking”. αὐτοῦ is genitive singular
and λαλοῦντος is a present active genitive masculine singular participle.
Together they form a genitive absolute.' },
  ], [
    'Luke 8:49 — ἔτι αὐτοῦ λαλοῦντος — “while he was still speaking”;
genitive absolute.',
    'Matthew 9:18 — ταῦτα αὐτοῦ λαλοῦντος — “while he was saying these
things”; genitive absolute.',
    'Matthew 28:19 — πορευθέντες — an attendant-circumstance participle
with an imperative in the commission.',
  ], 'Do not label every genitive participle a genitive absolute. The
construction requires a genitive participle with its own genitive subject
and no normal grammatical attachment to a noun in the main clause.', [
    { prompt: 'What two elements commonly form a genitive absolute?',
options: ['A nominative subject and infinitive', 'A genitive subject and
genitive participle', 'An article and adjective', 'A preposition and
accusative'], answer: 1, explanation: 'Both the subject and participle are
in the genitive and form an independent construction.' },
    { prompt: 'In Luke 8:49, what does ἔτι αὐτοῦ λαλοῦντος express?',
options: ['While he was still speaking', 'Because he had written', 'After
they departed', 'Although she believed'], answer: 0, explanation: 'The
construction is temporal in context.' },
    { prompt: 'Does a participle’s form alone determine its adverbial
meaning?', options: ['Yes', 'No, context is required'], answer: 1,
explanation: 'The context determines whether the participle is temporal,
causal, conditional and so on.' },
  ]),
  makeLesson(9, 'Infinitives and Articular Infinitives', 'Verbal nouns and
their syntactic roles', 'Parse infinitives and identify common articular
infinitive constructions in the New Testament.', [
    { heading: '1. The infinitive', body: 'The infinitive is a verbal noun.
It has verbal features, including voice and aspectual form, but it does not
carry person and number like a finite verb. It can function as a subject,
object, complement or part of a purpose, result or other construction.' },
    { heading: '2. The articular infinitive', body: 'An infinitive may be
preceded by the neuter article. The article gives the infinitive a more
clearly nominal construction and can combine with prepositions to express
relationships such as purpose, cause or time.' },
    { heading: '3. A biblical example', body: 'Romans 12:2 contains εἰς τὸ
δοκιμάζειν ὑμᾶς, commonly rendered “so that you may discern”. The article
τὸ accompanies the infinitive δοκιμάζειν, and εἰς contributes to the
purpose or intended-result construction.' },
  ], [
    'John 1:12 — τέκνα θεοῦ γενέσθαι — γενέσθαι: aorist middle infinitive
of γίνομαι.',
    'Romans 12:2 — εἰς τὸ δοκιμάζειν ὑμᾶς — articular infinitive
construction.',
    'Philippians 1:21 — τὸ ζῆν — articular infinitive, “to live / living”.',
  ], 'An infinitive has no person or number. Do not call γενέσθαι a
third-person verb: it is an aorist middle infinitive. Its subject, if
expressed, may be in the accusative in an accusative-and-infinitive
construction.', [
    { prompt: 'Which description fits an infinitive?', options: ['A finite
verb with person and number', 'A verbal noun', 'A noun with no verbal
features', 'A preposition'], answer: 1, explanation: 'An infinitive is a
verbal noun.' },
    { prompt: 'What is γενέσθαι in John 1:12?', options: ['Present active
indicative', 'Aorist middle infinitive', 'Perfect passive participle', 'Future
imperative'], answer: 1, explanation: 'γενέσθαι is the aorist middle
infinitive of γίνομαι.' },
    { prompt: 'What accompanies δοκιμάζειν in Romans 12:2?', options: ['The
article τὸ', 'The article ὁ', 'A vocative', 'A finite imperative'], answer:
0, explanation: 'εἰς τὸ δοκιμάζειν is an articular infinitive construction.'
},
  ]),
  makeLesson(10, 'Conditional Sentences', 'Understanding εἰ, ἐάν and the
logic of conditions', 'Identify the protasis and apodosis and interpret
common New Testament conditional patterns.', [
    { heading: '1. The two parts of a condition', body: 'A conditional
sentence contains a condition, traditionally called the protasis, and a
result or conclusion, called the apodosis. Greek uses different
combinations of particles and moods to present conditions. The grammatical
form helps describe how the writer presents the condition, but it should
not be reduced to a simplistic certainty scale.' },
    { heading: '2. ἐάν with the subjunctive', body: 'A common construction
uses ἐάν with the subjunctive to express a condition viewed as open or
prospective. The precise force depends on the context and the kind of
condition being expressed.' },
    { heading: '3. A biblical example', body: 'In 1 John 1:9, ἐὰν
ὁμολογῶμεν τὰς ἁμαρτίας ἡμῶν means “if we confess our sins”. ἐάν introduces
the condition, and ὁμολογῶμεν is present active subjunctive first-person
plural.' },
  ], [
    '1 John 1:9 — ἐὰν ὁμολογῶμεν τὰς ἁμαρτίας ἡμῶν — “if we confess our
sins”.',
    'John 15:7 — ἐὰν μείνητε ἐν ἐμοί — “if you remain in me”.',
    'Romans 10:9 — ἐὰν ὁμολογήσῃς — “if you confess”; aorist active
subjunctive, second singular.',
  ], 'Do not classify every ἐάν clause as identical. Examine the verb form,
the apodosis, the discourse setting and the author’s purpose. The
subjunctive does not simply mean “maybe”.', [
    { prompt: 'What is the protasis?', options: ['The condition clause', 'The
result clause', 'The main noun', 'The direct object'], answer: 0,
explanation: 'The protasis states the condition.' },
    { prompt: 'What mood follows ἐάν in the common conditional pattern?',
options: ['Indicative only', 'Subjunctive', 'Imperative only', 'Infinitive'],
answer: 1, explanation: 'ἐάν commonly introduces a condition with the
subjunctive.' },
    { prompt: 'What is ὁμολογῶμεν in 1 John 1:9?', options: ['Present
active subjunctive, first plural', 'Aorist passive indicative, third
singular', 'Perfect active participle', 'Present middle infinitive'],
answer: 0, explanation: 'The form is present active subjunctive,
first-person plural.' },
  ]),
  makeLesson(11, 'Purpose Clauses', 'Understanding ἵνα and the subjunctive',
'Recognise purpose clauses and analyse how dependent clauses express an
intended aim.', [
    { heading: '1. Purpose and intention', body: 'A purpose clause
expresses the aim or intention of an action. In New Testament Greek, ἵνα
followed by the subjunctive is a common way to express purpose. Depending
on context, ἵνα clauses can also function as content or complement clauses,
so the particle alone does not settle the syntax.' },
    { heading: '2. John 20:31', body: 'John 20:31 says that the signs have
been written ἵνα πιστεύητε, “so that you may believe”. πιστεύητε is present
active subjunctive, second-person plural. The clause expresses the stated
purpose of the written signs.' },
    { heading: '3. How to analyse the clause', body: 'Find ἵνα and its
verb. Identify the mood and person-number of the verb. Then ask what word
or action the clause depends on and whether the relationship is purpose,
content or another function.' },
  ], [
    'John 20:31 — ἵνα πιστεύητε — “so that you may believe”.',
    'John 3:16 — ἵνα πᾶς ὁ πιστεύων … ἔχῃ ζωὴν αἰώνιον — purpose clause.',
    'John 17:3 — ἵνα γινώσκωσιν σὲ — “that they may know you”.',
  ], 'The subjunctive is not a future tense. In John 20:31, πιστεύητε is
present active subjunctive. Translate the clause according to its syntactic
relationship and the context, not by mechanically replacing the subjunctive
with “may”.', [
    { prompt: 'What does a purpose clause express?', options: ['The
intended aim of an action', 'Only past time', 'Possession', 'Direct address'],
answer: 0, explanation: 'A purpose clause states the aim or intention.' },
    { prompt: 'Which verb follows ἵνα in John 20:31?', options: ['ἐγένετο',
'πιστεύητε', 'ἦν', 'τετέλεσται'], answer: 1, explanation: 'The text has ἵνα
πιστεύητε.' },
    { prompt: 'What is the mood of πιστεύητε?', options: ['Indicative',
'Imperative', 'Subjunctive', 'Optative'], answer: 2, explanation: 'πιστεύητε
is present active subjunctive.' },
  ]),
  makeLesson(12, 'Result and Content Clauses', 'ὥστε and ὅτι in sentence
relationships', 'Distinguish result clauses from content clauses and
identify the role of their dependent verbs.', [
    { heading: '1. Result clauses', body: 'A result clause expresses the
outcome of an action or situation. ὥστε can introduce a result construction
with an infinitive or an indicative. The form and context help determine
how the result is presented.' },
    { heading: '2. A result example', body: 'Matthew 8:24 includes ὥστε τὸ
πλοῖον καλύπτεσθαι ὑπὸ τῶν κυμάτων, “so that the boat was being covered by
the waves”. καλύπτεσθαι is a present middle/passive infinitive, passive in
meaning here.' },
    { heading: '3. Content clauses with ὅτι', body: 'A content clause
supplies the content of what someone says, knows, believes or perceives. In
John 11:27, πεπίστευκα ὅτι σὺ εἶ ὁ χριστός means “I have believed that you
are the Christ”. The ὅτι clause supplies the content of the belief.' },
  ], [
    'Matthew 8:24 — ὥστε τὸ πλοῖον καλύπτεσθαι — result construction with
infinitive.',
    'John 11:27 — πεπίστευκα ὅτι σὺ εἶ ὁ χριστός — content clause.',
    'John 3:2 — οἴδαμεν ὅτι ἀπὸ θεοῦ ἐλήλυθας — “we know that you have come
from God”.',
  ], 'Do not translate every ὅτι as “because”. It can introduce a content
clause (“that”) or a causal clause (“because”). Determine its function from
the governing expression and the sentence logic.', [
    { prompt: 'What does a result clause express?', options: ['The outcome
of an action', 'The owner of a noun', 'A direct command', 'A word’s gender'],
answer: 0, explanation: 'A result clause states the outcome or consequence.'
},
    { prompt: 'What does ὅτι introduce in John 11:27?', options: ['A
content clause', 'A vocative phrase', 'A genitive absolute', 'An imperative'],
answer: 0, explanation: 'The clause gives the content of the belief.' },
    { prompt: 'Should ὅτι always be translated “because”?', options: ['Yes',
'No'], answer: 1, explanation: 'ὅτι can introduce content or causal
clauses, among other uses.' },
  ]),
  makeLesson(13, 'Commands, Prohibitions and Volitional Mood', 'The
imperative and the force of commands', 'Analyse imperative forms and
understand how aspect, negation and context shape commands.', [
    { heading: '1. The imperative mood', body: 'The imperative is commonly
used for commands, instructions, requests and exhortations. It has present
and aorist forms. The distinction is primarily aspectual, not a simple rule
that present always means continuous and aorist always means one-time.' },
    { heading: '2. Mark 1:15', body: 'Jesus says μετανοεῖτε καὶ πιστεύετε
ἐν τῷ εὐαγγελίῳ, “repent and believe in the gospel”. Both μετανοεῖτε and
πιστεύετε are present active imperatives, second-person plural. Their
aspect and rhetorical force must be interpreted in the discourse.' },
    { heading: '3. Prohibitions', body: 'Greek can express prohibitions
with μή and an imperative or subjunctive construction. The precise form and
meaning should be examined rather than applying an absolute rule to every
negative command.' },
  ], [
    'Mark 1:15 — μετανοεῖτε καὶ πιστεύετε — present active imperatives,
second plural.',
    'Acts 2:38 — μετανοήσατε — aorist active imperative, second plural.',
    'Matthew 6:9 — ἁγιασθήτω τὸ ὄνομά σου — aorist passive imperative,
third singular.',
  ], 'Do not teach “present imperative means keep doing it” and “aorist
imperative means do it once” as universal laws. Aspect, lexical meaning,
discourse and context all contribute to the force of an imperative.', [
    { prompt: 'What is the mood of μετανοεῖτε in Mark 1:15?', options: [
'Indicative', 'Imperative', 'Infinitive', 'Optative'], answer: 1,
explanation: 'μετανοεῖτε is a present active imperative.' },
    { prompt: 'What is the person and number of πιστεύετε in Mark 1:15?',
options: ['First singular', 'Second singular', 'Second plural', 'Third
plural'], answer: 2, explanation: 'The form is second-person plural.' },
    { prompt: 'Does aorist imperative automatically mean a one-time action?',
options: ['Yes, always', 'No; aspect and context matter'], answer: 1,
explanation: 'The aorist presents perfective aspect, but context determines
the command’s practical force.' },
  ]),
  makeLesson(14, 'Perfect and Pluperfect in Exegesis', 'Aspect, state and
the interpretation of completed action', 'Parse perfect and pluperfect
forms and evaluate their contribution to a passage without overstating
tense meaning.', [
    { heading: '1. The perfect form', body: 'The Greek perfect commonly
presents a state or situation in relation to a prior action or event. Its
interpretation varies by verb and context. It should not be reduced to the
formula “past action with present results” in every occurrence.' },
    { heading: '2. John 19:30', body: 'The final word τετέλεσται is perfect
middle/passive indicative, third-person singular, from τελέω. In context it
is passive in meaning: “it has been finished” or “it is finished”. The
perfect form contributes to the presentation of the completed work.' },
    { heading: '3. Periphrastic perfects', body: 'A perfect participle may
combine with a form of εἰμί to express a periphrastic perfect. Ephesians
2:8 has χάριτί ἐστε σεσῳσμένοι, “by grace you have been saved”. ἐστε is
present indicative and σεσῳσμένοι is a perfect passive participle,
nominative masculine plural.' },
  ], [
    'John 19:30 — τετέλεσται — perfect middle/passive indicative, third
singular; passive sense in context.',
    'Ephesians 2:8 — ἐστε σεσῳσμένοι — periphrastic perfect passive
construction.',
    'John 1:1 — ὁ λόγος ἦν — imperfect indicative, not a perfect form.',
  ], 'Morphology, aspect and discourse must be distinguished. A perfect
form does not automatically prove that a state continues unchanged forever.
Explain what the form contributes in the actual passage.', [
    { prompt: 'What is τετέλεσται in John 19:30?', options: ['Aorist active
indicative', 'Perfect middle/passive indicative', 'Present active
imperative', 'Future infinitive'], answer: 1, explanation: 'τετέλεσται is
perfect middle/passive indicative, third singular.' },
    { prompt: 'What is the voice sense of τετέλεσται in context?', options:
['Active', 'Passive', 'A command', 'A middle reflexive command'], answer: 1,
explanation: 'It is commonly understood with passive meaning: “it has been
finished”.' },
    { prompt: 'What construction appears in ἐστε σεσῳσμένοι?',
options: ['Periphrastic
perfect passive', 'Genitive absolute', 'Aorist imperative', 'Conditional
clause'], answer: 0, explanation: 'A present form of εἰμί combines with a
perfect passive participle.' },
  ]),
  makeLesson(15, 'Middle Voice, Passive Voice and Deponent Verbs',
'Understanding
voice without forcing English categories', 'Distinguish middle and passive
morphology and recognise deponent verbs in New Testament Greek.', [
    { heading: '1. Voice and the subject', body: 'Voice concerns how the
subject relates to the verbal action. Active forms commonly present the
subject as acting. Passive forms commonly present the subject as affected
by an action. Middle forms often present the subject as specially involved
in or affected by the action, but the precise meaning is lexical and
contextual.' },
    { heading: '2. Deponent and middle-form verbs', body: 'Some verbs have
middle or passive forms while carrying an active or intransitive meaning.
Traditional grammars often call these deponent verbs. Do not translate a
middle-form verb as passive merely because of its morphology.' },
    { heading: '3. Matthew 28:19', body: 'πορευθέντες is an aorist
passive-form participle, nominative masculine plural, from πορεύομαι. This
verb is deponent in this use and the participle has the sense “having gone”
or “go”. It is not an ordinary passive meaning “having been travelled”.' },
  ], [
    'Matthew 28:19 — πορευθέντες — aorist passive-form participle of
deponent πορεύομαι; active intransitive sense.',
    'John 1:14 — ἐγένετο — aorist middle-form indicative of γίνομαι;
“became”.',
    'John 19:30 — τετέλεσται — perfect middle/passive form, passive sense
in context.',
  ], '“Deponent” is a traditional descriptive label, and modern grammars
sometimes analyse these verbs differently. Always give the actual form,
lexical entry, and contextual meaning. Form and translation are related but
not identical.', [
    { prompt: 'What is πορευθέντες in Matthew 28:19?', options: ['Aorist
passive-form participle', 'Present active indicative', 'Perfect middle
infinitive', 'Future imperative'], answer: 0, explanation: 'It is an aorist
passive-form participle of πορεύομαι.' },
    { prompt: 'How does πορευθέντες function in context?', options: ['Ordinary
passive: “being travelled”', 'Active intransitive sense: “having gone / go”',
'A noun meaning journey', 'A direct command in the indicative'], answer: 1,
explanation: 'πορεύομαι is deponent in this use.' },
    { prompt: 'Does middle morphology always mean reflexive action?',
options: ['Yes', 'No; meaning depends on the verb and context'], answer: 1,
explanation: 'Middle forms have a range of uses and cannot all be
translated reflexively.' },
  ]),
  makeLesson(16, 'Discourse Connectors and Clause Flow', 'Following the
logic of a New Testament paragraph', 'Trace how conjunctions, particles,
repetition and verbal forms organise an argument or narrative.', [
    { heading: '1. Connectors show relationships', body: 'Words such as
καί, δέ, γάρ, οὖν and ἀλλά connect clauses and help readers follow
addition, contrast, explanation, inference and other discourse
relationships. Their meaning depends on context; no single English
equivalent works in every sentence.' },
    { heading: '2. Follow the argument', body: 'A careful reader identifies
main clauses, subordinate clauses, repeated vocabulary and shifts in
participants. This helps distinguish the main claim from supporting
explanation, purpose or consequence.' },
    { heading: '3. Mark 1:15 as a discourse sequence', body: 'Mark 1:15
moves from a declaration — πεπλήρωται ὁ καιρός, “the time has been
fulfilled” — and ἤγγικεν ἡ βασιλεία τοῦ θεοῦ, “the kingdom of God has drawn
near”, to the commands μετανοεῖτε καὶ πιστεύετε. The verbal forms and
conjunctions contribute to the movement from announcement to response.' },
  ], [
    'Mark 1:15 — πεπλήρωται ὁ καιρός — perfect middle/passive indicative,
third singular.',
    'Mark 1:15 — καὶ ἤγγικεν ἡ βασιλεία τοῦ θεοῦ — καί links the
declarations.',
    'Mark 1:15 — μετανοεῖτε καὶ πιστεύετε — the announcement is followed by
commands.',
  ], 'Do not build a theology on a connector in isolation. Establish its
relationship in the sentence and paragraph. Discourse analysis supplements
grammatical parsing; it does not replace it.', [
    { prompt: 'What can γάρ commonly introduce?', options: ['An explanation
or reason', 'Only a command', 'A noun’s gender', 'A future tense'], answer:
0, explanation: 'γάρ commonly introduces an explanation or supporting
reason.' },
    { prompt: 'What follows the announcements in Mark 1:15?', options: ['Two
commands', 'A genitive absolute', 'A relative pronoun only', 'A question'],
answer: 0, explanation: 'μετανοεῖτε and πιστεύετε are imperatives.' },
    { prompt: 'What is the best unit for discourse analysis?', options: ['One
letter in isolation', 'The clause and its wider paragraph', 'Only the
English translation', 'Only the dictionary entry'], answer: 1,
explanation: 'Discourse
relationships must be read in their clause and paragraph context.' },
  ]),
  makeLesson(17, 'Exegetical Method and Translation', 'Moving from
morphology to responsible interpretation', 'Apply a repeatable method for
translating and interpreting a New Testament Greek passage.', [
    { heading: '1. Begin with the text', body: 'Establish the Greek wording
and identify any textual variant that may affect the passage. Do not
silently combine readings from different editions. If a significant variant
exists, state which text is being followed.' },
    { heading: '2. Parse before interpreting', body: 'Identify finite
verbs, participles and infinitives. Parse important forms. Mark subjects,
objects, complements, modifiers and subordinate clauses. Then produce a
close translation that reflects the Greek syntax.' },
    { heading: '3. Interpret in context', body: 'Read the surrounding
paragraph, identify the author’s argument, examine repeated vocabulary and
compare plausible translations. Distinguish grammatical observations from
theological conclusions. Explain uncertainty honestly.' },
  ], [
    'John 20:31 — ταῦτα δὲ γέγραπται ἵνα πιστεύητε — identify the perfect
passive verb and purpose clause.',
    'Ephesians 2:8 — τῇ γὰρ χάριτί ἐστε σεσῳσμένοι διὰ πίστεως — identify
the dative phrase and periphrastic perfect.',
    'Mark 1:15 — πεπλήρωται ... ἤγγικεν ... μετανοεῖτε ... πιστεύετε —
trace announcement and response.',
  ], 'A sound exegesis distinguishes observation, grammatical analysis,
translation and interpretation. A grammatical possibility is not
automatically the author’s intended meaning. Consult reliable editions and
grammars when a question is disputed.', [
    { prompt: 'What should be checked before detailed exegesis?',
options: ['The
Greek text and relevant textual variants', 'Only the chapter title', 'Only
a modern paraphrase', 'The number of English words'], answer: 0,
explanation: 'Textual decisions can affect the wording being interpreted.'
},
    { prompt: 'Which comes before a responsible interpretation?',
options: ['Parsing
and syntactical analysis', 'A predetermined conclusion', 'Ignoring the
paragraph', 'Choosing a favourite translation'], answer: 0,
explanation: 'Establish
the grammar and clause structure before interpretation.' },
    { prompt: 'How should uncertainty be handled?', options: ['Hide it', 'State
it and explain the evidence', 'Invent a rule', 'Ignore other readings'],
answer: 1, explanation: 'Academic interpretation identifies evidence and
acknowledges genuine uncertainty.' },
  ]),
  makeLesson(18, 'B04 Comprehensive Exegesis', 'Integrating syntax,
morphology, translation and interpretation', 'Demonstrate advanced reading
skills by analysing a passage that combines cases, verbal forms and clause
relationships.', [
    { heading: '1. The capstone passage: Ephesians 2:8–10', body: 'Read the
passage in a reliable Greek New Testament edition. In Ephesians 2:8, τῇ γὰρ
χάριτί ἐστε σεσῳσμένοι διὰ πίστεως includes a dative phrase, a periphrastic
perfect passive construction and a διά phrase with the genitive. The syntax
links the gift of salvation with grace and faith.' },
    { heading: '2. Continue through the argument', body: 'Ephesians 2:9
contrasts salvation with works, while verse 10 describes believers as God’s
workmanship, created in Christ Jesus for good works. Analyse the clauses
and connectors before deciding how the paragraph develops its argument.' },
    { heading: '3. A complete exegetical workflow', body: 'Identify the
text and any relevant variant. Parse the main verbs. Analyse cases and
prepositions. Mark participles, infinitives and subordinate clauses. Trace
connectors and repeated words. Produce a close translation. Finally,
explain the paragraph’s argument while separating grammatical evidence from
theological inference.' },
  ], [
    'Ephesians 2:8 — τῇ γὰρ χάριτί — dative singular; commonly understood
as expressing means or ground in this construction.',
    'Ephesians 2:8 — ἐστε σεσῳσμένοι — present εἰμί plus perfect passive
participle; periphrastic perfect passive.',
    'Ephesians 2:8 — διὰ πίστεως — διά + genitive; “through faith”.',
    'Ephesians 2:10 — αὐτοῦ γάρ ἐσμεν ποίημα — “for we are his
workmanship”.',
  ], 'This capstone is a guided grammatical exercise, not a claim that one
grammatical label settles every theological debate about Ephesians 2. Use
the whole paragraph, consult a critical Greek text and explain each
interpretive decision with evidence.', [
    { prompt: 'What is the construction ἐστε σεσῳσμένοι?', options:
['Periphrastic
perfect passive', 'Aorist active imperative', 'Genitive absolute', 'Future
middle infinitive'], answer: 0, explanation: 'A present form of εἰμί
combines with a perfect passive participle.' },
    { prompt: 'What case follows διά in διὰ πίστεως?', options: [
'Nominative', 'Genitive', 'Dative', 'Vocative'], answer: 1, explanation: 'διά
governs the genitive in this phrase.' },
    { prompt: 'What is the strongest exegetical method?', options: ['Translate
one word and stop', 'Analyse grammar, clauses and paragraph context', 'Ignore
the Greek text', 'Use only a theological conclusion'], answer: 1,
explanation: 'Responsible exegesis integrates morphology, syntax,
translation and context.' },
  ]),
];

export default function KoineGreekB04Screen({ onBack }) {
  const { colors } = useTheme();

  const [selectedLesson, setSelectedLesson] = useState(null);
  const [answers, setAnswers] = useState({});
  const [completedLessons, setCompletedLessons] = useState([]);
  const [progressLoaded, setProgressLoaded] = useState(false);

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

  useEffect(() => {
    let active = true;

    async function loadProgress() {
      try {
        const stored = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);

        if (stored) {
          const parsed = JSON.parse(stored);
          const savedAnswers = parsed.answers && typeof parsed.answers ===
'object'
            ? parsed.answers
            : {};
          const savedCompleted = Array.isArray(parsed.completedLessons)
            ? parsed.completedLessons.filter((id) =>
                LESSONS.some((lesson) => lesson.id === id)
              )
            : [];

          if (active) {
            setAnswers(savedAnswers);
            setCompletedLessons(savedCompleted);
          }
        }
      } catch (error) {
        console.log('B04 progress loading error:', error);
      } finally {
        if (active) setProgressLoaded(true);
      }
    }

    loadProgress();

    return () => {
      active = false;
    };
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
        console.log('B04 progress saving error:', error);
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

    const lesson = LESSONS.find((item) => item.id === lessonId);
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
        B04 — Advanced Level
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
          Your B04 learning progress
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
          B04 Advanced Learning Pathway
        </Text>
        <Text style={[styles.smallText, { color: palette.muted }]}>
          All lessons are open. Learn and practise at your own pace.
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
            New Testament Greek examples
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
        <Text style={{ color: palette.burgundy }}>Loading B04 progress...</
Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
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
  exampleText: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 22 },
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