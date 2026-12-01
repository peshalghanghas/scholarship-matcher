#!/usr/bin/env node
/**
 * Builds src/data/colleges.json (every U.S. college in the federal College Scorecard) from the
 * official Scorecard institution file.
 *
 * 1. Download "Most Recent Institution-Level Data" (CSV) from https://collegescorecard.ed.gov/data/
 * 2. Run:  node scripts/build-colleges.js path/to/Most-Recent-Cohorts-Institution.csv
 *
 * Needs only Node.js. Nothing is sent anywhere.
 */
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const input = process.argv[2];
if (!input || !fs.existsSync(input)) {
  console.error('Usage: node scripts/build-colleges.js <Scorecard institution CSV>');
  process.exit(1);
}

// Minimal CSV line parser that handles quoted fields and escaped quotes.
function parseLine(line) {
  const out = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

const CONTROL = { '1': 'Public', '2': 'Private nonprofit', '3': 'Private for-profit' };
const clean = (v) => (v === undefined || v === 'NULL' || v === 'PrivacySuppressed' ? undefined : v.trim() || undefined);
const withProtocol = (u) => (u ? (/^https?:\/\//i.test(u) ? u : `https://${u}`) : undefined);

(async () => {
  const rl = readline.createInterface({ input: fs.createReadStream(input, 'utf8'), crlfDelay: Infinity });
  let header = null;
  let idx = {};
  const colleges = [];
  for await (const raw of rl) {
    if (!raw) continue;
    const cols = parseLine(raw.replace(/^﻿/, ''));
    if (!header) {
      header = cols;
      header.forEach((h, i) => (idx[h] = i));
      for (const need of ['INSTNM', 'STABBR']) {
        if (!(need in idx)) { console.error(`Column ${need} not found. Is this the Scorecard institution file?`); process.exit(1); }
      }
      continue;
    }
    const name = clean(cols[idx.INSTNM]);
    const state = clean(cols[idx.STABBR]);
    if (!name || !state) continue;
    const entry = { name, state };
    const city = clean(cols[idx.CITY]);
    const url = withProtocol(clean(cols[idx.INSTURL]));
    const control = CONTROL[clean(cols[idx.CONTROL])];
    if (city) entry.city = city;
    if (url) entry.url = url;
    if (control) entry.control = control;
    colleges.push(entry);
  }
  colleges.sort((a, b) => a.name.localeCompare(b.name));
  const outPath = path.join(__dirname, '..', 'src', 'data', 'colleges.json');
  fs.writeFileSync(outPath, JSON.stringify(colleges));
  console.log(`Wrote ${colleges.length} institutions to ${outPath}`);
})();