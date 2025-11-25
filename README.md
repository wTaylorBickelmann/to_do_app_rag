# Task Orbit

Task Orbit is a Trello-inspired personal planning system that pairs a cross-platform mobile app with an LLM-powered backend. Gemini analyzes your cards using retrieval-augmented generation to offer nightly nudges, card-specific guidance, and proactive suggestions for what to tackle next.

## Project structure

```
.
├── mobile/     # Expo React Native app for Android and iOS
├── swiftui/    # SwiftUI multi-platform app for iOS and macOS
└── server/     # Express + LangChain API with SQLite persistence
```

## Features

- **Three-column board** (Today, Upcoming, Completed) optimised for individual planning.
- **Nightly reminder** via local notifications prompting you to capture tomorrow's focus list.
- **Gemini advice** for every new card, blending recent context via RAG.
- **Future-task suggestions** generated from your existing backlog for quick backlog grooming.

## Getting started

### Requirements

- Node.js 18+
- pnpm, npm, or yarn
- Expo CLI (`npm install -g expo-cli`) for running the mobile client
- A Google Generative AI API key for Gemini (https://makersuite.google.com/app/apikey)

### Backend setup (`server/`)

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your GOOGLE_API_KEY (and optional DB path or model override)
npm run dev
```

The API listens on `http://localhost:4000` by default and persists tasks to `task_orbit.db` using SQLite.

### Mobile app (`mobile/`)

```bash
cd mobile
npm install
# Point the app to your API instance
export EXPO_PUBLIC_API_URL="http://localhost:4000"
npx expo start
```

Use the Expo Go app or an emulator (Android Studio / Xcode) to open the project. The home screen renders the board, suggestions, and controls for managing tasks.

### SwiftUI multi-platform app (`swiftui/`)

The SwiftUI build targets iOS and macOS from a single codebase and mirrors the Trello-style board plus Gemini coaching.

1. Open `swiftui/TaskOrbit` in Xcode 15+.
2. Add an environment variable `GEMINI_API_KEY` to your scheme (or rely on the offline heuristics baked into the app).
3. Run on iPhone, iPad, or macOS. Drag cards between columns, mark them done, and hit **Refresh** to fetch fresh Gemini tips informed by your recent tasks.

### Suggested workflow

1. Launch the backend and mobile app.
2. Add cards for Today or Upcoming. Gemini responds with actionable bullet-point tips.
3. Swipe down in the app (or use the refresh button) to update suggestions informed by your backlog.
4. Each evening, respond to the notification prompt to keep tomorrow's board curated.

## Customisation

- Adjust the nightly reminder time in `mobile/App.tsx` by editing the scheduled trigger.
- Change colour palette and sizing in `mobile/src/theme.ts`.
- Modify prompt wording or retrieval behaviour in `server/src/rag.ts`.
- Supply custom app icons or splash art by adding PNGs under `mobile/assets/` and referencing them in `mobile/app.json` (the Expo defaults are used otherwise).

## Limitations

- Without a `GOOGLE_API_KEY`, the server falls back to lightweight, offline heuristics for advice and suggestions.
- The prototype uses an in-memory vector store (re-hydrated from SQLite on boot). For production-scale histories, swap in a persistent store such as Pinecone or Postgres pgvector.

## License

MIT
