import { fireEvent, render, screen, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, test, vi } from 'vitest';

import { AppRoutes } from './App';
import { MOVED } from './moved';

beforeEach(() => {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify({ shipped: null })))),
  );
});

function at(path: string) {
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </HelmetProvider>,
  );
}

test('the front page makes the real join route the primary network entry', () => {
  at('/');
  const start = within(screen.getByRole('navigation', { name: 'Start exploring' }));
  const join = start.getByRole('link', { name: 'Join Styx' });
  expect(join).toHaveAttribute('href', '/join');
  expect(join).toHaveClass('btn-primary');
  const nav = within(screen.getByRole('navigation', { name: 'Sections' }));
  expect(nav.getByRole('link', { name: 'Join' })).toHaveAttribute('href', '/join');
  expect(nav.queryByRole('link', { name: 'Guide' })).not.toBeInTheDocument();
  const guide = within(screen.getByRole('region', { name: 'How joining works' }));
  expect(guide.getAllByRole('listitem')).toHaveLength(3);
  expect(guide.getByText('Choose your apps')).toBeInTheDocument();
  expect(guide.getByText('Wait for approval')).toBeInTheDocument();
  expect(guide.getByText('Sign in')).toBeInTheDocument();
  expect(guide.getByRole('link', { name: 'Open Styx →' })).toHaveAttribute(
    'href',
    'https://styx.montymi.com',
  );
  expect(screen.queryByRole('region', { name: 'Apps' })).not.toBeInTheDocument();
  // The console is the owner's alone: do not expose a private sign-in.
  const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
  expect(hrefs).not.toContain('https://charon.montymi.com');
  expect(hrefs).not.toContain('https://manager.montymi.com');
  expect(hrefs).not.toContain('https://chef.montymi.com/connect');
});

test.each(['button', 'keyboard'])('the opening question opens the map using the %s', (method) => {
  at('/');
  const input = screen.getByRole('combobox');
  expect(input).toHaveAttribute('placeholder', 'what connects these projects?');
  if (method === 'button') fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
  else fireEvent.keyDown(input, { key: 'Enter' });
  expect(screen.getByRole('heading', { level: 1, name: 'Projects' })).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Work connections map' })).toBeInTheDocument();
  expect(screen.getByText(/Explore how the work connects ·/)).toBeInTheDocument();
});

test('language examples are available on request and still reach their app', () => {
  at('/');
  expect(screen.queryByRole('region', { name: 'Search examples' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'What can I ask?' }));
  const help = within(screen.getByRole('region', { name: 'Search examples' }));
  fireEvent.click(help.getByRole('button', { name: 'plan 4 dinners for 2 under $40' }));
  expect(screen.getByRole('combobox')).toHaveValue('plan 4 dinners for 2 under $40');
  expect(screen.getByRole('option', { name: /Open in LazyGrocer/ })).toBeInTheDocument();
});

test.each([
  ['zettel', 'Zettel', 'notes casa', 'notes "casa"'],
  ['gym', 'Gymini', 'exercises for hinge with dumbbells', 'exercises for hinge with dumbbells'],
])('%s checks a sentence on the command line', async (id, name, example, canonical) => {
  const fetch = vi.fn(() =>
    Promise.resolve(
      new Response(
        JSON.stringify({
          apps: [],
          shipped: null,
          check: { ok: true, tokens: [], canonical },
        }),
      ),
    ),
  );
  vi.stubGlobal('fetch', fetch);
  at('/');
  fireEvent.change(screen.getByRole('combobox'), { target: { value: example } });
  expect(await screen.findByText(`${name} understood:`)).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(
    `/api/check?app=${id}&q=${encodeURIComponent(example)}`,
    expect.objectContaining({ signal: expect.anything() }),
  );
  expect(screen.getByRole('option', { name: new RegExp(`Open ${name}`) })).toBeInTheDocument();
  expect(
    screen.queryByRole('option', { name: new RegExp(`Open in ${name}`) }),
  ).not.toBeInTheDocument();
});

test.each([
  ['learn french', 'Open Zettel', 'https://zettel.montymi.com'],
  ['exercises for hinge with dumbbells', 'Open Gymini', 'https://gym.montymi.com'],
  [
    'plan 4 dinners for 2',
    'Open in LazyGrocer',
    'https://chef.montymi.com/week?q=plan%204%20dinners%20for%202',
  ],
  ['games by month', 'Open in Chess', 'https://chess.montymi.com/progress?ask=games%20by%20month'],
])('a shared sentence %s uses only a supported browser destination', (query, label, href) => {
  at(`/q/${encodeURIComponent(query)}`);
  expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href);
  if (label === 'Open Zettel' || label === 'Open Gymini') {
    expect(screen.getByRole('heading', { name: 'Check a sentence' })).toBeInTheDocument();
    expect(screen.getByText(/This checks the sentence/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Connect' })).toHaveAttribute(
      'href',
      'https://connect.montymi.com',
    );
  }
});

