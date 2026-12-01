// Writes public/offline.html: a plain page (no JavaScript, no app) with the same text as the in-app
// offline guide. It is the last fallback if the app itself cannot be loaded offline. Run: npm run build:offline
import { writeFileSync } from 'node:fs';
import { OFFLINE_INTRO, OFFLINE_SECTIONS } from '../src/data/offlineGuide';

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const body = OFFLINE_SECTIONS.map(
  (s) =>
    `<section style="background:${s.color}"><h2>${esc(s.title)}</h2>` +
    (s.paragraphs ?? []).map((p) => `<p>${esc(p)}</p>`).join('') +
    (s.steps ? `<ol>${s.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : '') +
    `</section>`,
).join('\n');

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Scholarship Matcher: offline guide</title>
<style>
body{margin:0;background:#FBF3EA;color:#17130F;font-family:Georgia,'Times New Roman',serif;line-height:1.55}
main{max-width:720px;margin:0 auto;padding:24px 18px 60px}
h1{font-weight:normal;font-size:38px;color:#1F4D3F;margin:0 0 8px}
section{border:1px solid #17130F;padding:22px 24px;margin-top:18px}
h2{font-weight:normal;font-size:26px;margin:0 0 6px}
ol li::marker{color:#1F4D3F;font-weight:bold}
.note{background:#E8B965;border:1px solid #17130F;padding:14px 16px;font-family:Helvetica,Arial,sans-serif}
.bar{background:#E8B965;border-bottom:1px solid #17130F;padding:9px 16px;text-align:center;font-family:Helvetica,Arial,sans-serif;font-size:13px}
li{margin:6px 0}
.brand{display:block;padding:14px 18px;font-size:26px;color:#17130F;text-decoration:none;border-bottom:1px solid #17130F;max-width:100%}
.brand:hover{text-decoration:underline}
</style></head><body><div class="bar">Free for undergraduate and graduate students. Always confirm details on the official site.</div><a class="brand" href="/">Scholarship Matcher</a><main>
<h1>Offline guide</h1>
<p class="note"><strong>You are not connected to the internet.</strong> This page is saved on your device. Reload it when you are back online to open your matches.</p>
<p>${esc(OFFLINE_INTRO)}</p>
${body}
</main></body></html>`;

writeFileSync('public/offline.html', html);
console.log('wrote public/offline.html');