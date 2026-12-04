# ABANTU FIDES — Development Checkpoint
Date: 2026-12-04

## Verified working in Expo Snack (user-confirmed)
- App.js: Welcome/Login, sign-in, Home, Learn -> Koine Greek -> B01 tested working.
- B01: nine lessons; progress persistence tested and confirmed.
- B02: Screens/KoineGreekB02Screen.js compiles with zero errors in Expo Snack.
- LearnScreen: current dashboard/pathway navigation works for B01.

## Source preservation
- GitHub repository: https://github.com/eddiewebs/Abantu-Fides
- B02 source recovered from the user's sent Gmail message and committed as Screens/KoineGreekB02Screen.js.
- Current B02 commit: b602a08fd8bb7a1addc60a380c825f6e735746dc
- App.js has existing commits in repository.
- Repository is not yet a complete mirror of the Expo Snack project. Current audit found only App.js, README.md, Screens/LanguagePathwayScreen.js, components/GreekAlphabetTrainer.js and curriculum/docs folders at the root before the B02 addition; theme and several active screen files were not present.
- Do not claim full project backup until every active Snack source file has been committed and verified.

## Current task
Connect B02 to LanguageDashboardScreen and LearnScreen.
- Dashboard currently lists B01 as available and B02-B04 as planned.
- B02 file is located directly at Screens/KoineGreekB02Screen.js.
- Its theme imports are correct for that path: ../theme/ThemeContext and ../theme/colors.
- Dashboard should mark B02 available, set totalLessons: 9 and storageKey: ABANTU_FIDES_KOINE_B02_PROGRESS.
- Add onOpenB02 prop and route B02 card press to it.
- LearnScreen should import KoineGreekB02Screen, maintain a showKoineB02 state, render B02 screen when selected, and pass onOpenB02 to LanguageDashboardScreen.
- Preserve B01 route and B01 AsyncStorage key. Do not reset either course's saved progress.

## Workflow rules
- Retrieve source from GitHub or Gmail before asking user to paste code.
- Commit verified current source files after each stable milestone.
- Never overwrite existing repository files without fetching their current contents/SHA first.
- Treat Expo Snack as the live working app until all source files are mirrored and verified in GitHub.
