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
