/** Fügt Klassennamen zusammen und lässt leere Werte weg. */
export const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');
