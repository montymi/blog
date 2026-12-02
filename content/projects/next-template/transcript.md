## Design editor

Edit colors, typography, spacing, logos, and avatars in the browser. Choose from three palette presets or import and export design tokens as JSON. Shared validation keeps the preview and generated CSS consistent.

## GitHub integration

Save a configuration through GitHub sign-in, then create a fork with the settings and artwork applied in one commit. Existing repositories are protected from overwrites. Import the fork into Vercel to deploy it.

## Included

English, Spanish, and Italian pages, light and dark themes, PWA support, and generated favicons, app icons, and social images. Built with Next.js, React, TypeScript, and Tailwind CSS; interaction tests use Playwright.

## Join the montymi network

A fork can become an app on the network with one command. Owner forks get a `montymi.com` address and a starter language; member forks can use any https address. Sign-in goes through Styx, sessions live in the app's own Postgres, and a removed role ends the session within 15 minutes. Until the network approves the app, sign-in says it opens soon. Once approved, the app reads its sign-in ids by itself and opens sign-in within a minute, with no redeploy.

## Engineering

Next.js 16 with React 19 and Tailwind 4. Husky runs lint on commit and the full Playwright suite on push, and CI repeats them. Browser tests cover desktop and mobile, the configurator, the fork flow, and what a visitor sees of the network at each step. The network code is also tested against the signed examples Charon publishes, so it accepts and refuses exactly what Charon's own Python does.
