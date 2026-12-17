import { expect, test } from '@playwright/test';

// The site end to end, as a visitor meets it. The apps' check endpoints are answered here, so
// these tests don't depend on chef or chess being up.
test.beforeEach(async ({ page }) => {
  await page.route('**/api/status', (route) => route.fulfill({ json: { apps: [] } }));
  await page.route('**/api/shipped', (route) => route.fulfill({ json: { shipped: null } }));
  await page.route('**/api/check?**', (route) => {
    const q = new URL(route.request().url()).searchParams.get('q') ?? '';
    const ok = !q.endsWith('$4');
    route.fulfill({
      json: {
        check: ok
          ? { ok: true, tokens: [{ text: 'plan', at: 0, role: 'verb' }], canonical: q }
          : { ok: false, tokens: [], message: 'Budgets go from $5 to $1000.', at: q.length - 2 },
      },
    });
  });
});

test('the new network entry and projects have clear starting points', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: /Explore Styx/ })).toHaveAttribute(
    'href',
    'https://styx.montymi.com',
  );
  await expect(page.getByRole('link', { name: 'Add Connect' })).toHaveAttribute(
    'href',
    'https://connect.montymi.com',
  );
  for (const name of ['Sesh', 'Docs']) {
    await expect(
      page
        .getByRole('region', { name: 'Built' })
        .locator(`a[href="https://${name.toLowerCase()}.montymi.com"]`),
    ).toBeVisible();
  }
  await page.goto('/projects/docs');
  const intro = page.getByRole('region', { name: 'Getting started with Docs' });
  await expect(intro.getByRole('list', { name: 'How it works' })).toBeVisible();
  await expect(intro.getByRole('link', { name: 'Try the editor →' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy project link' })).toBeVisible();
});

test('project filters survive reload and browser back', async ({ page }) => {
  await page.goto('/projects?kind=single');
  await expect(page.getByRole('radio', { name: 'Singles' })).toBeChecked();
  await page.getByRole('radio', { name: 'Episodes' }).click();
  await expect(page).toHaveURL(/kind=episode/);
  await expect(page.getByRole('radio', { name: 'Episodes' })).toBeChecked();
  await page.goBack();
  await expect(page.getByRole('radio', { name: 'Singles' })).toBeChecked();
  await page.getByRole('radio', { name: 'Episodes' }).click();
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Episodes' })).toBeChecked();
});

test('a board link restores the selected project and its surrounding view', async ({ page }) => {
  await page.goto('/?view=projects&project=docs#board');
  await expect(page.getByRole('region', { name: 'Docs project details' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to board index' }).click();
  await expect(page).toHaveURL(/\?view=projects$/);
  await expect(page.getByRole('list', { name: 'Projects' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('region', { name: 'Docs project details' })).toBeVisible();
});

test('the front page offers every app and a command line', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Michael Montanaro');
  await expect(page.getByRole('link', { name: /LazyGrocer/ }).first()).toBeVisible();
  await expect(page.getByRole('combobox')).toBeVisible();
});

test('the opening question leads directly into the connections graph', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  await expect(page).toHaveURL(
    /\/projects\?explore=what%20connects%20these%20projects%3F#connections$/,
  );
  await expect(page.getByRole('group', { name: 'Work connections map' })).toBeVisible();
});

test('a request an app refuses says why and offers nothing to open', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox').fill('plan 4 dinners for 2 under $4');
  await expect(page.getByText('Budgets go from $5 to $1000.')).toBeVisible();
  await expect(page.getByRole('option')).toHaveCount(0);
});

test('a request it understands can be opened in the app', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox').fill('plan 4 dinners for 2 under $40');
  await expect(page.getByRole('option', { name: /Open in LazyGrocer/ })).toBeVisible();
});

test('/ opens the command line from any page', async ({ page }) => {
  await page.goto('/writing');
  // The shortcut listens once the page has drawn.
  await expect(page.getByRole('heading', { level: 1, name: 'Writing' })).toBeVisible();
  await page.keyboard.press('/');
  await expect(page.getByRole('dialog', { name: 'Command line' })).toBeVisible();
});

test('a post has its own address, and the old blog address finds it', async ({ page }) => {
  await page.goto('/writing/talking-docs');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Talking Docs');
  await page.goto('/blog');
  await expect(page).toHaveURL(/\/writing$/);
});

test('the guide checks a sentence before offering an app handoff', async ({ page }) => {
  await page.goto('/how-it-works');
  const demo = page.getByRole('region', { name: 'Try a checked sentence' });
  await expect(demo.getByText('LazyGrocer understood:')).toBeVisible();
  await demo.getByRole('button', { name: 'See the $4 budget error' }).click();
  await expect(demo.getByText('Budgets go from $5 to $1000.')).toBeVisible();
  await expect(demo.getByRole('link', { name: 'Open this plan in LazyGrocer →' })).toHaveCount(0);
  await demo.getByRole('button', { name: 'Use a $40 budget' }).click();
  await expect(demo.getByRole('link', { name: 'Open this plan in LazyGrocer →' })).toHaveAttribute(
    'href',
    'https://chef.montymi.com/week?q=plan%204%20dinners%20for%202%20under%20%2440',
  );
  const journey = page.getByRole('region', { name: 'A training week across the apps' });
  await journey.getByRole('button', { name: '5. Adapt' }).click();
  await expect(
    journey.getByRole('heading', { name: 'Let the next session follow the evidence.' }),
  ).toBeVisible();
  await expect(journey.getByRole('button', { name: 'Next step →' })).toBeDisabled();
  await journey.getByRole('button', { name: '← Previous step' }).click();
  await expect(journey.getByText('log goblet-squat 3x8 @ 20 kg rir 2')).toBeVisible();
});

test('the Designkit specimen changes its own theme and component values', async ({ page }) => {
  await page.goto('/projects/designkit#specimen');
  const specimen = page.getByRole('region', { name: 'Interactive Designkit specimen' });
  await expect(specimen.getByRole('img', { name: 'Meter at 40 percent' })).toBeVisible();
  await specimen.getByRole('radio', { name: 'Board · dark' }).click();
  await expect(specimen.locator('[data-theme]')).toHaveAttribute('data-theme', 'board');
  await specimen.getByRole('button', { name: 'Increase value' }).click();
  await expect(specimen.getByRole('img', { name: 'Meter at 50 percent' })).toBeVisible();
  await specimen.getByRole('button', { name: 'Reset value' }).click();
  await expect(specimen.getByRole('img', { name: 'Meter at 40 percent' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Designkit' })).toBeVisible();
});

test('the project introduction opens the documented Sesh lineage on the map', async ({ page }) => {
  await page.goto('/projects');
  const lineage = page.getByRole('region', { name: 'How an idea grows across projects' });
  await expect(lineage.getByRole('link', { name: 'Sesh →', exact: true })).toHaveAttribute(
    'href',
    '/projects/sesh',
  );
  await lineage.getByRole('link', { name: 'Follow this path on the map →' }).click();
  await expect(page).toHaveURL(/explore=path%20from%20sesh-cli%20to%20Zettel#connections/);
  await expect(page.getByText('Connection path', { exact: true })).toBeVisible();
});
