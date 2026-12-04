# ABANTU FIDES — Development Checkpoint
Date: 2026-12-04

## Verified working in Expo Snack (user-confirmed)
- App.js: Welcome/Login, sign-in, Home, Learn -> Koine Greek -> B01 tested working.
- B01: nine lessons; progress persistence tested and confirmed.
- B02: Screens/KoineGreekB02Screen.js compiles with zero errors; opens from the Koine Greek dashboard; dashboard responds correctly.
- B02 navigation: LearnScreen opens the dashboard; B02 card opens B02; B02 back navigation returns to dashboard. User confirmed the B02 journey works.
- B01 navigation remains available.

## Source recovery and preservation
- GitHub repository: https://github.com/eddiewebs/Abantu-Fides
- Screens/LearnScreen.js has now been created from the latest sent email (4 Dec 2026, 18:30 UTC). It contains the working dashboard, B01 and B02 navigation callbacks.
- Screens/LanguagePathwayScreen.js has been updated from the latest sent email (4 Dec 2026, 18:31 UTC), including the B01 AsyncStorage progress key.
- Screens/KoineGreekB02Screen.js already exactly matched the recovered sent email (4 Dec 2026, 18:02 UTC); its source is committed.
- App.js already exists in GitHub and was left unchanged.
- Important: Screens/LanguageDashboardScreen.js is still missing from the repository and was not found as a standalone source in the sent-email search. Do not invent or claim it is backed up until recovered/reconstructed and checked.
- The repository is not yet a complete mirror of the Expo Snack project. Theme and several active screen files remain to be mirrored.
- Memory stores project decisions and checkpoints, not guaranteed verbatim source code.

## Current stable milestone
- Koine Greek B01 and B02 are both accessible through the language dashboard in the user's working Snack app.
- B02 has its own AsyncStorage key: ABANTU_FIDES_KOINE_B02_PROGRESS.
- B01 progress remains under ABANTU_FIDES_KOINE_B01_PROGRESS.
- Do not reset either course's saved progress.

## Workflow rules
- Retrieve source from GitHub or Gmail before asking the user to paste it.
- Commit verified current source files after each stable milestone.
- Never overwrite existing repository files without fetching their current contents/SHA first.
- Treat Expo Snack as the live working app until all source files are mirrored and verified in GitHub.
