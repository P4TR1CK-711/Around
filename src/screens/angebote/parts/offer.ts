import { useEffect } from 'react';
import { addDays, allOffers, today } from '../../../lib/offers';
import { getState, update, userName, type Draft, type ProviderKind, type Published } from '../../../lib/store';
import { PLUS, preis } from '../../../data/angebote/preise';
import { angebot } from '../../../lib/beispiel';
import { galleryChoice } from './gallery';
import { futureDate, type Rule } from '../../../lib/validate';

export const requirementOptions = [
  { label: 'Gut zu Fuß', icon: 'walk-6e6475-16-2' },
  { label: 'Geistig fit', icon: 'brain-6e6475-16' },
  { label: '1. Stock, kein Aufzug', icon: 'info-6e6475-16' },
  { label: 'Begleitung willkommen', icon: 'users-b35f00-16' },
  { label: 'Rollstuhlgerecht' },
];

export const jobRequirementOptions = [
  { label: '3 Std. stehen', icon: 'walk-6e6475-16' },
  { label: 'Kopfrechnen', icon: 'brain-6e6475-16' },
  { label: 'Ohne Erfahrung' },
  { label: 'Gutes Hören', icon: 'ear-6e6475-16' },
];

/** Erstell-Formular je Anbieterart. */
export const formRoute: Record<ProviderKind, string> = { privat: 'c2-privatperson-bingo-abend', verein: '14-anbieter-aktivitaet-erstellen', firma: 'c3-unternehmen-minijob', kommune: '14-anbieter-aktivitaet-erstellen' };

// Gewählte Anbieterart für c1b; übersteht ein Neuladen.
const KIND_KEY = 'around-anbieter-art';
/** Auf der Preisseite gewählter bezahlter Plan, der erst mit der Anmeldung gebucht wird. */
export const SIGNUP_KEY = 'around-plan-buchen';
export const chooseKind = (kind: ProviderKind, plan?: string) => {
  sessionStorage.setItem(KIND_KEY, kind);
  if (plan) sessionStorage.setItem(SIGNUP_KEY, plan);
  else sessionStorage.removeItem(SIGNUP_KEY);
};
export const chosenKind = (): ProviderKind => {
  const k = sessionStorage.getItem(KIND_KEY);
  return k === 'privat' || k === 'verein' || k === 'firma' || k === 'kommune' ? k : getState().provider?.kind ?? 'privat';
};

/** Merkt für die Preisseite, welcher Plan (Titel) vorgewählt sein soll. */
export const PICK_KEY = 'around-preis-plan';

/** Name, unter dem ein Angebot dieser Art erscheint. */
export const orgName = (kind: ProviderKind) => {
  const p = getState().provider;
  return p?.kind === kind ? p.name : userName();
};

const empty = (kind: ProviderKind): Draft => ({ kind, title: '', date: '', time: '', place: '', seats: kind === 'kommune' ? 20 : kind === 'verein' ? 9 : 6, description: '', hours: '', wage: '', requirements: [], photos: [] });

export const plaetze = (n: number) => `${n} ${n === 1 ? 'Platz' : 'Plätze'}`;

/** So viele Angebote haben Privatpersonen kostenlos gleichzeitig. */
export const FREE_OFFERS = 2;
export const privateCount = () => getState().published.filter((p) => p.kind === 'privat').length;
export const hasPlus = () => {
  const p = getState().provider;
  return p?.kind === 'privat' && p.plan === PLUS;
};
/** Laut Preisseite: mehr als 2 private Angebote gleichzeitig nur mit Privat Plus. Bearbeiten geht immer. */
export const limitReached = (kind: ProviderKind, id?: string) => kind === 'privat' && !id && !hasPlus() && privateCount() >= FREE_OFFERS;
export const LIMIT_TEXT = `Kostenlos sind höchstens ${FREE_OFFERS} Angebote gleichzeitig. Lösche eines oder buche ${PLUS} für ${preis.plus} pro Monat.`;

/** Entwurf für eine Anbieterart: der gespeicherte, wenn er von derselben Art ist, sonst leer. Der Ort kommt aus dem Profil. */
export const draftFor = (kind: ProviderKind): Draft => {
  const { offer, provider } = getState();
  // Ältere gespeicherte Entwürfe haben noch nicht alle Felder.
  const d = offer && offer.kind === kind ? { ...empty(kind), ...offer } : { ...empty(kind), ...angebot(kind) };
  return d.place ? d : { ...d, place: provider?.ort ?? '' };
};

export const draftKey = (d: Draft) => `angebot-${d.kind}-${d.id ?? 'neu'}`;
export const saveDraft = (o: Draft) => update({ offer: o });

/** Entwurf laufend sichern, damit beim Zurückgehen auch Plätze, Fotos und Häkchen bleiben. */
export function useKeepDraft(d: Draft) {
  const json = JSON.stringify(d);
  useEffect(() => saveDraft(JSON.parse(json) as Draft), [json]);
}

const asPublished = (d: Draft, id: string): Published => ({
  ...d,
  id,
  title: d.title.trim(),
  gallery: d.photos.length ? undefined : galleryChoice(d, d.title, d.gallery),
  org: orgName(d.kind),
  online: getState().provider?.kind === d.kind && !!getState().provider?.verified,
});

/** Der Entwurf so, wie er als Wischkarte erscheint. */
export const previewOffer = (d: Draft) => allOffers({ ...getState(), published: [asPublished(d, 'vorschau')] })[0];

/** Merkt das neue Angebot für den Erfolgs-Screen. */
export const NEW_KEY = 'around-neues-angebot';

/** Veröffentlichen; ein bearbeitetes Angebot behält Kennung, Platz in der Liste und Pause. Liefert die Kennung, `''` bei erreichtem Limit. */
export function publish(d: Draft) {
  if (limitReached(d.kind, d.id)) return '';
  const item = asPublished(d, d.id ?? 'own' + Date.now().toString(36));
  update((s) => ({
    published: s.published.some((p) => p.id === item.id) ? s.published.map((p) => (p.id === item.id ? { ...item, paused: p.paused } : p)) : [item, ...s.published],
    offer: null,
  }));
  return item.id;
}

/** Morgen als yyyy-mm-dd, als frühestes Datum für den Datums-Wähler. */
export const tomorrow = () => addDays(today(), 1);
export const fromTomorrow: Rule = (v) => futureDate(v) ?? (v < tomorrow() ? 'Bitte frühestens morgen.' : null);
/** Als `ref` um Datumsfelder: setzt das früheste wählbare Datum. */
export const minTomorrow = (el: HTMLElement | null) => el?.querySelector('input[type=date]')?.setAttribute('min', tomorrow());
