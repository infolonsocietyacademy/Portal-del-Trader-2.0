import { mkdir, readFile, writeFile, cp, rm, readdir } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; worker-src 'none'";
const security = `<meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer">`;

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const entry of await readdir(path.join(root, 'design-proposals'), { withFileTypes: true })) {
  if (entry.isFile() && /\.(?:js|mjs|css)$/.test(entry.name)) {
    await cp(path.join(root, 'design-proposals', entry.name), path.join(dist, entry.name));
  }
}
let html = await readFile(path.join(root, 'design-proposals/index.html'), 'utf8');
html = html.replace(/<head[^>]*>/i, head => head + security)
  .replaceAll('../assets/', './assets/')
  .replace('href="../manifest.json"', 'href="./manifest.json"');
await writeFile(path.join(dist, 'index.html'), html);
for (const dir of ['assets', 'billing/vendor', 'rebates/vendor']) {
  await cp(path.join(root, dir), path.join(dist, dir), { recursive: true });
}
await cp(path.join(root, 'rebates/xlsx-reader.js'), path.join(dist, 'rebates/xlsx-reader.js'));
await cp(path.join(root, 'manifest.json'), path.join(dist, 'manifest.json'));
await writeFile(path.join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log('Portal 2.0 construido en dist/ con datos locales de prueba.');
