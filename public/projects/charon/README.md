# Charon

The gateway assistants use to reach the apps. Its public name is Connect.

[Open Connect](https://connect.montymi.com)

## What it does

One connector reaches every app through that app's own language. An assistant can discover what each app can do, check a sentence without running it, and then read or act. Each request is decided by a policy compiled from the owner's rules before it reaches the app, and the app checks its own token again.

The root is a landing page for people; `/mcp` is the assistant connector, `/rest/v1` is the HTTP API, and `/rest/v1/ws` carries live events.

To add a Claude custom connector, use:

```text
https://connect.montymi.com/mcp
```

## How it fits

[Styx](/projects/styx) states who a person is and [Hades](/projects/hades) records what they may do. Charon carries a request across and checks its fare; it never makes the rules. [Langkit](/projects/langkit) is the contract each app's language follows.

## Not yet

An event layer that lets one service trigger another is planned and not built.

## Source

This is the public project overview. The [source repository](https://github.com/montymi/charon) is private and requires GitHub access. Charon does not declare a release version, so the project records its source revision. The Started date records the earliest source history date, not a tagged release.
