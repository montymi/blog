# Zettel

Learn a language in your own Zettelkasten, with a coach.

[Open Zettel](https://zettel.montymi.com)

## Where it came from

[sesh-cli](/projects/sesh-cli) grew into [Sesh](/projects/sesh), whose single input combined capturing thoughts with a Zettelkasten of linked notes. Zettel carries that approach into language learning: connect words and grammar to what you already know, then practise recalling them.

## What it does

Keep words, phrases, and grammar points as linked notes, with meanings, examples, and your own words around them. Practice comes from those notes, and spaced repetition decides what comes back each day.

Study Spanish, French, German, Italian, or Portuguese. Each language has its own notes and coach, with starter vocabulary and grammar lessons. Build flashcard decks, read sentences with one new word, and track vocabulary and grammar progress.

The coach reads your exercise sets and conversations to propose a focus for practice. Talk with Claude through Connect; mistakes from each conversation become notes to learn from.

## The Zettel language

Zettel has its own language for reading and growing your notes through [Connect](https://connect.montymi.com). Read with `today`, `notes casa`, `note estar`, or `languages`. Switch languages with `learn french`, add a note with `add "la casa" means "the house" on gender`, and record a conversation with `talked 12 sentences about "ordering coffee"`.

During a conversation, `mistake "soy cansado" should be "estoy cansado" because "tired is a state" on ser-estar` makes the correction something to practise. Montymi can check these sentences; Claude runs them through Connect with your sign-in and permissions.

## How it is built

React, Vite, and Tailwind on the frontend; FastAPI and SQLite on the backend. Zettel reuses [Coachkit](/projects/coachkit) for its coach and shared interface patterns originating in Chess, now available as [Designkit](/projects/designkit), with authkit and langkit for sign-in and its connection to the Styx gateway.

## Source

The frontend package declares version 0.1.0. The Started date records the first source commit on November 27, 2026, not a tagged release.

This is the public project overview. The [source repository](https://github.com/montymi/zettel) is private and requires GitHub access.
