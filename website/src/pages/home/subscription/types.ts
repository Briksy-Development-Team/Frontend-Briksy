export type CellValue = boolean | '—' | string;

export interface Plan {
  id: string;
  name: string;
  badge?: string;
  description: string;
  price: number | null;
  ctaLabel: string;
  popular?: boolean;
  highlights: string[];
  contactSales?: boolean;
  addons?: { id: string; name: string }[];
}

export interface FeatureRow {
  label: string;
  values: CellValue[];
}

export interface FeatureSection {
  title: string;
  rows: FeatureRow[];
}

export interface TabData {
  id: string;
  label: string;
  plans: Plan[];
  sections: FeatureSection[];
}