test('research papers open directly from their board squares', () => {
  at('/');
  expect(screen.getByRole('link', { name: /BRCA1 Gene Mutation Report, report/ })).toHaveAttribute(
    'href',
    '/library/BRCA1-Gene-Mutation.pdf',
  );
  expect(
    screen.getByRole('link', { name: /Solar Charging for E-Mobility Devices Report, report/ }),
  ).toHaveAttribute('href', '/library/Capstone-Report.pdf');
});

test('a project has one square and opens its details inside the board', () => {
  at('/');
  const squares = screen.getAllByRole('link', { name: /^[a-h][1-8]: Styx, released project$/ });
  expect(squares).toHaveLength(1);
  fireEvent.click(squares[0]);
  const details = within(screen.getByRole('region', { name: 'Styx project details' }));
  expect(details.getByRole('heading', { name: 'Styx' })).toBeInTheDocument();
  expect(details.getByRole('link', { name: 'Open Styx' })).toHaveAttribute(
    'href',
    'https://styx.montymi.com',
  );
  expect(details.getByRole('link', { name: 'Code on GitHub (private)' })).toHaveAttribute(
    'href',
    'https://github.com/montymi/styx',
  );
  expect(details.getByText('Project README')).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'How joining works' })).toBeInTheDocument();
  fireEvent.click(details.getByRole('button', { name: 'Back to board index' }));
  expect(screen.queryByRole('region', { name: 'Styx project details' })).not.toBeInTheDocument();
});

