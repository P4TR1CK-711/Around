import type { ComponentType } from 'react';

/** Jede Screen-Datei exportiert `routes` (Slug -> Komponente); hier werden alle automatisch eingesammelt. */
const files = import.meta.glob<{ routes?: Record<string, ComponentType> }>('./*/*.tsx', { eager: true });

export const screens: Record<string, ComponentType> = Object.assign({}, ...Object.values(files).map((f) => f.routes ?? {}));
