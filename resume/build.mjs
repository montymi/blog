// Prints resume/resume.html to the PDF the About page links to.
/* global console */
// Usage: node resume/build.mjs
import { chromium } from '@playwright/test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = pathToFileURL(path.join(here, 'resume.html')).href;
const out = path.join(here, '..', 'public', 'library', 'Resume-MichaelMontanaro.pdf');

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(source);
await page.pdf({ path: out, format: 'Letter', preferCSSPageSize: true, printBackground: true });
await browser.close();
console.log(`Wrote ${out}`);
