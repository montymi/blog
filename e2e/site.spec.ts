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
  await expect(page.getByRole('link', { name: 'Join Styx' })).toHaveAttribute('href', '/join');
  const nav = page.getByRole('navigation', { name: 'Sections' });
  await expect(nav.getByRole('link', { name: 'Join' })).toHaveAttribute('href', '/join');
  await expect(nav.getByRole('link', { name: 'Guide' })).toHaveCount(0);
  const guide = page.getByRole('region', { name: 'How joining works' });
  await expect(guide.getByRole('listitem')).toHaveCount(3);
  await expect(guide.getByRole('link', { name: 'Open Styx →' })).toHaveAttribute(
    'href',
    'https://styx.montymi.com',
  );
  await expect(page.getByRole('region', { name: 'Apps' })).toHaveCount(0);

  // Intercept the server-level redirect to prove the link leaves the SPA, rather than opening
  // a client-side /join route which does not exist.
  await page.route('**/join', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<h1>Request access</h1>' }),
  );
  await page.getByRole('link', { name: 'Join Styx' }).click();
  await expect(page).toHaveURL(/\/join$/);
  await expect(page.getByRole('heading', { name: 'Request access' })).toBeVisible();

  await page.goto('/projects/docs');
  const intro = page.getByRole('region', { name: 'Getting started with Docs' });
  await expect(intro.getByRole('list', { name: 'How it works' })).toBeVisible();
  await expect(intro.getByRole('link', { name: 'Try the editor →' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy project link' })).toBeVisible();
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

test('the front page offers a network entry and a command line', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Michael Montanaro');
  await expect(page.getByText('Computer engineer.', { exact: true })).toBeVisible();
  await expect(page.getByText(/Teaching AI-native development/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore projects →' })).toHaveAttribute(
    'href',
    '/projects',
  );
  await expect(page.getByRole('link', { name: 'Join Styx' })).toBeVisible();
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
  await specimen.getByRole('radio', { name: 'Dark', exact: true }).click();
  await expect(specimen.locator('[data-theme]')).toHaveAttribute('data-theme', 'dark');
  await specimen.getByRole('button', { name: 'Increase value' }).click();
  await expect(specimen.getByRole('img', { name: 'Meter at 50 percent' })).toBeVisible();
  await specimen.getByRole('button', { name: 'Reset value' }).click();
  await expect(specimen.getByRole('img', { name: 'Meter at 40 percent' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Designkit' })).toBeVisible();
});

test('Designkit configures the whole website, persists, and resets', async ({ page }) => {
  const { readFile } = await import('node:fs/promises');
  await page.goto('/');
  await page.getByRole('button', { name: 'Customize website', exact: true }).click();
  const editor = page.getByRole('dialog', { name: 'Shape this website.' });
  await expect(editor).toBeVisible();
  await editor.getByRole('button', { name: 'Light', exact: true }).click();
  await editor.getByRole('button', { name: 'Apply Clay & Ink palette' }).click();
  await editor.getByLabel('Primary hex', { exact: true }).fill('#123456');
  await editor.getByLabel('Background hex', { exact: true }).fill('#FAFAFA');
  await editor.getByLabel('Border hex', { exact: true }).fill('#445566');
  await editor.getByLabel('Body font').selectOption("Georgia, 'Times New Roman', serif");
  await editor.getByLabel('Display font').selectOption('system-ui, Arial, sans-serif');
  await editor.getByLabel('Corner radius').press('End');
  for (let step = 0; step < 4; step++) await editor.getByLabel('Corner radius').press('ArrowLeft');
  await editor.getByLabel('Spacing scale').press('End');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 250, 250)');
  await expect(page.locator('body')).toHaveCSS('font-family', /Georgia/);
  await expect(page.locator('body > #root header').first()).toHaveCSS(
    'border-bottom-color',
    'rgb(68, 85, 102)',
  );
  await expect(page.locator('main')).toHaveCSS('padding-left', '36px');
  await expect(page.locator('#built')).toHaveCSS('border-radius', '20px');
  await editor.getByText('Import or export', { exact: true }).click();
  const downloadEvent = page.waitForEvent('download');
  await editor.getByRole('button', { name: 'Download JSON', exact: true }).click();
  const download = await downloadEvent;
  const exported = JSON.parse(await readFile((await download.path())!, 'utf8'));
  expect(exported.light.primary).toBe('#123456');
  expect(exported.radii.medium).toBe(20);
  await page.keyboard.press('Escape');
  await expect(editor).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Customize website', exact: true })).toBeFocused();
  await page
    .getByRole('navigation', { name: 'Sections' })
    .getByRole('link', { name: 'Writing' })
    .click();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 250, 250)');
  await page.reload();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 250, 250)');
  await page.getByRole('button', { name: 'Customize website', exact: true }).click();
  await expect(editor.getByLabel('Primary hex', { exact: true })).toHaveValue('#123456');
  await editor.getByText('Import or export', { exact: true }).click();
  await editor.getByLabel('Import design tokens', { exact: true }).setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({ ...exported, light: { ...exported.light, background: 'invalid' } }),
    ),
  });
  await expect(editor.getByRole('status')).toContainText('Could not import');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 250, 250)');
  await editor.getByRole('button', { name: 'Reset preview' }).click();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(242, 238, 229)');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('montymi.website-design.v1')))
    .toBeNull();
  await editor.getByLabel('Import design tokens', { exact: true }).setInputFiles({
    name: 'design.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(exported)),
  });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 250, 250)');
});

test('website design respects system themes until an explicit choice, and reset restores that behavior', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/about');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(18, 20, 17)');
  await page.getByRole('button', { name: 'Customize website', exact: true }).click();
  const editor = page.getByRole('dialog', { name: 'Shape this website.' });
  await editor.getByRole('button', { name: 'Light', exact: true }).click();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(242, 238, 229)');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(242, 238, 229)');
  await editor.getByText('Import or export', { exact: true }).click();
  await editor.getByRole('button', { name: 'Reset preview' }).click();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(18, 20, 17)');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(242, 238, 229)');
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
