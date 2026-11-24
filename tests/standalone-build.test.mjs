import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';

test('standalone output contains the complete v2 entry point and its local assets', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  assert.match(html, /data-portal-version="2\.0"/);
  assert.match(html, /connect-src 'self'/);
  assert.match(html, /form-action 'none'/);
  for (const match of html.matchAll(/(?:src|href)="(\.\.?\/[^"?#]+)(?:[?#][^"]*)?"/g)) {
    const resolved = path.resolve('dist', match[1]);
    assert.ok(resolved.startsWith(path.resolve('dist') + path.sep), match[1]);
    await access(resolved);
  }
  for (const name of await readdir('dist')) {
    if (!/\.(?:mjs|js)$/.test(name)) continue;
    const code = await readFile(path.join('dist', name), 'utf8');
    for (const match of code.matchAll(/(?:from\s*|import\s*)['"](\.\/[^'"]+)['"]/g)) {
      await access(path.resolve('dist', match[1]));
    }
  }
});

test('standalone output has no production backend configuration or deployment automation', async () => {
  async function inspect(dir) {
    for (const item of await readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, item.name);
      if (item.isDirectory()) { await inspect(file); continue; }
      if (!/\.(?:js|mjs|html|json|css)$/.test(item.name)) continue;
      assert.doesNotMatch(await readFile(file, 'utf8'), /https?:\/\/[^\s'"<>]+\.supabase\.co|sb_(?:publishable|secret)_|SUPABASE_SERVICE_ROLE_KEY|createClient\s*\(/i, file);
    }
  }
  await inspect('dist');
  for (const file of ['.github/workflows', 'supabase', 'service-worker.js', 'dist/service-worker.js']) {
    await assert.rejects(access(file), { code: 'ENOENT' });
  }
});
