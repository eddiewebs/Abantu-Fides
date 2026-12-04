# ABANTU FIDES — Project Status

_Last updated: 2026-12-04_

## 1. Product identity

- Product: ABANTU FIDES
- Purpose: Biblical Language Academy and learning platform
- Tagline: **Faith. Knowledge. Wisdom.**
- Initial language pathways: Koine Greek, Biblical Hebrew, Biblical Aramaic
- Intended audience: theology students, seminaries, universities, and independent learners
- Interface language: English

## 2. Agreed design

- Preserve the burgundy-and-gold Christian academic emblem as the intended app icon.
- Light theme: background #F5F0E7; surface #FFFCF6; burgundy #541C2B / #3D1420; gold #B18A4A.
- Dark theme: background #211F1E; surface #252322.
- Main navigation: Home, Learn, FIDES AI, Library, Profile.
- Do not reorganize the existing layout or component arrangement unless explicitly requested.
- Theme-only changes should normally be limited to colors and fonts.

## 3. Technology and architecture

- React Native application developed in Expo Snack: @tarantula_webs/abantu-fides
- Supabase authentication and public profiles table with owner-based Row Level Security policies.
- AsyncStorage and persistent session handling.
- ThemeContext and shared theme colors/fonts.
- Existing known structure includes App.js, components, lib, theme, and Screens.

Known screen files:
- AcademicProfileScreen.js
- AIScreen.js
- ForgotPasswordScreen.js
- HomeScreen.js
- LearnScreen.js
- LibraryScreen.js
- LoginScreen.js
- ProfileScreen.js
- RegisterScreen.js
- WelcomeScreen.js
- LanguagePathwayScreen.js

Known components:
- Header.js
- BottomNavigation.js
- FeatureCard.js

Known library/configuration:
- lib/supabase.js
- theme/colors.js
- theme/ThemeContext.js

This list is a record of files previously discussed in the development conversation. It is **not proof that these files have already been committed to this repository**. The repository must be populated from the verified current Expo Snack source.

## 4. Functional state recorded at last checkpoint

- Account registration, login, logout, and profile saving had been tested successfully.
- Student profiles were appearing in Supabase.
- Password recovery was deferred to final testing due earlier redirect/OTP issues.
- Learn screen language cards navigate to LanguagePathwayScreen.
- A nine-lesson B01 Koine Greek beginner pathway was supplied as a replacement for LanguagePathwayScreen.js.
- The user had not yet confirmed that the nine-lesson replacement was installed and running.
- A correction was identified for B01-L02: in ἀγάπη the vowel letters are α, α, η; breathing marks and accents are diacritics, not extra letters.
- `components/GreekAlphabetTrainer.js` is committed as a standalone component. It has not yet been integrated into LanguagePathwayScreen or runtime-tested in Snack.
- `curriculum/koineGreekB02.js` is committed as a standalone six-lesson content module. It covers the article, first/second/selected third-declension nouns, adjectives, pronouns, and prepositions. It requires academic review.
- On 2026-12-04, the user supplied the current `LanguagePathwayScreen.js` source in chat. A revised version was committed at `Screens/LanguagePathwayScreen.js`, preserving the supplied B01-L01 and connecting B02 plus the alphabet trainer. It has not yet been installed in Expo Snack or runtime-tested.
- The screen now requires all quiz answers before submission and displays explanations after submission. B03/B04 remain placeholders; Hebrew and Aramaic remain unavailable.
- To install the revised screen in Snack, the project must also contain `components/GreekAlphabetTrainer.js` and `curriculum/koineGreekB02.js` at the matching paths. The screen imports both files.

## 5. Curriculum roadmap

1. Verify and stabilize B01 (Koine Greek beginner pathway).
2. Add interactive alphabet practice.
3. Add vocabulary flashcards and matching exercises.
4. Add lesson completion and progress persistence.
5. Add a comprehensive B01 assessment.
6. Develop B02, B03, and B04 with academic review.
7. Build Biblical Hebrew pathway.
8. Build Biblical Aramaic pathway.
9. Complete FIDES AI and Digital Library workflows.
10. Conduct authentication, security, accessibility, and device testing.

## 6. Safety and quality rules

- Do not change Supabase credentials, authentication, profile schema, or RLS policies casually.
- Never commit service-role keys, passwords, private tokens, or other secrets.
- Use environment variables or secure project configuration for credentials.
- Do not claim curriculum is academically certified; seek qualified biblical-language review before publication.
- Preserve working functionality and make incremental, testable changes.
- Update the source file register whenever a file is added or modified.


## 7. Latest recovery and code repair — 2026-12-04

- A malformed literal escaped newline in `components/GreekAlphabetTrainer.js` was corrected in GitHub. This was a definite JavaScript syntax issue in the committed component.
- The correction has not yet been installed in Expo Snack or runtime-tested.
- The committed `Screens/LanguagePathwayScreen.js` still contains only the recovered B01-L01 lesson. It must not replace the user's previously working nine-lesson B01 until the complete nine-lesson source is recovered and merged.
- The current GitHub repository does not yet contain the full app shell or theme files (including `App.js`, `theme/colors.js`, and `theme/ThemeContext.js`), so full-project build validation cannot yet be performed from this repository.
