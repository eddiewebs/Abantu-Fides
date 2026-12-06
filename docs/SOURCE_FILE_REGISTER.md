# ABANTU FIDES — Source File Register and Backup Policy

_Last updated: 2026-12-06_

## Source-of-truth policy

**GitHub is the canonical source of truth for exact source code.** ChatGPT project memory is a continuity aid, not a guaranteed full-text code archive.

For every source file added or modified:
1. Confirm the exact current file from the repository or the user's current Expo Snack source.
2. Record its path, purpose, dependencies, important exports/functions, and change summary here.
3. Commit the exact file contents to GitHub.
4. Fetch the committed file when future work needs the current source; do not rely on an older conversation copy.
5. Never claim a file was backed up until the GitHub commit has succeeded.

## Repository baseline

- Repository: https://github.com/eddiewebs/Abantu-Fides
- Default branch: main
- Initial repository content inspected on 2026-12-03: README.md only.
- Application source files have not yet been imported into this repository through the connected GitHub workflow.

## Known application files from prior development

The following files were previously discussed or supplied in the Expo Snack development conversation. Their current exact contents and commit status must be verified before editing:

| Path | Responsibility | Current record |
|---|---|---|
| App.js | App entry, session/profile flow, main navigation | Previously discussed; not yet imported |
| components/Header.js | Shared screen header | Previously discussed; not yet imported |
| components/BottomNavigation.js | Main tab navigation | Previously discussed; not yet imported |
| components/FeatureCard.js | Reusable feature/language card | Previously discussed; not yet imported |
| lib/supabase.js | Supabase client setup | Previously discussed; not yet imported |
| theme/colors.js | Theme colors and font constants | Previously discussed; not yet imported |
| theme/ThemeContext.js | Theme context and theme access | Previously discussed; not yet imported |
| Screens/AcademicProfileScreen.js | Academic profile onboarding | Previously discussed; not yet imported |
| Screens/AIScreen.js | FIDES AI interface | Previously discussed; not yet imported |
| Screens/ForgotPasswordScreen.js | Password recovery UI | Previously discussed; not yet imported |
| Screens/HomeScreen.js | Home dashboard | Previously discussed; not yet imported |
| Screens/LearnScreen.js | Language learning entry screen | Previously discussed; not yet imported |
| Screens/LibraryScreen.js | Digital Library interface | Previously discussed; not yet imported |
| Screens/LoginScreen.js | Login UI | Previously discussed; not yet imported |
| Screens/ProfileScreen.js | User profile interface | Previously discussed; not yet imported |
| Screens/RegisterScreen.js | Registration UI | Previously discussed; not yet imported |
| Screens/WelcomeScreen.js | Welcome/onboarding screen | Previously discussed; not yet imported |
| Screens/LanguagePathwayScreen.js | Language lesson and assessment screen | Nine-lesson B01 replacement was supplied in chat; installation and exact current version still need confirmation |

## Change log

### 2026-12-03 — Repository documentation baseline
- Inspected the repository's initial README.md.
- Added project identity, design principles, technology overview, development checkpoint, roadmap, and backup policy.
- No application source code was changed or imported in this documentation commit.

## Per-file update template

For each future code change, add an entry using this structure:

### YYYY-MM-DD — path/to/File.js
- Purpose:
- Exports / important functions:
- Dependencies / interfaces:
- Change made:
- Validation performed:
- Git commit:


### 2026-12-03 — components/GreekAlphabetTrainer.js
- Purpose: Interactive Koine Greek alphabet reference and practice component for B01.
- Exports / important functions: Default `GreekAlphabetTrainer`; 24-letter data, letter explorer, finite 24-question practice round, answer feedback, completion score, restart.
- Dependencies / interfaces: React hooks and React Native components; self-contained palette; no props required.
- Change made: Improved the finite practice round, results/retry state, pronunciation caveats, sigma/rho notes, and button sizing.
- Validation performed: Source fetched from GitHub after commit and reviewed. Expo Snack runtime integration has not been tested.
- Git commit: `85d71c0868f965c0018a323250383cc5fa93c5d9`.

### 2026-12-03 — curriculum/koineGreekB02.js
- Purpose: Standalone six-lesson Koine Greek B02 curriculum covering the article, noun declensions, adjectives, pronouns, and prepositions.
- Exports / important functions: Named and default export `KOINE_GREEK_B02`.
- Dependencies / interfaces: Plain JavaScript data module; no React or React Native dependencies. Lessons include objectives, teaching sections, examples, and multiple-choice questions with answers and explanations.
- Change made: Added a structured, content-first B02 module designed to be integrated after the existing B01 pathway is safely backed up.
- Validation performed: GitHub fetch confirmed the committed file, six lesson IDs, and complete export. Runtime integration and specialist academic review remain outstanding.
- Git commit: `475f654abbb0db35bb374cc64b00c8de4e5887aa`.


