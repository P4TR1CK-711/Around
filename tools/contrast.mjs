// WCAG contrast audit of every text node on every screen: node tools/contrast.mjs [slug ...]
import fs from 'node:fs';
import { run } from './browser.mjs';
import { screens } from './screens.mjs';
const want = process.argv.slice(2);
const slugs = screens.filter((s) => !want.length || want.includes(s));
const res = await run(slugs, async (page, url, slug) => {
  await page.goto(url + '#/' + slug); await page.waitForSelector(`[data-screen="${slug}"]`); await page.evaluate(() => document.fonts.ready);
  return { slug, bad: await page.evaluate(() => {
    const rgb = (c) => { const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
    const lum = ({ r, g, b }) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage !== 'none' && !cs.backgroundImage.includes('gradient')) return null; const g = cs.backgroundImage.match(/rgba?\([^)]+\)/); if (g) return rgb(g[0]); const c = rgb(cs.backgroundColor); if (c.a > 0.9) return c; } return { r: 255, g: 255, b: 255 }; };
    const out = [];
    const walker = document.createTreeWalker(document.querySelector('[data-screen]'), NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
      const el = n.parentElement, t = n.textContent.trim(); if (!t || !el.getClientRects().length) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0 || el.closest('[aria-hidden="true"]') && !el.closest('[role]')) continue;
      const bg = bgOf(el); if (!bg) continue;
      const fg = rgb(cs.color), L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const size = parseFloat(cs.fontSize), large = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700);
      if (ratio < (large ? 3 : 4.5) && !el.closest('input,textarea')) out.push(`${ratio.toFixed(2)} ${size}px "${t.slice(0, 40)}" ${cs.color} on rgb(${bg.r},${bg.g},${bg.b})`);
    }
    return [...new Set(out)];
  }) };
});
let n = 0; for (const r of res) if (r.bad.length) { n += r.bad.length; console.log(r.slug); r.bad.forEach((b) => console.log('   ' + b)); }
console.log(`${res.length} screens, ${n} low-contrast texts`);
