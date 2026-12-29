
/** Eine Zeile mit Icon-Kachel (Statusliste, Termin-Fakten). */
export type InfoRowData = {
  tone: 'done' | 'pending' | 'tile' | 'soft';
  icon: string;
  title: string;
  sub?: string;
};

/** Ein Konfetti-Stück; `rot` in Grad, ohne Angabe nicht gedreht. */
export type Confetto = { x: number; y: number; w: number; h: number; rot?: number; color: string };