### 2026-12-04 — Screens/LanguagePathwayScreen.js
- Purpose: Language selection, academic-level navigation, lesson presentation, and knowledge checks for language pathways.
- Exports / important functions: Default `LanguagePathwayScreen`; local level/lesson navigation, answer selection, all-questions-completed validation, score calculation, retry.
- Dependencies / interfaces: React hooks, React Native components, `useTheme`, `FONTS`, `components/GreekAlphabetTrainer.js`, and `curriculum/koineGreekB02.js`.
- Change made: Preserved the supplied Koine Greek B01-L01 content and screen structure; connected the six B02 lessons by adapting curriculum data to the screen's quiz format; embedded the alphabet trainer in B01-L01; added required-answer validation and post-submission explanations. B03/B04 remain placeholders; Hebrew and Aramaic remain marked unavailable.
- Validation performed: Committed file fetched back from GitHub and checked for both imports, B01-L01, B02 mapping, answer validation, explanation rendering, and default export. Expo Snack runtime integration has not yet been tested.
- Git commit: `ea85de953bbe11f4ef8ee7dfa6bae82c905c8785`.


### 2026-12-04 — components/GreekAlphabetTrainer.js
- Purpose: Interactive Koine Greek alphabet reference and practice component for B01.
- Exports / important functions: Default `GreekAlphabetTrainer`; 24-letter explorer and practice quiz.
- Dependencies / interfaces: React hooks and React Native components; self-contained styles.
- Change made: Removed an accidentally stored literal escaped newline from the StyleSheet declaration that would cause a JavaScript syntax error.
- Validation performed: Fetched the corrected file from GitHub and confirmed the malformed literal fragment is absent. Expo Snack runtime testing is still required.
- Git commit: `cf58db1c93e22b13595fa537dbb7122a4704481a`.


### 2026-12-06 — supabase/migrations/202612060001_create_fides_lexicon.sql
- Purpose: Create the initial source-traceable lexicon database structure for Koine Greek, Biblical Hebrew, and Biblical Aramaic.
- Tables: `fides_lexicon_sources`, `fides_lexicon_entries`, `fides_lexicon_senses`, `fides_lexicon_forms`, and `fides_lexicon_references`.
- Security: Enables Row Level Security on all five tables; authenticated users receive read-only SELECT policies. No client write policies are created.
- Change made: Added language codes, lemma and inflected-form storage, multiple senses, Scripture-reference metadata, source bibliographic and rights metadata, verification statuses, foreign keys, uniqueness constraints, and lookup indexes. Creates empty tables only; no lexicon content is imported.
- Validation performed: GitHub commit succeeded; user ran the migration successfully in Supabase and confirmed all five tables with an information_schema query. Tables are empty by design.
- Git commit: `480d2501321429ca80b04f33ee631f2da152be91`.


### 2026-12-06 — lib/fidesLexicon.js
- Purpose: Search the verified FIDES lexicon before invoking AI translation.
- Exports / important functions: Named export `searchVerifiedLexicon({ language, text })`; maps the three app language names to `grc`, `hbo`, and `arc`; normalizes input to NFC; performs exact single-word lemma and inflected-form lookups; returns only entries and related senses/references with verified status, plus bibliographic source metadata.
- Dependencies / interfaces: Existing `lib/supabase.js` client; reads the five `fides_lexicon_*` tables under authenticated-user RLS policies.
- Change made: Added exact-match, verified-only lookup. Multi-word phrases and unmatched words return null so the Dictionary can continue to the AI translation service.
- Validation performed: Committed and fetched back from GitHub. Expo Snack compile and live database lookup test are pending.
- Git commit: `162bb0e18ec43c1c153757e49851de19539ab179`.

### 2026-12-06 — Screens/DictionaryScreen.js
- Purpose: Biblical Dictionary UI and translation/analysis flow.
- Exports / important functions: Default `DictionaryScreen`; language and direction selection, custom keyboard input, verified lexicon-first lookup, AI fallback, result display.
- Dependencies / interfaces: React Native, existing theme and Supabase client, `components/BiblicalKeyboard.js`, and new `lib/fidesLexicon.js`.
- Change made: Added a verified FIDES lexicon lookup before AI translation. Displays verified lemma/form matches, meanings, grammatical notes, verified Scripture references, and source citation when available. If there is no verified single-word match, it continues to the existing `fides-translate` Edge Function. A lexicon lookup error also falls through to the existing AI path.
- Validation performed: Updated file committed and fetched back from GitHub. Expo Snack compile and runtime tests are pending.
- Git commit: `b46ced4498e838f82a440aa774e7ef51b177b9a7`.
