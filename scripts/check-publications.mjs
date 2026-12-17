import assert from 'node:assert/strict';
import { URL } from 'node:url';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const output = '.vercel/output/static';
const read = (path) => readFileSync(join(output, path), 'utf8');
const canonical = (path) => `https://www.montymi.com${path}`;
const routes = JSON.parse(readFileSync('.vercel/output/config.json', 'utf8')).routes;
const pages = readdirSync('content/projects').map((slug) => {
  const data = JSON.parse(readFileSync(`content/projects/${slug}/project.json`, 'utf8'));
  return { path: `/projects/${slug}`, title: data.title, description: data.description };
});

for (const { path, title, description } of pages) {
  test(`a crawler receives ${title}, its canonical URL, and a real PNG`, () => {
    const doc = new JSDOM(read(`${path.slice(1)}.html`)).window.document;
    assert.equal(doc.title, `${title} · montymi`);
    assert.equal(doc.querySelectorAll('meta[property="og:title"]').length, 1);
    assert.equal(doc.querySelectorAll('link[rel="canonical"]').length, 1);
    assert.equal(doc.querySelector('meta[property="og:description"]').content, description);
    assert.equal(doc.querySelector('meta[property="og:url"]').content, canonical(path));
    assert.equal(doc.querySelector('link[rel="canonical"]').href, canonical(path));
    const image = new URL(doc.querySelector('meta[property="og:image"]').content);
    const png = readFileSync(join(output, image.pathname));
    assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    assert.equal(png.readUInt32BE(16), 1200);
    assert.equal(png.readUInt32BE(20), 630);
    // Check the deployment's routing, not just files sitting in dist/.
    const rewrite = routes.find(
      (route) => route.dest && route.src && new RegExp(route.src).test(path),
    );
    assert.equal(rewrite.dest, `${path}.html`);
    assert.ok(existsSync(join(output, rewrite.dest)));
  });
}

test('writing pages have article previews while syndicated posts keep their original URLs', () => {
  const doc = new JSDOM(read('writing/styx.html')).window.document;
  assert.equal(doc.querySelector('meta[property="og:type"]').content, 'article');
  assert.equal(
    doc.querySelector('meta[property="og:title"]').content,
    'Styx: one sign-in for every montymi app · montymi',
  );
  const feed = new JSDOM(read('feed.xml'), { contentType: 'application/xml' }).window.document;
  const items = [...feed.querySelectorAll('item')];
  assert.equal(
    items.length,
    readdirSync('content/writing').filter((name) => name.endsWith('.md')).length,
  );
  assert.ok(
    items.some((item) =>
      item.querySelector('link').textContent.startsWith('https://michaelmontanaro.substack.com/'),
    ),
  );
  assert.ok(
    items.some((item) => item.querySelector('link').textContent === canonical('/writing/styx')),
  );
  for (const item of items)
    assert.ok(Number.isFinite(Date.parse(item.querySelector('pubDate').textContent)));
});

test('the sitemap only indexes real local pages, and /join retains its access form', () => {
  const sitemap = new JSDOM(read('sitemap.xml'), { contentType: 'application/xml' }).window
    .document;
  const urls = [...sitemap.querySelectorAll('loc')].map((node) => node.textContent);
  assert.ok(urls.includes(canonical('/projects/docs')));
  assert.ok(urls.includes(canonical('/how-it-works')));
  assert.ok(!urls.some((url) => url.includes('ariadne')));
  assert.ok(urls.includes(canonical('/writing/styx')));
  assert.ok(
    !urls.some(
      (url) => url.includes('/q/') || url.includes('/writing/preseason') || url.includes('?'),
    ),
  );
  assert.equal(new Set(urls).size, urls.length);
  for (const url of urls) {
    const path = new URL(url).pathname;
    assert.ok(existsSync(join(output, path === '/' ? 'index.html' : `${path}.html`)), url);
  }
  assert.match(read('robots.txt'), /Sitemap: https:\/\/www\.montymi\.com\/sitemap\.xml/);
  const joinRoute = routes.find((route) => route.src && new RegExp(route.src).test('/join'));
  assert.equal(joinRoute.headers.Location, 'https://charon.montymi.com/request');
});

test('the guide and coaching essay have shareable metadata in their HTTP documents', () => {
  const guide = new JSDOM(read('how-it-works.html')).window.document;
  assert.equal(guide.title, 'How the apps work together · montymi');
  assert.equal(guide.querySelector('link[rel="canonical"]').href, canonical('/how-it-works'));
  const essay = new JSDOM(read('writing/practice-evidence-next-step.html')).window.document;
  assert.equal(essay.title, 'Practice, evidence, next step · montymi');
  assert.equal(essay.querySelector('meta[property="og:type"]').content, 'article');
});
