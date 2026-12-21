import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getConfig } from '../assets/js/gridwatch-config.js';
import { resolveRoute, startRouter } from '../assets/js/gridwatch-router.js';
import { categoryLabel, element, emptyState, loadingIndicator, showMessage, statusIndicator } from '../assets/js/gridwatch-ui.js';

test('loopback hosts select the local API; GitHub Pages and other hosts select Render', () => {
  for (const hostname of ['localhost', 'LOCALHOST', '127.0.0.1', '[::1]', '::1']) {
    assert.equal(getConfig({ hostname }).apiBaseUrl, 'http://localhost:3000/api');
  }
  for (const hostname of ['mr-addo.github.io', 'example.test', 'localhost.evil.test', '']) {
    const config = getConfig({ hostname });
    assert.equal(config.apiBaseUrl, 'https://gridwatchgh-backend.onrender.com/api');
    assert.equal(config.environment, 'production');
    assert(Object.isFrozen(config));
  }
});

test('router resolves default, known and unknown hashes without interpreting input as HTML', () => {
  for (const hash of ['', '#', '#/']) assert.equal(resolveRoute(hash).name, 'home');
  assert.equal(resolveRoute('#/about').name, 'about');
  for (const hash of ['#/about/extra', '#<script>', '#/%invalid', '#/toString', '#/__proto__']) {
    assert.equal(resolveRoute(hash).name, 'not-found');
  }
  assert.equal(resolveRoute('#/register').name, 'register');
  assert.equal(resolveRoute('#/login').name, 'login');
  assert.equal(resolveRoute('#/profile').name, 'profile');
  assert.equal(resolveRoute('#/updates').name, 'updates');
  assert.equal(resolveRoute('#/outages').name, 'updates');
  assert.equal(resolveRoute('#/tips').name, 'tips');
  assert.equal(resolveRoute('#/saved').name, 'saved');
  assert.equal(resolveRoute('#/report').name, 'report');
  assert.equal(resolveRoute('#/my-area').name, 'summary');
});

test('router renders on startup, follows hash changes, and removes its listener', () => {
  const browser = new EventTarget();
  browser.location = { hash: '#/about' };
  const routes = [];
  const stop = startRouter((route) => routes.push(route.name), browser);
  browser.location.hash = '#/';
  browser.dispatchEvent(new Event('hashchange'));
  browser.location.hash = '#/missing';
  browser.dispatchEvent(new Event('hashchange'));
  stop();
  browser.dispatchEvent(new Event('hashchange'));
  assert.deepEqual(routes, ['about', 'home', 'not-found']);
});

// A deliberately tiny DOM double checks text-only rendering, not browser layout.
class TextElement {
  constructor(tag) { this.tagName = tag; this.children = []; this.attributes = {}; }
  set textContent(value) { this.text = value; this.children = []; }
  get textContent() { return (this.text ?? '') + this.children.map((child) => child.textContent).join(''); }
  set innerHTML(_value) { assert.fail('HTML injection is forbidden'); }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.text = ''; this.children = children; }
  setAttribute(key, value) { this.attributes[key] = value; }
}

function useTextDocument(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', {
    configurable: true, value: { createElement: (tag) => new TextElement(tag) },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else delete globalThis.document;
  });
}

test('DOM helpers preserve untrusted strings literally and replace prior messages', (t) => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('UI helpers must not fetch'));
  useTextDocument(t);
  const payload = '<img src=x onerror=alert(1)> & <script>bad()</script>';
  const node = element('p', { text: payload });
  assert.equal(node.textContent, payload);
  assert.equal(node.children.length, 0);
  const region = new TextElement('div');
  showMessage(region, payload, 'error');
  assert.equal(region.textContent, payload);
  assert.equal(region.className, 'alert alert--error');
  showMessage(region, 'Ready', 'unexpected');
  assert.equal(region.textContent, 'Ready');
  assert.equal(region.className, 'alert alert--info');
  assert.equal(emptyState(payload, 'Nothing here').children[0].textContent, payload);
});

test('status and loading indicators contain text, with unknown status fallback', (t) => {
  useTextDocument(t);
  for (const [status, label] of [['POWER_ON', 'Power available'], ['OUTAGE', 'Power outage'], ['LOW_VOLTAGE', 'Low voltage / unstable'], ['__proto__', 'Status unknown']]) {
    assert.equal(statusIndicator(status).textContent, label);
  }
  const loading = loadingIndicator('Checking…');
  assert.equal(loading.textContent, 'Checking…');
  assert.equal(loading.children[0].attributes['aria-hidden'], 'true');
});

test('category labels are readable while arbitrary server-supported values remain displayable', () => {
  assert.equal(categoryLabel('OUTAGE_PLANNING'), 'Outage planning');
  assert.equal(categoryLabel(' backup_power '), 'Backup power');
  assert.equal(categoryLabel('HOUSEHOLD_PREPAREDNESS'), 'Household preparedness');
  assert.equal(categoryLabel(''), 'Uncategorised');
});

test('design token text pairs meet WCAG AA normal-text contrast', async () => {
  const css = await readFile(new URL('../assets/css/gridwatch-tokens.css', import.meta.url), 'utf8');
  const colors = Object.fromEntries([...css.matchAll(/(--color-[\w-]+):\s*(#[\dA-Fa-f]{6})/g)].map((match) => [match[1], match[2]]));
  const luminance = (hex) => hex.slice(1).match(/../g).map((part) => parseInt(part, 16) / 255)
    .map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
  const pairs = [['text', 'background'], ['muted', 'surface'], ['navy', 'amber'], ['on', 'on-soft'], ['outage', 'outage-soft'], ['unstable', 'unstable-soft'], ['info', 'info-soft']];
  for (const [text, background] of pairs) {
    const levels = [luminance(colors[`--color-${text}`]), luminance(colors[`--color-${background}`])].sort((a, b) => b - a);
    const ratio = (levels[0] + .05) / (levels[1] + .05);
    assert(ratio >= 4.5, `${text} on ${background}: ${ratio.toFixed(2)}:1`);
  }
});
