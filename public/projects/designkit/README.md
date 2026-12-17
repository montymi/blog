# Designkit

Designkit is the design system and the [next-template configurator](/projects/next-template). It covers the visual language of a website and the controls for adapting it: typography, semantic colors, spacing, corners, and interface components.

## Configure a website

[Open the design configurator](https://template.montymi.com). Choose **Customize UI**, adjust the light and dark palettes, fonts, spacing, and radii, and preview the result across the starter. Export the configuration or, when the hosted GitHub integration is enabled, create a fork that retains it. The configurator lives in the public [next-template repository](https://github.com/montymi/next-template).

## How it relates to Coachkit

[Coachkit](/projects/coachkit) is the coaching system: practice plans, review schedules, training blocks, reminders, and feedback. Its screens use Designkit's interface components. Designkit defines and configures the presentation; Coachkit decides how practice is organized and reviewed.

## Use the component package

The reusable `@montymi/designkit` package targets React 18 and Tailwind 3. The next-template starter has its own implementation and configuration format; use its setup guide for that workflow.

## Start a screen

Install the `@montymi/designkit` release tarball from [montymi/kits releases](https://github.com/montymi/kits/releases), checking its hash against `SHA256SUMS`. The [installation guide](https://github.com/montymi/kits#installing) explains release URLs and provenance.

Use the Tailwind preset and include the package's source in Tailwind's content paths. Load `@montymi/designkit/tokens.css` before the Tailwind directives, and load Newsreader and IBM Plex Sans/Mono in the app.

```tsx
import { Button, Meter } from '@montymi/designkit';
```

Use semantic names such as `bg-surface` and `text-muted` so components work with either theme. The app keeps its own content and layout.

## Source

[Source and setup guide](https://github.com/montymi/kits/tree/main/designkit). The kit is public and MIT licensed; no network membership is required to install it. The project records package version 0.1.0.
