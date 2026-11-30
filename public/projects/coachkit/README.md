# Coachkit

A coach for any skill. An app supplies a domain that knows what the learner did and what went wrong; Coachkit decides what to practise, when each item comes back, and whether a block of training worked.

## What it does

Build daily practice plans from performance and review evidence. Schedule practice with spaced repetition, propose a focus, run training blocks, and track progress, daily goals, and streaks.

The Python backend supplies the coaching logic and storage helpers for SQLite or PostgreSQL. Its core uses only the standard library; the optional Web Push reminder has additional dependencies. The React frontend supplies daily-plan cards, training verdicts, trend lines, and reminder settings, using the host app's own words and design system.

## Where it is used

- **[Chess](https://chess.montymi.com)** is the first domain and maintains the source. Chess-specific gameplay and coaching screens remain in the app.
- **[LazyGrocer](https://chef.montymi.com)** uses Coachkit in the live meal-planning app.
- **[Zettel](https://zettel.montymi.com)** copies the backend and frontend kits from Chess, adapting the coach to language practice and conversations.
- **[Gymini](https://gym.montymi.com)** uses the backend to turn workout logs into habit proposals, two-week focus blocks, and verdicts on progress.

## Source

Coachkit currently lives in the private [Chess repository](https://github.com/montymi/chess): the [Python backend](https://github.com/montymi/chess/tree/main/backend/coachkit) and [React frontend](https://github.com/montymi/chess/tree/main/frontend/src/coachkit). These source links require GitHub access. This is the public project overview.

The backend declares version 0.1.0. The Started date records its extraction into a reusable library on November 27, 2026, not a tagged release. A future move beside authkit and langkit in Charon is planned; Chess remains the source of truth today.
