import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// Every browser app loads its .js and .wasm from the project koja-web-apps, and preloads exactly the files it starts.
const pages = readdirSync('public/web', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

test('there are eleven browser apps', () => assert.equal(pages.length, 11));

for (const slug of pages) {
  test(`${slug} loads its files from apps.kojalytics.com`, () => {
    const page = readFileSync(`public/web/${slug}/index.html`, 'utf8');
    const js = /import init, \* as bindings from '([^']+)'/.exec(page)[1];
    const wasm = /module_or_path: '([^']+)'/.exec(page)[1];
    const dir = `https://apps.kojalytics.com/${slug.replace('-', '')}/`;
    assert.match(js, new RegExp(`^${dir}[a-z]+-web-[0-9a-f]+\\.js$`));
    assert.match(wasm, new RegExp(`^${dir}[a-z]+-web-[0-9a-f]+_bg\\.wasm$`));
    assert.ok(page.includes(`<link rel="modulepreload" href="${js}" crossorigin="anonymous" integrity="sha384-`));
    assert.ok(page.includes(`<link rel="preload" href="${wasm}" crossorigin="anonymous" integrity="sha384-`));
    assert.doesNotMatch(page, /sslip\.io/);
    // Links stay on the site the page is opened on, so a preview deployment never leads to the live site.
    assert.doesNotMatch(page, /https:\/\/www\.kojalytics\.com/);
    assert.ok(page.includes('class="kj-back" href="/web"'));
  });
}
