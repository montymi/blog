# Sesh

Organize projects into sessions with linked notes, tasks, tickets, and an assistant.

[Open Sesh](https://sesh.montymi.com)

## Where it came from

[sesh-cli](/projects/sesh-cli) grew into Sesh: a workspace that combines an assistant with a single input for capturing thoughts and managing work. Its Zettelkasten approach links each note to what you already know. That single-input method later carried into [Zettel](/projects/zettel), where linked notes and practice support memory for language learning.

## How the pieces fit

[Linguist](/projects/linguist) provides speech input and output. [Authkit](/projects/authkit) connects sign-in and role checks to [Styx](/projects/styx). [Langkit](/projects/langkit) gives the workspace language its grammar/check/run contract, and assistants use that language through [Connect](/projects/mcp).

The web app uses React, Django, PostgreSQL, and WebSockets. A sentence can read sessions, find notes, add a task, or update a ticket. The workspace language runs without a language model; the assistant can use a local or hosted model when one is configured.

## Source

Built with [Chandler Cree](https://github.com/ChandlerCree). Sesh remains marked as in development in the portfolio.

This is the public project overview. The [source repository](https://github.com/montymi/sesh) is private and requires GitHub access.
