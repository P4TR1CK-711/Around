// Clicks every link and button with a target on every screen: npm run test:links -- [slug ...]
// A link must open an existing screen without JS errors. Submit buttons of empty forms may stay put (validation): reported, not failed.
import fs from 'node:fs';
import { run } from './browser.mjs';
import { screens } from './screens.mjs';

const want = process.argv.slice(2);
const slugs = screens.filter((s) => !want.length || want.includes(s));
const res = await run(slugs, async (page, url, slug) => {
  const bad = [], blocked = [];
  page.removeAllListeners('pageerror');
  page.on('pageerror', (e) => bad.push('JS error: ' + e.message));
  const open = async () => {
    await page.goto(url + '#/a1-start');
    await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
    await page.evaluate((s) => { location.hash = '/' + s; }, slug);
    await page.waitForSelector(`[data-screen="${slug}"]`, { timeout: 10000 });
  };
  await page.setViewport({ width: 1000, height: 1000 });
  await open();
  const got = await page.$$eval('[data-to]', (e) => e.map((x) => x.dataset.to));
  for (let i = 0; i < got.length; i++) {
    if (i) await open();
    const el = (await page.$$('[data-to]'))[i], target = got[i] === 'back' ? 'a1-start' : got[i];
    await el.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    try { await el.click(); } catch (e) { bad.push(`${got[i]}: not clickable (${e.message})`); continue; }
    await new Promise((r) => setTimeout(r, 80));
    const now = await page.evaluate(() => document.querySelector('[data-screen]')?.getAttribute('data-screen') ?? 'missing');
    if (now === 'missing') bad.push(`link to "${got[i]}" opens a screen that does not exist`);
    else if (now === slug && target !== slug) blocked.push(got[i]);
    else if (now !== target) bad.push(`link to "${target}" opened ${now}`);
  }
  return { slug, n: got.length, bad, blocked };
});
let fail = 0;
for (const r of res) {
  if (r.bad.length) { fail++; console.log(`FAIL ${r.slug}`); r.bad.forEach((b) => console.log('   ' + b)); }
  if (r.blocked.length) console.log(`form ${r.slug}: empty form blocks -> ${r.blocked.join(', ')}`);
}
console.log(`${res.length} screens, ${res.reduce((a, r) => a + r.n, 0)} links clicked, ${fail} screens with problems`);
process.exit(fail ? 1 : 0);
