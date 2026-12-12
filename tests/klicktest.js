/*
  AROUND – automatischer Klick-Test
  ---------------------------------
  Klickt die App wie ein Mensch auf einem Handy durch und prüft jeden Schritt.
  Ergebnis: tests/ergebnis/bericht.html (mit Bildschirmfotos).

  Starten (einmalig vorher: npm install playwright && npx playwright install chromium):
    node tests/klicktest.js
  Optional eine andere Adresse testen, z. B. die Online-Version:
    node tests/klicktest.js https://p4tr1ck-711.github.io/Around/
*/

const path = require("path");
const fs = require("fs");
const http = require("http");
let playwright;
try { playwright = require("playwright"); } catch { playwright = require(process.env.PLAYWRIGHT_PFAD || "playwright"); }
const { chromium, devices } = playwright;

const ORDNER = path.join(__dirname, "ergebnis");
const PROJEKT = path.join(__dirname, "..");

// Kleiner Webserver für die Dateien im Projektordner
function server() {
  const typen = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".webmanifest": "application/manifest+json" };
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      const datei = path.join(PROJEKT, decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
      fs.readFile(datei, (err, daten) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { "Content-Type": typen[path.extname(datei)] || "application/octet-stream" });
        res.end(daten);
      });
    }).listen(0, () => ok(s));
  });
}

