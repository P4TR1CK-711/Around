// Runs in a browser against an already started `npm run dev`: node tools/smoke.mjs [url]
import puppeteer from 'puppeteer-core';
const url = process.argv[2] ?? 'http://localhost:5173/';
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' }), p = await b.newPage(), errs = [];
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('requestfailed', (r) => errs.push('failed ' + r.url())); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
const at = () => p.$eval('[data-screen]', (e) => e.dataset.screen), wait = (s) => p.waitForSelector(`[data-screen="${s}"]`, { timeout: 8000 });
const click = async (to) => { await (await p.waitForSelector(`[data-to="${to}"]`)).click(); if (to !== 'back') await wait(to); };
await p.setViewport({ width: 1280, height: 900 }); await p.goto(url); await wait('a1-start');
for (const s of ['a2-konto-erstellen', 'a4-bestaetigen', '02-rolle-waehlen', 'a5-wen-unterstuetzt-du', 'a6-profil-anlegen', 'a7-einverstaendnis-einholen', 'a8-rolf-stimmt-zu', '03-person-waehlen', '04a-was-kann-rolf', '04-was-passt-zu-rolf', '05-swipen', '07-vorschlag-senden', '08-vorschlag-gesendet', '09-rolf-nachricht-von-lena', '10-rolf-zusagen-oder-absagen', '11-rolf-du-bist-dabei']) await click(s);
console.log('main flow ok, at', await at());
await p.goto(url + '#/05c-swipen-jobs'); await wait('05c-swipen-jobs'); await click('21-details-platzwart-hilfe'); await click('back'); await wait('05c-swipen-jobs'); console.log('back ok');
await p.setViewport({ width: 390, height: 700 }); await p.goto(url + '#/05-swipen'); await wait('05-swipen');
console.log('phone view', await p.evaluate(() => ({ sidewaysScroll: document.documentElement.scrollWidth - innerWidth, canReachBottom: document.documentElement.scrollHeight >= 844 })));
if (process.argv[3]) { await p.goto(url + '#/' + process.argv[3]); console.log('new entry', await wait(process.argv[3]).then(() => p.$eval('[data-screen]', (e) => e.innerText.includes('TESTKARTE')))); }
console.log(errs.length ? 'ERRORS ' + errs.join('\n') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
