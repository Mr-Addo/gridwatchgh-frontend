import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createPreviewServer } from '../scripts/gridwatch-serve.mjs';

test('local preview serves root and project-prefix assets and protects non-public files', async (t) => {
  const server = createPreviewServer();
  t.after(() => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const prefix of ['', '/gridwatchgh-frontend']) {
    const page = await fetch(`${base}${prefix}/`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /<html lang="en-GH">/);
    for (const [path, mime] of [['assets/css/gridwatch-tokens.css', 'text/css'], ['assets/js/gridwatch-app.js', 'text/javascript'], ['assets/images/gridwatch-mark.svg', 'image/svg+xml']]) {
      const asset = await fetch(`${base}${prefix}/${path}`);
      assert.equal(asset.status, 200);
      assert.equal(asset.headers.get('content-type'), `${mime}; charset=utf-8`);
      await asset.arrayBuffer();
    }
  }
  for (const path of ['/.git/HEAD', '/README.md', '/package.json', '/assets/../AGENTS.md', '/assets/%2e%2e%2fREADME.md', '/assets/missing.js', '/%invalid']) {
    const response = await fetch(`${base}${path}`);
    assert([400, 404].includes(response.status));
    await response.text();
  }
  const head = await fetch(`${base}/`, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  const post = await fetch(`${base}/`, { method: 'POST' });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET, HEAD');
  await post.text();
  const redirect = await fetch(`${base}/gridwatchgh-frontend`, { redirect: 'manual' });
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), '/gridwatchgh-frontend/');
});
