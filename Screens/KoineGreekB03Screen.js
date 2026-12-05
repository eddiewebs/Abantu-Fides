import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";

const PROGRESS_STORAGE_KEY = "ABANTU_FIDES_KOINE_B03_PROGRESS";

const LESSONS = [
  {
    id: 1,
    title: "The Greek Verb System and Principal Parts",
    subtitle: "Learning how Greek verbs are built and analysed",
    objective: "Identify the main grammatical features of a Greek verb and
understand why principal parts are important for recognising different
stems.",
    sections: [
      { heading: "1. What is a Greek verb?", body: "A verb expresses an
action, event or state. Greek verbs communicate grammatical information
through their forms. When analysing a verb, identify its tense-form, voice,
mood, person and number where applicable. For participles and infinitives,
the analysis differs because they are non-finite forms." },
      { heading: "2. The principal parts", body: "Traditional Koine Greek
teaching uses six principal parts to help students recognise the major
stems of a verb. These forms represent present, future, aorist active or
middle, perfect active, perfect middle or passive, and aorist passive
systems. Not every verb has all six forms in regular use. Principal parts
must be learned with vocabulary." },
      { heading: "3. Parsing a finite verb", body: "A finite verb normally
identifies person and number as well as tense-form, voice and mood. For
example, ἠγάπησεν is third-person singular, aorist active indicative, from
ἀγαπάω. A sound parsing identifies the form before attempting a
translation." },
    ],
    examples: [
      { ref: "John 3:16", greek: "ἠγάπησεν", translation: "He loved.",
focus: "Aorist active indicative, third-person singular, from ἀγαπάω." },
      { ref: "John 1:1", greek: "ἦν", translation: "He/it was.", focus:
"Imperfect active indicative, third-person singular, from εἰμί." },
      { ref: "John 1:3", greek: "γέγονεν", translation: "It has come into
being.", focus: "Perfect active indicative, third-person singular, from
γίνομαι." },
    ],
    note: "A principal part is a dictionary aid, not a complete
translation. Do not assume that every verb follows the same pattern. Learn
irregular verbs and their principal parts individually.",
    questions: [
      { prompt: "Which information is normally included when parsing a
finite indicative verb?", options: ["Tense-form, voice, mood, person and
number", "Only gender and case", "Only lexical meaning", "Only the English
translation"], answer: 0, explanation: "A finite verb is analysed for
tense-form, voice, mood, person and number." },
      { prompt: "Why are principal parts useful?", options: ["They replace
the need for a lexicon", "They help identify the different stems of a
verb", "They show the gender of every noun", "They determine every
sentence's word order"], answer: 1, explanation: "Principal parts help
learners recognise a verb across its different stem systems." },
    ],
  },
  {
    id: 2,
    title: "Present and Imperfect Indicative",
    subtitle: "Imperfective aspect and past-time indicative forms",
    objective: "Recognise present and imperfect indicative forms and
distinguish their common aspectual and temporal functions.",
    sections: [
      { heading: "1. The present indicative", body: "The present indicative
commonly presents an action or state with imperfective aspect: the action
is viewed from within or as unfolding. In the indicative mood it commonly
refers to present time, but context and discourse can affect
interpretation." },
      { heading: "2. The imperfect indicative", body: "The imperfect
indicative also has imperfective aspect, but normally locates the situation
in past time. It often describes ongoing, repeated or background activity.
The augment is a common feature of past indicative forms, although spelling
and stem changes must be learned." },
      { heading: "3. Aspect is not the same as duration", body:
"Imperfective aspect presents an event from within; it does not
automatically prove that an action continued for a long time. Context
determines whether the English rendering is ongoing, habitual, repeated or
otherwise appropriate." },
    ],
    examples: [
      { ref: "John 1:1", greek: "Ἐν ἀρχῇ ἦν ὁ λόγος", translation: "In the
beginning the Word was.", focus: "ἦν is imperfect active indicative,
third-person singular." },
      { ref: "Mark 1:21", greek: "ἐδίδασκεν", translation: "He was
teaching.", focus: "Imperfect active indicative, third-person singular,
from διδάσκω." },
      { ref: "Mark 1:15", greek: "μετανοεῖτε", translation: "Repent.",
focus: "Present active imperative, second-person plural; this is an
imperative, not an indicative." },
    ],
    note: "The example μετανοεῖτε is included to contrast the present stem
with the imperfect indicative. Always identify the mood before assigning a
tense or time interpretation.",
    questions: [
      { prompt: "What aspect is commonly associated with present and
imperfect forms?", options: ["Perfective", "Imperfective", "No aspect",
"Only future aspect"], answer: 1, explanation: "Present and imperfect forms
commonly express imperfective aspect." },
      { prompt: "In John 1:1, what is the parsing of ἦν?", options:
["Present active indicative, 3rd singular", "Imperfect active indicative,
3rd singular", "Aorist active indicative, 3rd plural", "Perfect passive
indicative, 3rd singular"], answer: 1, explanation: "ἦν is the imperfect
active indicative third-person singular form of εἰμί." },
    ],
  },
  {
    id: 3,
    title: "Future Indicative Verbs",
    subtitle: "Recognising future forms and their functions",
    objective: "Recognise common future indicative forms and distinguish
future reference from aspectual descriptions of other tense-forms.",
    sections: [
      { heading: "1. The future stem", body: "Many Greek verbs form the
future with a stem that includes a sigma, although contractions, stem
changes and irregular forms occur. The future indicative commonly expresses
future time. Do not assume every verb forms its future regularly." },
      { heading: "2. Person and number", body: "Future indicative forms are
inflected for person and number. The ending helps identify who performs the
action. Learn common active and middle endings and check irregular verbs in
a lexicon." },
      { heading: "3. Translation in context", body: "A future form often
translates with 'will' or 'shall' in English, but the best rendering
depends on context. The form must be identified before its meaning is
interpreted." },
    ],
    examples: [
      { ref: "Matthew 4:19", greek: "ποιήσω ὑμᾶς ἁλιεῖς ἀνθρώπων",
translation: "I will make you fishers of people.", focus: "ποιήσω is future
active indicative, first-person singular, from ποιέω." },
      { ref: "John 14:3", greek: "πάλιν ἔρχομαι", translation: "I am coming
again.", focus: "ἔρχομαι is present middle-form indicative with future
reference in context; it illustrates why English time alone cannot identify
Greek morphology." },
    ],
    note: "Do not classify a verb as future merely because an English
translation uses 'will'. Parse the actual Greek form. John 14:3 is a
reminder that a present form can refer to a future event.",
    questions: [
      { prompt: "What is the parsing of ποιήσω in Matthew 4:19?", options:
["Future active indicative, 1st singular", "Present active indicative, 1st
singular", "Aorist active subjunctive, 1st plural", "Perfect middle
indicative, 2nd singular"], answer: 0, explanation: "ποιήσω is the future
active indicative first-person singular form of ποιέω." },
      { prompt: "Which principle is correct when translating future
forms?", options: ["Every future form must be translated with the same
English word", "Context must be considered alongside morphology", "English
word order determines Greek tense", "A future translation always proves a
future Greek form"], answer: 1, explanation: "Greek morphology and sentence
context together guide translation." },
    ],
  },
  {
    id: 4,
    title: "First Aorist Verbs",
    subtitle: "Recognising common aorist active and middle forms",
    objective: "Identify common first-aorist forms and understand
perfective aspect without equating the aorist automatically with English
past tense.",
    sections: [
      { heading: "1. Aorist and perfective aspect", body: "The aorist
commonly presents an event with perfective aspect: the event is viewed as a
whole. In the indicative mood it often refers to past time. In
non-indicative moods, the aorist does not automatically indicate past
time." },
      { heading: "2. First-aorist formation", body: "Many first-aorist
active forms use an augment in the indicative, a sigma in the stem and
characteristic endings. The first-aorist middle has its own endings. These
patterns are common but not universal." },
      { heading: "3. Recognising the form", body: "Look for the stem,
augment where expected, tense-form marker and personal ending. Then confirm
the form with a lexicon or morphology reference. Do not parse by one letter
alone." },
    ],
    examples: [
      { ref: "John 3:16", greek: "οὕτως γὰρ ἠγάπησεν ὁ θεὸς τὸν κόσμον",
translation: "For God loved the world in this way.", focus: "ἠγάπησεν is
aorist active indicative, third-person singular, from ἀγαπάω." },
      { ref: "Acts 2:38", greek: "μετανοήσατε", translation: "Repent.",
focus: "Aorist active imperative, second-person plural, from μετανοέω." },
    ],
    note: "The aorist imperative in Acts 2:38 is not an indicative. Its
aorist form expresses perfective aspect, not past time. Mood matters.",
    questions: [
      { prompt: "What aspect is commonly associated with the aorist?",
options: ["Imperfective", "Perfective", "Only habitual", "Only future"],
answer: 1, explanation: "The aorist commonly presents an event with
perfective aspect." },
      { prompt: "What is the parsing of ἠγάπησεν in John 3:16?", options:
["Aorist active indicative, 3rd singular", "Imperfect active indicative,
3rd singular", "Present middle imperative, 2nd plural", "Perfect passive
participle, nominative singular"], answer: 0, explanation: "ἠγάπησεν is
aorist active indicative third-person singular." },
    ],
  },
  {
    id: 5,
    title: "Second Aorist Verbs",
    subtitle: "Alternative aorist stems and irregular patterns",
    objective: "Recognise second-aorist forms and understand why some verbs
use a different stem rather than the common first-aorist pattern.",
    sections: [
      { heading: "1. What is a second aorist?", body: "A second aorist is
an aorist formation that commonly uses a different stem and does not use
the first-aorist sigma marker. It often has endings resembling the
imperfect in the active indicative, but it belongs to the aorist system." },
      { heading: "2. Stem changes", body: "Some common verbs have distinct
present and aorist stems. For example, ἔρχομαι has the aorist form ἦλθον.
Such forms must be learned as part of the verb's principal parts." },
      { heading: "3. Form and meaning", body: "A second aorist still
expresses perfective aspect. Its formation does not create a different
basic aspect from the first aorist. The distinction is primarily
morphological." },
    ],
    examples: [
      { ref: "John 1:14", greek: "ὁ λόγος σὰρξ ἐγένετο", translation: "The
Word became flesh.", focus: "ἐγένετο is aorist middle indicative,
third-person singular, from γίνομαι; the verb is deponent in this use." },
      { ref: "Matthew 8:3", greek: "καὶ εὐθέως ἐκαθαρίσθη αὐτοῦ ἡ λέπρα",
translation: "And immediately his leprosy was cleansed.", focus:
"ἐκαθαρίσθη is aorist passive indicative, third-person singular, from
καθαρίζω." },
    ],
    note: "The form ἐγένετο is a second-aorist form of γίνομαι. Its middle
morphology does not mean that the subject performed an action on itself.
Lexical meaning and usage matter.",
    questions: [
      { prompt: "What commonly distinguishes a second aorist from a first
aorist?", options: ["It always has a future meaning", "It commonly uses a
different stem without the first-aorist sigma marker", "It is always
passive", "It has no personal endings"], answer: 1, explanation: "Second
aorists commonly use a different stem and lack the first-aorist sigma
marker." },
      { prompt: "What is the parsing of ἐγένετο in John 1:14?", options:
["Aorist middle indicative, 3rd singular", "Present active indicative, 3rd
plural", "Perfect passive participle, nominative singular", "Future active
imperative, 2nd plural"], answer: 0, explanation: "ἐγένετο is the
second-aorist middle indicative third-person singular form of γίνομαι." },
    ],
  },
  {
    id: 6,
    title: "Perfect and Pluperfect Verbs",
    subtitle: "Understanding completed action and resulting state",
    objective: "Recognise perfect-system forms and understand their common
retrospective or stative significance.",
    sections: [
      { heading: "1. The perfect system", body: "The perfect commonly
presents a situation as having present relevance or as a state resulting
from a prior event. Its interpretation varies with the verb and context. It
must not be reduced to a mechanical English formula." },
      { heading: "2. Perfect formation", body: "Many perfect forms show
reduplication, though irregular patterns occur. The perfect active and
perfect middle/passive systems have different forms. Learn principal parts
and recognise common irregularities." },
      { heading: "3. The pluperfect", body: "The pluperfect commonly
presents a past state resulting from an earlier event. It is less frequent
than the perfect and is normally found in the indicative mood." },
    ],
    examples: [
      { ref: "John 19:30", greek: "τετέλεσται", translation: "It has been
completed / It is finished.", focus: "Perfect middle/passive indicative,
third-person singular, from τελέω; passive sense in this context." },
      { ref: "John 1:3", greek: "ὃ γέγονεν", translation: "What has come
into being.", focus: "γέγονεν is perfect active indicative, third-person
singular, from γίνομαι." },
    ],
    note: "The perfect does not simply mean 'an action finished long ago'.
Consider the state, result or relevance presented in the passage. In John
19:30, τετέλεσται is a perfect form with passive sense.",
    questions: [
      { prompt: "Which feature is commonly associated with the Greek
perfect?", options: ["A state or situation related to a prior event", "Only
a future event", "Only a repeated past action", "A noun's grammatical
gender"], answer: 0, explanation: "The perfect commonly presents a state or
situation related to a prior event." },
      { prompt: "What is the parsing of τετέλεσται in John 19:30?",
options: ["Present active indicative, 3rd singular", "Perfect
middle/passive indicative, 3rd singular", "Aorist active imperative, 2nd
plural", "Imperfect passive indicative, 3rd singular"], answer: 1,
explanation: "τετέλεσται is perfect middle/passive indicative third-person
singular, with passive sense in context." },
    ],
  },
  {
    id: 7,
    title: "Middle and Passive Voice",
    subtitle: "Understanding verbal voice and its interpretation",
    objective: "Distinguish active, middle and passive morphology and
interpret voice according to lexical usage and context.",
    sections: [
      { heading: "1. Active voice", body: "The active voice commonly
presents the grammatical subject as performing or initiating the action.
This is a useful starting point, but semantic roles depend on the verb and
construction." },
      { heading: "2. Middle voice", body: "The middle voice can present the
subject as involved in, affected by or acting with reference to itself or
its own interests. It has several uses and cannot always be translated with
an English reflexive pronoun." },
      { heading: "3. Passive voice", body: "The passive voice commonly
presents the subject as undergoing an action. In some tense systems, middle
and passive forms are morphologically identical. Context and lexical
meaning help determine the interpretation." },
      { heading: "4. Deponent and middle-form verbs", body: "Some verbs
have middle or passive morphology but active meaning. Traditional grammars
often call these deponent verbs. Learners should record the lexical form
and meaning rather than assume that morphology always maps directly to
English voice." },
    ],
    examples: [
      { ref: "John 3:16", greek: "ἠγάπησεν ὁ θεὸς", translation: "God
loved.", focus: "Active voice: God is the grammatical subject of ἠγάπησεν."
},
      { ref: "Luke 2:11", greek: "ἐτέχθη ὑμῖν σήμερον", translation: "A
Saviour was born for you today.", focus: "ἐτέχθη is aorist passive
indicative, third-person singular, from τίκτω." },
      { ref: "John 1:14", greek: "σὰρξ ἐγένετο", translation: "It became
flesh.", focus: "ἐγένετο has middle morphology but the lexical verb γίνομαι
means become." },
    ],
    note: "Do not translate middle morphology automatically as 'himself' or
'herself'. Some verbs are middle-form by lexical convention. Distinguish
morphology from semantic interpretation.",
    questions: [
      { prompt: "What does passive voice commonly present?", options: ["The
subject as undergoing an action", "The subject as a direct address", "A
noun as a possessor", "An adjective as a predicate"], answer: 0,
explanation: "Passive voice commonly presents the subject as undergoing an
action." },
      { prompt: "Why must middle forms be interpreted carefully?", options:
["They always mean reflexive action", "They never have lexical meaning",
"Their meaning depends on the verb and context", "They are always
passive"], answer: 2, explanation: "Middle morphology has several uses, and
lexical meaning and context guide interpretation." },
    ],
  },
  {
    id: 8,
    title: "Contract and Liquid Verbs",
    subtitle: "Recognising contracted stems and common verb patterns",
    objective: "Recognise common contract-verb patterns and understand why
liquid verbs may show stem changes in future forms.",
    sections: [
      { heading: "1. Contract verbs", body: "Contract verbs have stems
ending in α, ε or ο. When endings are added, vowels may combine according
to Greek contraction rules. Common examples include ἀγαπάω, ποιέω and
πληρόω." },
      { heading: "2. Recognising contracted forms", body: "The surface form
may look different from the uncontracted dictionary form. Learn the lexical
form and observe the contraction pattern. Accentuation is also affected by
contraction." },
      { heading: "3. Liquid verbs", body: "Liquid verbs have stems ending
in λ, μ, ν or ρ. Their future forms often do not show the ordinary sigma
pattern in the same way as regular future forms. Stem and vowel changes
must be learned from actual paradigms." },
    ],
    examples: [
      { ref: "Matthew 5:44", greek: "ἀγαπᾶτε τοὺς ἐχθροὺς ὑμῶν",
translation: "Love your enemies.", focus: "ἀγαπᾶτε is present active
imperative, second-person plural, from contract verb ἀγαπάω." },
      { ref: "Matthew 22:37", greek: "ἀγαπήσεις κύριον τὸν θεόν σου",
translation: "You shall love the Lord your God.", focus: "ἀγαπήσεις is
future active indicative, second-person singular, from ἀγαπάω." },
    ],
    note: "These examples illustrate the contract verb ἀγαπάω. The future
form ἀγαπήσεις has its own future stem and should not be confused with the
present contracted form ἀγαπᾶτε.",
    questions: [
      { prompt: "Which dictionary form is a contract verb?", options:
["ἀγαπάω", "γράφω", "λαμβάνω", "εἰμί"], answer: 0, explanation: "ἀγαπάω has
a stem ending in a vowel that contracts with following endings." },
      { prompt: "What is the parsing of ἀγαπᾶτε in Matthew 5:44?", options:
["Present active imperative, 2nd plural", "Future active indicative, 2nd
singular", "Aorist passive indicative, 3rd singular", "Perfect active
participle, nominative plural"], answer: 0, explanation: "ἀγαπᾶτε is a
present active imperative addressed to a plural 'you'." },
    ],
  },
  {
    id: 9,
    title: "The Subjunctive Mood",
    subtitle: "Possibility, purpose, exhortation and dependent clauses",
    objective: "Recognise common subjunctive forms and interpret their
function in clauses such as ἵνα clauses and exhortations.",
    sections: [
      { heading: "1. What is the subjunctive?", body: "The subjunctive is a
mood commonly used in contexts involving possibility, purpose, expectation,
exhortation and certain dependent clauses. Its exact function depends on
the construction." },
      { heading: "2. The ἵνα clause", body: "A clause introduced by ἵνα
commonly expresses purpose or content and frequently takes the subjunctive.
Identify the conjunction, the verb form and the relationship to the main
clause." },
      { heading: "3. Hortatory and deliberative uses", body: "A
first-person plural subjunctive can express an exhortation, often
translated 'let us'. Other subjunctive uses include deliberative questions
and certain conditional constructions." },
    ],
    examples: [
      { ref: "John 3:16", greek: "ἵνα πᾶς ὁ πιστεύων ... ἔχῃ ζωὴν αἰώνιον",
translation: "So that everyone who believes may have eternal life.", focus:
"ἔχῃ is present active subjunctive, third-person singular, in an ἵνα
clause." },
      { ref: "John 20:31", greek: "ἵνα πιστεύητε", translation: "So that
you may believe.", focus: "πιστεύητε is present active subjunctive,
second-person plural." },
      { ref: "Mark 4:35", greek: "διέλθωμεν εἰς τὸ πέραν", translation:
"Let us go across to the other side.", focus: "διέλθωμεν is aorist active
subjunctive, first-person plural, used hortatorily." },
    ],
    note: "A subjunctive is not automatically translated as 'may'.
Translate the clause according to its construction and context. The aorist
subjunctive has perfective aspect, not past-time reference.",
    questions: [
      { prompt: "Which conjunction commonly introduces a purpose clause
with the subjunctive?", options: ["ἵνα", "καί", "δέ", "μέν"], answer: 0,
explanation: "ἵνα commonly introduces purpose or content clauses with the
subjunctive." },
      { prompt: "What is the parsing of πιστεύητε in John 20:31?", options:
["Present active subjunctive, 2nd plural", "Aorist active indicative, 3rd
singular", "Imperfect passive indicative, 2nd plural", "Perfect middle
participle, nominative singular"], answer: 0, explanation: "πιστεύητε is
present active subjunctive second-person plural." },
    ],
  },
  {
    id: 10,
    title: "The Imperative and Optative Moods",
    subtitle: "Commands, exhortations, wishes and less common forms",
    objective: "Recognise imperative forms and gain introductory
recognition of the optative mood.",
    sections: [
      { heading: "1. The imperative", body: "The imperative expresses
commands, instructions, requests or prohibitions. Greek has present and
aorist imperative forms. Their aspectual difference matters, but it should
not be reduced to a rigid rule that present always means continuous and
aorist always means one-time." },
      { heading: "2. Present and aorist imperatives", body: "The present
imperative commonly presents an action imperfectively; the aorist
imperative commonly presents it perfectively. The choice is influenced by
context and discourse, not simply by duration." },
      { heading: "3. The optative", body: "The optative is less frequent in
the New Testament than the indicative, subjunctive and imperative. It can
express wishes or potentiality. Students should recognise common forms even
when full mastery is deferred to advanced study." },
    ],
    examples: [
      { ref: "Mark 1:15", greek: "μετανοεῖτε καὶ πιστεύετε ἐν τῷ
εὐαγγελίῳ", translation: "Repent and believe in the good news.", focus:
"μετανοεῖτε and πιστεύετε are present active imperatives, second-person
plural." },
      { ref: "Acts 2:38", greek: "μετανοήσατε", translation: "Repent.",
focus: "Aorist active imperative, second-person plural." },
      { ref: "2 Timothy 1:16", greek: "δῴη ἔλεος ὁ κύριος", translation:
"May the Lord grant mercy.", focus: "δῴη is aorist active optative,
third-person singular, from δίδωμι." },
    ],
    note: "The aspectual contrast between present and aorist imperatives
must be read in context. The optative is comparatively rare in the New
Testament, so learn its forms without assuming it is equally common with
the other moods.",
    questions: [
      { prompt: "Which mood commonly expresses a command?", options:
["Imperative", "Genitive", "Participle", "Article"], answer: 0,
explanation: "The imperative commonly expresses commands, requests and
instructions." },
      { prompt: "What is the parsing of δῴη in 2 Timothy 1:16?", options:
["Aorist active optative, 3rd singular", "Present active imperative, 2nd
plural", "Perfect passive indicative, 3rd singular", "Imperfect middle
indicative, 1st singular"], answer: 0, explanation: "δῴη is an aorist
active optative third-person singular form of δίδωμι." },
    ],
  },
  {
    id: 11,
    title: "The Greek Infinitive",
    subtitle: "Verbal nouns, complements and articular infinitives",
    objective: "Recognise infinitives and understand their common functions
in New Testament clauses.",
    sections: [
      { heading: "1. What is an infinitive?", body: "The infinitive is a
non-finite verbal form. It does not have person and number like a finite
verb, but it retains verbal features such as voice and aspectual
distinctions." },
      { heading: "2. Infinitive functions", body: "An infinitive can
complete the meaning of another verb, express purpose or result, or
function in other constructions. Its role depends on the governing word and
the clause." },
      { heading: "3. The articular infinitive", body: "An infinitive can
appear with the definite article in an inflected form. This construction is
called the articular infinitive. The article gives the infinitive a nominal
construction while it retains verbal characteristics." },
    ],
    examples: [
      { ref: "John 1:12", greek: "τέκνα θεοῦ γενέσθαι", translation: "To
become children of God.", focus: "γενέσθαι is aorist middle infinitive of
γίνομαι." },
      { ref: "Luke 2:1", greek: "ἀπογράφεσθαι πᾶσαν τὴν οἰκουμένην",
translation: "For the whole inhabited world to be registered.", focus:
"ἀπογράφεσθαι is a present middle/passive infinitive; the context gives the
passive sense." },
    ],
    note: "An infinitive has no grammatical person or number. Do not label
γενέσθαι as third-person singular. Its form is identified by tense-form,
voice and infinitive mood.",
    questions: [
      { prompt: "Which feature does an infinitive lack?", options: ["Person
and number", "Verbal meaning", "Voice", "Aspectual form"], answer: 0,
explanation: "An infinitive is non-finite and does not carry person and
number." },
      { prompt: "What is the parsing of γενέσθαι in John 1:12?", options:
["Aorist middle infinitive", "Present active indicative, 3rd singular",
"Perfect passive participle, nominative singular", "Aorist active
imperative, 2nd plural"], answer: 0, explanation: "γενέσθαι is the aorist
middle infinitive of γίνομαι." },
    ],
  },
  {
    id: 12,
    title: "Participles: Formation and Morphology",
    subtitle: "Parsing tense-form, voice, gender, number and case",
    objective: "Parse participles as non-finite verbal adjectives and
identify their major morphological features.",
    sections: [
      { heading: "1. What is a participle?", body: "A participle is a
non-finite verbal form with both verbal and adjectival characteristics. It
has tense-form and voice, and it agrees with a noun or pronoun in gender,
number and case when functioning adjectivally." },
      { heading: "2. Parsing a participle", body: "A complete participle
analysis identifies its lexical form, tense-form, voice, gender, number and
case. It does not have person. The participle's syntactical function must
then be established from context." },
      { heading: "3. Participial endings", body: "Participles follow
patterns that vary according to tense-form and voice. Present active
participles, aorist active participles, perfect participles and passive
participles have distinct patterns. Learn complete paradigms rather than
relying on one ending." },
    ],
    examples: [
      { ref: "John 1:29", greek: "ὁ αἴρων τὴν ἁμαρτίαν τοῦ κόσμου",
translation: "The one who takes away the sin of the world.", focus: "αἴρων
is present active participle, nominative masculine singular, from αἴρω." },
      { ref: "John 1:6", greek: "ἄνθρωπος ἀπεσταλμένος παρὰ θεοῦ",
translation: "A man sent from God.", focus: "ἀπεσταλμένος is perfect
passive participle, nominative masculine singular, from ἀποστέλλω." },
    ],
    note: "Participles do not have person. The participle αἴρων is
nominative masculine singular and agrees with the article ὁ. The form
ἀπεσταλμένος is perfect passive participle and agrees with ἄνθρωπος.",
    questions: [
      { prompt: "Which features are used to parse a participle?", options:
["Tense-form, voice, gender, number and case", "Person, number and mood
only", "Gender and English word order only", "Only lexical meaning"],
answer: 0, explanation: "Participles are analysed by tense-form, voice,
gender, number and case, along with lexical identity and function." },
      { prompt: "What is the parsing of αἴρων in John 1:29?", options:
["Present active participle, nominative masculine singular", "Aorist
passive indicative, 3rd singular", "Perfect active infinitive", "Present
middle imperative, 2nd plural"], answer: 0, explanation: "αἴρων is a
present active participle, nominative masculine singular." },
    ],
  },
  {
    id: 13,
    title: "Adjectival and Substantival Participles",
    subtitle: "Participles functioning as descriptions and nouns",
    objective: "Distinguish adjectival and substantival participles and
interpret their relationship to the nouns they describe or represent.",
    sections: [
      { heading: "1. Adjectival participles", body: "An adjectival
participle modifies a noun or pronoun and agrees with it in gender, number
and case. It may identify or describe the person or thing involved in the
action." },
      { heading: "2. Substantival participles", body: "A substantival
participle functions as a noun. It is often accompanied by an article and
can be translated with expressions such as 'the one who...' or 'those
who...'." },
      { heading: "3. Article and context", body: "The article often helps
identify a substantival participle, but the article alone does not
determine every function. Examine agreement, syntax and the larger
sentence." },
    ],
    examples: [
      { ref: "John 3:16", greek: "ὁ πιστεύων εἰς αὐτόν", translation: "The
one who believes in him.", focus: "πιστεύων is a present active participle,
nominative masculine singular, functioning substantivally with ὁ." },
      { ref: "John 1:29", greek: "ὁ αἴρων τὴν ἁμαρτίαν", translation: "The
one who takes away the sin.", focus: "αἴρων is a participle functioning
substantivally with the article ὁ." },
    ],
    note: "The article plus participle can function as a noun phrase.
Translate the whole construction, not the participle ending in isolation.",
    questions: [
      { prompt: "What is a substantival participle?", options: ["A
participle functioning as a noun", "A participle that always functions as a
finite verb", "A noun without grammatical case", "A participle that has no
verbal features"], answer: 0, explanation: "A substantival participle
functions as a noun or noun phrase." },
      { prompt: "In ὁ πιστεύων, what is the role of the
article-plus-participle construction?", options: ["It functions as a noun
phrase: 'the one who believes'", "It forms a future indicative", "It marks
a genitive absolute", "It turns the participle into an infinitive"],
answer: 0, explanation: "ὁ πιστεύων is a substantival participial phrase
meaning 'the one who believes'." },
    ],
  },
  {
    id: 14,
    title: "Adverbial Participles",
    subtitle: "Temporal, causal, conditional and other relationships",
    objective: "Recognise adverbial participles and interpret their
relationship to the main verb.",
    sections: [
      { heading: "1. What is an adverbial participle?", body: "An adverbial
participle modifies the main verbal idea and expresses a relationship such
as time, cause, condition, concession, means or attendant circumstance. The
precise relationship is determined by context." },
      { heading: "2. Temporal and causal relationships", body: "A temporal
participle may be translated 'when', 'while' or 'after'. A causal
participle may be translated 'because'. These are interpretive renderings,
not fixed meanings attached to a participle ending." },
      { heading: "3. Attendant circumstance", body: "An
attendant-circumstance participle is closely connected with the main verb
and may be translated with a coordinated finite verb. This construction is
common in narrative and instructions, but not every aorist participle has
this function." },
    ],
    examples: [
      { ref: "Matthew 28:19", greek: "πορευθέντες οὖν μαθητεύσατε πάντα τὰ
ἔθνη", translation: "Therefore, go and make disciples of all nations.",
focus: "πορευθέντες is aorist passive-form participle, nominative masculine
plural, from πορεύομαι; it functions in the instruction with μαθητεύσατε."
},
      { ref: "Luke 5:12", greek: "πεσὼν ἐπὶ πρόσωπον ἐδεήθη αὐτοῦ",
translation: "Falling on his face, he begged him.", focus: "πεσὼν is aorist
active participle, nominative masculine singular, from πίπτω; it describes
an action related to ἐδεήθη." },
    ],
    note: "πορεύομαι is a deponent verb: its form is passive in appearance
but its lexical meaning is active ('go'). Do not translate πορευθέντες as
'having been gone'.",
    questions: [
      { prompt: "Which relationship can an adverbial participle express?",
options: ["Time, cause or condition", "Only grammatical gender", "Only
possession", "Only direct address"], answer: 0, explanation: "Adverbial
participles can express several relationships, including time, cause and
condition." },
      { prompt: "Why is πορευθέντες translated actively in Matthew 28:19?",
options: ["It belongs to the deponent verb πορεύομαι", "All passive forms
are active", "It is a noun", "It is a future indicative"], answer: 0,
explanation: "πορεύομαι is deponent and has active lexical meaning despite
its middle/passive morphology." },
    ],
  },
  {
    id: 15,
    title: "Genitive Absolutes and Periphrastic Constructions",
    subtitle: "Understanding larger participial structures",
    objective: "Identify genitive absolute constructions and recognise
periphrastic verbal expressions.",
    sections: [
      { heading: "1. The genitive absolute", body: "A genitive absolute is
a participial construction whose subject and participle are in the genitive
case and which is grammatically independent of the main clause. It often
supplies temporal or circumstantial background." },
      { heading: "2. Identifying its parts", body: "Look for a genitive
noun or pronoun together with a genitive participle. Then examine the
relationship of the construction to the main clause. Do not label every
genitive participle a genitive absolute." },
      { heading: "3. Periphrastic constructions", body: "A periphrastic
verbal construction uses a form of εἰμί together with a participle to
express a verbal idea. Its tense-form and aspectual force must be
interpreted from the auxiliary, participle and context." },
    ],
    examples: [
      { ref: "Luke 8:49", greek: "Ἔτι αὐτοῦ λαλοῦντος", translation: "While
he was still speaking.", focus: "αὐτοῦ λαλοῦντος is a genitive absolute:
pronoun and present active participle are both genitive singular." },
      { ref: "Mark 1:6", greek: "ἦν ἐνδεδυμένος τρίχας καμήλου",
translation: "He was clothed with camel's hair.", focus: "ἦν with
ἐνδεδυμένος illustrates a periphrastic imperfect construction." },
    ],
    note: "A genitive absolute is identified by its internal grammatical
relationship and independence from the main clause. In Mark 1:6, analyse
the auxiliary and participle together rather than treating them as
unrelated words.",
    questions: [
      { prompt: "Which feature identifies a typical genitive absolute?",
options: ["A genitive subject with a genitive participle", "A nominative
noun with an infinitive", "An accusative article with a future verb", "A
dative adjective with an imperative"], answer: 0, explanation: "A genitive
absolute contains a genitive subject and a genitive participle in an
independent construction." },
      { prompt: "What is a periphrastic verbal construction?", options: ["A
verbal expression formed with an auxiliary and another verbal form", "A
noun followed by an article", "A sentence without a verb", "A
direct-address expression"], answer: 0, explanation: "Periphrasis expresses
a verbal idea through an auxiliary together with another verbal form." },
    ],
  },
  {
    id: 16,
    title: "Pronouns and Relative Clauses",
    subtitle: "Personal, demonstrative and relative constructions",
    objective: "Recognise important pronoun forms and understand how
relative clauses connect information.",
    sections: [
      { heading: "1. Personal pronouns", body: "Personal pronouns refer to
participants in discourse. Their case identifies their grammatical role,
while gender and number help identify their reference where relevant.
Pronouns may be explicit or understood from verb endings." },
      { heading: "2. Demonstrative pronouns", body: "Demonstrative pronouns
point to or identify a person or thing, commonly translated 'this' or
'that'. Their forms agree in gender, number and case with their referents
when used adjectivally." },
      { heading: "3. Relative pronouns and clauses", body: "A relative
pronoun introduces a relative clause and connects it to an antecedent. Its
gender and number generally correspond to the antecedent, while its case is
determined by its function inside the relative clause." },
    ],
    examples: [
      { ref: "John 1:2", greek: "οὗτος ἦν ἐν ἀρχῇ", translation: "He was in
the beginning.", focus: "οὗτος is a demonstrative pronoun, nominative
masculine singular." },
      { ref: "John 1:3", greek: "πάντα διʼ αὐτοῦ ἐγένετο", translation:
"All things came into being through him.", focus: "αὐτοῦ is a personal
pronoun, genitive masculine singular, governed by διά." },
      { ref: "John 1:3", greek: "ὃ γέγονεν", translation: "What has come
into being.", focus: "ὃ is a relative pronoun, nominative/accusative neuter
singular form; its function is determined by the clause." },
    ],
    note: "A relative pronoun's case is determined by its function within
its own clause, not simply copied from the antecedent. This is a key rule
for reading longer Greek sentences.",
    questions: [
      { prompt: "What determines the case of a relative pronoun?", options:
["Its grammatical function within its own clause", "The case of the nearest
English word", "The gender of the main verb", "The first word in the
paragraph"], answer: 0, explanation: "The relative pronoun's case is
determined by its role within its own relative clause." },
      { prompt: "What is οὗτος in John 1:2?", options: ["Demonstrative
pronoun, nominative masculine singular", "Personal pronoun, genitive
feminine plural", "Relative pronoun, accusative neuter plural", "Definite
article, dative singular"], answer: 0, explanation: "οὗτος is the
nominative masculine singular demonstrative pronoun." },
    ],
  },
  {
    id: 17,
    title: "Conditional Sentences and Clause Relationships",
    subtitle: "Understanding conditions, conjunctions and dependent
clauses",
    objective: "Recognise common conditional constructions and interpret
the relationship between dependent and main clauses.",
    sections: [
      { heading: "1. Conditional sentences", body: "A conditional sentence
contains a condition, often introduced by εἰ or ἐάν, and a result or
conclusion. Greek conditional sentences are classified by their forms and
context, not by translating one conjunction mechanically." },
      { heading: "2. ἐάν with the subjunctive", body: "A common
future-more-vivid or open condition uses ἐάν with the subjunctive in the
condition clause and a future or otherwise contextually appropriate form in
the main clause. The exact classification depends on the full
construction." },
      { heading: "3. Clause relationships", body: "Conjunctions such as
ὅτι, ἵνα, ἐάν, ὅταν and ἐπειδή help establish relationships between
clauses. Identify the conjunction, verb mood and clause function before
translating." },
    ],
    examples: [
      { ref: "1 John 1:9", greek: "ἐὰν ὁμολογῶμεν τὰς ἁμαρτίας ἡμῶν",
translation: "If we confess our sins.", focus: "ἐὰν introduces a condition;
ὁμολογῶμεν is present active subjunctive, first-person plural." },
      { ref: "John 15:14", greek: "ἐὰν ποιῆτε ἃ ἐγὼ ἐντέλλομαι ὑμῖν",
translation: "If you do what I command you.", focus: "ποιῆτε is present
active subjunctive, second-person plural, in an ἐάν condition." },
    ],
    note: "A conditional clause cannot be classified accurately from its
conjunction alone. Examine the verb forms in both condition and result
clauses, as well as the author's context.",
    questions: [
      { prompt: "Which verb mood commonly follows ἐάν in an open
condition?", options: ["Subjunctive", "Optative only", "Imperative only",
"Participle only"], answer: 0, explanation: "ἐάν commonly introduces a
condition with the subjunctive." },
      { prompt: "What is the parsing of ὁμολογῶμεν in 1 John 1:9?",
options: ["Present active subjunctive, 1st plural", "Aorist passive
indicative, 3rd singular", "Perfect active participle, nominative plural",
"Future middle imperative, 2nd plural"], answer: 0, explanation:
"ὁμολογῶμεν is present active subjunctive first-person plural." },
    ],
  },
  {
    id: 18,
    title: "New Testament Greek Reading and Comprehensive Assessment",
    subtitle: "Applying morphology, syntax and translation",
    objective: "Integrate B03 grammar by analysing authentic New Testament
Greek in context and explaining the grammatical evidence behind a
translation.",
    sections: [
      { heading: "1. Read the whole clause", body: "Begin by identifying
finite verbs. Locate subjects, objects, complements and subordinate
clauses. Then analyse participles and infinitives in relation to the main
verbal structure." },
      { heading: "2. Parse before translating", body: "Identify the lexical
form and grammatical features of important words. Distinguish morphology
from syntax: a form tells you what a word can be, while its construction
and context show what it is doing in the sentence." },
      { heading: "3. Translate responsibly", body: "A good translation
communicates the meaning of the passage in clear English while respecting
Greek grammar. Avoid assigning one fixed English meaning to every case
ending, tense-form or participle." },
      { heading: "4. Comprehensive assessment", body: "Complete the
questions below. The assessment covers verb systems, aspect, voice, mood,
infinitives, participles, clauses and contextual interpretation. All
questions must be answered correctly to mark this lesson complete." },
    ],
    examples: [
      { ref: "John 1:14", greek: "ὁ λόγος σὰρξ ἐγένετο", translation: "The
Word became flesh.", focus: "ἐγένετο is aorist middle indicative,
third-person singular, from γίνομαι." },
      { ref: "John 3:16", greek: "ὁ πιστεύων ... ἔχῃ ζωὴν αἰώνιον",
translation: "The one who believes ... may have eternal life.", focus:
"πιστεύων is a substantival present active participle; ἔχῃ is present
active subjunctive." },
      { ref: "Matthew 28:19", greek: "πορευθέντες ... μαθητεύσατε",
translation: "Go ... and make disciples.", focus: "πορευθέντες is an aorist
participle of a deponent verb; μαθητεύσατε is an aorist active imperative."
},
    ],
    note: "This final lesson is an integration exercise. A learner should
be able to justify a translation by identifying the relevant forms and
explaining their syntactical functions. A correct English rendering without
grammatical reasoning is not yet full grammatical mastery.",
    questions: [
      { prompt: "In John 1:14, what is the parsing of ἐγένετο?", options:
["Aorist middle indicative, 3rd singular", "Present active indicative, 1st
plural", "Perfect passive participle, nominative singular", "Future active
subjunctive, 2nd plural"], answer: 0, explanation: "ἐγένετο is the aorist
middle indicative third-person singular form of γίνομαι." },
      { prompt: "In John 3:16, what is the function of ὁ πιστεύων?",
options: ["Substantival participial phrase", "Finite future indicative",
"Genitive absolute", "Articular infinitive"], answer: 0, explanation: "The
article with the participle forms a substantival phrase, 'the one who
believes'." },
      { prompt: "In John 3:16, what is the parsing of ἔχῃ?", options:
["Present active subjunctive, 3rd singular", "Aorist active imperative, 2nd
plural", "Imperfect passive indicative, 3rd singular", "Perfect middle
participle, nominative plural"], answer: 0, explanation: "ἔχῃ is present
active subjunctive third-person singular in the ἵνα clause." },
      { prompt: "What is the best way to interpret an adverbial
participle?", options: ["Examine its form, relationship to the main verb
and context", "Translate every participle as 'while'", "Ignore the main
verb", "Treat it as a finite indicative"], answer: 0, explanation: "An
adverbial participle's function is determined by its form, syntax and
context." },
      { prompt: "What determines the case of a relative pronoun?", options:
["Its function in its own clause", "The case of the antecedent in every
instance", "The tense of the main verb", "The English translation"],
answer: 0, explanation: "The relative pronoun's case is determined by its
grammatical role within its own clause." },
      { prompt: "Which statement about the aorist is accurate?", options:
["It commonly expresses perfective aspect; indicative forms often refer to
past time", "It always means a completed past action", "It always expresses
continuous action", "It is used only in the indicative mood"], answer: 0,
explanation: "The aorist commonly expresses perfective aspect; past time is
especially associated with the indicative." },
      { prompt: "What is a genitive absolute?", options: ["A genitive
subject with a genitive participle in an independent construction", "A
nominative subject with an infinitive", "A dative noun with an imperative",
"A future verb with an article"], answer: 0, explanation: "A genitive
absolute is an independent participial construction with its subject and
participle in the genitive." },
      { prompt: "Why should middle morphology not always be translated
reflexively?", options: ["Middle forms have several uses and some verbs are
deponent", "Every middle form is actually active morphology", "Middle forms
never have lexical meaning", "English has no reflexive pronouns"], answer:
0, explanation: "Middle morphology has varied functions, and deponent verbs
have middle/passive forms with active lexical meaning." },
    ],
  },
];

function makeQuestionKey(lessonId, index) {
  return `${lessonId}-${index}`;
}

export default function KoineGreekB03Screen({ onBack }) {
  const { colors } = useTheme();
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [answers, setAnswers] = useState({});
  const [completedLessons, setCompletedLessons] = useState([]);
  const [progressLoaded, setProgressLoaded] = useState(false);

  const isDark = colors.background === "#211F1E";
  const palette = {
    background: colors.background || "#F5F0E7",
    surface: colors.surface || "#FFFCF6",
    burgundy: colors.burgundy || "#541C2B",
    gold: colors.gold || "#B18A4A",
    text: colors.text || (isDark ? "#F5F0E7" : "#292524"),
    muted: colors.muted || "#77716D",
    border: colors.border || "#DED5C8",
    correct: "#287A4B",
    incorrect: "#B43D3D",
  };

  useEffect(() => {
    let active = true;

    async function loadProgress() {
      try {
        const stored = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
        if (!stored) return;

        const parsed = JSON.parse(stored);
        const savedAnswers = parsed.answers || {};
        const savedCompleted = Array.isArray(parsed.completedLessons)
          ? parsed.completedLessons
          : [];

        const validCompleted = savedCompleted.filter((lessonId) => {
          const lesson = LESSONS.find((item) => item.id === lessonId);
          if (!lesson) return false;
          return lesson.questions.every(
            (question, index) =>
              savedAnswers[makeQuestionKey(lessonId, index)] ===
question.answer
          );
        });

        if (active) {
          setAnswers(savedAnswers);
          setCompletedLessons(validCompleted);
        }
      } catch (error) {
        console.log("B03 progress loading error:", error);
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
        console.log("B03 progress saving error:", error);
      }
    }

    saveProgress();
  }, [answers, completedLessons, progressLoaded]);

  const currentLesson = selectedLesson
    ? LESSONS.find((lesson) => lesson.id === selectedLesson)
    : null;

  const lessonIsPassed = (lesson) =>
    lesson.questions.every(
      (question, index) =>
        answers[makeQuestionKey(lesson.id, index)] === question.answer
    );

  const submitAnswer = (lessonId, questionIndex, optionIndex) => {
    const key = makeQuestionKey(lessonId, questionIndex);
    setAnswers((previous) => ({ ...previous, [key]: optionIndex }));

    const lesson = LESSONS.find((item) => item.id === lessonId);
    if (lesson.questions[questionIndex].answer !== optionIndex) {
      setCompletedLessons((previous) =>
        previous.filter((id) => id !== lessonId)
      );
    }
  };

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

  const completedCount = completedLessons.length;
  const progress = Math.round((completedCount / LESSONS.length) * 100);

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => {
          if (selectedLesson) setSelectedLesson(null);
          else if (onBack) onBack();
        }}
        style={[styles.backButton, { borderColor: palette.border }]}
      >
        <Text style={{ color: palette.burgundy, fontWeight: "600" }}>
          ← {selectedLesson ? "All lessons" : "Back"}
        </Text>
      </TouchableOpacity>
      <Text style={[styles.brand, { color: palette.gold }]}>ABANTU
FIDES</Text>
      <Text style={[styles.heading, { color: palette.burgundy }]}>Koine
Greek</Text>
      <Text style={[styles.subtitle, { color: palette.muted }]}>
        B03 — Intermediate Level
      </Text>
      <Text style={[styles.smallText, { color: palette.muted }]}>
        Biblical language study through the Greek New Testament.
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
          Your B03 learning progress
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
          B03 Learning Pathway
        </Text>
        <Text style={[styles.smallText, { color: palette.muted }]}>
          All lessons are open. Study the Bible examples and complete each
knowledge check.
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
                {isCompleted ? "Completed" : "Open lesson →"}
              </Text>
            </View>
            <Text style={{ color: palette.gold, fontSize: 20 }}>
              {isCompleted ? "✓" : "›"}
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
            Biblical Greek examples
          </Text>
          <Text style={[styles.smallText, { color: palette.muted }]}>
            Greek New Testament · SBLGNT-based examples
          </Text>
          {currentLesson.examples.map((example, index) => (
            <View
              key={`example-${index}`}
              style={[styles.exampleRow, { borderBottomColor:
palette.border }]}
            >
              <Text style={[styles.exampleReference, { color: palette.gold
}]}>
                {example.ref}
              </Text>
              <Text style={[styles.greekText, { color: palette.text }]}>
                {example.greek}
              </Text>
              <Text style={[styles.bodyText, { color: palette.text }]}>
                {example.translation}
              </Text>
              <Text style={[styles.focusText, { color: palette.muted }]}>
                Grammatical focus: {example.focus}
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
            Important grammatical note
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
          const key = makeQuestionKey(currentLesson.id, questionIndex);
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
                        backgroundColor: isSelected ? `${palette.gold}18` :
palette.background,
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
                  {isCorrect ? "Correct! " : "Not quite. "}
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
            {isCompleted ? "Lesson completed ✓" : "Complete lesson"}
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
              {currentLesson.id === LESSONS.length ? "Back to lessons" :
"Next →"}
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
        <Text style={{ color: palette.burgundy }}>Loading B03
progress...</Text>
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
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { marginBottom: 20 },
  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderRadius: 9,
    marginBottom: 18,
  },
  brand: {
    fontFamily: FONTS.heading,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  heading: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    fontWeight: "bold",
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: { fontFamily: FONTS.heading, fontSize: 16, fontWeight: "bold"
},
  progressPercent: { fontSize: 18, fontWeight: "bold" },
  progressTrack: {
    height: 8,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 13,
    marginBottom: 9,
  },
  progressFill: { height: "100%", borderRadius: 10 },
  smallText: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 18,
marginTop: 5 },
  sectionHeading: { marginBottom: 12 },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 19,
    fontWeight: "bold",
    marginTop: 12,
    marginBottom: 5,
  },
  lessonCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 13,
    padding: 14,
    marginBottom: 10,
  },
  lessonNumber: {
    width: 39,
    height: 39,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  lessonNumberText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 15 },
  lessonDetails: { flex: 1 },
  lessonTitle: { fontFamily: FONTS.heading, fontSize: 15, fontWeight:
"bold" },
  lessonSubtitle: { fontFamily: FONTS.body, fontSize: 12, marginTop: 4 },
  lessonStatus: { fontFamily: FONTS.body, fontSize: 11, fontWeight: "bold",
marginTop: 7 },
  lessonIntro: { borderWidth: 1, borderRadius: 14, padding: 17,
marginBottom: 13 },
  lessonLabel: { fontSize: 10, fontWeight: "bold", letterSpacing: 1.5,
marginBottom: 8 },
  lessonHeading: { fontFamily: FONTS.heading, fontSize: 22, fontWeight:
"bold" },
  bodyText: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 22,
marginTop: 9 },
  contentCard: { borderWidth: 1, borderRadius: 13, padding: 16,
marginBottom: 12 },
  contentHeading: { fontFamily: FONTS.heading, fontSize: 16, fontWeight:
"bold" },
  exampleRow: { paddingVertical: 13, borderBottomWidth: 1 },
  exampleReference: { fontSize: 11, fontWeight: "bold", letterSpacing: 0.5
},
  greekText: { fontSize: 19, lineHeight: 29, marginTop: 7, fontWeight:
"600" },
  focusText: { fontFamily: FONTS.body, fontSize: 11, lineHeight: 18,
marginTop: 7 },
  noteCard: { borderWidth: 1, borderLeftWidth: 4, borderRadius: 13,
padding: 16, marginBottom: 18 },
  questionCard: { borderWidth: 1, borderRadius: 13, padding: 15, marginTop:
12 },
  questionNumber: { fontSize: 10, fontWeight: "bold", letterSpacing: 1 },
  questionText: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 21,
fontWeight: "600", marginTop: 8, marginBottom: 10 },
  option: {
    minHeight: 43,
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 10,
    marginTop: 7,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionText: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 18, flex:
1 },
  feedback: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 19,
marginTop: 11 },
  primaryButton: { borderRadius: 10, padding: 15, alignItems: "center",
marginTop: 18 },
  primaryButtonText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 13 },
  successText: { fontSize: 12, fontWeight: "600", marginTop: 10, textAlign:
"center" },
  navigationRow: { flexDirection: "row", justifyContent: "space-between",
marginTop: 20 },
  secondaryButton: { borderWidth: 1, borderRadius: 9, paddingVertical: 11,
paddingHorizontal: 16 },
  footer: { fontSize: 10, textAlign: "center", marginTop: 30 },
});