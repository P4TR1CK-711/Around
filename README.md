# AROUND – klickbarer Prototyp (HTML)

Prototyp der App **AROUND** aus dem Kurs *Digital Entrepreneurship* (Case Study 3).
Nachgebaut aus dem Figma-Entwurf, Seite „02 Prototyp“.

**Die Geschichte:** Lena (36) ist Vertrauensperson. Sie swipt für ihren Papa Rolf (66) und
ihre Oma Inge (86) passende Aktivitäten, kleine Jobs und Ehrenamt in der Nähe und schickt
Rolf den Vorschlag per WhatsApp.

## Auf dem Handy benutzen (Hauptweg)

AROUND ist eine **Web-App**: Sie läuft im Handy-Browser und lässt sich wie eine echte App
auf den Startbildschirm legen (eigenes Icon, Vollbild, läuft auch offline).

1. Link der App auf dem Handy öffnen (GitHub Pages, siehe unten).
2. **iPhone (Safari):** Teilen-Knopf → *Zum Home-Bildschirm*.
   **Android (Chrome):** Menü ⋮ → *App installieren* bzw. *Zum Startbildschirm hinzufügen*.
3. AROUND startet ab dann vom Startbildschirm, ohne Browser-Leisten.

**Link einrichten (einmalig, GitHub Pages):** Im Repo auf GitHub → *Settings* → *Pages* →
bei *Branch* `main` und `/ (root)` wählen → *Save*. Nach 1–2 Minuten ist die App unter
`https://<github-name>.github.io/around-prototyp/` erreichbar.
(Bei privaten Repos geht Pages nur mit GitHub Pro, das es für Studierende kostenlos über das
GitHub Student Developer Pack gibt. Sonst das Repo auf *public* stellen.)

## Am Laptop starten

**Am einfachsten:** Doppelklick auf `index.html`. Die App öffnet sich im Browser.

**In Cursor (mit automatischem Neuladen):**
1. Ordner in Cursor öffnen (*File → Open Folder*).
2. Erweiterung **Live Server** installieren (links bei *Extensions* suchen).
3. Rechtsklick auf `index.html` → **Open with Live Server**.

Am Laptop sieht man die App in einem Handy-Rahmen. Am Handy füllt sie den ganzen Bildschirm.

## Was man schon klicken kann

| Menüpunkt | Was passiert |
|---|---|
| **Swipen** | Karte nach rechts ziehen (oder ✓) = passt, nach links (oder ✗) = eher nicht. Karte antippen oder ⓘ = Details. Pfeil oben rechts = Person wechseln (Rolf / Inge). Reiter Aktivitäten, Jobs, Ehrenamt. |
| Vorschlag senden | Nach ✓: Kanal wählen (WhatsApp, SMS, Anruf), Nachricht, „Ich komme mit“. Danach Status-Seite mit Knopf *Demo: Rolf sagt zu*. |
| **Erstellen** | Anbieter stellt einen Bingo-Abend ein. *Veröffentlichen* legt ihn als neue Karte beim Swipen für Oma Inge an. |
| **Aktivitäten** | Offen / Zugesagt / Vorbei, mit Zusagen und Absagen. |
| **Kontakte** | Oma Inge und Papa Rolf aufklappen, direkt für sie swipen. |
| Profil-Knopf oben rechts | Mein Konto (Lena). |

Hinweis: Alles ist ein Prototyp. Nach dem Neuladen der Seite ist alles wieder wie am Anfang.

## Wo ändere ich was?

| Datei | Inhalt |
|---|---|
| `js/data.js` | **Texte und Inhalte**: Personen, Angebote, Aktivitäten, Kontakte. Hier fängt man am besten an. |
| `css/style.css` | **Aussehen**: Farben ganz oben (Orange `#F98E19`, Lila `#8469C7`, Aubergine `#33213F`). |
| `js/app.js` | **Bildschirme und Klick-Logik**. Jeder Bildschirm ist eine Funktion (`bildschirmSwipen`, `bildschirmKontakte` …). |
| `js/icons.js` | Icons |
| `assets/img/` | Fotos, Logo und App-Icons. Neues Bild hier ablegen und in `data.js` den Dateinamen eintragen. |
| `manifest.webmanifest` | Name, Farbe und Icon der installierten App. |
| `sw.js` | Speichert die App für offline. **Nach Änderungen dort `VERSION` um 1 erhöhen**, sonst zeigt das Handy noch die alte Version. |

## Stil

- Schriften: Poppins SemiBold (Titel), Nunito Sans (Text), von Google Fonts
- Orange = Hauptaktion, Auswahl, Zusagen · Lila = zweite Farbe (Kopfbereich, Reiter) · Ehrenamt = Verlauf Lila → Orange
- Hintergrund `#F8F5F9`, kein Blau

## Als Nächstes geplant

Registrierung (Lena lädt Rolf ein), Sicht von Rolf (Nachricht, Zusagen, „Wie war's?“),
Kalender, Vereinsansicht und Preise für Anbieter.

Fotos: KI-generiert (Figma AI) für den Prototyp.
