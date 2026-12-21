import assert from 'node:assert/strict';
import { readdir, readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
async function filesIn(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.filter((entry) => !entry.name.startsWith('.') && entry.name !== 'node_modules')
    .map((entry) => entry.isDirectory() ? filesIn(join(directory, entry.name)) : join(directory, entry.name)));
  return files.flat();
}

const files = await filesIn(root);
let modules = 0;
for (const file of files.filter((name) => /\.(?:js|mjs|css|html|svg|md|json)$/.test(name))) {
  const source = await readFile(file, 'utf8');
  assert(!/[\t ]+$/m.test(source), `Trailing whitespace: ${file}`);
  assert(source.endsWith('\n'), `Missing final newline: ${file}`);
  if (/\.(?:mjs|js)$/.test(file)) {
    execFileSync(process.execPath, ['--check', file]);
    modules += 1;
    for (const match of source.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
      await access(resolve(dirname(file), match[1]));
    }
    if (file.includes('/assets/')) {
      assert(!/\b(?:innerHTML|outerHTML|insertAdjacentHTML|eval)\b|document\.write/.test(source), `Unsafe rendering sink: ${file}`);
    }
  }
}

const html = await readFile(join(root, 'index.html'), 'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
assert.equal(ids.length, new Set(ids).size, 'HTML IDs must be unique, including templates');
assert.match(html, /<!doctype html>/i);
assert.match(html, /<html lang="en-GH">/);
assert.match(html, /<script type="module"/);
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const reference = match[1];
  if (reference.startsWith('#')) {
    assert(['#/', '#/about', '#/register', '#/login', '#/profile', '#/updates', '#/tips', '#/saved', '#/report', '#/my-area', '#/admin', '#/admin/outages', '#/admin/tips', '#main-content'].includes(reference), `Unimplemented navigation: ${reference}`);
  } else {
    assert(reference.startsWith('./'), `Asset must be relative: ${reference}`);
    await access(resolve(root, reference));
  }
}
for (const match of html.matchAll(/(?:aria-labelledby|aria-controls)="([^"]+)"/g)) {
  for (const id of match[1].split(' ')) assert(ids.includes(id), `Missing ARIA reference: ${id}`);
}

const css = (await Promise.all(files.filter((file) => file.endsWith('.css')).map((file) => readFile(file, 'utf8')))).join('\n');
const tokens = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));
for (const match of css.matchAll(/var\((--[\w-]+)/g)) assert(tokens.has(match[1]), `Undefined CSS token: ${match[1]}`);
assert.equal([...css.matchAll(/\{/g)].length, [...css.matchAll(/\}/g)].length, 'Unbalanced CSS braces');
assert.match(css, /prefers-reduced-motion/);
assert.match(css, /:focus-visible/);
console.log(`Static checks passed: ${modules} JavaScript modules, relative assets/imports, navigation links, unique IDs, ARIA references, CSS tokens/braces, focus/reduced-motion rules, whitespace and safe-rendering sinks.`);
console.log('These lightweight checks do not replace HTML/CSS standards validation or browser accessibility testing.');
