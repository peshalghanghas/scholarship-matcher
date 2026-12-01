#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const files = [
  'App.tsx',
  ...['screens', 'ui', 'engine', 'data', 'services'].flatMap((d) => {
    const dir = path.join(root, 'src', d);
    return fs.existsSync(dir)
      ? fs.readdirSync(dir).filter((f) => /\.(tsx?|jsx?)$/.test(f)).map((f) => path.join('src', d, f))
      : [];
  }),
];

const EMOJI = /[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]+[ \t]?/gu;

let changedFiles = 0;
let removed = 0;

for (const rel of files) {
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) continue;
  const before = fs.readFileSync(p, 'utf8');
  let s = before;

  s = s.replace(/\u2714 /g, '\u2022 ');
  s = s.replace(/^[ \t]*<View style=\{\{ alignItems: 'center', marginBottom: 6 \}\}><Bounce size=\{40\}>\{stepInfo\.emoji\}<\/Bounce><\/View>\n/m, '');
  s = s.replace(/\$\{cat\.emoji\} \$\{sc\.category\}/g, '${sc.category}');

  s = s.replace(/[ \t]+[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]+(?=['"`<\n])/gu, () => { removed++; return ''; });
  s = s.replace(EMOJI, () => { removed++; return ''; });

  s = s.replace(/^[ \t]*<Bounce[^>]*>\s*<\/Bounce>\n/gm, '');

  if (s !== before) {
    fs.writeFileSync(p, s);
    changedFiles++;
    console.log('updated', rel);
  }
}
console.log(`\nDone: removed ${removed} emoji in ${changedFiles} files.`);
