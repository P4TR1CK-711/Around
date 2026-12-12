# AROUND – klickbarer Prototyp (Handy-Web-App)

Prototyp der App **AROUND** aus dem Kurs *Digital Entrepreneurship* (Case Study 3),
nachgebaut aus unserem Figma-Entwurf. Man klickt sich **selbst** durch: eigenes Konto anlegen,
eigene Kontakte hinzufügen, swipen, Angebote erstellen, zusagen, bewerten.

Alles, was man eingibt, bleibt im Browser gespeichert. *Mein Konto → Alles zurücksetzen* startet neu.

## Auf dem Handy öffnen

Link: **https://p4tr1ck-711.github.io/Around/** (sobald GitHub Pages eingeschaltet ist)

Als App installieren: **iPhone (Safari)** Teilen → *Zum Home-Bildschirm* ·
**Android (Chrome)** Menü ⋮ → *App installieren*. Dann startet AROUND mit eigenem Icon im Vollbild.

GitHub Pages einschalten (einmalig): Repo → *Settings* → *Pages* → Branch `main`, Ordner `/ (root)` → *Save*.
Bei privaten Repos braucht Pages GitHub Pro (für Studierende kostenlos über das Student Pack), sonst Repo auf *Public* stellen.

## Am Laptop starten

Doppelklick auf `index.html`, oder in Cursor mit der Erweiterung **Live Server**: Rechtsklick auf `index.html` → *Open with Live Server*.

## Was man alles machen kann

| Bereich | Flows aus Figma |
|---|---|
| **Start** | Willkommen, Konto erstellen, Code bestätigen (jeder Code geht), Anmelden, Rolle wählen |
| **Für mich selbst** | Lesbarkeit (große Schrift, Kontraste), Über mich, Was passt zu dir, Interessen, Vertrauensperson |
| **Für Angehörige** | Person anlegen oder einladen, Was traut sie sich zu, Was passt, Einverständnis. Oder Beispielkontakte (Papa Rolf, Oma Inge) laden |
| **Swipen** | Für mich oder einen Kontakt, Reiter Aktivitäten / Jobs / Ehrenamt (Kinderseite bei Kindern). Rechts = merken bzw. vorschlagen, links = eher nicht, Tippen = Details mit Bewertungen |
| **Vorschlag** | Per WhatsApp/SMS senden (Antwort kommt nach ein paar Sekunden als Benachrichtigung) oder „Ich rufe an“ mit Gesprächshilfe |
| **Erstellen** | Als Privatperson, Verein oder Unternehmen. Vorschau, Anbieter-Prüfung, Preise. Nach der Prüfung erscheint das Angebot beim Swipen |
| **Aktivitäten** | Offen / Zugesagt / Vorbei, Filter pro Person, Kalender, Erinnerung, „Wie war's?“, Rückblick |
| **Kontakte** | Community, Kontakt-Details, bearbeiten, Partner & Treffpunkte vor Ort |
| **Mein Konto** | Daten, Einstellungen, Datenschutz, Preise, Kommunen-Dashboard, Abmelden |

## Wo ändere ich was?

| Datei | Inhalt |
|---|---|
| `js/data.js` | **Inhalte**: alle Angebote, Interessen, Beispielkontakte, Partner. Hier fängt man an. |
| `css/style.css` | **Aussehen**: Farben ganz oben (Orange `#F98E19`, Lila `#8469C7`, Aubergine `#33213F`). |
| `js/screens-*.js` | Die Bildschirme, nach Bereich sortiert (Start, Swipen, Erstellen, Aktivitäten, Kontakte). |
| `js/app.js` | Navigation: welche Adresse welchen Bildschirm zeigt. |
| `js/store.js` | Speichern im Browser. |
| `js/ui.js`, `js/icons.js` | Bausteine (Knöpfe, Chips, Meldungen) und Icons. |
| `assets/img/` | Fotos, Logo, App-Icons. Fotos sind KI-generiert (Figma AI) für den Prototyp. |
| `manifest.webmanifest`, `sw.js` | Installierbare App und Offline-Speicher. Neue Dateien in `sw.js` bei `DATEIEN` eintragen. |

## Automatischer Test

`tests/klicktest.js` klickt die App auf iPhone-14- und iPhone-SE-Größe durch (34 Schritte, alle Bereiche)
und schreibt einen Bericht mit Bildschirmfotos nach `tests/ergebnis/bericht.html`.

```
npm install playwright
npx playwright install chromium
node tests/klicktest.js                                   # lokale Version
node tests/klicktest.js https://p4tr1ck-711.github.io/Around/   # Online-Version
```

## Stil

Poppins SemiBold (Titel), Nunito Sans (Text) · Orange = Hauptaktion, Auswahl, Zusagen · Lila = zweite Farbe ·
Ehrenamt = Verlauf Lila → Orange · Hintergrund `#F8F5F9` · kein Blau.
