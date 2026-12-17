# Coachkit

A coach for any skill. An app supplies a domain that knows what the learner did and what went wrong; Coachkit decides what to practise, when each item comes back, and whether a block of training worked.

## Coaching built on the design system

Coachkit is the coaching system. [Designkit](/projects/designkit) is the design system and the next-template configurator. Coachkit uses its general interface components to present domain-specific practice plans and feedback.

## What it does

Build daily practice plans from performance and review evidence. Schedule practice with spaced repetition, propose a focus, run training blocks, and track progress, daily goals, and streaks.

The Python backend supplies the coaching logic and storage helpers for SQLite or PostgreSQL. Its core uses only the standard library; the optional Web Push reminder has additional dependencies. The React frontend supplies daily-plan cards, training verdicts, trend lines, and reminder settings, using the host app's own words and design system.

## Where it is used

- **[Chess](https://chess.montymi.com)** was the first domain. Chess-specific gameplay and coaching screens remain in the app.
- **[LazyGrocer](https://chef.montymi.com)** uses Coachkit in the live meal-planning app.
- **[Zettel](https://zettel.montymi.com)** uses the backend and frontend kits, adapting the coach to language practice and conversations.
- **[Gymini](https://gym.montymi.com)** uses the backend to turn workout logs into habit proposals, two-week focus blocks, and verdicts on progress.

## Source

Coachkit is public in [montymi/kits](https://github.com/montymi/kits/tree/main/coachkit), with Python package `montymi-coachkit` and React package `@montymi/coachkit`. Both record version 0.1.0. It was extracted from Chess; the shared source now lives in Kits.

Use the [installation guide](https://github.com/montymi/kits#installing) for release URLs and hashes. The React screens use [Designkit](/projects/designkit).
