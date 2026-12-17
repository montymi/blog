# Authkit

Reusable sign-in and authorization for apps, published in [montymi/kits](https://github.com/montymi/kits).

## What it provides

Authkit implements OAuth / OIDC sign-in, PKCE, verified identity tokens, and app-specific roles. An app receives a subject and its own role claims. Session renewal rechecks access; logout notices let the app end the corresponding sessions.

Identity-provider-specific claims are isolated behind an adapter. Each app supplies its configuration and keeps its own account data and session handling.

## In use

[Chess](/projects/chess), [LazyGrocer](/projects/lazygrocer), [Zettel](/projects/zettel), [Gymini](/projects/gymini), and [Sesh](/projects/sesh) use the shared identity contract. Apps can install release artifacts from the public Kits repository. [Langkit](/projects/langkit) also uses Authkit's bearer verification in its optional FastAPI adapter.

## Release

The current package version is **0.4.0**. See the [installation guide](https://github.com/montymi/kits#installing) for release wheels, hashes, and provenance.

**0.2.0** is the first public release, published as `montymi-authkit` in [montymi/kits](https://github.com/montymi/kits) (MIT, tagged `authkit-v0.2.0`). A new app can install it by URL with its SHA-256, and each release carries a build provenance attestation, so the bytes can't change under the app. A `floor.json` in the repository records the lowest version of each kit an app may run. Sign-in now pins the network's issuer and finds a non-public app only by its address, and the route check also covers routes inside included routers. It supports public clients, so a member's published app signs in with PKCE and no secret.

Earlier versions lived in the private Charon repository. Kits is a separate repository so apps can install what they share without access to anything private.

## Source

[View the source in montymi/kits](https://github.com/montymi/kits/tree/main/authkit).
