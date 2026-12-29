/** Screen 04a: was sich eine Person zutraut */
export type AbilityGroup = { id: string; icon: string; title: string; chips?: string[]; options?: string[] };

export const wasKannRolf = {
  groups: [
    { id: 'unterwegs', icon: 'walk-b35f00-18', title: 'Unterwegs', chips: ['Gut zu Fuß', 'Kurze Strecken', 'Rollator', 'Rollstuhl'] },
    { id: 'koerperlich', icon: 'sparkles-b35f00-18', title: 'Körperlich', options: ['Gemütlich', 'Mittel', 'Sportlich'] },
    { id: 'kopf', icon: 'brain-b35f00-18', title: 'Kopf & Sinne', chips: ['Geistig fit', 'Etwas vergesslich', 'Hört schlecht', 'Sieht schlecht'] },
    { id: 'hinkommen', icon: 'car-b35f00-18', title: 'Hinkommen', chips: ['Mit Auto', 'Bus & Bahn', 'Fahrdienst nötig'] },
  ] satisfies AbilityGroup[],
  privacy: { icon: 'lock-6e6475-16', text: 'Nur für passende Vorschläge. Anbieter sehen das nicht, Gemeinden nur anonyme Summen.' },
};