(async () => {
  fs.rmSync(ORDNER, { recursive: true, force: true });
  fs.mkdirSync(ORDNER, { recursive: true });
  const s = process.argv[2] ? null : await server();
  const ADRESSE = process.argv[2] || `http://localhost:${s.address().port}/index.html`;

  const browser = await chromium.launch();
  const ergebnisse = [];
  const fehlerImBrowser = [];

  async function testlauf(geraet, ablauf) {
    const kontext = await browser.newContext({ ...devices[geraet], serviceWorkers: "block", locale: "de-DE" });
    const seite = await kontext.newPage();
    seite.on("pageerror", (e) => fehlerImBrowser.push(`${geraet}: ${e.message}`));
    let nr = ergebnisse.length;
    // Ein Testschritt: Aktion ausführen, prüfen, Foto machen
    const schritt = async (bereich, name, aktion, pruefung) => {
      nr++;
      const foto = `${String(nr).padStart(2, "0")}.png`;
      let ok = true, hinweis = "";
      try {
        await aktion(seite);
        await seite.waitForTimeout(350);
        if (pruefung) {
          const text = await seite.locator("#app").innerText();
          if (!text.toLowerCase().includes(pruefung.toLowerCase())) { ok = false; hinweis = `Text „${pruefung}“ nicht gefunden`; }
        }
      } catch (e) { ok = false; hinweis = e.message.split("\n")[0]; }
      await seite.screenshot({ path: path.join(ORDNER, foto) }).catch(() => {});
      ergebnisse.push({ geraet, bereich, name, ok, hinweis, foto });
      console.log(`${ok ? "OK    " : "FEHLER"} ${geraet} · ${bereich} · ${name}${hinweis ? " – " + hinweis : ""}`);
    };
    await ablauf(seite, schritt);
    await kontext.close();
  }

  const klick = (sel) => async (p) => p.locator(sel).first().click();

  // ---------- Durchlauf 1: Angehörige (iPhone 14) ----------
  await testlauf("iPhone 14", async (p, schritt) => {
    await schritt("Start", "Startseite öffnet", (p) => p.goto(ADRESSE), "Gemeinsam Neues entdecken");
    await schritt("Start", "Konto erstellen", async (p) => {
      await p.click("text=Konto erstellen");
      const f = p.locator(".feld input");
      await f.nth(0).fill("Professor"); await f.nth(1).fill("prof@uni-saarland.de"); await f.nth(2).fill("test1234");
      await p.check(".haken-zeile input");
      await p.click("text=Weiter");
    }, "Bitte bestätige");
    await schritt("Start", "Code bestätigen", async (p) => { await p.locator(".code").first().click(); await p.keyboard.type("4712"); }, "Wie möchtest du AROUND nutzen");
    await schritt("Start", "Rolle „Für Angehörige“", klick("button.knopf.primaer"), "Für wen möchtest du");
    await schritt("Kontakte", "Person anlegen: Profil", async (p) => {
      await p.click("text=Ich lege ein Profil an");
      const f = p.locator(".feld input");
      await f.nth(0).fill("Rolf"); await f.nth(2).fill("66"); await f.nth(3).fill("Homburg");
      await p.click("text=Weiter");
    }, "Was traut sich Rolf zu");
    await schritt("Kontakte", "Person anlegen: Fähigkeiten", klick("text=Weiter"), "Was passt zu Rolf");
    await schritt("Kontakte", "Person anlegen: Interessen", async (p) => {
      await p.click('.chip:has-text("Fußball")'); await p.click("text=Weiter");
    }, "Frag Rolf kurz");
    await schritt("Kontakte", "Einverständnis und fertig", async (p) => { await p.check(".haken-zeile input"); await p.click("text=Fertig"); }, "Papa Rolf");
    await schritt("Swipen", "Karte für Rolf nach rechts", klick(".aktion.ja"), "So erfährt Rolf davon");
    await schritt("Swipen", "Vorschlag per WhatsApp senden", klick("button.knopf.primaer"), "Dein Vorschlag ist unterwegs");
    await schritt("Swipen", "Rolf antwortet (nach 10 Sekunden)", (p) => p.waitForTimeout(11000), "Rolf hat zugesagt");
    await schritt("Aktivitäten", "Zusage steht unter Zugesagt", async (p) => {
      await p.click('.menue button:has-text("Aktivitäten")'); await p.click(".reiter-unter button:nth-child(2)");
    }, "Rolf hat zugesagt");
    await schritt("Aktivitäten", "Kalender zeigt den Termin", async (p) => { await p.click("text=Kalender"); }, "Walking-Fußball");
    await schritt("Aktivitäten", "Wie war's? bewerten", async (p) => {
      await p.click(".termin"); await p.click("text=Nach dem Termin");
      await p.click(".gefuehle button:first-child"); await p.click(".sterne-wahl button:nth-child(5)");
      await p.click("text=Feedback speichern");
    }, "Das hat Rolf gefallen");
    await schritt("Kontakte", "Community zeigt Rolf und mich", klick('.menue button:has-text("Kontakte")'), "Ich selbst");
    await schritt("Kontakte", "Partner vor Ort", klick("text=Partner & Treffpunkte"), "Quartierstreff");
    await schritt("Konto", "Mein Konto", (p) => p.goto(ADRESSE + "#/konto"), "Persönliche Daten");
    await schritt("Konto", "Nach Neuladen ist alles noch da", (p) => p.reload(), "Professor");
  });

  // ---------- Durchlauf 2: Für mich selbst + Anbieter (iPhone SE, kleinstes Handy) ----------
  await testlauf("iPhone SE", async (p, schritt) => {
    await schritt("Start", "Konto für mich selbst", async (p) => {
      await p.goto(ADRESSE); await p.click("text=Konto erstellen");
      const f = p.locator(".feld input");
      await f.nth(0).fill("Sabine"); await f.nth(1).fill("0151 123"); await f.nth(2).fill("test1234");
      await p.check(".haken-zeile input"); await p.click("text=Weiter");
      await p.locator(".code").first().click(); await p.keyboard.type("1111");
      await p.click('.option:has-text("für mich selbst")'); await p.click("button.knopf.primaer");
    }, "Wie gut kannst du");
    await schritt("Profil", "Profil in 5 Schritten", async (p) => {
      for (let i = 0; i < 4; i++) { if (i === 3) await p.click('.chip:has-text("Garten")'); await p.click("text=Weiter"); }
      await p.click("text=Erst mal überspringen");
    }, "Dich, Sabine");
    await schritt("Swipen", "Für mich merken", klick(".aktion.ja"), "Dich, Sabine");
    await schritt("Swipen", "Details mit Bewertungen", klick(".aktion.info"), "Bewertungen");
    await schritt("Swipen", "„Ich bin dabei“", klick("text=Ich bin dabei"), "Du bist dabei");
    await schritt("Swipen", "Beispielkontakte laden", async (p) => { await p.goto(ADRESSE + "#/fuer-wen"); await p.click("text=Beispielkontakten"); }, "Papa Rolf");
    await schritt("Swipen", "Für Oma Inge per Anruf", async (p) => {
      await p.click(".fuer-wen"); await p.click('.person-wahl:has-text("Oma Inge")');
      await p.click(".aktion.ja"); await p.waitForTimeout(400); await p.click("text=Zur Gesprächshilfe");
    }, "Gesprächshilfe");
    await schritt("Swipen", "Inge sagt Ja (eintragen)", klick("text=Inge sagt Ja"), "nichts zu besprechen");
    await schritt("Erstellen", "Wer bietet an?", klick('.menue button:has-text("Erstellen")'), "Wer bietet etwas an");
    await schritt("Erstellen", "Formular als Verein", async (p) => {
      await p.click('.option:has-text("Verein")'); await p.click("text=Weiter");
      const f = p.locator(".feld input");
      await f.nth(0).fill("TV Bischmisheim"); await f.nth(1).fill("Seniorengymnastik"); await p.locator(".wert-eingabe").first().fill("Turnhalle");
      await p.click("text=Weiter zur Vorschau");
    }, "So sehen Angehörige");
    await schritt("Erstellen", "Anbieter-Prüfung", async (p) => {
      await p.click('button.knopf.primaer:has-text("Weiter")');
      for (const t of ["Starten", "Prüfen", "Hochladen", "Einrichten"]) await p.click(`.knopf-klein:has-text("${t}")`);
    }, "Siegel");
    await schritt("Erstellen", "Eingereicht und nach Prüfung online", async (p) => { await p.click("text=Zur Prüfung senden"); await p.waitForTimeout(6500); }, "Online");
    await schritt("Swipen", "Eigenes Angebot erscheint beim Swipen", async (p) => {
      await p.click('.menue button:has-text("Swipen")'); await p.click(".fuer-wen"); await p.click('.person-wahl:has-text("Mich selbst")');
      await p.click('.reiter button:has-text("Aktivitäten")');
    }, "Seniorengymnastik");
    await schritt("Erstellen", "Preise für Anbieter", (p) => p.goto(ADRESSE + "#/preise"), "Was kostet AROUND");
    await schritt("Konto", "Kommunen-Dashboard", (p) => p.goto(ADRESSE + "#/kommune"), "Stadt Homburg");
    await schritt("Konto", "Alles zurücksetzen", async (p) => {
      await p.goto(ADRESSE + "#/konto"); await p.click("text=Alles zurücksetzen"); await p.click("text=Alles zurücksetzen");
    }, "Gemeinsam Neues entdecken");
  });

  await browser.close();
  if (s) s.close();

  // ---------- Bericht schreiben ----------
  const ok = ergebnisse.filter((e) => e.ok).length;
  const zeilen = ergebnisse.map((e) => `
    <figure class="${e.ok ? "ok" : "fehler"}"><img src="${e.foto}" loading="lazy">
      <figcaption><b>${e.ok ? "✓" : "✗"} ${e.name}</b><span>${e.bereich} · ${e.geraet}</span>${e.hinweis ? `<em>${e.hinweis}</em>` : ""}</figcaption></figure>`).join("");
  const datum = new Date().toLocaleString("de-DE");
  fs.writeFileSync(path.join(ORDNER, "bericht.html"), `<!DOCTYPE html><html lang="de"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>AROUND – Testbericht</title>
<style>
body{font-family:system-ui,sans-serif;background:#F8F5F9;color:#33213F;margin:0;padding:24px}
h1{margin:0 0 4px}.sum{font-size:18px;margin:8px 0 20px}.sum b{color:${ok === ergebnisse.length ? "#3D7A2E" : "#C0392B"}}
.raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px}
figure{margin:0;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 16px rgba(51,33,63,.08);border-top:5px solid #F98E19}
figure.fehler{border-top-color:#C0392B}img{width:100%;display:block}
figcaption{padding:10px;display:flex;flex-direction:column;gap:2px;font-size:13px}figcaption span{color:#7A6E85}em{color:#C0392B}
</style>
<h1>AROUND – Testbericht</h1><div>${datum} · ${ADRESSE.startsWith("http://localhost") ? "lokale Version" : ADRESSE}</div>
<div class="sum"><b>${ok} von ${ergebnisse.length}</b> Schritten bestanden${fehlerImBrowser.length ? ` · ${fehlerImBrowser.length} Fehler im Browser` : " · keine Fehler im Browser"}</div>
<div class="raster">${zeilen}</div></html>`);
  console.log(`\n${ok} von ${ergebnisse.length} Schritten bestanden. Bericht: tests/ergebnis/bericht.html`);
  if (fehlerImBrowser.length) console.log("Fehler im Browser:\n" + fehlerImBrowser.join("\n"));
  process.exit(ok === ergebnisse.length && !fehlerImBrowser.length ? 0 : 1);
})();
