# StudyFlow AI MVP

This repo contains:
- `app/` Expo React Native client
- `backend/` Node + Express API
- `shared/` shared types

## Workflow (Iterative Steps)
1. Build UI screens and navigation in `app/`.
2. Add API routes and business logic in `backend/`.
3. Wire AI modules in backend + client services.
4. Add calendar sync + notifications.
5. Add subscriptions (IAP) and gating.

## Quick Start
### Client
```bash
cd app
npm install
npm run start
```

### Backend
```bash
cd backend
npm install
npm run dev
```

### Database
Run the SQL in `backend/sql/001_init.sql` against your Postgres instance, then set `DATABASE_URL` in `backend/.env`.

## Testing Modules
- UI: run Expo, click through Auth -> Main tabs, Add Task screen.
- Scheduler: POST `/scheduler/suggest` with tasks + weeklyAvailability.
- AI tools: POST `/ai/summarize` `/ai/flashcards` `/ai/questions` with text.
- Analytics: POST `/analytics/progress` with tasks + completionHistory.
- Subscription: POST `/subscription/verify` then GET `/subscription/entitlements`.

## Auth Flow
All non-auth endpoints require a Bearer token returned from `/auth/signup` or `/auth/login`.
The client sets this automatically after login.

## IAP Notes
`react-native-iap` requires a custom dev build (not Expo Go). Use product id `studyflow_premium_monthly`.

## App Store
See `docs/app-store/APP_STORE_CHECKLIST.md` and templates in `docs/app-store/`.

## Preview Site
Netlify: https://studyflow-ai-preview.netlify.app

## Quality Improvements
- Onboarding screen with goal selection
- Focus timer for study sessions
- Offline task cache with AsyncStorage
- Calendar conflict detection before syncing
- Tutor chat uses task context
