// Run this on your own computer (it needs internet): npm run check:links
// It tries every program, college and national link and prints the ones that do not answer.
const path = require('path');
const fs = require('fs');
const urls = new Set();
// Every web address in the program lists and the national links
for (const f of ['states.ts', 'federalPrograms.ts', 'privatePrograms.ts', 'statePrograms.ts', 'sampleScholarships.ts']) {
  const src = fs.readFileSync(path.join(__dirname, '../src/data', f), 'utf8');
  for (const m of src.matchAll(/'(https?:\/\/[^']+)'/g)) urls.add(m[1]);
}
for (const c of JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/colleges.json'), 'utf8'))) if (c.url) urls.add(c.url);

async function check(u) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 15000);
      const r = await fetch(u, { method, redirect: 'follow', signal: ctl.signal, headers: { 'user-agent': 'Mozilla/5.0 link-check' } });
      clearTimeout(t);
      if (r.status < 400) return { ok: true, status: r.status };
      if (method === 'GET') return { ok: false, status: r.status };
    } catch (e) {
      if (method === 'GET') return { ok: false, status: String(e.cause?.code || e.name) };
    }
  }
}

(async () => {
  const list = [...urls];
  const bad = [];
  for (let i = 0; i < list.length; i += 8) {
    const batch = list.slice(i, i + 8);
    const res = await Promise.all(batch.map(check));
    res.forEach((r, j) => { if (!r.ok) bad.push(`${r.status}  ${batch[j]}`); });
  }
  console.log(`${list.length} links checked, ${bad.length} need a look.`);
  bad.forEach((b) => console.log(b));
})();