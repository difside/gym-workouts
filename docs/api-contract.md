# API Contract Draft

All APIs should be versioned under `/v1` and return JSON suitable for web and Kotlin Multiplatform clients.

## Core Endpoints

- `GET /v1/exercises` - list published exercises.
- `GET /v1/exercises/{id}` - exercise details with primary media.
- `GET /v1/workout-templates` - list published workout templates.
- `GET /v1/workout-templates/{id}` - template sections and ordered exercises.
- `POST /v1/sessions` - start a workout session.
- `PATCH /v1/sessions/{id}` - finish/reset/update a session.
- `POST /v1/sessions/{id}/sets` - save or update set records.
- `GET /v1/me/history` - current user workout history.
- `POST /v1/trainer/invites` - trainer invites trainee.
- `GET /v1/trainer/trainees/{id}/progress` - trainer reads linked trainee progress.
- `POST /v1/trainer/comments` - private trainer comment.

## DTO Guidelines

- Use stable string UUIDs.
- Use ISO-8601 timestamps.
- Return media as explicit objects: `type`, `url`, `thumbnail_url`, `license_status`.
- Do not return HTML as API data.
- Keep units explicit: `weight_kg`, `duration_sec`, `rest_sec`.

## Frontend Repository Modules

The static prototype now has cloud-ready repository modules that mirror this API contract:

- `src/api/httpClient.js` - small JSON HTTP client with typed API errors.
- `src/repositories/workoutRepository.js` - exercise, template, session, set, and history calls.
- `src/repositories/trainerRepository.js` - trainer invite, trainee progress, and private comment calls.
- `src/config/runtimeConfig.js` - reads runtime config from `window.GYM_WORKOUTS_CONFIG`.

These modules are intentionally not wired into the localStorage app yet; they define the seam for switching persistence to the backend without changing UI behavior first.
