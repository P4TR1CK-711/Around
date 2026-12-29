export type ActionData = { kind: 'primary' | 'secondary' | 'lila'; label: string; to: string };
export type ChipData = { label: string; on?: boolean; icon?: string };
export type OptionData = { label: string; on?: boolean };
export type ToggleData = { label: string; on: boolean };
export type FieldData = { label: string; value: string; icon?: string; focus?: boolean; placeholder?: boolean };
export type InfoRowData = { icon: string; label: string; text: string };
export type OfferTypeData = { icon: string; title: string; text: string };
export type PricePlanData = {
  icon: string;
  title: string;
  text: string;
  price: string;
  unit: string;
  badge?: string;
  featured?: boolean;
  to?: string;
};
export type VerificationStepData = {
  icon: string;
  tone: 'orange' | 'lila';
  title: string;
  text: string;
  status: 'done' | 'pending';
  statusLabel: string;
};
