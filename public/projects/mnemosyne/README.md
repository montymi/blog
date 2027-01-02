# Mnemosyne

How I keep an eye on the apps on [Styx](/projects/styx). The app itself is called Observation.

[Open Observation](https://observation.montymi.com)

## One answer, two readers

`brief` says what needs a look in the last seven days and what to do next. An assistant gets it as one short answer, and the first screen shows the same answer. Each item can be copied as a prompt for an assistant.

The rules are fixed and written down:

- **Needs a look:** an action that failed, or an operation whose slowest twentieth took five seconds or more.
- **Gets in the way:** requests refused before they matched any action, and actions an app refused, paused, or skipped.
- A denied call is the policy working, so it is not listed.

## The numbers underneath

Request volume, response classes, and 95th-percentile latency per release, over a window of 1, 7, or 30 days ending on any day in the past year. Every app reports each completed request through the shared Observationkit library. The dashboard shows aggregates only.

## Not yet

Only [LazyGrocer](/projects/lazygrocer) reports product-level events. The other apps report requests alone.

## Source

This is the public project overview. The [source repository](https://github.com/montymi/mnemosyne) is private and requires GitHub access. Mnemosyne does not declare a release version, so the project records its source revision. The Started date records the earliest source history date, not a tagged release.
