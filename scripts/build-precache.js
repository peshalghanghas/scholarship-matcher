// Run after "expo export". Lists every file in dist so the service worker can save the whole app the first
// time it is opened, and stamps the service worker with a build id so browsers pick up each new release.
// Run: node scripts/build-precache.js (the build:web script does this for you)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DIST = path.join(__dirname, '..', 'dist');
const SKIP = new Set(['sw.js', 'precache.json', 'metadata.json']);

function walk(dir, base = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) return walk(path.join(dir, e.name), rel);
    return [rel];
  });
}

const files = walk(DIST)
  .filter((f) => !SKIP.has(f) && !f.endsWith('.map') && !f.startsWith('.'))
  .sort();
const urls = files.map((f) => '/' + f.split('/').map(encodeURIComponent).join('/'));

const hash = crypto.createHash('sha1');
for (const f of files) hash.update(f).update(fs.readFileSync(path.join(DIST, f)));
const build = hash.digest('hex').slice(0, 10);

fs.writeFileSync(path.join(DIST, 'precache.json'), JSON.stringify(urls));

const swPath = path.join(DIST, 'sw.js');
const sw = fs.readFileSync(swPath, 'utf8');
if (!sw.includes('__BUILD__')) throw new Error('dist/sw.js has no __BUILD__ placeholder');
fs.writeFileSync(swPath, sw.replace('__BUILD__', build));

console.log(`precache: ${urls.length} files, build ${build}`);