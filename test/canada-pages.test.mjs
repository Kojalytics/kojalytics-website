// npm test: every page has its copy with the Canadian price (src/lib/market.ts), so no page shows Canada another price.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const app = new URL('../src/app/', import.meta.url);
const pages = (dir) =>
  readdirSync(new URL(`${dir}/`, app), { recursive: true })
    .map((f) => String(f).replaceAll('\\', '/'))
    .filter((f) => /(^|\/)page\.tsx$/.test(f))
    .map((f) => f.replace(/\/?page\.tsx$/, ''))
    .sort();

// No Koja price from us on them, or no visitors: see canadianPath.
const GERMAN_WITHOUT = /^(admin|\[locale\]|clipboard|copypastepro|etsy-sync|software\/danke|software\/partner)(\/|$)/;
const sample = (page) => page.replace(/^software\/\[slug\]$/, 'software/word-koja').replace('[slug]', 'ein-ratgeber');

// The two address patterns, read from the source (it can't be imported here: it uses the "@/" paths).
const source = readFileSync(new URL('../src/lib/market.ts', import.meta.url), 'utf8');
const pattern = (name) => new RegExp(source.match(new RegExp(`const ${name} =\\s*/(.+)/;`))[1]);

test('every English page but the thank-you page has a Canadian copy and address', () => {
  const english = pages('en').filter((p) => p !== 'thanks');
  assert.deepEqual(pages('ca/en'), english);
  for (const p of english) assert.match(`/en${p && `/${p}`}`.replace('[slug]', 'word-koja'), pattern('ENGLISH_PAGES'));
  assert.doesNotMatch('/en/thanks', pattern('ENGLISH_PAGES'));
});

test('every German page with a price has a Canadian copy and address', () => {
  const german = pages('(de)').filter((p) => !GERMAN_WITHOUT.test(p));
  assert.deepEqual(pages('ca/de'), german);
  for (const p of german) assert.match(`/${sample(p)}`, pattern('GERMAN_PAGES'));
  assert.doesNotMatch('/software/danke', pattern('GERMAN_PAGES'));
});
