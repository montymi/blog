# Designkit

The montymi design system, packaged for React 18 and Tailwind 3: semantic color tokens, a Tailwind preset, and shared interface components.

## Start a screen

Install the `@montymi/designkit` release tarball from [montymi/kits releases](https://github.com/montymi/kits/releases), checking its hash against `SHA256SUMS`. The [installation guide](https://github.com/montymi/kits#installing) explains release URLs and provenance.

Use the Tailwind preset and include the package's source in Tailwind's content paths. Load `@montymi/designkit/tokens.css` before the Tailwind directives, and load Newsreader and IBM Plex Sans/Mono in the app.

```tsx
import { Button, Meter } from '@montymi/designkit';
```

Use semantic names such as `bg-surface` and `text-muted` so components work with either theme. The app keeps its own content and layout.

## Source

[Source and setup guide](https://github.com/montymi/kits/tree/main/designkit). The kit is public and MIT licensed; no network membership is required to install it. The project records package version 0.1.0.
