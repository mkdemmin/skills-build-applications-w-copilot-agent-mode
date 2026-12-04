# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.
- Presentation tier decision: Keep rendering and request state in the React pages/components, using the shared API client and relative `/api` paths. Each capability should expose accessible loading, empty, and error states.
- Logic tier decision: Keep HTTP handling in Express routes and capability behavior in `octofitService`. Validate request data and references before persistence, and return deliberate 4xx responses for invalid input or missing users rather than leaking database cast errors.
- Data tier decision: Enforce required fields and relationships in the Mongoose models. Preserve the seed script's idempotent upserts and unrelated application data.
- Activity tracking approach: Accept `userId`, `teamId`, `type`, and positive `minutes`; validate both IDs and confirm the referenced user and team exist. Compute `points` at one point per minute, consistent with the seeded activities, and set `occurredAt` when creating the record.
- Team management approach: Require a non-empty name; preserve the submitted name and mascot. Accept member IDs only for existing users and persist them as team-member references.
- Leaderboard approach: Sum activity points by team, order totals descending with team name as a deterministic tie-breaker, and add one-based ranks.
- Workout suggestions approach: Find the user by email or return a 4xx if there is no match. Prefer a workout matching the user's fitness goal; if unavailable, use recent activity to choose a matching focus. Include a short reason that identifies the goal or activity pattern.

## Test plan

Record the commands you run and what each failure means.

- Data tier: `npm run test:data --prefix octofit-tracker/backend` checks model validation and idempotent, non-destructive seed behavior. Validation failures indicate missing schema requirements; seed failures indicate broken links, duplicate records, or lost existing data.
- API: `npm run test:api --prefix octofit-tracker/backend` checks HTTP status codes, input/reference validation, persistence, leaderboard aggregation, and goal/activity-based suggestions. Failures indicate a route/service contract or persistence error; malformed input must not produce a 5xx.
- Presentation: `npm test --prefix octofit-tracker/frontend` checks API-backed rendering and accessible loading, empty, and failure states. Failures indicate missing or incorrect content, requests, or user feedback.
- Backend build: `npm run build --prefix octofit-tracker/backend` checks TypeScript compilation; failures indicate backend type or build errors.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` checks frontend compilation and bundling; failures indicate frontend type or build errors.

Baseline recorded on 2026-12-04: the data suite had 4 failures and 1 pass (required-field validation for User, Team, Activity, and Workout); the API suite had 4 failures (invalid requests returned 501, leaderboard was empty, and suggestions did not match the user's goal/activity); the frontend suite had 15 failures (3 content/request checks and loading, empty, and error-state checks on all 4 routes). The backend and frontend build commands were not run.
