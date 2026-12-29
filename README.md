# AROUND – Klickbarer Prototyp

Prototyp für das Modul Digital Entrepreneurship (React, TypeScript, Vite). Kein Backend: Es wird nichts verschickt, Eingaben bleiben im eigenen Browser. Personen und Angebote sind erfunden, die Fotos sind KI-generiert.

**Ansehen:** https://around-prototyp.netlify.app
Tipp: „Erst mal umsehen: Beispielpersonen“ wählen, als Lena für Tochter Mia, Oma Inge oder Papa Rolf aussuchen, dann zu Rolf wechseln und antworten.

## Starten

Voraussetzung: Node.js 22.12 oder neuer.

```
npm install
npm run dev
```

Dann http://localhost:5173 öffnen.

## Prüfen

```
npm run build
npm run test:links
npm run test:forms
npm run test:contrast
```

Die Tests brauchen Chrome oder Edge. Mit der Umgebungsvariable `APP` prüft `test:forms` eine veröffentlichte Seite.

## Aufbau

- `src/screens/`: Screens nach Bereichen
- `src/components/`: gemeinsame Bausteine
- `src/data/`: Beispielpersonen, Angebote, Texte
- `src/lib/`: Speicher, Prüfungen, Lesbarkeit
- `tools/`: Tests
- `netlify.toml`: Einstellungen für die Veröffentlichung
