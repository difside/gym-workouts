# Public Scale Architecture

## Goal

Turn the current personal workout tracker into a public workout platform for thousands of users, with a cloud workout library, user progress tracking, and future trainer/trainee features. The architecture must support web now and Kotlin Multiplatform mobile apps later.

## Recommended Stack

- Frontend: modular web app now; migrate to React/Vite or Next.js when the UI grows beyond the static MVP.
- Backend: Supabase Auth, Postgres, Storage, Realtime, and Edge Functions.
- Media: Supabase Storage or S3-compatible storage fronted by CDN.
- Mobile readiness: versioned REST/JSON API with stable DTOs that KMP can consume.

## Product Phases

### Phase 1: Self-serve public MVP

- User signup/login.
- Browse published workout templates.
- Start workout sessions, complete sets, reset sets, finish sessions.
- Persist history across devices.
- Admin-managed exercise/workout/media library.

### Phase 2: Trainer workflows

- Trainer profiles.
- Invite/accept trainee relationship.
- Trainer dashboard for linked trainees.
- Private trainer comments on sessions and exercises.
- Assigned workout programs and schedule.

### Phase 3: Mobile/KMP support

- Freeze `/v1` API contracts.
- KMP apps use the same auth/session/workout APIs as web.
- Media URLs are CDN-backed and client-neutral.

## Media Policy

Development may use external references, but public launch content should be uploaded/licensed media. Store source attribution and license status per media item so unlicensed embeds do not accidentally become production content.

## Security Model

- Enforce permissions with database row-level security, not just frontend checks.
- Users can read public workouts and their own progress.
- Trainers can read/comment only on accepted trainee relationships.
- Admins manage global content and media.

## Trainer Privacy Implementation

The Supabase schema includes RLS policies for the trainer/trainee model. A trainer can read progress and create private comments only after an accepted relationship exists in `trainer_trainee_links`. Trainees and trainers can both read the private comments for their relationship; unrelated users cannot.
