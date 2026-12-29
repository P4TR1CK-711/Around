/** Auf dem Handy scrollt die Seite, am Rechner der Inhalt im Handyrahmen. */
const rahmen = () => {
  const el = document.querySelector<HTMLElement>('[data-screen]');
  return el && getComputedStyle(el).overflowY === 'auto' ? el : null;
};
export const scrollStand = () => rahmen()?.scrollTop ?? scrollY;
export const scrolleZu = (y: number) => (rahmen() ?? window).scrollTo(0, y);
export const nachOben = () => scrolleZu(0);
