# ABANTU FIDES

**Faith. Knowledge. Wisdom.**

ABANTU FIDES is a Biblical Language Academy and learning platform for theology students, seminaries, universities, and independent learners. Its initial learning pathways focus on **Koine Greek**, **Biblical Hebrew**, and **Biblical Aramaic**.

## Project documentation

- [Project status and development roadmap](docs/PROJECT_STATUS.md)
- [Source file register and backup policy](docs/SOURCE_FILE_REGISTER.md)

## Product principles

- Preserve the agreed burgundy-and-gold Christian academic identity and emblem.
- Keep the existing app navigation and screen structure unless a change is explicitly agreed.
- Prioritize academically accurate, clearly explained biblical-language learning.
- Keep student progress and learning activities understandable and dependable.
- Treat uploaded-library answers as document-grounded and provide page references where available.
- Protect authentication, user profiles, and database policies when changing unrelated features.

## Current development environment

The working application is a React Native project developed in Expo Snack. Supabase is used for authentication, student profiles, and private library storage. The Library screen uses `expo-document-picker`, `react-native-webview`, and `tus-js-client` for multi-file selection, in-app catalogue browsing, and resumable chunked uploads. Add `tus-js-client` to the Expo Snack dependencies whenever syncing the Library source.

The repository is the canonical source of truth for exact source code and version history. See the source file register before making or replacing files.
