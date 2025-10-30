# Testing Guide

This project is split into a Node.js backend (`server/`) and an Expo React Native client (`mobile/`). The commands below cover the minimal checks that should be run before opening a pull request.

## Prerequisites

- Node.js 18+
- npm 9+

Install dependencies in each workspace before running the commands:

```bash
cd server
npm install
cd ../mobile
npm install
```

## Backend (server)

Run the TypeScript build to type-check and compile the project:

```bash
cd server
npm run build
```

## Mobile app (mobile)

Run the Expo TypeScript check:

```bash
cd mobile
npx tsc --noEmit
```

To launch the Expo web preview for smoke testing:

```bash
npm run web
```

## Troubleshooting

If dependency installation fails because certain packages cannot be fetched (for example, when the npm registry blocks scoped packages such as `@langchain/google`), configure npm to use an accessible registry or mirror and retry the commands.
