# Hades

The part of [Styx](/projects/styx) that decides who belongs.

[Ask to join](https://www.montymi.com/join)

## The idea

Hades can prepare any change to who may use what, but it can’t approve one. Only the owner can, with a passkey. Each approval is signed and chained to the one before, so nobody can quietly rewrite the record. An assistant gets the same deal: it can read and draft, and the owner still decides.

## What it does

- **Requests and invitations.** People ask to join on a public page and follow their request on a page of their own. Every request is decided by a person.
- **Grants that end.** Access can carry an end date and stops by itself then. A suspended person is signed out of every app within 15 minutes.
- **Apps by members.** A member can publish an app and choose who gets in. Those apps sign people in on a separate instance, so they never learn which other apps a member uses.
- **Services as principals.** A service is admitted with its own key and granted access to one app at a time, and can be revoked like a person.
- **Peer networks.** Another operator can run their own network from the same code. Two networks join by an agreement both sign; neither governs the other's apps.
- **Keeping it honest.** An hourly check confirms the identity provider is still set as designed, and a restore drill proves the backups restore.

## How it fits

[Styx](/projects/styx) states who a person is. Hades records what the owner decided. [Charon](/projects/charon) checks each assistant request against that policy, and every app checks its own token again. [Authkit](/projects/authkit) is how an app reads the result.

## Not yet

- A second approver with their own passkey is held back until an exception needs one.
- Trust in a peer network caught lying is not suspended automatically.

## Source

This is the public project overview. The [source repository](https://github.com/montymi/hades) is private and requires GitHub access. Hades does not declare a release version, so the project records its source revision. The Started date records the earliest source history date, not a tagged release.
