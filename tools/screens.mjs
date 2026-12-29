// All fixed screen slugs, read from the source (detail pages: two samples).
import fs from 'node:fs';
const files = fs.readdirSync('src/screens', { recursive: true }).filter((f) => f.endsWith('.tsx'));
const slugs = files.flatMap((f) => [...fs.readFileSync('src/screens/' + f, 'utf8').matchAll(/'((?:\d\d[a-z]?|[a-e]\d[a-z]?)-[a-z0-9-]+)'\s*:/g)].map((m) => m[1]));
export const screens = [...new Set([...slugs, 'lesehilfe', 'nutzungsbedingungen', 'datenschutz', 'angebot-a05', 'angebot-j02'])].sort();
