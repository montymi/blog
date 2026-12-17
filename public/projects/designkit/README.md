# Designkit

Designkit is the design system and the [next-template configurator](/projects/next-template). It covers the visual language of a website and the controls for adapting it: typography, semantic colors, spacing, corners, and interface components.

## Configure a website

[Try the configurator on this page](/projects/designkit#specimen). Choose **Customize website** from any page, adjust the light and dark palettes, fonts, spacing, and radii, and see the whole website respond. The design stays in this browser across pages and reloads. **Reset preview** restores the website defaults and system theme. Download JSON to keep the configuration, or import an existing design file. The website imports the editor directly from `@montymi/designkit/configurator`.

[Open next-template](https://template.montymi.com) to apply the same design across a starter website. That host adds identity and artwork fields, starter ZIP downloads, and GitHub fork creation when configured. The design editor and JSON validation come from Designkit in both apps.

## How it relates to Coachkit

[Coachkit](/projects/coachkit) is the coaching system: practice plans, review schedules, training blocks, reminders, and feedback. Its screens use Designkit's interface components. Designkit defines and configures the presentation; Coachkit decides how practice is organized and reviewed.

## Use the component package

The reusable `@montymi/designkit` package supports React 18.3 and 19. Its component library uses the Tailwind 3 preset; its configurator uses scoped CSS and also works in Tailwind 4 apps or without Tailwind. Apps own their storage and publishing flows, and share the same validated design JSON.

## Start a screen

Install the `@montymi/designkit` release tarball from [montymi/kits releases](https://github.com/montymi/kits/releases), checking its hash against `SHA256SUMS`. The [installation guide](https://github.com/montymi/kits#installing) explains release URLs and provenance.

Use the Tailwind preset and include the package's source in Tailwind's content paths. Load `@montymi/designkit/tokens.css` before the Tailwind directives, and load Newsreader and IBM Plex Sans/Mono in the app.

```tsx
import { Button, Meter } from '@montymi/designkit';
```

Use semantic names such as `bg-surface` and `text-muted` so components work with either theme. The app keeps its own content and layout.

## Source

[Source and setup guide](https://github.com/montymi/kits/tree/main/designkit). The kit is public and MIT licensed; no network membership is required to install it. The project records package version 0.2.0.
