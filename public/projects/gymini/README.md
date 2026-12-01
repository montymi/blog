# Gymini

Plan your training in one sentence, log what you did, and get the next session right.

[Open Gymini](https://gym.montymi.com)

## What it does

Build a training program around your goal, experience, equipment, movement limits, and time per session. Browse exercises, find alternatives, and train along with a rest timer.

Log sets, reps, weights, reps in reserve, and pain. The next session follows that history: weights progress when you reach the top of the rep range, exercises change when a movement hurts, and training gets lighter after time away. The same request with the same log produces the same program.

The coach uses that log to propose two weeks on one habit, such as leaving reps in reserve. It compares those weeks with the ones before to see whether the habit improved. Subscribe to a program in your calendar to see upcoming sessions and links to log them; the feed updates as your training changes.

## The training language

Write a program in one sentence:

```text
plan 3 sessions a week for strength over 8 weeks returning with dumbbells, bench max 45 min
```

The language has fourteen verbs. Read with `plan`, `swaps`, `exercises`, `exercise`, `programs`, `today`, `history`, and `coach`. Record changes with `save`, `delete`, `log`, `missed`, `focus`, and `rest`.

Try [exercises for hinge with dumbbells](/q/exercises%20for%20hinge%20with%20dumbbells) on this portfolio. In Gymini, save a program, record a set with `log goblet-squat 3x8 @ 20 kg rir 2`, or ask `coach` about your practice. Assistants use the same language through [Connect](https://connect.montymi.com), with your sign-in and permissions.

## How it is built

Next.js, React, and Tailwind on the frontend; Flask and PostgreSQL on the backend. The planner uses explicit rules rather than a language model.

Gymini started from [LazyGrocer](/projects/lazygrocer), keeping its design system and shared app foundations. It uses [Authkit](/projects/authkit) for sign-in through [Styx](/projects/styx), [Langkit](/projects/langkit) for grammar/check/run, and [Coachkit](/projects/coachkit) for training habits and focus blocks.

## Source

The frontend package declares version 1.0.0. The Started date records the first source commit on November 30, 2026, not a tagged release.

This is the public project overview. The [source repository](https://github.com/montymi/gymini) is private and requires GitHub access.
