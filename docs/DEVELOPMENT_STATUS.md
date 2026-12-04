# ABANTU FIDES — Development Checkpoint
Date: 2026-12-04

## Verified working in Expo Snack (user-confirmed)
- App.js: Welcome/Login, sign-in, Home, Learn -> Koine Greek -> B01 tested working.
- B01: nine lessons; progress persistence tested and confirmed.
- B02: Screens/KoineGreekB02Screen.js compiles with zero errors; opens from the Koine Greek dashboard; dashboard responds correctly.
- B02 navigation: LearnScreen opens the dashboard; B02 card opens B02; B02 back navigation returns to dashboard. User confirmed the B02 journey works.
- B01 navigation remains available.

## Source preservation
- GitHub repository: https://github.com/eddiewebs/Abantu-Fides
- B02 source is committed at Screens/KoineGreekB02Screen.js.
- App.js has existing commits in repository.
- Important: the current working versions of Screens/LanguageDashboardScreen.js and Screens/LearnScreen.js are not yet present in GitHub. The earlier dashboard source was shared in chat and patched by the user; the exact final Snack versions have not been independently retrieved. Do not claim these two files are backed up until their exact current source is committed.
- The repository is not yet a complete mirror of the Expo Snack project. Theme and several active screen files remain to be mirrored.
- Memory stores project decisions and checkpoints, not guaranteed verbatim source code.

## Current stable milestone
- Koine Greek B01 and B02 are both accessible through the language dashboard.
- B02 has its own AsyncStorage key: ABANTU_FIDES_KOINE_B02_PROGRESS.
- B01 progress remains under ABANTU_FIDES_KOINE_B01_PROGRESS.
- Do not reset either course's saved progress.

## Workflow rules
- Retrieve source from GitHub or Gmail before asking the user to paste it.
- Commit verified current source files after each stable milestone.
- Never overwrite existing repository files without fetching their current contents/SHA first.
- Treat Expo Snack as the live working app until all source files are mirrored and verified in GitHub.
