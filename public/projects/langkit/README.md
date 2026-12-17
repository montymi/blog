# Langkit

A reusable contract for app query languages, published in [montymi/kits](https://github.com/montymi/kits). Its core uses only standard-library Python.

## One contract, app-owned languages

Each app supplies its own parser and domain vocabulary. Langkit gives those different languages the same three operations:

- **grammar** describes verbs, examples, and capabilities.
- **check** returns the parsed sentence, tokens, canonical form, and effect, or a refusal.
- **run** binds execution to that interpretation and returns a consistent result.

The execution helpers provide dry runs before changes, version binding, atomic batches, and idempotency hooks. The app supplies its execution logic, transactions, and persistence; it declares which capabilities it supports.

## In use

[Chess](/projects/chess), [LazyGrocer](/projects/lazygrocer), [Zettel](/projects/zettel), [Gymini](/projects/gymini), and [Sesh](/projects/sesh) use the shared language contract. [Connect](/projects/mcp) consumes the shared language contract to discover and invoke their capabilities. The same library can support other apps without imposing one universal parser.

The optional FastAPI adapter mounts declared read actions and uses [Authkit](/projects/authkit) to verify the caller's identity and permissions.

## Source

The package declares version **0.5.1**. [View the public source](https://github.com/montymi/kits/tree/main/langkit) and the [installation guide](https://github.com/montymi/kits#installing). Install a release wheel by URL with the SHA-256 from its `SHA256SUMS`; releases carry build provenance attestations. No access to a private repository is required.
