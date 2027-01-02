# Styx

A private network for people, apps, devices, and assistants.

[Explore Styx](https://styx.montymi.com) · [Request access](https://montymi.com/join)

## The idea

Styx keeps three questions apart. Who is this? What may they do? What did they do? Styx answers the first with one sign-in. [Hades](/projects/hades) answers the second, and only the owner's passkey can change the answer. [Charon](/projects/charon) applies it to every request an assistant makes. [Mnemosyne](/projects/mnemosyne) watches what happened.

So an assistant that understands a request still cannot carry it out unless its person may.

## What you get

- **One way in.** Sign in once with your Google account, and every app you've been let into knows you. Ask to join with the address you'll sign in with; you follow your request on a page of your own, and every request is decided by a person.
- **Your apps, with your assistant.** [Connect](/projects/charon) gives Claude and other assistants one way to use the apps, with your identity and your permissions.
- **Apps of your own.** Members can publish an app here and choose who gets in. Published apps sign people in on their own instance, so they never learn which other apps a member uses.
- **Devices.** [Edge](/projects/edge) brings a television at home under the same sign-in and grants.
- **Your own network, if you'd rather.** An operator can run a separate network and join another by mutual agreement. Each keeps authority over its own apps.

## Where it came from

An early version of Styx was built as part of [Capstone](/projects/capstone). That work grew into the shared sign-in and app permissions used across the montymi apps.

## How it's built

Styx is built on ZITADEL for sign-in, OAuth / OIDC and roles. Around it sit Hades, Charon, and reusable libraries the apps share:

- [Authkit](/projects/authkit): sign-in and app-specific roles for any app.
- [Langkit](/projects/langkit): one contract for each app's own query language, which Charon uses.

## Not yet

- Events that let one service wake another are designed, and deferred until a second subscriber needs them.
- A home media library behind the Styx sign-in is planned.
- Setting up a peer network took about 25 manual steps on its first real run. Making it one command is open work.

## Source

This is the public project overview. The network's parts live in several private repositories; the [Styx repository](https://github.com/montymi/styx) holds the sign-in page and the member launcher. The Started date records the earliest source history date, not a tagged release.