test('Projects and Writing browse their lists within the board', () => {
  at('/');
  fireEvent.click(screen.getByRole('button', { name: /^All projects \(/ }));
  const projectsList = within(screen.getByRole('list', { name: 'Projects' }));
  fireEvent.click(projectsList.getByRole('link', { name: /^Styx/ }));
  expect(screen.getByRole('region', { name: 'Styx project details' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /^Writing \(/ }));
  const papersList = within(screen.getByRole('list', { name: 'Writing' }));
  expect(papersList.getByRole('link', { name: /BRCA1/ })).toHaveAttribute(
    'href',
    '/library/BRCA1-Gene-Mutation.pdf',
  );
  expect(papersList.queryByRole('link', { name: /Resume/ })).not.toBeInTheDocument();
});

test('following a project connection stays inside the board and preserves real link destinations', () => {
  at('/');
  fireEvent.click(screen.getByRole('link', { name: /^[a-h][1-8]: Chess, released project$/ }));
  const chess = within(screen.getByRole('region', { name: 'Chess project details' }));
  const uses = within(chess.getByRole('region', { name: 'Uses' }));
  const authkit = uses.getByRole('link', { name: 'Authkit' });
  expect(authkit).toHaveAttribute('href', '/projects/authkit');
  expect(authkit).toHaveAccessibleDescription('Authkit provides sign-in and role checks for Chess');
  fireEvent.click(authkit);
  const details = within(screen.getByRole('region', { name: 'Authkit project details' }));
  expect(screen.queryByRole('region', { name: 'Chess project details' })).not.toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'The board' })).toBeInTheDocument();
  expect(details.getByRole('region', { name: 'Used by' })).toBeInTheDocument();
  fireEvent.click(
    within(details.getByRole('region', { name: 'Used by' })).getByRole('link', {
      name: 'LazyGrocer',
    }),
  );
  expect(screen.getByRole('region', { name: 'LazyGrocer project details' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Back to board index' }));
  expect(
    screen.queryByRole('region', { name: 'LazyGrocer project details' }),
  ).not.toBeInTheDocument();
});

test('project and writing pages provide the same evidence-based connections', () => {
  at('/writing/technology-beyond-the-keyboard');
  const connections = within(
    screen.getByRole('region', { name: 'Connections for Technology Beyond the Keyboard' }),
  );
  const linguist = connections.getByRole('link', { name: 'linguist' });
  expect(linguist).toHaveAccessibleDescription(
    'Technology Beyond the Keyboard explores the speech pipeline implemented in linguist',
  );
  fireEvent.click(linguist);
  const inverse = within(screen.getByRole('region', { name: 'Connections for linguist' }));
  expect(inverse.getByRole('link', { name: 'Technology Beyond the Keyboard' })).toHaveAttribute(
    'href',
    '/writing/technology-beyond-the-keyboard',
  );
});

test('Writing includes both reports and the résumé lives under About', () => {
  at('/writing');
  const reports = within(screen.getByRole('region', { name: 'Research reports' }));
  expect(reports.getAllByRole('link', { name: /Report/ })).toHaveLength(2);
  expect(reports.queryByRole('link', { name: /Resume/ })).not.toBeInTheDocument();
});

test('About provides the résumé PDF', () => {
  at('/about');
  expect(screen.getByRole('link', { name: 'Résumé (PDF)' })).toHaveAttribute(
    'href',
    '/library/Resume-MichaelMontanaro.pdf',
  );
});

test('the capstone project keeps its report and supporting documents together', () => {
  at('/projects/capstone');
  const documents = within(screen.getByRole('region', { name: 'Project documents' }));
  expect(documents.getAllByRole('link')).toHaveLength(3);
  expect(documents.getByRole('link', { name: 'Capstone Software Presentation' })).toHaveAttribute(
    'href',
    '/library/Capstone-Project-Walkthrough.pdf',
  );
});

test('the map has unlabeled sphere controls that open the existing project pages', () => {
  // Modern browsers may return a promise from scrolling; it must never become effect cleanup.
  window.scrollTo = vi.fn(() => Promise.resolve());
  at('/projects');
  const map = within(screen.getByRole('group', { name: 'Work connections map' }));
  const sphere = map.getByRole('button', { name: 'Chess, Project' });
  expect(sphere.querySelector('.sr-only')).toHaveTextContent('Chess');
  fireEvent.focus(sphere);
  expect(screen.getByRole('status')).toHaveTextContent('Chess · Project');
  fireEvent.click(sphere);
  expect(screen.getByRole('heading', { level: 1, name: 'Chess' })).toBeInTheDocument();
});

test('a connection query highlights a real path through the map', () => {
  at('/projects?explore=what%20connects%20Chess%20to%20Styx');
  expect(screen.getByText('Connection path')).toBeInTheDocument();
  const map = within(screen.getByRole('group', { name: 'Work connections map' }));
  expect(map.getByRole('button', { name: 'Chess, Project' })).toHaveAttribute(
    'aria-current',
    'true',
  );
  expect(screen.getByRole('region', { name: 'Chess map details' })).toBeInTheDocument();
});

test('the search bar returns actual dependency matches with explanations', () => {
  at('/');
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'what uses authkit' } });
  const results = within(screen.getByRole('listbox', { name: 'Results' }));
  expect(results.getByRole('option', { name: /Chess/ })).toHaveTextContent(
    'Authkit provides sign-in and role checks for Chess',
  );
  expect(results.getByRole('option', { name: /LazyGrocer/ })).toBeInTheDocument();
  expect(results.getByRole('option', { name: /Zettel/ })).toHaveTextContent(
    'Authkit provides sign-in and role checks for Zettel',
  );
  expect(results.getByRole('option', { name: /Gymini/ })).toHaveTextContent(
    'Authkit provides sign-in and role checks for Gymini',
  );
  expect(results.queryByRole('option', { name: /Schema API/ })).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('9 matches');
});

test('a shared-foundation question shows evidence for both apps in search and on the map', () => {
  at('/');
  const input = screen.getByRole('combobox');
  fireEvent.change(input, { target: { value: 'what do Chess and LazyGrocer share' } });
  const options = within(screen.getByRole('listbox', { name: 'Results' }));
  expect(options.getByRole('option', { name: /Authkit/ })).toHaveTextContent(
    'Authkit provides sign-in and role checks for Chess · Authkit provides sign-in and role checks for LazyGrocer',
  );
  fireEvent.keyDown(input, { key: 'Enter' });
  const matches = within(screen.getByRole('region', { name: 'Query matches' }));
  expect(matches.getAllByRole('link')).toHaveLength(5);
  expect(matches.getByRole('link', { name: /Langkit/ })).toHaveTextContent(
    'Langkit standardizes grammar/check/run for LazyGrocer',
  );
});

test('path answers name each recorded relationship on the map', () => {
  at('/projects?explore=what%20connects%20Authkit%20to%20Connect');
  expect(screen.getByText('Connection path')).toBeInTheDocument();
  expect(
    screen.getByText(/1\. Authkit provides sign-in and role checks for Chess/),
  ).toBeInTheDocument();
  expect(screen.getByText(/2\. Charon connects agents to Chess/)).toBeInTheDocument();
});

