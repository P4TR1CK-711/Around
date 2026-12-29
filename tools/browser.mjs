import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

const paths = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'];
/** Starts its own dev server on a free port plus a headless browser, and runs `job` over `items` with a few tabs at once. */
export async function run(items, job, tabs = +(process.env.TABS ?? 4)) {
  // APP=https://… prüft die veröffentlichte Seite statt des lokalen Stands.
  const server = process.env.APP ? null : await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' });
  await server?.listen();
  const url = process.env.APP ?? `http://localhost:${server.httpServer.address().port}/`;
  const launch = () => puppeteer.launch({ executablePath: paths.find((p) => p && fs.existsSync(p)), args: ['--disable-lcd-text', '--font-render-hinting=none', '--force-color-profile=srgb'] });
  const queue = [...items], out = [], open = [];
  try {
    // One browser per worker: background tabs in a shared browser get throttled.
    await Promise.all(Array.from({ length: Math.min(tabs, items.length) }, async () => {
      const browser = await launch(); open.push(browser);
      const page = await browser.newPage(); page.setDefaultTimeout(15000);
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      while (queue.length) out.push(await job(page, url, queue.shift()));
    }));
  } finally { await Promise.all(open.map((b) => b.close())); await server?.close(); }
  return out;
}
