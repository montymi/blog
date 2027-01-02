[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![License][license-shield]][license-url]
[![analyses][analyses-shield]][analyses-url]
[![e2e][e2e-shield]][e2e-url]
[![LinkedIn][linkedin-shield]][linkedin-url]

<div align="center">
  <h1>montymi.com</h1>
  <p>Computer engineer. Trained in enterprise software. Teaching AI-native development.</p>
  <a href="https://montymi.com"><strong>Visit the site</strong></a>
  &middot;
  <a href="https://github.com/montymi/blog/issues/new?labels=bug">Report Bug</a>
  &middot;
  <a href="https://github.com/montymi/blog/issues/new?labels=enhancement">Request Feature</a>
</div>

<details>
  <summary>Table of Contents</summary>
  <ol>
    <li><a href="#about-the-project">About The Project</a></li>
    <li><a href="#built-with">Built With</a></li>
    <li><a href="#getting-started">Getting Started</a></li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#structure">Structure</a></li>
    <li><a href="#tasks">Tasks</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

---

## About The Project

montymi.com is Michael Montanaro's working archive: a short introduction, an index of
projects and writing, and a prominent [Join Styx](https://montymi.com/join) entry point
with a short guide to requesting access. The homepage doesn't need to explain the whole system.
Project pages, the [guide](https://www.montymi.com/how-it-works), and the relationship map supply
the detail. The join address redirects to Charon's request form; the guide remains available
at its original address.

The public catalog is opt-in. Project pages are generated from the reviewed records in
`content/projects/`; adding one approved record automatically makes it part of the project
index, archive, search and generated page metadata. The board is a paginated window into
the full archive, not a limit on the number of records.

App discovery and the command line use the reviewed manifest snapshots in `content/apps/` and
their explicit origins in `src/platform/registry.ts`. App health and read-only sentence checks are live;
a manifest's existence alone does not grant publication. The footer optionally shows public
source activity from explicitly opted-in public repositories, with curated project names and
actual event dates. This is not a release or deployment feed.

A small, checked query language lets visitors explore Montymi at `/q/…`, such as which
projects use a shared library and how two pieces of work are related.

## Built With

[![TypeScript][typescript-shield]][typescript-url]
[![React][react-shield]][react-url]
[![React Router][rr-shield]][rr-url]
[![Vite][vite-shield]][vite-url]
[![Tailwind CSS][tailwind-shield]][tailwind-url]
[![Three.js][threejs-shield]][threejs-url]
[![Vercel][vercel-shield]][vercel-url]
[![Vitest][vitest-shield]][vitest-url]
[![Playwright][playwright-shield]][playwright-url]

## Getting Started

### Prerequisites

- Node.js 20 or later, with npm

### Installation

```bash
git clone https://github.com/montymi/blog.git && cd blog
npm install
npm run dev
```

Designkit is installed from the private kits registry (Google Artifact Registry), named in
[`.npmrc`](.npmrc). Sign npm in once before installing; the token lasts an hour:

```bash
npm config set //us-east4-npm.pkg.dev/montymi-kits/kits-npm/:_authToken "$(gcloud auth print-access-token)"
```

`npm run dev` serves the site and the `/api/*` routes together. Vite never runs the Vercel functions
in `_api/`, so [`vite-dev-api-plugin.ts`](vite-dev-api-plugin.ts) answers those routes locally
with the same code.

## Usage

| Command | What it does |
|---------|--------------|
| `npm run dev` | Dev server with the local `/api/*` routes |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run test:unit` | Vitest unit and component tests |
| `npm run test:e2e` | Playwright end-to-end tests |
| `npm run lint:check` / `ts:check` / `prettier:check` | The checks CI runs on every push |
| `npm run deploy` | Deploy a preview to Vercel |

### Adding content

- **A post**: add a Markdown file with frontmatter to `content/writing/`.
- **A project**: review the public name, description, links, and evidence, then add
  `content/projects/<slug>/project.json` (and an optional public README). Do not publish private
  repository discovery results, unreleased features, or relationships without explicit approval.
- **Links between work**: add edges to `content/relations.json` and topics to `content/graph-topics.json`.
- **An app**: add its origin to [`src/platform/registry.ts`](src/platform/registry.ts) and a snapshot of
  its reviewed public snapshot to `content/apps/`. Keep registration explicit; only the approved
  origins are queried for live status and sentence checks.
- **Public source activity**: opt a published public repository into `src/lib/shipped.ts` using
  its project record. The endpoint only reads anonymous public push events and never displays
  commit text or uses repository credentials.

Graph relationships record integrations and project history separately. Use `evolved-into` for
a predecessor and successor, and `informed` when a design approach carries into another project.
These appear as "Grew from" and "Influenced by"; they do not count as runtime dependencies.
Shared subjects remain contextual connections, and carry less weight in the map's layout.

### Demonstrating the system

`/how-it-works` offers a live, read-only LazyGrocer sentence check and an illustrated Gymini
journey. The training journey records no workouts. `/projects/designkit#specimen` renders
components from the pinned Designkit release; its theme and component values are local
to that specimen. The Projects introduction follows documented history from sesh-cli to Sesh
and Zettel before opening the relationship map.

### Sharing and discovery

The production build generates route-specific HTML metadata and 1200 × 630 PNG previews for
projects and local writing. `build/publication.ts` also emits `/sitemap.xml` and `/feed.xml`;
external writing stays in the RSS feed at its original URL. Vercel's exact page rewrites run
before the React fallback, so crawlers see the same title and description as readers.

Project and article pages have copy-link actions. The homepage board's view, theme, page and selected
project live in the URL. Canonical links omit those UI parameters.
The `intro` field in project JSON supplies the visible audience, workflow, example and access
information. The optional `state` field lists what runs today apart from what does not yet. Keep examples and release facts grounded in the project's source.

### Moving a page

Add the old path to [`src/moved.ts`](src/moved.ts) and it redirects to the new one.

## Structure

```
_api/                 Vercel functions: apps, check, status, shipped
content/              The site's data: projects, writing, papers, apps, relations, themes
e2e/                  Playwright tests
public/               Static files: PDFs, audio, icons, and sw.js (clears the old site's cache)
src/
├── App.tsx           Routes: /, /writing, /projects, /about, /q/*, redirects
├── config.ts         The site's own facts: name, tagline, contact
├── components/       Command line, Switchboard, Connections graph, Shelf, Sky, Board
├── content/          Typed readers over content/, the knowledge graph, search
├── lib/              Graph query language, three.js graph scene, frontmatter, helpers
├── pages/            Home, Writing, Projects, About, Ask, NotFound
└── platform/         The montymi contract: manifest types, registry, server calls
vite-dev-api-plugin.ts  Serves /api/* during vite dev and preview
```

## Tasks

- [ ] Split the long `Command` and `Connections` components into hooks
- [ ] Break `src/lib/graph-query.ts` into one module per query mode

See the [open issues](https://github.com/montymi/blog/issues) for more.

## Contributing

Contributions are welcome.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/amazing-feature`)
3. Commit your Changes (`git commit -m 'Add amazing feature'`)
4. Push to the Branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for more information.

## Contact

Michael Montanaro: [LinkedIn][linkedin-url] · [Substack](https://michaelmontanaro.substack.com) · [mcmontanaro01@gmail.com](mailto:mcmontanaro01@gmail.com)

Project Link: [https://github.com/montymi/blog](https://github.com/montymi/blog)

## Acknowledgments

- [ClearDocs](https://github.com/montymi/ClearDocs) for the README template
- [Vercel](https://vercel.com) for hosting, analytics, and serverless functions

---

[contributors-shield]: https://img.shields.io/github/contributors/montymi/blog.svg?style=flat
[contributors-url]: https://github.com/montymi/blog/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/montymi/blog.svg?style=flat
[forks-url]: https://github.com/montymi/blog/network/members
[stars-shield]: https://img.shields.io/github/stars/montymi/blog.svg?style=flat
[stars-url]: https://github.com/montymi/blog/stargazers
[issues-shield]: https://img.shields.io/github/issues/montymi/blog.svg?style=flat
[issues-url]: https://github.com/montymi/blog/issues
[license-shield]: https://img.shields.io/github/license/montymi/blog.svg?style=flat
[license-url]: https://github.com/montymi/blog/blob/main/LICENSE
[analyses-shield]: https://github.com/montymi/blog/actions/workflows/analyses.yml/badge.svg
[analyses-url]: https://github.com/montymi/blog/actions/workflows/analyses.yml
[e2e-shield]: https://github.com/montymi/blog/actions/workflows/e2e.yml/badge.svg
[e2e-url]: https://github.com/montymi/blog/actions/workflows/e2e.yml
[linkedin-shield]: https://img.shields.io/badge/-LinkedIn-blue.svg?style=flat&logo=linkedin
[linkedin-url]: https://www.linkedin.com/in/michael-montanaro
[typescript-shield]: https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white
[typescript-url]: https://typescriptlang.org
[react-shield]: https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black
[react-url]: https://react.dev
[rr-shield]: https://img.shields.io/badge/React_Router-CA4245?style=flat&logo=react-router&logoColor=white
[rr-url]: https://reactrouter.com
[vite-shield]: https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white
[vite-url]: https://vitejs.dev
[tailwind-shield]: https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white
[tailwind-url]: https://tailwindcss.com
[threejs-shield]: https://img.shields.io/badge/Three.js-000000?style=flat&logo=three.js&logoColor=white
[threejs-url]: https://threejs.org
[vercel-shield]: https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white
[vercel-url]: https://vercel.com
[vitest-shield]: https://img.shields.io/badge/Vitest-6E9F18?style=flat&logo=vitest&logoColor=white
[vitest-url]: https://vitest.dev
[playwright-shield]: https://img.shields.io/badge/Playwright-2EAD33?style=flat&logo=playwright&logoColor=white
[playwright-url]: https://playwright.dev
