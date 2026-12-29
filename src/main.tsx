import './lib/speicher';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/figtree';
import './global.css';
import { App } from './App';
import { applyReadability } from './lib/readability';

// Fotos vorab laden, damit sie beim Screenwechsel sofort da sind.
const photos = import.meta.glob<string>('./assets/images/*', { eager: true, import: 'default' });
for (const src of Object.values(photos)) new Image().src = src;

applyReadability();
createRoot(document.getElementById('root')!).render(<App />);