test('completion fills a checked filter before Enter opens its map', () => {
  at('/');
  const input = screen.getByRole('combobox');
  fireEvent.change(input, { target: { value: 'show projects where status =' } });
  expect(
    screen.getByRole('option', { name: /show projects where status = published/ }),
  ).toBeInTheDocument();
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(input).toHaveValue('show projects where status = published');
  expect(screen.getByRole('status')).toHaveTextContent('Understood');
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(screen.getByRole('heading', { level: 1, name: 'Projects' })).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Work connections map' })).toBeInTheDocument();
});

test('the search bar explains invalid values and offers empty results without unrelated matches', () => {
  at('/');
  const input = screen.getByRole('combobox');
  fireEvent.change(input, { target: { value: 'show projects where status = banana' } });
  expect(screen.getByRole('status')).toHaveTextContent('Status must be');
  expect(
    screen.getAllByRole('option').every((option) => option.textContent?.startsWith('Query')),
  ).toBe(true);
  fireEvent.change(input, { target: { value: 'show templates where status = archived' } });
  expect(screen.getByRole('status')).toHaveTextContent('No matching items');
  expect(screen.getAllByRole('option')).toHaveLength(1);
});

test('map reset and starting points stay together while exploring', () => {
  at('/projects');
  const controls = screen.getByRole('group', { name: 'Explore connections' });
  const group = within(controls);
  expect(group.getByText('Start with')).toBeInTheDocument();
  fireEvent.click(group.getByRole('button', { name: 'Charon' }));
  expect(screen.getByRole('region', { name: 'Charon map details' })).toBeInTheDocument();
  expect(group.getByRole('button', { name: 'Capstone' })).toBeInTheDocument();
  fireEvent.click(group.getByRole('button', { name: 'Show all connections' }));
  expect(group.getByRole('button', { name: 'Show all connections' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(screen.queryByRole('region', { name: 'Charon map details' })).not.toBeInTheDocument();
});

test('the map separates Gymini dependencies from shared subjects and explores them in place', () => {
  at('/projects');
  const controls = within(screen.getByRole('group', { name: 'Explore connections' }));
  fireEvent.click(controls.getByRole('button', { name: 'Gymini' }));
  expect(screen.getByRole('region', { name: 'Gymini map details' })).toBeInTheDocument();

  const connections = within(screen.getByRole('region', { name: 'Connections for Gymini' }));
  const uses = within(connections.getByRole('region', { name: 'Uses' }));
  expect(uses.getAllByRole('button')).toHaveLength(6);
  expect(uses.getByRole('button', { name: 'Authkit' })).toHaveTextContent(
    'Authkit provides sign-in and role checks for Gymini',
  );
  expect(uses.getByRole('button', { name: 'Coachkit' })).toHaveTextContent(
    'Coachkit provides training habits and focus blocks for Gymini',
  );
  expect(connections.getByRole('button', { name: 'Chess' })).not.toBeVisible();
  expect(connections.getByText(/^Shared subjects \(/).closest('details')).not.toHaveAttribute(
    'open',
  );

  fireEvent.click(uses.getByRole('button', { name: 'Coachkit' }));
  expect(screen.getByRole('region', { name: 'Coachkit map details' })).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Gymini map details' })).not.toBeInTheDocument();
});

test('project pages expose the Sesh lineage separately from its dependencies', () => {
  at('/projects/sesh');
  const origin = within(screen.getByRole('region', { name: 'Grew from' }));
  expect(origin.getByRole('link', { name: 'sesh-cli' })).toHaveAttribute(
    'href',
    '/projects/sesh-cli',
  );
  const influence = within(screen.getByRole('region', { name: 'Influenced' }));
  fireEvent.click(influence.getByRole('link', { name: 'Zettel' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Zettel' })).toBeInTheDocument();
  expect(
    within(screen.getByRole('region', { name: 'Influenced by' })).getByRole('link', {
      name: 'Sesh',
    }),
  ).toHaveAttribute('href', '/projects/sesh');
});

test('the homepage introduces Michael and keeps the joining guide ahead of project discovery', () => {
  at('/');
  expect(screen.getByRole('heading', { level: 1, name: 'Michael Montanaro' })).toBeInTheDocument();
  expect(screen.getByText('Computer engineer.')).toBeInTheDocument();
  expect(screen.getByText(/Trained in enterprise software/)).toHaveTextContent(
    'Teaching AI-native development.',
  );
  expect(screen.getByRole('link', { name: 'Explore projects →' })).toHaveAttribute(
    'href',
    '/projects',
  );
  const board = screen.getByRole('region', { name: 'The board' });
  const guide = screen.getByRole('region', { name: 'How joining works' });
  expect(guide.compareDocumentPosition(board) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(screen.queryByRole('region', { name: 'Shared foundations' })).not.toBeInTheDocument();
});

test('the project index presents the published foundation records without a second homepage catalog', () => {
  at('/projects');
  const index = within(screen.getByRole('region', { name: 'Project index' }));
  for (const slug of ['coachkit', 'authkit', 'langkit', 'cleardocs', 'next-template']) {
    expect(index.getAllByRole('link').map((link) => link.getAttribute('href'))).toContain(
      `/projects/${slug}`,
    );
  }
});

test('next-template links to its private source and a public overview', () => {
  at('/projects/next-template');
  expect(screen.getByRole('heading', { level: 1, name: 'next-template' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Code on GitHub (private)' })).toHaveAttribute(
    'href',
    'https://github.com/montymi/next-template',
  );
  expect(screen.getByText('Project README')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /^Open next-template/i })).toHaveAttribute(
    'href',
    'https://template.montymi.com',
  );
});

test('authkit links to its private source in the kits repository', () => {
  at('/projects/authkit');
  expect(screen.getByText('Library · v0.7.0')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Code on GitHub (private)' })).toHaveAttribute(
    'href',
    'https://github.com/montymi/kits/tree/main/authkit',
  );
  expect(screen.queryByRole('link', { name: /^Open authkit/i })).not.toBeInTheDocument();
});

test.each(['langkit', 'coachkit', 'designkit'])(
  'the %s library has source details without implying a separate live app',
  (slug) => {
    at(`/projects/${slug}`);
    expect(
      screen.getByText(
        slug === 'langkit'
          ? 'Library · v0.5.1'
          : slug === 'designkit'
            ? 'Library · v0.6.0'
            : 'Library · v0.2.0',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('In use')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Code on GitHub (private)' })).toHaveAttribute(
      'href',
      `https://github.com/montymi/kits/tree/main/${slug}`,
    );
    expect(
      screen.queryByRole('link', { name: new RegExp(`^Open ${slug}`, 'i') }),
    ).not.toBeInTheDocument();
  },
);

test('Build is the label for an unversioned Charon deployment', () => {
  at('/projects/charon');
  expect(screen.getByText('Build', { exact: true })).toBeInTheDocument();
  expect(screen.queryByText('Revision', { exact: true })).not.toBeInTheDocument();
});

test.each(['chess', 'styx', 'charon'])(
  'the %s project has source-backed metadata and a public README',
  (slug) => {
    at(`/projects/${slug}`);
    expect(screen.getByRole('link', { name: 'Code on GitHub (private)' })).toBeInTheDocument();
    expect(screen.getByText('Project README')).toBeInTheDocument();
    expect(screen.getByText('Started')).toBeInTheDocument();
    expect(screen.queryByText('rolling')).not.toBeInTheDocument();
    expect(screen.queryByText('TBD')).not.toBeInTheDocument();
  },
);

test('home cards name the actual publication of external writing', () => {
  at('/');
  const written = within(screen.getByRole('region', { name: 'Written' }));
  const local = written.getByRole('link', { name: /Practice, evidence, next step/ });
  expect(local).toHaveAttribute('href', '/writing/practice-evidence-next-step');
  expect(within(local).queryByText(/Substack|Blitzy/)).not.toBeInTheDocument();
  const preseason = written.getByRole('link', { name: /Preseason/ });
  expect(within(preseason).getByText(/· Substack/)).toBeInTheDocument();
});

test('the writing list keeps Blitzy and Substack publication labels distinct', () => {
  at('/writing');
  const chess = screen.getByRole('link', { name: /Blitzy’s Blitz: Adventures in Chess/ });
  expect(within(chess).getByText(/on Blitzy/)).toBeInTheDocument();
  const preseason = screen.getByRole('link', { name: /Preseason/ });
  expect(within(preseason).getByText(/on Substack/)).toBeInTheDocument();
});

test.each(Object.entries(MOVED))('the old address %s opens %s', (from, to) => {
  at(from);
  const section = to.split('/')[1];
  expect(
    screen.getByRole('link', { name: new RegExp(section, 'i'), current: 'page' }),
  ).toBeInTheDocument();
});

test('a post has its own address', () => {
  at('/writing/talking-docs');
  expect(screen.getByRole('heading', { level: 1, name: 'Talking Docs' })).toBeInTheDocument();
});

test('an unknown address says so and leads home', () => {
  at('/nope');
  expect(screen.getByRole('heading', { level: 1, name: 'Nothing here' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Go to the front page' })).toHaveAttribute('href', '/');
});
