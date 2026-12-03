# ABANTU FIDES — Source File Register and Backup Policy

_Last updated: 2026-12-03_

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
\n\n### 2026-12-03 — components/GreekAlphabetTrainer.js\n- Purpose: Interactive Koine Greek alphabet reference and practice component for B01.\n- Exports / important functions: Default `GreekAlphabetTrainer`; 24-letter data, letter explorer, 24-question shuffled quiz, answer feedback, completion score, restart.\n- Dependencies / interfaces: React hooks and React Native View, Text, Pressable, ScrollView, StyleSheet; self-contained palette; no props required.\n- Change made: Reworked practice into one finite round containing every letter once; added results/retry state; improved pronunciation caveats and notes for sigma/rho; corrected navigation button sizing.\n- Validation performed: Source reviewed and GitHub commit verified. Runtime rendering in Expo Snack has not yet been tested after this update.\n- Git commit: `85d71c0868f965c0018a323250383cc5fa93c5d9` (with preceding feature commit `d24775d538b44f87c22ea420baac21d6a9b118c0`).\n